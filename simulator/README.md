# `simulator/` — simulador local de mensagens (o "harness")

Uma página local que **imita a experiência** do WhatsApp Web (lista de conversas, balões, cabeçalho
com nome ou número), com visual próprio — sem logo ou marca do WhatsApp. O HTML usa a **mesma estrutura**
que o WhatsApp Web (`data-id`, `message-in`, `data-pre-plain-text`, `#main header span[title]`), então a
**mesma extensão** funciona aqui e no WhatsApp de verdade.

```bash
npm run simulador        # abre em http://localhost:4173/simulator/index.html
```

Para ver os selos, carregue a extensão no Chrome (veja `extension/README.md`) e abra o endereço acima.

## Painel do apresentador (à direita)

- **Conversas prontas** — escolha um cenário (falso filho, falsa central, filha de verdade, código do banco...) e toque automaticamente ou mensagem a mensagem.
- **Escrever como o outro lado** — digite ao vivo uma mensagem como se fosse o golpista.
- **Contato salvo na agenda** — liga/desliga para mostrar como o contexto muda o resultado.
- **Por que esse resultado?** — mostra o que o motor levou em conta (com pesos).

Parâmetros de URL: `?teste=1` (começa vazio, usado nos testes), `?sem-painel=1` (esconde o painel).

## API para testes (`window.simulador`)

`novoContato({conversa, nome, numero, salvo, verificado, grupo, historico})`, `receber(conversa, texto)`,
`enviar(conversa, texto)`, `abrir(conversa)`, `tocarCenarioInstantaneo(id)`, `reiniciar()`.

Os cenários ficam em `cenarios.js` e são **independentes** dos dados de treino.
