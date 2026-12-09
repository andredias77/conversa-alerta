// Experiência de uso: boas-vindas, letra maior por padrão, contorno em "Cuidado", tema escuro, cartão que acompanha a rolagem.
import { test, expect, conversaComMensagens, GOLPE_CODIGO } from './ambiente.mjs';

const SEGURA = 'Bom dia! Tudo bem por aí? Depois me conta como foi a consulta.';
const enchimento = (n, pre) => Array.from({ length: n }, (_, i) => `${pre} ${i + 1}: bom dia, tudo certo por aqui.`);

test('instalar abre a página de boas-vindas, que leva ao WhatsApp Web', async ({ contexto }) => {
  const ehBoasVindas = (p) => p.url().endsWith('/boas-vindas.html');
  await expect.poll(() => contexto.pages().some(ehBoasVindas), { timeout: 8000 }).toBe(true);
  const p = contexto.pages().find(ehBoasVindas);
  await expect(p.getByRole('heading', { level: 1 })).toContainText('Conversa Alerta');
  await expect(p.getByRole('link', { name: /Abrir o WhatsApp/ })).toHaveAttribute('href', 'https://web.whatsapp.com/');
  await expect(p.getByText('Cuidado: pode ser golpe.')).toBeVisible();
});

test('letra maior vem ligada; dá para desligar', async ({ pagina, contexto }) => {
  let [m] = await conversaComMensagens(pagina, contexto, [SEGURA]);
  await expect(m.host).toHaveClass(/letra-grande/);
  [m] = await conversaComMensagens(pagina, contexto, [SEGURA], { letraGrande: false });
  await expect(m.host).not.toHaveClass(/letra-grande/);
});

test('restaurar preferências reativa os avisos e a letra maior', async ({ pagina, contexto }) => {
  const [m] = await conversaComMensagens(pagina, contexto, [SEGURA]);
  const opcoes = await contexto.newPage();
  await opcoes.goto(new URL('/opcoes.html', contexto.__sw.url()).href);
  const avisos = opcoes.locator('#ativo');
  const letra = opcoes.locator('#letraGrande');
  await expect(avisos).toBeChecked();
  await expect(letra).toBeChecked();
  await letra.uncheck();
  await expect(m.host).not.toHaveClass(/letra-grande/);
  await avisos.uncheck();
  await expect(m.host).toHaveCount(0);

  const restaurar = opcoes.getByRole('button', { name: 'Restaurar preferências padrão' });
  await restaurar.press('Enter');
  await expect(opcoes.getByRole('status')).toHaveText('Preferências padrão restauradas.');
  await expect(m.host).toHaveClass(/letra-grande/);

  await opcoes.reload();
  await expect(avisos).toBeChecked();
  await expect(letra).toBeChecked();
  await opcoes.close();
});

test('mensagem em "Cuidado" ganha contorno vermelho no balão; as outras não', async ({ pagina, contexto }) => {
  const [golpe] = await conversaComMensagens(pagina, contexto, [GOLPE_CODIGO, SEGURA]);
  await expect(golpe.host).toHaveAttribute('data-faixa', 'alto');
  const marcados = pagina.locator('.conversa-alerta-risco-alto');
  await expect(marcados).toHaveCount(1);
  await expect(marcados).toContainText('código de 6 dígitos');
  await expect(marcados).not.toContainText('consulta');
  expect(await marcados.evaluate((e) => getComputedStyle(e).outline)).toMatch(/rgb\(208, 52, 44\).*3px|3px.*rgb\(208, 52, 44\)/);
  // é o balão (com fundo e cantos arredondados), não a linha inteira da conversa
  const [balao, linha, raio] = await marcados.evaluate((e) => [e.getBoundingClientRect().width, (e.closest('[role="row"]') || e.parentElement).getBoundingClientRect().width, getComputedStyle(e).borderTopRightRadius]);
  expect(balao).toBeLessThan(linha);
  expect(raio, 'o contorno deve seguir os cantos do balão').not.toBe('0px');
});

test('tema claro: selo verde escuro; tema escuro: selo verde claro (contraste)', async ({ pagina, contexto }) => {
  const corDoTexto = (m) => m.host.evaluate((h) => getComputedStyle(h.shadowRoot.querySelector('.pct')).color);
  let [m] = await conversaComMensagens(pagina, contexto, [SEGURA]);
  await expect(m.host).toHaveAttribute('data-faixa', 'baixo');
  await expect(m.host).not.toHaveClass(/fundo-escuro/);
  expect(await corDoTexto(m)).toBe('rgb(26, 115, 67)');

  [m] = await conversaComMensagens(pagina, contexto, [SEGURA], {}, { cssDaPagina: '#mensagens { background: #0b141a !important; }' });
  await expect(m.host).toHaveClass(/fundo-escuro/);
  expect(await corDoTexto(m)).toBe('rgb(63, 179, 122)');
});

test('rolar a conversa leva o cartão junto; ele só fecha quando o selo sai da tela', async ({ pagina, contexto }) => {
  const textos = [...enchimento(15, 'antes'), GOLPE_CODIGO, ...enchimento(15, 'depois')];
  const msgs = await conversaComMensagens(pagina, contexto, textos, { letraGrande: false });
  const alvo = msgs[15];
  await alvo.host.evaluate((h) => h.parentElement.scrollIntoView({ block: 'center' }));
  await pagina.waitForTimeout(100);
  await alvo.botao.click();
  await expect(alvo.cartao).toBeVisible();
  await pagina.waitForTimeout(250); // a animação de abrir (translateY -4px, 0,15 s) mexe na posição medida
  const distancia = async () => Math.round((await alvo.cartao.boundingBox()).y - (await alvo.botao.boundingBox()).y);
  const antes = await distancia();
  const yAntes = (await alvo.botao.boundingBox()).y;

  await pagina.evaluate(() => { document.getElementById('mensagens').scrollTop += 30; });
  await expect.poll(async () => Math.round((await alvo.botao.boundingBox()).y)).toBeLessThan(Math.round(yAntes) - 20);
  await expect(alvo.cartao).toBeVisible();
  // o selo andou 30 px e o cartão andou junto (±3 px de arredondamento de posições fracionárias)
  await expect.poll(async () => Math.abs((await distancia()) - antes)).toBeLessThanOrEqual(3);

  await pagina.evaluate(() => { const l = document.getElementById('mensagens'); l.scrollTop = l.scrollHeight; });
  await expect(alvo.cartao).toBeHidden();
});
