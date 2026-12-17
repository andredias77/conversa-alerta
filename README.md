# Conversa Alerta

**Extensão para o WhatsApp Web que mostra, em cada mensagem recebida, a chance de ser golpe — pensada para pessoas idosas.**

Projeto extensionista. Tudo roda no computador da pessoa: **sem IA generativa, sem internet, sem enviar conversas para ninguém.**
A mesma mensagem sempre recebe a mesma nota (motor 100% determinístico).

<p>
<img src="docs/imagens/celular-02-filho-pix.png" width="200" alt="Falso filho pedindo Pix: selo vermelho, 99%">
<img src="docs/imagens/celular-04-filha.png" width="200" alt="Filha salva pedindo Pix: selo verde">
<img src="docs/imagens/celular-06-banco-codigo.png" width="200" alt="Código do banco com 'não compartilhe': selo verde">
<img src="docs/imagens/celular-08-falsa-central-cartao.png" width="200" alt="Falsa central pedindo código: cartão explicando o porquê">
</p>

Ao lado de cada mensagem recebida aparece um **selo pequeno**, discreto quando está tudo bem e mais visível só quando importa:

| selo | quando aparece |
|---|---|
| 🟢 escudo verde com a % (só a % e o ícone, bem discreto) | menos de 35% — parece seguro |
| 🟡 **Atenção** (chip amarelo) | de 35% a 69% |
| 🔴 **Cuidado** (chip vermelho + contorno vermelho no balão) | 70% ou mais |

Clicando no selo abre um **cartão flutuante** (não empurra a conversa) com **o porquê** (até 3 motivos em português simples),
**o que fazer** ("antes de qualquer Pix, ligue para o número antigo da pessoa") e o botão **"Ouvir em voz alta"**
(que vira **"Parar de ler"** enquanto fala). Funciona também pelo teclado: o foco vai para o cartão e **Esc** fecha.

**Regra de cautela ("melhor errar para o lado do cuidado"):** qualquer pedido de dinheiro ou chave Pix — de qualquer pessoa,
mesmo da família salva — fica no mínimo em **Atenção** ("confirme por telefone antes"). Pedido de dados do cartão, senha,
código recebido por SMS, instalação de app ou entrega de cartão fica no mínimo em **Cuidado** — a conta de um conhecido pode ter sido clonada.

**Vídeo de demonstração** (vertical, 1min50s): [`video/Conversa-Alerta-demo.mp4`](video/Conversa-Alerta-demo.mp4).

---

## Instalar sem programar (para quem vai usar)

1. Abra a página de [**Releases**](https://github.com/andredias77/conversa-alerta/releases/latest) e baixe o arquivo `conversa-alerta-<versão>.zip`.
2. Descompacte o arquivo (botão direito → **Extrair tudo**). Vai aparecer uma pasta chamada `conversa-alerta`.
   Guarde essa pasta num lugar fixo (por exemplo, em Documentos): **o Chrome lê a extensão dali, então não apague nem mova a pasta depois.**
3. No Chrome, digite `chrome://extensions` na barra de endereço e ligue o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e escolha a pasta `conversa-alerta`.
5. Abre uma página de boas-vindas explicando os selos. Depois é só abrir o [WhatsApp Web](https://web.whatsapp.com/).

O pacote só roda no WhatsApp Web. Para gerar um pacote: `npm run pacote` (sai em `dist/`).
Para publicar uma versão: suba a `version` em `extension/manifest.json`, faça commit e crie a tag `vX.Y.Z` com a mesma versão;
o GitHub Actions ([`.github/workflows/pacote.yml`](.github/workflows/pacote.yml)) monta o `.zip` e cria a Release.

## Comece em 3 minutos (para quem vai desenvolver)

Pré-requisitos: Node 20+, Google Chrome (ou Chromium). Python 3.11+ só para retreinar o motor.

```bash
git clone https://github.com/andredias77/conversa-alerta.git
cd conversa-alerta
npm install
npm run copiar-engine      # coloca o motor dentro da extensão
npm run simulador          # http://localhost:4173/simulator/index.html
```

Depois, no Chrome: `chrome://extensions` → ligue **Modo do desenvolvedor** → **Carregar sem compactação** → escolha a pasta `extension/`.
Abra o simulador (ou o WhatsApp Web) e as mensagens recebidas ganham o selo — as que já estão na tela e as que chegarem.
Atualizou o código? Clique em ↻ no cartão da extensão em `chrome://extensions` e recarregue a aba (F5).

**Testado no WhatsApp Web real** (09/11/2026): o adaptador foi ajustado ao HTML atual do WhatsApp (ids opacos, sem `message-in/out`;
a direção vem do remetente e do "rabinho" do balão). O simulador imita essa estrutura e os testes cobrem também o formato antigo.

No simulador, use o **painel do apresentador** (à direita) para tocar conversas prontas, digitar ao vivo como se fosse o golpista
e ver **por que** o motor deu aquela nota.

<img src="docs/imagens/simulador-falso-filho.png" alt="Conversa simulada com a aparência do WhatsApp Web: golpe do falso filho com os selos da extensão" width="820">

## Como funciona (a "caixa-preta")

```
mensagem + contexto da conversa  ──►  motor determinístico  ──►  chance de golpe (%) + motivos + o que fazer
```

1. **Sinais da pesquisa** — ~40 regras escritas a partir de `pesquisa/golpes-idosos.md`: pede Pix? pede o código que chegou por SMS?
   diz que trocou de número? se apresenta como banco/INSS? link fora do site oficial? avisa "não compartilhe"?
   O princípio central da pesquisa: **o que pesa é a ação pedida, não o assunto**.
2. **Contexto** — o contato está salvo na agenda? É conta verificada? Número estrangeiro? Vocês já conversam há tempo?
3. **Memória da conversa** — "antes, disse que trocou de número" + "agora pede Pix" = golpe clássico em várias mensagens.
4. **Regressão logística** — soma ponderada de tudo isso → probabilidade. Os pesos **começam no que a pesquisa indica** e são ajustados
   com dados sintéticos; a calibração é feita escondendo famílias inteiras de golpe, para o número não ficar confiante demais.

Detalhes: [`engine/README.md`](engine/README.md). Por que não usar um modelo de linguagem: testamos — ver [`docs/RESULTADOS.md`](docs/RESULTADOS.md).

## Resultados (honestos)

Prova cega com 200 mensagens escritas por um agente separado, sem acesso ao projeto:

| | |
|---|---|
| golpes pegos (amarelo ou vermelho) | **96%** (90% já em vermelho) |
| alerta **vermelho** em mensagem legítima | **6%** |
| alerta amarelo ou vermelho em mensagem legítima | 19% — de propósito: pedidos legítimos de dinheiro (familiar, vaquinha, prestador) recebem "confirme antes" |
| tempo por mensagem | **< 1 ms**, no computador da pessoa |

Os dados são sintéticos: isso **não** comprova eficácia no mundo real — é o que a próxima etapa (oficinas com pessoas idosas) deve medir.
Histórico completo (inclusive a primeira prova, antes da regra de cautela) em [`docs/RESULTADOS.md`](docs/RESULTADOS.md).

## Testes

```bash
npm test             # unitários + ponta a ponta
npm run test:e2e     # Chromium real + extensão real + simulador, casos de uso como "falso filho", "filha salva", "grupo da família"
```

O desenvolvimento foi guiado por **casos de uso de ponta a ponta** ([`tests/README.md`](tests/README.md)):
cada caso abre o navegador com a extensão, toca a conversa no simulador e confere o selo.

## Mapa do repositório

| pasta | o que tem | comece por |
|---|---|---|
| [`engine/`](engine/) | o motor de probabilidade (JS puro, usado no navegador e no treino) | `analisar.js` |
| [`extension/`](extension/) | a extensão do Chrome (Manifest V3) | `modulos/principal.js` |
| [`simulator/`](simulator/) | o simulador local de mensagens + painel do apresentador | `app.js` |
| [`data/`](data/) | geração dos dados sintéticos (golpes e legítimas difíceis) | `familias/golpes.mjs` |
| [`training/`](training/) | treino, calibração, relatórios, provas cegas | `treinar.py` |
| [`tests/`](tests/) | casos de uso E2E, unitários, provas cegas | `casos/fluxos.json` |
| [`pesquisa/`](pesquisa/) | pesquisa sobre golpes contra idosos (20 tipos, fontes) | `golpes-idosos.md` |
| [`docs/`](docs/) | resultados, guia de uso, guia do desenvolvedor, design | `GUIA-DO-DESENVOLVEDOR.md` |
| [`video/`](video/) | roteiro e projeto do vídeo de demonstração | `ROTEIRO.md` |

## Para contribuir

Leia o [`docs/GUIA-DO-DESENVOLVEDOR.md`](docs/GUIA-DO-DESENVOLVEDOR.md): como adicionar um sinal, um caso de uso, uma família de golpe,
e como ajustar o adaptador se o WhatsApp mudar a página. **Nunca commite chaves**: há um teste que falha se encontrar uma.

## Limites e cuidados

- Analisa só **texto** (áudio, imagem e vídeo ficam de fora).
- Não é produto oficial do WhatsApp; se o WhatsApp mudar o HTML, ajuste `extension/modulos/adaptador.js`.
- **O aviso pode errar.** Ele orienta; não decide. Na dúvida: ligue para quem você conhece, pelo número que você já tem.
- Privacidade (LGPD): nada sai do computador e nada é guardado.
