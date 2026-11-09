// Selo de risco em cada mensagem recebida + cartão com explicação.
// Verde = parece seguro, amarelo = atenção, vermelho = cuidado. A cor nunca vem sozinha: sempre há texto e ícone.

const ROTULO = { baixo: 'Parece seguro', moderado: 'Atenção', alto: 'Cuidado: pode ser golpe' };
const TITULO = {
  baixo: 'Não encontramos sinais fortes de golpe',
  moderado: 'Fique atento antes de responder',
  alto: 'Muito parecido com golpe',
};
const ICONE = {
  baixo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path class="t" d="m8 12 3 3 5-6" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  moderado: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M12 3 2 21h20L12 3Z"/><path class="t" d="M12 10v5" stroke-width="2.4" stroke-linecap="round"/><circle class="p" cx="12" cy="18" r="1.4"/></svg>',
  alto: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="f" d="M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6Z"/><path class="t" d="M12 7v6" stroke-width="2.6" stroke-linecap="round"/><circle class="p" cx="12" cy="16.5" r="1.5"/></svg>',
};

const CSS = `
:host { all: initial; display: block; margin-top: 6px; font-family: 'Atkinson Hyperlegible', 'Segoe UI', system-ui, sans-serif; }
* { box-sizing: border-box; }
.selo {
  display: inline-flex; align-items: center; gap: 8px; border: 0; cursor: pointer;
  padding: 6px 14px 6px 8px; border-radius: 999px; font: inherit; font-size: 16px; line-height: 1.2;
  color: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.2);
}
.selo svg { width: 22px; height: 22px; flex: none; }
.selo .pct { font-weight: 700; font-size: 19px; font-variant-numeric: tabular-nums; }
.selo .rot { font-weight: 700; }
.selo .mais { opacity: .9; font-size: 14px; text-decoration: underline; text-underline-offset: 2px; }
.selo:focus-visible, button:focus-visible { outline: 3px solid #2f6bff; outline-offset: 2px; }
.baixo { --cor: #1b7a47; } .moderado { --cor: #a35f00; } .alto { --cor: #b3261e; }
.selo svg .f { fill: #fff; } .selo svg .t { stroke: var(--cor); } .selo svg .p { fill: var(--cor); }
.topo svg .f { fill: var(--cor); } .topo svg .t { stroke: #fff; } .topo svg .p { fill: #fff; }
.topo svg { width: 34px; height: 34px; }
.baixo .selo { background: #1b7a47; }
.moderado .selo { background: #a35f00; }
.alto .selo { background: #b3261e; }
.carregando .selo { background: #6b7385; }
.cartao {
  margin-top: 8px; max-width: 520px; border-radius: 14px; padding: 16px 18px 14px; color: #17202f;
  background: #fff; border: 2px solid; box-shadow: 0 4px 16px rgba(0,0,0,.12); font-size: 18px; line-height: 1.45;
}
.cartao[hidden] { display: none; }
.baixo .cartao { border-color: #1b7a47; }
.moderado .cartao { border-color: #c98400; }
.alto .cartao { border-color: #b3261e; }
.topo { display: flex; align-items: center; gap: 12px; }
.topo .grande { font-size: 34px; font-weight: 700; font-variant-numeric: tabular-nums; line-height: 1; }
.baixo .grande { color: #1b7a47; } .moderado .grande { color: #a35f00; } .alto .grande { color: #b3261e; }
.topo .sub { font-size: 16px; color: #3b4459; }
.titulo { margin: 10px 0 4px; font-size: 20px; font-weight: 700; }
h4 { margin: 12px 0 4px; font-size: 17px; }
.motivos { margin: 0; padding-left: 22px; }
.motivos li { margin: 3px 0; }
.orientacao { margin: 12px 0 0; padding: 10px 12px; border-radius: 10px; font-weight: 700; }
.baixo .orientacao { background: #e3f4ea; } .moderado .orientacao { background: #fff1d6; } .alto .orientacao { background: #fde7e5; }
.acoes { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.acoes button { font: inherit; font-size: 17px; padding: 8px 14px; border-radius: 10px; border: 2px solid #1d2b4f; background: #fff; color: #1d2b4f; cursor: pointer; font-weight: 700; }
.acoes button.ler-voz { background: #1d2b4f; color: #fff; }
.aviso { margin: 12px 0 0; font-size: 15px; color: #4a5368; }
:host(.letra-grande) .selo { font-size: 19px; } :host(.letra-grande) .selo .pct { font-size: 23px; }
:host(.letra-grande) .cartao { font-size: 21px; } :host(.letra-grande) .titulo { font-size: 23px; }
@media (prefers-reduced-motion: no-preference) { .cartao:not([hidden]) { animation: abrir .18s ease-out; } }
@keyframes abrir { from { opacity: 0; transform: translateY(-4px); } }
`;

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
  botao.append(el('span', { class: 'rot' }, 'Analisando…'));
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
  botao.append(el('span', { class: 'pct' }, `${r.porcentagem}%`), el('span', { class: 'rot' }, ROTULO[r.faixa]), el('span', { class: 'mais' }, 'Por quê?'));
  botao.setAttribute('aria-label', `${r.porcentagem}% de chance de golpe. ${ROTULO[r.faixa]}. Toque para ver o motivo.`);

  raiz.querySelector('.cartao')?.remove();
  const cartao = el('div', { class: 'cartao', hidden: '', role: 'region', 'aria-label': 'Explicação do aviso' });
  const topo = el('div', { class: 'topo' });
  const icone = el('span', { style: 'width:34px;height:34px;display:inline-block' });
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
  caixa.appendChild(cartao);

  const alternar = (abrir) => {
    cartao.hidden = !abrir;
    botao.setAttribute('aria-expanded', String(abrir));
    if (abrir && aoAbrir) aoAbrir();
  };
  botao.onclick = () => alternar(cartao.hidden);
  fechar.onclick = () => { alternar(false); botao.focus(); };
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
