// Captura telas reais do simulador com a extensão carregada.
// Uso: node scripts/capturar.mjs <saida-dir> [largura] [altura]
import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const saida = path.resolve(process.argv[2] || 'capturas');
const W = Number(process.argv[3] || 1400), H = Number(process.argv[4] || 900);
fs.mkdirSync(saida, { recursive: true });
const srv = spawn(process.execPath, [path.join(raiz, 'tests/servidor.mjs'), '--porta', '4180'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));
const ext = path.join(raiz, 'extension');
const ctx = await chromium.launchPersistentContext('', { channel: 'chromium', headless: true, viewport: { width: W, height: H }, deviceScaleFactor: 1,
  args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`] });
const p = await ctx.newPage();
await p.goto('http://localhost:4180/simulator/index.html');
await p.waitForFunction(() => window.simulador?.pronto);
await p.waitForTimeout(400);
await p.screenshot({ path: path.join(saida, '00-inicio.png') });
const selo = (id) => `conversa-alerta-selo[data-msg-id="${id}"][data-estado="ok"]`;
async function cenario(cid, nome, abrirUltimo = true) {
  const ids = await p.evaluate((c) => window.simulador.tocarCenarioInstantaneo(c), cid);
  const ult = ids[ids.length - 1];
  await p.waitForSelector(selo(ult));
  await p.screenshot({ path: path.join(saida, `${nome}.png`) });
  if (abrirUltimo) {
    await p.evaluate((id) => document.querySelector(`conversa-alerta-selo[data-msg-id="${id}"]`).shadowRoot.querySelector('button.selo').click(), ult);
    await p.waitForTimeout(250);
    await p.evaluate(() => { const m = document.getElementById('mensagens'); m.scrollTop = m.scrollHeight; });
    await p.screenshot({ path: path.join(saida, `${nome}-cartao.png`) });
  }
}
await cenario('falso-filho', '01-falso-filho');
await cenario('filha-salva', '02-filha-salva');
await cenario('falsa-central', '03-falsa-central');
await cenario('codigo-banco', '04-codigo-banco');
await cenario('vizinha-nova', '05-vizinha');
await cenario('grupo-familia', '06-grupo', false);
await ctx.close();
srv.kill();
console.log('capturas em', saida);
