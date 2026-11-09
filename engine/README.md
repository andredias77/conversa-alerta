# `engine/` — o motor de probabilidade

É a "caixa-preta" que recebe **a mensagem + o contexto da conversa** e devolve **a chance de ser golpe**.
É 100% determinístico (a mesma entrada sempre dá a mesma saída), roda no navegador, não usa internet
e não usa IA generativa. Analisar uma mensagem leva menos de 1 milissegundo.

```
entrada = { texto, contato: { nome, numero, salvo, verificado, grupo }, historico: [{ de: 'outro'|'eu', texto }] }
        │
        ▼
normalizar.js   minúsculas, sem acento, "vc" → "voce", links e valores viram marcadores
        │
        ▼
sinais.js       ~40 regras escritas a partir da pesquisa: pede Pix? pede código? diz que trocou de número?
                se apresenta como banco? link fora do site oficial? avisa "não compartilhe"? ...
        │
        ▼
features.js     junta tudo em atributos numéricos:
                  s:  sinais da mensagem          (s:pede_codigo)
                  c:  contexto do contato         (c:nao_salvo, c:verificado, c:historico_longo)
                  m:  memória da conversa         (m:numero_novo = "antes disse que trocou de número")
                  x:  combinações                 (x:nao_salvo*pede_dinheiro)
                  + TF-IDF das palavras (o "jeito de escrever")
        │
        ▼
modelo.js       regressão logística: soma ponderada dos atributos → probabilidade
                (pesos em model.json, gerados por training/treinar.py)
        │
        ▼
analisar.js     porcentagem (1–99%), faixa (baixo / moderado / alto),
motivos.js      até 3 motivos em português simples e uma orientação do que fazer
faixas.js
```

## Por que não uma IA "de verdade"?

Testamos (ver `training/experimento_embeddings.py` e o relatório): um modelo de linguagem pequeno
(MiniLM multilíngue, 135 MB) **não melhorou nada** na prova cega e deixaria a extensão pesada.
As regras + contexto + regressão logística são pequenas, rápidas, explicáveis e auditáveis.

## Arquivos

| arquivo | o que faz |
|---|---|
| `normalizar.js` | limpa o texto (acentos, abreviações, links) |
| `sinais.js` | as regras (cada sinal é uma expressão regular comentada) |
| `features.js` | transforma entrada em atributos; **o treino usa este mesmo arquivo** |
| `modelo.js` | calcula a probabilidade com os pesos do `model.json` |
| `faixas.js` | limites: baixo < 35%, moderado 35–69%, alto ≥ 70% |
| `motivos.js` | frases em português para cada atributo e as orientações |
| `analisar.js` | junta tudo: `analisarGratis(entrada, modelo)` |
| `model.json` | pesos treinados (gerado — não edite à mão) |

## Exemplo

```js
import { analisarGratis } from './engine/analisar.js';
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
analisarGratis({
  texto: 'Mãe, troquei de número. Consegue me fazer um pix de 900 hoje?',
  contato: { numero: '+55 11 97412-3388', salvo: false },
  historico: [],
}, modelo);
// → { porcentagem: 9x, faixa: 'alto', motivos: ['Diz que trocou de número e logo pede dinheiro', ...], orientacao: 'Antes de qualquer Pix, ligue para o número antigo...' }
```
