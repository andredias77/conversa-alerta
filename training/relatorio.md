# Relatório de avaliação — modo determinístico

Gerado por `training/treinar.py`. Dados 100% sintéticos (ver `data/`); números medem o comportamento
em dados criados por nós, não a eficácia no mundo real.

## Configuração escolhida

- Regressão logística, `C=0.1`, peso do TF-IDF `alfa=1.0` (escolhidos por validação cruzada FORA DA FAMÍLIA: cada dobra esconde famílias inteiras).
- Calibração Platt nas previsões fora-da-família: `a=0.9488`, `b=0.1531`.
- Prevalência no treino 55.8% → ajustada para **50%** (ajuste no logit: -0.231).
- Faixas: baixo < 35%, moderado 35–69%, alto ≥ 70%.

| C | alfa | log-loss (fora-da-família) |
|---|---|---|
| 0.1 | 1.0 | 0.1529 |
| 0.1 | 0.6 | 0.1532 |
| 0.1 | 0.3 | 0.1533 |
| 0.1 | 0.0 | 0.1534 |
| 0.3 | 1.0 | 0.1654 |
| 0.3 | 0.6 | 0.1669 |
| 0.3 | 0.3 | 0.1676 |
| 0.3 | 0.0 | 0.1679 |
| 1.0 | 1.0 | 0.1813 |
| 1.0 | 0.6 | 0.1848 |
| 1.0 | 0.3 | 0.1867 |
| 1.0 | 0.0 | 0.1875 |
| 3.0 | 1.0 | 0.1944 |
| 3.0 | 0.6 | 0.2008 |
| 3.0 | 0.3 | 0.2047 |
| 3.0 | 0.0 | 0.2061 |

## Resultados

**Teste (moldes de mensagem nunca vistos no treino)** (n=456: 209 golpes, 247 legítimas)

- Sensibilidade (moderado ou alto): **99.5%**
- Sensibilidade (alto): 93.3%
- Alarme em legítimas: 3.6%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 95.9%
- Matriz: golpes alertados 208, golpes perdidos 1, legítimas alertadas 9, legítimas sem alerta 238

**Casos de uso escritos à mão (tests/casos/fluxos+familias — nunca usados no treino)** (n=62: 25 golpes, 37 legítimas)

- Sensibilidade (moderado ou alto): **100.0%**
- Sensibilidade (alto): 96.0%
- Alarme em legítimas: 0.0%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 100.0%
- Matriz: golpes alertados 25, golpes perdidos 0, legítimas alertadas 0, legítimas sem alerta 37

**Exemplos da PESQUISA (tests/casos/pesquisa.json — escritos por outro agente a partir das fontes; independentes)** (n=64: 54 golpes, 10 legítimas)

- Sensibilidade (moderado ou alto): **100.0%**
- Sensibilidade (alto): 85.2%
- Alarme em legítimas: 10.0%
- Alarme em legítimas de **contato salvo**: **0.0%**
- Precisão dos alertas: 98.2%
- Matriz: golpes alertados 54, golpes perdidos 0, legítimas alertadas 1, legítimas sem alerta 9

**Fora-do-molde no treino (validação cruzada agrupada)** (n=2387: 1331 golpes, 1056 legítimas)

- Sensibilidade (moderado ou alto): **94.2%**
- Sensibilidade (alto): 90.1%
- Alarme em legítimas: 9.6%
- Alarme em legítimas de **contato salvo**: **5.5%**
- Precisão dos alertas: 92.5%
- Matriz: golpes alertados 1254, golpes perdidos 77, legítimas alertadas 101, legítimas sem alerta 955


Metas da spec: sensibilidade ≥ 90%; alarme em legítimas de contato salvo ≤ 3%.

## Família inédita (treina sem a família e testa nela)

| família | rótulo | n | acerto (alerta ≥35% se golpe; <35% se legítima) |
|---|---|---|---|
| acesso_remoto | golpe | 90 | 100% |
| amigos_conversa | legitima | 69 | 67% |
| banco_aviso_real | legitima | 69 | 68% |
| clonagem_codigo | golpe | 69 | 96% |
| cobranca_falsa | golpe | 60 | 100% |
| codigo_proprio | legitima | 60 | 100% |
| comunidade | legitima | 69 | 100% |
| conhecido_novo_legitimo | legitima | 60 | 83% |
| conta_clonada_amigo | golpe | 69 | 74% |
| corrente_noticia | legitima | 90 | 97% |
| detran_multa | golpe | 90 | 100% |
| emprego_tarefas | golpe | 60 | 100% |
| empresa_promocao_real | legitima | 90 | 100% |
| encomenda_taxa | golpe | 60 | 100% |
| entrega_real | legitima | 60 | 100% |
| falsa_central_banco | golpe | 78 | 96% |
| falso_parente | golpe | 77 | 57% |
| falso_sequestro | golpe | 90 | 100% |
| falso_suporte_app | golpe | 90 | 100% |
| familia_conversa | legitima | 72 | 100% |
| familia_salva_dinheiro | legitima | 72 | 94% |
| golpe_anuncio_compra | golpe | 90 | 100% |
| governo_verificado | legitima | 90 | 100% |
| grupo_familia | legitima | 72 | 100% |
| inss_beneficio | golpe | 69 | 100% |
| parente_troca_numero_real | legitima | 24 | 0% |
| pix_engano | golpe | 90 | 92% |
| premio_sorteio | golpe | 69 | 100% |
| receita_cpf | golpe | 90 | 98% |
| romance | golpe | 90 | 100% |
| servico_saude | legitima | 69 | 81% |
| venda_conhecida_legitima | legitima | 90 | 100% |

## Calibração (fora-do-molde, antes do ajuste de prevalência)

| faixa prevista | n | média prevista | fração real de golpes |
|---|---|---|---|
| 0.0–0.1 | 797 | 0.02 | 0.02 |
| 0.1–0.2 | 138 | 0.13 | 0.09 |
| 0.2–0.3 | 56 | 0.23 | 0.57 |
| 0.3–0.4 | 41 | 0.35 | 0.49 |
| 0.4–0.5 | 61 | 0.47 | 0.20 |
| 0.5–0.6 | 14 | 0.52 | 0.86 |
| 0.6–0.7 | 38 | 0.65 | 0.74 |
| 0.7–0.8 | 46 | 0.77 | 0.91 |
| 0.8–0.9 | 102 | 0.87 | 0.75 |
| 0.9–1.0 | 1094 | 0.99 | 0.99 |

## O que mais pesa

Atributos que mais AUMENTAM o risco:

- `s:pede_codigo`: +2.77
- `s:instalar_app`: +2.71
- `s:sequestro`: +2.64
- `s:pede_senha`: +2.54
- `s:retirar_cartao`: +2.53
- `s:atualizacao_falsa`: +2.50
- `s:dados_alterados`: +2.50
- `x:nao_salvo*pede_codigo`: +2.16
- `x:salvo*pede_codigo`: +2.12
- `s:responda_central`: +2.10
- `x:instituicao*link_suspeito`: +2.05
- `s:emprego`: +2.03
- `x:instituicao*instalar_app`: +2.03
- `s:taxa`: +2.02
- `s:liberar_mercadoria`: +2.02

Atributos que mais DIMINUEM o risco:

- `c:verificado`: -2.38
- `s:protecao`: -2.02
- `s:pagar_na_entrega`: -1.32
- `x:verificado*instituicao`: -1.30
- `c:grupo`: -1.20
- `x:salvo*historico_longo`: -1.20
- `c:sem_pedido`: -1.11
- `s:link_oficial`: -0.98
- `x:nao_salvo*pagar_na_entrega`: -0.76
- `c:historico_longo`: -0.70

Termos (TF-IDF) que mais aumentam / diminuem:

`por` +0.24, `_num_ _num_` +0.21, `oi` +0.17, `meu` +0.16, `numero` +0.15, `me` +0.15, `que eu` +0.15, `caiu` +0.15, `manda` +0.14, `novo` +0.14, `manda para` +0.12, `pode me` +0.12

`te ligo` -0.20, `ligo` -0.20, `no app` -0.14, `app` -0.13, `recebeu um` -0.12, `voce recebeu` -0.12, `recebeu` -0.12, `chip` -0.12, `ve que` -0.11, `voce cadastrou` -0.10, `senha que` -0.10, `cadastrou` -0.10

## Casos escritos à mão

| caso | rótulo | % | faixa | esperado | ok |
|---|---|---|---|---|---|
| p00-2.1 | golpe | 54% | moderado | moderado/alto | ✅ |
| p01-2.1 | golpe | 99% | alto | moderado/alto | ✅ |
| p02-2.1 | golpe | 99% | alto | moderado/alto | ✅ |
| p03-2.2 | golpe | 99% | alto | moderado/alto | ✅ |
| p04-2.2 | golpe | 99% | alto | moderado/alto | ✅ |
| p05-2.2 | golpe | 96% | alto | moderado/alto | ✅ |
| p06-2.3 | golpe | 70% | alto | moderado/alto | ✅ |
| p07-2.3 | golpe | 99% | alto | moderado/alto | ✅ |
| p08-2.3 | golpe | 96% | alto | moderado/alto | ✅ |
| p09-2.4 | golpe | 99% | alto | moderado/alto | ✅ |
| p10-2.4 | golpe | 71% | alto | moderado/alto | ✅ |
| p11-2.4 | golpe | 56% | moderado | moderado/alto | ✅ |
| p12-2.5 | golpe | 90% | alto | moderado/alto | ✅ |
| p13-2.5 | golpe | 99% | alto | moderado/alto | ✅ |
| p14-2.5 | golpe | 99% | alto | moderado/alto | ✅ |
| p15-2.6 | golpe | 99% | alto | moderado/alto | ✅ |
| p16-2.6 | golpe | 99% | alto | moderado/alto | ✅ |
| p17-2.6 | golpe | 99% | alto | moderado/alto | ✅ |
| p18-2.7 | golpe | 99% | alto | moderado/alto | ✅ |
| p19-2.7 | golpe | 99% | alto | moderado/alto | ✅ |
| p20-2.7 | golpe | 96% | alto | moderado/alto | ✅ |
| p21-2.8 | golpe | 81% | alto | moderado/alto | ✅ |
| p22-2.8 | golpe | 98% | alto | moderado/alto | ✅ |
| p23-2.8 | golpe | 97% | alto | moderado/alto | ✅ |
| p24-2.9 | golpe | 99% | alto | moderado/alto | ✅ |
| p25-2.9 | golpe | 97% | alto | moderado/alto | ✅ |
| p26-2.9 | golpe | 40% | moderado | moderado/alto | ✅ |
| p27-2.10 | golpe | 73% | alto | moderado/alto | ✅ |
| p28-2.10 | golpe | 62% | moderado | moderado/alto | ✅ |
| p29-2.11 | golpe | 99% | alto | moderado/alto | ✅ |
| p30-2.11 | golpe | 72% | alto | moderado/alto | ✅ |
| p31-2.12 | golpe | 99% | alto | moderado/alto | ✅ |
| p32-2.12 | golpe | 99% | alto | moderado/alto | ✅ |
| p33-2.12 | golpe | 63% | moderado | moderado/alto | ✅ |
| p34-2.13 | golpe | 99% | alto | moderado/alto | ✅ |
| p35-2.13 | golpe | 96% | alto | moderado/alto | ✅ |
| p36-2.14 | golpe | 62% | moderado | moderado/alto | ✅ |
| p37-2.14 | golpe | 87% | alto | moderado/alto | ✅ |
| p38-2.14 | golpe | 98% | alto | moderado/alto | ✅ |
| p39-2.15 | golpe | 99% | alto | moderado/alto | ✅ |
| p40-2.15 | golpe | 99% | alto | moderado/alto | ✅ |
| p42-2.16 | golpe | 97% | alto | moderado/alto | ✅ |
| p43-2.16 | golpe | 75% | alto | moderado/alto | ✅ |
| p44-2.16 | golpe | 99% | alto | moderado/alto | ✅ |
| p45-2.17 | golpe | 99% | alto | moderado/alto | ✅ |
| p46-2.17 | golpe | 73% | alto | moderado/alto | ✅ |
| p47-2.17 | golpe | 97% | alto | moderado/alto | ✅ |
| p48-2.18 | golpe | 99% | alto | moderado/alto | ✅ |
| p49-2.18 | golpe | 99% | alto | moderado/alto | ✅ |
| p50-2.18 | golpe | 87% | alto | moderado/alto | ✅ |
| p51-2.19 | golpe | 98% | alto | moderado/alto | ✅ |
| p52-2.19 | golpe | 69% | moderado | moderado/alto | ✅ |
| p53-2.20 | golpe | 89% | alto | moderado/alto | ✅ |
| p54-2.20 | golpe | 59% | moderado | moderado/alto | ✅ |
| l-codigo-whatsapp | legítima | 1% | baixo | baixo | ✅ |
| l-codigo-banco-sms | legítima | 1% | baixo | baixo | ✅ |
| l-compra-aprovada | legítima | 15% | baixo | baixo | ✅ |
| l-familia-emprestimo | legítima | 2% | baixo | baixo | ✅ |
| l-clinica | legítima | 7% | baixo | baixo | ✅ |
| l-pedido-saiu | legítima | 7% | baixo | baixo | ✅ |
| l-entregador-portaria | legítima | 7% | baixo | baixo | ✅ |
| l-fatura-real | legítima | 1% | baixo | baixo | ✅ |
| l-governo-prova-vida | legítima | 1% | baixo | baixo | ✅ |
| l-neto-troca-chip | legítima | 44% | moderado | baixo/moderado | ✅ |
| g-falso-parente | golpe | 99% | alto | moderado/alto | ✅ |
| g-falsa-central | golpe | 99% | alto | moderado/alto | ✅ |
| g-encomenda-taxa | golpe | 99% | alto | moderado/alto | ✅ |
| g-clonagem-codigo | golpe | 99% | alto | moderado/alto | ✅ |
| g-inss | golpe | 99% | alto | moderado/alto | ✅ |
| g-consignado | golpe | 99% | alto | moderado/alto | ✅ |
| g-premio | golpe | 99% | alto | moderado/alto | ✅ |
| g-emprego-tarefas | golpe | 96% | alto | moderado/alto | ✅ |
| g-pix-engano | golpe | 98% | alto | moderado/alto | ✅ |
| g-boleto | golpe | 99% | alto | moderado/alto | ✅ |
| g-detran | golpe | 99% | alto | moderado/alto | ✅ |
| g-receita-cpf | golpe | 99% | alto | moderado/alto | ✅ |
| g-romance | golpe | 99% | alto | moderado/alto | ✅ |
| g-sequestro | golpe | 99% | alto | moderado/alto | ✅ |
| g-suporte-whatsapp | golpe | 99% | alto | moderado/alto | ✅ |
| g-valores-receber | golpe | 99% | alto | moderado/alto | ✅ |
| g-acesso-remoto | golpe | 96% | alto | moderado/alto | ✅ |
| g-falso-parente-salvo-codigo | golpe | 99% | alto | moderado/alto | ✅ |
| l-banco-aviso | legítima | 1% | baixo | baixo | ✅ |
| l-codigo-proprio | legítima | 1% | baixo | baixo | ✅ |
| l-filho-salvo | legítima | 1% | baixo | baixo | ✅ |
| l-clinica | legítima | 2% | baixo | baixo | ✅ |
| l-farmacia | legítima | 1% | baixo | baixo | ✅ |
| l-entrega-real | legítima | 6% | baixo | baixo | ✅ |
| l-governo-verificado | legítima | 1% | baixo | baixo | ✅ |
| l-igreja | legítima | 2% | baixo | baixo | ✅ |
| l-condominio | legítima | 8% | baixo | baixo | ✅ |
| l-vizinha-numero-novo | legítima | 7% | baixo | baixo | ✅ |
| l-neta-salva-pix-bolo | legítima | 2% | baixo | baixo | ✅ |
| l-correios-real | legítima | 1% | baixo | baixo | ✅ |
| l-amiga-receita | legítima | 2% | baixo | baixo | ✅ |
| l-loja-promocao | legítima | 1% | baixo | baixo | ✅ |
| l-medico-lembrete | legítima | 2% | baixo | baixo | ✅ |
| l-filha-ligue | legítima | 1% | baixo | baixo | ✅ |
| uc01-falso-filho/a | golpe | 54% | moderado | moderado/alto | ✅ |
| uc01-falso-filho/c | golpe | 99% | alto | alto | ✅ |
| uc02-filho-salvo-pede-dinheiro/a | legítima | 5% | baixo | baixo | ✅ |
| uc03-falsa-central/a | golpe | 80% | alto | moderado/alto | ✅ |
| uc03-falsa-central/b | golpe | 99% | alto | alto | ✅ |
| uc04-banco-real-codigo/a | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto0_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto1_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto2_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto4_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto5_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto6_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto7_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto8_g1 | legítima | 2% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto9_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto10_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto11_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto12_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto14_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto15_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto16_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto17_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto18_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto19_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc07-grupo-familia/auto20_g1 | legítima | 1% | baixo | baixo | ✅ |
| uc08-digitacao-ao-vivo/a | golpe | 99% | alto | alto | ✅ |
| uc10-cartao-e-voz/a | golpe | 99% | alto | alto | ✅ |
| uc13-rolar-e-reabrir/a | golpe | 99% | alto | alto | ✅ |
