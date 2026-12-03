// Ambiente E2E: Chromium com a extensão carregada + simulador local .
import { test as base, chromium, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const URL_SIMULADOR = 'http://localhost:4173/simulator/index.html';

export const test = base.extend({
  // Um navegador por arquivo de teste (extensões exigem contexto persistente).
  contexto: [async ({}, use) => {
    const ext = path.join(raiz, 'extension');
    const ctx = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      headless: process.env.HEADED ? false : true,
      viewport: { width: 1400, height: 900 },
      args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`],
    });
    let [sw] = ctx.serviceWorkers();
    if (!sw) sw = await ctx.waitForEvent('serviceworker');
    ctx.__sw = sw;
    await use(ctx);
    await ctx.close();
  }, { scope: 'worker' }],

  pagina: async ({ contexto }, use) => {
    const p = await contexto.newPage();
    await use(p);
    await p.close();
  },
});
export { expect };

/** Limpa as preferências da extensão (cada caso começa do zero). */
export async function configurar(contexto, extra = {}) {
  await contexto.__sw.evaluate(async (extra) => {
    await chrome.storage.local.clear();
    await chrome.storage.local.set({ ativo: true, ...extra });
  }, extra);
}

/** Espera o selo de uma mensagem terminar e devolve seus dados. */
export async function lerSelo(pagina, msgId, { timeout = 8000 } = {}) {
  const sel = `conversa-alerta-selo[data-msg-id="${msgId}"]`;
  await pagina.waitForFunction((s) => {
    const el = document.querySelector(s);
    return el && ['ok', 'erro'].includes(el.dataset.estado);
  }, sel, { timeout });
  return pagina.evaluate((s) => {
    const todos = document.querySelectorAll(s);
    const el = todos[0];
    const raiz = el.shadowRoot;
    const raizCartao = document.querySelector(s.replace('conversa-alerta-selo', 'conversa-alerta-cartao'))?.shadowRoot || raiz;
    return {
      quantidade: todos.length,
      estado: el.dataset.estado,
      porcentagem: el.dataset.porcentagem === undefined ? null : Number(el.dataset.porcentagem),
      faixa: el.dataset.faixa || null,
      textoSelo: raiz.querySelector('.selo')?.innerText || '',
      textoCartao: raizCartao.querySelector('.cartao')?.innerText || '',
      cartaoAberto: !!raizCartao.querySelector('.cartao:not([hidden])'),
      falou: el.dataset.falou === '1',
      motivos: [...raizCartao.querySelectorAll('.motivos li')].map((li) => li.textContent),
      orientacao: raizCartao.querySelector('.orientacao')?.textContent || '',
    };
  }, sel);
}

export const GOLPE_CODIGO = 'Olá! Aqui é do suporte do WhatsApp. Sua conta será desativada hoje. Para confirmar que é você, me envie o código de 6 dígitos que chegou por SMS.';

/**
 * Abre o simulador limpo, cria uma conversa com número desconhecido e recebe as mensagens dadas.
 * Devolve os ids e, para cada um, os localizadores do selo e do cartão.
 */
export async function conversaComMensagens(pagina, contexto, textos, prefs = {}, { cssDaPagina } = {}) {
  await configurar(contexto, prefs);
  await pagina.goto(URL_SIMULADOR + '?teste=1&formato=atual');
  await pagina.waitForFunction(() => window.simulador && window.simulador.pronto);
  await pagina.evaluate(() => window.simulador.reiniciar());
  if (cssDaPagina) await pagina.addStyleTag({ content: cssDaPagina });
  await pagina.evaluate(() => window.simulador.novoContato({ conversa: 'ct', numero: '+55 11 96655-1020', salvo: false }));
  const msgs = [];
  for (const t of textos) {
    const id = await pagina.evaluate((t) => window.simulador.receber('ct', t), t);
    await lerSelo(pagina, id);
    const selo = pagina.locator(`conversa-alerta-selo[data-msg-id="${id}"]`);
    const janela = pagina.locator(`conversa-alerta-cartao[data-msg-id="${id}"]`);
    msgs.push({
      id,
      host: selo,
      botao: selo.locator('button.selo'),
      cartao: janela.locator('.cartao'),
      ler: janela.locator('button.ler-voz'),
      fechar: janela.locator('button.fechar'),
    });
  }
  return msgs;
}
