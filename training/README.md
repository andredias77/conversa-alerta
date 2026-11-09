# `training/` — treino e avaliação do motor

```bash
npm run treinar   # gera dados → extrai atributos → treina → confere metas → copia o motor para a extensão
```

## Passo a passo

1. **`extrair.mjs`** usa o **mesmo** `engine/features.js` do navegador para transformar cada mensagem em atributos.
   Assim o que foi treinado é exatamente o que roda na extensão (há um teste de paridade: diferença < 0,000001).
2. **`treinar.py`** ajusta uma **regressão logística com conhecimento prévio**:
   - cada sinal começa com o peso que a pesquisa indica (`prior_especialista.json`) e os dados ajustam a partir daí
     (regularização em torno do prior, não em torno de zero). Assim, um sinal raro nos dados não "some";
   - os hiperparâmetros são escolhidos com validação **fora da família** (cada rodada esconde famílias inteiras de golpe);
   - a calibração (Platt) usa essas previsões fora da família, para o número não ficar confiante demais;
   - escreve `engine/model.json` e `relatorio.md`.
3. **`relatorio.md`** — resultados, pesos mais fortes, calibração, família inédita, casos escritos à mão.

## Avaliações (da mais fácil para a mais honesta)

| conjunto | quem escreveu | para que serve |
|---|---|---|
| teste sintético | nós (moldes guardados) | regressões rápidas |
| `tests/casos/` | nós, à mão | casos de uso do produto (também viram testes E2E) |
| `tests/casos/pesquisa.json` | exemplos da pesquisa | usado no diagnóstico — **não é cego** |
| `tests/cego/cego.json` | outro agente, sem ver nosso código | prova cega 1 (usada para decidir entre motores — deixou de ser cega) |
| `tests/cego/cego2.json` | outro agente, sem ver nada do projeto | **prova final, rodada uma única vez** |

`prova_cega.mjs` avalia o **motor final** (o mesmo da extensão) e mostra só números e tipos, nunca os textos (para não "decorarmos" a prova).

## Diagnóstico e experimentos

- `erros.mjs` / `erros_externos.mjs` — listam os erros com as contribuições de cada atributo.
- `experimento_embeddings.py` — compara o motor com modelos de linguagem pequenos (MiniLM, e5). Conclusão: não compensam.
