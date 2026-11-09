# `data/` — dados sintéticos de treino

Não existe base pública de mensagens de golpe de WhatsApp em português. Por isso **todos os dados são
sintéticos**, escritos a partir da pesquisa em `pesquisa/golpes-idosos.md`.

| arquivo | o que é |
|---|---|
| `familias/golpes.mjs` | moldes de mensagens de golpe, por família (falso parente, falsa central, INSS, ...) |
| `familias/legitimas.mjs` | moldes de mensagens **legítimas que parecem golpe** (filho salvo pedindo Pix, código do banco com "não compartilhe", entregador, ...) |
| `gerar.mjs` | expande os moldes com variações (sem acento, abreviações, erros de digitação, emojis). **Determinístico** (semente fixa) |
| `mensagens.jsonl` | resultado gerado (não edite à mão — rode `npm run dados`) |
| `extra/mensagens_extra.jsonl` | mensagens de treino escritas por **outro autor**, com estilo diferente, para dar diversidade |
| `resumo.json` | quantas mensagens por família e por divisão |

## Sintaxe dos moldes

```js
{ de: 'outro', t: '[Oi|Olá] {trat}, [troquei de número|esse é meu número novo]' }
//  [a|b|c] → sorteia uma opção      {trat} → preenche com "mãe", "vó", "tia"...
```

Cada mensagem tem `contato` (salvo ou não, verificado, grupo) e `historico` (mensagens anteriores),
porque **o contexto pesa tanto quanto o texto**.

## Divisão treino / validação / teste

O **último molde de cada família** vai inteiro para o teste: o modelo é avaliado em frases que nunca viu.
Além disso o treino usa validação **fora da família** (esconde famílias inteiras) para simular golpes novos.
