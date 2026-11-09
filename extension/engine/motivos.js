// Frases em português simples para explicar o escore (iguais nos dois modos).

export const FRASES = {
  // combinações: as explicações mais claras para a pessoa
  'x:nao_salvo*pede_dinheiro': 'Número que não está na sua agenda pedindo dinheiro',
  'x:qualquer_numero_novo*pede_dinheiro': 'Diz que trocou de número e logo pede dinheiro',
  'x:qualquer_numero_novo*pede_codigo': 'Diz que trocou de número e pede um código',
  'x:qualquer_parente*pede_dinheiro': 'Fala como se fosse da família e pede dinheiro',
  'x:nao_salvo*parente': 'Diz ser da família, mas o número não está na sua agenda',
  'x:nao_salvo*numero_novo': 'Diz que trocou de número',
  'x:nao_salvo*pede_codigo': 'Número desconhecido pedindo um código',
  'x:nao_salvo*pede_senha': 'Número desconhecido pedindo senha ou dados do cartão',
  'x:nao_salvo*dados_pessoais': 'Número desconhecido pedindo seus documentos ou dados',
  'x:nao_salvo*link_suspeito': 'Número desconhecido mandando link',
  'x:instituicao*pede_dinheiro': 'Diz ser banco, governo ou empresa e pede dinheiro',
  'x:instituicao*instalar_app': 'Diz ser banco ou empresa e pede para instalar aplicativo',
  'x:instituicao*pede_senha': 'Diz ser banco ou empresa e pede senha ou cartão',
  'x:instituicao*pede_codigo': 'Diz ser banco ou empresa e pede um código',
  'x:instituicao*link_suspeito': 'Diz ser banco, governo ou empresa, mas o link não é oficial',
  'x:premio*taxa': 'Promete prêmio, mas cobra taxa para liberar',
  'x:premio*pede_dinheiro': 'Promete prêmio e pede dinheiro',
  'x:premio*link_suspeito': 'Promete prêmio ou dinheiro e manda link',
  'x:inss*link_suspeito': 'Fala de INSS ou aposentadoria e manda link não oficial',
  'x:ameaca*link_suspeito': 'Ameaça bloqueio ou multa e manda link',
  'x:ameaca*pede_pagamento': 'Ameaça bloqueio ou multa e pede pagamento',
  'x:urgencia*pede_dinheiro': 'Pede dinheiro com pressa',
  'x:romance*pede_dinheiro': 'Fala de amor e pede dinheiro',
  'x:qualquer_romance*pede_dinheiro': 'Fala de amor e pede dinheiro',
  'x:estrangeiro*pede_dinheiro': 'Número de outro país pedindo dinheiro',
  'x:sigilo*pede_dinheiro': 'Pede dinheiro e pede segredo',
  // sinais isolados
  's:pede_dinheiro': 'Pede dinheiro, Pix ou transferência',
  's:numero_novo': 'Diz que trocou de número',
  's:parente': 'Se apresenta como alguém da família',
  's:pede_codigo': 'Pede um código que chegou por mensagem',
  's:pede_senha': 'Pede senha ou dados do cartão',
  's:urgencia': 'Pressiona para agir com urgência',
  's:ameaca': 'Ameaça bloqueio, multa ou cancelamento',
  's:link_suspeito': 'Tem link de site que não é oficial',
  's:link': 'Tem um link para clicar',
  's:clique': 'Pede para clicar ou acessar algo',
  's:instituicao': 'Diz falar em nome de banco, governo ou empresa',
  's:inss': 'Fala de INSS, aposentadoria ou benefício',
  's:premio': 'Promete prêmio, dinheiro fácil ou valor a receber',
  's:taxa': 'Pede pagamento de taxa para liberar algo',
  's:instalar_app': 'Pede para instalar aplicativo ou acessar seu celular',
  's:sigilo': 'Pede segredo ou para não avisar ninguém',
  's:emprego': 'Oferece trabalho fácil ou renda extra',
  's:romance': 'Usa palavras de carinho de alguém que você não conhece bem',
  's:sequestro': 'Fala de sequestro ou de alguém em perigo',
  's:pix_engano': 'Diz que mandou dinheiro por engano e pede de volta',
  's:cobranca': 'Fala de boleto, conta ou dívida',
  's:dados_pessoais': 'Pede documentos ou dados pessoais',
  's:pede_pagamento': 'Pede um pagamento',
  'c:nao_salvo': 'O número não está na sua agenda',
  'c:estrangeiro': 'Número de outro país',
  'c:primeiro_contato': 'Primeira conversa com este número',
  's:valor': 'Fala de um valor em dinheiro',
  's:valor_alto': 'Pede um valor alto',
  'x:premio*dados_pessoais': 'Promete prêmio e pede seus dados',
  'x:premio*pede_senha': 'Promete prêmio e pede dados do cartão',
  'x:salvo*pede_senha': 'Pede senha ou dados do cartão (mesmo de contato salvo, a conta pode ter sido clonada)',
  's:valor_muito_alto': 'Pede um valor muito alto',
  'x:pede_dinheiro*valor_alto': 'Pede dinheiro em valor alto',
  'x:salvo*valor_alto': 'Pede valor alto (mesmo de contato salvo, a conta pode ter sido clonada)',
  'x:salvo*valor_muito_alto': 'Pede valor muito alto (mesmo de contato salvo, a conta pode ter sido clonada)',
  's:retirar_cartao': 'Diz que alguém vai buscar seu cartão',
  's:chave_pix': 'Manda uma chave Pix para pagamento',
  's:venda_adiantada': 'Vende algo e pede Pix adiantado',
  's:evita_voz': 'Evita falar por telefone ou áudio',
  's:emocao': 'Fala de acidente, hospital ou desespero',
  's:chave_terceiro': 'Pede pagamento na conta de outra pessoa',
  's:dados_alterados': 'Diz que a conta ou o boleto mudou',
  's:ligue_numero': 'Pede para ligar para um número da mensagem',
  's:responda_central': 'Pede para responder para falar com uma central',
  's:investimento': 'Promete lucro fácil ou investimento garantido',
  's:corrente_premio': 'Pede para repassar a mensagem para ganhar algo',
  's:comprovante': 'Fala de comprovante de pagamento',
  's:liberar_mercadoria': 'Pede para liberar mercadoria antes do dinheiro cair',
  's:atualizacao_falsa': 'Oferece versão nova de aplicativo para baixar',
  's:servidor_visita': 'Diz que alguém vai até a sua casa',
  'x:nao_salvo*pede_pagamento': 'Número desconhecido pedindo pagamento',
  'x:instituicao*pede_pagamento': 'Diz ser banco, governo ou empresa e pede pagamento',
  'x:nao_salvo*romance': 'Número desconhecido usando palavras de carinho',
  'x:emocao*pede_dinheiro': 'Fala de emergência e pede dinheiro',
  'x:evita_voz*pede_dinheiro': 'Pede dinheiro e evita falar por telefone',
  'x:qualquer_parente*emocao': 'Diz ser da família e fala de emergência',
  'x:nao_salvo*emocao': 'Número desconhecido falando de emergência',
  'x:instituicao*dados_pessoais': 'Diz ser banco ou governo e pede documentos',
  'x:instituicao*retirar_cartao': 'Diz ser do banco e quer buscar seu cartão',
  'x:salvo*pede_codigo': 'Pede um código (mesmo vindo de contato salvo, pode ser conta clonada)',
  'x:salvo*chave_pix': 'Contato salvo mandando chave Pix diferente (pode ser conta clonada)',
  'x:salvo*venda_adiantada': 'Contato salvo vendendo algo com Pix adiantado (pode ser conta clonada)',
  'x:cobranca*chave_pix': 'Cobrança com chave Pix para pagar',
  'x:nao_salvo*chave_pix': 'Número desconhecido mandando chave Pix',
  'm:numero_novo': 'Antes, disse que trocou de número',
  'm:parente': 'Antes, se apresentou como alguém da família',
  'm:instituicao': 'Antes, disse ser de banco, governo ou empresa',
  'm:premio': 'Antes, prometeu prêmio ou dinheiro',
  'm:romance': 'Antes, usou palavras de carinho',
  'm:pede_dinheiro': 'Antes, já tinha pedido dinheiro',
};

// Frases que tranquilizam (contribuições negativas), para risco baixo.
export const FRASES_TRANQUILAS = {
  'x:salvo*historico_longo': 'Contato salvo, com quem você já conversa',
  'c:historico_longo': 'Vocês já conversam há algum tempo',
  'x:verificado*instituicao': 'Conta verificada da empresa',
  'c:verificado': 'Conta verificada',
  's:protecao': 'A mensagem avisa para não compartilhar códigos',
  's:link_oficial': 'O link é de um site oficial',
  'c:grupo': 'Mensagem em grupo',
  'x:salvo*pede_dinheiro': 'Pedido de dinheiro de um contato salvo',
  'c:sem_pedido': 'Não pede dinheiro, código nem dados',
  'x:nao_salvo*sem_pedido': 'Não pede dinheiro, código nem dados',
  's:pagar_na_entrega': 'Pagamento só na entrega',
  'x:nao_salvo*pagar_na_entrega': 'Pagamento só na entrega',
};

// Orientações por tipo de situação, em ordem de prioridade.
const ORIENTACOES = [
  [['sequestro'], 'Desligue e ligue para a pessoa no número que você conhece. Em caso de ameaça, ligue 190.'],
  [['numero_novo', 'qualquer_numero_novo'], 'Antes de qualquer Pix, ligue para o número antigo da pessoa e confirme por voz.'],
  [['pede_codigo'], 'Nunca passe códigos que chegam por SMS ou WhatsApp. Banco e WhatsApp não pedem isso.'],
  [['instalar_app'], 'Não instale nada. Desligue e ligue para o banco pelo número que está atrás do seu cartão.'],
  [['pede_senha'], 'Não passe senha nem dados do cartão. Ligue para o banco pelo número atrás do cartão.'],
  [['inss'], 'O INSS não cobra nem pede dados por mensagem. Confira no app Meu INSS ou ligue 135.'],
  [['premio', 'taxa'], 'Ninguém cobra taxa para liberar prêmio de verdade. Não pague.'],
  [['pix_engano'], 'Não devolva por conta própria. Confira no app do seu banco: a devolução deve ser feita pelo próprio banco.'],
  [['emprego'], 'Desconfie de trabalho que paga para curtir vídeos ou pede depósito para começar.'],
  [['romance'], 'Nunca mande dinheiro para quem você conheceu só pela internet.'],
  [['instituicao', 'cobranca', 'ameaca'], 'Não clique nem pague por aqui. Procure a empresa pelo telefone ou site oficial.'],
  [['link_suspeito', 'link'], 'Não clique no link. Se precisar, abra o site ou app oficial você mesmo.'],
  [['pede_dinheiro', 'chave_pix', 'chave_terceiro'], 'Antes de mandar dinheiro, ligue para a pessoa no número que você já conhece e confirme.'],
];

export const ORIENTACAO_BAIXO = 'Nenhum sinal forte de golpe. Mesmo assim, desconfie de pedidos de dinheiro ou de código.';
export const ORIENTACAO_PADRAO = 'Na dúvida, não responda. Peça ajuda a alguém de confiança.';

/** Escolhe a orientação a partir dos ids de situação presentes (sinais + combinações). */
export function escolherOrientacao(ids, faixa) {
  if (faixa === 'baixo') return ORIENTACAO_BAIXO;
  for (const [chaves, texto] of ORIENTACOES) if (chaves.some((k) => ids.has(k))) return texto;
  return ORIENTACAO_PADRAO;
}

/** Motivos (até 3 frases) a partir das contribuições ordenadas. */
export function escolherMotivos(contribuicoes, faixa, limite = 3) {
  const frases = [];
  const usar = (f) => { if (f && !frases.includes(f)) frases.push(f); };
  if (faixa === 'baixo') {
    const negativas = [...contribuicoes].filter((c) => c.valor < 0).sort((a, b) => a.valor - b.valor);
    for (const c of negativas) { usar(FRASES_TRANQUILAS[c.nome]); if (frases.length >= 2) break; }
    if (!frases.length) usar('Nenhum sinal forte de golpe encontrado');
    return frases;
  }
  // Combinações explicam melhor; quando uma combinação entra, as partes dela não se repetem.
  const cobertas = new Set();
  for (const c of contribuicoes) {
    if (c.valor <= 0.05) break;
    if (!FRASES[c.nome]) continue;
    const partes = c.nome.startsWith('x:') ? c.nome.slice(2).split('*') : [c.nome.slice(2)];
    if (!c.nome.startsWith('x:') && cobertas.has(partes[0])) continue;
    const CONTEXTO = ['nao_salvo', 'salvo', 'estrangeiro', 'qualquer_parente', 'qualquer_numero_novo', 'qualquer_romance'];
    if (c.nome.startsWith('x:') && partes.filter((p) => !CONTEXTO.includes(p)).every((p) => cobertas.has(p))) continue;
    const antes = frases.length;
    usar(FRASES[c.nome]);
    if (frases.length > antes) for (const p of partes) cobertas.add(p.replace('qualquer_', ''));
    if (frases.length >= limite) break;
  }
  if (!frases.length) usar('O jeito de escrever parece com mensagens de golpe');
  return frases;
}
