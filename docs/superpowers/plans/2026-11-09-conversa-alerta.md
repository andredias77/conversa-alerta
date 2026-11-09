# Conversa Alerta — Plano de Implementação

> **Atualização (2026-11-09, decisão do usuário): o modo IA (Jev) foi REMOVIDO do escopo.** O projeto é 100% determinístico. Tudo o que fala de Jev, modo IA, orçamento Jev e servidor Jev falso fica só como histórico e não deve ser construído. Os casos de uso 11 e 14 saíram. O vídeo mostra só o modo determinístico.


> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (execução nativa nesta sessão). Steps usam checkbox.

**Goal:** Extensão Chrome que mostra % de golpe em cada mensagem recebida no WhatsApp Web (modos Grátis determinístico e IA/Jev), com simulador local, dados sintéticos, avaliação e vídeo de demonstração.

**Architecture:** `engine/` (ES modules puros) faz TODA a extração de atributos e a inferência; o treino em Python só ajusta a regressão logística sobre a matriz que o próprio `engine` gerou (paridade garantida por construção). A extensão (MV3) importa o `engine` via `import(chrome.runtime.getURL(...))`. O simulador imita a estrutura de DOM do WhatsApp Web, então o mesmo adaptador roda nos dois. E2E de casos de uso (Playwright + extensão carregada + simulador) guiam o desenvolvimento.

**Tech Stack:** Node 20 (node:test, Playwright), JS puro, Python 3.12 + scikit-learn 1.9, HyperFrames + OpenAI TTS (vídeo).

**Spec:** `docs/superpowers/specs/2026-11-09-conversa-alerta-design.md`

## Global Constraints

- Português do Brasil em toda a UI; fonte ≥ 18px no cartão; cor sempre acompanhada de texto.
- Faixas: alto ≥ 70%, moderado 35–69%, baixo < 35%.
- Metas: sensibilidade (moderado+alto) ≥ 90% no teste; alarme (≥ 35%) ≤ 3% em legítimas de contato salvo.
- Modo IA: erro → "Não foi possível analisar"; nunca cair para o modo Grátis.
- Jev: orçamento total US$ 0,20 (teto por tokens, conservador US$ 2/M tokens de entrada → 90.000 tokens a 90%); testes automáticos só com Jev falso.
- Vídeo: US$ 1,00 de TTS; 1080×1920; < 16 MB.
- Sem marca/logo do WhatsApp no simulador.

## Review Focus

1. Mensagem muito longa / só emoji / vazia → selo baixo, sem erro. (Task 2 testes unitários de `analisar`.)
2. Mesma mensagem re-renderizada pelo DOM (rolagem, reabrir conversa) → um único selo. (Caso de uso 13.)
3. Contato salvo cujo nome contém dígitos ("Ana 2") não pode ser tratado como número. (Task 4 teste do adaptador.)
4. Mensagens de grupo: remetente é o autor do `data-pre-plain-text`, não o nome do grupo. (Task 4.)
5. Chave Jev ausente/consentimento ausente → selo explica "Ative o modo IA nas opções". (Task 6.)

---

### Task 1: Esqueleto + casos de uso E2E (falhando)

**Files:** `package.json`, `tests/casos/*.json`, `tests/e2e/casos.spec.mjs`, `tests/e2e/ambiente.mjs`, `tests/servidor.mjs`, `playwright.config.mjs`

- [ ] Casos de uso 1–14 da spec §8.1 como JSON (`{nome, modo, contato, passos, esperado}`).
- [ ] Runner E2E único: sobe `tests/servidor.mjs` (estático, porta 4173) e o Jev falso (porta 4174), abre Chromium persistente com `--load-extension=extension`, configura modo via `chrome.storage` pelo service worker, toca os passos pela API `window.simulador` e confere atributos do selo (`data-porcentagem`, `data-faixa`) e o texto do cartão.
- [ ] Rodar: `npx playwright test` → FAIL (nada existe).

### Task 2: Engine determinístico

**Files:** `engine/normalizar.js`, `engine/sinais.js`, `engine/contexto.js`, `engine/features.js`, `engine/modelo.js`, `engine/faixas.js`, `engine/analisar.js`, `engine/index.js`, `tests/unit/*.test.mjs`

**Interfaces (produz):**
- `normalizar(texto: string) -> string` (minúsculas, sem acento, espaços colapsados, URLs preservadas).
- `detectarSinais(textoNorm) -> Set<string>` com ids de `SINAIS` (`{id, padroes: RegExp[], motivo, orientacao, peso_explicacao}`).
- `extrairAtributos(entrada, vocab?) -> {nomes: string[], valores: Map<string,number>}`; `entrada = {texto, contato:{nome, numero, salvo, verificado, grupo}, historico:[{de:'outro'|'eu', texto}]}`.
- `pontuar(entrada, modelo) -> {probabilidade, contribuicoes}`; `faixaDe(pct) -> 'baixo'|'moderado'|'alto'`.
- `analisarGratis(entrada, modelo) -> {porcentagem:int, faixa, motivos:string[≤3], orientacao:string}`.
- [ ] Testes unitários por sinal (positivos e negativos, inclusive "não compartilhe este código"), contexto, memória da conversa, entradas vazias/emoji/longas.

### Task 3: Dados sintéticos + treino + avaliação

**Files:** `data/gerar.mjs`, `data/familias/*.mjs`, `data/mensagens.jsonl`, `training/extrair.mjs`, `training/treinar.py`, `training/relatorio.md`, `engine/model.json`, `tests/unit/paridade.test.mjs`

- [ ] Gerador determinístico (seed fixa) com templates por família (≥16 golpes, ≥14 legítimas difíceis), variações (sem acento, erros, abreviações, emojis), conversas multi-mensagem. Alvo ~2.000 itens.
- [ ] `extrair.mjs`: divide por família/template (treino/val/teste + família inédita), constrói vocabulário TF-IDF no treino, escreve matrizes.
- [ ] `treinar.py`: LR (class_weight balanced, C via validação), ajuste de prior para 15%, limiares conferidos, métricas, `relatorio.md`; escreve `engine/model.json`. Teste Python falha se metas não forem atingidas.
- [ ] `paridade.test.mjs`: probabilidades JS == Python (< 1e-6) para o conjunto de teste.

### Task 4: Simulador (harness)

**Files:** `simulator/index.html`, `simulator/app.js`, `simulator/estilo.css`, `simulator/cenarios.js`, `data/cenarios.json`

- [ ] DOM compatível: `#main header span[title]`, linhas `div[role=row] > div[data-id]` com classe `message-in|message-out`, `.copyable-text[data-pre-plain-text]`, `span.selectable-text`. Ícone verificado `span[data-icon=verified]`; grupo `@g.us` no `data-id`.
- [ ] API `window.simulador`: `abrirConversa(id)`, `receber(texto, opts)`, `enviar(texto)`, `tocarCenario(id)`, `proximo()`, `novoContato({nome?, numero, salvo})`.
- [ ] Painel do apresentador: cenários (próxima/auto), digitar como o outro lado, contato salvo/desconhecido, modo Grátis/IA, painel "Por quê?" com contribuições.

### Task 5: Extensão modo Grátis

**Files:** `extension/manifest.json`, `extension/conteudo.js`, `extension/adaptador.js`, `extension/selo.js`, `extension/opcoes.html|js`, `extension/fundo.js`

- [ ] Adaptador (`lerMensagem(elemento) -> entrada`, `ehNumero(nome)`), selo em Shadow DOM, cartão, leitura em voz alta, dedupe por `data-id`, ponte `postMessage` com o simulador (somente localhost).
- [ ] E2E casos 1–10, 12, 13 no modo Grátis passam.

### Task 6: Modo IA (Jev)

**Files:** `engine/jev.js`, `extension/fundo.js`, `tests/jev-falso.mjs`, `training/jev_avaliar.mjs`, `training/jev_ledger.jsonl`

- [ ] `montarPedidoJev(entrada) -> body` (1 requisição: `golpe` + Nouls de motivos), `lerRespostaJev(resp) -> resultado`, `Orcamento` com teto de tokens.
- [ ] Service worker chama a API (Bearer), cache por id, consentimento, erros.
- [ ] E2E de todos os casos no modo IA com Jev falso; casos 11 e 14 passam.
- [ ] Avaliação real dentro do orçamento → `training/relatorio_jev.md`.

### Task 7: Verificação final + README

- [ ] `npm test` (unit + paridade + E2E) e `python training/treinar.py --verificar` verdes; README com instalação, uso, resultados.

### Task 8: Vídeo de demonstração (último)

**Files:** `video/ROTEIRO.md`, `video/capturas/*`, `video/projeto/*` (HyperFrames), `video/custos.md`, `video/Conversa-Alerta-demo.mp4`

- [ ] Roteiro → capturas reais com Playwright → narração OpenAI TTS (≤ US$ 1) → composição HyperFrames 1080×1920 → render < 16 MB → revisar quadros.
