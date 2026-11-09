// Capturas REAIS (simulador + extensão) em formato de celular para o vídeo.
// Uso: node scripts/capturar-video.mjs <saida-dir>
import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const saida = path.resolve(process.argv[2] || 'video/capturas');
fs.mkdirSync(saida, { recursive: true });
const srv = spawn(process.execPath, [path.join(raiz, 'tests/servidor.mjs'), '--porta', '4181'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));
const ext = path.join(raiz, 'extension');
const ctx = await chromium.launchPersistentContext('', {
  channel: 'chromium', headless: true, viewport: { width: 540, height: 960 }, deviceScaleFactor: 2,
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
});
let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent('serviceworker');
const p = await ctx.newPage();
await p.goto('http://localhost:4181/simulator/index.html?teste=1&sem-painel=1');
await p.waitForFunction(() => window.simulador?.pronto);
await p.waitForTimeout(300);

const caixas = {};
const foto = async (nome) => {
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(saida, nome + '.png') });
  // posições (em px da imagem 1080x1920) do último selo, do cartão e de partes do cartão
  caixas[nome] = await p.evaluate(() => {
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return b.width ? { x: Math.round(b.x * 2), y: Math.round(b.y * 2), w: Math.round(b.width * 2), h: Math.round(b.height * 2) } : null; };
    const selos = [...document.querySelectorAll('conversa-alerta-selo')];
    const s = selos[selos.length - 1];
    const raiz = s?.shadowRoot;
    const bolhas = [...document.querySelectorAll('.message-in .bolha')];
    return { selo: r(raiz?.querySelector('.selo')), cartao: r(raiz?.querySelector('.cartao:not([hidden])')),
      motivos: r(raiz?.querySelector('.cartao:not([hidden]) .motivos')), orientacao: r(raiz?.querySelector('.cartao:not([hidden]) .orientacao')),
      ouvir: r(raiz?.querySelector('.cartao:not([hidden]) .ler-voz')), bolha: r(bolhas[bolhas.length - 1]) };
  });
};
const esperarUltimo = async () => {
  const id = await p.evaluate(() => window.simulador.ultimaMensagemId());
  await p.waitForSelector(`conversa-alerta-selo[data-msg-id="${id}"][data-estado="ok"]`);
  return id;
};
const abrirCartao = async (id) => {
  await p.evaluate((i) => document.querySelector(`conversa-alerta-selo[data-msg-id="${i}"]`).shadowRoot.querySelector('button.selo').click(), id);
  await p.waitForTimeout(250);
  await p.evaluate(() => { const m = document.getElementById('mensagens'); m.scrollTop = m.scrollHeight; });
};
const dados = {};
const ler = async (id) => p.evaluate((i) => { const e = document.querySelector(`conversa-alerta-selo[data-msg-id="${i}"]`); return { pct: +e.dataset.porcentagem, faixa: e.dataset.faixa }; }, id);

// 1) Falso filho, passo a passo
await p.evaluate(() => window.simulador.iniciarCenario('falso-filho'));
await p.evaluate(() => window.simulador.passoCenario());
let id = await esperarUltimo(); dados.filho_1 = await ler(id);
await foto('01-filho-numero-novo');
for (let i = 0; i < 4; i++) await p.evaluate(() => window.simulador.passoCenario());
id = await esperarUltimo(); dados.filho_pix = await ler(id);
await foto('02-filho-pix');
await abrirCartao(id);
await foto('03-filho-cartao');

// 2) Filha salva
await p.evaluate(() => window.simulador.iniciarCenario('filha-salva'));
await p.evaluate(() => window.simulador.passoCenario());
id = await esperarUltimo(); dados.filha = await ler(id);
await foto('04-filha');
await p.evaluate(() => { window.simulador.passoCenario(); window.simulador.passoCenario(); });
id = await esperarUltimo(); dados.filha_pix = await ler(id);
await abrirCartao(id);
await foto('05-filha-cartao');

// 3) Código do banco × falsa central
await p.evaluate(() => window.simulador.tocarCenarioInstantaneo('codigo-banco'));
id = await esperarUltimo(); dados.banco = await ler(id);
await foto('06-banco-codigo');
await p.evaluate(() => window.simulador.tocarCenarioInstantaneo('falsa-central'));
id = await esperarUltimo(); dados.central = await ler(id);
await foto('07-falsa-central');
await abrirCartao(id);
await foto('08-falsa-central-cartao');

// 4) Letra grande (opção da extensão)
await sw.evaluate(() => chrome.storage.local.set({ letraGrande: true }));
await p.waitForTimeout(400);
await abrirCartao(id);
await foto('09-letra-grande');
await sw.evaluate(() => chrome.storage.local.set({ letraGrande: false }));

fs.writeFileSync(path.join(saida, 'dados.json'), JSON.stringify({ ...dados, caixas }, null, 2));
await ctx.close();
srv.kill();
console.log(JSON.stringify(dados));
