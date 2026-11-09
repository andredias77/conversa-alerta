// Selo de risco ao lado de cada mensagem recebida + cartão flutuante com a explicação.
// Discreto quando parece seguro; mais visível só em "Atenção" e "Cuidado".
// A cor nunca vem sozinha: sempre há porcentagem, ícone e (em atenção/cuidado) uma palavra.

const ROTULO = { baixo: 'Parece seguro', moderado: 'Atenção', alto: 'Cuidado' };
const ROTULO_LONGO = { baixo: 'Parece seguro', moderado: 'Atenção', alto: 'Cuidado: pode ser golpe' };
const TITULO = {
  baixo: 'Não encontramos sinais fortes de golpe',
  moderado: 'Fique atento antes de responder',
  alto: 'Muito parecido com golpe',
};
const ICONE = {
  baixo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path class="t" d="m8 12 3 3 5-6" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  moderado: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 3 2 21h20L12 3Z"/><path class="t" d="M12 10v5" stroke-width="2.6" stroke-linecap="round"/><circle class="p" cx="12" cy="18" r="1.5"/></svg>',
  alto: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6Z"/><path class="t" d="M12 7v6" stroke-width="2.8" stroke-linecap="round"/><circle class="p" cx="12" cy="16.5" r="1.6"/></svg>',
};

const CSS = `
:host { all: initial; position: absolute; z-index: 5; }
:host(.janela) { position: fixed; inset: 0 auto auto 0; z-index: 2147483000; width: 0; height: 0; font-family: 'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif; }
:host([data-aberto="1"]) { z-index: 1000; }
* { box-sizing: border-box; }
.baixo { --cor: #23955c; } .moderado { --cor: #c27c00; } .alto { --cor: #d0342c; } .carregando { --cor: #8a93a6; }

/* ---------- o selo (chip ao lado do balão) ---------- */
.selo {
  display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px 0 6px;
  border-radius: 13px; border: 1.5px solid var(--cor); background: transparent; color: var(--cor);
  font: inherit; font-size: 13.5px; font-weight: 700; line-height: 1; cursor: pointer; white-space: nowrap;
  transition: transform .12s ease, background-color .12s ease;
}
.selo svg { width: 16px; height: 16px; flex: none; }
.selo svg .f { fill: var(--cor); } .selo svg .t { stroke: #fff; } .selo svg .p { fill: #fff; }
.selo .pct { font-variant-numeric: tabular-nums; }
.selo .rot { font-weight: 700; }
.baixo .selo { opacity: .8; border-color: transparent; padding: 0 6px 0 4px; }
.baixo .selo .rot { display: none; }
.baixo .selo:hover, .baixo .selo:focus-visible { opacity: 1; border-color: var(--cor); }
.moderado .selo, .alto .selo { background: var(--cor); color: #fff; }
.moderado .selo svg .f, .alto .selo svg .f { fill: #fff; }
.moderado .selo svg .t, .alto .selo svg .t { stroke: var(--cor); }
.moderado .selo svg .p, .alto .selo svg .p { fill: var(--cor); }
.selo:hover { transform: translateY(-1px); }
.selo:focus-visible, button:focus-visible { outline: 3px solid #4d8bff; outline-offset: 2px; }

/* ---------- o cartão (flutuante, não empurra a conversa) ---------- */
.cartao {
  position: fixed; left: 0; top: 0; width: 360px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); overflow: auto;
  border-radius: 14px; padding: 16px 18px 14px; color: #17202f; background: #fff;
  border-top: 5px solid var(--cor); box-shadow: 0 10px 30px rgba(0,0,0,.35); font-size: 16.5px; line-height: 1.45;
}
.cartao[hidden] { display: none; }
.topo { display: flex; align-items: center; gap: 10px; }
.topo svg { width: 30px; height: 30px; flex: none; }
.topo svg .f { fill: var(--cor); } .topo svg .t { stroke: #fff; } .topo svg .p { fill: #fff; }
.topo .grande { font-size: 30px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1; color: var(--cor); }
.topo .sub { font-size: 15px; color: #3b4459; }
.titulo { margin: 8px 0 2px; font-size: 18px; font-weight: 700; }
h4 { margin: 10px 0 4px; font-size: 15.5px; color: #3b4459; }
.motivos { margin: 0; padding-left: 20px; }
.motivos li { margin: 2px 0; }
.orientacao { margin: 10px 0 0; padding: 9px 12px; border-radius: 10px; font-weight: 700; }
.baixo .orientacao { background: #e3f4ea; } .moderado .orientacao { background: #fff1d6; } .alto .orientacao { background: #fde7e5; }
.acoes { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.acoes button { font: inherit; font-size: 15.5px; padding: 7px 12px; border-radius: 10px; border: 2px solid #1d2b4f; background: #fff; color: #1d2b4f; cursor: pointer; font-weight: 700; }
.acoes button.ler-voz { background: #1d2b4f; color: #fff; }
.aviso { margin: 10px 0 0; font-size: 13.5px; color: #4a5368; }
:host(.letra-grande) .selo { height: 32px; font-size: 16.5px; border-radius: 16px; }
:host(.letra-grande) .selo svg { width: 20px; height: 20px; }
:host(.letra-grande) .cartao { width: 440px; font-size: 20px; }
:host(.letra-grande) .titulo { font-size: 22px; }
@media (prefers-reduced-motion: no-preference) { .cartao:not([hidden]) { animation: abrir .15s ease-out; } }
@keyframes abrir { from { opacity: 0; transform: translateY(-4px); } }
`;

const CSS_ESC = (v) => String(v).replace(/["\\]/g, '\\$&');

/** Coloca o cartão colado ao selo, sempre dentro da tela (à direita/abaixo; se não couber, vira para o outro lado). */
function posicionarCartao(cartao, alvo) {
  const W = innerWidth, H = innerHeight, m = 12;
  const c = cartao.getBoundingClientRect();
  let x = alvo.left;
  if (x + c.width > W - m) x = Math.max(m, alvo.right - c.width);
  let y = alvo.bottom + 8;
  if (y + c.height > H - m) y = alvo.top - 8 - c.height;
  if (y < m) y = Math.max(m, H - m - c.height);
  cartao.style.left = `${Math.round(x)}px`;
  cartao.style.top = `${Math.round(y)}px`;
}

function el(tag, attrs = {}, texto) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/** Cria o host do selo (Shadow DOM aberto, para não sofrer com o CSS da página). */
export function criarSelo(msgId) {
  const host = document.createElement('conversa-alerta-selo');
  host.dataset.msgId = msgId;
  host.dataset.estado = 'carregando';
  const raiz = host.attachShadow({ mode: 'open' });
  raiz.appendChild(el('style', {}, CSS));
  const caixa = el('div', { class: 'caixa carregando' });
  const botao = el('button', { class: 'selo', type: 'button', 'aria-expanded': 'false' });
  botao.append(el('span', { class: 'rot' }, '…'));
  caixa.appendChild(botao);
  raiz.appendChild(caixa);
  return host;
}

/** Preenche o selo com o resultado da análise. */
export function preencherSelo(host, r, { letraGrande = false, aoAbrir } = {}) {
  const raiz = host.shadowRoot;
  const caixa = raiz.querySelector('.caixa');
  caixa.className = `caixa ${r.faixa}`;
  host.classList.toggle('letra-grande', letraGrande);
  host.dataset.estado = 'ok';
  host.dataset.porcentagem = String(r.porcentagem);
  host.dataset.faixa = r.faixa;

  const botao = raiz.querySelector('.selo');
  botao.innerHTML = ICONE[r.faixa];
  botao.append(el('span', { class: 'pct' }, `${r.porcentagem}%`), el('span', { class: 'rot' }, ROTULO[r.faixa]));
  botao.removeAttribute('title'); // sem dica nativa do navegador (poluía a conversa)
  botao.setAttribute('aria-label', `${r.porcentagem}% de chance de golpe. ${ROTULO_LONGO[r.faixa]}. Clique para ver o porquê.`);

  // O cartão vive numa "janela" própria no <body>: não é cortado pela lista de mensagens nem empurra nada.
  document.querySelector(`conversa-alerta-cartao[data-msg-id="${CSS_ESC(host.dataset.msgId)}"]`)?.remove();
  const janela = document.createElement('conversa-alerta-cartao');
  janela.dataset.msgId = host.dataset.msgId;
  janela.className = 'janela' + (letraGrande ? ' letra-grande' : '');
  const raizJ = janela.attachShadow({ mode: 'open' });
  raizJ.appendChild(el('style', {}, CSS));
  const caixaJ = el('div', { class: `caixa ${r.faixa}` });
  raizJ.appendChild(caixaJ);
  document.body.appendChild(janela);
  host.janela = janela;
  const cartao = el('div', { class: 'cartao', hidden: '', role: 'dialog', 'aria-label': 'Explicação do aviso' });
  const topo = el('div', { class: 'topo' });
  const icone = el('span');
  icone.innerHTML = ICONE[r.faixa];
  topo.append(icone, el('span', { class: 'grande' }, `${r.porcentagem}%`), el('span', { class: 'sub' }, 'de chance de ser golpe'));
  cartao.append(topo, el('p', { class: 'titulo' }, TITULO[r.faixa]));
  cartao.append(el('h4', {}, 'Por que este aviso?'));
  const ul = el('ul', { class: 'motivos' });
  for (const m of r.motivos) ul.append(el('li', {}, m));
  cartao.append(ul);
  cartao.append(el('p', { class: 'orientacao' }, r.orientacao));
  const acoes = el('div', { class: 'acoes' });
  const ler = el('button', { class: 'ler-voz', type: 'button' }, '🔊 Ouvir em voz alta');
  const fechar = el('button', { class: 'fechar', type: 'button' }, 'Fechar');
  acoes.append(ler, fechar);
  cartao.append(acoes, el('p', { class: 'aviso' }, 'Este aviso pode errar. Na dúvida, não responda e peça ajuda a alguém de confiança.'));
  caixaJ.appendChild(cartao);

  const alternar = (abrir) => {
    cartao.hidden = !abrir;
    host.dataset.aberto = abrir ? '1' : '0';
    botao.setAttribute('aria-expanded', String(abrir));
    if (abrir) {
      document.querySelectorAll('conversa-alerta-selo[data-aberto="1"]').forEach((h) => { if (h !== host) h.fecharCartao?.(); });
      posicionarCartao(cartao, botao.getBoundingClientRect());
      if (aoAbrir) aoAbrir();
    }
  };
  botao.onclick = (e) => { e.stopPropagation(); alternar(cartao.hidden); };
  cartao.onclick = (e) => e.stopPropagation();
  fechar.onclick = () => { alternar(false); botao.focus(); };
  host.fecharCartao = () => alternar(false);
  ler.onclick = () => {
    const frase = `${r.porcentagem} por cento de chance de ser golpe. ${TITULO[r.faixa]}. ${r.motivos.join('. ')}. O que fazer: ${r.orientacao}`;
    host.dataset.falou = '1';
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(frase);
      u.lang = 'pt-BR'; u.rate = 0.9;
      const voz = speechSynthesis.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('pt'));
      if (voz) u.voice = voz;
      speechSynthesis.speak(u);
    } catch { /* sem voz disponível */ }
  };
}

/** Encontra o balão da mensagem: o maior ancestral do texto que ainda é mais estreito que a linha. */
export function balaoDe(elMensagem) {
  const linha = elMensagem.closest('[role="row"]') || elMensagem.parentElement || elMensagem;
  const largura = linha.getBoundingClientRect().width;
  let alvo = elMensagem.querySelector('.copyable-text');
  let balao = null;
  while (alvo && alvo !== linha) {
    if (alvo.getBoundingClientRect().width < largura * 0.92) balao = alvo;
    alvo = alvo.parentElement;
  }
  return balao || elMensagem;
}

/** Posiciona o selo à direita do balão, alinhado à base (perto da hora). Não muda o layout da conversa. */
export function posicionarSelo(host, elMensagem) {
  const balao = balaoDe(elMensagem);
  const b = balao.getBoundingClientRect();
  const m = elMensagem.getBoundingClientRect();                       // referência do position:absolute
  const area = (elMensagem.closest('[role="row"]') || elMensagem.parentElement).getBoundingClientRect(); // espaço disponível
  if (!b.width) return;
  const alturaSelo = host.shadowRoot.querySelector('.selo')?.getBoundingClientRect().height || 26;
  const larguraSelo = host.shadowRoot.querySelector('.selo')?.getBoundingClientRect().width || 70;
  // O WhatsApp mostra o botão de reação (😊, 26 px) de 6 a 32 px à direita do balão, centralizado na altura.
  // Medido no WhatsApp Web real (09/11/2026). O selo fica logo depois dele, com 6 px de folga, também centralizado.
  const FOLGA_REACAO = 38;
  if (b.right + FOLGA_REACAO + larguraSelo <= area.right - 4) {
    host.style.left = `${Math.round(b.right - m.left + FOLGA_REACAO)}px`;
    host.style.top = `${Math.round((b.top + b.bottom) / 2 - m.top - alturaSelo / 2)}px`;
  } else {
    // balão largo: o selo encosta no canto inferior direito do balão
    host.style.left = `${Math.round(b.right - m.left - larguraSelo + 6)}px`;
    host.style.top = `${Math.round(b.bottom - m.top - alturaSelo / 2)}px`;
  }
}
