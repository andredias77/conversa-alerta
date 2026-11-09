// Adaptador de DOM: ÚNICO lugar que conhece a estrutura da página do WhatsApp Web.
// Se o WhatsApp mudar o HTML, ajuste apenas este arquivo.
// Seletores apoiados em atributos estáveis (data-id, data-pre-plain-text, role, data-icon), não em classes ofuscadas.

export const SELETOR_MENSAGEM = '[data-id]';
const MAX_HISTORICO = 8;

/** Nome exibido parece um número de telefone (contato NÃO salvo)? "Ana 2" não é número. */
export function ehNumero(nome) {
  if (!nome) return true;
  const s = String(nome).trim().replace(/^~\s*/, '');
  if (!/^\+?[\d\s().-]+$/.test(s)) return false;
  return s.replace(/\D/g, '').length >= 8;
}

/** Direção pela convenção de id do WhatsApp: "true_..." enviada por mim, "false_..." recebida. */
export function direcaoDe(el) {
  const id = el.getAttribute('data-id') || '';
  if (id.startsWith('true_')) return 'eu';
  if (id.startsWith('false_')) return 'outro';
  if (el.classList.contains('message-out')) return 'eu';
  if (el.classList.contains('message-in')) return 'outro';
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

/** Dados do contato a partir do cabeçalho da conversa aberta e do id da mensagem. */
export function contatoAtual(doc, elMensagem) {
  const cab = doc.querySelector('#main header');
  const tituloEl = cab?.querySelector('span[title]') || cab?.querySelector('span[dir="auto"]');
  const titulo = (tituloEl?.getAttribute('title') || tituloEl?.textContent || '').trim();
  const id = elMensagem?.getAttribute('data-id') || '';
  const grupo = id.includes('@g.us');
  const verificado = !!cab?.querySelector('[data-icon*="verified"]');
  const jid = (id.match(/_(\d+)@c\.us/) || [])[1];
  const salvo = grupo || !ehNumero(titulo);
  const numero = !salvo ? titulo : jid ? '+' + jid : null;
  return { nome: salvo ? titulo : null, numero, salvo, verificado, grupo };
}

/** Lê uma mensagem do DOM e devolve a entrada do motor, ou null se não for uma mensagem recebida com texto. */
export function lerMensagem(doc, el) {
  const id = el.getAttribute('data-id');
  if (!id || direcaoDe(el) !== 'outro') return null;
  const texto = textoDe(el);
  if (!texto) return null;
  const todas = [...doc.querySelectorAll('#main ' + SELETOR_MENSAGEM)].filter((x) => direcaoDe(x));
  const pos = todas.indexOf(el);
  const anteriores = pos > 0 ? todas.slice(Math.max(0, pos - MAX_HISTORICO), pos) : [];
  const historico = anteriores.map((x) => ({ de: direcaoDe(x), texto: textoDe(x) })).filter((h) => h.texto);
  return { id, texto, contato: contatoAtual(doc, el), historico };
}
