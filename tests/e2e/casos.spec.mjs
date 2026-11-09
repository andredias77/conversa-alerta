// Casos de uso de ponta a ponta: extensão real + simulador local (modo determinístico).
import fs from 'node:fs';
import { test, expect, configurar, lerSelo, URL_SIMULADOR } from './ambiente.mjs';

const fluxos = JSON.parse(fs.readFileSync(new URL('../casos/fluxos.json', import.meta.url), 'utf8'));
const familias = JSON.parse(fs.readFileSync(new URL('../casos/familias.json', import.meta.url), 'utf8'));

// Formato 'atual' = estrutura conferida no WhatsApp Web real (09/11/2026); 'antigo' = formato anterior.
const MODOS = ['atual', 'antigo'];
const SO_NO_ANTIGO = ['uc01-falso-filho', 'uc07-grupo-familia', 'uc09-mensagem-enviada', 'uc13-rolar-e-reabrir'];

async function abrirSimulador(pagina, formato = 'atual') {
  await pagina.goto(URL_SIMULADOR + '?teste=1&formato=' + formato);
  await pagina.waitForFunction(() => window.simulador && window.simulador.pronto);
  await pagina.evaluate(() => window.simulador.reiniciar());
}

/** Executa os passos e devolve { refs: {ref: msgId}, tempos: {ref: ms} } */
async function executar(pagina, contexto, passos) {
  const refs = {};
  const tempos = {};
  for (const p of passos) {
    switch (p.acao) {
      case 'contato':
        await pagina.evaluate((p) => window.simulador.novoContato(p), p);
        break;
      case 'recebe': {
        const id = await pagina.evaluate((p) => window.simulador.receber(p.conversa, p.texto, { autor: p.autor }), p);
        if (p.ref) refs[p.ref] = id;
        break;
      }
      case 'envia': {
        const id = await pagina.evaluate((p) => window.simulador.enviar(p.conversa, p.texto), p);
        if (p.ref) refs[p.ref] = id;
        break;
      }
      case 'abre':
        await pagina.evaluate((c) => window.simulador.abrir(c), p.conversa);
        await pagina.waitForTimeout(150);
        break;
      case 'digita_ao_vivo': {
        await pagina.evaluate((c) => window.simulador.abrir(c), p.conversa);
        await pagina.fill('#ap-texto', p.texto);
        const t0 = Date.now();
        await pagina.click('#ap-enviar-outro');
        const id = await pagina.evaluate(() => window.simulador.ultimaMensagemId());
        await lerSelo(pagina, id);
        tempos[p.ref] = Date.now() - t0;
        refs[p.ref] = id;
        break;
      }
      case 'clica_selo':
        await lerSelo(pagina, refs[p.ref]);
        await pagina.evaluate((id) => document.querySelector(`conversa-alerta-selo[data-msg-id="${id}"]`).shadowRoot.querySelector('button.selo').click(), refs[p.ref]);
        break;
      case 'ler_voz':
        await pagina.evaluate((id) => document.querySelector(`conversa-alerta-cartao[data-msg-id="${id}"]`).shadowRoot.querySelector('button.ler-voz').click(), refs[p.ref]);
        break;
      case 'cenario': {
        const ids = await pagina.evaluate((c) => window.simulador.tocarCenarioInstantaneo(c), p.id);
        ids.forEach((id, i) => { refs['cen' + i] = id; });
        break;
      }
      default:
        throw new Error('acao desconhecida: ' + p.acao);
    }
  }
  return { refs, tempos };
}

async function conferir(pagina, caso, esperado, { refs, tempos }) {
  for (const e of esperado) {
    if (e.todas) {
      const ids = await pagina.evaluate(() => window.simulador.idsRecebidasConversaAtual());
      let moderados = 0;
      for (const id of ids) {
        const s = await lerSelo(pagina, id);
        if (e.faixa) expect(s.faixa, `mensagem ${id} deveria ser ${e.faixa} (veio ${s.porcentagem}%)`).toBe(e.faixa);
        if (e.faixa_em) expect(e.faixa_em, `mensagem ${id} veio ${s.porcentagem}% ${s.faixa}`).toContain(s.faixa);
        if (s.faixa === 'moderado') moderados++;
      }
      if (e.max_moderado !== undefined) expect(moderados, 'mensagens em Atenção').toBeLessThanOrEqual(e.max_moderado);
      continue;
    }
    if (e.identico_entre_repeticoes) continue;
    const id = refs[e.ref];
    expect(id, `ref ${e.ref} não registrada`).toBeTruthy();
    if (e.sem_selo) {
      await pagina.waitForTimeout(600);
      const n = await pagina.locator(`conversa-alerta-selo[data-msg-id="${id}"]`).count();
      expect(n).toBe(0);
      continue;
    }
    const s = await lerSelo(pagina, id);
    const info = `${caso.id}/${e.ref}: ${s.porcentagem}% ${s.faixa} motivos=${JSON.stringify(s.motivos)}`;
    if (e.faixa) expect(s.faixa, info).toBe(e.faixa);
    if (e.faixa_em) expect(e.faixa_em, info).toContain(s.faixa);
    if (e.pct_min !== undefined) expect(s.porcentagem, info).toBeGreaterThanOrEqual(e.pct_min);
    if (e.pct_max !== undefined) expect(s.porcentagem, info).toBeLessThanOrEqual(e.pct_max);
    for (const m of e.motivos_contem || []) {
      expect(s.motivos.join(' | ').toLowerCase(), info).toContain(m.toLowerCase());
    }
    if (e.orientacao_contem) expect(s.orientacao.toLowerCase(), info).toContain(e.orientacao_contem.toLowerCase());
    if (e.texto_selo_contem) expect(s.textoSelo, info).toContain(e.texto_selo_contem);
    if (e.cartao_contem) {
      expect(s.cartaoAberto, 'cartão deveria estar aberto').toBe(true);
      for (const c of e.cartao_contem) expect(s.textoCartao.toLowerCase(), info).toContain(c.toLowerCase());
    }
    if (e.voz_falou) expect(s.falou).toBe(true);
    if (e.tempo_max_ms) expect(tempos[e.ref], 'tempo até o selo (ms)').toBeLessThanOrEqual(e.tempo_max_ms);
    if (e.selos_na_mensagem) expect(s.quantidade).toBe(e.selos_na_mensagem);
  }
}

for (const modo of MODOS) {
  test.describe(`formato ${modo} do WhatsApp`, () => {
    for (const caso of fluxos) {
      if (modo === 'antigo' && !SO_NO_ANTIGO.includes(caso.id)) continue;
      test(`${caso.id} — ${caso.nome}`, async ({ pagina, contexto }) => {
        caso.__modo = modo;
        await configurar(contexto);
        const repeticoes = caso.repetir || 1;
        const resultados = [];
        for (let r = 0; r < repeticoes; r++) {
          await abrirSimulador(pagina, modo);
          const exec = await executar(pagina, contexto, caso.passos);
          await conferir(pagina, caso, caso.esperado, exec);
          if (repeticoes > 1) {
            const ids = await pagina.evaluate(() => window.simulador.idsRecebidasConversaAtual());
            const pcts = [];
            for (const id of ids) pcts.push((await lerSelo(pagina, id)).porcentagem);
            resultados.push(pcts);
          }
        }
        if (repeticoes > 1) {
          expect(resultados[0].length).toBeGreaterThan(0);
          for (const r of resultados) expect(r).toEqual(resultados[0]);
        }
      });
    }

    test(`famílias de golpe e legítimas difíceis (${familias.length} casos)`, async ({ pagina, contexto }) => {
      await configurar(contexto);
      await abrirSimulador(pagina, modo);
      const falhas = [];
      for (const f of familias) {
        await pagina.evaluate((f) => window.simulador.novoContato({ conversa: f.id, ...f.contato, historico: f.historico }), f);
        const id = await pagina.evaluate((f) => window.simulador.receber(f.id, f.texto), f);
        const s = await lerSelo(pagina, id);
        const ok = (f.faixa_em || (f.rotulo === 'golpe' ? ['moderado', 'alto'] : ['baixo'])).includes(s.faixa);
        if (!ok) falhas.push(`${f.id} (${f.rotulo}) → ${s.porcentagem}% ${s.faixa} ${JSON.stringify(s.motivos)}`);
      }
      expect(falhas, falhas.join('\n')).toEqual([]);
    });
  });
}
