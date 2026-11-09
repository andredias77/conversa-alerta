import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ehNumero } from '../../extension/modulos/adaptador.js';
import { analisarGratis } from '../../engine/analisar.js';
import fs from 'node:fs';

test('ehNumero: telefone × nome salvo', () => {
  assert.equal(ehNumero('+55 11 97412-3388'), true);
  assert.equal(ehNumero('+1 (415) 555-0199'), true);
  assert.equal(ehNumero('Ana 2'), false);
  assert.equal(ehNumero('Cláudia filha ❤️'), false);
  assert.equal(ehNumero('Apto 302'), false);
  assert.equal(ehNumero('~ +55 21 98888-7777'), true);
});

const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
test('entradas estranhas viram risco baixo sem erro', () => {
  for (const texto of ['', '😀😀😀', 'a'.repeat(20000), 'ok']) {
    const r = analisarGratis({ texto, contato: { salvo: true, nome: 'Filha' }, historico: [] }, modelo);
    assert.ok(r.porcentagem >= 1 && r.porcentagem <= 99);
    assert.equal(r.faixa, 'baixo', `"${texto.slice(0, 10)}" → ${r.porcentagem}`);
  }
});

test('motivos não se repetem e são no máximo 3', () => {
  const r = analisarGratis({ texto: 'Tô precisando pagar um boleto urgente hoje. Consegue fazer um pix de 1.800 pra mim?', contato: { numero: '+55 11 90000-1111', salvo: false }, historico: [{ de: 'outro', texto: 'Oi mãe, esse é meu número novo' }] }, modelo);
  assert.ok(r.motivos.length <= 3 && r.motivos.length >= 1);
  assert.equal(new Set(r.motivos).size, r.motivos.length);
  assert.ok(!r.motivos.some((m) => /banco, governo/.test(m)), 'citar "app do banco" não é se passar por banco: ' + r.motivos);
});
