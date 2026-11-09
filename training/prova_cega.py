"""Prova cega: compara o motor (sinais+contexto+TF-IDF) com e sem MiniLM em mensagens
escritas por outro agente. Imprime só métricas e nomes de tipo, nunca os textos."""
import json, os, sys
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
RAIZ = Path(__file__).resolve().parent.parent
B = RAIZ / "training/build"
sys.argv.append("--nao-rodar")
dados = json.loads((B / "dados.json").read_text(encoding="utf8"))
cego = json.loads((B / "cego.json").read_text(encoding="utf8"))
msgs = [json.loads(l) for l in (RAIZ / "data/mensagens.jsonl").read_text(encoding="utf8").splitlines()]
modelo = json.loads((RAIZ / "engine/model.json").read_text(encoding="utf8"))
PRIOR = json.loads((RAIZ / "training/prior_especialista.json").read_text(encoding="utf8"))
N_S, N_T = len(dados["estruturados"]), len(dados["vocab"])
MU = np.array([PRIOR.get(n, 0.0) for n in dados["estruturados"]])
C, ALFA = 0.1, modelo["escalaTfidf"]

def mats(linhas):
    S = np.zeros((len(linhas), N_S)); r, c, v = [], [], []
    for i, l in enumerate(linhas):
        for j in l["xs"]: S[i, j] = 1
        for j, x in l["tf"]: r.append(i); c.append(j); v.append(x)
    return csr_matrix(S), csr_matrix((v, (r, c)), shape=(len(linhas), N_T))

def fit(X, y, C):
    from scipy.optimize import minimize
    n, d = X.shape; mu = np.zeros(d); mu[:N_S] = MU
    cw = np.where(y == 1, n / (2 * y.sum()), n / (2 * (1 - y).sum())); lam = 1 / C
    def f(th):
        w, b = th[:-1], th[-1]; z = X @ w + b
        l = np.logaddexp(0, -z) * y + np.logaddexp(0, z) * (1 - y); g = (1 / (1 + np.exp(-z)) - y) * cw
        return (cw * l).sum() + .5 * lam * ((w - mu) ** 2).sum(), np.append(X.T @ g + lam * (w - mu), g.sum())
    r = minimize(f, np.append(mu, 0), jac=True, method="L-BFGS-B", options={"maxiter": 5000})
    return r.x[:-1], r.x[-1]

it = dados["itens"]; tr = np.array([i["split"] != "teste" for i in it])
S_it, T_it = mats(it); S_cg, T_cg = mats(cego)
y = np.array([i["y"] for i in it]); fam = np.array([i["familia"] for i in it])
y_cg = np.array([c["y"] for c in cego]); salvo_cg = np.array([c["salvo"] for c in cego]); tipos = [c["tipo"] for c in cego]

def emb_minilm(textos):
    import onnxruntime as ort
    from tokenizers import Tokenizer
    from huggingface_hub import hf_hub_download
    repo = "Xenova/paraphrase-multilingual-MiniLM-L12-v2"
    tok = Tokenizer.from_file(hf_hub_download(repo, "tokenizer.json")); tok.enable_truncation(128); tok.enable_padding()
    so = ort.SessionOptions(); so.intra_op_num_threads = 1
    sess = ort.InferenceSession(hf_hub_download(repo, "onnx/model_quantized.onnx"), so)
    out = []
    for k in range(0, len(textos), 64):
        enc = tok.encode_batch(textos[k:k + 64])
        ids = np.array([e.ids for e in enc], dtype=np.int64); am = np.array([e.attention_mask for e in enc], dtype=np.int64)
        h = sess.run(None, {"input_ids": ids, "attention_mask": am, "token_type_ids": np.zeros_like(ids)})[0]
        v = (h * am[..., None]).sum(1) / am.sum(1, keepdims=True); out.append(v / np.linalg.norm(v, axis=1, keepdims=True))
    return np.vstack(out)

def rodar(nome, usar_emb):
    blocos_it = [S_it, T_it * ALFA]; blocos_cg = [S_cg, T_cg * ALFA]
    if usar_emb:
        E_it = emb_minilm([m["texto"] for m in msgs]); E_cg = emb_minilm([c["texto"] for c in cego])
        blocos_it.append(csr_matrix(E_it)); blocos_cg.append(csr_matrix(E_cg))
    X = hstack(blocos_it).tocsr(); Xc = hstack(blocos_cg).tocsr()
    Xtr, ytr = X[tr], y[tr]; z = np.zeros(tr.sum())
    for a, b in GroupKFold(8).split(Xtr, ytr, fam[tr]):
        w, b0 = fit(Xtr[a], ytr[a], C); z[b] = Xtr[b] @ w + b0
    pl = LogisticRegression(C=1e6).fit(z.reshape(-1, 1), ytr); A, Bb = pl.coef_[0, 0], pl.intercept_[0]
    aj = np.log(.5 / .5) - np.log(ytr.mean() / (1 - ytr.mean()))
    w, b0 = fit(Xtr, ytr, C)
    p = 1 / (1 + np.exp(-(A * (Xc @ w + b0) + Bb + aj)))
    pct = np.clip(np.round(p * 100), 1, 99); al = pct >= 35; alto = pct >= 70
    g = y_cg == 1; l = ~g
    print(f"\n== {nome}")
    print(f"golpes pegos (moderado ou alto): {(al & g).sum()}/{g.sum()} = {(al & g).sum() / g.sum():.0%} | em alto: {(alto & g).sum() / g.sum():.0%}")
    print(f"alarme em legítimas: {(al & l).sum()}/{l.sum()} = {(al & l).sum() / l.sum():.0%} | em alto: {(alto & l).sum() / l.sum():.0%}")
    print(f"alarme em legítimas de contato salvo: {(al & l & salvo_cg).sum()}/{(l & salvo_cg).sum()}")
    erros = {}
    for t, gi, a in zip(tipos, g, al):
        if gi != a: erros[t] = erros.get(t, 0) + 1
    print("erros por tipo:", dict(sorted(erros.items(), key=lambda x: -x[1])))
    return pct

if __name__ == "__main__":
    a = rodar("Motor atual (sinais + contexto + TF-IDF)", False)
    if "--com-minilm" in sys.argv:
        rodar("Motor + MiniLM (135 MB)", True)
