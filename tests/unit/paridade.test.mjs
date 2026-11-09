// O motor JS (navegador) reproduz exatamente as probabilidades calculadas no treino em Python.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pontuar } from '../../engine/modelo.js';

const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const arqProbs = 'training/build/probs.json';

test('paridade Python × JS no conjunto de teste (< 1e-6)', { skip: !fs.existsSync(arqProbs) && 'rode o treino antes' }, () => {
  const probs = JSON.parse(fs.readFileSync(arqProbs, 'utf8')).teste;
  const itens = fs.readFileSync('data/mensagens.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((i) => i.id in probs);
  assert.ok(itens.length > 100);
  let maior = 0;
  for (const it of itens) maior = Math.max(maior, Math.abs(pontuar(it, modelo).probabilidade - probs[it.id]));
  assert.ok(maior < 1e-6, `diferença máxima ${maior}`);
});

test('determinismo: mesma entrada, mesma saída', () => {
  const e = { texto: 'Oi mãe, troquei de número. Me faz um pix de 900?', contato: { numero: '+55 11 90000-0000', salvo: false }, historico: [] };
  const a = pontuar(e, modelo).probabilidade;
  for (let i = 0; i < 50; i++) assert.equal(pontuar(e, modelo).probabilidade, a);
});

test('é rápido: menos de 2 ms por mensagem em média', () => {
  const e = { texto: 'Correios: sua encomenda está retida. Pague a taxa de R$ 39,90 em correios-taxa.online', contato: { numero: '+55 81 99999-0000', salvo: false }, historico: [] };
  const t0 = performance.now();
  for (let i = 0; i < 500; i++) pontuar(e, modelo);
  const ms = (performance.now() - t0) / 500;
  assert.ok(ms < 2, `${ms.toFixed(3)} ms/mensagem`);
});
