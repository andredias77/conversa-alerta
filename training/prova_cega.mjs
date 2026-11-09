// Prova cega com o MOTOR FINAL (o mesmo da extensão). Mostra só números e tipos, nunca os textos.
// Uso: node training/prova_cega.mjs [tests/cego/cego2.json]
import fs from 'node:fs';
import { analisarGratis } from '../engine/analisar.js';
const arq = process.argv[2] || 'tests/cego/cego.json';
const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const itens = JSON.parse(fs.readFileSync(arq, 'utf8'));
const r = { g: 0, gPego: 0, gAlto: 0, l: 0, lAlarme: 0, lAlto: 0, ls: 0, lsAlarme: 0 };
const erros = {};
for (const c of itens) {
  const { porcentagem: p } = analisarGratis({ texto: c.texto, contato: c.contato, historico: c.historico || [] }, modelo);
  const alerta = p >= 35, alto = p >= 70;
  if (c.rotulo === 'golpe') { r.g++; if (alerta) r.gPego++; if (alto) r.gAlto++; if (!alerta) erros[c.tipo] = (erros[c.tipo] || 0) + 1; }
  else {
    r.l++; if (alerta) { r.lAlarme++; erros[c.tipo] = (erros[c.tipo] || 0) + 1; } if (alto) r.lAlto++;
    if (c.contato?.salvo) { r.ls++; if (alerta) r.lsAlarme++; }
  }
}
const pc = (a, b) => `${a}/${b} = ${Math.round((100 * a) / b)}%`;
const saida = {
  arquivo: arq,
  golpes_pegos: pc(r.gPego, r.g), golpes_em_alto: pc(r.gAlto, r.g),
  alarme_legitimas: pc(r.lAlarme, r.l), legitimas_em_alto: pc(r.lAlto, r.l),
  alarme_contato_salvo: pc(r.lsAlarme, r.ls),
  erros_por_tipo: Object.fromEntries(Object.entries(erros).sort((a, b) => b[1] - a[1])),
};
console.log(JSON.stringify(saida, null, 1));
if (process.env.SAIDA) fs.writeFileSync(process.env.SAIDA, JSON.stringify(saida, null, 2));
