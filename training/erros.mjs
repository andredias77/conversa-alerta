// Lista os erros do conjunto de teste (diagnóstico). Uso: node training/erros.mjs
import fs from 'node:fs';
import { pontuar } from '../engine/modelo.js';
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const L = fs.readFileSync('data/mensagens.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const alvo = process.argv[2] || 'teste';
for (const it of L) {
  if (it.split !== alvo) continue;
  const r = pontuar(it, modelo);
  const pct = Math.round(r.probabilidade * 100);
  if ((it.rotulo === 'golpe' && pct < 35) || (it.rotulo === 'legitima' && pct >= 35)) {
    const top = r.contribuicoes.filter((c) => Math.abs(c.valor) > 0.3).slice(0, 5).map((c) => `${c.nome}${c.valor > 0 ? '+' : ''}${c.valor.toFixed(1)}`).join(' ');
    console.log(it.rotulo[0], String(pct).padStart(3), it.familia.padEnd(22), it.contato.salvo ? 'S' : '-', '|', it.texto.slice(0, 110), '||', top);
  }
}
