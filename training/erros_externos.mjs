// Diagnóstico dos casos externos (pesquisa + casos de uso). Uso: node training/erros_externos.mjs [todos]
import fs from 'node:fs';
import { pontuar } from '../engine/modelo.js';
import { casosExternos } from '../tests/casos/externos.mjs';
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const todos = process.argv[2] === 'todos';
for (const c of casosExternos()) {
  const r = pontuar(c.entrada, modelo);
  const pct = Math.min(99, Math.max(1, Math.round(r.probabilidade * 100)));
  const fx = pct >= 70 ? 'alto' : pct >= 35 ? 'moderado' : 'baixo';
  if (!todos && c.faixa_em.includes(fx)) continue;
  const top = r.contribuicoes.filter((x) => Math.abs(x.valor) > 0.3).slice(0, 6).map((x) => `${x.nome}${x.valor > 0 ? '+' : ''}${x.valor.toFixed(1)}`).join(' ');
  console.log(c.rotulo[0], String(pct).padStart(3), c.id.padEnd(22), '|', c.entrada.texto.slice(0, 95), '||', top);
}
