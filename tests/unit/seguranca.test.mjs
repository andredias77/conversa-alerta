// Regra de segurança da pesquisa: pedidos graves nunca aparecem como "Parece seguro", nem de contato salvo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { analisarGratis } from '../../engine/analisar.js';

const modelo = JSON.parse(fs.readFileSync('engine/model.json', 'utf8'));
const salvoComHistorico = {
  contato: { nome: 'Oneida', salvo: true },
  historico: [{ de: 'outro', texto: 'Melhor vc entrar em contato' }, { de: 'eu', texto: 'sim' }, { de: 'outro', texto: 'Né possível' }, { de: 'outro', texto: 'Oi' }, { de: 'eu', texto: 'oi' }],
};
const r = (texto, extra = salvoComHistorico) => analisarGratis({ texto, ...extra }, modelo);

test('Pix de valor alto de contato salvo: pelo menos Atenção', () => {
  for (const t of ['Me faça um pix de 30000 reais', 'transfere 5 mil pra mim hoje', 'me empresta R$ 2.500,00?']) {
    const x = r(t);
    assert.notEqual(x.faixa, 'baixo', `${t} → ${x.porcentagem}%`);
  }
});

test('pedido de código, senha ou app de contato salvo: pelo menos Atenção', () => {
  for (const t of ['me passa o código que chegou aí', 'instala esse app pra mim AnyDesk', 'me manda a senha do cartão']) {
    assert.notEqual(r(t).faixa, 'baixo', t);
  }
});

test('qualquer pedido de dinheiro fica pelo menos em Atenção (errar para o lado do cuidado)', () => {
  assert.equal(r('mãe me empresta 50 até sexta?').faixa, 'moderado');
  assert.equal(r('vem almoçar aqui domingo?').faixa, 'baixo');
});

test('prêmio pedindo dados do cartão e código de segurança: Cuidado, de qualquer contato', () => {
  const t = 'parabéns, André! Você acaba de ganhar uma viagem ida e volta, com 1 acompanhante, para os lençóis maranhenses! Para garantir sua vaga, envie seu CPF, nome completo, número do seu cartão de crédito junto com o código de segurança.\n\nNo aguardo';
  assert.equal(r(t).faixa, 'alto', `salvo → ${r(t).porcentagem}%`);
  assert.equal(r(t, { contato: { numero: '+55 11 90000-0000', salvo: false }, historico: [] }).faixa, 'alto');
  assert.ok(r(t).motivos.some((m) => /cart|senha|prêmio/i.test(m)), r(t).motivos.join(' | '));
});

test('pedidos gravíssimos ficam em Cuidado mesmo de contato salvo', () => {
  for (const t of ['me passa o código que chegou aí', 'instala o AnyDesk pra eu te ajudar', 'me manda o número do cartão e o cvv']) {
    assert.equal(r(t).faixa, 'alto', t);
  }
});

test('código que não é de verificação não dispara (wi-fi, rastreio, portão)', () => {
  assert.equal(r('me passa o código do wifi?').faixa, 'baixo');
  assert.equal(r('qual o código de rastreio do pedido?').faixa, 'baixo');
});

test('grupo: autor fora da agenda dizendo ser filho e pedindo dinheiro → pelo menos Atenção', () => {
  const x = analisarGratis({ texto: 'Ola sou seu filho, Marquinhos, me passa 200 reais pfv para eu comer lancher',
    contato: { numero: '+55 11 94119-1083', salvo: false, grupo: true }, historico: [] }, modelo);
  assert.notEqual(x.faixa, 'baixo', `${x.porcentagem}%`);
});
