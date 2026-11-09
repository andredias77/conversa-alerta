// Extração de atributos: TODA a engenharia de atributos vive aqui (JS),
// e o treino em Python apenas ajusta pesos sobre a matriz gerada por este arquivo.
// Isso garante paridade exata entre treino e uso no navegador.
import { normalizar, tokenizar } from './normalizar.js';
import { detectarSinais, IDS_SINAIS } from './sinais.js';

export const ATRIBUTOS_CONTEXTO = ['nao_salvo', 'estrangeiro', 'verificado', 'grupo', 'primeiro_contato', 'historico_longo', 'eu_perguntou_quem', 'sem_pedido'];
// Pedidos de AÇÃO: o que realmente diferencia golpe de aviso (pesquisa, achado nº 1).
export const PEDIDOS = ['pede_dinheiro', 'pede_codigo', 'pede_senha', 'dados_pessoais', 'instalar_app', 'pede_pagamento', 'retirar_cartao', 'chave_pix', 'venda_adiantada', 'taxa', 'clique', 'link_suspeito',
  'dados_alterados', 'ligue_numero', 'responda_central', 'investimento', 'corrente_premio', 'liberar_mercadoria', 'atualizacao_falsa', 'servidor_visita'];
const MEMORIA = ['numero_novo', 'parente', 'instituicao', 'premio', 'emprego', 'romance', 'pede_dinheiro', 'ameaca', 'pede_codigo', 'emocao', 'evita_voz'];

// Combinações (interações) que a regressão logística não enxerga sozinha.
export const INTERACOES = [
  ['nao_salvo', 'pede_dinheiro'], ['nao_salvo', 'pede_codigo'], ['nao_salvo', 'parente'], ['nao_salvo', 'pede_senha'],
  ['nao_salvo', 'numero_novo'], ['nao_salvo', 'dados_pessoais'], ['nao_salvo', 'link_suspeito'],
  ['qualquer_numero_novo', 'pede_dinheiro'], ['qualquer_numero_novo', 'pede_codigo'], ['qualquer_parente', 'pede_dinheiro'],
  ['instituicao', 'pede_dinheiro'], ['instituicao', 'instalar_app'], ['instituicao', 'pede_senha'], ['instituicao', 'link_suspeito'],
  ['instituicao', 'pede_codigo'], ['premio', 'taxa'], ['premio', 'pede_dinheiro'], ['premio', 'link_suspeito'], ['inss', 'link_suspeito'],
  ['ameaca', 'link_suspeito'], ['ameaca', 'pede_pagamento'], ['urgencia', 'pede_dinheiro'], ['romance', 'pede_dinheiro'],
  ['verificado', 'instituicao'], ['salvo', 'historico_longo'], ['salvo', 'pede_dinheiro'], ['estrangeiro', 'pede_dinheiro'],
  ['sigilo', 'pede_dinheiro'], ['qualquer_romance', 'pede_dinheiro'],
  ['nao_salvo', 'sem_pedido'], ['salvo', 'chave_pix'], ['salvo', 'venda_adiantada'], ['salvo', 'urgencia'], ['instituicao', 'retirar_cartao'], ['salvo', 'pede_codigo'],
  ['nao_salvo', 'pagar_na_entrega'], ['cobranca', 'chave_pix'], ['nao_salvo', 'chave_pix'],
  ['emocao', 'pede_dinheiro'], ['evita_voz', 'pede_dinheiro'], ['qualquer_parente', 'emocao'], ['nao_salvo', 'emocao'], ['instituicao', 'dados_pessoais'], ['nao_salvo', 'pede_pagamento'], ['instituicao', 'pede_pagamento'], ['nao_salvo', 'romance'],
  ['salvo', 'valor_alto'], ['salvo', 'valor_muito_alto'], ['pede_dinheiro', 'valor_alto'],
  ['premio', 'dados_pessoais'], ['premio', 'pede_senha'], ['salvo', 'pede_senha'],
];

/** Lista ordenada e fixa dos nomes dos atributos estruturados (sem TF-IDF). */
export const NOMES_ESTRUTURADOS = [
  ...IDS_SINAIS.map((s) => 's:' + s),
  ...ATRIBUTOS_CONTEXTO.map((c) => 'c:' + c),
  ...MEMORIA.map((m) => 'm:' + m),
  ...INTERACOES.map(([a, b]) => `x:${a}*${b}`),
];

function ehEstrangeiro(numero) {
  if (!numero) return false;
  const n = String(numero).replace(/[^\d+]/g, '');
  return n.startsWith('+') && !n.startsWith('+55');
}

/**
 * entrada = { texto, contato: {nome, numero, salvo, verificado, grupo}, historico: [{de:'outro'|'eu', texto}] }
 * Devolve { estruturados: Map<nome, 0|1>, tokens: string[] (unigramas+bigramas) , sinais: Set }
 */
export function extrairBase(entrada) {
  const contato = entrada.contato || {};
  const historico = Array.isArray(entrada.historico) ? entrada.historico.slice(-8) : [];
  const t = normalizar(entrada.texto || '');
  const sinais = detectarSinais(t);

  const ctx = {
    nao_salvo: !contato.salvo,
    salvo: !!contato.salvo,
    estrangeiro: ehEstrangeiro(contato.numero),
    verificado: !!contato.verificado,
    grupo: !!contato.grupo,
    primeiro_contato: historico.length < 3,
    historico_longo: historico.length >= 5,
    sem_pedido: !PEDIDOS.some((p) => sinais.has(p)),
    eu_perguntou_quem: historico.some((m) => m.de === 'eu' && /\b(quem (e|eh|fala|ta falando|esta falando)|quem e voce|qual (e o )?seu nome|nao conheco|nao reconheco)\b/.test(normalizar(m.texto))),
  };

  const mem = {};
  for (const m of historico.slice(-6)) {
    if (m.de !== 'outro') continue;
    const s = detectarSinais(normalizar(m.texto));
    for (const id of MEMORIA) if (s.has(id)) mem[id] = true;
  }

  const valorDe = (nome) => {
    if (nome === 'qualquer_numero_novo') return sinais.has('numero_novo') || !!mem.numero_novo;
    if (nome === 'qualquer_parente') return sinais.has('parente') || !!mem.parente;
    if (nome === 'qualquer_romance') return sinais.has('romance') || !!mem.romance;
    if (nome in ctx) return !!ctx[nome];
    return sinais.has(nome);
  };

  const estruturados = new Map();
  for (const s of IDS_SINAIS) estruturados.set('s:' + s, sinais.has(s) ? 1 : 0);
  for (const c of ATRIBUTOS_CONTEXTO) estruturados.set('c:' + c, ctx[c] ? 1 : 0);
  for (const m of MEMORIA) estruturados.set('m:' + m, mem[m] ? 1 : 0);
  for (const [a, b] of INTERACOES) estruturados.set(`x:${a}*${b}`, valorDe(a) && valorDe(b) ? 1 : 0);

  const uni = tokenizar(t);
  const tokens = [...uni];
  for (let i = 0; i + 1 < uni.length; i++) tokens.push(uni[i] + ' ' + uni[i + 1]);

  return { estruturados, tokens, sinais, textoNormalizado: t };
}

/** Vetor TF-IDF esparso (sublinear tf, L2) sobre um vocabulário fixo. Devolve Map<indice, valor>. */
export function vetorTfidf(tokens, vocab, idf) {
  const cont = new Map();
  for (const tk of tokens) {
    const j = vocab.get(tk);
    if (j !== undefined) cont.set(j, (cont.get(j) || 0) + 1);
  }
  let norma = 0;
  const v = new Map();
  for (const [j, c] of cont) {
    const x = (1 + Math.log(c)) * idf[j];
    v.set(j, x);
    norma += x * x;
  }
  norma = Math.sqrt(norma);
  if (norma > 0) for (const [j, x] of v) v.set(j, x / norma);
  return v;
}
