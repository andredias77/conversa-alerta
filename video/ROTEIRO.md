# Roteiro — "Conversa Alerta" (vertical, ~2 min, didático)

Público: professores e turma da disciplina; também pode ser compartilhado no celular.
Tudo o que aparece de produto é captura real do simulador local com a extensão carregada.
Números: pesquisa (`pesquisa/golpes-idosos.md`) e avaliação real (`training/relatorio.md`, prova cega).

| # | cena | tela | narração |
|---|---|---|---|
| 1 | gancho | celular: chega "Oi mãe, esse aqui é meu número novo" | Toda semana, alguém recebe uma mensagem assim. |
| 2 | o problema | número grande: 42% | Entre as pessoas com mais de sessenta anos, quarenta e dois por cento já sofreram golpe ou tentativa. |
| 3 | a ideia | nome + três selos (verde, amarelo, vermelho) | O Conversa Alerta é uma extensão para o WhatsApp Web que mostra, em cada mensagem, a chance de ser golpe. |
| 4 | falso filho | captura: 1ª mensagem amarela; pedido de Pix vermelho 99% | Quando um número desconhecido diz que trocou de número, o aviso fica amarelo. Quando logo depois pede um Pix, fica vermelho. |
| 5 | o porquê | captura: cartão aberto, zoom nos motivos e na orientação | Um toque mostra o porquê. E o que fazer: ligar para o número antigo antes de qualquer Pix. |
| 6 | contexto | captura: filha salva combinando o almoço → verde; depois pede Pix → amarelo | Mas o contexto importa. A filha de verdade, salva na agenda, combinando o almoço: parece seguro. Se ela pedir um Pix, o aviso fica amarelo, para confirmar antes. |
| 7 | código | capturas: banco verificado "não compartilhe" verde × falsa central "me informe o código" vermelho | Com códigos é igual. "Não compartilhe" é o banco avisando. "Me passa o código" é golpe. |
| 8 | acessível | captura: botão "Ouvir em voz alta", letra grande | Letra grande, cor sempre com texto, e o aviso pode ser ouvido em voz alta. |
| 9 | por dentro | diagrama que cresce: mensagem → sinais da pesquisa → contexto → conversa → % | Por dentro não há inteligência artificial generativa. São sinais tirados da pesquisa sobre golpes, o contexto do contato e da conversa, e uma regressão logística que transforma tudo em probabilidade. Roda no computador da pessoa, em menos de um milissegundo, e nada sai dali. |
| 10 | prova | números da prova cega (de training/prova_atual.json) | Testamos com casos de uso automáticos, de ponta a ponta, e com uma prova cega de duzentas mensagens escritas à parte. O motor pegou 96% dos golpes. Em mensagens legítimas, o alerta vermelho apareceu em só 6%. |
| 11 | fim | "Na dúvida, ligue para quem você conhece." + nome | O aviso pode errar. Na dúvida, ligue para quem você conhece. |
