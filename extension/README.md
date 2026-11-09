# `extension/` — a extensão do Chrome

Manifest V3. Em cada mensagem **recebida** no WhatsApp Web aparece um selo:

| selo | quando |
|---|---|
| 🟢 **Parece seguro** | menos de 35% |
| 🟡 **Atenção** | 35% a 69% |
| 🔴 **Cuidado: pode ser golpe** | 70% ou mais |

Tocando no selo abre um cartão com **o porquê** (até 3 motivos), **o que fazer** e o botão **"Ouvir em voz alta"**.
A cor nunca aparece sozinha: sempre há texto e ícone. Fonte Atkinson Hyperlegible (feita para baixa visão).

## Instalar (modo desenvolvedor)

1. Rode `npm run copiar-engine` (copia o motor para `extension/engine/`).
2. Abra `chrome://extensions`, ligue o **Modo do desenvolvedor**.
3. Clique **Carregar sem compactação** e escolha a pasta `extension/`.
4. Abra o WhatsApp Web ou o simulador (`npm run simulador`).

## Arquivos

| arquivo | o que faz |
|---|---|
| `manifest.json` | permissões mínimas: só `storage`; roda em `web.whatsapp.com` e `localhost` |
| `conteudo.js` | carrega os módulos |
| `modulos/adaptador.js` | **o único arquivo que conhece o HTML do WhatsApp.** Se o WhatsApp mudar, ajuste só aqui |
| `modulos/principal.js` | observa mensagens novas, chama o motor, coloca o selo (com cache por mensagem) |
| `modulos/selo.js` | o selo e o cartão (Shadow DOM, para não brigar com o CSS da página) |
| `opcoes.html/js` | ligar/desligar avisos e letra maior |
| `engine/` | cópia do motor (gerada por `npm run copiar-engine`) |

## Privacidade

Nada sai do computador: a análise é local, sem rede, e a extensão não guarda as conversas.
Não é um produto oficial do WhatsApp.
