// Cartão de explicação: teclado (foco, Tab, Esc) e leitura em voz alta (Parar, Fechar cala a voz).
import { test, expect, configurar, lerSelo, URL_SIMULADOR } from './ambiente.mjs';

const GOLPE = 'Olá! Aqui é do suporte do WhatsApp. Sua conta será desativada hoje. Para confirmar que é você, me envie o código de 6 dígitos que chegou por SMS.';

async function mensagemComSelo(pagina, contexto) {
  await configurar(contexto);
  await pagina.goto(URL_SIMULADOR + '?teste=1&formato=atual');
  await pagina.waitForFunction(() => window.simulador && window.simulador.pronto);
  await pagina.evaluate(() => window.simulador.reiniciar());
  await pagina.evaluate(() => window.simulador.novoContato({ conversa: 'ct', numero: '+55 11 96655-1020', salvo: false }));
  const id = await pagina.evaluate((t) => window.simulador.receber('ct', t), GOLPE);
  await lerSelo(pagina, id);
  const selo = pagina.locator(`conversa-alerta-selo[data-msg-id="${id}"]`);
  const janela = pagina.locator(`conversa-alerta-cartao[data-msg-id="${id}"]`);
  return {
    host: selo,
    botao: selo.locator('button.selo'),
    cartao: janela.locator('.cartao'),
    ler: janela.locator('button.ler-voz'),
    fechar: janela.locator('button.fechar'),
  };
}

/**
 * Troca o speechSynthesis por um falso no "mundo isolado" da extensão (o content script não enxerga
 * alterações feitas no mundo da página). A fala nunca termina sozinha; cancel() dispara onerror depois,
 * como o Chrome faz. Assim o teste não depende de haver voz instalada.
 */
async function vozFalsa(pagina, contexto) {
  const cdp = await contexto.newCDPSession(pagina);
  const mundos = [];
  cdp.on('Runtime.executionContextCreated', (e) => mundos.push(e.context));
  await cdp.send('Runtime.enable');
  const ext = mundos.find((c) => c.auxData?.type === 'isolated' && c.name === 'Conversa Alerta');
  expect(ext, 'mundo isolado da extensão').toBeTruthy();
  await cdp.send('Runtime.evaluate', {
    contextId: ext.id,
    expression: `
      globalThis.__falas = 0;
      speechSynthesis.speak = (u) => { globalThis.__fala = u; globalThis.__falas++; };
      speechSynthesis.cancel = () => {
        const u = globalThis.__fala; globalThis.__fala = null;
        if (u) setTimeout(() => u.onerror && u.onerror({ error: 'interrupted' }), 0);
      };`,
  });
  return {
    falando: async () => (await cdp.send('Runtime.evaluate', { contextId: ext.id, expression: '!!globalThis.__fala', returnByValue: true })).result.value,
  };
}

test.describe('cartão de explicação', () => {
  test('abrir leva o foco ao cartão; Tab alcança os botões; Esc fecha e devolve o foco ao selo', async ({ pagina, contexto }) => {
    const m = await mensagemComSelo(pagina, contexto);
    let escNaPagina = 0;
    await pagina.exposeFunction('__contaEsc', () => { escNaPagina++; });
    await pagina.evaluate(() => document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.__contaEsc(); }));

    await m.botao.click();
    await expect(m.cartao).toBeVisible();
    await expect(m.cartao).toBeFocused();

    await pagina.keyboard.press('Tab');
    await expect(m.ler).toBeFocused();
    await pagina.keyboard.press('Tab');
    await expect(m.fechar).toBeFocused();

    await pagina.keyboard.press('Escape');
    await expect(m.cartao).toBeHidden();
    await expect(m.botao).toBeFocused();
    await expect(m.botao).toHaveAttribute('aria-expanded', 'false');
    expect(escNaPagina, 'o Esc do cartão não deve chegar ao WhatsApp').toBe(0);
  });

  test('abrir pelo teclado (Enter no selo) também funciona', async ({ pagina, contexto }) => {
    const m = await mensagemComSelo(pagina, contexto);
    await m.botao.focus();
    await pagina.keyboard.press('Enter');
    await expect(m.cartao).toBeVisible();
    await expect(m.cartao).toBeFocused();
  });

  test('"Ouvir" vira "Parar de ler"; Parar e Fechar calam a voz', async ({ pagina, contexto }) => {
    const m = await mensagemComSelo(pagina, contexto);
    const voz = await vozFalsa(pagina, contexto);
    await m.botao.click();

    await m.ler.click();
    await expect(m.host).toHaveAttribute('data-falou', '1');
    await expect(m.host).toHaveAttribute('data-falando', '1');
    await expect(m.ler).toHaveText(/Parar de ler/);
    expect(await voz.falando()).toBe(true);

    await m.ler.click(); // Parar
    await expect(m.host).toHaveAttribute('data-falando', '0');
    await expect(m.ler).toHaveText(/Ouvir em voz alta/);
    expect(await voz.falando()).toBe(false);

    await m.ler.click(); // ouvir de novo e fechar no meio
    await expect(m.host).toHaveAttribute('data-falando', '1');
    await pagina.waitForTimeout(50); // o onerror atrasado da fala cancelada não pode zerar a fala nova
    await expect(m.ler).toHaveText(/Parar de ler/);
    await m.fechar.click();
    await expect(m.cartao).toBeHidden();
    await expect(m.host).toHaveAttribute('data-falando', '0');
    expect(await voz.falando()).toBe(false);
    await expect(m.botao).toBeFocused();
  });

  test('clicar fora fecha o cartão mas deixa a leitura terminar', async ({ pagina, contexto }) => {
    const m = await mensagemComSelo(pagina, contexto);
    const voz = await vozFalsa(pagina, contexto);
    await m.botao.click();
    await m.ler.click();
    await pagina.evaluate(() => document.body.click()); // clique fora (mesmo caminho do fechamento ao rolar)
    await expect(m.cartao).toBeHidden();
    expect(await voz.falando()).toBe(true);
    await expect(m.host).toHaveAttribute('data-falando', '1');
  });
});
