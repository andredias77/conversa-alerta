// Catálogo de sinais de texto (regras determinísticas) sobre texto JÁ normalizado
// (minúsculas, sem acento). Baseado em pesquisa/golpes-idosos.md.
import { extrairLinks } from './normalizar.js';

const PEDIR = '\\b(faz|faca|fazer|manda|mande|mandar|envia|envie|enviar|transfere|transfira|transferir|deposita|deposite|depositar|empresta|emprestar|devolve|devolva|devolver|paga|pague|pagar|preciso|precisando|consegue|quita|quite|quitar|ajuda|libera|arruma|arrumar|pix pra|pix para)\\b';
const DINHEIRO = '(pix|dinheiro|transferencia|deposito|\\bted\\b|reais|r\\$|\\d+ ?mil\\b|conto|grana|emprestimo)';
const PEDIR_DADO = '\\b(me passa|passa|passe|me manda|manda|mande|me envia|envia|envie|enviar|informe|informar|informa|me fala|fala|diz|diga|digite|digitar|confirme|confirmar|cadastre|cadastrar|atualize|atualizar|valide|validar|responda com|responde com|preciso d[oa]s?|me encaminha|encaminhe|repassa|repasse|qual (e|foi) o)\\b';
const PROTECAO = /(nao|nunca|jamais) (compartilhe|passe|informe|envie|forneca|repasse|divulgue|pedimos|solicitamos|pede|pedem|ligamos|enviamos|mandamos)|nao (pedimos|solicitamos|pagamos)|nem com funcionarios|ninguem do (banco|whatsapp)/;

const OFICIAIS = [
  /(^|\.)gov\.br$/, /(^|\.)(bb|itau|bradesco|santander|caixa|nubank|inter|c6bank|sicredi|sicoob|bancodobrasil)\.com\.br$/,
  /(^|\.)(caixa)\.gov\.br$/, /(^|\.)correios\.com\.br$/, /(^|\.)mercadolivre\.com\.br$/, /(^|\.)magazineluiza\.com\.br$/,
  /(^|\.)whatsapp\.com$/, /(^|\.)fleury\.com\.br$/, /(^|\.)renner\.com\.br$/,
];
const ENCURTADORES = /(^|\.)(bit\.ly|tinyurl\.com|cutt\.ly|is\.gd|t\.co|abre\.ai|encurtador\.com\.br|rb\.gy|shorturl\.at|t\.ly|l\.ead\.me|wa\.me)$/;

function dominio(link) {
  return link.replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#]/)[0];
}
export function linkOficial(link) {
  const d = dominio(link);
  return OFICIAIS.some((re) => re.test(d));
}
export function linkSuspeito(link) {
  const d = dominio(link);
  if (ENCURTADORES.test(d)) return true;
  if (linkOficial(link)) return false;
  return true; // qualquer domínio fora da lista oficial
}

const perto = (a, b, n = 45) => new RegExp(`${a}.{0,${n}}${b}`);

// ---------- valor em dinheiro pedido/mencionado ----------
const NUM = '(\\d{1,3}(?:\\.\\d{3})+(?:,\\d{1,2})?|\\d+(?:,\\d{1,2})?)';
const RE_VALORES = [
  new RegExp(`r\\$\\s*${NUM}(\\s*mil\\b)?`, 'g'),
  new RegExp(`\\b${NUM}\\s*(mil|reais|real|contos?|pila|k)\\b`, 'g'),
  new RegExp(`\\b(pix|transferencia|transfere|transfira|deposito|deposita|emprest\\w*|manda|mande|faz|faca|preciso|precisando|devolve|devolver|ted)\\b([^\\d.?!]{0,14}?)\\b${NUM}(\\s*mil\\b)?`, 'g'),
];
function lerNumero(s) {
  let t = s;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '');
  return Number(t.replace(',', '.'));
}
/** Maior valor em reais citado em contexto de dinheiro (0 se nenhum). Códigos e telefones não contam. */
export function valorMaximo(textoNormalizado) {
  let max = 0;
  for (const re of RE_VALORES) {
    for (const m of textoNormalizado.matchAll(re)) {
      let num, mil;
      if (re === RE_VALORES[2]) {
        if (/codigo|cod\b|senha|numero|token|digito/.test(m[2] || '')) continue;
        num = m[3]; mil = !!m[4];
      } else if (re === RE_VALORES[1]) {
        num = m[1]; mil = m[2] === 'mil' || m[2] === 'k';
      } else {
        num = m[1]; mil = !!m[2];
      }
      const v = lerNumero(num) * (mil ? 1000 : 1);
      if (Number.isFinite(v) && v > max) max = v;
    }
  }
  return max;
}

/** Cada sinal: id + função de teste sobre o texto normalizado. */
export const SINAIS = [
  { id: 'pede_dinheiro', testa: (t) => !/(na entrega|ao receber|quando (chegar|terminar)|pagar na hora)/.test(t) && perto(PEDIR, DINHEIRO).test(t) || /\b(me passa|me passe|passa pra mim|me arruma|me adianta|me arranja|joga)\b.{0,25}(pix|dinheiro|reais|r\$|\d+ ?(mil|reais|contos?|pila)|\b\d{2,}\b)/.test(t) || /\b(me empresta|emprestar|empresta)\b/.test(t) || /\bpix (de|no valor de) (r\$ ?)?\d/.test(t) || /\bnessa chave\b|\bpara essa chave\b|\bchave pix\b/.test(t) },
  { id: 'numero_novo', testa: (t) => /(troquei|mudei|troca|novo|nova).{0,20}(numero|celular|chip|telefone|contato)|(numero|celular|chip|telefone|contato|whatsapp) (novo|nova)|salva (esse|este|meu|ai|o) ?(novo )?(numero|contato)?\b.{0,5}$|(perdi|roubaram|quebrou|caiu|molhou|estragou|furtaram|levaram).{0,30}(celular|telefone|cel\b|meu cel)|(celular|telefone) (caiu|quebrou|foi roubado|estragou)|outro celular/.test(t) },
  { id: 'parente', testa: (t) => /^(oi|ola|ei|e ai|eai|bom dia|boa tarde|boa noite|alo)?[ ,!.]*(mae|mamae|mainha|pai|papai|painho|vo|vovo|vozinha|vovozinha|avo|tia|tio|tiazinha|madrinha|dinda|dindo|padrinho)\b/.test(t) || /\bsou (o |a )?(seu|sua|teu|tua) (filho|filha|neto|neta|sobrinho|sobrinha|irmao|irma|afilhado|afilhada)\b|\bsou eu\b|\b(e|eh) (o|a) (seu|sua|teu|tua) (filho|filha|neto|neta|sobrinho|sobrinha)\b|\b(seu|sua) (filho|filha|neto|neta|sobrinho|sobrinha) (aqui|falando)\b/.test(t) },
  { id: 'pede_codigo', testa: (t) => !PROTECAO.test(t) && !/codigo (do|da|de) (wi-?fi|rede|portao|rastreio|rastreamento|barras|desconto|cupom|produto|pedido|cliente|aluno|matricula)|codigo de rastreio|cep/.test(t) && (perto(PEDIR_DADO, '(codigo|cod\\b|token|digitos|numeros que|numeros do sms|sequencia|senha que chegou|o que chegou)', 40).test(t) ||
      /(numeros|digitos|sequencia|codiguinho|codigo|cod) (que )?(chegou|chegaram|recebeu|recebeu ai|vai chegar|vao chegar|apareceu|aparecer|aparece|caiu)/.test(t) && /\b(me|manda|passa|fala|diz|confirma|informa|envia|repassa|digita|preciso|qual)\b/.test(t) ||
      /(chegar|chegou|chegaram|receber|recebeu).{0,40}(numeros|codigo|digitos|numerozinhos).{0,40}\b(me (passa|manda|fala|diz|confirma|envia|informa)|confirma (pra|para) mim|repassa)/.test(t) ||
      /(chegou|recebeu|vai receber) (um|uma)? ?(sms|mensagem|codigo|torpedo).{0,50}\b(me (passa|manda|fala|diz|confirma|envia|informa)|confirma (pra|para) mim|preciso (dele|desse|do numero))/.test(t) ||/(codigo|token).{0,50}(me passa|passa pra mim|manda pra mim|me manda|me envia|me fala|me diz|me informa|me encaminha|pode me passar|me mandar|qual e|qual foi|manda aqui|envia aqui|responde com|repassar|passar ele|mandar ele|me passar)/.test(t)) },
  { id: 'retirar_cartao', testa: (t) => /(motoboy|portador|funcionario|tecnico|mensageiro|entregador|alguem).{0,50}(buscar|retirar|recolher|pegar).{0,25}(cartao|cartoes)|cartao (num|no|em um|dentro do) envelope|corte o cartao|nao corte o chip|senha anotada/.test(t) },
  { id: 'chave_pix', testa: (t) => /(chave|pix|copia e cola)\b.{0,30}([\w.]+@[\w.]+\.\w+|\d{3}\.?\d{3}\.?\d{3}-?\d{2}|\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}|\(?\d{2}\)? ?9?\d{4}-?\d{4})/.test(t) },
  { id: 'venda_adiantada', testa: (t) => /(vendendo|vendo|a venda|desapegando)\b.{0,90}(pix|deposit|transfer)/.test(t) && /(reservar|reserva|garantir|antecipad|adiantad|entrego amanha|sinal|primeiro)/.test(t) },
  { id: 'pagar_na_entrega', testa: (t) => /(na entrega|ao receber|quando (chegar|entregar|terminar|terminar o servico)|depois do servico|no final do servico|pagar na hora)/.test(t) },
  { id: 'pede_senha', testa: (t) => !PROTECAO.test(t) && ((/(numero|numeros|dados) do (seu )?cartao|cartao de credito.{0,40}(codigo|cvv|validade)|codigo de seguranca|cvv|data de validade do cartao|senha do (seu )?(cartao|banco|app)/.test(t) && new RegExp(PEDIR_DADO).test(t)) || perto(PEDIR_DADO, '(senha|cvv|codigo de seguranca|seu cartao|o cartao|numeros? do cartao|dados do cartao|foto do cartao|frente e verso|cartao do banco)', 40).test(t)) },
  { id: 'protecao', testa: (t) => PROTECAO.test(t) },
  { id: 'urgencia', testa: (t) => /\b(urgente|urgencia|imediatamente|agora mesmo|o quanto antes|ainda hoje|ate hoje|hoje ainda|em ate \d+ ?(h|horas|dias)|\d+ ?horas|24 ?h|48 ?h|ultimo dia|ultima chance|ultimas horas|rapido|depressa|nao demora|so hoje|antes que|prazo|corre|agora)\b/.test(t) },
  { id: 'ameaca', testa: (t) => /(bloquead|bloqueio|bloquear|suspens|suspend|cancelad|cancelament|cancelar|desativad|desativar|apreendid|apreens|\bcorte\b|cortad|multa|irregular|negativad|protesto|processad|processo judicial|perder (seu|sua|o|a)|perde (o|a)|devolvid[ao]|devolucao|clonad|invadid|acesso suspeito|compra suspeita|registrar (um )?bo|boletim de ocorrencia|processar|viola (nossos|os) termos|nome sujo)/.test(t) },
  { id: 'link', testa: (t) => extrairLinks(t).length > 0 },
  { id: 'link_suspeito', testa: (t) => extrairLinks(t).some(linkSuspeito) },
  { id: 'link_oficial', testa: (t) => { const l = extrairLinks(t); return l.length > 0 && l.every(linkOficial); } },
  { id: 'clique', testa: (t) => /\b(clique|clica|clicar|acesse|acessa|acessar|entre no (link|site)|pelo link|no link|neste link|link abaixo|link a seguir|me chame|me chama|chama no privado|entre no grupo|cadastre)\b/.test(t) },
  // Se APRESENTA como instituição (não basta citar "o app do banco"): nome da instituição no início,
  // "X informa:", "sou/aqui é/falo do ...", ou papéis típicos (gerente, central, setor, suporte).
  { id: 'instituicao', testa: (t) => {
    const INST = '(banco|bradesco|itau|santander|caixa|nubank|banco do brasil|bb|picpay|mercado pago|inter|c6|sicredi|sicoob|correios|receita federal|receita|detran|senatran|inss|meu inss|governo|gov\\.?br|gov|prefeitura|serasa|sefaz|policia|justica|tribunal|whatsapp|meta|operadora|vivo|claro|tim|enel|sabesp|cemig|copel|light|banco central|fgts|anatel|procon|ipva|cnh)';
    return new RegExp(`^\\W*${INST}\\b`).test(t)
      || new RegExp(`\\b${INST}\\W{0,3}(informa|comunica|alerta|aviso|atencao)\\b`).test(t)
      || new RegExp(`\\b(sou|somos|aqui e|falo|falamos|fala|e) (d[oa]|da equipe d[oa]|do setor d[oa]|da central d[oa]) ?(seu |sua )?${INST}`).test(t)
      || /\b(central de (seguranca|atendimento|relacionamento|fraude)|setor de (seguranca|fraude|cobranca)|departamento (de|juridico)|seu gerente|sua gerente|o gerente|a gerente|suporte (do |da )?(whatsapp|tecnico|meta)|equipe (do |da )?(whatsapp|seguranca|meta)|servidor do inss|atendente do|escritorio de advocacia|sou (o |a )?(dr|dra|doutor|doutora|advogad))\b/.test(t)
      || /\b(prezado cliente|prezado\(a\)|caro cliente|sr\(a\)|senhor\(a\))/.test(t);
  } },
  { id: 'inss', testa: (t) => /\b(inss|aposentad[oa]s?|aposentadoria|beneficio|prova de vida|consignado|meu inss|pensao|bpc|loas)\b/.test(t) },
  { id: 'premio', testa: (t) => /(parabens.{0,80}(ganh|viagem|premi|sortead|contemplad|selecionad)|(acaba|acabou) de ganhar|voce (vai )?ganh(ou|ar) (um|uma|r\$|\d)|ganhou (um|uma)|\bganhou (um|uma|r\$|\d)|\bsorteio\b|\bsorteado|\bpremio\b|premiad|contemplad|valores a receber|dinheiro esquecido|restituicao|indenizacao|voce tem (r\$ ?)?\d.{0,30}(receber|disponivel|para sacar)|liberad[oa].{0,30}(emprestimo|credito|valor|saque)|juros zero|sem consulta ao spc|cashback de)/.test(t) },
  { id: 'taxa', testa: (t) => /(taxa|frete|tarifa|imposto|alfandega|desembaraco|liberacao|seguro|custas).{0,45}(r\$|\d|pix|pague|pagar|pagamento|deposit)|(pague|pagar|pagamento|paga so|pague so|pague apenas).{0,30}(taxa|frete|tarifa|imposto|liberacao)/.test(t) },
  { id: 'instalar_app', testa: (t) => !PROTECAO.test(t) && /(baixe|baixar|baixa|instale|instalar|instala|download).{0,40}(app|aplicativo|programa|apk|anydesk|teamviewer)|anydesk|teamviewer|acesso remoto|compartilh\w* (a |sua )?tela|espelhar|aplicativo de (protecao|seguranca)/.test(t) },
  { id: 'sigilo', testa: (t) => /(nao (fala|conta|comenta|diz|contar|falar|comentar)( nada)? (pra|para|com) (ninguem|minha mae|meu pai|o pai|a mae)|segredo|entre nos|ninguem pode saber|sem contar (pra|para) ninguem|nao chama a policia|nao chame a policia|se chamar a policia|nao conta pra|nao fala pro)/.test(t) },
  { id: 'emprego', testa: (t) => /(renda extra|trabalh\w* (em|de) casa|ganhe (r\$|\d|ate|dinheiro)|ganhar (r\$ ?)?\d+ por dia|por dia so|curtir (videos|fotos|posts?)|curtindo (videos|fotos)|avaliar produtos|tarefas? (simples|online)|comissao|lucro garantido|investimento|rendimento|dobrar? (seu|o) dinheiro|telegram|vaga (de|para) (home|renda|trabalho))/.test(t) },
  { id: 'romance', testa: (t) => /(meu amor|minha querida|meu querido|te amo|saudade de voce|minha linda|meu bem\b|meu anjo|sonhei com voce|minha princesa|minha rainha)/.test(t) },
  { id: 'sequestro', testa: (t) => /(sequestr|estamos com (seu|sua|o seu|a sua)|se (desligar|chamar a policia)|vai morrer|ele morre|ela morre|resgate|machucar (ele|ela|seu|sua))/.test(t) },
  { id: 'pix_engano', testa: (t) => /(por engano|sem querer|errado|errei|erro).{0,50}(pix|transferi|mandei|enviei|deposit)|(pix|transferi|mandei|enviei|depositei).{0,50}(por engano|sem querer|errad)/.test(t) },
  { id: 'cobranca', testa: (t) => /\b(boleto|fatura|debito|divida|cobranca|em aberto|pendente|segunda via|darf|guia de pagamento|regularize|regularizar|quite|quitar)\b/.test(t) },
  { id: 'dados_pessoais', testa: (t) => /selfie|segurando o documento|video segurando|validacao facial|reconhecimento facial|confirme (seu |o )?(endereco|cpf)/.test(t) || perto(PEDIR_DADO, '(cpf|rg\\b|documento|identidade|selfie|foto do (seu )?(rosto|documento|rg)|comprovante|data de nascimento|nome da (sua )?mae|dados pessoais|dados bancarios|agencia e conta)', 40).test(t) || /com (seu )?cpf e senha/.test(t) },
  { id: 'valor', testa: (t) => /r\$ ?\d|\b\d+ ?(mil|reais)\b|\b\d{1,3}(\.\d{3})*,\d{2}\b|\bde \d{2,5}\b/.test(t) },
  { id: 'pede_pagamento', testa: (t) => /\b(pague|pagar|pagamento|paga o|efetue|quite|regularize|resgate|recolher|recolha)\b/.test(t) || /\b(via|pelo|no) pix\b|copia e cola|qr ?code|\bpix abaixo\b/.test(t) },
  // Sinais da legenda da pesquisa (§2, "Legenda de sinais")
  { id: 'evita_voz', testa: (t) => /(nao (posso|consigo|da pra|tenho como) (falar|atender|ligar)|sem audio|microfone (quebrou|quebrado|nao funciona)|so por mensagem|so consigo (escrever|digitar)|(estou|to|tou) (numa|em) reuniao)/.test(t) },
  { id: 'emocao', testa: (t) => /(acidente|bati o carro|batida|hospital|preso|presa|delegacia|socorro|me ajuda pelo amor|pelo amor de deus|desesper|chorando|to perdido|estou perdido)/.test(t) },
  { id: 'chave_terceiro', testa: (t) => /(chave|conta|pix|cpf|nome)\b.{0,40}\b(do|da) (rapaz|moca|amigo|amiga|fornecedor|empresa|loja|minha esposa|meu marido|meu chefe|cliente|dono|advogado|despachante|colega|cunhado|cunhada)\b|(esta|ta|fica|sai) no nome d[oa]/.test(t) },
  { id: 'dados_alterados', testa: (t) => /(codigo de barras|conta|chave( pix)?|dados bancarios|banco)\b.{0,30}\b(mudou|mudaram|alterad[oa]|e outr[oa]|e nov[oa]|trocou|trocamos)\b|troca de banco/.test(t) },
  { id: 'ligue_numero', testa: (t) => /(ligue|ligar|liga|entre em contato|contate|whatsapp)\b.{0,25}(0800|0300|4004|4003|\(?\d{2}\)? ?9?\d{4}[- ]?\d{4})/.test(t) },
  { id: 'responda_central', testa: (t) => /(responda|digite|envie|responde)\b.{0,25}\b(para|pra) (falar com|cancelar|bloquear|contestar|estornar|atendimento|a central)/.test(t) },
  { id: 'investimento', testa: (t) => /(invista|investimento|aplique|rendimento|lucro|retorno de|sem risco|garantido|grupo vip|sinais (de|do)|cripto|bitcoin|robo do pix|dobr\w* (seu|o) dinheiro|receba r\$|multiplique)/.test(t) },
  { id: 'corrente_premio', testa: (t) => /(compartilhe|encaminhe|envie|mande).{0,40}(\d+|dez|cinco) (contatos|amigos|grupos|pessoas)/.test(t) },
  { id: 'comprovante', testa: (t) => /(segue|olha|mandei|enviei|manda|me manda|envia) (o |a )?(comprovante|print)/.test(t) },
  { id: 'liberar_mercadoria', testa: (t) => /(pode|ja pode|favor) (liberar|entregar|mandar|enviar) (a mercadoria|o produto|o carro|a moto|o item|as coisas)|meu motorista (ja )?(passa|vai buscar|busca)|ja (ta|esta) agendado/.test(t) },
  { id: 'atualizacao_falsa', testa: (t) => /(novo|nova|versao) (whatsapp|zap)( (rosa|gold|premium|plus))?|whatsapp (rosa|gold|premium)|atualizacao de seguranca|\.apk\b|baixe aqui|instale aqui|baixa aqui/.test(t) },
  { id: 'servidor_visita', testa: (t) => /(servidor|funcionario|agente|tecnico|representante)\b.{0,40}(ira|vai|passara|passa|visitara|visitar).{0,30}(sua (casa|residencia)|ate voce|ai)/.test(t) },
  { id: 'valor_alto', testa: (t) => valorMaximo(t) >= 1000 },
  { id: 'valor_muito_alto', testa: (t) => valorMaximo(t) >= 10000 },
  { id: 'pergunta_quem', testa: () => false }, // calculado no histórico (mensagem do usuário)
];

/** Conjunto de ids de sinais presentes no texto normalizado. */
export function detectarSinais(textoNormalizado) {
  const s = new Set();
  for (const sinal of SINAIS) if (sinal.testa(textoNormalizado)) s.add(sinal.id);
  return s;
}

export const IDS_SINAIS = SINAIS.map((s) => s.id).filter((id) => id !== 'pergunta_quem');
