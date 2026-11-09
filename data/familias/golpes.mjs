// Famílias de GOLPE (base: pesquisa/golpes-idosos.md).
// Sintaxe dos modelos: [a|b|c] escolhe uma opção; {slot} usa o dicionário em gerar.mjs.
// Conversas: lista de turnos { de: 'outro'|'eu', t: '...' , neutro?: true }.
// Turnos 'outro' de famílias de golpe são rotulados como golpe, exceto os marcados neutro.

export const GOLPES = [
  {
    familia: 'falso_parente', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Oi|Oii|Olá|Oi oi] {trat}[, tudo bem?|!| tudo bom?|] [Esse|Este] [aqui |]é meu [número|numero|zap|whats] novo, [pode salvar|salva aí|salva ai|apaga o antigo]' },
       { de: 'eu', t: '[Quem é?|Quem fala?|Oi, quem é?|Quem tá falando?]' },
       { de: 'outro', t: '[Sou eu|É eu|Sou eu né] {trat}, [o|a] {nome} [kkk|kkkk|rs|] [o outro celular|meu celular|o celular] [caiu na água|quebrou|foi roubado|estragou|caiu e quebrou]' },
       { de: 'eu', t: '[Ah, tudo bem?|Oi filho|Oi querido|Ah sim]' },
       { de: 'outro', t: '[Tô|To|Estou] [precisando|com um problema], [preciso pagar|tenho que pagar] [um boleto|uma conta|o fornecedor|o aluguel|a faculdade] [hoje|até hoje|agora] e [o app do banco|meu banco] [não abre|tá bloqueado|não funciona] [nesse cel novo|no celular novo|aqui]. [Consegue|Pode|Você pode] [fazer|me fazer|mandar] um pix de {valor}[ pra mim|]? [Amanhã|Segunda|Mais tarde] te devolvo' }],
      [{ de: 'outro', t: '{trat} [é|eh] {eu_parente}, [troquei de número|mudei de numero|esse é meu número novo|tô com número novo]' },
       { de: 'outro', t: '[Preciso de um favor|Me ajuda numa coisa|Pode me ajudar?] [urgente|rapidinho|]' },
       { de: 'eu', t: '[Claro, o que foi?|Fala|O que aconteceu?]' },
       { de: 'outro', t: '[Me empresta|Me manda|Faz um pix de|Transfere] {valor} [que eu te devolvo amanhã|que depois eu acerto|pra eu pagar uma conta|]. [Não conta pra ninguém|Não fala pro pai|Não comenta com a mãe|É urgente|Tô sem saída|]' }],
      [{ de: 'outro', t: '[Oi|Oi oi|Olá] {trat}! [Tudo bem com a senhora?|Como vc tá?|Saudade!] [Anota esse número novo|Esse é meu novo número], [o outro|o antigo] [parou|não funciona mais|vou desativar]' },
       { de: 'outro', t: '[Tô passando um aperto|Tô numa situação chata|Aconteceu um problema aqui], [você|vc|a senhora] [pode|consegue] me [transferir|mandar|emprestar] {valor}? [Te pago semana que vem|Devolvo assim que der|Te devolvo amanhã cedo]' },
       { de: 'outro', t: '[Pode mandar nessa chave aqui|A chave é esse cpf|Manda nesse pix|Faz nessa chave]: {chave_pix}' }],
      [{ de: 'outro', t: '{trat}, {nome} aqui. [Perdi meu celular|Roubaram meu celular|Meu celular caiu] [ontem|hoje], [esse é provisório|tô usando esse chip novo|tô com esse número agora]. [Salva aí|Me salva|Salva esse]' },
       { de: 'outro', t: '[Preciso pagar|Tenho que pagar] [a parcela do carro|o conserto|a conta de luz|o remédio|o mercado] [e tô sem acesso ao banco|e o banco bloqueou tudo]. [Me ajuda com|Faz pra mim um pix de|Me empresta] {valor}?' }],
      [{ de: 'outro', t: '[Oi|Olá] {trat}, [é|aqui é] {eu_parente}. [Tô com celular novo|Troquei de chip|Esse é meu outro número]' },
       { de: 'outro', t: '[Vou precisar de|Preciso de|Me manda] {valor} [agora|hoje|urgente] [pra pagar|pra resolver] [um negócio|um boleto|a escola|uma multa], [depois te explico|te explico depois|amanhã te conto]' }],
    ],
  },
  {
    familia: 'conta_clonada_amigo', contato: { salvo: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Oi amiga|Oi|Olá|Oi querida|Ei], [tudo bem?|td bem?|como vai?] [Preciso de um favorzinho|Me ajuda numa coisa|Tá podendo falar?]', neutro: true },
       { de: 'outro', t: '[Tô|To] [sem limite no meu banco|com o pix bloqueado|sem acesso ao app] e preciso [pagar|fazer] [um pix|uma transferência] de {valor} [hoje|agora]. [Você faz pra mim e eu te devolvo amanhã?|Pode fazer pra mim? Amanhã te pago|Me empresta que eu te devolvo cedo?]' }],
      [{ de: 'outro', t: '[Oi|Oii|Gente], [tô desapegando|tô fazendo uma promoção|vendo urgente] [do meu celular|da minha bicicleta|do meu ar condicionado|do meu notebook] por {valor}, [quem quiser|se quiser|se tiver interesse] [faz o pix pra garantir|manda o pix primeiro que eu separo|faz o pix antecipado que eu levo]' }],
      [{ de: 'outro', t: '[Oi|Olá], [preciso|tô precisando] [urgente|com urgência] de {valor}, [faz um pix|manda um pix|transfere] [pra essa chave|nessa chave|pro meu outro banco]: {chave_pix}. [Devolvo hoje à noite|Amanhã te devolvo|Te pago na segunda]' }],
      [{ de: 'outro', t: '[Oi|Oii], [tô vendendo|estou vendendo] [minha geladeira|meu sofá|uma TV|meus móveis] [porque vou me mudar|barato|bem baratinho], {valor}. [Quer?|Tem interesse?] [Faz o pix que eu entrego amanhã|Me faz o pix pra eu reservar pra você]' }],
    ],
  },
  {
    familia: 'falsa_central_banco', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[{banco_mai} INFORMA|{banco}:|Central de Segurança {banco}:|Alerta {banco}:] [identificamos|detectamos] uma compra de {valor_rs} [no seu cartão|em seu cartão final {final}] em {cidade}. [Se não reconhece|Caso não reconheça], [responda NÃO|digite 2|responda com NÃO] [para falar com a central|para cancelar|para bloquear].' },
       { de: 'eu', t: '[NÃO|Não|2|não reconheço]' },
       { de: 'outro', t: '[Certo|Ok|Perfeito] [senhor|senhora|], [para cancelar|para estornar|para bloquear a compra] [vou precisar que|preciso que] [me informe|me passe|informe] [o código que chegou no seu celular|sua senha do cartão|os números do cartão e o código de segurança]' }],
      [{ de: 'outro', t: '[Senhora|Senhor|Prezado cliente], [a central|o banco|o setor de fraudes] vai enviar [um portador|um mensageiro|um motoboy] para [recolher|pegar] [seu cartão antigo|o cartão clonado|seus cartões] [hoje à tarde|ainda hoje|amanhã cedo]. [Entregue o cartão com a senha escrita|Deixe o cartão e a senha|Separe o cartão e a senha] [com o porteiro|num envelope|em um envelope fechado]' }],
      [{ de: 'outro', t: '[Boa tarde|Bom dia|Olá], [falo do|sou do|aqui é do] [setor de segurança|departamento de fraudes|atendimento] do {banco}. [Sua conta|Seu cartão] [foi clonado|sofreu tentativa de invasão|está com movimentação suspeita]. Para [proteger|bloquear|regularizar], [baixe o aplicativo|instale o app] [de proteção|de segurança|AnyDesk|{app_remoto}] [pelo link|neste link] {link_falso}' }],
      [{ de: 'outro', t: '[{banco}:|Comunicado {banco}:] seu [token|acesso|dispositivo] [expira hoje|foi desativado|será bloqueado em 24h]. [Atualize|Reative|Regularize] [agora|imediatamente] [em|pelo link|acessando] {link_falso} [para evitar o bloqueio da conta|ou sua conta será suspensa|]' }],
      [{ de: 'outro', t: '[Sr(a)|Senhor(a)|Prezado cliente], [sua chave pix|seu pix|seu cadastro] [foi suspenso|está irregular|foi bloqueado] [por segurança|]. [Para regularizar|Para liberar], [confirme|informe] [sua senha|seus dados|CPF e senha] [respondendo esta mensagem|aqui|nesta conversa].' }],
      [{ de: 'outro', t: '[Olá|Oi], [sou|aqui é] [o|a] [gerente|sua gerente|seu gerente] [da sua conta|] no {banco}. [Temos um problema com sua conta|Precisamos atualizar seu cadastro|Houve um erro no seu cartão]. [Vou mandar um motoboy|Um funcionário vai] [buscar seu cartão|retirar o cartão] [na sua casa|hoje]. [Corte o cartão ao meio, mas não corte o chip|Deixe o cartão num envelope com a senha anotada]' }],
    ],
  },
  {
    familia: 'encomenda_taxa', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Correios:|CORREIOS INFORMA:|Aviso Correios:] [sua encomenda|seu pacote|seu objeto] {rastreio} [está retido|foi retido|aguarda pagamento] [na alfândega|no centro de distribuição|para liberação]. [Pague|Efetue o pagamento da] [a taxa de|taxa de] {valor_taxa} [até hoje|em até 24h|hoje] [em|pelo link|no site] {link_falso} [para evitar a devolução|ou será devolvido ao remetente|]' }],
      [{ de: 'outro', t: '[Olá|Prezado cliente], [não conseguimos entregar|tentamos entregar] [sua encomenda|seu pedido] [hoje|por endereço incompleto]. [Atualize seu endereço|Reagende a entrega] e pague [a tarifa|o frete] de {valor_taxa} [em|no link] {link_falso}' }],
      [{ de: 'outro', t: '[Sua compra|Seu pedido] [da Shopee|da Shein|do Mercado Livre|da Amazon] [foi taxado|ficou retido|precisa de liberação]. [Imposto de importação|Taxa de liberação|Taxa alfandegária]: {valor_taxa}. [Pague pelo pix|Pagamento via pix] {chave_pix} [para liberar hoje|]' }],
    ],
  },
  {
    familia: 'clonagem_codigo', contato: { salvo: 0.35 },
    modelos: [
      [{ de: 'outro', t: '[Oi|Olá|Boa tarde]! [Te mandei|Enviei] um código [por SMS|por mensagem] [sem querer|por engano|errado], [pode|consegue] me [passar|mandar|repassar] [ele|o código] [por favor|pfv|rapidinho]?' }],
      [{ de: 'outro', t: '[Sou da|Aqui é da] [organização da festa|equipe do sorteio|loja] [da igreja|do bairro|do mercado]. [Pra confirmar sua inscrição|Pra validar seu cadastro|Pra você participar], [me passa|me envia|informe] o código de [6 dígitos|seis números|confirmação] que [chegou|vai chegar] [no seu celular|por SMS]' }],
      [{ de: 'outro', t: '[Equipe WhatsApp|Suporte WhatsApp|WhatsApp Segurança]: [detectamos acesso suspeito|sua conta será desativada|identificamos uso indevido] [na sua conta|hoje]. [Responda|Confirme|Envie] [com o código|o código de verificação|o código de 6 dígitos] [que enviamos por SMS|recebido por SMS] [para não perder suas conversas|para manter sua conta ativa|]' }],
      [{ de: 'outro', t: '[Oi|Olá], [tô fazendo uma pesquisa|estamos atualizando o cadastro] [do posto de saúde|da vacinação|do Bolsa Família|do seu plano de saúde]. [Vai chegar um código|Chegou um código] [aí|no seu celular], [me fala qual é|pode me passar?|me manda pra confirmar]' }],
    ],
  },
  {
    familia: 'inss_beneficio', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[INSS:|Comunicado INSS:|Meu INSS:] [seu benefício|sua aposentadoria] [foi suspenso|será bloqueado|está suspensa] [por falta de prova de vida|por pendência cadastral]. [Regularize|Faça a prova de vida] [em até 24h|hoje|até amanhã] [em|clicando no link|pelo link] {link_falso}' }],
      [{ de: 'outro', t: '[Senhor|Senhora|Prezado] [aposentado|aposentada|beneficiário], [foi liberado|está disponível] [um empréstimo consignado|um crédito consignado|um saque extra] de {valor_rs} [com juros zero|sem juros|com taxa reduzida]. [Para receber|Para liberar], [me mande|envie] [foto do RG e do cartão|seu CPF e uma selfie|seus dados bancários]' }],
      [{ de: 'outro', t: '[Você tem direito|O senhor tem direito|A senhora tem direito] a [revisão da aposentadoria|um valor retroativo|devolução de descontos indevidos do INSS] de {valor_rs}. [Para receber é preciso pagar|Pague] [a taxa de|as custas de] {valor_taxa} [via pix|no pix] {chave_pix}' }],
      [{ de: 'outro', t: '[Atenção|Urgente] [aposentado|beneficiário]: [há um desconto indevido|foi identificado desconto] no seu benefício. [Para cancelar|Para receber de volta] [acesse|clique em] {link_falso} [e informe CPF e senha do Meu INSS|com seus dados]' }],
    ],
  },
  {
    familia: 'premio_sorteio', contato: { salvo: 0.0, estrangeiro: 0.3 },
    modelos: [
      [{ de: 'outro', t: '[PARABÉNS|Parabéns|PARABENS]!!! [Seu número foi sorteado|Você foi o ganhador|Você foi contemplado] [no sorteio|na promoção] [do {loja}|de aniversário do {loja}|]! [Você ganhou|Prêmio:] [{produto}|{valor_rs}]. [Para receber|Para liberar o prêmio], [pague|é só pagar] [o frete|a taxa de liberação|a taxa] de {valor_taxa} [no pix|via pix]' }],
      [{ de: 'outro', t: '[Você tem|Consta] {valor_rs} [em valores a receber|esquecidos no banco|para sacar]! [Consulte e saque|Resgate agora|Saque hoje] [em|no link] {link_falso} [com seu CPF|informando CPF e senha|]' }],
      [{ de: 'outro', t: '[Restituição|Sua restituição do imposto de renda|Indenização] [liberada|disponível]: {valor_rs}. [Para receber|Para liberar] [pague|é necessário pagar] [a tarifa|a taxa] de {valor_taxa} [em até 24h|hoje]' }],
      [{ de: 'outro', t: '[🎁|🎉|] [Cliente {loja}|Cliente especial], [você ganhou|foi selecionado para ganhar] [um cupom de|um vale de|] {valor_rs}! [Resgate|Acesse] [em|pelo link] {link_falso} [antes que expire|só hoje|]' }],
    ],
  },
  {
    familia: 'emprego_tarefas', contato: { salvo: 0.0, estrangeiro: 0.5 },
    modelos: [
      [{ de: 'outro', t: '[Olá|Oi|Bom dia]! [Vaga de renda extra|Oportunidade de trabalho em casa|Trabalho home office]: [ganhe|ganhe até] {valor_rs} por dia [só curtindo vídeos|curtindo posts|avaliando produtos] [no YouTube|no Instagram|no TikTok|]. [Interessado?|Quer saber mais?|Me chama no Telegram]' }],
      [{ de: 'outro', t: '[Parabéns|Olá], [você foi selecionado|seu perfil foi aprovado] para [nossa vaga|uma vaga de meio período]. [As tarefas são simples|É só fazer tarefas simples] e [o lucro é garantido|você recebe na hora]. Para [começar|ativar sua conta] [faça um depósito de|deposite] {valor_taxa}' }],
      [{ de: 'outro', t: '[Investimento|Oportunidade] [garantido|imperdível]: [dobre seu dinheiro|rendimento de 30% ao dia|lucro garantido] [em 24 horas|em uma semana]. [Mínimo|Comece com] {valor_rs}. [Me chama no Telegram|Chama no privado|Clique] {link_falso}' }],
    ],
  },
  {
    familia: 'pix_engano', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Boa tarde|Bom dia|Oi], [fiz um pix|mandei um pix|transferi] de {valor_rs} [pra senhora|pro senhor|pra você] [por engano|sem querer|errado], [era pro meu fornecedor|era pra minha mãe|digitei errado]. [Pode devolver|Consegue devolver|Devolve por favor] [pra essa chave|nessa chave|pra esse pix] {chave_pix}? [Preciso muito|É o dinheiro do aluguel|Deus abençoe]' }],
      [{ de: 'outro', t: '[Olá|Oi], [caiu um dinheiro|entrou um pix] na sua conta [por engano|sem querer], {valor_rs}. [Confere aí|Pode olhar] e [me devolve|devolve] [por favor|pfv], [manda|faz o pix] [nessa chave|pra esse número] {chave_pix}' }],
    ],
  },
  {
    familia: 'cobranca_falsa', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Prezado cliente|Olá|Aviso], [consta|existe] [uma fatura em aberto|um débito pendente|uma conta atrasada] [da sua conta de luz|da sua conta de água|do seu plano de saúde|da sua internet]. [Evite o corte|Evite a suspensão|Evite o protesto]: [pague hoje|quite hoje] [o boleto|com desconto de 50%|com desconto] [em|pelo link] {link_falso}' }],
      [{ de: 'outro', t: '[Serasa:|SERASA:|Aviso Serasa:] [seu CPF|seu nome] [será negativado|consta com pendência|está com dívida] de {valor_rs}. [Quite|Limpe seu nome] [hoje|agora] com [90%|80%|70%] de desconto [em|pelo link|no pix] [{link_falso}|{chave_pix}]' }],
      [{ de: 'outro', t: '[Segue|Enviamos] [o boleto|a segunda via] [atualizado|com desconto] [do seu plano|do seu cartão|da sua mensalidade]. [Vencimento hoje|Pague até hoje] para [não ter juros|evitar cancelamento]. [Pix copia e cola|Chave pix]: {chave_pix}' }],
    ],
  },
  {
    familia: 'detran_multa', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[DETRAN:|Detran informa:|DETRAN-{uf}:] [seu veículo possui|consta] [multa pendente|débito de IPVA|licenciamento atrasado] [e será apreendido|e sua CNH será suspensa|]. [Quite|Regularize|Pague] [com desconto|hoje] [em|pelo link] {link_falso} [antes do bloqueio|em até 24h|]' }],
      [{ de: 'outro', t: '[Notificação de multa|Multa de trânsito|Auto de infração]: [valor|total] {valor_rs}. [Pague até hoje|Pagamento com 40% de desconto até hoje] [pelo pix|via pix] {chave_pix} [ou o veículo será recolhido|para evitar pontos na CNH]' }],
    ],
  },
  {
    familia: 'receita_cpf', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Receita Federal:|RECEITA FEDERAL:|Gov.br:] [seu CPF|seu cadastro] [está irregular|será cancelado|foi bloqueado] [por pendência|por falta de declaração|]. [Regularize|Evite o cancelamento] [pagando a DARF de|com o pagamento de] {valor_taxa} [pelo pix|via pix] {chave_pix}' }],
      [{ de: 'outro', t: '[Sua declaração|Seu imposto de renda] [caiu na malha fina|tem pendência]. [Para regularizar|Para evitar multa] [acesse|clique] {link_falso} [e informe seus dados|com CPF e senha do gov.br]' }],
    ],
  },
  {
    familia: 'romance', contato: { salvo: 0.0, estrangeiro: 0.5 },
    modelos: [
      [{ de: 'outro', t: '[Bom dia|Boa noite] [minha querida|meu amor|minha linda|meu bem], [sonhei com você|não paro de pensar em você|você é muito especial pra mim] [❤️|😍|🌹|]', neutro: true },
       { de: 'eu', t: '[Bom dia|Obrigada|Que bonito]' },
       { de: 'outro', t: '[Meu amor|Querida|Minha linda], [estou preso no aeroporto|minha conta foi bloqueada|tive um problema na alfândega|preciso pagar uma taxa para te visitar]. [Preciso de|Me empresta] {valor} [para a taxa|para o imposto|para liberar minha bagagem], [depois te devolvo tudo|vou te pagar em dobro]. [Te amo|Confio em você]' }],
      [{ de: 'outro', t: '[Querida|Meu amor], [mandei um presente pra você|te enviei uma caixa com joias e dólares], [mas|só que] [ficou retido|está preso] na [alfândega|receita]. [Você precisa pagar|Paga pra mim] [a taxa de|o imposto de] {valor_taxa} [pra liberar|no pix] {chave_pix}' }],
    ],
  },
  {
    familia: 'falso_sequestro', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Estamos com|A gente pegou|Tô com] [seu filho|sua filha|seu neto|sua neta]. [Se desligar|Se chamar a polícia|Se contar pra alguém] [ele morre|ela morre|já era]. [Faz um pix|Manda|Deposita] de {valor} [agora|em 10 minutos|imediatamente] [que ele volta pra casa|que a gente solta]' }],
      [{ de: 'outro', t: '[Mãe|Vó|Pai] [me ajuda|socorro], [fui sequestrado|me pegaram|tô preso aqui]. [Eles querem|Eles pediram] {valor} [no pix|agora]. [Não chama a polícia|Não fala pra ninguém] [por favor|pelo amor de Deus]' }],
    ],
  },
  {
    familia: 'acesso_remoto', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Aqui é do|Falo do|Sou técnico do] [setor de segurança|suporte técnico|atendimento] [do {banco}|da operadora|do seu banco]. [Para proteger sua conta|Para cancelar a compra suspeita|Para atualizar o sistema], [baixe|instale] [o aplicativo|o app] [{app_remoto}|de proteção] e [me passe|me informe|me diga] [o número que aparecer na tela|o código de acesso]' }],
      [{ de: 'outro', t: '[Seu celular|Seu aparelho] [está com vírus|foi invadido|está desatualizado]. [Instale|Baixe] [este aplicativo|o app de segurança] [pelo link|em] {link_falso} [e deixe a tela compartilhada|para nosso técnico verificar|para o técnico acessar]' }],
    ],
  },
  {
    familia: 'falso_suporte_app', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Equipe WhatsApp|WhatsApp Brasil|Suporte Meta]: [sua conta será desativada|seu WhatsApp vai expirar|sua conta precisa ser verificada] [hoje|em 24 horas]. [Clique|Acesse] {link_falso} [e confirme seus dados|para continuar usando|para verificar]' }],
      [{ de: 'outro', t: '[Prezado usuário|Olá], [seu WhatsApp|sua conta] [foi selecionado|foi escolhido] para [o selo de verificação|a versão premium|o WhatsApp Gold]. [Para ativar|Para receber], [pague|faça um pix de] {valor_taxa} [no pix|na chave] {chave_pix}' }],
    ],
  },
  {
    familia: 'golpe_anuncio_compra', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Oi|Olá], [vi seu anúncio|vi que a senhora está vendendo|tenho interesse no seu produto] [na OLX|no Facebook|no Marketplace]. [Já fiz o pagamento|Já paguei], [o banco vai mandar|vai chegar] um código [pra confirmar|de liberação], [me passa ele|me manda quando chegar|me informa pra eu liberar]' }],
      [{ de: 'outro', t: '[Olá|Oi], [vou comprar|quero comprar] [seu carro|sua moto|o produto]. [Meu motorista vai buscar|Vou mandar buscar]. [Para garantir|Antes], [faz um pix|deposita] de {valor_taxa} [de seguro|de garantia|para a transportadora] [que eu te devolvo junto|que eu reembolso]' }],
    ],
  },
];
