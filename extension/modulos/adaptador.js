// Adaptador de DOM: ÚNICO lugar que conhece a estrutura da página do WhatsApp Web.
// Se o WhatsApp mudar o HTML, ajuste apenas este arquivo.
//
// Estrutura conferida no WhatsApp Web real em 09/11/2026 (via Claude in Chrome):
//   - cada mensagem fica dentro de [role="row"] e tem um elemento [data-id] (id opaco, SEM "true_"/"false_");
//   - não há classes message-in / message-out;
//   - o texto fica em .copyable-text[data-pre-plain-text="[hh:mm, d/m/aaaa] Remetente: "] .selectable-text;
//   - o primeiro balão de cada sequência tem o ícone [data-icon="tail-in"] (recebida) ou "tail-out" (enviada);
//   - o cabeçalho tem #main header span[dir="auto"] com o nome salvo ou o número
//     (em grupos, span[title] traz a lista de participantes, por isso não é usado primeiro);
//   - grupo: não há mais "@g.us" no id; detectamos por haver mais de um remetente nas mensagens recebidas.
// Formato antigo (ainda suportado, e usado pelo simulador com ?formato=antigo):
//   data-id "true_..."/"false_..." e classes message-in / message-out.

export const SELETOR_MENSAGEM = '[data-id]';
const MAX_HISTORICO = 8;

/** Nome exibido parece um número de telefone (contato NÃO salvo)? "Ana 2" não é número. */
export function ehNumero(nome) {
  if (!nome) return true;
  const s = String(nome).trim().replace(/^~\s*/, '');
  if (!/^\+?[\d\s().-]+$/.test(s)) return false;
  return s.replace(/\D/g, '').length >= 8;
}

/** Remetente escrito em data-pre-plain-text ("[10:32, 09/11/2026] Maria: " → "Maria"). */
export function remetenteDe(el) {
  const p = el.querySelector('[data-pre-plain-text]');
  const m = p && (p.getAttribute('data-pre-plain-text') || '').match(/^\[[^\]]*\]\s*(.*?):\s*$/);
  return m ? m[1].trim() : null;
}

const linhaDe = (el) => el.closest('[role="row"]') || el;

/** Nome do dono da conta: remetente de qualquer balão marcado como enviado (tail-out). */
export function meuNome(doc) {
  for (const el of doc.querySelectorAll('#main ' + SELETOR_MENSAGEM)) {
    if (linhaDe(el).querySelector('[data-icon="tail-out"]')) {
      const r = remetenteDe(el);
      if (r) return r;
    }
  }
  return null;
}

/** 'eu' (enviada), 'outro' (recebida) ou null (não dá para saber, ex.: mídia sem texto). */
export function direcaoDe(el, doc = el.ownerDocument, nomeDono = undefined) {
  const id = el.getAttribute('data-id') || '';
  if (id.startsWith('true_')) return 'eu';
  if (id.startsWith('false_')) return 'outro';
  if (el.classList.contains('message-out') || el.querySelector('.message-out')) return 'eu';
  if (el.classList.contains('message-in') || el.querySelector('.message-in')) return 'outro';
  const r = remetenteDe(el);
  const dono = nomeDono === undefined ? meuNome(doc) : nomeDono;
  if (r && dono) return r === dono ? 'eu' : 'outro';
  // Sem nome do dono: o ícone de "rabinho" marca o 1º balão de cada sequência;
  // os balões seguintes da mesma sequência herdam a direção do anterior.
  const todas = [...doc.querySelectorAll('#main ' + SELETOR_MENSAGEM)];
  for (let i = todas.indexOf(el); i >= 0; i--) {
    const linha = linhaDe(todas[i]);
    if (linha.querySelector('[data-icon="tail-out"]')) return 'eu';
    if (linha.querySelector('[data-icon="tail-in"]')) return 'outro';
  }
  return null;
}

/** Texto da mensagem, incluindo emojis que o WhatsApp desenha como <img alt="😀">. */
export function textoDe(el) {
  const alvo = el.querySelector('.copyable-text .selectable-text') || el.querySelector('.selectable-text') || el.querySelector('.copyable-text');
  if (!alvo) return '';
  let t = '';
  const andar = (n) => {
    for (const f of n.childNodes) {
      if (f.nodeType === 3) t += f.nodeValue;
      else if (f.nodeType === 1) {
        if (f.tagName === 'IMG') t += f.getAttribute('alt') || '';
        else if (f.tagName === 'BR') t += '\n';
        else if (f.tagName !== 'CONVERSA-ALERTA-SELO') andar(f);
      }
    }
  };
  andar(alvo);
  return t.trim();
}

/** Dados do contato a partir do cabeçalho da conversa aberta. */
export function contatoAtual(doc, elMensagem, nomeDono = undefined) {
  const cab = doc.querySelector('#main header');
  // span[dir="auto"] = nome da conversa. Em grupos, span[title] é a LISTA DE PARTICIPANTES (conferido no real).
  const tituloEl = cab?.querySelector('span[dir="auto"]') || cab?.querySelector('span[title]');
  const titulo = (tituloEl?.textContent || tituloEl?.getAttribute('title') || '').trim();
  const id = elMensagem?.getAttribute('data-id') || '';
  const verificado = !!cab?.querySelector('[data-icon*="verified"], [aria-label*="erificad"], [aria-label*="erified"]');
  // Grupo: formato antigo (@g.us no id) ou mais de um remetente diferente entre as mensagens recebidas.
  const dono = nomeDono === undefined ? meuNome(doc) : nomeDono;
  const remetentes = new Set();
  for (const el of doc.querySelectorAll('#main ' + SELETOR_MENSAGEM)) {
    if (direcaoDe(el, doc, dono) === 'outro') { const r = remetenteDe(el); if (r) remetentes.add(r); }
  }
  const grupo = id.includes('@g.us') || remetentes.size > 1;
  const jid = (id.match(/_(\d+)@c\.us/) || [])[1];
  if (grupo) {
    // Em grupo, o que importa é o AUTOR: fora da agenda, o WhatsApp mostra o número (ou "~ nome").
    const autor = elMensagem ? remetenteDe(elMensagem) : null;
    const autorSalvo = !!autor && !ehNumero(autor) && !autor.startsWith('~');
    return { nome: autorSalvo ? autor : null, numero: autorSalvo ? null : autor, salvo: autorSalvo, verificado, grupo };
  }
  const salvo = !ehNumero(titulo);
  const numero = !salvo ? titulo : jid ? '+' + jid : null;
  return { nome: salvo ? titulo : null, numero, salvo, verificado, grupo };
}

/** Lê uma mensagem do DOM e devolve a entrada do motor, ou null se não for uma mensagem recebida com texto. */
export function lerMensagem(doc, el) {
  const id = el.getAttribute('data-id');
  const dono = meuNome(doc);
  if (!id || direcaoDe(el, doc, dono) !== 'outro') return null;
  const texto = textoDe(el);
  if (!texto) return null;
  const todas = [...doc.querySelectorAll('#main ' + SELETOR_MENSAGEM)];
  const pos = todas.indexOf(el);
  const anteriores = pos > 0 ? todas.slice(Math.max(0, pos - MAX_HISTORICO * 2), pos) : [];
  const historico = anteriores
    .map((x) => ({ de: direcaoDe(x, doc, dono), texto: textoDe(x) }))
    .filter((h) => h.de && h.texto)
    .slice(-MAX_HISTORICO);
  return { id, texto, contato: contatoAtual(doc, el, dono), historico };
}
