# `extension/` — a extensão do Chrome

Manifest V3. Ao lado de cada mensagem **recebida** no WhatsApp Web aparece um selo pequeno:

| selo | quando |
|---|---|
| 🟢 escudo verde + % (discreto) | menos de 35% |
| 🟡 **Atenção** | 35% a 69% |
| 🔴 **Cuidado** (+ contorno vermelho no balão) | 70% ou mais |

Clicando no selo abre um cartão flutuante com **o porquê** (até 3 motivos), **o que fazer** e **"Ouvir em voz alta"**
(vira **"Parar de ler"** enquanto fala; **Fechar** e **Esc** também calam a voz). Ao abrir, o foco vai para o cartão,
então dá para usar só o teclado: Tab chega aos botões e Esc fecha e devolve o foco ao selo.
O selo fica fora do fluxo da conversa (não empurra nada) e o cartão é uma janela própria, sempre dentro da tela.
A cor nunca aparece sozinha: sempre há % e ícone. Fonte Atkinson Hyperlegible (feita para baixa visão).
Texto do selo com contraste ≥ 4,5:1 nos temas claro e escuro do WhatsApp (conferido em `tests/unit/contraste.test.mjs`);
a letra maior vem ligada. Rolar a conversa leva o cartão junto com o selo; ele só fecha quando o selo sai da área visível.

## Instalar (modo desenvolvedor)

1. Rode `npm run copiar-engine` (copia o motor para `extension/engine/`).
2. Abra `chrome://extensions`, ligue o **Modo do desenvolvedor**.
3. Clique **Carregar sem compactação** e escolha a pasta `extension/`.
4. Abra o WhatsApp Web ou o simulador (`npm run simulador`).

## Arquivos

| arquivo | o que faz |
|---|---|
| `manifest.json` | permissões mínimas: só `storage`; roda em `web.whatsapp.com` e `localhost` (o pacote de `npm run pacote` tira o `localhost`) |
| `conteudo.js` | carrega os módulos |
| `modulos/adaptador.js` | **o único arquivo que conhece o HTML do WhatsApp** (conferido no WhatsApp real em 09/11/2026). Se o WhatsApp mudar, ajuste só aqui |
| `modulos/principal.js` | observa mensagens novas, chama o motor, coloca o selo (com cache por mensagem) |
| `modulos/selo.js` | o selo (ao lado do balão) e o cartão flutuante (Shadow DOM, para não brigar com o CSS da página) |
| `opcoes.html/js` | ligar/desligar avisos e letra maior (vem ligada) |
| `boas-vindas.html` | aberta uma vez, ao instalar: o que cada selo quer dizer, como usar, privacidade |
| `engine/` | cópia do motor (gerada por `npm run copiar-engine`) |

## Privacidade

Nada sai do computador: a análise é local, sem rede, e a extensão não guarda as conversas.
Não é um produto oficial do WhatsApp.
