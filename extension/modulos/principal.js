// Laço principal: observa mensagens novas, analisa com o motor local e mostra o selo.
import { analisarGratis } from '../engine/analisar.js';
import { lerMensagem, SELETOR_MENSAGEM, direcaoDe } from './adaptador.js';
import { criarSelo, preencherSelo } from './selo.js';

const NO_SIMULADOR = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
const cache = new Map(); // id da mensagem -> resultado (a mesma mensagem nunca é recalculada)
let modelo = null;
let prefs = { ativo: true, letraGrande: false };

function carregarFonte() {
  if (document.getElementById('conversa-alerta-fonte')) return;
  const s = document.createElement('style');
  s.id = 'conversa-alerta-fonte';
  s.textContent = ['400', '700'].map((w) => `@font-face{font-family:'Atkinson Hyperlegible';font-weight:${w};font-display:swap;src:url('${chrome.runtime.getURL(`fontes/atkinson-${w}.woff2`)}') format('woff2');}`).join('');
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
  preencherSelo(host, r, { letraGrande: prefs.letraGrande, aoAbrir: () => anunciar(entrada.id, entrada, r) });
  el.classList.toggle('risco-alto', r.faixa === 'alto');
  el.appendChild(host);
  if (novo) anunciar(entrada.id, entrada, r);
}

function varrer(raiz = document) {
  raiz.querySelectorAll(SELETOR_MENSAGEM).forEach(processar);
}

function limparSelos() {
  document.querySelectorAll('conversa-alerta-selo').forEach((s) => s.remove());
  document.querySelectorAll('.risco-alto').forEach((e) => e.classList.remove('risco-alto'));
}

export async function iniciar() {
  const resp = await fetch(chrome.runtime.getURL('engine/model.json'));
  modelo = await resp.json();
  prefs = { ...prefs, ...(await chrome.storage.local.get(['ativo', 'letraGrande'])) };
  if (prefs.ativo === undefined) prefs.ativo = true;
  carregarFonte();

  chrome.storage.onChanged.addListener((mud) => {
    if ('ativo' in mud) prefs.ativo = mud.ativo.newValue !== false;
    if ('letraGrande' in mud) prefs.letraGrande = !!mud.letraGrande.newValue;
    limparSelos();
    varrer();
  });

  let agendado = false;
  const obs = new MutationObserver(() => {
    if (agendado) return;
    agendado = true;
    queueMicrotask(() => { agendado = false; varrer(); });
  });
  obs.observe(document.body, { childList: true, subtree: true });
  varrer();
  document.documentElement.dataset.conversaAlerta = 'ativo';
}
