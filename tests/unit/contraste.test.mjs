// O texto do selo precisa de contraste ≥ 4,5:1 (WCAG AA, texto pequeno) — o público tem baixa visão.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync('extension/modulos/selo.js', 'utf8');
const cor = (re) => { const m = css.match(re); assert.ok(m, `cor não encontrada: ${re}`); return m[1]; };

function luminancia(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

const verde = cor(/^\.baixo \{ --cor: #([0-9a-f]{6}); \}/m);
const verdeEscuro = cor(/:host\(\.fundo-escuro\) \.baixo \{ --cor: #([0-9a-f]{6}); \}/);
const amarelo = cor(/\.moderado \{ --cor: #([0-9a-f]{6}); \}/);
const vermelho = cor(/\.alto \{ --cor: #([0-9a-f]{6}); \}/);

// Fundos do WhatsApp Web: conversa no tema claro, balão recebido, conversa no tema escuro, painel escuro.
const casos = [
  ['verde (texto) sobre o fundo claro da conversa', verde, 'efeae2'],
  ['verde (texto) sobre branco (cartão)', verde, 'ffffff'],
  ['verde do tema escuro sobre o fundo escuro', verdeEscuro, '0b141a'],
  ['verde do tema escuro sobre o painel escuro', verdeEscuro, '111b21'],
  ['branco sobre o chip amarelo', 'ffffff', amarelo],
  ['branco sobre o chip vermelho', 'ffffff', vermelho],
];
for (const [nome, a, b] of casos) {
  test(`contraste: ${nome}`, () => {
    const c = contraste(a, b);
    assert.ok(c >= 4.5, `#${a} × #${b} = ${c.toFixed(2)}:1 (mínimo 4,5:1)`);
  });
}
