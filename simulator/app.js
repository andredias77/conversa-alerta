// Simulador local de mensagens. A estrutura do DOM imita a do WhatsApp Web, para que a MESMA
// extensão funcione aqui e lá. Dois formatos:
//   atual  (padrão) — conferido no WhatsApp Web real em 09/11/2026: [role=row] > [data-id] com id opaco,
//                     remetente em data-pre-plain-text, ícone data-icon="tail-in|tail-out" no 1º balão
//                     de cada sequência, sem classes message-in/out;
//   antigo (?formato=antigo) — data-id "true_/false_..." e classes message-in / message-out.
import { CENARIOS, INICIAIS } from './cenarios.js';
import { FRASES, FRASES_TRANQUILAS } from '../engine/motivos.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const MODO_TESTE = params.has('teste');
const FORMATO = params.get('formato') === 'antigo' ? 'antigo' : 'atual';
const MEU_NOME = 'Maria Aparecida';

const estado = { conversas: new Map(), atual: null, seq: 0, ultimaId: null, tocando: null };

// ---------- utilidades ----------
const soDigitos = (n) => String(n || '').replace(/\D/g, '');
function jidDe(c) { return c.grupo ? `1203630${soDigitos(c.id).padEnd(8, '7').slice(0, 8)}@g.us` : `${soDigitos(c.numero) || '0'}@c.us`; }
function horaAgora(offsetMin = 0) {
  const d = new Date(Date.now() + offsetMin * 60000);
  const p = (x) => String(x).padStart(2, '0');
  return { hora: `${p(d.getHours())}:${p(d.getMinutes())}`, data: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}` };
}
const tituloDe = (c) => (c.salvo || c.grupo) && c.nome ? c.nome : c.numero;
const inicial = (c) => (c.grupo ? '👥' : c.salvo && c.nome ? c.nome.trim()[0].toUpperCase() : '#');
function numeroAleatorio() {
  const ddd = ['11', '21', '31', '41', '61', '71', '81', '85'][Math.floor(Math.random() * 8)];
  return `+55 ${ddd} 9${1000 + Math.floor(Math.random() * 8999)}-${1000 + Math.floor(Math.random() * 8999)}`;
}

// ---------- modelo ----------
function criarConversa(p) {
  const id = p.conversa || p.id || `c${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const c = {
    id, nome: p.nome || null, numero: p.numero || null, salvo: !!p.salvo, verificado: !!p.verificado,
    grupo: !!p.grupo, mensagens: [], pior: null,
  };
  estado.conversas.set(id, c);
  for (const h of p.historico || []) adicionarMensagem(c, h.de, h.texto, { autor: h.autor, antiga: true });
  return c;
}

function adicionarMensagem(c, de, texto, { autor, antiga } = {}) {
  estado.seq += 1;
  const fromMe = de === 'eu';
  const sufixo = `3EB0${String(estado.seq).padStart(6, '0')}`;
  let id;
  if (FORMATO === 'antigo') {
    id = `${fromMe}_${jidDe(c)}_${sufixo}`;
    if (c.grupo && !fromMe) id += `_${soDigitos(autor || 'x').padEnd(11, '5').slice(0, 11)}@c.us`;
  } else {
    id = `3EB0${estado.seq.toString(16).toUpperCase().padStart(18, '0')}`; // opaco, como no WhatsApp atual
  }
  const t = horaAgora(antiga ? -60 + estado.seq : 0);
  const m = { id, de, texto, autor: autor || null, ...t };
  c.mensagens.push(m);
  return m;
}

// ---------- render ----------
function renderLista() {
  const ul = $('#conversas');
  const filtro = ($('#busca').value || '').toLowerCase();
  ul.innerHTML = '';
  const lista = [...estado.conversas.values()].reverse();
  for (const c of lista) {
    if (filtro && !tituloDe(c).toLowerCase().includes(filtro)) continue;
    const ult = c.mensagens[c.mensagens.length - 1];
    const li = document.createElement('li');
    if (estado.atual === c.id) li.className = 'ativa';
    const b = document.createElement('button');
    b.dataset.conversa = c.id;
    b.innerHTML = `<span class="avatar" aria-hidden="true"></span><span class="info"><span class="nome"></span><span class="previa"></span></span>${c.pior ? `<span class="ponto ${c.pior}" title="Pior risco nesta conversa: ${c.pior}"></span>` : ''}`;
    b.querySelector('.avatar').textContent = inicial(c);
    b.querySelector('.nome').textContent = tituloDe(c);
    b.querySelector('.previa').textContent = ult ? (ult.de === 'eu' ? 'Você: ' : '') + ult.texto : '';
    b.addEventListener('click', () => abrir(c.id));
    li.appendChild(b);
    ul.appendChild(li);
  }
}

function linhaMensagem(c, m) {
  const row = document.createElement('div');
  row.setAttribute('role', 'row');
  const msg = document.createElement('div');
  msg.dataset.id = m.id;
  const entrada = m.de !== 'eu';
  msg.className = FORMATO === 'antigo' ? (entrada ? 'message-in' : 'message-out') : (entrada ? 'msg-entrada' : 'msg-saida');
  const remetente = m.de === 'eu' ? MEU_NOME : c.grupo ? m.autor || 'Participante' : tituloDe(c);
  if (FORMATO === 'atual') {
    // "rabinho" só no 1º balão de cada sequência do mesmo remetente
    const i = c.mensagens.indexOf(m);
    const ant = i > 0 ? c.mensagens[i - 1] : null;
    if (!ant || ant.de !== m.de || (c.grupo && ant.autor !== m.autor)) {
      const rab = document.createElement('span');
      rab.dataset.icon = entrada ? 'tail-in' : 'tail-out';
      rab.className = 'rabinho';
      row.appendChild(rab);
    }
  }
  msg.innerHTML = `<div class="bolha">${c.grupo && m.de !== 'eu' ? '<span class="autor"></span>' : ''}<div class="copyable-text"><span class="selectable-text copyable-text"><span></span></span></div><span class="hora"></span></div>`;
  if (c.grupo && m.de !== 'eu') msg.querySelector('.autor').textContent = remetente;
  msg.querySelector('.copyable-text').setAttribute('data-pre-plain-text', `[${m.hora}, ${m.data}] ${remetente}: `);
  msg.querySelector('.selectable-text span').textContent = m.texto;
  msg.querySelector('.hora').textContent = m.hora;
  row.appendChild(msg);
  return row;
}

function renderCabecalho(c) {
  $('#cab-avatar').textContent = inicial(c);
  const t = $('#cab-titulo');
  t.textContent = tituloDe(c);
  t.title = tituloDe(c);
  const sub = $('#cab-sub');
  sub.innerHTML = '';
  if (c.verificado) {
    const v = document.createElement('span');
    v.className = 'selo-verificado'; v.dataset.icon = 'verified'; v.textContent = '✓'; v.title = 'Conta verificada';
    sub.append(v, document.createTextNode(' Conta comercial verificada'));
  } else if (c.grupo) sub.textContent = 'Grupo';
  else if (!c.salvo) sub.textContent = 'Número desconhecido';
  else sub.textContent = c.numero || '';
  $('#faixa-desconhecido').hidden = c.salvo || c.grupo;
  $('#ap-salvo').checked = c.salvo;
}

function renderConversa() {
  const c = estado.conversas.get(estado.atual);
  $('#vazio').hidden = !!c;
  if (!c) return;
  renderCabecalho(c);
  const box = $('#mensagens');
  box.innerHTML = '';
  for (const m of c.mensagens) box.appendChild(linhaMensagem(c, m));
  box.scrollTop = box.scrollHeight;
}

// ---------- ações ----------
function abrir(id) {
  if (!estado.conversas.has(id)) throw new Error('conversa inexistente: ' + id);
  estado.atual = id;
  renderConversa();
  renderLista();
}

function novoContato(p) {
  if (estado.conversas.has(p.conversa)) estado.conversas.delete(p.conversa);
  const c = criarConversa(p);
  abrir(c.id);
  return c.id;
}

function receber(conversaId, texto, { autor } = {}) {
  const c = estado.conversas.get(conversaId);
  if (!c) throw new Error('conversa inexistente: ' + conversaId);
  const m = adicionarMensagem(c, 'outro', texto, { autor });
  estado.ultimaId = m.id;
  if (estado.atual === c.id) {
    const box = $('#mensagens');
    box.appendChild(linhaMensagem(c, m));
    box.scrollTop = box.scrollHeight;
  }
  renderLista();
  return m.id;
}

function enviar(conversaId, texto) {
  const c = estado.conversas.get(conversaId);
  const m = adicionarMensagem(c, 'eu', texto);
  if (estado.atual === c.id) {
    const box = $('#mensagens');
    box.appendChild(linhaMensagem(c, m));
    box.scrollTop = box.scrollHeight;
  }
  renderLista();
  return m.id;
}

function reiniciar() {
  pararCenario();
  estado.conversas.clear();
  estado.atual = null;
  estado.ultimaId = null;
  $('#mensagens').innerHTML = '';
  renderLista();
  renderConversa();
}

// ---------- cenários ----------
function prepararCenario(cid) {
  const cen = CENARIOS.find((x) => x.id === cid);
  if (!cen) throw new Error('cenário inexistente: ' + cid);
  const conversa = `cen-${cid}`;
  novoContato({ conversa, ...cen.contato });
  return { cen, conversa };
}

function tocarCenarioInstantaneo(cid) {
  const { cen, conversa } = prepararCenario(cid);
  const ids = [];
  for (const m of cen.mensagens) {
    if (m.de === 'eu') enviar(conversa, m.texto);
    else ids.push(receber(conversa, m.texto, { autor: m.autor }));
  }
  return ids;
}

function pararCenario() {
  if (estado.tocando?.timer) clearTimeout(estado.tocando.timer);
  estado.tocando = null;
  $('#digitando').hidden = true;
  atualizarBotoesCenario();
}

function iniciarCenario(cid) {
  pararCenario();
  const { cen, conversa } = prepararCenario(cid);
  estado.tocando = { cen, conversa, i: 0, timer: null, auto: false };
  atualizarBotoesCenario();
  return estado.tocando;
}

function passoCenario() {
  const t = estado.tocando;
  if (!t || t.i >= t.cen.mensagens.length) return false;
  const m = t.cen.mensagens[t.i++];
  if (m.de === 'eu') enviar(t.conversa, m.texto);
  else receber(t.conversa, m.texto, { autor: m.autor });
  atualizarBotoesCenario();
  return t.i < t.cen.mensagens.length;
}

function tocarAutomatico() {
  const t = estado.tocando;
  if (!t) return;
  t.auto = true;
  const proximo = () => {
    if (!estado.tocando || estado.tocando !== t) return;
    const m = t.cen.mensagens[t.i];
    if (!m) { pararCenario(); $('#ap-progresso').textContent = 'Conversa concluída.'; return; }
    const pausa = m.de === 'eu' ? 1600 : 2200;
    if (m.de !== 'eu') $('#digitando').hidden = false;
    t.timer = setTimeout(() => {
      $('#digitando').hidden = true;
      passoCenario();
      t.timer = setTimeout(proximo, m.de === 'eu' ? 600 : 2600);
    }, pausa);
  };
  proximo();
}

function atualizarBotoesCenario() {
  const t = estado.tocando;
  const total = t ? t.cen.mensagens.length : 0;
  $('#ap-progresso').textContent = t ? `Mensagem ${t.i} de ${total}${t.auto ? ' (tocando)' : ''}` : 'Escolha um cenário e toque.';
}

// ---------- explicação vinda da extensão ----------
function rotuloAtributo(nome) {
  if (nome === 'texto') return 'Jeito de escrever (palavras parecidas com as dos exemplos)';
  if (nome.startsWith('c:') && nome === 'c:historico_longo') return 'Vocês já conversam há algum tempo';
  return FRASES[nome] || FRASES_TRANQUILAS[nome] || nome;
}
document.addEventListener('conversa-alerta:analise', (ev) => {
  let d;
  try { d = JSON.parse(ev.detail); } catch { return; }
  for (const c of estado.conversas.values()) {
    if (c.mensagens.some((m) => m.id === d.msgId)) {
      const ordem = { baixo: 0, moderado: 1, alto: 2 };
      if (!c.pior || ordem[d.faixa] > ordem[c.pior]) { c.pior = d.faixa; renderLista(); }
    }
  }
  const box = $('#ap-explicacao');
  const linhas = (d.contribuicoes || []).filter((x) => Math.abs(x.valor) >= 0.1).slice(0, 10);
  const max = Math.max(0.5, ...linhas.map((x) => Math.abs(x.valor)));
  box.innerHTML = `<p class="resumo"></p><p class="dica"></p><table><tbody></tbody></table>`;
  box.querySelector('.resumo').textContent = `${d.porcentagem}% de chance de golpe (${d.faixa})`;
  box.querySelector('.dica').textContent = `"${(d.texto || '').slice(0, 90)}${(d.texto || '').length > 90 ? '…' : ''}"`;
  const tb = box.querySelector('tbody');
  for (const x of linhas) {
    const tr = document.createElement('tr');
    const pos = x.valor > 0;
    tr.innerHTML = `<td><span class="r"></span><div class="barra ${pos ? 'pos' : 'neg'}"></div></td><td class="v ${pos ? 'pos' : 'neg'}"></td>`;
    tr.querySelector('.r').textContent = rotuloAtributo(x.nome);
    tr.querySelector('.barra').style.width = `${Math.round((Math.abs(x.valor) / max) * 100)}%`;
    tr.querySelector('.v').textContent = (pos ? '+' : '−') + Math.abs(x.valor).toFixed(1);
    tb.appendChild(tr);
  }
  if (!linhas.length) tb.innerHTML = '<tr><td>Nenhum sinal relevante.</td></tr>';
});

// ---------- interface ----------
function montarInterface() {
  const sel = $('#ap-cenario');
  for (const c of CENARIOS) {
    const o = document.createElement('option');
    o.value = c.id; o.textContent = c.titulo;
    sel.appendChild(o);
  }
  $('#ap-tocar').addEventListener('click', () => { iniciarCenario(sel.value); tocarAutomatico(); });
  $('#ap-proxima').addEventListener('click', () => {
    if (!estado.tocando || estado.tocando.cen.id !== sel.value || estado.tocando.i >= estado.tocando.cen.mensagens.length) iniciarCenario(sel.value);
    if (estado.tocando.timer) { clearTimeout(estado.tocando.timer); estado.tocando.auto = false; $('#digitando').hidden = true; }
    passoCenario();
  });
  $('#ap-enviar-outro').addEventListener('click', () => {
    const texto = $('#ap-texto').value.trim();
    if (!texto) { $('#ap-texto').focus(); return; }
    if (!estado.atual) novoContato({ numero: numeroAleatorio(), salvo: false });
    receber(estado.atual, texto);
    $('#ap-texto').value = '';
  });
  $('#ap-texto').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#ap-enviar-outro').click(); });
  $('#ap-novo-desconhecido').addEventListener('click', () => novoContato({ numero: numeroAleatorio(), salvo: false }));
  $('#ap-salvo').addEventListener('change', (e) => {
    const c = estado.conversas.get(estado.atual);
    if (!c || c.grupo) return;
    c.salvo = e.target.checked;
    if (c.salvo && !c.nome) c.nome = 'Contato salvo';
    renderConversa(); renderLista();
  });
  $('#painel-alternar').addEventListener('click', (e) => {
    const app = $('#app');
    const escondido = app.classList.toggle('sem-painel');
    e.target.setAttribute('aria-expanded', String(!escondido));
  });
  const enviarCaixa = () => {
    const t = $('#caixa').value.trim();
    if (!t || !estado.atual) return;
    enviar(estado.atual, t);
    $('#caixa').value = '';
  };
  $('#enviar').addEventListener('click', enviarCaixa);
  $('#caixa').addEventListener('keydown', (e) => { if (e.key === 'Enter') enviarCaixa(); });
  $('#busca').addEventListener('input', renderLista);
  if (params.has('sem-painel')) $('#app').classList.add('sem-painel');
}

montarInterface();
if (!MODO_TESTE) {
  for (const i of INICIAIS) criarConversa(i);
  renderLista();
  renderConversa();
} else {
  renderConversa();
}

window.simulador = {
  pronto: true,
  reiniciar, novoContato, receber, enviar, abrir,
  tocarCenarioInstantaneo, iniciarCenario, passoCenario, tocarAutomatico, pararCenario,
  ultimaMensagemId: () => estado.ultimaId,
  conversaAtual: () => estado.atual,
  idsRecebidasConversaAtual: () => (estado.conversas.get(estado.atual)?.mensagens || []).filter((m) => m.de !== 'eu').map((m) => m.id),
  cenarios: () => CENARIOS.map((c) => ({ id: c.id, titulo: c.titulo })),
};
