export { normalizar, tokenizar, extrairLinks } from './normalizar.js';
export { detectarSinais, IDS_SINAIS, linkOficial, linkSuspeito } from './sinais.js';
export { extrairBase, vetorTfidf, NOMES_ESTRUTURADOS } from './features.js';
export { pontuar, logitBruto } from './modelo.js';
export { faixaDe, paraPorcentagem, ROTULO_FAIXA, LIMIAR_ALTO, LIMIAR_MODERADO } from './faixas.js';
export { analisarGratis } from './analisar.js';
export { FRASES, escolherMotivos, escolherOrientacao } from './motivos.js';
