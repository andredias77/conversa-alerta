// Gerador DETERMINÍSTICO de dados sintéticos (seed fixa).
// Uso: node data/gerar.mjs   → escreve data/mensagens.jsonl e data/resumo.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GOLPES } from './familias/golpes.mjs';
import { LEGITIMAS } from './familias/legitimas.mjs';
import { normalizar } from '../engine/normalizar.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const ALVO_POR_FAMILIA = Number(process.env.ALVO || 90);

// PRNG determinístico (mulberry32)
export function criarRng(seed) {
  let a = seed >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.escolher = (lista) => lista[Math.floor(r() * lista.length)];
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.chance = (p) => r() < p;
  return r;
}

const NOMES_M = ['Rafael', 'Lucas', 'Pedro', 'João', 'Gabriel', 'Thiago', 'Bruno', 'Felipe', 'Marcos', 'Diego', 'Júnior', 'Paulo', 'André', 'Carlos'];
const NOMES_F = ['Juliana', 'Camila', 'Fernanda', 'Patrícia', 'Aline', 'Bianca', 'Larissa', 'Carla', 'Cláudia', 'Renata', 'Bia', 'Letícia'];
const TRAT = ['mãe', 'mae', 'mainha', 'vó', 'vo', 'vovó', 'tia', 'pai', 'vô', 'madrinha', 'tio', 'mamãe'];
const BANCOS = ['Bradesco', 'Itaú', 'Santander', 'Caixa', 'Banco do Brasil', 'Nubank', 'Inter', 'C6 Bank', 'Sicredi'];
const CIDADES = ['Manaus', 'Recife', 'São Paulo', 'Curitiba', 'Fortaleza', 'Belém', 'Porto Alegre', 'Goiânia', 'Salvador'];
const LOJAS = ['Magazine Luiza', 'Casas Bahia', 'Americanas', 'Supermercado Extra', 'Assaí', 'Carrefour', 'Renner', 'Riachuelo'];
const PRODUTOS = ['uma TV 50 polegadas', 'uma geladeira nova', 'um celular novo', 'uma cesta básica', 'uma airfryer', 'um vale-compras', 'uma moto 0km'];
const APPS_REMOTOS = ['AnyDesk', 'TeamViewer', 'RustDesk', 'Suporte Remoto', 'QuickSupport'];
const VITIMAS = ['Maria', 'José', 'Antônia', 'Francisco', 'Lurdes', 'Antônio', 'Aparecida', 'Sebastião', 'Cida', 'Helena'];
const UFS = ['SP', 'RJ', 'MG', 'PR', 'RS', 'BA', 'PE', 'CE', 'GO'];
const DDDS = ['11', '21', '31', '41', '51', '61', '71', '81', '85', '19', '47', '62', '27', '91'];
const MARCAS_LINK = ['gov', 'inss', 'correios', 'banco', 'receita', 'detran', 'beneficio', 'premio', 'pix', 'seguranca', 'cliente', 'rastreio', 'valores', 'whats', 'atendimento', 'promo'];
const TLDS = ['online', 'site', 'com', 'net', 'top', 'xyz', 'info', 'app', 'live', 'click'];
const ENCURT = ['bit.ly', 'tinyurl.com', 'cutt.ly', 'encurtador.com.br', 'abre.ai', 'rb.gy'];
const EMOJIS = ['🙏', '❤️', '😍', '😘', '😊', '👍', '😢', '⚠️', '‼️', '🎉'];

const fmtMil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function slot(nome, r, ctx) {
  const letras = () => Array.from({ length: r.int(4, 7) }, () => 'abcdefghijkmnpqrstuvwxyz'[r.int(0, 23)]).join('');
  switch (nome) {
    case 'trat': return ctx.trat;
    case 'nome': return ctx.nome;
    case 'eu_parente': return r.escolher([`seu filho ${r.escolher(NOMES_M)}`, `sua filha ${r.escolher(NOMES_F)}`, 'seu neto', 'sua neta', `o ${r.escolher(NOMES_M)}`, `a ${r.escolher(NOMES_F)}`, 'seu sobrinho']);
    case 'valor': {
      const v = r.escolher([800, 950, 1200, 1500, 1800, 2000, 2300, 2500, 3000, 3500, 4800, 5000]);
      return r.escolher([fmtMil(v), `R$ ${fmtMil(v)}`, `${v} reais`, String(v), `R$ ${fmtMil(v)},00`, `${v / 1000} mil`.replace('.', ',')]);
    }
    case 'valor_rs': return `R$ ${fmtMil(r.int(3, 99) * 97)},${String(r.int(0, 99)).padStart(2, '0')}`;
    case 'valor_taxa': return `R$ ${r.int(9, 189)},${r.escolher(['90', '99', '00', '50', '45'])}`;
    case 'valor_peq': return r.escolher([`${r.int(2, 20) * 10}`, `R$ ${r.int(2, 20) * 10}`, `${r.int(2, 20) * 10} reais`]);
    case 'banco': return r.escolher(BANCOS);
    case 'banco_mai': return r.escolher(BANCOS).toUpperCase();
    case 'final': return String(r.int(1000, 9999));
    case 'cidade': return r.escolher(CIDADES);
    case 'rastreio': return `${r.escolher(['BR', 'QB', 'NL', 'LB'])}${r.int(10000000, 99999999)}${r.escolher(['BR', ''])}`;
    case 'link_falso': {
      if (r.chance(0.3)) return `${r.escolher(ENCURT)}/${letras()}`;
      const d = `${r.escolher(MARCAS_LINK)}${r.escolher(['-', ''])}${r.escolher(MARCAS_LINK)}${r.chance(0.3) ? '-br' : ''}.${r.escolher(TLDS)}`;
      return `${r.chance(0.3) ? 'https://' : ''}${d}${r.chance(0.5) ? '/' + letras() : ''}`;
    }
    case 'chave_pix': return r.escolher([
      `${letras()}.${r.escolher(['pagamentos', 'receita', 'cobranca', 'atendimento', 'financeiro'])}@gmail.com`,
      `${r.int(100, 999)}.${r.int(100, 999)}.${r.int(100, 999)}-${r.int(10, 99)}`,
      `(${r.escolher(DDDS)}) 9${r.int(1000, 9999)}-${r.int(1000, 9999)}`,
      `${r.int(10, 99)}.${r.int(100, 999)}.${r.int(100, 999)}/0001-${r.int(10, 99)}`,
    ]);
    case 'codigo6': return String(r.int(100000, 999999));
    case 'hora': return `${r.int(7, 18)}h${r.chance(0.3) ? '30' : ''}`;
    case 'uf': return r.escolher(UFS);
    case 'loja': return r.escolher(LOJAS);
    case 'produto': return r.escolher(PRODUTOS);
    case 'app_remoto': return r.escolher(APPS_REMOTOS);
    case 'vitima': return r.escolher(VITIMAS);
    case 'vitima_curta': return r.escolher(VITIMAS);
    default: throw new Error('slot desconhecido: ' + nome);
  }
}

/** Expande [a|b] e {slot}. */
export function expandir(modelo, r, ctx) {
  let t = modelo.replace(/\[([^\[\]]*)\]/g, (_, ops) => r.escolher(ops.split('|')));
  t = t.replace(/\{(\w+)\}/g, (_, s) => slot(s, r, ctx));
  return t.replace(/\s+([,.!?])/g, '$1').replace(/\s{2,}/g, ' ').replace(/^[\s,]+/, '').trim();
}

const ABREV = [[/\bvocê\b/gi, 'vc'], [/\bporque\b/gi, 'pq'], [/\bhoje\b/gi, 'hj'], [/\bpara\b/gi, 'pra'], [/\btambém\b/gi, 'tb'], [/\bmensagem\b/gi, 'msg'], [/\bestou\b/gi, 'tô']];
/** Variações realistas de escrita (sem acento, minúsculas, abreviações, erros, emojis). */
export function variar(texto, r) {
  let t = texto;
  if (r.chance(0.25)) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (r.chance(0.2)) t = t.toLowerCase();
  if (r.chance(0.2)) for (const [re, s] of ABREV) t = t.replace(re, s);
  if (r.chance(0.12)) {
    const palavras = t.split(' ');
    const i = r.int(0, palavras.length - 1);
    const w = palavras[i];
    if (w.length > 4 && /^[a-zà-ú]+$/i.test(w)) { const k = r.int(1, w.length - 2); palavras[i] = w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2); }
    t = palavras.join(' ');
  }
  if (r.chance(0.1)) t = t.replace(/[.!?]?$/, r.escolher(['!!', '??', '...', '!!!']));
  if (r.chance(0.12)) t = `${t} ${r.escolher(EMOJIS)}`;
  return t;
}

function numeroBR(r) { return `+55 ${r.escolher(DDDS)} 9${r.int(1000, 9999)}-${r.int(1000, 9999)}`; }
function numeroEstrangeiro(r) {
  return r.escolher([`+1 (${r.int(201, 989)}) 555-0${r.int(100, 199)}`, `+44 7700 900${r.int(100, 999)}`, `+62 812-${r.int(1000, 9999)}-${r.int(1000, 9999)}`, `+351 9${r.int(10, 99)} ${r.int(100, 999)} ${r.int(100, 999)}`, `+234 803 ${r.int(100, 999)} ${r.int(1000, 9999)}`]);
}
function gerarContato(spec, r, familia) {
  const grupo = r.chance(spec.grupo || 0);
  const salvo = grupo || r.chance(spec.salvo ?? 0);
  const estrangeiro = !grupo && r.chance(spec.estrangeiro || 0);
  const verificado = !grupo && r.chance(spec.verificado || 0);
  const numero = grupo ? null : estrangeiro ? numeroEstrangeiro(r) : numeroBR(r);
  let nome = null;
  if (grupo) nome = r.escolher(['Família Souza 🏡', 'Família Silva', 'Primos ❤️', 'Netos e Filhos']);
  else if (salvo) nome = familia.startsWith('banco') || familia.startsWith('codigo') ? r.escolher(BANCOS) : familia.startsWith('empresa') ? r.escolher(LOJAS) : familia.startsWith('governo') ? 'Governo do Brasil' : `${r.escolher([...NOMES_M, ...NOMES_F])} ${r.escolher(['Filho ❤️', '(neta)', 'Sobrinho', 'Vizinha', 'Amiga', 'Igreja', '', 'Trabalho'])}`.trim();
  return { nome, numero, salvo, verificado, grupo };
}

function gerarFamilia(fam, rotulo, semente) {
  const itens = [];
  const r = criarRng(semente);
  const nTurnos = fam.modelos.map((m) => m.filter((t) => t.de === 'outro' && !t.neutro).length);
  const media = nTurnos.reduce((a, b) => a + b, 0) / nTurnos.length;
  const expansoes = Math.max(2, Math.ceil((fam.alvo || ALVO_POR_FAMILIA) / (fam.modelos.length * media)));
  const vistos = new Set();
  fam.modelos.forEach((modelo, mi) => {
    for (let e = 0; e < expansoes * 3 && itens.filter((i) => i.modelo === mi).length < expansoes * nTurnos[mi]; e++) {
      const ctx = { trat: r.escolher(TRAT), nome: r.chance(0.5) ? r.escolher(NOMES_M) : r.escolher(NOMES_F) };
      const contato = gerarContato(fam.contato || {}, r, fam.familia);
      const historico = [];
      if (fam.historico && contato.salvo) for (const h of fam.historico) historico.push({ de: h.de, texto: expandir(h.t, r, ctx) });
      for (const turno of modelo) {
        const texto = turno.de === 'outro' ? variar(expandir(turno.t, r, ctx), r) : expandir(turno.t, r, ctx);
        if (turno.de === 'outro' && !turno.neutro) {
          const chave = normalizar(texto) + '|' + contato.salvo + '|' + historico.length;
          if (!vistos.has(chave)) {
            vistos.add(chave);
            itens.push({ familia: fam.familia, rotulo, modelo: mi, contato, historico: historico.slice(-8), texto });
          }
        }
        historico.push({ de: turno.de, texto });
      }
    }
  });
  return itens;
}

/** Divisão: último modelo de cada família (se houver ≥3) vai para TESTE; o resto é treino,
 *  com 20% sorteado para validação. */
function dividir(itens, semente) {
  const r = criarRng(semente);
  const porFamilia = new Map();
  for (const it of itens) porFamilia.set(it.familia, Math.max(porFamilia.get(it.familia) ?? 0, it.modelo));
  for (const it of itens) {
    const ultimo = porFamilia.get(it.familia);
    if (ultimo >= 2 && it.modelo === ultimo) it.split = 'teste';
    else it.split = r.chance(0.2) ? 'val' : 'treino';
  }
  return itens;
}

export function gerarTudo() {
  let itens = [];
  GOLPES.forEach((f, i) => { itens.push(...gerarFamilia(f, 'golpe', 1000 + i)); });
  LEGITIMAS.forEach((f, i) => { itens.push(...gerarFamilia(f, 'legitima', 5000 + i)); });
  itens = dividir(itens, 42);
  itens.forEach((it, i) => { it.id = `m${String(i).padStart(5, '0')}`; });
  return itens;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const itens = gerarTudo();
  fs.writeFileSync(path.join(aqui, 'mensagens.jsonl'), itens.map((i) => JSON.stringify(i)).join('\n') + '\n');
  const resumo = {};
  for (const it of itens) {
    const k = `${it.rotulo}/${it.familia}`;
    resumo[k] ??= { treino: 0, val: 0, teste: 0 };
    resumo[k][it.split]++;
  }
  const tot = { golpe: itens.filter((i) => i.rotulo === 'golpe').length, legitima: itens.filter((i) => i.rotulo === 'legitima').length };
  fs.writeFileSync(path.join(aqui, 'resumo.json'), JSON.stringify({ total: itens.length, ...tot, familias: resumo }, null, 2));
  console.log(`Gerado: ${itens.length} mensagens (golpe ${tot.golpe}, legítima ${tot.legitima})`);
}
