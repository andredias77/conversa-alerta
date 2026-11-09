"""Experimento: o que um modelinho de embeddings local acrescenta ao motor determinístico?
"""Rodar com SEM_EXTRA=1 node training/extrair.mjs antes (o experimento usa só data/mensagens.jsonl)."""
Compara S (sinais+contexto), TF-IDF e embeddings ONNX (MiniLM multilíngue e e5-small) em:
CV agrupada por molde, teste sintético, exemplos da pesquisa, casos de uso e família inédita."""
import json, time, sys
from pathlib import Path
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer
from huggingface_hub import hf_hub_download
from scipy.sparse import csr_matrix, hstack
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold

RAIZ = Path(__file__).resolve().parent.parent
B = RAIZ / "training/build"
dados = json.loads((B / "dados.json").read_text(encoding="utf8"))
msgs = [json.loads(l) for l in (RAIZ / "data/mensagens.jsonl").read_text(encoding="utf8").splitlines()]
ext_txt = json.loads((B / "externos.json").read_text(encoding="utf8"))
assert [m["id"] for m in msgs] == [i["id"] for i in dados["itens"]]

def embedder(repo, prefixo=""):
    tok = Tokenizer.from_file(hf_hub_download(repo, "tokenizer.json"))
    tok.enable_truncation(128); tok.enable_padding()
    so = ort.SessionOptions(); so.intra_op_num_threads = 1
    sess = ort.InferenceSession(hf_hub_download(repo, "onnx/model_quantized.onnx"), so)
    nomes = [i.name for i in sess.get_inputs()]
    def emb(textos):
        out = []
        for k in range(0, len(textos), 64):
            enc = tok.encode_batch([prefixo + t for t in textos[k:k+64]])
            ids = np.array([e.ids for e in enc], dtype=np.int64); am = np.array([e.attention_mask for e in enc], dtype=np.int64)
            feed = {"input_ids": ids, "attention_mask": am}
            if "token_type_ids" in nomes: feed["token_type_ids"] = np.zeros_like(ids)
            h = sess.run(None, feed)[0]
            v = (h * am[..., None]).sum(1) / am.sum(1, keepdims=True)
            out.append(v / np.linalg.norm(v, axis=1, keepdims=True))
        return np.vstack(out)
    return emb

cache = B / "emb_cache.npz"
textos_itens = [m["texto"] for m in msgs]
textos_ext = [e["entrada"]["texto"] for e in ext_txt]
if cache.exists():
    z = np.load(cache); E = {k: z[k] for k in z.files}
else:
    E = {}
    for nome, repo, pre in [("minilm", "Xenova/paraphrase-multilingual-MiniLM-L12-v2", ""), ("e5", "Xenova/multilingual-e5-small", "query: ")]:
        f = embedder(repo, pre); t0 = time.time()
        E[nome + "_it"] = f(textos_itens); E[nome + "_ex"] = f(textos_ext)
        print(nome, f"{(time.time()-t0)/(len(textos_itens)+len(textos_ext))*1000:.1f} ms/mensagem (1 thread)")
    np.savez(cache, **E)

N_S, N_T = len(dados["estruturados"]), len(dados["vocab"])
def mats(linhas):
    S = np.zeros((len(linhas), N_S)); r, c, v = [], [], []
    for i, l in enumerate(linhas):
        for j in l["xs"]: S[i, j] = 1
        for j, x in l["tf"]: r.append(i); c.append(j); v.append(x)
    return csr_matrix(S), csr_matrix((v, (r, c)), shape=(len(linhas), N_T))

it = dados["itens"]; ex = dados["externos"]
S_it, T_it = mats(it); S_ex, T_ex = mats(ex)
y_it = np.array([i["y"] for i in it]); y_ex = np.array([e["y"] for e in ex])
split = np.array([i["split"] for i in it]); grupos = np.array([i["grupo"] for i in it]); fam = np.array([i["familia"] for i in it])
salvo_it = np.array([i["salvo"] for i in it]); salvo_ex = np.array([e["salvo"] for e in ex])
fonte = np.array([e["fonte"] for e in ex])
tr = split != "teste"; te = split == "teste"

def montar(cfg, S, T, Em):
    blocos = []
    if "S" in cfg: blocos.append(S)
    if "T" in cfg: blocos.append(T * cfg["T"])
    if "E" in cfg: blocos.append(csr_matrix(Em * cfg["E"]))
    return hstack(blocos).tocsr()

def sig(z): return 1 / (1 + np.exp(-z))
def logit(p): return np.log(p / (1 - p))

def avaliar(nome, cfg, C, emb):
    X_it = montar(cfg, S_it, T_it, E[emb + "_it"] if emb else None)
    X_ex = montar(cfg, S_ex, T_ex, E[emb + "_ex"] if emb else None)
    Xtr, ytr = X_it[tr], y_it[tr]
    mk = lambda: LogisticRegression(C=C, class_weight="balanced", max_iter=5000)
    z = np.zeros(tr.sum())
    for a, b in GroupKFold(5).split(Xtr, ytr, grupos[tr]):
        z[b] = mk().fit(Xtr[a], ytr[a]).decision_function(Xtr[b])
    pl = LogisticRegression(C=1e6).fit(z.reshape(-1, 1), ytr)
    A, Bb = pl.coef_[0, 0], pl.intercept_[0]; aj = logit(0.15) - logit(ytr.mean())
    p_cv = np.clip(sig(A * z + Bb), 1e-6, 1 - 1e-6)
    ll = -np.mean(ytr * np.log(p_cv) + (1 - ytr) * np.log(1 - p_cv))
    m = mk().fit(Xtr, ytr)
    P = lambda X: sig(A * m.decision_function(X) + Bb + aj)
    def met(p, y, sv):
        al = np.clip(np.round(p * 100), 1, 99) >= 35
        return (al & (y == 1)).sum() / max(1, (y == 1).sum()), (al & (y == 0)).sum() / max(1, (y == 0).sum())
    s_te, a_te = met(P(X_it[te]), y_it[te], salvo_it[te])
    pe = P(X_ex)
    s_pq, a_pq = met(pe[fonte == "pesquisa"], y_ex[fonte == "pesquisa"], None)
    s_ca, a_ca = met(pe[fonte == "casos"], y_ex[fonte == "casos"], None)
    # família inédita (média de acerto nas famílias de golpe)
    acs = []
    for f in sorted(set(fam[tr])):
        d = (fam == f) & tr
        mm = mk().fit(X_it[tr & ~d], y_it[tr & ~d])
        pf = sig(A * mm.decision_function(X_it[d]) + Bb + aj)
        acs.append(((np.clip(np.round(pf * 100), 1, 99) >= 35) == (y_it[d] == 1)).mean())
    print(f"{nome:28s} C={C:<4} ll={ll:.3f} | teste sens {s_te:.0%} alarme {a_te:.0%} | pesquisa sens {s_pq:.0%} alarme {a_pq:.0%} | casos sens {s_ca:.0%} alarme {a_ca:.0%} | fam.inédita média {np.mean(acs):.0%} mín {np.min(acs):.0%}")
    sys.stdout.flush()

for C in [0.3, 1.0]:
    avaliar("S", {"S": 1}, C, None)
    avaliar("S+TFIDF", {"S": 1, "T": 1.0}, C, None)
    avaliar("S+MiniLM", {"S": 1, "E": 1.0}, C, "minilm")
    avaliar("S+e5", {"S": 1, "E": 1.0}, C, "e5")
    avaliar("S+TFIDF+MiniLM", {"S": 1, "T": 1.0, "E": 1.0}, C, "minilm")
    avaliar("S+TFIDF+e5", {"S": 1, "T": 1.0, "E": 1.0}, C, "e5")
    avaliar("MiniLM só", {"E": 1.0}, C, "minilm")
    avaliar("S+MiniLM(x2)", {"S": 1, "E": 2.0}, C, "minilm")
