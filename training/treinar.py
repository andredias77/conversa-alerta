"""Treino da regressão logística do modo determinístico.

Lê training/build/dados.json (atributos gerados pelo engine JS), escolhe hiperparâmetros por
validação cruzada AGRUPADA por modelo de mensagem (o modelo nunca vê o mesmo "molde" no treino
e na validação), calibra (Platt) nas previsões fora-do-molde, ajusta para a prevalência assumida
e escreve engine/model.json + training/relatorio.md.

Uso: python training/treinar.py [--verificar]
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold

RAIZ = Path(__file__).resolve().parent.parent
PREVALENCIA = float(__import__("os").environ.get("PREV", "0.5"))  # suposição documentada na spec (§9.1)
LIMIAR_MODERADO = 0.35
LIMIAR_ALTO = 0.70
META_SENSIBILIDADE = 0.90
META_ALARME_SALVO = 0.03
SEMENTE = 7

dados = json.loads((RAIZ / "training/build/dados.json").read_text(encoding="utf8"))
N_S = len(dados["estruturados"])
N_T = len(dados["vocab"])


def matrizes(linhas):
    S = np.zeros((len(linhas), N_S))
    rows, cols, vals = [], [], []
    for i, l in enumerate(linhas):
        for j in l["xs"]:
            S[i, j] = 1.0
        for j, v in l["tf"]:
            rows.append(i); cols.append(j); vals.append(v)
    T = csr_matrix((vals, (rows, cols)), shape=(len(linhas), N_T))
    return csr_matrix(S), T


def montar(S, T, alfa):
    return hstack([S, T * alfa]).tocsr()


def logit(p):
    return math.log(p / (1 - p))


def sig(z):
    return 1 / (1 + np.exp(-z))


itens = dados["itens"]
treino = [it for it in itens if it["split"] != "teste"]
teste = [it for it in itens if it["split"] == "teste"]
ext = dados["externos"]
S_tr, T_tr = matrizes(treino)
S_te, T_te = matrizes(teste)
S_ex, T_ex = matrizes(ext)
y_tr = np.array([it["y"] for it in treino])
y_te = np.array([it["y"] for it in teste])
y_ex = np.array([it["y"] for it in ext])
grupos = np.array([it["grupo"] for it in treino])
# Validação FORA DA FAMÍLIA: cada dobra esconde famílias inteiras (simula golpe de tipo novo)
grupos_familia = np.array([it["familia"] for it in treino])


PRIOR_ARQ = json.loads((RAIZ / "training/prior_especialista.json").read_text(encoding="utf8"))
USAR_PRIOR = "--sem-prior" not in sys.argv
MU_S = np.array([PRIOR_ARQ.get(n, 0.0) if USAR_PRIOR else 0.0 for n in dados["estruturados"]])
# Limites para o peso do contexto do contato (ver training/limites_contexto.json)
LIMITES_ARQ = {k: v for k, v in json.loads((RAIZ / "training/limites_contexto.json").read_text(encoding="utf8")).items() if not k.startswith("_")}
ESCALA_LIM = float(__import__("os").environ.get("LIM", "1"))
LIMITES_S = [tuple(x * ESCALA_LIM for x in LIMITES_ARQ[n]) if (n in LIMITES_ARQ and "--sem-limites" not in sys.argv) else (None, None) for n in dados["estruturados"]]


class LRComPrior:
    """Regressão logística com pesos de classe balanceados e regularização L2 em torno de um
    prior de especialista (mu): minimiza  sum_i c_i * logloss_i + 1/(2C) * ||w - mu||^2.
    O intercepto não é regularizado. Determinística (L-BFGS a partir de w = mu)."""

    def __init__(self, C, n_estruturados, alfa_texto):
        self.C = C; self.nS = n_estruturados; self.alfa = alfa_texto

    def fit(self, X, y):
        from scipy.optimize import minimize
        n, d = X.shape
        mu = np.zeros(d); mu[: self.nS] = MU_S
        c = np.where(y == 1, n / (2 * max(1, y.sum())), n / (2 * max(1, (1 - y).sum())))
        lam = 1.0 / self.C
        def f(theta):
            w, b = theta[:-1], theta[-1]
            z = X @ w + b
            # logloss estável: log(1+e^-z) para y=1, log(1+e^z) para y=0
            l = np.logaddexp(0, -z) * y + np.logaddexp(0, z) * (1 - y)
            g_z = (1 / (1 + np.exp(-z)) - y) * c
            loss = (c * l).sum() + 0.5 * lam * ((w - mu) ** 2).sum()
            gw = X.T @ g_z + lam * (w - mu)
            return loss, np.append(gw, g_z.sum())
        limites = LIMITES_S + [(None, None)] * (d - self.nS) + [(None, None)]
        x0 = np.append(mu, 0.0)
        x0 = np.array([min(max(v, lo if lo is not None else v), hi if hi is not None else v) for v, (lo, hi) in zip(x0, limites)])
        r = minimize(f, x0, jac=True, method="L-BFGS-B", bounds=limites, options={"maxiter": 5000, "gtol": 1e-8})
        self.coef_ = r.x[:-1].reshape(1, -1); self.intercept_ = np.array([r.x[-1]])
        return self

    def decision_function(self, X):
        return X @ self.coef_[0] + self.intercept_[0]


def novo_modelo(C):
    return LRComPrior(C, N_S, None)


def oof(C, alfa, n_splits=8):
    X = montar(S_tr, T_tr, alfa)
    z = np.zeros(len(treino))
    for a, b in GroupKFold(n_splits=n_splits).split(X, y_tr, grupos_familia):
        m = novo_modelo(C).fit(X[a], y_tr[a])
        z[b] = m.decision_function(X[b])
    return z


def perda_log(z, y):
    # Platt por dentro para comparar configurações já calibradas
    pl = LogisticRegression(C=1e6).fit(z.reshape(-1, 1), y)
    p = np.clip(pl.predict_proba(z.reshape(-1, 1))[:, 1], 1e-6, 1 - 1e-6)
    return float(-np.mean(y * np.log(p) + (1 - y) * np.log(1 - p)))


# ---- 1. escolha de hiperparâmetros (CV agrupada por molde) ----
grade = []
for C in [0.1, 0.3, 1.0, 3.0]:
    for alfa in [0.0, 0.3, 0.6, 1.0]:
        z = oof(C, alfa)
        grade.append({"C": C, "alfa": alfa, "logloss": perda_log(z, y_tr)})
grade.sort(key=lambda g: g["logloss"])
melhor = grade[0]
C, ALFA = melhor["C"], melhor["alfa"]

# ---- 2. calibração (Platt) nas previsões fora-do-molde ----
z_oof = oof(C, ALFA)
platt = LogisticRegression(C=1e6).fit(z_oof.reshape(-1, 1), y_tr)
A = float(platt.coef_[0, 0]); B = float(platt.intercept_[0])
prev_treino = float(y_tr.mean())
AJUSTE = logit(PREVALENCIA) - logit(prev_treino)

# ---- 3. modelo final em treino+validação ----
final = novo_modelo(C).fit(montar(S_tr, T_tr, ALFA), y_tr)
w = final.coef_[0]
w_S, w_T = w[:N_S], w[N_S:]
b0 = float(final.intercept_[0])


def prob(S, T):
    z = montar(S, T, ALFA) @ w + b0
    return sig(A * z + B + AJUSTE)


p_te = prob(S_te, T_te)
p_ex = prob(S_ex, T_ex)
p_oof = sig(A * z_oof + B + AJUSTE)


def faixa(p):
    pct = min(99, max(1, round(p * 100)))
    return "alto" if pct >= 70 else "moderado" if pct >= 35 else "baixo"


def metricas(p, y, salvo):
    pct = np.clip(np.round(p * 100), 1, 99)
    alerta = pct >= 35
    alto = pct >= 70
    golpe = y == 1
    leg = y == 0
    leg_salvo = leg & salvo
    def razao(a, b):
        return float(a.sum() / b.sum()) if b.sum() else float("nan")
    return {
        "n": int(len(y)), "golpes": int(golpe.sum()), "legitimas": int(leg.sum()),
        "sensibilidade_moderado_ou_alto": razao(alerta & golpe, golpe),
        "sensibilidade_alto": razao(alto & golpe, golpe),
        "alarme_legitimas": razao(alerta & leg, leg),
        "alarme_legitimas_contato_salvo": razao(alerta & leg_salvo, leg_salvo),
        "precisao_alerta": razao(alerta & golpe, alerta),
        "matriz": {"golpe_alertado": int((alerta & golpe).sum()), "golpe_perdido": int((~alerta & golpe).sum()),
                    "legitima_alertada": int((alerta & leg).sum()), "legitima_ok": int((~alerta & leg).sum())},
    }


salvo_te = np.array([it["salvo"] for it in teste])
salvo_ex = np.array([e["salvo"] for e in ext])
m_te = metricas(p_te, y_te, salvo_te)
m_ex = metricas(p_ex, y_ex, salvo_ex)
fonte_ex = np.array([e["fonte"] for e in ext])
m_pq = metricas(p_ex[fonte_ex == "pesquisa"], y_ex[fonte_ex == "pesquisa"], salvo_ex[fonte_ex == "pesquisa"])
m_ca = metricas(p_ex[fonte_ex == "casos"], y_ex[fonte_ex == "casos"], salvo_ex[fonte_ex == "casos"])
m_oof = metricas(p_oof, y_tr, np.array([it["salvo"] for it in treino]))

# ---- 4. família inédita: treina sem a família inteira e mede nela ----
X_all = montar(S_tr, T_tr, ALFA)
fams = sorted({it["familia"] for it in treino})
fam_arr = np.array([it["familia"] for it in treino])
lofo = []
for f in fams:
    dentro = fam_arr == f
    m = novo_modelo(C).fit(X_all[~dentro], y_tr[~dentro])
    z_f = m.decision_function(X_all[dentro])
    p_f = sig(A * z_f + B + AJUSTE)
    ok = (np.clip(np.round(p_f * 100), 1, 99) >= 35) == (y_tr[dentro] == 1)
    lofo.append({"familia": f, "rotulo": "golpe" if y_tr[dentro][0] == 1 else "legitima", "n": int(dentro.sum()), "acerto": float(ok.mean())})

# ---- 5. calibração (confiabilidade) nas previsões fora-do-molde (sem ajuste de prevalência) ----
p_cal = sig(A * z_oof + B)
caixas = []
for lo in np.arange(0, 1, 0.1):
    sel = (p_cal >= lo) & (p_cal < lo + 0.1)
    if sel.sum():
        caixas.append({"de": round(float(lo), 1), "ate": round(float(lo + 0.1), 1), "n": int(sel.sum()), "previsto": float(p_cal[sel].mean()), "observado": float(y_tr[sel].mean())})

# ---- 6. saída ----
modelo = {
    "versao": 1,
    "descricao": "Regressão logística sobre sinais + contexto + TF-IDF; Platt fora-do-molde; prevalência assumida 15%.",
    "estruturados": dados["estruturados"],
    "pesosEstruturados": [round(float(x), 8) for x in w_S],
    "vocab": dados["vocab"],
    "idf": [round(float(x), 8) for x in dados["idf"]],
    "pesosTfidf": [round(float(x), 8) for x in w_T],
    "escalaTfidf": ALFA,
    "intercepto": round(b0, 8),
    "platt": {"a": round(A, 8), "b": round(B, 8)},
    "ajustePrior": round(AJUSTE, 8),
    "prevalenciaAssumida": PREVALENCIA,
}
(RAIZ / "engine/model.json").write_text(json.dumps(modelo, ensure_ascii=False), encoding="utf8")

# Probabilidades com os pesos ARREDONDADOS (para o teste de paridade JS)
w_S_r = np.array(modelo["pesosEstruturados"]); w_T_r = np.array(modelo["pesosTfidf"])
def prob_r(S, T):
    z = S @ w_S_r + (T @ w_T_r) * ALFA + modelo["intercepto"]
    return sig(modelo["platt"]["a"] * z + modelo["platt"]["b"] + modelo["ajustePrior"])
(RAIZ / "training/build/probs.json").write_text(json.dumps({
    "teste": {it["id"]: float(p) for it, p in zip(teste, prob_r(S_te, T_te))},
}), encoding="utf8")

# Pesos mais fortes (para o relatório)
ordem = np.argsort(-w_S)
top_pos = [(dados["estruturados"][j], float(w_S[j])) for j in ordem[:15]]
top_neg = [(dados["estruturados"][j], float(w_S[j])) for j in ordem[::-1][:10]]
ordem_t = np.argsort(-w_T)
top_termos = [(dados["vocab"][j], float(w_T[j] * ALFA)) for j in ordem_t[:12]]
top_termos_neg = [(dados["vocab"][j], float(w_T[j] * ALFA)) for j in ordem_t[::-1][:12]]

ext_linhas = []
falhas_ext = []
for e, p in zip(ext, p_ex):
    fx = faixa(p)
    ok = fx in e["faixa_em"]
    if not ok:
        falhas_ext.append(e["id"])
    ext_linhas.append(f"| {e['id']} | {'golpe' if e['y'] else 'legítima'} | {min(99, max(1, round(p*100)))}% | {fx} | {'/'.join(e['faixa_em'])} | {'✅' if ok else '❌'} |")

pct = lambda x: "–" if x != x else f"{x*100:.1f}%"
def bloco(nome, m):
    return (f"**{nome}** (n={m['n']}: {m['golpes']} golpes, {m['legitimas']} legítimas)\n\n"
            f"- Sensibilidade (moderado ou alto): **{pct(m['sensibilidade_moderado_ou_alto'])}**\n"
            f"- Sensibilidade (alto): {pct(m['sensibilidade_alto'])}\n"
            f"- Alarme em legítimas: {pct(m['alarme_legitimas'])}\n"
            f"- Alarme em legítimas de **contato salvo**: **{pct(m['alarme_legitimas_contato_salvo'])}**\n"
            f"- Precisão dos alertas: {pct(m['precisao_alerta'])}\n"
            f"- Matriz: golpes alertados {m['matriz']['golpe_alertado']}, golpes perdidos {m['matriz']['golpe_perdido']}, "
            f"legítimas alertadas {m['matriz']['legitima_alertada']}, legítimas sem alerta {m['matriz']['legitima_ok']}\n")

rel = f"""# Relatório de avaliação — modo determinístico

Gerado por `training/treinar.py`. Dados 100% sintéticos (ver `data/`); números medem o comportamento
em dados criados por nós, não a eficácia no mundo real.

## Configuração escolhida

- Regressão logística, `C={C}`, peso do TF-IDF `alfa={ALFA}` (escolhidos por validação cruzada FORA DA FAMÍLIA: cada dobra esconde famílias inteiras).
- Calibração Platt nas previsões fora-da-família: `a={A:.4f}`, `b={B:.4f}`.
- Prevalência no treino {prev_treino:.1%} → ajustada para **{PREVALENCIA:.0%}** (ajuste no logit: {AJUSTE:+.3f}).
- Faixas: baixo < 35%, moderado 35–69%, alto ≥ 70%.

| C | alfa | log-loss (fora-da-família) |
|---|---|---|
""" + "\n".join(f"| {g['C']} | {g['alfa']} | {g['logloss']:.4f} |" for g in grade) + f"""

## Resultados

{bloco('Teste (moldes de mensagem nunca vistos no treino)', m_te)}
{bloco('Casos de uso escritos à mão (tests/casos/fluxos+familias — nunca usados no treino)', m_ca)}
{bloco('Exemplos da PESQUISA (tests/casos/pesquisa.json — escritos por outro agente a partir das fontes; independentes)', m_pq)}
{bloco('Fora-do-molde no treino (validação cruzada agrupada)', m_oof)}

Metas da spec: sensibilidade ≥ {META_SENSIBILIDADE:.0%}; alarme em legítimas de contato salvo ≤ {META_ALARME_SALVO:.0%}.

## Família inédita (treina sem a família e testa nela)

| família | rótulo | n | acerto (alerta ≥35% se golpe; <35% se legítima) |
|---|---|---|---|
""" + "\n".join(f"| {l['familia']} | {l['rotulo']} | {l['n']} | {l['acerto']:.0%} |" for l in lofo) + f"""

## Calibração (fora-do-molde, antes do ajuste de prevalência)

| faixa prevista | n | média prevista | fração real de golpes |
|---|---|---|---|
""" + "\n".join(f"| {c['de']:.1f}–{c['ate']:.1f} | {c['n']} | {c['previsto']:.2f} | {c['observado']:.2f} |" for c in caixas) + """

## O que mais pesa

Atributos que mais AUMENTAM o risco:

""" + "\n".join(f"- `{n}`: {v:+.2f}" for n, v in top_pos) + """

Atributos que mais DIMINUEM o risco:

""" + "\n".join(f"- `{n}`: {v:+.2f}" for n, v in top_neg) + """

Termos (TF-IDF) que mais aumentam / diminuem:

""" + ", ".join(f"`{t}` {v:+.2f}" for t, v in top_termos) + "\n\n" + ", ".join(f"`{t}` {v:+.2f}" for t, v in top_termos_neg) + """

## Casos escritos à mão

| caso | rótulo | % | faixa | esperado | ok |
|---|---|---|---|---|---|
""" + "\n".join(ext_linhas) + "\n"
(RAIZ / "training/relatorio.md").write_text(rel, encoding="utf8")

resumo = {
    "C": C, "alfa": ALFA,
    "teste": {k: m_te[k] for k in ["sensibilidade_moderado_ou_alto", "sensibilidade_alto", "alarme_legitimas", "alarme_legitimas_contato_salvo"]},
    "casos": {k: m_ca[k] for k in ["sensibilidade_moderado_ou_alto", "alarme_legitimas"]},
    "pesquisa": {k: m_pq[k] for k in ["sensibilidade_moderado_ou_alto", "sensibilidade_alto", "alarme_legitimas"]},
    "externos": {k: m_ex[k] for k in ["sensibilidade_moderado_ou_alto", "sensibilidade_alto", "alarme_legitimas", "alarme_legitimas_contato_salvo"]},
    "falhas_externos": falhas_ext,
    "lofo_min": min(lofo, key=lambda l: l["acerto"]),
}
print(json.dumps(resumo, indent=1, ensure_ascii=False))

if "--verificar" in sys.argv:
    ok = (m_te["sensibilidade_moderado_ou_alto"] >= META_SENSIBILIDADE
          and m_te["alarme_legitimas_contato_salvo"] <= META_ALARME_SALVO
          and m_ex["sensibilidade_moderado_ou_alto"] >= META_SENSIBILIDADE
          and (m_ex["alarme_legitimas_contato_salvo"] != m_ex["alarme_legitimas_contato_salvo"] or m_ex["alarme_legitimas_contato_salvo"] <= META_ALARME_SALVO))
    print("METAS ATINGIDAS" if ok else "METAS NÃO ATINGIDAS")
    sys.exit(0 if ok else 1)
