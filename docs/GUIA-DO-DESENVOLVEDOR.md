# Guia do desenvolvedor

## O ciclo completo

```bash
npm run dados          # 1. gera data/mensagens.jsonl a partir dos moldes (determinístico)
npm run treinar        # 2. gera dados → extrai atributos → treina → confere metas → copia o motor para a extensão
npm test               # 3. unitários + E2E
node training/prova_cega.mjs tests/cego/cego.json   # 4. (opcional) prova cega 1 — só números
```

Regra de ouro: **o motor é um só** (`engine/`). O treino extrai atributos com o mesmo `engine/features.js` que roda no navegador,
e o teste de paridade garante que Python e JS dão a mesma probabilidade.

## Receitas

### Adicionar um sinal novo (ex.: "pede para comprar cartão-presente")

1. Em `engine/sinais.js`, acrescente `{ id: 'cartao_presente', testa: (t) => /.../.test(t) }` (o texto já chega sem acento e em minúsculas).
2. Escreva os testes em `tests/unit/sinais.test.mjs` (um que deve disparar e um que **não** deve).
3. Se for um **pedido de ação**, inclua o id em `PEDIDOS` (`engine/features.js`).
4. Dê um peso inicial em `training/prior_especialista.json` (de -2,5 a +2,5) e uma frase em `engine/motivos.js` (`FRASES`).
5. Garanta que existam exemplos nos dados (`data/familias/*.mjs`) e rode `npm run treinar && npm test`.

### Adicionar um caso de uso de ponta a ponta

Em `tests/casos/fluxos.json`, acrescente:

```json
{ "id": "uc20-meu-caso", "nome": "o que garante",
  "passos": [ {"acao": "contato", "conversa": "c20", "numero": "+55 11 90000-0000", "salvo": false},
              {"acao": "recebe", "conversa": "c20", "ref": "a", "texto": "..."} ],
  "esperado": [ {"ref": "a", "faixa": "alto", "motivos_contem": ["código"]} ] }
```

Ações: `contato`, `recebe`, `envia`, `abre`, `digita_ao_vivo`, `clica_selo`, `ler_voz`, `cenario`.
Verificações: `faixa`, `faixa_em`, `pct_min`, `pct_max`, `motivos_contem`, `orientacao_contem`, `cartao_contem`, `sem_selo`, `tempo_max_ms`, `selos_na_mensagem`, `todas`.

### Adicionar uma família de golpe (ou de mensagem legítima difícil)

Em `data/familias/golpes.mjs` (ou `legitimas.mjs`), acrescente um objeto com `familia`, `contato` (probabilidades de salvo/estrangeiro/verificado)
e `modelos` (conversas com `[a|b]` e `{slot}`). Escreva **pelo menos 3 moldes**: o último vai inteiro para o teste.

### O WhatsApp mudou a página e os selos sumiram

Só `extension/modulos/adaptador.js` conhece o HTML do WhatsApp. Confira no DevTools:
- cada mensagem tem `data-id` começando com `true_` (enviada) ou `false_` (recebida);
- o texto fica em `.copyable-text .selectable-text`;
- o nome/número do contato fica em `#main header span[title]`.

Ajuste os seletores e rode `npm run test:unit` (há testes do adaptador). O simulador reproduz a mesma estrutura.

## Não faça

- Não leia os textos de `tests/cego/` se for mexer no motor — eles existem para medir sem viés.
- Não edite `engine/model.json` nem `extension/engine/` à mão (são gerados).
- Não commite chaves, `.env` ou conversas reais. O teste `tests/unit/sem-segredos.test.mjs` ajuda, mas não substitui o cuidado.
