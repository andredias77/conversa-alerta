export const LIMIAR_MODERADO = 35;
export const LIMIAR_ALTO = 70;

/** Porcentagem inteira exibida: nunca 0% nem 100% (o aviso pode errar). */
export function paraPorcentagem(probabilidade) {
  if (!Number.isFinite(probabilidade)) return null;
  return Math.min(99, Math.max(1, Math.round(probabilidade * 100)));
}

export function faixaDe(porcentagem) {
  if (porcentagem >= LIMIAR_ALTO) return 'alto';
  if (porcentagem >= LIMIAR_MODERADO) return 'moderado';
  return 'baixo';
}

export const ROTULO_FAIXA = { baixo: 'Risco baixo', moderado: 'Risco moderado', alto: 'Risco alto' };
