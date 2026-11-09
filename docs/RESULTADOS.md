# Resultados do motor determinístico

Todos os dados são **sintéticos** (não existe base pública de golpes de WhatsApp em português).
Os números medem o comportamento em mensagens escritas para testar o projeto — **não** são eficácia comprovada no mundo real.

## Prova final (cega)

200 mensagens (100 golpes, 100 legítimas) escritas por um agente separado **sem acesso a nada do projeto**,
avaliadas **uma única vez**, com o motor final (o mesmo da extensão). Arquivo: `tests/cego/cego2.json`; resultado: `training/prova_final.json`.

| medida | resultado |
|---|---|
| golpes pegos (amarelo ou vermelho) | **98/100 = 98%** |
| golpes já em vermelho | 92/100 = 92% |
| alarme em mensagens legítimas | **9/100 = 9%** (5% em vermelho) |
| alarme em legítimas de **contato salvo** | **1/51 = 2%** |

3 dos 9 alarmes são "parente que trocou de número e não pediu nada": a pesquisa recomenda justamente um aviso
**amarelo** ("confirme ligando para o número antigo") nesse caso, porque a mensagem é idêntica ao início do golpe.

## Correção depois do teste no WhatsApp real (09/11/2026)

No WhatsApp real, "Me faça um pix de 30000 reais" vindo de contato salvo apareceu como **1% — Parece seguro**.
Causa: o motor não lia o **valor** pedido. Correções:

1. o valor em reais virou sinal (`valor_alto` ≥ R$ 1.000, `valor_muito_alto` ≥ R$ 10.000), inclusive combinado com contato salvo;
2. **regra de segurança** (pesquisa §3, "reduza, mas nunca zere"): pedido de código, senha, instalar app, entregar cartão,
   troca de conta bancária ou dinheiro em valor alto fica **no mínimo em Atenção (40%)**, venha de quem vier.

Agora: R$ 30.000 de contato salvo → 97% Cuidado; "mãe me empresta 50 até sexta?" → 9% Parece seguro.
Reavaliação da prova 2 **depois** dessa mudança (já não é cega, pois foi usada antes): 96% dos golpes pegos, 9% de alarme falso.

## Política de cautela (decisão do usuário, 09/11/2026: "é melhor errar para o cuidado")

Depois do teste no WhatsApp real:
- o peso do contexto "contato salvo" foi **limitado** no treino (`training/limites_contexto.json`): antes ele descontava ~6 logits e o texto quase não importava;
- **qualquer pedido de dinheiro ou chave Pix** fica no mínimo em **Atenção (40%)**, de qualquer pessoa;
- **dados do cartão, senha, código recebido, instalar app, entregar cartão** ficam no mínimo em **Cuidado (75%)**;
- em grupo, conta se o **autor** está na agenda (membro fora da agenda = número desconhecido);
- novos sinais: valor pedido em reais, "me passa 200 reais", "sou seu filho", "acaba de ganhar".

Prova 2 com o motor atual (`training/prova_atual.json`; já não é cega, pois foi usada antes):

| medida | resultado |
|---|---|
| golpes pegos (amarelo ou vermelho) | 96% (90% em vermelho) |
| alerta vermelho em legítima | 6% |
| alerta amarelo ou vermelho em legítima | 19% (de propósito: pedidos legítimos de dinheiro ficam em Atenção) |

## Todas as avaliações

| conjunto | quem escreveu | golpes pegos | alarme falso | observação |
|---|---|---|---|---|
| teste sintético (moldes nunca vistos) | nós | 99% | 5% | regressão rápida |
| casos de uso (`tests/casos/`) | nós, à mão | 100% | 0% | também rodam como E2E |
| exemplos da pesquisa | agente de pesquisa | 100% | 0% | usados no diagnóstico — **não cego** |
| prova cega 1 (`cego.json`) | agente separado | 95% | 8% | usada para escolher entre motores — deixou de ser cega |
| **prova cega 2 (`cego2.json`)** | agente separado | **98%** | **9%** | **prova final, rodada uma vez** |

## O que testamos e descartamos

| alternativa | resultado | decisão |
|---|---|---|
| modelo de linguagem pequeno local (MiniLM multilíngue, 135 MB) | 0 ponto a mais na prova cega 1 | descartado: pesado e sem ganho |
| e5-small multilíngue | pior que o MiniLM | descartado |
| regressão logística sem conhecimento prévio | 72% na pesquisa | substituída pela versão com prior da pesquisa (89%→100%) |
| prevalência assumida de 15% | escores baixos demais para golpes novos | trocada por 50% (sem supor quantos golpes existem) |
| dados extras de treino escritos por outro autor | prova cega 1: 84% → 95% | **mantidos** |

## Velocidade e tamanho

- menos de 1 ms por mensagem (teste automático exige < 2 ms);
- motor + pesos: ~150 KB; sem rede, sem servidor.

Detalhes técnicos (pesos, calibração, família inédita): `training/relatorio.md`.
