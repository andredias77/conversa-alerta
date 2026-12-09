// Laço principal: observa mensagens novas, analisa com o motor local e mostra o selo.
import { analisarGratis } from '../engine/analisar.js';
import { lerMensagem, SELETOR_MENSAGEM, direcaoDe } from './adaptador.js';
import { criarSelo, preencherSelo, posicionarSelo, superficieDoBalao, fundoEhEscuro } from './selo.js';

const NO_SIMULADOR = typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname);
const cache = new Map(); // id da mensagem -> resultado (a mesma mensagem nunca é recalculada)
let modelo = null;
let prefs = { ativo: true, letraGrande: true }; // letra maior vem ligada: o público é de pessoas idosas
const MARCA_ALTO = 'conversa-alerta-risco-alto';

// Tema do WhatsApp (claro/escuro): medido no máximo a cada 2 s, não a cada mensagem.
let tema = { escuro: false, quando: -Infinity };
function temaEscuro(el) {
  const agora = performance.now();
  if (agora - tema.quando > 2000) tema = { escuro: fundoEhEscuro(el), quando: agora };
  return tema.escuro;
}

function carregarEstilos() {
  if (document.getElementById('conversa-alerta-fonte')) return;
  const s = document.createElement('style');
  s.id = 'conversa-alerta-fonte';
  s.textContent = ['400', '700'].map((w) => `@font-face{font-family:'Atkinson Hyperlegible';font-weight:${w};font-display:swap;src:url('${chrome.runtime.getURL(`fontes/atkinson-${w}.woff2`)}') format('woff2');}`).join('')
    // Mensagem em "Cuidado": contorno vermelho no balão (outline não muda o layout da conversa).
    + `.${MARCA_ALTO}{outline:3px solid #d0342c !important;outline-offset:2px !important;}`;
  document.head.appendChild(s);
}

function anunciar(id, entrada, r) {
  if (!NO_SIMULADOR) return; // só o simulador mostra o painel técnico
  document.dispatchEvent(new CustomEvent('conversa-alerta:analise', {
    detail: JSON.stringify({ msgId: id, texto: entrada.texto, porcentagem: r.porcentagem, faixa: r.faixa, motivos: r.motivos, contribuicoes: r.detalhes.contribuicoes }),
  }));
}

function processar(el) {
  if (!prefs.ativo || !modelo) return;
  if (direcaoDe(el) !== 'outro') return;
  if (el.querySelector(':scope > conversa-alerta-selo, :scope conversa-alerta-selo')) return;
  const entrada = lerMensagem(document, el);
  if (!entrada) return;
  let r = cache.get(entrada.id);
  const novo = !r;
  if (!r) {
    r = analisarGratis(entrada, modelo);
    cache.set(entrada.id, r);
  }
  const host = criarSelo(entrada.id);
  preencherSelo(host, r, { letraGrande: prefs.letraGrande, fundoEscuro: temaEscuro(el), aoAbrir: () => anunciar(entrada.id, entrada, r) });
  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
  el.appendChild(host);
  posicionarSelo(host, el);
  if (r.faixa === 'alto') superficieDoBalao(el).classList.add(MARCA_ALTO);
  if (novo) anunciar(entrada.id, entrada, r);
}

function varrer(raiz = document) {
  raiz.querySelectorAll(SELETOR_MENSAGEM).forEach(processar);
}

function reposicionarTodos() {
  document.querySelectorAll('conversa-alerta-selo').forEach((h) => {
    if (h.parentElement) posicionarSelo(h, h.parentElement);
    if (h.dataset.aberto === '1') h.acompanharCartao?.(null); // a conversa mudou de layout: o cartão segue o selo
  });
  // Cartões cujo selo saiu da tela (trocou de conversa, mensagem saiu do DOM) são removidos.
  document.querySelectorAll('conversa-alerta-cartao').forEach((j) => {
    const selo = document.querySelector(`conversa-alerta-selo[data-msg-id="${CSS.escape(j.dataset.msgId)}"]`);
    if (!selo) j.remove();
  });
}

function limparSelos() {
  document.querySelectorAll('conversa-alerta-selo, conversa-alerta-cartao').forEach((s) => s.remove());
  document.querySelectorAll(`.${MARCA_ALTO}`).forEach((e) => e.classList.remove(MARCA_ALTO));
}

export async function iniciar() {
  const resp = await fetch(chrome.runtime.getURL('engine/model.json'));
  modelo = await resp.json();
  prefs = { ...prefs, ...(await chrome.storage.local.get(['ativo', 'letraGrande'])) };
  if (prefs.ativo === undefined) prefs.ativo = true;
  carregarEstilos();

  chrome.storage.onChanged.addListener((mud) => {
    if ('ativo' in mud) prefs.ativo = mud.ativo.newValue !== false;
    if ('letraGrande' in mud) prefs.letraGrande = mud.letraGrande.newValue !== false;
    limparSelos();
    varrer();
  });

  let agendado = false;
  const obs = new MutationObserver(() => {
    if (agendado) return;
    agendado = true;
    queueMicrotask(() => { agendado = false; varrer(); reposicionarTodos(); });
  });
  obs.observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', () => requestAnimationFrame(reposicionarTodos));
  // rolar a conversa: o cartão aberto acompanha o selo (e fecha se o selo sair da área que rolou)
  let rolagemAgendada = false;
  document.addEventListener('scroll', (e) => {
    if (rolagemAgendada) return;
    rolagemAgendada = true;
    const area = e.target instanceof Element ? e.target.getBoundingClientRect() : null;
    requestAnimationFrame(() => {
      rolagemAgendada = false;
      document.querySelectorAll('conversa-alerta-selo[data-aberto="1"]').forEach((h) => h.acompanharCartao?.(area));
    });
  }, true);
  // clicar fora fecha o cartão aberto
  document.addEventListener('click', () => document.querySelectorAll('conversa-alerta-selo[data-aberto="1"]').forEach((h) => h.fecharCartao?.()));
  varrer();
  document.documentElement.dataset.conversaAlerta = 'ativo';
}
