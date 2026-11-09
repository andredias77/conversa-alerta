// Modo Grátis: análise 100% determinística, local.
import { pontuar } from './modelo.js';
import { paraPorcentagem, faixaDe } from './faixas.js';
import { escolherMotivos, escolherOrientacao } from './motivos.js';

/**
 * @returns {{porcentagem:number, faixa:'baixo'|'moderado'|'alto', motivos:string[], orientacao:string, detalhes:{contribuicoes:{nome:string,valor:number}[]}}}
 */
export function analisarGratis(entrada, modelo) {
  const r = pontuar(entrada, modelo);
  const porcentagem = paraPorcentagem(r.probabilidade);
  const faixa = faixaDe(porcentagem);
  const ids = new Set(r.sinais);
  for (const c of r.contribuicoes) if (c.valor > 0.05 && c.nome.startsWith('x:')) {
    for (const parte of c.nome.slice(2).split('*')) ids.add(parte);
  }
  for (const [nome, v] of r.base.estruturados) if (v && nome.startsWith('m:')) ids.add(nome.slice(2));
  return {
    porcentagem,
    faixa,
    motivos: escolherMotivos(r.contribuicoes, faixa),
    orientacao: escolherOrientacao(ids, faixa),
    detalhes: { contribuicoes: r.contribuicoes.filter((c) => Math.abs(c.valor) > 0.01) },
  };
}
