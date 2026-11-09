// Modo Grátis: análise 100% determinística, local.
import { pontuar } from './modelo.js';
import { paraPorcentagem, faixaDe } from './faixas.js';
import { escolherMotivos, escolherOrientacao } from './motivos.js';

// Regra de segurança (pesquisa, §3: "reduza, mas nunca zere"): estes pedidos nunca aparecem como
// "Parece seguro", nem vindos de contato salvo com histórico — a conta pode ter sido clonada.
export const PISO_ATENCAO = 40;
export const PISO_CUIDADO = 75;
// Gravíssimos (pesquisa: "fortíssimo"): dados de cartão/senha, código recebido, instalar app, entregar cartão.
const GRAVISSIMOS = ['pede_senha', 'pede_codigo', 'instalar_app', 'retirar_cartao'];
function piso(sinais) {
  if (GRAVISSIMOS.some((s) => sinais.has(s))) return PISO_CUIDADO;
  // Pedido de dinheiro de QUALQUER pessoa (mesmo contato salvo): sempre "confirme antes". Errar para o lado do cuidado.
  if (sinais.has('dados_alterados') || sinais.has('pede_dinheiro') || sinais.has('chave_pix') || sinais.has('chave_terceiro')) return PISO_ATENCAO;
  return 0;
}

/**
 * @returns {{porcentagem:number, faixa:'baixo'|'moderado'|'alto', motivos:string[], orientacao:string, detalhes:{contribuicoes:{nome:string,valor:number}[]}}}
 */
export function analisarGratis(entrada, modelo) {
  const r = pontuar(entrada, modelo);
  let porcentagem = paraPorcentagem(r.probabilidade);
  const minimo = piso(r.sinais);
  const subiu = porcentagem < minimo;
  if (subiu) porcentagem = minimo;
  const faixa = faixaDe(porcentagem);
  const ids = new Set(r.sinais);
  for (const c of r.contribuicoes) if (c.valor > 0.05 && c.nome.startsWith('x:')) {
    for (const parte of c.nome.slice(2).split('*')) ids.add(parte);
  }
  for (const [nome, v] of r.base.estruturados) if (v && nome.startsWith('m:')) ids.add(nome.slice(2));
  return {
    porcentagem,
    faixa,
    motivos: escolherMotivos(r.contribuicoes, faixa),
    orientacao: escolherOrientacao(ids, faixa),
    detalhes: { contribuicoes: r.contribuicoes.filter((c) => Math.abs(c.valor) > 0.01), piso: subiu ? minimo : 0, probabilidadeModelo: r.probabilidade },
  };
}
