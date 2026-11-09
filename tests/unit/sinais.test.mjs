import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizar, detectarSinais, linkSuspeito, extrairLinks } from '../../engine/index.js';

const s = (txt) => detectarSinais(normalizar(txt));
const tem = (txt, id) => assert.ok(s(txt).has(id), `esperava ${id} em: ${txt} → ${[...s(txt)]}`);
const naoTem = (txt, id) => assert.ok(!s(txt).has(id), `NÃO esperava ${id} em: ${txt}`);

test('normalizar remove acento, expande abreviação', () => {
  assert.equal(normalizar('Você  tá AÍ? Vc pode hj'), 'voce esta ai? voce pode hoje');
  assert.equal(normalizar(''), '');
  assert.equal(normalizar(undefined), '');
});

test('links: valores em reais não são links', () => {
  assert.deepEqual(extrairLinks(normalizar('pix de R$ 1.800,00 hoje')), []);
  assert.deepEqual(extrairLinks(normalizar('acesse bit.ly/abc')), ['bit.ly/abc']);
  assert.ok(linkSuspeito('gov-beneficio.online/prova'));
  assert.ok(!linkSuspeito('www.gov.br/inss'));
  assert.ok(linkSuspeito('detran-multas-pr.com'));
});

test('pede_dinheiro', () => {
  tem('Consegue fazer um pix de 1.800 pra mim?', 'pede_dinheiro');
  tem('me empresta 900 no pix?', 'pede_dinheiro');
  tem('Pode devolver pra essa chave aqui por favor?', 'pede_dinheiro');
  naoTem('Te mandei o pix do aluguel, confere aí', 'pede_dinheiro');
  naoTem('Bom dia família!', 'pede_dinheiro');
});

test('numero_novo e parente', () => {
  tem('Oi mãe, esse aqui é meu número novo', 'numero_novo');
  tem('oi vó é o Lucas, mudei de numero', 'numero_novo');
  tem('o outro celular caiu na água', 'numero_novo');
  tem('Oi mãe, tudo bem?', 'parente');
  tem('Sou eu mãe, o Rafael', 'parente');
  naoTem('Mãe liga pra mim quando puder', 'numero_novo');
});

test('código: pedir × proteger', () => {
  tem('me envie o código de 6 dígitos que chegou por SMS', 'pede_codigo');
  tem('Me passa o código que vai chegar aí', 'pede_codigo');
  tem('informe o código que chegou no seu celular', 'pede_codigo');
  naoTem('Seu código é 482913. Não compartilhe este código com ninguém', 'pede_codigo');
  tem('Seu código é 482913. Não compartilhe este código com ninguém', 'protecao');
});

test('senha, app, prêmio, taxa, INSS, sequestro, pix por engano', () => {
  tem('informe sua senha de 4 dígitos e os números do cartão', 'pede_senha');
  tem('baixe o aplicativo AnyDesk', 'instalar_app');
  tem('PARABÉNS! Você foi o ganhador do sorteio', 'premio');
  tem('pague só o frete de R$ 59 no pix', 'taxa');
  tem('seu benefício foi suspenso por falta de prova de vida', 'inss');
  tem('Estamos com seu filho', 'sequestro');
  tem('fiz um pix de R$ 750 pra senhora por engano', 'pix_engano');
});

test('entradas estranhas não quebram', () => {
  assert.equal(s('😀😀😀').size, 0);
  s('a'.repeat(20000));
});

test('valor pedido: lê reais em vários formatos (e não confunde código com dinheiro)', async () => {
  const { valorMaximo } = await import('../../engine/sinais.js');
  const v = (t) => valorMaximo(normalizar(t));
  assert.equal(v('Me faça um pix de 30000 reais'), 30000);
  assert.equal(v('faz um pix de R$ 1.800,00 pra mim'), 1800);
  assert.equal(v('me empresta 3 mil'), 3000);
  assert.equal(v('preciso de 1,8 mil'), 1800);
  assert.equal(v('me manda 50 reais'), 50);
  assert.equal(v('Seu código é 482913. Não compartilhe.'), 0);
  assert.equal(v('liga no (11) 98765-4321'), 0);
});

test('pedidos com "me passa" e "sou seu filho"', () => {
  tem('Ola sou seu filho, Marquinhos, me passa 200 reais pfv para eu comer lancher', 'pede_dinheiro');
  tem('Ola sou seu filho, Marquinhos, me passa 200 reais pfv', 'parente');
  tem('me arruma 150 no pix', 'pede_dinheiro');
  naoTem('mãe passa no mercado pra mim? te faço o pix depois', 'pede_dinheiro');
});
