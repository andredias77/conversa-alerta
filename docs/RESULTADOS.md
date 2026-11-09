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
