# Conversa Alerta — Documento de Design

> **Atualização (2026-11-09, decisão do usuário): o modo IA (Jev) foi REMOVIDO do escopo.** O projeto é 100% determinístico. Tudo o que fala de Jev, modo IA, orçamento Jev e servidor Jev falso fica só como histórico e não deve ser construído. Os casos de uso 11 e 14 saíram. O vídeo mostra só o modo determinístico.


Data: 2026-11-09 · Projeto extensionista (disciplina) · Base: `Conversa_Alerta_WhatsApp_Web_Idosos_Revisado.pptx`

## 1. Intenção

Extensão para Google Chrome que, no WhatsApp Web, mostra **em cada mensagem recebida** uma **porcentagem de chance de ser golpe**, pensada para **pessoas idosas**, em **português**. O objetivo é ajudar a pessoa a parar e verificar antes de agir (pagar, passar código, clicar em link).

Junto com a extensão, construímos um **simulador de WhatsApp** para testar e demonstrar tudo de ponta a ponta, sem depender de API da Meta nem de uma conta real.

## 2. Objetivos

- Selo automático em **toda mensagem recebida**, sem clique. O selo mostra **porcentagem**, a faixa por extenso (baixo / moderado / alto) e, ao clicar, os motivos e uma orientação.
- **Dois modos independentes**, escolhidos nas opções da extensão:
  - **Modo Grátis — 100% determinístico.** Sem IA em tempo de execução. Mesma entrada → mesma saída. Roda inteiro no navegador.
  - **Modo IA — 100% Jev (TypeSafe).** Usa a chave de API do usuário. O escore vem só do Jev.
- O escore leva em conta o **contexto**: contato salvo ou desconhecido, número estrangeiro, primeira conversa e **histórico da conversa** (golpes que se desenrolam em várias mensagens, como o "troquei de número" seguido de "me faz um pix").
- **Simulador** com conversas prontas (cenários) **e** digitação ao vivo fazendo o papel do golpista.
- **Dados sintéticos gerados por IA** (pelo Claude, offline): golpes e mensagens legítimas difíceis, baseados em pesquisa sobre golpes contra idosos no Brasil.
- **Avaliação medida**: precisão, sensibilidade, matriz de confusão e calibração, com teste em famílias de golpe que ficaram fora do treino.

## 3. Não-objetivos (v1)

- Áudio, imagem, vídeo e documentos. Apenas texto. Legendas de mídia podem ser analisadas como texto.
- Mensagens **enviadas** pelo próprio usuário.
- Bloquear, apagar ou responder mensagens. A extensão só informa.
- Publicação na Chrome Web Store. A extensão é carregada em modo desenvolvedor. Publicar fica para depois.
- Apresentação para a banca. Será desenhada depois.
- Celular / app nativo do WhatsApp.

## 4. Anti-objetivos (falha mesmo que "funcione")

- **Alarme falso em família.** Se a mensagem da filha salva ("vem almoçar domingo?") ganhar alerta, o idoso passa a ignorar todos os avisos.
- **Falsa segurança.** "Risco baixo" nunca deve soar como "é seguro". O texto sempre deixa claro que a extensão pode errar.
- **Vazar conversa.** No modo Grátis nada sai do computador. No modo IA, só sai a conversa analisada, e com consentimento explícito.
- **Interface difícil.** Letra pequena, jargão ou depender só de cor.
- **Imitar a marca do WhatsApp/Meta** no simulador (logo, nome, identidade visual). O simulador usa visual próprio.

## 5. Arquitetura

```
aex_v2/
  engine/        núcleo JS compartilhado (puro, sem DOM): features, regras, modelo, contexto
  extension/     Manifest V3: content script, adaptador de DOM, UI do selo, opções, service worker (Jev)
  simulator/     página web local que imita a ESTRUTURA do DOM do WhatsApp Web + painel do apresentador
  data/          dados sintéticos (JSONL) + cenários de conversa
  training/      Python/scikit-learn: treino, calibração, avaliação, exportação model.json
  tests/         unitários (engine), golden tests (determinismo), e2e (Playwright + extensão + simulador)
  pesquisa/      relatório de pesquisa sobre golpes contra idosos
```

### 5.1 Fluxo

1. O content script roda em `web.whatsapp.com` **e** no simulador (`http://localhost:*`).
2. O **adaptador de DOM** observa mensagens novas com `MutationObserver` e extrai um objeto normalizado:
   `{ id, conversaId, direcao: "recebida", texto, horario, remetente: { nomeExibido, numero?, salvo: bool, grupo: bool }, historico: [ultimas N mensagens] }`.
   - Contato salvo: no WhatsApp Web, o nome aparece no cabeçalho e no `data-pre-plain-text`. Contato não salvo mostra o número (`+55 …`).
   - Seletores ancorados em atributos estáveis (`data-id`, `data-pre-plain-text`, `role`, `aria-*`), nunca em classes ofuscadas. Ficam isolados em um único arquivo para facilitar ajustes quando o WhatsApp mudar.
3. O **motor do modo ativo** devolve `{ porcentagem, faixa, motivos[], orientacao }`.
4. A **UI do selo** é injetada ao lado da mensagem, dentro de Shadow DOM para não quebrar com o CSS da página.

O simulador reproduz a mesma estrutura de atributos que o WhatsApp Web usa (`data-id`, `data-pre-plain-text`, cabeçalho com nome/número). Assim, **o mesmo adaptador** funciona nos dois. Um teste de fumaça manual no WhatsApp real valida o adaptador.

### 5.2 Modo Grátis (determinístico)

Escore = regressão logística sobre três grupos de atributos, tudo em JS puro:

1. **Contexto do remetente**: salvo/não salvo, número estrangeiro (DDI ≠ 55), primeira mensagem da conversa, conta comercial, grupo.
2. **Sinais de texto (regras)**: listas e regex com normalização (minúsculas, sem acento, tolerância a erros comuns). Exemplos: pedido de PIX/transferência/dinheiro, "troquei de número/número novo", código de verificação/6 dígitos, senha/token, urgência ("hoje", "agora", "última chance"), ameaça (bloqueio, cancelamento, multa), link (encurtador, domínio fora de uma lista de oficiais), INSS/aposentadoria/prova de vida/consignado, prêmio/sorteio, taxa de entrega, pedido para instalar app ou acesso remoto, valor em R$, pedido de sigilo.
   **Princípios vindos da pesquisa** (`pesquisa/golpes-idosos.md`):
   - O que pesa é a **ação pedida** (passar código, clicar, instalar app, pagar taxa, transferir), e não o assunto (banco, INSS, código).
   - A **direção do código** importa: "não compartilhe este código" reduz o risco; "me passa o código" aumenta.
   - **Combinações impossíveis** são sinais fortes: órgão público + Pix, banco + instalar app, prêmio + taxa, link "gov" fora de `.gov.br`.
   - **Exceção legítima**: avisos de prova de vida pela conta verificada "Governo do Brasil", sem link, não devem gerar alarme.
3. **TF-IDF** (vocabulário fixo exportado) sobre o texto normalizado.
4. **Memória da conversa**: atributos derivados do histórico (ex.: "já houve 'número novo' nesta conversa", "desconhecido + pedido de dinheiro em até N mensagens").

- O treino roda em Python/scikit-learn, com seed fixa. Os pesos, o vocabulário, o IDF e a calibração (Platt/isotônica) são exportados em `model.json`. A inferência em JS reproduz o cálculo exatamente. Um teste garante paridade Python × JS (diferença < 1e-6).
- **Motivos**: os atributos de regra/contexto com maior contribuição positiva (peso × valor) viram frases em português simples, tiradas de um dicionário fixo. Assim, as explicações também são determinísticas.
- **Limiares das faixas** (baixo / moderado / alto): escolhidos no conjunto de validação, priorizando pegar golpes, com restrição de baixa taxa de alarme em contato salvo com histórico.

### 5.3 Modo IA (Jev)

- O service worker da extensão chama a API do TypeSafe com a chave salva em `chrome.storage.local`, configurada na página de opções. A chave nunca fica no código.
- Pergunta principal **Noul**: "Esta mensagem, considerando o remetente e a conversa, é uma tentativa de golpe contra quem recebe?". O **state** em JSON leva a mensagem, o contato (salvo, número, país, primeira conversa) e o histórico recente. **Porcentagem = probabilidade do Noul.**
- **Motivos**: perguntas Noul paralelas, uma por sinal (pede dinheiro? se passa por familiar? pede código? urgência? link suspeito?…). As que passam do limiar viram motivos com as mesmas frases do modo Grátis.
- Consentimento explícito na primeira ativação: "As mensagens recebidas serão enviadas ao serviço TypeSafe para análise".
- Cache por `id` da mensagem, para não chamar a API de novo ao rolar a tela. Em caso de erro ou falta de rede, o selo mostra "Não foi possível analisar", e **não** cai em silêncio para o modo Grátis.
- O formato da API, o SDK e os limites são lidos na documentação viva (`docs.typesafe.ai`) na hora de construir.

### 5.4 Selo e interface para idosos

- O selo mostra a porcentagem grande e a faixa escrita: "**87% · Risco alto**". Cores verde/amarelo/vermelho sempre acompanhadas do texto e de um ícone.
- Ao clicar, um cartão grande (fonte ≥ 18px, alto contraste) mostra:
  - 1 a 3 motivos ("Número que não está na sua agenda pedindo dinheiro");
  - a orientação ("Ligue para o número antigo do seu filho antes de fazer qualquer PIX");
  - o aviso fixo "Este aviso pode errar."
- Botão **"Ler em voz alta"** com `speechSynthesis` local (pt-BR).
- A página de opções tem modo (Grátis/IA), chave do Jev, tamanho da letra e um botão para apagar os dados salvos.
- A extensão não guarda histórico de conversas. Só mantém o cache em memória da sessão.

## 6. Dados sintéticos

Gerados pelo Claude a partir de `pesquisa/golpes-idosos.md`. Formato JSONL:

```json
{"id": "...", "familia": "falso_filho", "rotulo": "golpe|legitima", "contato": {"salvo": false, "numero": "+55 11 9....", "primeira_conversa": true},
 "conversa": [{"de": "outro|eu", "texto": "..."}], "alvo": 3, "sinais_esperados": ["pede_dinheiro", "numero_novo"]}
```

- **Famílias de golpe** (≥ 12): falso filho/parente, falsa central do banco, taxa de encomenda/Correios, clonagem via código, INSS/prova de vida/consignado, prêmio/sorteio, vaga/tarefas, PIX enviado "por engano", boleto/cobrança falsa, Detran/multa/IPVA, Receita/CPF, romance, falso sequestro, falso suporte do WhatsApp, valores a receber, acesso remoto (instalar app). A lista final segue a pesquisa.
- **Legítimas difíceis**, uma ou mais para cada família: banco real avisando sem pedir dados, código que a própria pessoa pediu, filho **salvo** pedindo dinheiro com histórico normal, clínica/farmácia, entrega real, grupo de família, igreja/condomínio.
- **Volume alvo**: ~2.000 mensagens rotuladas e ~60 conversas-cenário de várias mensagens. Variação de escrita: erros de digitação, sem acento, abreviações, emojis.
- **Divisão**: treino/validação/teste **por família e campanha**. Além disso, um teste "família inédita" deixa uma família inteira fora do treino.
- Os cenários do simulador são um subconjunto separado e **não** entram no treino.

## 7. Simulador (harness)

Página web local (`simulator/`), com visual próprio de app de mensagens (sem marca WhatsApp) e estrutura de DOM compatível com o adaptador.

- **Lista de conversas** com contatos salvos e desconhecidos.
- **Conversas prontas**: escolher um cenário e avançar mensagem a mensagem (botão "próxima") ou em reprodução automática.
- **Digitação ao vivo**: um painel do apresentador permite escrever como o "outro lado" (o golpista), escolhendo contato salvo/desconhecido e número.
- **Alternância de modo** (Grátis/IA) e um painel lateral opcional que mostra os atributos e as contribuições (para a banca entender o "porquê").
- Roda com `npx serve` ou um servidor estático equivalente. Sem backend.

## 8. Testes e avaliação

- **Unitários (engine)**: cada regra, a normalização e o contexto.
- **Golden tests**: lista fixa de mensagens → porcentagens exatas esperadas (garante o determinismo).
- **Paridade** do modelo Python × JS.
- **E2E**: Playwright abre o Chromium com a extensão carregada, toca os cenários no simulador e confere que o selo aparece com a faixa esperada.
- **Relatório de avaliação** (gerado pelo `training/`): precisão, sensibilidade, matriz de confusão, curva de calibração e taxa de alarme em contatos salvos, por família e no teste de família inédita. O modo IA é avaliado no mesmo conjunto de teste, com uma amostra limitada para controlar o custo.

### 8.1 Desenvolvimento orientado a testes (exigência do usuário)

**O motor do desenvolvimento são testes E2E de casos de uso no harness local**, de fora para dentro. Unitários são apoio, não o centro.

- **Casos de uso escritos primeiro.** Antes de qualquer código de produção, cada caso de uso vira um teste E2E executável (Playwright + Chromium com a extensão carregada + simulador local) que **falha**. O desenvolvimento termina quando todos passam.
- **Formato do caso de uso** (arquivo de dados em `tests/casos/`, lido por um único runner E2E):
  `{ nome, persona, contato: {salvo, numero}, passos: [ {acao: "recebe"|"digita_ao_vivo"|"abre_conversa"|"clica_selo"|"ler_voz"|"troca_modo"|"sem_rede", ...} ], esperado: [ {mensagem: n, faixa, porcentagem_min/max, motivos_contem, orientacao_contem, sem_selo} ] }`.
- **Catálogo mínimo de casos de uso** (todos nos dois modos, IA com Jev falso):
  1. Falso filho em várias mensagens ("troquei de número" → "me faz um pix"): a 1ª fica moderada, a 2ª alta, com motivo "número desconhecido pedindo dinheiro".
  2. Filho **salvo** pedindo dinheiro com histórico normal: baixo, sem alarme.
  3. Falsa central do banco pedindo código/senha ou instalar app: alto.
  4. Banco real "não compartilhe este código": baixo.
  5. Um caso por família de golpe da pesquisa (≥ 16): alto/moderado.
  6. Uma legítima difícil por família, incluindo o aviso verificado "Governo do Brasil" sem link: baixo.
  7. Conversa de família/grupo do dia a dia: nenhum alarme em 20+ mensagens.
  8. Digitação ao vivo: o apresentador digita um golpe novo e o selo aparece em < 1 s (modo Grátis).
  9. Mensagem enviada pelo próprio usuário: sem selo.
  10. Clicar no selo abre o cartão com motivos, orientação e "pode errar"; o botão "ler em voz alta" é acionado.
  11. Modo IA sem rede/erro da API: "Não foi possível analisar".
  12. Determinismo: tocar o mesmo cenário 3 vezes dá porcentagens idênticas.
  13. Rolar a conversa e reabrir: o selo não duplica e (no modo IA) não chama a API de novo.
  14. Orçamento: o cliente Jev recusa chamadas acima do limite.
- **Apoio**: unitários do `engine/` e do adaptador (contra fixtures HTML) quando um E2E falha e é preciso isolar a causa; avaliação do modelo (Python) que falha se as metas da 9.1 não forem atingidas; testes de contrato do Jev falso contra a OpenAPI `https://api.typesafe.ai/openapi.json`.
- Os mesmos casos de uso também servem de roteiro da demonstração no simulador.
- **Fim do desenvolvimento**: o Claude roda toda a suíte E2E e a avaliação, e reporta os resultados reais. Depois faz o teste no WhatsApp real via Claude in Chrome, quando liberado.

### 8.2 Orçamento Jev: 20 centavos no total

- **Unidade**: assumida como **US$ 0,20** (decisão do Claude; se for R$, todos os limites caem ~5×).
- Nenhum teste automático chama o Jev real; todos usam o servidor falso.
- **Medidor de custo**: todo uso real passa por um único cliente que lê o `usage` (tokens) de cada resposta, registra em `training/jev_ledger.jsonl` e **recusa novas chamadas** quando o acumulado estimado chega a 90% do orçamento. Se o preço por token não estiver disponível na API/docs, o usuário informa o preço antes da primeira chamada real.
- **Economia**: todas as perguntas (principal + motivos) vão **numa só requisição** por mensagem (padrão "parallel questions"). Histórico limitado às últimas 5 mensagens.
- **Plano de gasto**: 1) uma chamada de calibração do custo; 2) avaliação real numa amostra estratificada cujo tamanho é calculado pelo saldo (alvo: ~1 mensagem por família + legítimas difíceis); 3) reserva de ~20% para o E2E real final no simulador (2 a 3 cenários).

## 9. Restrições

- Chrome, Manifest V3. Sem build obrigatório para a extensão (JS puro/ES modules).
- Windows é o ambiente de desenvolvimento.
- Não é integração oficial do WhatsApp. Mudanças no DOM exigem ajuste do adaptador.
- LGPD: mínimo de dados, transparência e opção de apagar (slide 8).

## 9.1 Respostas já definidas

- **Geração dos dados**: o Claude escreve todos os dados nesta sessão, em lotes, sem script chamando API. Controle de duplicatas por hash de texto normalizado e por similaridade.
- **Pesquisa**: `pesquisa/golpes-idosos.md`, com fontes citáveis (CERT.br, Febraban, BC etc.), produzida antes dos dados.
- **Chave Jev**: o usuário já tem. Ela fica em `.env` (`TYPESAFE_API_KEY`) para os scripts de avaliação e nas opções da extensão para uso real. Os testes E2E do modo IA usam um servidor falso. A avaliação real segue o orçamento da seção 8.2.
- **Significado da porcentagem (decisão do Claude)**: o treino é balanceado, mas a calibração final é feita num conjunto de validação com prevalência assumida de **15% de golpes** entre mensagens de desconhecidos/inesperadas. A porcentagem exibida é essa probabilidade calibrada. O relatório deixa claro que essa prevalência é uma suposição.
- **Metas dos limiares (decisão do Claude)**: "alto" ≥ 70%, "moderado" 35–69%, "baixo" < 35%, ajustados para atingir **sensibilidade ≥ 90%** (moderado+alto) e **alarme ≤ 3%** em mensagens legítimas de contato salvo. Se as duas metas conflitarem, vence a de alarme em contato salvo (anti-objetivo nº 1). O modo IA usa as mesmas faixas.
- **Teste no WhatsApp real**: feito depois por alguém da equipe ou pelo Claude via Claude in Chrome, numa conta real. Até lá, "pronto" significa funcionar no simulador. Falhas no real são corrigidas só no adaptador de DOM.
- **Ordem de construção / mínimo (decisão do Claude)**: 1) pesquisa + dados; 2) engine + treino + avaliação; 3) simulador; 4) extensão no modo Grátis + E2E; 5) modo IA; 6) painel de atributos e teste de família inédita. Os itens 1 a 4 são o mínimo entregável.

## 10. Decisões tomadas pelo Claude (revisar)

- Arquitetura em `engine/` compartilhado + adaptador único + simulador com DOM compatível.
- Regressão logística única com atributos de regra + contexto + TF-IDF, em vez de uma soma de pontos manual.
- Motivos no modo IA via perguntas Noul paralelas.
- No modo IA, erro de rede mostra "não foi possível analisar", sem cair para o modo Grátis.
- Limiares calibrados para priorizar pegar golpes, com restrição de alarme baixo em contato salvo.
- JS puro sem framework na extensão e no simulador. Python para treino.

## 11. Deixado para quem constrói

Layout exato do selo e do simulador, nomes de arquivos, lista final de regex, hiperparâmetros, a escolha entre Platt e isotônica, e a ferramenta de servidor estático.

## 12. Vídeo de demonstração (último passo)

- **Formato**: vertical 1080×1920 (para celular), curto/médio (~90–150 s), MP4 < 16 MB, didático.
- **Conteúdo**: gravação real do harness local (simulador + extensão), sem telas inventadas. Mostra:
  1) o problema (números da pesquisa); 2) modo Grátis em um golpe de várias mensagens (falso filho) e numa mensagem legítima de contato salvo; 3) clique no selo, motivos e "ler em voz alta"; 4) modo IA (Jev) no mesmo cenário; 5) como foi testado (casos de uso E2E + métricas reais); 6) cartão final.
- **Ferramentas**: capturas com Playwright do simulador; composição com HyperFrames (skills `hyperframes*`), seguindo o padrão de `Documents/jorge-videos` (narração OpenAI TTS + legenda grande sincronizada, nada parado > 1 s).
- **Orçamento de voz**: até **US$ 1,00** (OpenAI TTS, chave do `chat-agent/.env`), registrado em `video/custos.md`.
- **Nada mentiroso**: números exibidos são os da avaliação real; o modo IA mostrado usa Jev real (dentro do orçamento da 8.2) ou é marcado como "simulado".

## 13. Mudanças após o teste no WhatsApp real (09/11/2026)

- Adaptador ajustado ao HTML atual do WhatsApp (ids opacos, direção por remetente e "rabinho", título por `span[dir=auto]`, grupo por remetentes).
- Interface: selo compacto ao lado do balão; cartão flutuante.
- **Política de cautela (decisão do usuário):** errar para o lado do cuidado. Substitui a regra da §9.1 de que "alarme em contato salvo vence".
  Pedido de dinheiro de qualquer pessoa ≥ Atenção; dados de cartão/senha/código/app/cartão ≥ Cuidado; peso do contato salvo limitado.
