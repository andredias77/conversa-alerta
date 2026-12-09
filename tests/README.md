# `tests/` — testes

```bash
npm test            # tudo: unitários + E2E
npm run test:unit   # rápidos (motor, adaptador, paridade, sem segredos)
npm run test:e2e    # ponta a ponta: Chromium + extensão real + simulador
```

## Testes de ponta a ponta (o centro do projeto)

Cada **caso de uso** é um arquivo de dados em `casos/` e vira um teste que abre o Chromium com a
extensão carregada, toca a conversa no simulador e confere o selo. Exemplos:

| caso | o que garante |
|---|---|
| uc01 falso filho | "troquei de número" fica em atenção; o pedido de Pix seguinte fica vermelho |
| uc02 filho salvo | filho salvo, com conversa normal, pedindo Pix pequeno → verde |
| uc03 falsa central | pede código + instalar app → vermelho, orientação de ligar para o banco |
| uc04 código do banco | "não compartilhe este código" de conta verificada → verde |
| uc07 grupo da família | 20+ mensagens do dia a dia sem nenhum alarme |
| uc08 ao vivo | o apresentador digita um golpe e o selo aparece em menos de 1 s |
| uc09 enviada | mensagem que a própria pessoa enviou não ganha selo |
| uc10 cartão e voz | cartão abre com motivos, orientação, "pode errar" e voz |
| uc12 determinismo | o mesmo cenário 3 vezes → porcentagens idênticas |
| uc13 reabrir | trocar de conversa e voltar não duplica selos |
| famílias | 18 golpes e 16 legítimas difíceis, um por família |
| cartão: teclado e voz (`e2e/cartao.spec.mjs`) | foco vai ao cartão, Tab chega aos botões, Esc fecha sem vazar para o WhatsApp; "Ouvir" vira "Parar de ler"; Fechar cala a voz, clicar fora não. Usa uma voz falsa no mundo isolado da extensão (o headless não tem voz) |

Para adicionar um caso: acrescente um objeto em `casos/fluxos.json` (passos + esperado) e rode `npm run test:e2e`.

## Pastas

| pasta | conteúdo |
|---|---|
| `casos/` | casos de uso escritos à mão (E2E) e exemplos da pesquisa |
| `cego/` | provas cegas escritas por outro agente (não leia os textos se for mexer no motor!) |
| `e2e/` | o runner Playwright |
| `unit/` | testes rápidos |
| `servidor.mjs` | servidor estático do simulador |
