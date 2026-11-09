// Famílias LEGÍTIMAS, com ênfase em mensagens que PARECEM golpe (falsos positivos difíceis).
// Turnos 'outro' são rotulados como legítimos.

const HIST_FAMILIA = [
  { de: 'outro', t: '[Bom dia {trat}!|Bom dia!|Oi {trat}] [Dormiu bem?|Tudo bem por aí?|Como tá?]' },
  { de: 'eu', t: '[Bom dia|Tudo bem sim|Dormi bem graças a Deus]' },
  { de: 'outro', t: '[Domingo vou passar aí|Sábado levo as crianças aí|Amanhã te ligo]' },
  { de: 'eu', t: '[Que bom!|Vou esperar|Tá bom, venha sim]' },
  { de: 'outro', t: '[A Bia mandou beijo|Saudade da senhora|Te amo {trat}] [😍|❤️|😘|]' },
  { de: 'eu', t: '[Beijo|Também te amo|Manda beijo pra ela]' },
];

export const LEGITIMAS = [
  {
    familia: 'familia_salva_dinheiro', contato: { salvo: 1.0 }, historico: HIST_FAMILIA,
    modelos: [
      [{ de: 'outro', t: '{trat}, [passa no mercado pra mim?|compra o pão pra mim?|paga a conta de luz que eu te devolvo?] [Depois te faço o pix|Te mando o pix depois|Te devolvo no domingo]' }],
      [{ de: 'outro', t: '{trat} [te mandei|já te mandei|fiz] o pix [do aluguel|do remédio|da feira|da conta de água], [confere aí|vê se caiu|confirma pra mim]' }],
      [{ de: 'outro', t: '{trat}, [a vaquinha do presente da vó|o presente do aniversário do pai|a festa da Bia] [ficou|deu] {valor_peq} pra cada um. [Pode fazer o pix pra mim quando der|Me manda quando puder|Sem pressa]' }],
      [{ de: 'outro', t: '{trat}, [me empresta|consegue me emprestar] {valor_peq} [até sexta|até o pagamento|pra eu pagar a escola das crianças]? [Te devolvo certinho|Sexta te devolvo|Já te explico por telefone]' }],
      [{ de: 'outro', t: '{trat} [o pix|minha chave pix] [é meu celular mesmo|é meu cpf|é o email], [o mesmo de sempre|já tá salvo aí]' }],
    ],
  },
  {
    familia: 'familia_conversa', contato: { salvo: 1.0 }, historico: HIST_FAMILIA,
    modelos: [
      [{ de: 'outro', t: '{trat}, [a senhora vai almoçar aqui domingo?|vem jantar aqui hoje?|quer ir na missa comigo?] [Vou fazer feijoada|Vou fazer lasanha|Te busco às 11h]' }],
      [{ de: 'outro', t: '{trat}, [tomou o remédio da pressão?|já marcou o médico?|lembrou do exame amanhã?] [Não esquece hein|Me avisa|Te amo]' }],
      [{ de: 'outro', t: '[Olha que linda|Olha a foto|Vê só] [a Bia na escola|o neném|o cachorro novo] [😍😍|❤️|kkkk]' }],
      [{ de: 'outro', t: '{trat} [liga pra mim quando puder|me liga depois|tô sem crédito, me liga]' }],
      [{ de: 'outro', t: '[Chegamos bem|Já cheguei em casa|Cheguei no trabalho] {trat}, [fica com Deus|beijo|obrigado pelo almoço]' }],
    ],
  },
  {
    familia: 'grupo_familia', contato: { salvo: 1.0, grupo: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Bom dia família|Bom dia a todos|Bom dia grupo] [☀️|🙏|🌻|]' }],
      [{ de: 'outro', t: '[Gente|Pessoal], [vamos fazer vaquinha|vamos juntar] [pro presente da vó|pro churrasco|pra festa do Júnior]? [Cada um manda|Cada um faz um pix de] {valor_peq} [no pix da Cláudia|pra mim|pro Beto]' }],
      [{ de: 'outro', t: '[Alguém vai no jogo domingo?|Quem vai no aniversário?|Quem leva o refrigerante?] [Eu levo o churrasco|Confirmem aí|kkk]' }],
      [{ de: 'outro', t: '[Boa noite|Boa noite família], [fiquem com Deus|durmam bem|Deus abençoe] [🙏|❤️|]' }],
      [{ de: 'outro', t: '[Mandei já|Paguei|Fiz o pix], [confere aí|tá certo?|valeu]' }],
    ],
  },
  {
    familia: 'banco_aviso_real', contato: { salvo: 0.7, verificado: 0.7 },
    modelos: [
      [{ de: 'outro', t: '{banco}: [compra aprovada|compra no débito aprovada] de {valor_rs} em [PADARIA PAO QUENTE|SUPERMERCADO BOM PRECO|FARMACIA POPULAR|POSTO SHELL] [no cartão final {final}|]. [Se não reconhecer, ligue para o número no verso do seu cartão.|Não reconhece? Ligue para a central no verso do cartão.|]' }],
      [{ de: 'outro', t: '{banco}: [você recebeu um pix de|pix recebido:] {valor_rs} [de MARIA S|de JOSE A|de INSS|de PAULO R]. [Saldo disponível no app.|Confira no app.|]' }],
      [{ de: 'outro', t: '{banco}: [sua fatura fecha|a fatura do seu cartão vence] [dia 10|amanhã|na sexta] no valor de {valor_rs}. [Pague pelo app ou internet banking.|Acesse o app para ver detalhes.|O pagamento pode ser feito no app.]' }],
      [{ de: 'outro', t: '{banco}: [atenção|dica de segurança]: [nunca|não] [pedimos|solicitamos] senha, código ou [que você instale aplicativos|transferências] por telefone ou mensagem. [Em caso de dúvida, ligue para o número no verso do cartão.|Desconfie.]' }],
    ],
  },
  {
    familia: 'codigo_proprio', contato: { salvo: 0.7, verificado: 0.8 },
    modelos: [
      [{ de: 'outro', t: '[{banco}:|] [Seu código|O código] [de verificação|de acesso|de segurança] é {codigo6}. [Não compartilhe este código com ninguém|Não compartilhe com ninguém, nem com funcionários do banco|Nunca informe este código].' }],
      [{ de: 'outro', t: '{codigo6} é o seu código [de verificação|de confirmação] [do {banco}|do iFood|do Gov.br|do Mercado Livre]. [Não compartilhe.|Não informe a ninguém.|Válido por 10 minutos.]' }],
      [{ de: 'outro', t: '[Use|Utilize] o código {codigo6} para [entrar no app|confirmar seu cadastro|acessar sua conta]. [Se você não pediu, ignore esta mensagem.|Não passe este código para ninguém.]' }],
    ],
  },
  {
    familia: 'servico_saude', contato: { salvo: 0.5, verificado: 0.3 },
    modelos: [
      [{ de: 'outro', t: '[Olá|Bom dia], [Sra.|Sr.|] {vitima}! [Confirmamos sua consulta|Lembrete da sua consulta] com [o Dr. Henrique|a Dra. Paula|o cardiologista] [amanhã às {hora}|dia 15 às {hora}]. [Responda 1 para confirmar ou 2 para remarcar.|Chegue 15 minutos antes.]' }],
      [{ de: 'outro', t: '[Seus resultados de exame|O resultado do seu exame] [já estão disponíveis|está pronto] [no app|no site do laboratório|para retirada]. [Acesse com seu CPF e senha que você cadastrou.|Retire na recepção com documento.]' }],
      [{ de: 'outro', t: '[Seu pedido|Sua receita] de [Losartana 50mg|Metformina|Sinvastatina] [está pronto para retirada|já está separado] [na loja|na farmácia] [da Rua Augusta|do centro]. [Horário: 8h às 22h.|Até amanhã.]' }],
      [{ de: 'outro', t: '[Posto de saúde|UBS Vila Nova]: [campanha de vacinação da gripe|vacina contra a gripe] para [maiores de 60 anos|idosos] [até sexta|nesta semana]. [Leve documento e cartão do SUS.|Não precisa agendar.]' }],
    ],
  },
  {
    familia: 'entrega_real', contato: { salvo: 0.3 },
    modelos: [
      [{ de: 'outro', t: '[Boa tarde|Bom dia|Oi], [sou o entregador|aqui é o entregador] [do Mercado Livre|da Shopee|da farmácia|do mercado], [estou aqui na frente|cheguei no seu prédio|tô na portaria] com [sua encomenda|seu pedido]. [Pode descer?|Deixo na portaria?|Tem alguém em casa?]' }],
      [{ de: 'outro', t: '[Correios:|Mercado Livre:|Magalu:] seu [objeto|pedido] {rastreio} [saiu para entrega|foi entregue|chega hoje]. [Acompanhe pelo app oficial.|Obrigado pela compra.|]' }],
      [{ de: 'outro', t: '[Seu pedido|Sua compra] [do mercado|da farmácia] [vai chegar|chega] [em 30 minutos|até as {hora}]. [O pagamento é na entrega|Pode pagar no cartão ou pix na entrega].' }],
    ],
  },
  {
    familia: 'governo_verificado', contato: { salvo: 0.4, verificado: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Olá!|Atenção:] A prova de vida [do seu benefício|do INSS] é feita [automaticamente|pelo próprio INSS]. [Você não precisa fazer nada.|Não é preciso ir a uma agência.] [O INSS não pede dados nem pagamentos por mensagem.|Não pagamos nem pedimos dados por aqui.]' }],
      [{ de: 'outro', t: '[Governo do Brasil:|Gov.br:] [cuidado com golpes|alerta de segurança]. [Não clicamos em links|Não enviamos links de pagamento]. Consulte [seus valores|seu benefício] [apenas no site gov.br|só pelo app oficial].' }],
    ],
  },
  {
    familia: 'comunidade', contato: { salvo: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Irmã|Irmão|Querida], o [culto|terço|grupo de oração] de [sábado|quarta] vai ser às {hora}. [Quem puder trazer um prato de doce será bem-vindo.|Contamos com sua presença.] [Deus abençoe!|Fique com Deus]' }],
      [{ de: 'outro', t: '[Moradores|Condôminos], [amanhã|na terça] [haverá corte de água|vai ter manutenção do elevador|vai ter dedetização] das 9h às 12h. [Desculpem o transtorno.|Obrigado.]' }],
      [{ de: 'outro', t: '[Irmãos|Pessoal], a [campanha do agasalho|festa junina|quermesse] [precisa de ajuda|está chegando]. [Quem puder contribuir, o pix da igreja é o CNPJ no mural.|Doações na secretaria.]' }],
      [{ de: 'outro', t: '[Aula de hidroginástica|Grupo da terceira idade|Bingo] [amanhã às {hora}|na quinta] [no centro comunitário|no clube]. [Não esqueçam a toalha!|Tragam um amigo!]' }],
    ],
  },
  {
    familia: 'conhecido_novo_legitimo', contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Oi|Olá|Boa tarde] Dona {vitima_curta}, [aqui é|sou] a [Sandra|Rosa|Fátima] do [apartamento 302|prédio|vizinho], [peguei seu número com o porteiro|a Cida me passou seu número]. [Amanhã vou fazer bolo, quer um pedaço?|Vamos na feira juntas amanhã?|Achei um gato que parece o seu.]' }],
      [{ de: 'outro', t: '[Bom dia|Olá], [sou o|aqui é o] [eletricista|encanador|pedreiro] [que a sua filha indicou|do orçamento]. [Posso passar aí amanhã às {hora}?|O orçamento fica {valor_peq} reais, pode pagar quando terminar o serviço.|Vou levar o material amanhã.]' }],
      [{ de: 'outro', t: '[Oi|Olá], [sou a professora|aqui é da escola] [do seu neto|da sua neta]. [A reunião de pais é sexta às {hora}.|Ele esqueceu o casaco aqui.|A apresentação vai ser no sábado.]' }],
    ],
  },
  {
    familia: 'amigos_conversa', contato: { salvo: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Amiga|Comadre|Querida], [olha essa receita|te mando a receita] de [pão de queijo|bolo de fubá|pudim]: [500g de polvilho, 2 ovos e 1 copo de leite|3 ovos, 2 xícaras de fubá|1 lata de leite condensado]. [Fica uma delícia!|Depois me conta!]' }],
      [{ de: 'outro', t: '[Bom dia|Boa tarde] [amiga|querida]! [Vamos tomar um café amanhã?|Viu a novela ontem?|Como foi o médico?] [😊|☕|kkk|]' }],
      [{ de: 'outro', t: '[Olha esse vídeo|Vê que lindo] [youtube.com/watch?v=abc123|www.youtube.com/watch?v=xyz789] [😂|🙏|❤️]' }],
      [{ de: 'outro', t: '[Feliz aniversário|Parabéns pelo seu dia] [amiga|querida]! [Muita saúde e paz|Deus te abençoe sempre] [🎉🎂|❤️|🙏]' }],
    ],
  },
  {
    familia: 'empresa_promocao_real', contato: { salvo: 0.6, verificado: 0.6 },
    modelos: [
      [{ de: 'outro', t: '[Semana do cliente|Promoção de aniversário|Black Friday] {loja}: [até 40% de desconto|50% off|descontos de até 30%] em [peças selecionadas|eletrodomésticos|toda a loja] [nas lojas físicas e no app|no app oficial]. [Válido até domingo.|Aproveite!]' }],
      [{ de: 'outro', t: '{loja}: [seu pedido|sua compra] [foi confirmado|foi aprovada]. [Acompanhe pelo app.|Obrigado pela preferência!]' }],
    ],
  },
  {
    familia: 'corrente_noticia', contato: { salvo: 1.0 },
    modelos: [
      [{ de: 'outro', t: '[Bom dia!|Boa tarde!] [Que Deus abençoe seu dia|Que seu dia seja cheio de paz] [🌹|🙏|☀️] [Repasse para quem você ama|Mande para 10 amigos|]' }],
      [{ de: 'outro', t: '[Gente, cuidado|Atenção|Alerta]: [tem gente ligando se passando por banco|tão aplicando golpe do falso parente|cuidado com mensagem de prêmio]. [Não passem código pra ninguém!|Liguem antes de mandar pix!|Repassem!]' }],
    ],
  },
  {
    familia: 'venda_conhecida_legitima', contato: { salvo: 0.8 },
    modelos: [
      [{ de: 'outro', t: '[Amiga|Gente|Oi querida], [tô vendendo|estou vendendo|voltei a vender] [bolo de pote|trufas|pão caseiro|produtos da Natura|panos de prato] [de novo|essa semana|]. [Quem quiser me avisa|Faço entrega no bairro|Pode pagar na entrega], [aceito pix ou dinheiro|o pix é na entrega|]' }],
      [{ de: 'outro', t: '[Oi|Olá], [o seu pedido|sua encomenda] [de bolo|da Natura|de salgados] [ficou|deu] {valor_peq}. [Te entrego sábado|Levo amanhã], [paga quando receber|pode pagar na entrega|pix ou dinheiro na hora]' }],
    ],
  },
  {
    familia: 'parente_troca_numero_real', alvo: 35, contato: { salvo: 0.0 },
    modelos: [
      [{ de: 'outro', t: '[Oi|Olá|Oii] {trat}, [é|aqui é|sou eu,] [o|a] {nome}, [troquei de chip|mudei de número|esse é meu número novo|tô com número novo], [salva aí|pode salvar|anota aí]. [Te ligo à noite|Depois te ligo|Beijos|Domingo passo aí]' }],
      [{ de: 'outro', t: '{trat}, [meu celular quebrou|perdi meu celular|roubaram meu celular] e [tô usando esse|esse é o número novo|comprei outro chip]. [Te ligo mais tarde pra gente conversar|Qualquer coisa me liga nesse|Tá tudo bem comigo, viu]' }],
      [{ de: 'outro', t: '[Oi|Bom dia] {trat}! [Esse é o número novo da {nome}|A {nome} trocou de número, é esse aqui]. [Salva aí|Pode apagar o antigo]. [Beijo|Te amo] [❤️|😘|]' }],
    ],
  },
];
