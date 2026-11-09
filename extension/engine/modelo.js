// Inferência da regressão logística calibrada (determinística, sem dependências).
import { extrairBase, vetorTfidf } from './features.js';

const cache = new WeakMap();
function preparar(modelo) {
  let p = cache.get(modelo);
  if (!p) {
    p = { vocab: new Map(modelo.vocab.map((t, i) => [t, i])) };
    cache.set(modelo, p);
  }
  return p;
}

export const sigmoide = (z) => 1 / (1 + Math.exp(-z));

/** Logit bruto (antes da calibração) e contribuições por atributo estruturado. */
export function logitBruto(entrada, modelo) {
  const base = extrairBase(entrada);
  const { vocab } = preparar(modelo);
  let z = modelo.intercepto;
  const contribuicoes = [];
  modelo.estruturados.forEach((nome, i) => {
    const x = base.estruturados.get(nome) || 0;
    if (x) {
      const c = modelo.pesosEstruturados[i] * x;
      z += c;
      contribuicoes.push({ nome, valor: c });
    }
  });
  let texto = 0;
  for (const [j, x] of vetorTfidf(base.tokens, vocab, modelo.idf)) texto += modelo.pesosTfidf[j] * x * modelo.escalaTfidf;
  z += texto;
  contribuicoes.push({ nome: 'texto', valor: texto });
  return { z, contribuicoes, base };
}

/** Probabilidade calibrada (Platt + ajuste de prevalência) e contribuições na escala final. */
export function pontuar(entrada, modelo) {
  const { z, contribuicoes, base } = logitBruto(entrada, modelo);
  const zc = modelo.platt.a * z + modelo.platt.b + modelo.ajustePrior;
  return {
    probabilidade: sigmoide(zc),
    logit: zc,
    contribuicoes: contribuicoes.map((c) => ({ nome: c.nome, valor: c.valor * modelo.platt.a })).sort((x, y) => y.valor - x.valor),
    sinais: base.sinais,
    base,
  };
}
