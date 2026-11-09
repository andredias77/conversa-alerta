// Atributos da prova cega com o mesmo vocabulário do modelo (não imprime textos).
import fs from 'node:fs';
import { extrairBase, vetorTfidf, NOMES_ESTRUTURADOS } from '../engine/features.js';
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const vocab = new Map(modelo.vocab.map((t, i) => [t, i]));
const cego = JSON.parse(fs.readFileSync('tests/cego/cego.json', 'utf8'));
const linhas = cego.map((c) => {
  const b = extrairBase({ texto: c.texto, contato: c.contato, historico: c.historico || [] });
  const xs = []; NOMES_ESTRUTURADOS.forEach((n, j) => { if (b.estruturados.get(n)) xs.push(j); });
  return { id: c.id, tipo: c.tipo, y: c.rotulo === 'golpe' ? 1 : 0, salvo: !!c.contato.salvo, xs, tf: [...vetorTfidf(b.tokens, vocab, modelo.idf)], texto: c.texto };
});
fs.writeFileSync('training/build/cego.json', JSON.stringify(linhas));
console.log('ok', linhas.length);
