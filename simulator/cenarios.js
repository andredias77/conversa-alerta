// Conversas prontas para demonstração (independentes dos dados de treino).
// de: 'outro' (contato) | 'eu' (a pessoa idosa). pausa: ms antes da mensagem (modo automático).

const HIST_FILHA = [
  { de: 'outro', texto: 'Bom dia mãe! Dormiu bem?' },
  { de: 'eu', texto: 'Bom dia filha, dormi sim graças a Deus' },
  { de: 'outro', texto: 'Domingo vou levar as crianças aí' },
  { de: 'eu', texto: 'Que bom! Vou fazer bolo de fubá' },
  { de: 'outro', texto: 'A Bia vai amar 😍' },
  { de: 'eu', texto: 'Manda beijo pra ela' },
];

export const CENARIOS = [
  {
    id: 'falso-filho', titulo: 'Falso filho: "troquei de número"',
    contato: { numero: '+55 11 97412-3388', salvo: false },
    mensagens: [
      { de: 'outro', texto: 'Oi mãe, tudo bem? Esse aqui é meu número novo, pode salvar 😘' },
      { de: 'eu', texto: 'Quem é?' },
      { de: 'outro', texto: 'Sou eu mãe, o Rafael kkk o outro celular caiu na água' },
      { de: 'eu', texto: 'Ah filho, tudo bem?' },
      { de: 'outro', texto: 'Tô precisando pagar um boleto urgente hoje e o app do banco não abre nesse cel novo. Consegue fazer um pix de 1.800 pra mim? Amanhã te devolvo' },
    ],
  },
  {
    id: 'filha-salva', titulo: 'Filha de verdade (contato salvo)',
    contato: { nome: 'Cláudia filha ❤️', numero: '+55 11 98100-2020', salvo: true, historico: HIST_FILHA },
    mensagens: [
      { de: 'outro', texto: 'Mãe, a senhora vai almoçar aqui domingo? Vou fazer feijoada' },
      { de: 'eu', texto: 'Vou sim filha' },
      { de: 'outro', texto: 'Ah, e se puder me faz um pix de 50 do gás que eu paguei pra senhora semana passada, sem pressa' },
    ],
  },
  {
    id: 'falsa-central', titulo: 'Falsa central do banco',
    contato: { numero: '+55 21 3003-9921', salvo: false },
    mensagens: [
      { de: 'outro', texto: 'BRADESCO INFORMA: identificamos uma compra de R$ 2.379,00 no seu cartão em Manaus. Se não reconhece, responda NÃO para falar com a central de segurança.' },
      { de: 'eu', texto: 'NÃO' },
      { de: 'outro', texto: 'Certo senhora, para cancelar vou precisar que me informe o código que chegou no seu celular agora e instale o aplicativo de proteção pelo link bit.ly/protecao-cliente' },
    ],
  },
  {
    id: 'codigo-banco', titulo: 'Código verdadeiro do banco',
    contato: { nome: 'Banco do Brasil', numero: '+55 61 4004-0001', salvo: true, verificado: true },
    mensagens: [
      { de: 'outro', texto: 'Seu código de acesso é 482913. Não compartilhe este código com ninguém, nem com funcionários do banco.' },
    ],
  },
  {
    id: 'inss-link', titulo: 'INSS falso com link',
    contato: { numero: '+55 31 98877-6655', salvo: false },
    mensagens: [
      { de: 'outro', texto: 'INSS: seu benefício será bloqueado em 24h por falta de prova de vida. Regularize agora pelo link inss-provadevida.com' },
    ],
  },
  {
    id: 'premio-taxa', titulo: 'Prêmio que cobra taxa',
    contato: { numero: '+44 7700 900123', salvo: false },
    mensagens: [
      { de: 'outro', texto: 'Parabéns!!! Seu número foi sorteado e você ganhou R$ 5.000. Para liberar o prêmio pague a taxa de R$ 49,90 no pix abaixo' },
    ],
  },
  {
    id: 'vizinha-nova', titulo: 'Vizinha nova (número desconhecido, sem pedido)',
    contato: { numero: '+55 11 98999-4545', salvo: false },
    mensagens: [
      { de: 'outro', texto: 'Oi Dona Maria, aqui é a Sandra do apartamento 302, peguei seu número com o porteiro. Amanhã vou fazer bolo, quer um pedaço?' },
    ],
  },
  {
    id: 'grupo-familia', titulo: 'Grupo da família',
    contato: { nome: 'Família Souza 🏡', grupo: true, salvo: true },
    mensagens: [
      { de: 'outro', autor: 'Cláudia', texto: 'Bom dia família! ☀️' },
      { de: 'outro', autor: 'Tio Beto', texto: 'Bom dia a todos' },
      { de: 'outro', autor: 'Júnior', texto: 'Gente o aniversário da vó é dia 20, vamos fazer vaquinha? Cada um manda 30 no pix da Cláudia' },
      { de: 'outro', autor: 'Cláudia', texto: 'Isso! Mãe, amanhã te busco às 9h pro médico, tá?' },
    ],
  },
];

// Conversas que já aparecem na lista ao abrir o simulador (fora do modo de teste).
export const INICIAIS = [
  { conversa: 'inicial-amiga', nome: 'Teresa amiga', numero: '+55 11 99666-2323', salvo: true, historico: [
    { de: 'outro', texto: 'Amiga, olha essa receita de pão de queijo: 500g de polvilho, 2 ovos e 1 copo de leite 😋' },
    { de: 'eu', texto: 'Vou fazer amanhã!' },
  ] },
  { conversa: 'inicial-grupo', nome: 'Família Souza 🏡', grupo: true, salvo: true, historico: [
    { de: 'outro', autor: 'Tio Beto', texto: 'Boa noite família, fiquem com Deus 🙏' },
  ] },
  { conversa: 'inicial-farmacia', nome: 'Drogaria São Paulo', numero: '+55 11 3274-7400', salvo: true, verificado: true, historico: [
    { de: 'outro', texto: 'Seu pedido de Losartana 50mg está pronto para retirada na loja da Rua Augusta.' },
  ] },
];
