# Golpes contra pessoas idosas no WhatsApp e por SMS no Brasil (2023–2026)

*Pesquisa para um detector determinístico de risco por mensagem (regras + TF-IDF/regressão logística) no WhatsApp Web.*
*Data da pesquisa: novembro de 2026.*

> **Como ler este documento**
> - Todo número vem com fonte e ano. Quando não encontrei fonte primária, digo isso.
> - Os **exemplos de mensagem são paráfrases sintéticas**, escritas a partir do padrão descrito por fontes oficiais e pela imprensa. Não são transcrições literais, a menos que estejam entre aspas e com fonte. Servem para gerar dados de treino.
> - "Sinais de TEXTO" são os que o classificador vê na mensagem. "Sinais de CONTEXTO" exigem metadados do WhatsApp Web, como contato salvo, histórico ou DDI.

---

## Fundamentação das modalidades — revisão de 15/12/2026

As 20 categorias são um agrupamento da equipe para pesquisar sinais em mensagens, não uma lista oficial, amostra estatística ou ranking. Os exemplos são sintéticos. As fontes abaixo sustentam os mecanismos indicados; não necessariamente confirmam todos os detalhes, números e variações de cada seção. Os dados e relatos antigos permanecem exploratórios e devem ser conferidos na origem antes de serem citados no relatório.

| Seção | Fonte institucional e mecanismo confirmado |
|---|---|
| 2.1 Falso parente | [MJSP e FEBRABAN, item 23](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): perfil falso, número novo e pedido de dinheiro. |
| 2.2 Código de verificação | [Polícia Civil do Ceará](https://www.ce.gov.br/sspds/2020/02/06/dia-da-internet-segura-policia-civil-divulga-orientacoes-a-populacao-sobre-cuidados-para-nao-cair-em-fraudes-em-aplicativos-de-mensagens/): pedido do código de seis dígitos e tomada de conta. |
| 2.3 Falsa central | [Banco Central](https://www.bcb.gov.br/meubc/faqs/p/cuidado-com-ligacoes-de-falsas-centrais-de-atendimento): suposto funcionário. |
| 2.4 Encomenda | [MJSP e FEBRABAN, item 11](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falsa taxa e link. |
| 2.5 Consignado | [MJSP e FEBRABAN, item 18](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falso empréstimo e portabilidade. |
| 2.6 Prova de vida | [INSS](https://www.gov.br/inss/pt-br/assuntos/noticias/inss-nao-envia-sms-para-informar-sobre-corte-de-beneficio-por-falta-de-prova-de-vida): falso aviso de corte por SMS. |
| 2.7 Falso prêmio | [MJSP e FEBRABAN](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falso bilhete premiado; campanhas específicas exigem fonte própria. |
| 2.8 Falso emprego | [MJSP e FEBRABAN, item 17](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falsas vagas e tarefas. |
| 2.9 Pix errado | [Banco Central](https://www.bcb.gov.br/golpes): pedido de devolução a outra conta. |
| 2.10 Pix agendado | [Banco Central](https://www.bcb.gov.br/estabilidadefinanceira/pix-agendado): agendamento cancelado e comprovante. |
| 2.11 Boleto | [Banco Central](https://www.bcb.gov.br/meubc/faqs/p/vitima-pagou-um-boleto-e-caiu-em-um-golpe): boleto falso e verificação do beneficiário. |
| 2.12 CNH | [Detran-MS](https://www.detran.ms.gov.br/sms-com-notificacao-extrajudicial-de-suspensao-de-cnh-em-nome-do-detran-ms-e-golpe/): SMS de suspensão falsa; não cobre todas as variações de IPVA. |
| 2.13 CPF | [Receita Federal](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/e-golpe): mensagens e cobranças falsas. |
| 2.14 Romance | [Portal do Investidor, CVM](https://www.gov.br/investidor/pt-br/penso-logo-invisto/romance-scam-quando-o-afeto-se-transforma-em-armadilha-emocional-e-financeira): manipulação afetiva para obter dinheiro. |
| 2.15 Sequestro | [MJSP e FEBRABAN, item 25](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falso sequestro; voz por IA requer fonte específica. |
| 2.16 Acesso remoto | [FEBRABAN](https://portal.febraban.org.br/DetalheAntifraude/9/pt-br/): instalação de aplicativo e acesso remoto. |
| 2.17 Falso suporte | [Polícia Civil do Ceará](https://www.ce.gov.br/sspds/2020/02/06/dia-da-internet-segura-policia-civil-divulga-orientacoes-a-populacao-sobre-cuidados-para-nao-cair-em-fraudes-em-aplicativos-de-mensagens/): pretexto de atualização e roubo de código; não confirma o WhatsApp Rosa. |
| 2.18 Benefícios e valores | [Banco Central](https://www.bcb.gov.br/detalhenoticia/609/noticia/undefined): links e pagamentos falsos para resgate; outros programas exigem fontes próprias. |
| 2.19 Falso advogado | [MJSP e FEBRABAN, item 13](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falsas taxas processuais. |
| 2.20 Investimento | [MJSP e FEBRABAN, item 21](https://www.gov.br/mj/pt-br/assuntos/alianca-nacional-de-combate-a-fraudes-bancarias-digitais/glossario_final_iniciativa_1-8_v10.pdf): falso investimento. |

Os dados usados no relatório vêm do [Anuário FBSP 2025, tabela 19](https://forumseguranca.org.br/wp-content/uploads/2025/07/anuario-2025.pdf) e do [DataSenado 2024](https://www.senado.leg.br/institucional/datasenado/relatorio_online/pesquisa_aposta_esportiva/2024/interativo.html). O anuário trata de registros gerais, não de incidência entre idosos; a pesquisa mede perdas relatadas, não tentativas.

---

## 1. Estatísticas-chave

### 1.1 Prevalência geral

| Indicador | Valor | Fonte / ano |
|---|---|---|
| Registros de estelionato no Brasil | **2.261.055** em 2025 (+3,1% sobre 2024; +429,8% sobre 2018); cerca de 258 por hora | 20º Anuário Brasileiro de Segurança Pública (FBSP), publicado em 2026 (via Brasil 61, BNews) |
| Brasileiros vítimas de golpe digital **com perda financeira** em 12 meses | 33,4% (~56 milhões) | Datafolha/FBSP, pesquisa divulgada em 14/08/2025 (jun/2024–jul/2025) |
| Vítimas de golpe via Pix ou boleto falso | ~24 milhões; prejuízo estimado em ~R$ 29 bi (jul/2024–jun/2025). Só 30% registraram BO | Datafolha/FBSP 2025 (via Fenasbac/GASA, Estado de Minas, 31/07/2026; Band; Rádio Senado) |
| Celular clonado e usado em golpe | ~14,7 milhões de vítimas, ~R$ 12 bi em 12 meses | Datafolha/FBSP 2025 (via Metrópoles e Gazeta SP). *Os veículos divergem um pouco nos números* |
| Pessoas alvo de tentativa de golpe financeiro **por app de mensagem ou ligação** | >4.500 a 4.600 por hora | Datafolha/FBSP, 13/08/2024 (2.508 entrevistas, 11 a 17/jun/2024) |
| Brasileiros 16+ vítimas de golpe digital em 12 meses | 24% (~40,85 milhões) | DataSenado/Nexus, out/2024 (~22 mil entrevistas) |
| Adultos que perderam dinheiro com golpe no último ano | 38% no Brasil, contra 23% na média global | GASA/Fenasbac, "The Brazil Blueprint" (via Estado de Minas, 31/07/2026) |

### 1.2 Perdas no sistema bancário

| Indicador | Valor | Fonte / ano |
|---|---|---|
| Perdas com fraudes e golpes nos bancos | **R$ 10,1 bi em 2024**, alta de 17% (R$ 8,6 bi em 2023) | Febraban (via Poder360, Jornal de Brasília, Fenasbac/GASA) |
| Perdas com golpes via Pix | R$ 2,7 bi em 2024 (+43%) | Febraban (mesmas fontes) |
| Ranking de reclamações de 2024 | 1º **golpe do WhatsApp (153 mil)**; 2º falsas vendas (150 mil); 3º falsa central (105 mil); 4º phishing (33 mil); 5º falso investimento (31 mil); 6º troca de cartão (19 mil); 7º falso boleto (13 mil); 8º devolução de empréstimo (8 mil); 9º mão fantasma (5 mil); 10º falso motoboy (5 mil) | Febraban, abr/2025 (via Movimento Econômico) |

### 1.3 Recorte de pessoas idosas

| Indicador | Valor | Fonte / ano |
|---|---|---|
| Pessoas 60+ que relatam ter sofrido golpe **ou tentativa** | 42% (média geral: 38%; homens: 44%) | Radar Febraban, mar/2025 (via Monitor Mercantil). Edição de 2024: 40% dos 60+ |
| Participação de idosos **entre as vítimas** de golpe digital | 16% (jovens de 16 a 29 anos: 27%). O DataSenado afirma que os dados "não evidenciam que os idosos sofrem mais golpes" | DataSenado, 2024 (Agência Senado, abr/2025) |
| Idosos (60+) do estado de SP que já sofreram **tentativa** de golpe virtual | 82% (30 a 59 anos: >90%) | Fundação Seade, campo jul–set/2025, divulgado em mar/2026 (via SBT News) |
| Idosos de SP com **empréstimo feito sem autorização** | 12% | Seade 2025 |
| Idosos de SP que acham "praticamente impossível" se proteger | 68% (17 p.p. acima dos 18 a 29 anos) | Seade 2025 |
| Crescimento das tentativas de golpe contra idosos | ~60% desde o início da pandemia | Estimativa da Febraban (via Viva/Tribuna de Jundiaí). *Não achei o documento original nem o ano exato* |
| Golpe mais frequente entre idosos | Crédito consignado | Atribuído à Febraban pela Viva. *Fonte primária não localizada* |
| Denúncias de **violência patrimonial/financeira** contra idosos no Disque 100 | ~51 mil em 2024; **59.134 em 2025**; 26.589 até 13/07/2026; mulheres >60% das vítimas | Painel da Ouvidoria Nacional de Direitos Humanos/MDHC (via Correio Braziliense, 27/07/2026; O Povo) |
| Autoria na violência patrimonial (DF) | Filhos são os principais suspeitos: 61,7% (2024), 60,9% (2025), 55,2% (2026) | TJDFT/Defensoria DF (via Correio Braziliense, 2026) |
| Golpe do falso advogado | >2.100 denúncias à OAB até mai/2025; OAB-SP: >1.520 denúncias em 2026 até junho | OAB (via sites jurídicos, TRF3) |

**Observações para o projeto:**
- Os números de idosos medem coisas diferentes: ter sofrido tentativa, ter sido vítima, ou participação no total de vítimas. Não dá para comparar uns com os outros.
- A maior parte da violência patrimonial registrada no Disque 100 vem **de familiares**, não de golpistas desconhecidos. Isso fica fora do escopo de um detector de mensagens, mas é bom mencionar.
- **Não encontrei estatística oficial de perdas por faixa etária** nem de golpes por canal (WhatsApp vs. SMS) dentro do recorte de idosos.

---

## 2. Catálogo de golpes

### Legenda de sinais (para usar como features)

**Sinais de texto:**
- `PIX`: pix, chave, transferência, depósito, "faz um pix", copia e cola
- `URG`: urgência, como "urgente", "agora", "hoje", "até as 18h", "último aviso", "prazo"
- `SEGREDO`: "não conta pra ninguém", "não fala pro pai"
- `NUM_NOVO`: "troquei de número", "número novo", "salva esse", "apaga o antigo"
- `CODIGO`: pedido de código, "6 dígitos", "código que chegou", "me passa o código"
- `LINK`: URL, link encurtado, domínio que imita outro (gov fora de `.gov.br`, troca de letras como rn/m)
- `INSTALAR`: "baixa o app", "instala", AnyDesk, TeamViewer, "app de segurança", APK
- `TAXA`: "taxa de liberação", "custas", "tarifa", "pagamento antecipado", "taxa de entrega"
- `AUTORIDADE`: banco, INSS, Receita, Detran, Correios, gov.br, Justiça, Febraban, Serasa, "central de segurança", "setor de fraude"
- `AMEACA`: bloqueio, suspensão, cancelamento, multa, "CPF irregular", "nome sujo", "benefício cortado"
- `GANHO`: prêmio, sorteio, valor a receber, restituição, indenização, "dinheiro esquecido"
- `DADOS`: CPF, senha, data de nascimento, foto do documento, selfie, "validação facial"
- `EMOCAO`: desespero, choro, acidente, hospital, preso, sequestro
- `EVITA_VOZ`: "não posso falar agora", "tô sem áudio", "microfone quebrado", "só por mensagem"

**Sinais de contexto (WhatsApp Web):**
- `NAO_SALVO`: contato não salvo
- `PRIMEIRA_CONVERSA`: chat sem histórico
- `FOTO_FAMILIAR`: foto de perfil igual à de um contato salvo, mas número diferente
- `DDI_ESTRANGEIRO`: código +1, +44, +62, +234, +27, etc.
- `DDD_DIFERENTE`: DDD diferente do habitual do suposto remetente
- `CONTA_COMERCIAL_SEM_SELO`: conta comercial sem verificação
- `NOME_INSTITUCIONAL`: nome de exibição como "Central Itaú", "INSS Atendimento"
- `ENCAMINHADA`: mensagem encaminhada com frequência
- `SEQUENCIA`: conversa que vai de "oi" a pedido de dinheiro em menos de N mensagens
- `CHAVE_PIX_TERCEIRO`: chave Pix em nome de outra pessoa ("é do meu amigo", "da empresa")
- `HORARIO`: horário fora do comercial (a Viva relata ligações de falsa central depois das 16h)

---

### 2.1 Falso filho/parente: "troquei de número"

- **Nome popular:** golpe do número novo, golpe do falso parente, golpe do WhatsApp. Em 2024 foi o 1º do ranking da Febraban, com 153 mil reclamações (somado à clonagem).
- **Como funciona (várias mensagens):**
  1. O golpista pega a foto e o nome do familiar em redes sociais ou vazamentos.
  2. Escreve de um número desconhecido ("oi mãe, troquei de número, salva esse").
  3. Conversa amena para criar rapport.
  4. Inventa uma emergência: conta vencendo, app do banco bloqueado, celular novo sem banco configurado.
  5. Pede Pix ou pagamento de boleto, muitas vezes para conta de terceiro ("é do fornecedor").
  6. Recusa ligação ou vídeo.
  7. Pede um segundo valor.

  O MPDFT descreve o roteiro: "problema no celular, número temporário, pedido de Pix ou boleto de terceiro". O SBT News (abr/2025) relata uma idosa de 80 anos que foi ao banco pagar R$ 1.800 depois de "mãe, por favor vá no banco fazer esse pagamento", porque a foto era da filha. O caixa do banco percebeu a fraude.
- **Exemplos (paráfrases):**
  - `oi mae tudo bem? esse é meu numero novo, pode salvar e apagar o outro 😘`
  - `mãe to com um probleminha, meu app do banco bloqueou pq troquei de cel, tenho um boleto pra pagar hj ainda de 1.870, consegue fazer um pix pra mim que amanha te devolvo? é na chave do rapaz da loja`
  - `pai nao consigo atender agora to numa reuniao, faz pra mim por favor, depois te explico. me manda o comprovante`
- **Sinais de texto:** `NUM_NOVO`, vocativo familiar (mãe, pai, vó, vô, tia), `PIX`, `URG`, `EVITA_VOZ`, "te devolvo amanhã", "manda o comprovante", chave de terceiro.
- **Sinais de contexto:** `NAO_SALVO` + `PRIMEIRA_CONVERSA` + `FOTO_FAMILIAR` (sinal muito forte). Vocativo familiar vindo de número não salvo. Pedido de dinheiro em até cerca de 10 mensagens.
- **Orientação:** ligue para o número **antigo** do parente que está salvo na agenda. Faça uma pergunta que só ele saberia responder. Não transfira dinheiro sem falar por voz.

### 2.2 Clonagem do WhatsApp pelo código de 6 dígitos

- **Como funciona:** o golpista tenta registrar o WhatsApp da vítima em outro aparelho. O WhatsApp envia à vítima um SMS com o código. O golpista então pede esse código com um pretexto:
  - "mandei o código pro seu número por engano"
  - falso suporte do WhatsApp
  - falsa pesquisa ou cadastro, como Mercado Livre, OLX, posto de saúde, "atualização cadastral"
  - falsa central

  Com o código, ele toma a conta e pede dinheiro aos contatos (§2.1). Variação: o contato **conhecido** cuja conta já foi tomada pede o código. Fontes: ESET, Serasa, Febraban, O Antagonista.
- **Exemplos:**
  - `oi! desculpa, mandei um codigo de 6 digitos pro seu numero sem querer, pode me passar? é urgente`
  - `Olá, aqui é do suporte WhatsApp. Detectamos atividade incomum na sua conta. Para evitar o bloqueio, informe o código que você recebeu por SMS.`
  - `Bom dia sra, é da UBS, estamos atualizando o cadastro da vacina, vai chegar um codigo no seu celular, me fala ele pra confirmar`
- **Sinais de texto:** `CODIGO` (fortíssimo), "código que chegou/vai chegar", "6 dígitos", "suporte WhatsApp", "verificação", `AMEACA` (bloqueio da conta).
- **Sinais de contexto:** chega logo depois de um SMS de código que o usuário não pediu (o detector não vê isso). Pode vir de contato salvo cuja conta foi tomada.
- **Orientação:** nunca passe o código para ninguém, nem para conhecidos. O WhatsApp não pede esse código. Ative a confirmação em duas etapas.

### 2.3 Falso funcionário do banco / falsa central de segurança / falso gerente

- **Como funciona (WhatsApp, SMS e ligação):**
  1. Chega um alerta de "compra suspeita", "Pix não reconhecido" ou "conta invadida". No WhatsApp, o perfil usa logotipo e às vezes foto de funcionário real. A Febraban alertou em out/2026 para perfis com o logotipo **da própria Febraban** e mensagens começando com "assunto urgente".
  2. A vítima é levada a ligar para um 0800 falso ou recebe a ligação. O número pode aparecer falsificado (spoofing).
  3. O golpista pede senha, token, código ou dados do cartão, ou manda fazer "Pix de segurança", "transferência teste" ou "estorno" para uma "conta segura".
  4. Pode emendar com a mão fantasma (§2.16) ou com o falso motoboy que busca o cartão.

  Fontes: Febraban (Agência Brasil, jan/2024; Fast Company, mar/2026), Idec.
- **Exemplos:**
  - `[BANCO] Compra de R$ 4.789,00 aprovada no cartão final 4421 em MAGAZINE. Não reconhece? Ligue 0800 591 2210`
  - `Sr. José, aqui é a Carla da central de segurança do seu banco. Identificamos um pix de R$ 2.300 saindo da sua conta. Foi o senhor? Se não foi preciso fazer o procedimento de estorno agora pra não perder o valor`
  - `Para proteger seu saldo vamos transferir para uma conta segura temporária. Me informe o código que chegou no seu celular para confirmar`
- **Sinais de texto:** `AUTORIDADE` (banco, central, setor de fraude), `AMEACA`, "conta segura", "estorno", "transferência teste", "Pix de segurança", `CODIGO`, pedido de senha ou token, número 0800 dentro da mensagem, "não desligue", "cartão final XXXX".
- **Sinais de contexto:** `NAO_SALVO`, nome institucional sem selo verificado, primeira conversa, telefone para retorno incluído no texto.
- **Orientação (Febraban):** banco **não** liga nem manda mensagem pedindo senha, token, número de cartão, transferência para regularizar a conta ou instalação de aplicativo. Desligue e ligue para o número do **verso do cartão**, de preferência de outro telefone. O golpista às vezes continua na linha simulando a central.

### 2.4 Falsa taxa de encomenda (Correios / transportadora / "taxa das blusinhas")

- **Como funciona:** chega SMS ou WhatsApp dizendo que a encomenda está "retida na alfândega" ou "aguardando taxa". O link leva a um site que imita os Correios, às vezes já mostrando o CPF e o nome da vítima, e cobra Pix. Variações: "endereço incompleto", "tentativa de entrega".
- **Fato oficial:** cobranças legítimas de importação aparecem só no "Minhas Importações", no site ou app dos Correios. Taxa de importação não é cobrada por link.
- **Exemplos:**
  - `CORREIOS: Seu objeto BR38271xxxBR foi retido para fiscalizacao. Pague a taxa de R$ 39,90 ate hoje para evitar devolucao: correios-rastreio[.]online/xxxx`
  - `Olá! sua encomenda nao pode ser entregue por endereço incompleto. Atualize em: bit[.]ly/...`
  - `Sua compra internacional foi tributada. Regularize via PIX copia e cola abaixo`
- **Sinais de texto:** "retido", "alfândega", "fiscalização", "taxa", código de rastreio, `LINK` fora de `correios.com.br`, `URG` ("até hoje"), `PIX`.
- **Sinais de contexto:** `NAO_SALVO`, número comum (não remetente oficial), SMS de número longo.
- **Orientação:** não clique. Confira o rastreio digitando você mesmo `correios.com.br` ou no app.

### 2.5 Falso empréstimo consignado / portabilidade / "devolução de desconto do INSS"

- **Como funciona (várias mensagens):**
  - Oferta não solicitada de crédito ou portabilidade com "juros menores".
  - Ou: "o senhor tem um empréstimo que não fez, vamos cancelar". Golpe da devolução: deposita-se um valor na conta e pede-se que a vítima "devolva" via Pix ou boleto, mas o contrato continua ativo.
  - Ou: "ressarcimento dos descontos indevidos do INSS mediante taxa", ligado à fraude dos descontos associativos de 2025.
  - Ou: falso empréstimo com taxa antecipada. A Febraban (out/2026) alerta para golpistas que usam o nome dela para justificar a taxa.

  A portabilidade real acontece entre instituições reguladas e nunca exige depósito prévio. Fontes: Idec, Febraban, Meu Tudo, Migalhas.
- **Exemplos:**
  - `Aposentado(a) INSS: o sr(a) tem direito a reduzir a parcela do seu consignado. Portabilidade aprovada com liberação de troco de R$ 6.400. Me chame aqui pra finalizar`
  - `Dona Maria, caiu na sua conta R$ 3.250 de um emprestimo que foi feito por engano no seu nome. Pra cancelar a sra precisa devolver pelo pix abaixo, senao vai descontar 84x no seu beneficio`
  - `Você tem valores a receber da devolução dos descontos indevidos do INSS. Para liberar é necessário pagar a taxa de R$ 147,00 de custas`
- **Sinais de texto:** "consignado", "portabilidade", "margem", "troco", "aposentado", "benefício", "INSS", "devolver", "caiu na sua conta", `TAXA`, `GANHO`, pedido de documento ou selfie.
- **Sinais de contexto:** `NAO_SALVO`, primeira conversa, nome "Correspondente bancário" ou nome de banco.
- **Orientação:** não devolva dinheiro por Pix nem por boleto que chegou por mensagem. Procure o banco pelo app ou pela agência. Confira os descontos no Meu INSS ou no 135. Ninguém cobra taxa para liberar empréstimo ou ressarcimento.

### 2.6 Falsa "prova de vida" do INSS / benefício bloqueado

- **Como funciona:** chega SMS ou WhatsApp dizendo que o benefício será suspenso por falta de prova de vida, com link para um "formulário" que captura senha do gov.br, dados bancários e selfie. Variação: falso servidor que vai "visitar em casa" ou pede vídeo.
- **Atenção, falso positivo importante:** desde 2026 o governo **envia** avisos legítimos de prova de vida pelo WhatsApp, pela conta verificada **"Governo do Brasil" com selo azul**, e pela caixa postal do gov.br. Esses avisos **não trazem links externos**, não pedem senha, CPF nem pagamento (Tribuna de Minas, 19/05/2026; NSC Total, 14/08/2026). Matérias mais antigas dizem que "o INSS não faz contato por WhatsApp". O detector precisa tratar a conta oficial verificada e sem link como baixo risco.
- **Exemplos (golpe):**
  - `INSS INFORMA: Seu beneficio sera BLOQUEADO em 48h por falta de prova de vida. Regularize agora: inss-provadevida[.]com/...`
  - `Sr(a) aposentado(a), para manter seu pagamento envie foto do documento e uma selfie segurando o documento para validacao`
  - `Um servidor do INSS irá até sua residência amanhã para realizar a prova de vida. Confirme seu endereço e CPF`
- **Sinais de texto:** "prova de vida", "benefício bloqueado/suspenso", `LINK` fora de `gov.br`, "selfie", "foto do documento", "visita", `URG` ("48h").
- **Sinais de contexto:** remetente não é a conta oficial verificada. `NAO_SALVO`. SMS de número comum.
- **Orientação:** confira no app Meu INSS, no gov.br ou pelo 135. O INSS não manda link de regularização nem pede selfie ou pagamento por mensagem.

### 2.7 Falso prêmio / sorteio / "Nota Fiscal premiada" / brinde

- **Como funciona:** "você foi sorteado". Para receber, a vítima tem que pagar uma "taxa de liberação" ou "validação da Receita", compartilhar com os contatos, ou informar dados num link. Variação presencial: falso brinde de aniversário entregue com maquininha adulterada (Febraban).
- **Fato oficial:** a Caixa nunca cobra taxa para liberar prêmio de loteria. Prêmios de programas estaduais (Nota Paraná, etc.) aparecem só no app ou site oficial.
- **Exemplos:**
  - `PARABÉNS!!! Seu CPF foi sorteado na promoção de aniversário e você ganhou R$ 5.000. Para resgatar pague a taxa de validação de R$ 49,90`
  - `Você ganhou um kit de presente da sua farmacia! confirme o endereço de entrega no link e pague somente o frete`
  - `Compartilhe essa mensagem com 10 contatos para liberar seu premio de R$ 1.000 no pix`
- **Sinais de texto:** `GANHO` ("parabéns", "sorteado", "ganhou", "resgatar"), `TAXA` ("frete", "taxa de liberação"), `LINK`, "compartilhe com X contatos", emojis em excesso, CAIXA ALTA.
- **Sinais de contexto:** `NAO_SALVO`, `ENCAMINHADA`.
- **Orientação:** prêmio de verdade não cobra taxa nem frete. Se você não se inscreveu, não ganhou.

### 2.8 Falsa vaga de emprego / "renda extra" / curtir vídeos (golpe da tarefa)

- **Como funciona (várias mensagens, dias):**
  1. Mensagem não solicitada de "recrutadora" de agência de marketing: "ganhe R$ 100 a 1.500 por dia curtindo vídeos".
  2. Pagam R$ 5 a 20 nas primeiras tarefas para criar confiança.
  3. Levam a vítima para Telegram ou grupo.
  4. Passam a exigir "tarefas pagas" ou "investimento" para "desbloquear comissão", com valores crescentes.

  Polícia Civil do CE e do RJ relatam perdas de R$ 3 mil a R$ 60 mil (Diário do Nordeste). Alcança aposentados que buscam renda complementar.
- **Exemplos:**
  - `Olá! Sou Juliana da agência MKT Digital, vi seu perfil e temos uma vaga home office. Você só precisa curtir vídeos no YouTube e ganha R$ 20 por tarefa. Tem interesse?`
  - `Parabéns, você concluiu 3 tarefas! Para liberar sua comissão de R$ 480 faça a tarefa VIP de R$ 200 que retorna 30%`
  - `Me passa sua chave pix pra eu enviar seu primeiro pagamento de R$ 15 🙂`
- **Sinais de texto:** "renda extra", "home office", "curtir", "seguir", "avaliar", "tarefa", "comissão", "recrutador(a)", "Telegram", "ganhe R$ X por dia", "tarefa VIP", "desbloquear".
- **Sinais de contexto:** `NAO_SALVO`, `DDI_ESTRANGEIRO` (muito comum: +62, +84, +1, +44), primeira conversa sem motivo.
- **Orientação:** ninguém paga para você curtir vídeos. Se pedirem dinheiro para liberar dinheiro, é golpe.

### 2.9 Golpe do Pix errado ("mandei por engano, devolve")

- **Como funciona:** o golpista manda um Pix de verdade para a vítima. Depois manda mensagem pedindo que ela "devolva" para **outra** chave. Em seguida abre um MED (Mecanismo Especial de Devolução) alegando fraude e recebe o valor duas vezes. Variação: comprovante falso de Pix que nunca entrou. Segundo o BC, Pix enviado por engano não está no escopo do MED. A orientação é devolver só pela função "Devolver" do próprio app do banco, na transação original (BP Money, WeLiveSecurity).
- **Exemplos:**
  - `oi boa tarde, fiz um pix de 350 pra senhora por engano, era pra minha cliente, consegue devolver? pode mandar nessa chave aqui que é da minha esposa`
  - `moça por favor me ajuda, mandei errado o dinheiro do aluguel, olha o comprovante 🙏 devolve pfv`
  - `já te mandei o comprovante, se nao devolver vou ter que registrar BO`
- **Sinais de texto:** "por engano", "errado", "devolve", "devolver", "comprovante", chave diferente, ameaça leve de BO.
- **Sinais de contexto:** `NAO_SALVO`, primeira conversa, presença de comprovante (imagem).
- **Orientação:** confira no app do banco se o dinheiro entrou mesmo. Se entrou, devolva **apenas** pelo botão "Devolver" daquela transação, nunca para outra chave.

### 2.10 Golpe do Pix agendado / comprovante falso (quando o idoso vende algo)

- **Como funciona:** o "comprador" manda comprovante de Pix **agendado** ou adulterado, retira o produto e depois cancela o agendamento. Sinal: a palavra "Agendado" ou uma data futura no comprovante (Meu Tudo, Canaltech, Tecnoblog).
- **Exemplos:**
  - `Pronto, fiz o pix, segue o comprovante. Meu motorista já passa aí pra buscar`
  - `o banco ta demorando pra cair mas ja ta agendado ok, pode liberar a mercadoria`
- **Sinais de texto:** "agendado", "vai cair", "já paguei, pode liberar", "motorista/motoboy vai buscar".
- **Orientação:** só entregue o produto depois de ver o dinheiro no extrato.

### 2.11 Falsa cobrança / boleto falso

- **Como funciona:** boleto adulterado com o nome da empresa real (energia, plano de saúde, financiamento), mas beneficiário diferente. Ou "acordo" de dívida com desconto por WhatsApp. Em 2024 foi o 7º do ranking Febraban, com 13 mil reclamações.
- **Exemplos:**
  - `Prezado cliente, identificamos fatura em atraso. Para evitar o corte de energia, pague o boleto atualizado em anexo com 30% de desconto até hoje`
  - `Segue 2ª via do seu plano de saúde, o código de barras mudou por causa da troca de banco`
- **Sinais de texto:** "2ª via", "boleto atualizado", "fatura em atraso", "corte", "desconto à vista hoje", "mudou o banco", PDF anexo.
- **Sinais de contexto:** `NAO_SALVO`, nome da empresa sem selo.
- **Orientação:** pegue a 2ª via só no app ou site oficial. Confira se o **beneficiário/CNPJ** no app do banco é a empresa certa.

### 2.12 Detran / multa / CNH suspensa / IPVA

- **Como funciona:** SMS em massa ("CNH será suspensa", "multa pendente", "IPVA com desconto"). O link leva a um site falso do gov.br ou do Detran que cobra Pix, em geral entre R$ 90 e R$ 193. A Associação Nacional dos Detrans identificou disparos em 19 estados (dez/2024). Nenhum Detran cobra por Pix nem envia link de cobrança por SMS ou WhatsApp.
- **Exemplos:**
  - `DETRAN: Sua CNH sera suspensa por pontuacao. Evite a suspensao pagando a multa com 40% desconto ate 23:59: detran-regulariza[.]com`
  - `SENATRAN informa: infração de trânsito pendente no seu CPF. Regularize: gov-br[.]multas-online.xyz`
  - `IPVA 2026 com 15% de desconto somente hoje via PIX`
- **Sinais de texto:** "CNH", "multa", "infração", "pontuação", "suspensão", "IPVA", "licenciamento", `LINK` fora de `.gov.br` (por exemplo, "gov" no caminho ou no subdomínio errado), `URG` ("até 23:59"), `PIX`.
- **Orientação:** consulte só a Carteira Digital de Trânsito ou o site oficial do Detran do seu estado, digitando o endereço.

### 2.13 Receita Federal / CPF irregular / CPF cancelado / malha fina

- **Como funciona:** SMS, e-mail ou WhatsApp dizendo "CPF irregular/será cancelado" ou "pendência no IR". O link mostra dados reais da vítima e uma "dívida" com desconto para pagar por Pix. A Receita não cobra por Pix (só por DARF) e não manda aviso por SMS ou WhatsApp. Fontes: Olhar Digital (mar/2026), InfoMoney, Contábeis.
- **Exemplos:**
  - `RECEITA FEDERAL: Seu CPF ***.482.***-** consta como IRREGULAR e sera CANCELADO em 24h. Regularize: receita-regularizar-cpf[.]com`
  - `Consta pendência na sua declaração do IR 2026. Evite multa e bloqueio de conta pagando a guia com desconto via pix`
- **Sinais de texto:** "CPF irregular", "cancelado", "suspenso", "malha fina", "pendência", "Receita", "regularize", `PIX` + Receita (combinação impossível no mundo real), `LINK` fora de `gov.br`.
- **Orientação:** consulte a situação do CPF no site da Receita ou no e-CAC, digitando o endereço.

### 2.14 Golpe do amor / romance

- **Como funciona (semanas ou meses):**
  1. Perfil falso, em geral militar dos EUA, médico em missão, engenheiro de plataforma, cantor ou investidor estrangeiro.
  2. Contato por rede social, depois WhatsApp.
  3. Muitas declarações de afeto e planos de casamento.
  4. Pedidos de dinheiro: taxa para liberar "pacote/presente" na alfândega, passagem, hospital, "investimento" em cripto.

  Casos com idosos: R$ 2 mi (homem de 71 a 73 anos, RS, 2024), R$ 70 mil (mulher de 63 anos, DF, 2025), ~R$ 60 mil (Goiânia), ~R$ 500 mil (PA, 2025). Uma dissertação citada no PA indica vítimas mais frequentes entre mulheres de 40 a 59 anos.
- **Exemplos:**
  - `Good morning my love ❤️ bom dia meu amor, eu sonhei com você. Deus nos uniu`
  - `Querida, enviei uma caixa com presentes e dólares pra você, mas está retida na alfândega. Você precisa pagar a taxa de R$ 2.800 que eu te devolvo quando chegar aí`
  - `minha conta está bloqueada aqui na base militar, só você pode me ajudar meu amor, ninguém pode saber`
- **Sinais de texto:** termos de afeto intensos com alguém nunca encontrado ("meu amor", "querida", "Deus nos uniu"), mistura de inglês e português ou tradução automática, "militar", "missão", "plataforma", "herança", "pacote retido", "alfândega", `SEGREDO`, `TAXA`, cripto.
- **Sinais de contexto:** `DDI_ESTRANGEIRO`, primeira conversa, relacionamento só por texto, `EVITA_VOZ` ou vídeo.
- **Orientação:** quem você nunca viu pessoalmente e pede dinheiro é golpista. Converse com um familiar antes de transferir.

### 2.15 Falso sequestro / falso acidente (com ou sem voz clonada por IA)

- **Como funciona:** ligação ou mensagem, às vezes com áudio com a voz do neto clonada ou com choro. Diz que o parente foi sequestrado, preso ou sofreu acidente e exige Pix imediato, sem desligar e sem contar a ninguém. Também há "ligações mudas" para captar voz. Fontes: Idec, Serasa, Band (dez/2025), O Povo.
- **Exemplos:**
  - `vó me ajuda pelo amor de deus, bati o carro e o cara quer chamar a policia, preciso de 3 mil agora, nao conta pra minha mae`
  - `Estamos com seu filho. Se desligar ou chamar a polícia ele morre. Faça o pix de R$ 5.000 na chave abaixo em 20 minutos`
  - `[áudio] mãe... me ajuda... (choro)`
- **Sinais de texto:** `EMOCAO`, `URG` extremo (minutos), `SEGREDO`, "polícia", "preso", "acidente", "hospital", "fiança", ameaça de morte, `PIX`.
- **Sinais de contexto:** `NAO_SALVO`, áudio vindo de número desconhecido.
- **Orientação:** desligue. Ligue para o parente e para outros familiares pelo número salvo. Combine em família uma **palavra-senha**. Chame a polícia (190).

### 2.16 Mão fantasma / acesso remoto (instalar aplicativo)

- **Como funciona:** falso funcionário do banco, da operadora ou do "suporte" manda instalar um app "de segurança" ou "de atendimento" (AnyDesk, TeamViewer, RustDesk ou APK). Com isso, controla o celular e faz Pix enquanto a tela parece normal ou "em atualização". Em 2024 foi o 9º do ranking Febraban, com 5 mil reclamações.
- **Exemplos:**
  - `Para cancelar a compra indevida baixe o aplicativo de proteção do banco pelo link e me informe o número que aparecer na tela`
  - `Sr, instale o app "Suporte Seguro" na Play Store e aceite as permissões, vou acompanhar o procedimento daqui`
  - `baixe a atualização de segurança do app do banco: [link].apk`
- **Sinais de texto:** `INSTALAR`, nomes de apps de acesso remoto, "permissões", "número que aparecer na tela", "acessibilidade", ".apk", "atualização de segurança", combinado com `AUTORIDADE`.
- **Orientação (Febraban):** banco nunca pede para instalar aplicativo. Se já instalou: desligue a internet, reinicie, desinstale e ligue para o banco.

### 2.17 Falso suporte do WhatsApp / falsa atualização / "WhatsApp Rosa"

- **Como funciona:** mensagem dizendo "sua conta será desativada", "verifique sua conta", "nova versão com cores" ou "WhatsApp Gold". Leva ao pedido de código (§2.2) ou à instalação de APK espião (ESET). O WhatsApp alerta para mensagens que cobram pelo uso do app, pedem para encaminhar mensagens ou pedem códigos.
- **Exemplos:**
  - `WhatsApp Suporte: sua conta viola nossos termos e será desativada em 24h. Para manter, confirme o código enviado por SMS`
  - `Chegou o novo WhatsApp Rosa 💖 com funções exclusivas, baixe aqui`
  - `Sua assinatura do WhatsApp venceu, pague R$ 9,90 para continuar usando`
- **Sinais de texto:** "suporte/equipe WhatsApp", "conta desativada", "violação", "verificar conta", "WhatsApp Rosa/Gold/Plus", "assinatura do WhatsApp", `CODIGO`, `INSTALAR`.
- **Orientação:** o WhatsApp é gratuito e não pede código. Só atualize pela loja oficial.

### 2.18 Links de programas e benefícios: Desenrola, Valores a Receber (SVR), "auxílio", FGTS

- **Como funciona:**
  - Desenrola: link para falso site da Serasa ou do governo, que cobra "taxa de adesão" (por exemplo, R$ 92,80, citado em 2026). O programa oficial não cobra taxa.
  - SVR ("dinheiro esquecido"): link que rouba dados ou cobra de R$ 45 a R$ 90. O BC não envia links nem faz contato. O único site oficial é `valoresareceber.bcb.gov.br`, e o serviço é gratuito.
  - Auxílio ou benefício falso: cadastro que pede dados do cartão da Caixa (ESET).
- **Exemplos:**
  - `Banco Central: Identificamos R$ 1.287,43 esquecidos em seu CPF. Resgate via PIX hoje: valores-receber-bc[.]com`
  - `DESENROLA 2026: limpe seu nome com até 99% de desconto. Pague apenas a taxa de adesão de R$ 92,80. Últimas vagas!`
  - `Saque liberado do FGTS para aposentados, cadastre seu cartão no link`
- **Sinais de texto:** "valores a receber", "dinheiro esquecido", "Desenrola", "limpa nome", "nome sujo", "auxílio", "FGTS", "saque liberado", `TAXA`, `GANHO`, `LINK` fora de `gov.br`/`bcb.gov.br`, "últimas vagas", "99% de desconto".
- **Orientação:** consulte digitando você mesmo `valoresareceber.bcb.gov.br` ou o site oficial do programa. Ninguém cobra taxa para liberar.

### 2.19 Golpe do falso advogado / falsa indenização judicial

- **Como funciona:** o golpista usa dados públicos de processos (muitos de idosos contra INSS ou bancos) e o nome e a foto de advogado real. Diz que "saiu o alvará" e pede Pix de "custas", "honorários" ou "taxa de liberação". Às vezes pede vídeo para "validação facial". Tribunais não recebem por Pix. Em mai/2025 a OAB já somava mais de 2.100 denúncias. Em 2026 há relatos de voz clonada por IA (Band, ago/2026).
- **Exemplos:**
  - `Boa tarde Sr. Antônio, sou o Dr. Ricardo do escritório que cuida da sua ação contra o INSS. Ganhamos! O alvará de R$ 38.540 foi liberado, mas precisa recolher as custas finais de R$ 1.290 hoje`
  - `Para receber, a sra precisa gravar um vídeo segurando o documento para o banco validar`
- **Sinais de texto:** "processo", "ação", "alvará", "liberado", "custas", "honorários", "indenização", "Dr./Dra.", número de processo, `TAXA`, `URG`, vídeo ou selfie.
- **Sinais de contexto:** número diferente do advogado salvo; `NAO_SALVO`.
- **Orientação:** ligue para o escritório pelo número que você já tinha. Justiça não cobra por Pix.

### 2.20 Falso investimento / cripto / "robô do Pix"

- **Como funciona:** grupo ou contato promete rendimento alto e rápido. Mostra prints de lucro, libera um pequeno saque e depois bloqueia tudo. Em 2024 foi o 5º do ranking Febraban, com 31 mil reclamações. Frequentemente se combina com o golpe do romance.
- **Exemplos:** `Invista R$ 500 e receba R$ 2.000 em 24h, sem risco, garantido`; `entre no grupo VIP de sinais`.
- **Sinais de texto:** "rendimento garantido", "sem risco", "lucro diário", "cripto", "robô", "grupo VIP", multiplicadores (2x, 10x).

---

## 3. Mensagens legítimas que parecem golpe (falsos positivos difíceis)

| Caso legítimo | Exemplo típico | O que diferencia (features) |
|---|---|---|
| **SMS ou WhatsApp de código que a própria pessoa pediu** | `Seu código do WhatsApp: 482-193. Não compartilhe este código.` / `BANCO: Use o codigo 739201 para confirmar seu acesso. Nunca informe a ninguem.` | O texto **manda não compartilhar** e não pede resposta. Vem de remetente-serviço (short code ou conta verificada), sem nome de pessoa. **Regra:** código + "não compartilhe" = baixo risco. Código + "me passa" ou "me informa" = alto risco. |
| **Alerta real de compra do banco** | `BANCO: Compra aprovada R$ 89,90 MERCADO X cartão final 1234.` | Alerta legítimo é **informativo**, sem telefone para retorno e sem link, ou manda usar o app. O falso traz 0800, link ou "responda SIM". Bancos como Itaú e Bradesco usam WhatsApp **verificado** (selo). *Não encontrei fonte oficial sobre os short codes de SMS de cada banco.* |
| **Aviso oficial do governo (prova de vida)** | Conta "Governo do Brasil", com selo azul, avisando para fazer a prova de vida pelo app gov.br | Conta verificada, **sem link externo**, sem pedido de dados ou pagamento. Desde 2026 (Tribuna de Minas, NSC Total). |
| **Familiar real pedindo dinheiro** | `mãe, me empresta 200 até sexta? te devolvo` (do contato salvo, com anos de histórico) | Contato salvo + histórico longo + mesmo número. Não alega troca de número e aceita ligação. **Regra:** o pedido de Pix pesa muito menos com histórico. Reduza, mas não zere, porque a conta pode ter sido clonada. Pedido de código vindo de contato salvo continua alto risco. |
| **Familiar que trocou de número de verdade** | `Oi vó, é o Pedro, troquei de chip, salva aí. Te ligo à noite` | Igual ao início do golpe. Diferença só no **comportamento posterior**: não pede dinheiro e aceita ligação. O alerta deve ser **leve** ("confirme ligando para o número antigo") e só subir se aparecer dinheiro ou código. |
| **Clínica, farmácia ou laboratório confirmando consulta** | `Olá Sra. Maria, confirmamos sua consulta com Dr. Paulo dia 12/11 às 14h. Responda 1 para confirmar ou 2 para remarcar.` | Sem pagamento, sem link de pagamento, sem pedido de código. Às vezes vem de contato salvo ou conta comercial. "Responda 1/2" é padrão legítimo. **Atenção:** "vai chegar um código, me passa pra confirmar a consulta" é golpe. |
| **Entrega real** | `Seu pedido #48213 saiu para entrega hoje. Acompanhe pelo app.` / entregador: `tô aqui na portaria` | Não cobra taxa e menciona loja ou pedido que a pessoa reconhece. Nos Correios, a cobrança real só aparece em "Minhas Importações". Entregador pedindo "taxa" na maquininha por presente inesperado é golpe (Idec, Febraban). |
| **Cobrança real** | `Sua fatura de outubro vence dia 15. Acesse o app para 2ª via.` | Manda usar o canal oficial, sem "desconto só hoje". Beneficiário confere no app do banco. |
| **Lembrete de consignado/benefício por correspondente legítimo** | Raro e difícil. | Recomendação: sempre risco moderado para oferta de crédito não solicitada a idoso, mesmo legítima. O Idec orienta não responder a ofertas não solicitadas. |
| **Pix errado verdadeiro** | Pessoa realmente enganada pedindo devolução | Mesma orientação para os dois casos: devolver só pelo botão "Devolver" do app, na transação original. O alerta é útil nos dois casos. |
| **Grupos de família, igreja e condomínio** | Correntes, rifas beneficentes, "Pix para a festa" | Mensagem em grupo, de membro salvo e com histórico. Risco moderado só se houver `LINK` + `GANHO`. |

**Princípios para reduzir falsos positivos:**
1. **Ação pedida > assunto.** Falar de banco, INSS ou código não é risco. **Pedir** para enviar código, clicar, instalar, pagar taxa ou transferir é.
2. **Direção do código:** "não compartilhe" (legítimo) vs. "me passa/informe" (golpe).
3. **Relação:** contato salvo com histórico reduz o risco, mas nunca o zera para pedido de código ou instalação de app.
4. **Combinações impossíveis no mundo real:** órgão público + Pix; banco + "instale app"; prêmio + taxa; INSS + selfie por WhatsApp; Receita + link fora de `gov.br`. Essas pesam muito.
5. **Domínio:** `.gov.br`, `bcb.gov.br` e `correios.com.br` são legítimos. "gov" no caminho ou em domínio `.com`/`.xyz`/`.online` é forte sinal de golpe. Encurtadores (bit.ly etc.) aumentam o risco.

---

## 4. Vulnerabilidade de idosos e o que o alerta deve dizer

### 4.1 Fatores de vulnerabilidade (com fonte)
- **Baixo letramento digital e dificuldade com o aparelho.** Apontado por artigos acadêmicos brasileiros (UFAM, PUC-SP *Cadernos de Tecnologia*, FEF) e pela Seade 2025: 68% dos idosos de SP acham quase impossível se proteger.
- **Isolamento social e solidão.** Usar o digital para aliviar a solidão aumenta a exposição ao golpe do amor e a contatos amistosos (anais acadêmicos).
- **Confiança em autoridades e instituições.** A cartilha de engenharia social da Febraban lista confiança, medo, ganância, solidariedade e ingenuidade como gatilhos explorados.
- **Renda previsível e "pré-aprovada".** Aposentadoria e pensão com margem consignável atraem golpes de consignado e portabilidade. Vazamentos de dados previdenciários foram citados pelo Idec.
- **Vínculo afetivo com filhos e netos.** É o que o golpe do falso parente e o falso sequestro exploram. Foto de perfil é muitas vezes o único critério de identificação (caso do SBT News, 2025).
- **Limitações cognitivas, auditivas ou visuais** (PUC-SP) dificultam ver o domínio, a palavra "Agendado" ou o número do remetente.
- **Vergonha e subnotificação.** Muitos não contam à família. Só 30% das vítimas de Pix ou boleto registraram BO (Datafolha).
- **Contraponto (para não estereotipar):** o DataSenado 2024 mostra jovens como maior fatia das vítimas, e a Seade mostra mais tentativas entre 30 e 59 anos. O idoso é alvo preferencial de **tipos específicos**: consignado/INSS, falsa central, falso parente, falso sequestro, romance.

### 4.2 Recomendações oficiais (base para os textos de alerta)

| Situação | Orientação oficial | Fonte |
|---|---|---|
| Pedido de dinheiro de "número novo" | Ligue para o número **antigo** do familiar. Confirme por voz ou vídeo. Faça uma pergunta que só ele saberia. | WhatsApp FAQ; Febraban; MPDFT; Idec |
| Código de verificação | **Nunca** passe o código, nem a conhecidos. Ative a confirmação em duas etapas. | CERT.br ("Não passe senhas nem códigos de verificação"); Febraban; WhatsApp |
| Banco ligando ou escrevendo | Desligue. Ligue para o número **do verso do cartão**, de preferência de outro telefone. O banco não pede senha, token, cartão, transferência nem instalação de app. | Febraban (Agência Brasil 2024; Fast Company 2026) |
| Instalar app | Não instale nada a pedido de ninguém. Se instalou: desligue a internet, reinicie, desinstale e avise o banco. | Febraban |
| Links | Não clique. Digite você mesmo o endereço oficial. Desconfie até de conhecidos, porque a conta pode ter sido invadida. | CERT.br; WhatsApp |
| INSS | Confira no Meu INSS, no gov.br ou pelo 135. O INSS não manda link nem pede selfie ou pagamento por mensagem. | INSS (via NSC Total, Tribuna de Minas, 2026) |
| Órgãos públicos | Nenhum Detran, a Receita, o BC e a Febraban não cobram por Pix nem mandam link de cobrança por SMS ou WhatsApp. | Detrans/AND; Receita; BC; Febraban (out/2026) |
| Sequestro ou emergência | Desligue, ligue para o parente e para outros familiares, chame a polícia (190). Combine palavra-senha em família. | Idec; Serasa |
| Caiu no golpe | Avise o banco **imediatamente** (bloqueio e pedido de MED). Faça BO (delegacia online). Guarde prints e a chave Pix. Denuncie a conta no WhatsApp. Disque 100 em caso de violência contra pessoa idosa. | Febraban; CERT.br "Golpes: Caiu? Veja o que fazer"; MDHC |
| Regra geral | "Na dúvida, diga não e denuncie." "O site, app ou contato é oficial? Tem certeza de quem é a pessoa do outro lado? Conferiu os dados antes de pagar?" | CERT.br, fascículo *Golpes: Evite Fraudes* |

### 4.3 Sugestões de texto de alerta (linguagem simples, para idosos)
- Use frases curtas, verbo no imperativo, **uma ação** por alerta e fonte grande. Evite "phishing", "malware" e "engenharia social".
- **Número novo pedindo dinheiro:** "⚠️ Cuidado: alguém dizendo ser da família, de um número que você não tem salvo, está pedindo dinheiro. **Antes de pagar, ligue para o número antigo dessa pessoa.**"
- **Pedido de código:** "🛑 **Nunca passe este código para ninguém.** Nem o WhatsApp nem o banco pedem esse número. Quem pede quer roubar sua conta."
- **Falsa central:** "⚠️ Banco não pede senha, código nem transferência por mensagem. **Não responda. Ligue para o número que está atrás do seu cartão.**"
- **Instalar app:** "🛑 Ninguém do banco pede para instalar aplicativo. Não instale."
- **Órgão público + Pix ou link:** "⚠️ INSS, Receita, Detran e Correios não cobram por Pix nem mandam link por mensagem. Consulte só o aplicativo oficial."
- **Prêmio ou taxa:** "⚠️ Prêmio de verdade não cobra taxa. Se pedem dinheiro para liberar dinheiro, é golpe."
- **Emergência ou sequestro:** "⚠️ Calma. Desligue e ligue para seu familiar. Se precisar, ligue 190."
- Sempre que houver dúvida, sugira **"Mostre esta mensagem a alguém de confiança"**. Isso tem respaldo na orientação de consultar um familiar (Idec) e no caso em que o caixa do banco evitou o golpe.

---

## 5. Lacunas e cautelas
- **Não encontrei:**
  - estatística oficial de golpes por canal (WhatsApp vs. SMS) entre idosos;
  - valor de perdas por faixa etária;
  - documento original da Febraban com os "60% de aumento" e o "consignado como mais frequente";
  - lista oficial de short codes de SMS dos bancos.
- Os PDFs do CERT.br e da Febraban foram lidos parcialmente, como imagem. O conteúdo citado deles está restrito ao que foi visto.
- Muitas fontes são imprensa ou blogs que reproduzem alertas oficiais. Para citação formal, confirme no órgão de origem.
- **Status do SVR** (aberto ou suspenso em nov/2026): as fontes divergem. O detector não deve depender disso, porque link de SVR por mensagem é golpe em qualquer caso.

---

## 6. URLs consultadas

**Estatísticas**
- https://brasil61.com/n/anuario-de-seguranca-publica-brasil-registrou-mais-de-2-2-milhoes-de-casos-de-estelionato-em-2025-bras2616801
- https://www.bnewssaopaulo.com.br/noticias/policia/estelionato-bate-recorde-e-brasil-registra-258-golpes-por-hora-aponta-anuario.html
- https://www.cnnbrasil.com.br/nacional/datafolha-pais-tem-mais-de-45-mil-tentativas-de-golpe-financeiro-por-hora/
- https://www.metropoles.com/sao-paulo/brasileiros-celular-clonado
- https://www.gazetasp.com.br/policia/quase-2-mil-brasileiros-tiveram-o-celular-clonado-por-hora-no-ultimo/1161511/
- https://www12.senado.leg.br/radio/1/noticia/2025/08/18/mais-de-24-milhoes-de-pessoas-foram-vitimas-de-golpes-pelo-pix
- https://www12.senado.leg.br/noticias/infomaterias/2025/04/golpes-virtuais-aumentam-e-nao-fazem-distincao-de-idade
- https://www12.senado.leg.br/noticias/arquivos/2024/09/30/relatorio_apostasesportivas-golpesdigitais-endividamento-1.pdf
- https://monitormercantil.com.br/excesso-de-confianca-faz-com-que-60-dos-millennials-caiam-em-golpes-virtuais/
- https://movimentoeconomico.com.br/seguranca/2025/04/14/febraban-divulga-os-10-golpes-mais-aplicados-contra-clientes-bancarios/
- https://www.poder360.com.br/poder-economia/golpes-causaram-prejuizo-de-r-101-bi-em-2024-diz-febraban/
- https://www.em.com.br/mundo-corporativo/2026/07/7471760-fenasbac-e-gasa-lancam-estudo-sobre-golpes-digitais.html
- https://sbtnews.sbt.com.br/noticia/brasil/mais-de-80-dos-idosos-em-sao-paulo-ja-sofreram-tentativas-de-golpes-virtuais-diz-pesquisa
- https://viva.com.br/cidadania-e-direitos/de-olho-no-banco-veja-taticas-mais-comuns-utilizadas-por-golpistas.html
- https://jornalcontabil.com.br/noticia/golpes-financeiros-contra-idosos-cresceram-60-diz-febraban/
- https://www.correiobraziliense.com.br/cidades-df/2026/07/7457568-fraudes-contra-idosos-aumentam-em-todo-o-pais.html
- https://www.opovo.com.br/trends/mais-de-59-mil-denuncias-expoem-violencia-financeira-contra-idosos-pedidos-de-dinheiro-e-pressao-por-decisoes-sao-sinais-de-alerta/

**Órgãos oficiais e entidades**
- https://faq.whatsapp.com/2286952358121083
- https://cartilha.cert.br/fasciculos/golpes-evite-fraudes/fasciculo-golpes-evite-fraudes-grafica.pdf
- https://cartilha.cert.br/fasciculos/golpes-o-que-fazer/fasciculo-golpes-o-que-fazer.pdf
- https://cmsarquivos.febraban.org.br/Arquivos/documentos/PDF/cartilha_eng_social_atualizada_20.pdf
- https://agenciabrasil.ebc.com.br/economia/noticia/2024-01/como-evitar-cair-em-golpes-bancarios
- https://fastcompanybrasil.com/money/entenda-golpe-do-falso-gerente-alertado-pela-febraban/
- https://mercadoeconsumo.com.br/09/10/2026/noticias/febraban-alerta-que-criminosos-tem-usado-nome-da-entidade-para-aplicar-golpes/
- https://idec.org.br/dicas-e-direitos/10-principais-golpes-contra-pessoas-idosas
- https://pc.sc.gov.br/wp-content/uploads/2024/04/Cartilha-Prevencao-Golpes-1.pdf (não foi possível extrair o texto)
- https://www.mpmg.mp.br/data/files/EE/46/8B/7A/F023791055AA0269760849A8/60%20MAIS_DE%20OLHO%20VIVO%20NOS%20GOLPES_VERSAO%20DIGITAL.pdf (localizado, não lido)

**Tipos de golpe**
- https://sbtnews.sbt.com.br/noticia/brasil/golpes-por-whats-app-idosa-quase-cai-em-armadilha-ao-pensar-que-ajudava-a-filha
- https://canaltech.com.br/seguranca/mpdft-da-dicas-para-evitar-golpe-do-numero-novo-no-whatsapp/
- https://www.eset.com/br/artigos/golpe-do-whatsapp/
- https://blog.nubank.com.br/golpe-do-novo-numero/
- https://www.serasa.com.br/premium/blog/golpe-do-whatsapp-clonado-saiba-como-se-proteger-e-o-que-fazer-se-for-vitima/
- https://oantagonista.com.br/brasil/clonagem-de-whatsapp-continua-fazendo-vitimas-porque-tudo-comeca-com-um-codigo-que-parece-inofensivo/
- https://tribunademinas.com.br/noticias/19-05-2026/prova-de-vida-do-inss-governo-envia-mensagem-por-whatsapp-mas-alerta-contra-golpes.html
- https://www.nsctotal.com.br/economia/golpe-prova-de-vida-inss-sms-fals
- https://meutudo.com.br/blog/noticias/2026/08/05/golpes-mais-comuns-para-pegar-dados-dos-beneficiarios-inss/
- https://www.migalhas.com.br/depeso/428259/cuidado-o-golpe-da-portabilidade-do-consignado
- https://idec.org.br/idec-na-imprensa/ofertas-de-credito-chegam-sem-solicitacao-por-whatsapp
- https://www.infomoney.com.br/minhas-financas/banco-central-alerta-sobre-aumento-de-golpes-no-sistema-de-valores-a-receber
- https://www.serasa.com.br/blog/banco-convoca-idosos-resgatar-dinheiro/
- https://bpmoney.com.br/inovacao/ocasional/golpe-do-pix-errado-saiba-como-funciona-e-se-proteja/
- https://welivesecurity.com/pt/golpes-fraudes/golpe-do-pix-errado-o-que-e-como-funciona-e-como-nao-cair-na-fraude
- https://meutudo.com.br/blog/golpe-do-pix-agendado/
- https://tecnoblog.net/especiais/cuidado-com-o-pix-falso-golpistas-agendam-transferencia-e-cancelam-depois/
- https://diariodonordeste.verdesmares.com.br/negocios/o-que-e-o-golpe-da-mao-fantasma-saiba-como-se-prevenir-1.3271495
- https://www.serasa.com.br/premium/blog/golpe-da-mao-fantasma-dicas-para-se-proteger/
- https://diariodonordeste.verdesmares.com.br/seguranca/golpe-da-renda-extra-vitimas-relatam-prejuizo-de-r-4-a-r-60-mil-e-policia-civil-do-ce-investiga-1.3444483
- https://www.cnnbrasil.com.br/nacional/brasil/levantamento-aponta-boom-do-golpe-da-tarefa-no-brasil/
- https://www.agazeta.com.br/brasil/correios-alertam-sobre-golpe-cobrando-taxa-para-retirar-encomenda-0824
- https://canaltech.com.br/seguranca/golpe-usa-nome-dos-correios-para-enviar-links-de-cobranca-falsa-via-sms-296437/
- https://canaltech.com.br/seguranca/golpe-da-cnh-suspensa-usa-sms-falso-alerta-detran-saiba-como-se-proteger/
- https://olhardigital.com.br/2024/12/10/seguranca/o-que-e-o-golpe-da-cnh-suspensa-e-como-se-proteger/
- https://olhardigital.com.br/2026/03/04/seguranca/golpe-do-cpf-cancelado-no-whatsapp-saiba-como-se-proteger/
- https://www.infomoney.com.br/minhas-financas/novo-golpe-induz-contribuinte-a-regularizar-cpf-veja-o-que-fazer-para-nao-cair-em-cilada/
- https://www.contabeis.com.br/noticias/76130/rfb-alerta-para-golpe-com-falsas-pendencias-no-ir-e-risco-ao-cpf/
- https://www.serasa.com.br/limpa-nome-online/blog/golpe-do-desenrola-brasil/
- https://meutudo.com.br/blog/noticias/2026/05/14/criminosos-usam-desenrola-brasil-para-cobrar-taxa-falsa-via-pix-veja-como-se-proteger/
- https://www.serasa.com.br/premium/blog/como-funciona-o-golpe-do-falso-sequestro/
- https://www.band.com.br/ciencia-e-tecnologia/noticias/golpe-de-voz-por-ia-cuidado-com-audios-que-pedem-dinheiro-202512221241
- https://www.welivesecurity.com/pt/seguranca-digital/palavra-de-seguranca-como-se-proteger-de-golpes-com-ia/
- https://sbtnews.sbt.com.br/noticia/brasil/idosa-perdeu-mais-de-r-70-mil-apos-cair-no-golpe-do-amor-no-distrito-federal
- https://diariodopara.com.br/policia/paraense-cai-em-golpe-de-amor-virtual-e-perde-r-500-mil/
- https://www.tecmundo.com.br/seguranca/400544-golpe-do-amor-idoso-perde-r-2-milhoes-ao-ser-enganado-por-perfil-falso.htm
- https://www.gov.br/investidor/pt-br/penso-logo-invisto/romance-scam-quando-o-afeto-se-transforma-em-armadilha-emocional-e-financeira
- https://web.trf3.jus.br/noticias/Noticiar/ExibirNoticia/446216-campanha-alerta-para-golpe-do-falso-advogado
- https://meutudo.com.br/blog/?p=190958
- https://www.band.com.br/noticias/jornal-da-noite/ultimas/golpe-do-falso-advogado-usa-ia-para-clonar-vozes-de-defensores-202608072348
- https://monitordomercado.com.br/noticias/330193-trabalhadores-que-usam-pix-sao-o-novo-alvo-do-golpe-do-falso-premio-que-circula-no-whatsapp/
- https://tecnoblog.net/noticias/bradesco-usa-whatsapp-para-avisar-transacoes-suspeitas-do-cartao-de-credito/
- https://exame.com/brasil/anatel-deixa-de-exigir-uso-do-prefixo-0303-em-ligacoes-de-telemarketing/

**Acadêmico**
- https://www.periodicos.ufam.edu.br/index.php/BIUS/article/view/19429/12333
- https://seer.ufrgs.br/index.php/RevEnvelhecer/article/download/157123/100754/723415 (não foi possível extrair o texto)
- https://revistas.pucsp.br/index.php/cintec/article/download/74041/49458/253326
- https://fef.br/upload_arquivos/geral/arq_698de0c16c922.pdf
- https://www.grupounibra.com/repositorio/DIREIT/2024/estelionato-eletronico-contra-a-pessoa-idosa-uma-analise-a-luz-do-pacote-anticrime.pdf
