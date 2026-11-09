"""Resumo de uma linha da saída JSON de treinar.py (lida do stdin)."""
import json, sys
t = sys.stdin.read(); d, _ = json.JSONDecoder().raw_decode(t[t.index("{"):])
f = lambda m, k: f"{m[k]:.0%}" if k in m else "-"
print(f"C={d['C']} alfa={d['alfa']} | teste: sens {f(d['teste'],'sensibilidade_moderado_ou_alto')} alarme {f(d['teste'],'alarme_legitimas')} salvo {f(d['teste'],'alarme_legitimas_contato_salvo')}"
      f" | casos: {f(d['casos'],'sensibilidade_moderado_ou_alto')}/{f(d['casos'],'alarme_legitimas')} | pesquisa: {f(d['pesquisa'],'sensibilidade_moderado_ou_alto')}/{f(d['pesquisa'],'alarme_legitimas')} | falhas {d['falhas_externos']}")
