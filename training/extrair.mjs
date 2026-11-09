// Extrai atributos com o MESMO código usado no navegador (engine/features.js)
// e escreve training/build/dados.json para o treino em Python.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extrairBase, vetorTfidf, NOMES_ESTRUTURADOS } from '../engine/features.js';
import { casosExternos } from '../tests/casos/externos.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIN_DF = 3;
const MAX_VOCAB = 2500;

const itens = fs.readFileSync(path.join(raiz, 'data/mensagens.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));

// Mensagens extras de treino (outro autor, estilo diferente). Entram só em treino/validação, nunca no teste.
const arqExtra = path.join(raiz, 'data/extra/mensagens_extra.jsonl');
if (fs.existsSync(arqExtra) && !process.env.SEM_EXTRA) {
  const extras = fs.readFileSync(arqExtra, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  extras.forEach((e, i) => itens.push({
    id: `x${String(i).padStart(5, '0')}`, familia: `extra_${e.familia}`, rotulo: e.rotulo, modelo: 0,
    split: i % 5 === 0 ? 'val' : 'treino', contato: e.contato || {}, historico: e.historico || [], texto: e.texto,
  }));
  console.log(`+ ${extras.length} mensagens extras de treino`);
}
const externos = casosExternos();

const bases = itens.map((it) => extrairBase({ texto: it.texto, contato: it.contato, historico: it.historico }));

// Vocabulário a partir de treino+val (o teste não influencia nada)
const df = new Map();
let nDocs = 0;
itens.forEach((it, i) => {
  if (it.split === 'teste') return;
  nDocs++;
  for (const t of new Set(bases[i].tokens)) df.set(t, (df.get(t) || 0) + 1);
});
const vocabLista = [...df.entries()].filter(([, d]) => d >= MIN_DF)
  .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, MAX_VOCAB).map(([t]) => t).sort();
const vocab = new Map(vocabLista.map((t, i) => [t, i]));
const idf = vocabLista.map((t) => Math.log((1 + nDocs) / (1 + df.get(t))) + 1);

function linha(base) {
  const xs = [];
  NOMES_ESTRUTURADOS.forEach((n, j) => { if (base.estruturados.get(n)) xs.push(j); });
  const tf = [...vetorTfidf(base.tokens, vocab, idf)].sort((a, b) => a[0] - b[0]);
  return { xs, tf };
}

const saida = {
  estruturados: NOMES_ESTRUTURADOS,
  vocab: vocabLista,
  idf,
  itens: itens.map((it, i) => ({ id: it.id, split: it.split, y: it.rotulo === 'golpe' ? 1 : 0, familia: it.familia, grupo: `${it.familia}#${it.modelo}`, salvo: !!it.contato.salvo, ...linha(bases[i]) })),
  externos: externos.map((e) => ({ id: e.id, fonte: e.fonte, y: e.rotulo === 'golpe' ? 1 : 0, faixa_em: e.faixa_em, salvo: !!e.entrada.contato?.salvo, ...linha(extrairBase(e.entrada)) })),
};
fs.mkdirSync(path.join(raiz, 'training/build'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'training/build/dados.json'), JSON.stringify(saida));
console.log(`Atributos: ${NOMES_ESTRUTURADOS.length} estruturados + ${vocabLista.length} termos; ${itens.length} itens; ${externos.length} externos`);
