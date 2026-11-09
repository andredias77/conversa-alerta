// Normalização determinística de texto em português.

const ABREVIACOES = [
  [/\bvc\b/g, 'voce'], [/\bvcs\b/g, 'voces'], [/\bpq\b/g, 'porque'], [/\btb\b/g, 'tambem'],
  [/\btbm\b/g, 'tambem'], [/\bhj\b/g, 'hoje'], [/\bmsg\b/g, 'mensagem'], [/\bq\b/g, 'que'],
  [/\bn\b/g, 'nao'], [/\bcel\b/g, 'celular'], [/\bzap\b/g, 'whatsapp'],
  [/\bwhats\b/g, 'whatsapp'], [/\bwpp\b/g, 'whatsapp'], [/\bblz\b/g, 'beleza'], [/\bvlw\b/g, 'valeu'],
  [/\bpfv\b/g, 'por favor'], [/\bpf\b/g, 'por favor'], [/\bpra\b/g, 'para'], [/\bpro\b/g, 'para o'],
  [/\bto\b/g, 'estou'], [/\bta\b/g, 'esta'],
  [/\bobg\b/g, 'obrigado'], [/\bagr\b/g, 'agora'], [/\bdps\b/g, 'depois'], [/\bqdo\b/g, 'quando'],
];

/** Links: com protocolo, www, ou domínio com TLD alfabético (ex.: bit.ly/x, gov.br). */
export const RE_LINK = /https?:\/\/\S+|\bwww\.\S+|\b[a-z0-9][a-z0-9-]*(?:\.[a-z0-9-]+)*\.(?:com|net|org|br|ly|io|me|info|online|site|top|xyz|app|link|club|shop|store|co|cc|tk|ml|ga|cf|gq|pw|live|vip|life|click|digital)(?:\.br)?\b(?:\/\S*)?/g;

/** minúsculas, sem acento, abreviações expandidas, espaços colapsados. */
export function normalizar(texto) {
  if (typeof texto !== 'string') return '';
  let t = texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  t = t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  for (const [re, sub] of ABREVIACOES) t = t.replace(re, sub);
  return t.replace(/\s+/g, ' ').trim();
}

/** Lista de links encontrados no texto normalizado. */
export function extrairLinks(textoNormalizado) {
  return textoNormalizado.match(RE_LINK) || [];
}

/** Tokens para TF-IDF: palavras com 2+ letras; links, valores e números viram marcadores. */
export function tokenizar(textoNormalizado) {
  const t = textoNormalizado
    .replace(RE_LINK, ' _link_ ')
    .replace(/r\$\s*\d[\d.,]*/g, ' _valor_ ')
    .replace(/\d+/g, ' _num_ ');
  return t.split(/[^a-z_]+/).filter((w) => w.length >= 2);
}
