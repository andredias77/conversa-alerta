// Diagnóstico exploratório: conjunto reutilizado, não é teste independente.
// Uso: node training/diagnostico_calibracao.mjs [arquivo.json]
import fs from 'node:fs';
import { analisarGratis } from '../engine/analisar.js';

const arquivo = process.argv[2] || 'tests/cego/cego2.json';
const itens = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const faixas = Array.from({ length: 10 }, (_, i) => ({ faixa: i, n: 0, somaP: 0, golpes: 0 }));
let erroQuadratico = 0;
for (const item of itens) {
  if (!['golpe', 'legitima'].includes(item.rotulo)) throw new Error(`Rótulo inválido: ${item.rotulo}`);
  const p = analisarGratis({ texto: item.texto, contato: item.contato, historico: item.historico || [] }, modelo).porcentagem / 100;
  const y = item.rotulo === 'golpe' ? 1 : 0;
  erroQuadratico += (p - y) ** 2;
  const faixa = faixas[Math.min(9, Math.floor(p * 10))];
  faixa.n++;
  faixa.somaP += p;
  faixa.golpes += y;
}
if (!itens.length) throw new Error('Conjunto vazio');
const ece = faixas.reduce((s, f) => s + (f.n ? Math.abs(f.somaP / f.n - f.golpes / f.n) * f.n / itens.length : 0), 0);
console.log(JSON.stringify({
  arquivo, n: itens.length, brier: erroQuadratico / itens.length, ece,
  faixas: faixas.map(({ faixa, n, somaP, golpes }) => ({ intervalo: `${faixa / 10}–${(faixa + 1) / 10}`, n, media: n ? somaP / n : null, fracaoGolpes: n ? golpes / n : null })),
}, null, 2));
