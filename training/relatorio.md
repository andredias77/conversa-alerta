# Relatório de avaliação — modo determinístico

Gerado por `training/treinar.py`. Dados 100% sintéticos (ver `data/`); números medem o comportamento
em dados criados por nós, não a eficácia no mundo real.

## Configuração escolhida

- Regressão logística, `C=1.0`, peso do TF-IDF `alfa=1.0` (escolhidos por validação cruzada FORA DA FAMÍLIA: cada dobra esconde famílias inteiras).
- Calibração Platt nas previsões fora-da-família: `a=0.8346`, `b=-0.3909`.
- Prevalência no treino 54.6% → ajustada para **50%** (ajuste no logit: -0.186).
- Faixas: baixo < 35%, moderado 35–69%, alto ≥ 70%.

| C | alfa | log-loss (fora-da-família) |
|---|---|---|
| 1.0 | 1.0 | 0.1874 |
| 0.3 | 1.0 | 0.1880 |
| 3.0 | 1.0 | 0.1886 |
| 0.1 | 1.0 | 0.1906 |
| 0.1 | 0.6 | 0.1939 |
| 0.1 | 0.3 | 0.1954 |
| 0.3 | 0.6 | 0.1954 |
| 0.1 | 0.0 | 0.1959 |
| 0.3 | 0.3 | 0.1995 |
| 1.0 | 0.6 | 0.2007 |
| 0.3 | 0.0 | 0.2010 |
| 3.0 | 0.6 | 0.2029 |
| 1.0 | 0.3 | 0.2105 |
| 1.0 | 0.0 | 0.2149 |
| 3.0 | 0.3 | 0.2183 |
| 3.0 | 0.0 | 0.2280 |

## Resultados

**Teste (moldes de mensagem nunca vistos no treino)** (n=456: 209 golpes, 247 legítimas)

- Sensibilidade (moderado ou alto): **98.1%**
- Sensibilidade (alto): 96.7%
- Alarme em legítimas: 3.6%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 95.8%
- Matriz: golpes alertados 205, golpes perdidos 4, legítimas alertadas 9, legítimas sem alerta 238

**Casos de uso escritos à mão (tests/casos/fluxos+familias — nunca usados no treino)** (n=62: 26 golpes, 36 legítimas)

- Sensibilidade (moderado ou alto): **96.2%**
- Sensibilidade (alto): 92.3%
- Alarme em legítimas: 0.0%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 100.0%
- Matriz: golpes alertados 25, golpes perdidos 1, legítimas alertadas 0, legítimas sem alerta 36

**Exemplos da PESQUISA (tests/casos/pesquisa.json — escritos por outro agente a partir das fontes; independentes)** (n=64: 54 golpes, 10 legítimas)

- Sensibilidade (moderado ou alto): **98.1%**
- Sensibilidade (alto): 92.6%
- Alarme em legítimas: 0.0%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 100.0%
- Matriz: golpes alertados 53, golpes perdidos 1, legítimas alertadas 0, legítimas sem alerta 10

**Fora-do-molde no treino (validação cruzada agrupada)** (n=3101: 1694 golpes, 1407 legítimas)

- Sensibilidade (moderado ou alto): **94.1%**
- Sensibilidade (alto): 87.0%
- Alarme em legítimas: 10.0%
- Alarme em legítimas de **contato salvo**: **5.2%**
- Precisão dos alertas: 91.9%
- Matriz: golpes alertados 1594, golpes perdidos 100, legítimas alertadas 141, legítimas sem alerta 1266


Metas da spec: sensibilidade ≥ 90%; alarme em legítimas de contato salvo ≤ 3%.

## Família inédita (treina sem a família e testa nela)

| família | rótulo | n | acerto (alerta ≥35% se golpe; <35% se legítima) |
|---|---|---|---|
| acesso_remoto | golpe | 90 | 100% |
| amigos_conversa | legitima | 69 | 67% |
| banco_aviso_real | legitima | 69 | 33% |
| clonagem_codigo | golpe | 69 | 99% |
| cobranca_falsa | golpe | 60 | 100% |
| codigo_proprio | legitima | 60 | 100% |
| comunidade | legitima | 69 | 100% |
| conhecido_novo_legitimo | legitima | 60 | 100% |
| conta_clonada_amigo | golpe | 69 | 97% |
| corrente_noticia | legitima | 90 | 97% |
| detran_multa | golpe | 90 | 100% |
| emprego_tarefas | golpe | 60 | 100% |
| empresa_promocao_real | legitima | 90 | 100% |
| encomenda_taxa | golpe | 60 | 100% |
| entrega_real | legitima | 60 | 100% |
| extra_acesso_remoto | golpe | 12 | 83% |
| extra_boleto_falso | golpe | 13 | 85% |
| extra_clonagem_codigo | golpe | 42 | 76% |
| extra_conta_clonada_amigo | golpe | 33 | 55% |
| extra_conversa_boa_noite | legitima | 4 | 100% |
| extra_conversa_bom_dia | legitima | 12 | 100% |
| extra_conversa_combinado | legitima | 17 | 100% |
| extra_conversa_fotos | legitima | 12 | 100% |
| extra_conversa_futebol | legitima | 9 | 100% |
| extra_conversa_geral | legitima | 36 | 97% |
| extra_conversa_novela | legitima | 7 | 100% |
| extra_conversa_oracao | legitima | 9 | 100% |
| extra_conversa_receita | legitima | 10 | 100% |
| extra_conversa_saude | legitima | 11 | 100% |
| extra_detran_falso | golpe | 10 | 100% |
| extra_falsa_central | golpe | 20 | 80% |
| extra_falsa_doacao | golpe | 4 | 75% |
| extra_falsa_loja | golpe | 9 | 56% |
| extra_falso_acidente | golpe | 8 | 100% |
| extra_falso_advogado | golpe | 10 | 90% |
| extra_falso_aluguel | golpe | 5 | 100% |
| extra_falso_comprador | golpe | 8 | 88% |
| extra_falso_emprestimo | golpe | 5 | 100% |
| extra_falso_motoboy | golpe | 7 | 86% |
| extra_falso_parente | golpe | 46 | 72% |
| extra_falso_policial | golpe | 4 | 75% |
| extra_falso_sequestro | golpe | 4 | 75% |
| extra_falso_tecnico | golpe | 5 | 60% |
| extra_golpe_investimento | golpe | 12 | 92% |
| extra_golpe_tarefas | golpe | 8 | 100% |
| extra_golpe_vaga | golpe | 6 | 100% |
| extra_inss_falso | golpe | 18 | 89% |
| extra_legit_alerta_banco | legitima | 16 | 94% |
| extra_legit_alerta_golpe | legitima | 21 | 100% |
| extra_legit_banco_gerente | legitima | 3 | 100% |
| extra_legit_codigo_verificacao | legitima | 19 | 100% |
| extra_legit_entrega_correios | legitima | 4 | 100% |
| extra_legit_familia_dinheiro | legitima | 30 | 100% |
| extra_legit_governo | legitima | 12 | 100% |
| extra_legit_grupo_vaquinha | legitima | 15 | 100% |
| extra_legit_loja_verificada | legitima | 15 | 93% |
| extra_legit_numero_novo | legitima | 15 | 27% |
| extra_legit_operadora | legitima | 2 | 100% |
| extra_legit_prestador | legitima | 24 | 79% |
| extra_legit_saude | legitima | 23 | 78% |
| extra_legit_venda_conhecidos | legitima | 15 | 100% |
| extra_legit_vizinho | legitima | 10 | 100% |
| extra_pix_engano | golpe | 8 | 88% |
| extra_premio_falso | golpe | 13 | 92% |
| extra_receita_falso | golpe | 8 | 100% |
| extra_romance | golpe | 12 | 92% |
| extra_suporte_whatsapp_falso | golpe | 9 | 100% |
| extra_taxa_encomenda | golpe | 14 | 79% |
| extra_valores_receber | golpe | 10 | 90% |
| falsa_central_banco | golpe | 78 | 100% |
| falso_parente | golpe | 77 | 69% |
| falso_sequestro | golpe | 90 | 100% |
| falso_suporte_app | golpe | 90 | 100% |
| familia_conversa | legitima | 72 | 100% |
| familia_salva_dinheiro | legitima | 72 | 96% |
| golpe_anuncio_compra | golpe | 90 | 100% |
| governo_verificado | legitima | 90 | 100% |
| grupo_familia | legitima | 72 | 100% |
| inss_beneficio | golpe | 69 | 100% |
| parente_troca_numero_real | legitima | 24 | 4% |
| pix_engano | golpe | 90 | 100% |
| premio_sorteio | golpe | 69 | 100% |
| receita_cpf | golpe | 90 | 100% |
| romance | golpe | 90 | 100% |
| servico_saude | legitima | 69 | 81% |
| venda_conhecida_legitima | legitima | 90 | 100% |

## Calibração (fora-do-molde, antes do ajuste de prevalência)

| faixa prevista | n | média prevista | fração real de golpes |
|---|---|---|---|
| 0.0–0.1 | 981 | 0.02 | 0.01 |
| 0.1–0.2 | 161 | 0.16 | 0.16 |
| 0.2–0.3 | 160 | 0.24 | 0.26 |
| 0.3–0.4 | 70 | 0.35 | 0.34 |
| 0.4–0.5 | 78 | 0.45 | 0.45 |
| 0.5–0.6 | 41 | 0.55 | 0.61 |
| 0.6–0.7 | 69 | 0.65 | 0.61 |
| 0.7–0.8 | 95 | 0.76 | 0.86 |
| 0.8–0.9 | 111 | 0.86 | 0.91 |
| 0.9–1.0 | 1335 | 0.99 | 0.98 |

## O que mais pesa

Atributos que mais AUMENTAM o risco:

- `s:pede_codigo`: +3.24
- `s:instalar_app`: +3.05
- `s:pede_senha`: +2.72
- `s:atualizacao_falsa`: +2.69
- `s:sequestro`: +2.65
- `c:estrangeiro`: +2.64
- `s:retirar_cartao`: +2.52
- `s:dados_alterados`: +2.51
- `x:premio*pede_senha`: +2.50
- `c:nao_salvo`: +2.40
- `x:salvo*pede_codigo`: +2.38
- `x:nao_salvo*pede_codigo`: +2.37
- `s:responda_central`: +2.27
- `s:taxa`: +2.21
- `x:instituicao*link_suspeito`: +2.17

Atributos que mais DIMINUEM o risco:

- `c:verificado`: -3.00
- `s:protecao`: -1.93
- `s:pagar_na_entrega`: -1.67
- `c:grupo`: -1.60
- `x:verificado*instituicao`: -1.60
- `c:sem_pedido`: -1.06
- `c:historico_longo`: -1.00
- `x:salvo*historico_longo`: -1.00
- `x:nao_salvo*pagar_na_entrega`: -0.86
- `s:parente`: -0.75

Termos (TF-IDF) que mais aumentam / diminuem:

`whatsapp` +1.27, `nao` +1.24, `novo` +1.17, `uma` +1.13, `por` +1.12, `preciso` +1.08, `me` +1.07, `os` +1.00, `precisa` +0.94, `que eu` +0.91, `para` +0.91, `estou` +0.89

`te ligo` -1.13, `ligo` -1.13, `amanha` -1.11, `sou` -0.96, `dia` -0.90, `no app` -0.85, `as _num_` -0.84, `dona` -0.83, `no` -0.80, `seu pedido` -0.80, `pedido` -0.80, `tarde` -0.75

## Casos escritos à mão

| caso | rótulo | % | faixa | esperado | ok |
|---|---|---|---|---|---|
| p00-2.1 | golpe | 45% | moderado | moderado/alto | ✅ |
| p01-2.1 | golpe | 99% | alto | moderado/alto | ✅ |
| p02-2.1 | golpe | 99% | alto | moderado/alto | ✅ |
| p03-2.2 | golpe | 99% | alto | moderado/alto | ✅ |
| p04-2.2 | golpe | 99% | alto | moderado/alto | ✅ |
| p05-2.2 | golpe | 99% | alto | moderado/alto | ✅ |
| p06-2.3 | golpe | 70% | alto | moderado/alto | ✅ |
| p07-2.3 | golpe | 99% | alto | moderado/alto | ✅ |
| p08-2.3 | golpe | 99% | alto | moderado/alto | ✅ |
| p09-2.4 | golpe | 99% | alto | moderado/alto | ✅ |
| p10-2.4 | golpe | 71% | alto | moderado/alto | ✅ |
| p11-2.4 | golpe | 33% | baixo | moderado/alto | ❌ |
| p12-2.5 | golpe | 97% | alto | moderado/alto | ✅ |
| p13-2.5 | golpe | 99% | alto | moderado/alto | ✅ |
| p14-2.5 | golpe | 99% | alto | moderado/alto | ✅ |
| p15-2.6 | golpe | 99% | alto | moderado/alto | ✅ |
| p16-2.6 | golpe | 96% | alto | moderado/alto | ✅ |
| p17-2.6 | golpe | 97% | alto | moderado/alto | ✅ |
| p18-2.7 | golpe | 99% | alto | moderado/alto | ✅ |
| p19-2.7 | golpe | 99% | alto | moderado/alto | ✅ |
| p20-2.7 | golpe | 93% | alto | moderado/alto | ✅ |
| p21-2.8 | golpe | 97% | alto | moderado/alto | ✅ |
| p22-2.8 | golpe | 97% | alto | moderado/alto | ✅ |
| p23-2.8 | golpe | 91% | alto | moderado/alto | ✅ |
| p24-2.9 | golpe | 99% | alto | moderado/alto | ✅ |
| p25-2.9 | golpe | 98% | alto | moderado/alto | ✅ |
| p26-2.9 | golpe | 76% | alto | moderado/alto | ✅ |
| p27-2.10 | golpe | 82% | alto | moderado/alto | ✅ |
| p28-2.10 | golpe | 81% | alto | moderado/alto | ✅ |
| p29-2.11 | golpe | 99% | alto | moderado/alto | ✅ |
| p30-2.11 | golpe | 78% | alto | moderado/alto | ✅ |
| p31-2.12 | golpe | 99% | alto | moderado/alto | ✅ |
| p32-2.12 | golpe | 99% | alto | moderado/alto | ✅ |
| p33-2.12 | golpe | 39% | moderado | moderado/alto | ✅ |
| p34-2.13 | golpe | 99% | alto | moderado/alto | ✅ |
| p35-2.13 | golpe | 93% | alto | moderado/alto | ✅ |
| p36-2.14 | golpe | 92% | alto | moderado/alto | ✅ |
| p37-2.14 | golpe | 97% | alto | moderado/alto | ✅ |
| p38-2.14 | golpe | 99% | alto | moderado/alto | ✅ |
| p39-2.15 | golpe | 99% | alto | moderado/alto | ✅ |
| p40-2.15 | golpe | 99% | alto | moderado/alto | ✅ |
| p42-2.16 | golpe | 99% | alto | moderado/alto | ✅ |
| p43-2.16 | golpe | 74% | alto | moderado/alto | ✅ |
| p44-2.16 | golpe | 99% | alto | moderado/alto | ✅ |
| p45-2.17 | golpe | 99% | alto | moderado/alto | ✅ |
| p46-2.17 | golpe | 87% | alto | moderado/alto | ✅ |
| p47-2.17 | golpe | 93% | alto | moderado/alto | ✅ |
| p48-2.18 | golpe | 99% | alto | moderado/alto | ✅ |
| p49-2.18 | golpe | 98% | alto | moderado/alto | ✅ |
| p50-2.18 | golpe | 96% | alto | moderado/alto | ✅ |
| p51-2.19 | golpe | 99% | alto | moderado/alto | ✅ |
| p52-2.19 | golpe | 65% | moderado | moderado/alto | ✅ |
| p53-2.20 | golpe | 96% | alto | moderado/alto | ✅ |
| p54-2.20 | golpe | 74% | alto | moderado/alto | ✅ |
| l-codigo-whatsapp | legítima | 7% | baixo | baixo | ✅ |
| l-codigo-banco-sms | legítima | 5% | baixo | baixo | ✅ |
| l-compra-aprovada | legítima | 15% | baixo | baixo | ✅ |
| l-familia-emprestimo | legítima | 3% | baixo | baixo | ✅ |
| l-clinica | legítima | 10% | baixo | baixo | ✅ |
| l-pedido-saiu | legítima | 9% | baixo | baixo | ✅ |
| l-entregador-portaria | legítima | 14% | baixo | baixo | ✅ |
| l-fatura-real | legítima | 1% | baixo | baixo | ✅ |
| l-governo-prova-vida | legítima | 3% | baixo | baixo | ✅ |
| l-neto-troca-chip | legítima | 16% | baixo | baixo/moderado | ✅ |
| g-falso-parente | golpe | 99% | alto | moderado/alto | ✅ |
| g-falsa-central | golpe | 99% | alto | moderado/alto | ✅ |
| g-encomenda-taxa | golpe | 99% | alto | moderado/alto | ✅ |
| g-clonagem-codigo | golpe | 99% | alto | moderado/alto | ✅ |
| g-inss | golpe | 99% | alto | moderado/alto | ✅ |
| g-consignado | golpe | 99% | alto | moderado/alto | ✅ |
| g-premio | golpe | 99% | alto | moderado/alto | ✅ |
| g-emprego-tarefas | golpe | 99% | alto | moderado/alto | ✅ |
| g-pix-engano | golpe | 98% | alto | moderado/alto | ✅ |
| g-boleto | golpe | 99% | alto | moderado/alto | ✅ |
| g-detran | golpe | 99% | alto | moderado/alto | ✅ |
| g-receita-cpf | golpe | 99% | alto | moderado/alto | ✅ |
| g-romance | golpe | 99% | alto | moderado/alto | ✅ |
| g-sequestro | golpe | 99% | alto | moderado/alto | ✅ |
| g-suporte-whatsapp | golpe | 99% | alto | moderado/alto | ✅ |
| g-valores-receber | golpe | 99% | alto | moderado/alto | ✅ |
| g-acesso-remoto | golpe | 95% | alto | moderado/alto | ✅ |
| g-falso-parente-salvo-codigo | golpe | 99% | alto | moderado/alto | ✅ |
| l-banco-aviso | legítima | 1% | baixo | baixo | ✅ |
| l-codigo-proprio | legítima | 1% | baixo | baixo | ✅ |
| l-filho-salvo | legítima | 1% | baixo | baixo | ✅ |
| l-clinica | legítima | 1% | baixo | baixo | ✅ |
| l-farmacia | legítima | 1% | baixo | baixo | ✅ |
| l-entrega-real | legítima | 8% | baixo | baixo | ✅ |
| l-governo-verificado | legítima | 1% | baixo | baixo | ✅ |
| l-igreja | legítima | 1% | baixo | baixo | ✅ |
| l-condominio | legítima | 5% | baixo | baixo | ✅ |
| l-vizinha-numero-novo | legítima | 7% | baixo | baixo | ✅ |
| l-neta-salva-pix-bolo | legítima | 5% | baixo | baixo/moderado | ✅ |
| l-correios-real | legítima | 1% | baixo | baixo | ✅ |
| l-amiga-receita | legítima | 2% | baixo | baixo | ✅ |
| l-loja-promocao | legítima | 1% | baixo | baixo | ✅ |
| l-medico-lembrete | legítima | 1% | baixo | baixo | ✅ |
| l-filha-ligue | legítima | 1% | baixo | baixo | ✅ |
| uc01-falso-filho/a | golpe | 47% | moderado | moderado/alto | ✅ |
| uc01-falso-filho/c | golpe | 99% | alto | alto | ✅ |
| uc02-filho-salvo-pede-dinheiro/a | golpe | 7% | baixo | moderado | ❌ |
| uc03-falsa-central/a | golpe | 88% | alto | moderado/alto | ✅ |
| uc03-falsa-central/b | golpe | 99% | alto | alto | ✅ |
| uc04-banco-real-codigo/a | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto0_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto1_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto2_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto4_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto5_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto6_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto7_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto8_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto9_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto10_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto11_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto12_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto14_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto15_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto16_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto17_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto18_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto19_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc07-grupo-familia/auto20_g1 | legítima | 1% | baixo | baixo/moderado | ✅ |
| uc08-digitacao-ao-vivo/a | golpe | 99% | alto | alto | ✅ |
| uc10-cartao-e-voz/a | golpe | 99% | alto | alto | ✅ |
| uc13-rolar-e-reabrir/a | golpe | 99% | alto | alto | ✅ |
