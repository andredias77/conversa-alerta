"""Gera o projeto HyperFrames do vídeo (video/projeto) a partir de:
- assets/vo/palavras.json  (narração + tempos por palavra, de gerar_voz.py)
- assets/capturas/dados.json (capturas reais do simulador + posições do selo/cartão)
- training/prova_final.json (resultado real da prova cega)
Uso: python video/construir.py
"""
import json, re, subprocess
from pathlib import Path

AQUI = Path(__file__).resolve().parent
P = AQUI / "projeto"
RAIZ = AQUI.parent
W, H, FPS = 1080, 1920, 30

vo = json.loads((P / "assets/vo/palavras.json").read_text(encoding="utf8"))
cap = json.loads((P / "assets/capturas/dados.json").read_text(encoding="utf8"))
prova = json.loads((RAIZ / "training/prova_atual.json").read_text(encoding="utf8"))
pct_prova = lambda k: int(re.search(r"= (\d+)%", prova[k]).group(1))
GOLPES, ALARME = pct_prova("golpes_pegos"), pct_prova("legitimas_em_alto")

# ---------------- tempos ----------------
ORDEM = [f"s{i:02d}" for i in range(1, 12)]
LEAD, TAIL = {"s01": 0.5}, {"s11": 3.2}
inicio, dur, t0 = {}, {}, 0.0
for s in ORDEM:
    lead = LEAD.get(s, 0.3)
    inicio[s] = round(t0, 3)
    dur[s] = round(lead + vo[s]["duracao"] + TAIL.get(s, 0.55), 3)
    vo[s]["lead"] = lead
    t0 += dur[s]
TOTAL = round(t0, 2)

def palavras_roteiro(s):
    return vo[s]["txt"].split()

def tempos_palavras(s):
    """Tempo (local à cena) de cada palavra do roteiro, interpolando pelos caracteres falados do whisper."""
    roteiro = palavras_roteiro(s)
    ws = vo[s]["palavras"]
    def falado(w):  # números falados por extenso ocupam mais tempo
        w = w.strip()
        return len(w) * 5 if w.isdigit() else max(1, len(w))
    tot_w = sum(falado(w["w"]) for w in ws)
    marcas, acc = [], 0
    for w in ws:
        marcas.append((acc / tot_w, w["s"], w["e"])); acc += falado(w["w"])
    marcas.append((1.0, ws[-1]["e"], ws[-1]["e"]))
    tot_r = sum(len(p) for p in roteiro)
    out, acc = [], 0
    for p in roteiro:
        f = acc / tot_r
        for (f0, s0, _), (f1, s1, _) in zip(marcas, marcas[1:]):
            if f0 <= f <= f1:
                t = s0 + (s1 - s0) * ((f - f0) / (f1 - f0) if f1 > f0 else 0)
                break
        out.append(round(t + vo[s]["lead"], 3)); acc += len(p)
    return out

def quando(s, trecho):
    """Tempo local em que a palavra que começa `trecho` é falada na cena s."""
    rot = [re.sub(r"[^\wà-ú]", "", p.lower()) for p in palavras_roteiro(s)]
    alvo = [re.sub(r"[^\wà-ú]", "", p.lower()) for p in trecho.split()]
    tp = tempos_palavras(s)
    for i in range(len(rot)):
        if rot[i:i + len(alvo)] == alvo:
            return tp[i]
    raise ValueError(f"{trecho!r} não está em {s}")

# ---------------- estilos comuns ----------------
FONTES = """
@font-face { font-family: 'Atkinson Hyperlegible'; src: url('assets/fonts/atkinson-400.woff2') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Atkinson Hyperlegible'; src: url('assets/fonts/atkinson-700.woff2') format('woff2'); font-weight: 700; }
"""
CORES = {"baixo": "#1b7a47", "moderado": "#a35f00", "alto": "#b3261e"}
ROT = {"baixo": "Parece seguro", "moderado": "Atenção", "alto": "Cuidado: pode ser golpe"}
ICON = {
    "baixo": '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z"/><path d="m8 12 3 3 5-6" fill="none" stroke="{c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    "moderado": '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5" stroke="{c}" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18" r="1.5" fill="{c}"/></svg>',
    "alto": '<svg viewBox="0 0 24 24"><path fill="#fff" d="M8 2h8l6 6v8l-6 6H8l-6-6V8l6-6Z"/><path d="M12 7v6" stroke="{c}" stroke-width="2.8" stroke-linecap="round"/><circle cx="12" cy="16.5" r="1.6" fill="{c}"/></svg>',
}
def selo_html(fx, pct, idp, extra=""):
    c = CORES[fx]
    return (f'<div id="{idp}" class="selo" style="background:{c}{extra}">{ICON[fx].format(c=c)}'
            f'<b>{pct}%</b><span>{ROT[fx]}</span></div>')

BASE_CSS = FONTES + """
#root { position: absolute; inset: 0; font-family: 'Atkinson Hyperlegible', sans-serif; color: #1d2b4f; overflow: hidden; }
.selo { display: inline-flex; align-items: center; gap: 16px; padding: 14px 30px 14px 18px; border-radius: 999px; color: #fff; font-size: 46px; box-shadow: 0 6px 18px rgba(23,32,47,.22); }
.selo svg { width: 52px; height: 52px; }
.selo b { font-size: 54px; font-variant-numeric: tabular-nums; }
.selo span { font-weight: 700; }
"""

# Telefone: tela 1080x1920 reduzida para 640 px de largura, com moldura.
K = 640 / 1080
FX, FY = 220, 128  # canto superior esquerdo da TELA no quadro
def fone_css(sid):
    return f"""
#{sid}-cam {{ position: absolute; left: 0; top: 0; width: {W}px; height: {H}px; }}
#{sid}-fone {{ position: absolute; left: {FX - 18}px; top: {FY - 18}px; width: {640 + 36}px; height: {round(1920 * K) + 36}px;
  background: #141c33; border-radius: 76px; padding: 18px; box-shadow: 0 30px 60px rgba(23,32,47,.28), 0 0 0 3px #2b3658; }}
#{sid}-fone .tela {{ position: relative; width: 640px; height: {round(1920 * K)}px; border-radius: 58px; overflow: hidden; background: #e9edf4; }}
#{sid}-fone img {{ position: absolute; left: 0; top: 0; width: 640px; height: {round(1920 * K)}px; }}
"""

def foco(caixa, Z, alvo_y=700):
    """x, y, scale para trazer o centro da caixa (px da captura) ao centro (540, alvo_y) com zoom Z."""
    cx = FX + (caixa["x"] + caixa["w"] / 2) * K
    cy = FY + (caixa["y"] + caixa["h"] / 2) * K
    x = 540 - cx * Z
    lim_esq, lim_dir = 1060 - (FX + 640) * Z, 20 - FX * Z   # a tela cobre de 20 a 1060 px quando dá
    x = min(max(x, lim_esq), lim_dir) if lim_esq <= lim_dir else 540 - (FX + 320) * Z
    y = alvo_y - cy * Z
    y = min(y, FY - FY * Z)                                  # nunca desce o topo da tela
    y = max(y, 1300 - (FY + 1920 * K) * Z)                   # nunca sobe o fim da tela acima de 1300 px
    return round(x, 1), round(y, 1), Z

def cena(sid, css, corpo, js, d):
    return f"""<template>
  <style>{BASE_CSS}{css}</style>
  <div id="root" data-composition-id="{sid}" data-width="{W}" data-height="{H}">
{corpo}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{js}
    window.__timelines["{sid}"] = tl;
  </script>
</template>
"""

def cena_fone(sid, imagens, movimentos, extra_corpo="", extra_css="", extra_js=""):
    """imagens: [(nome, t_aparece)]; movimentos: [(t, dur, caixa, Z)] (câmera)."""
    imgs = "\n".join(
        f'      <img id="{sid}-i{i}" src="assets/capturas/{n}.png" alt="" style="opacity:{1 if i == 0 else 0}">'
        for i, (n, _) in enumerate(imagens))
    corpo = f"""    <div id="{sid}-cam" data-layout-allow-overflow><div id="{sid}-fone"><div class="tela">
{imgs}
    </div></div></div>{extra_corpo}"""
    js = [f'    tl.set("#{sid}-cam", {{ transformOrigin: "0 0", x: 0, y: 0, scale: 1 }}, 0);']
    for i, (_, t) in enumerate(imagens):
        if i:
            js.append(f'    tl.fromTo("#{sid}-i{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.22, ease: "power2.out" }}, {t:.2f});')
    for t, d, caixa, Z in movimentos:
        if caixa is None:
            js.append(f'    tl.to("#{sid}-cam", {{ x: 0, y: 0, scale: 1, duration: {d}, ease: "power2.inOut" }}, {t:.2f});')
        else:
            x, y, z = foco(caixa, Z)
            js.append(f'    tl.to("#{sid}-cam", {{ x: {x}, y: {y}, scale: {z}, duration: {d}, ease: "power2.inOut" }}, {t:.2f});')
    return cena(sid, fone_css(sid) + extra_css, corpo, "\n".join(js) + extra_js, dur[sid])

C = cap["caixas"]
cenas = {}

# s01 — gancho: a mensagem chegando, já com o selo
cenas["s01"] = cena_fone("s01", [("01-filho-numero-novo", 0)],
    [(0.0, 3.4, {"x": 24, "y": 250, "w": 908, "h": 251}, 1.32)])

# s02 — o problema em um número (Radar Febraban, mar/2025)
t42 = quando("s02", "quarenta")
cenas["s02"] = cena("s02", """
#s02-num { position: absolute; left: 0; right: 0; top: 640px; text-align: center; font-size: 380px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
#s02-txt { position: absolute; left: 110px; right: 110px; top: 300px; text-align: center; font-size: 64px; line-height: 1.25; font-weight: 700; }
#s02-fonte { position: absolute; left: 0; right: 0; top: 1060px; text-align: center; font-size: 34px; color: #566179; }
""", """    <div id="s02-num">0%</div>
    <div id="s02-txt">das pessoas com 60 anos ou mais já sofreram golpe ou tentativa</div>
    <div id="s02-fonte">Radar Febraban, março de 2025</div>""", f"""
    const n = {{ v: 0 }};
    tl.fromTo("#s02-num", {{ opacity: 0, y: 40 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }}, {t42 - 0.15:.2f});
    tl.fromTo(n, {{ v: 0 }}, {{ v: 42, duration: 1.1, ease: "power2.out", onUpdate: () => {{ document.querySelector("#s02-num").textContent = Math.round(n.v) + "%"; }} }}, {t42:.2f});
    tl.fromTo("#s02-txt", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, 0.2);
    tl.fromTo("#s02-fonte", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {t42 + 1.2:.2f});""", dur["s02"])

# s03 — a ideia: nome + os três selos
cenas["s03"] = cena("s03", """
#s03-marca { position: absolute; left: 0; right: 0; top: 330px; text-align: center; }
#s03-marca svg { width: 150px; height: 150px; }
#s03-nome { position: absolute; left: 0; right: 0; top: 510px; text-align: center; font-size: 124px; font-weight: 700; letter-spacing: -2px; }
#s03-sub { position: absolute; left: 120px; right: 120px; top: 680px; text-align: center; font-size: 50px; line-height: 1.3; color: #3b4459; }
.s03-l { position: absolute; left: 0; right: 0; text-align: center; }
""", f"""    <div id="s03-marca"><svg viewBox="0 0 24 24"><path fill="#1d2b4f" d="M12 1.5 3.5 4.8v6.4c0 5.4 3.6 10 8.5 11.3 4.9-1.3 8.5-5.9 8.5-11.3V4.8L12 1.5Z"/><path d="m7.8 12 3 3 5.4-6" fill="none" stroke="#6edc96" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <div id="s03-nome">Conversa Alerta</div>
    <div id="s03-sub">uma extensão para o WhatsApp Web</div>
    <div class="s03-l" style="top:880px">{selo_html("baixo", 4, "s03-a")}</div>
    <div class="s03-l" style="top:1010px">{selo_html("moderado", 52, "s03-b")}</div>
    <div class="s03-l" style="top:1140px">{selo_html("alto", 99, "s03-c")}</div>""", f"""
    tl.fromTo("#s03-marca", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.6)" }}, 0.1);
    tl.fromTo("#s03-nome", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {quando("s03", "Conversa"):.2f});
    tl.fromTo("#s03-sub", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {quando("s03", "extensão"):.2f});
    tl.fromTo("#s03-a", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }}, {quando("s03", "em cada"):.2f});
    tl.fromTo("#s03-b", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }}, {quando("s03", "mensagem,") + 0.25:.2f});
    tl.fromTo("#s03-c", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.8)" }}, {quando("s03", "chance"):.2f});""", dur["s03"])

# s04 — falso filho: amarelo, depois vermelho
t_pix = quando("s04", "pede um")
cenas["s04"] = cena_fone("s04", [("01-filho-numero-novo", 0), ("02-filho-pix", t_pix - 0.6)], [
    (0.2, 1.0, C["01-filho-numero-novo"]["selo"], 1.55),
    (t_pix - 0.9, 0.6, None, 1),
    (t_pix - 0.2, 1.0, C["02-filho-pix"]["selo"], 1.5),
])

# s05 — o porquê e o que fazer (cartão aberto)
cenas["s05"] = cena_fone("s05", [("03-filho-cartao", 0)], [
    (0.0, 0.9, C["03-filho-cartao"]["motivos"], 1.35),
    (quando("s05", "E o que") - 0.1, 0.9, C["03-filho-cartao"]["orientacao"], 1.45),
])

# s06 — contexto: a filha de verdade
cenas["s06"] = cena_fone("s06", [("04-filha", 0), ("05-filha-cartao", quando("s06", "Se ela") - 0.3)], [
    (quando("s06", "A filha") - 0.2, 1.0, C["04-filha"]["bolha"], 1.3),
    (quando("s06", "parece") - 0.3, 0.8, C["04-filha"]["selo"], 1.6),
    (quando("s06", "Se ela") - 0.5, 0.5, None, 1),
    (quando("s06", "amarelo") - 0.3, 0.9, C["05-filha-cartao"]["selo"], 1.35),
])

# s07 — códigos: banco (verde) × falsa central (vermelho)
t_me = quando("s07", "Me passa")
cenas["s07"] = cena_fone("s07", [("06-banco-codigo", 0), ("08-falsa-central-cartao", t_me - 0.4)], [
    (quando("s07", "Não compartilhe") - 0.3, 0.9, {"x": 24, "y": 168, "w": 908, "h": 302}, 1.4),
    (t_me - 0.6, 0.5, None, 1),
    (t_me - 0.1, 0.9, C["08-falsa-central-cartao"]["motivos"], 1.35),
])

# s08 — acessível: letra grande e voz
cenas["s08"] = cena_fone("s08", [("09-letra-grande", 0)], [
    (0.1, 0.9, C["09-letra-grande"]["motivos"], 1.2),
    (quando("s08", "ouvido") - 0.4, 0.8, C["09-letra-grande"]["ouvir"], 1.6),
], extra_css="", extra_js="")

# s09 — por dentro: o diagrama que cresce (valores reais do motor para esta mensagem)
ex = json.loads(subprocess.run(["node", "-e", """
import('./engine/index.js').then(async m => { const fs = await import('node:fs'); const mod = JSON.parse(fs.readFileSync('engine/model.json','utf8'));
const e = { texto: 'Tô precisando pagar um boleto hoje. Consegue me fazer um pix de 900?', contato: { numero: '+55 11 97412-3388', salvo: false },
  historico: [{ de: 'outro', texto: 'Oi mãe, esse é meu número novo' }, { de: 'eu', texto: 'Quem é?' }] };
const r = m.analisarGratis(e, mod); console.log(JSON.stringify({ pct: r.porcentagem, faixa: r.faixa })); })"""],
    cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
linhas9 = [
    ("s09-l1", "Sinais da pesquisa", ["pede Pix", "fala de valor"], quando("s09", "São sinais")),
    ("s09-l2", "Contexto do contato", ["não está na agenda"], quando("s09", "o contexto")),
    ("s09-l3", "A conversa", ["antes disse que trocou de número"], quando("s09", "e da conversa")),
]
corpo9 = """    <div id="s09-msg"><div class="b">Tô precisando pagar um boleto hoje. Consegue me fazer um pix de 900?</div><small>+55 11 97412-3388, número desconhecido</small></div>
    <div id="s09-sem">sem IA generativa</div>
"""
for lid, titulo, chips, _ in linhas9:
    corpo9 += f'    <div id="{lid}" class="linha"><h3>{titulo}</h3>' + "".join(f"<span>{c}</span>" for c in chips) + "</div>\n"
corpo9 += f"""    <div id="s09-soma"><h3>Regressão logística</h3><div class="barra"><i></i></div></div>
    <div id="s09-res">{selo_html(ex["faixa"], ex["pct"], "s09-selo")}</div>
    <div id="s09-pc"><p>roda no computador da pessoa</p><p>menos de 1 milissegundo</p><p>nada sai dali</p></div>"""
js9 = f"""
    tl.fromTo("#s09-msg", {{ opacity: 0, y: -30 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, 0.1);
    tl.fromTo("#s09-sem", {{ opacity: 0, scale: 0.8 }}, {{ opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.7)" }}, {quando("s09", "inteligência"):.2f});
"""
for lid, _, _, t in linhas9:
    js9 += f'    tl.fromTo("#{lid}", {{ opacity: 0, x: -40 }}, {{ opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }}, {t:.2f});\n'
    js9 += f'    tl.fromTo("#{lid} span", {{ opacity: 0, scale: 0.7 }}, {{ opacity: 1, scale: 1, duration: 0.35, stagger: 0.25, ease: "back.out(1.8)" }}, {t + 0.3:.2f});\n'
t_reg = quando("s09", "regressão")
js9 += f"""    tl.fromTo("#s09-soma", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {t_reg:.2f});
    tl.fromTo("#s09-soma i", {{ scaleX: 0 }}, {{ scaleX: 1, duration: 1.4, ease: "power2.inOut" }}, {t_reg + 0.2:.2f});
    tl.fromTo("#s09-selo", {{ opacity: 0, scale: 0.6 }}, {{ opacity: 1, scale: 1, duration: 0.5, ease: "back.out(1.8)" }}, {quando("s09", "probabilidade"):.2f});
    tl.fromTo("#s09-pc p", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.4, ease: "power3.out", stagger: 0 }}, {quando("s09", "Roda"):.2f});
    tl.fromTo("#s09-pc p:nth-child(2)", {{ color: "#1d2b4f" }}, {{ color: "#1b7a47", duration: 0.3 }}, {quando("s09", "milissegundo"):.2f});
    tl.fromTo("#s09-pc p:nth-child(3)", {{ color: "#1d2b4f" }}, {{ color: "#1b7a47", duration: 0.3 }}, {quando("s09", "nada sai"):.2f});
"""
cenas["s09"] = cena("s09", """
#s09-msg { position: absolute; left: 90px; right: 90px; top: 160px; }
#s09-msg .b { background: #fff; border-radius: 10px 34px 34px 34px; padding: 26px 32px; font-size: 44px; line-height: 1.35; box-shadow: 0 4px 14px rgba(23,32,47,.12); }
#s09-msg small { display: block; margin-top: 12px; font-size: 30px; color: #566179; }
#s09-sem { position: absolute; right: 90px; top: 112px; font-size: 32px; font-weight: 700; color: #fff; background: #1d2b4f; padding: 8px 20px; border-radius: 12px; }
.linha { position: absolute; left: 90px; right: 90px; }
.linha h3, #s09-soma h3 { margin: 0 0 12px; font-size: 36px; color: #566179; font-weight: 700; }
.linha span { display: inline-block; margin: 0 12px 12px 0; padding: 12px 24px; border-radius: 14px; background: #fde7e5; color: #8c1d17; font-size: 40px; font-weight: 700; border: 3px solid #e7a29c; }
#s09-l1 { top: 470px; } #s09-l2 { top: 625px; } #s09-l3 { top: 780px; }
#s09-soma { position: absolute; left: 90px; right: 90px; top: 940px; }
#s09-soma .barra { height: 26px; border-radius: 13px; background: #c9d1df; overflow: hidden; }
#s09-soma i { display: block; height: 100%; background: #b3261e; transform-origin: 0 50%; }
#s09-res { position: absolute; left: 0; right: 0; top: 1035px; text-align: center; }
#s09-pc { position: absolute; left: 90px; right: 90px; top: 1165px; display: none; }
""".replace("display: none; }", "}") + """
#s09-pc p { margin: 0 0 2px; font-size: 38px; font-weight: 700; text-align: center; }
""", corpo9, js9, dur["s09"])

# s10 — a prova (números reais da prova cega final)
cenas["s10"] = cena("s10", """
#s10-tit { position: absolute; left: 90px; right: 90px; top: 180px; font-size: 54px; font-weight: 700; line-height: 1.25; text-align: center; }
#s10-sub { position: absolute; left: 90px; right: 90px; top: 340px; font-size: 38px; color: #566179; text-align: center; }
.s10-n { position: absolute; left: 0; right: 0; text-align: center; }
.s10-n b { display: block; font-size: 260px; line-height: 1; font-variant-numeric: tabular-nums; }
.s10-n span { font-size: 54px; font-weight: 700; }
#s10-a { top: 470px; color: #1b7a47; } #s10-b { top: 860px; color: #a35f00; }
""", f"""    <div id="s10-tit">Prova cega: 200 mensagens escritas à parte</div>
    <div id="s10-sub">mais 10 casos de uso testados no navegador, de ponta a ponta</div>
    <div id="s10-200" class="s10-n" style="top:560px;color:#1d2b4f"><b>200</b><span>mensagens que o motor nunca viu</span></div>
    <div id="s10-a" class="s10-n"><b>0%</b><span>dos golpes foram pegos</span></div>
    <div id="s10-b" class="s10-n"><b>0%</b><span>de alertas vermelhos em mensagens legítimas</span></div>""", f"""
    const a = {{ v: 0 }}, b = {{ v: 0 }};
    tl.fromTo("#s10-sub", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {quando("s10", "casos"):.2f});
    tl.fromTo("#s10-tit", {{ opacity: 0, y: 20 }}, {{ opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }}, {quando("s10", "prova") - 0.2:.2f});
    tl.fromTo("#s10-200", {{ opacity: 0, scale: 0.85 }}, {{ opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }}, {quando("s10", "duzentas"):.2f});
    tl.to("#s10-200", {{ opacity: 0, duration: 0.25 }}, {quando("s10", "O motor") - 0.3:.2f});
    tl.fromTo("#s10-a", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {quando("s10", "O motor"):.2f});
    tl.fromTo(a, {{ v: 0 }}, {{ v: {GOLPES}, duration: 1.0, ease: "power2.out", onUpdate: () => {{ document.querySelector("#s10-a b").textContent = Math.round(a.v) + "%"; }} }}, {quando("s10", "noventa"):.2f});
    tl.fromTo("#s10-b", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.3 }}, {quando("s10", "Em mensagens") - 0.1:.2f});
    tl.fromTo(b, {{ v: 0 }}, {{ v: {ALARME}, duration: 0.6, ease: "power2.out", onUpdate: () => {{ document.querySelector("#s10-b b").textContent = Math.round(b.v) + "%"; }} }}, {quando("s10", "seis"):.2f});""", dur["s10"])

# s11 — fim
cenas["s11"] = cena("s11", """
#s11-frase { position: absolute; left: 100px; right: 100px; top: 470px; text-align: center; font-size: 92px; font-weight: 700; line-height: 1.15; letter-spacing: -1px; }
#s11-erro { position: absolute; left: 100px; right: 100px; top: 330px; text-align: center; font-size: 60px; font-weight: 700; color: #a35f00; }
#s11-marca { position: absolute; left: 0; right: 0; top: 930px; text-align: center; }
#s11-marca svg { width: 120px; height: 120px; vertical-align: middle; }
#s11-marca b { font-size: 76px; vertical-align: middle; margin-left: 18px; }
#s11-proj { position: absolute; left: 0; right: 0; top: 1100px; text-align: center; font-size: 38px; color: #566179; }
""", """    <div id="s11-erro">O aviso pode errar.</div>
    <div id="s11-frase">Na dúvida, ligue para quem você conhece.</div>
    <div id="s11-marca"><svg viewBox="0 0 24 24"><path fill="#1d2b4f" d="M12 1.5 3.5 4.8v6.4c0 5.4 3.6 10 8.5 11.3 4.9-1.3 8.5-5.9 8.5-11.3V4.8L12 1.5Z"/><path d="m7.8 12 3 3 5.4-6" fill="none" stroke="#6edc96" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Conversa Alerta</b></div>
    <div id="s11-proj">Projeto extensionista</div>""", f"""
    tl.fromTo("#s11-erro", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, 0.2);
    tl.fromTo("#s11-frase", {{ opacity: 0, y: 30 }}, {{ opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }}, {quando("s11", "Na dúvida"):.2f});
    tl.fromTo("#s11-marca", {{ opacity: 0, x: -60 }}, {{ opacity: 1, x: 0, duration: 0.6, ease: "power3.out" }}, {vo["s11"]["duracao"] + 0.5:.2f});
    tl.fromTo("#s11-proj", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.4 }}, {vo["s11"]["duracao"] + 0.9:.2f});""", dur["s11"])

# ---------------- legendas (um host, grupos de até 5 palavras) ----------------
grupos = []
for s in ORDEM:
    pal, tp = palavras_roteiro(s), tempos_palavras(s)
    fim_cena = vo[s]["lead"] + vo[s]["duracao"]
    atual = []
    for i, (p, t) in enumerate(zip(pal, tp)):
        atual.append((p, t))
        prox_curta = i + 1 < len(pal) and len(pal) - (i + 1) <= 1
        # palavras que faltam até o fim da frase: não deixa 1-2 palavras sozinhas
        resto = 0
        for q in pal[i + 1:]:
            resto += 1
            if q[-1] in ".:?!":
                break
        limite = 5 if resto > 2 else 7
        quebra = (p[-1] in ".:?!" and not prox_curta) or (p[-1] == "," and len(atual) >= 3) or len(atual) >= limite
        if quebra or i == len(pal) - 1:
            ini = inicio[s] + atual[0][1]
            prox = inicio[s] + tp[i + 1] if i + 1 < len(pal) else inicio[s] + fim_cena + 0.15
            grupos.append((" ".join(w for w, _ in atual).rstrip(",.:"), round(ini, 2), round(prox, 2)))
            atual = []
leg_corpo = "\n".join(f'    <div id="lg{i}" class="g"><span>{txt}</span></div>' for i, (txt, _, _) in enumerate(grupos))
leg_js = "\n".join(
    f'    tl.fromTo("#lg{i}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.08 }}, {a:.2f});'
    f' tl.set("#lg{i}", {{ opacity: 0, visibility: "hidden" }}, {max(a + 0.3, b - 0.02):.2f});'
    for i, (_, a, b) in enumerate(grupos))
legendas = f"""<template>
  <style>{FONTES}
#root {{ position: absolute; inset: 0; font-family: 'Atkinson Hyperlegible', sans-serif; }}
.g {{ position: absolute; left: 0; right: 0; top: 1390px; text-align: center; opacity: 0; }}
.g span {{ display: inline-block; max-width: 940px; padding: 14px 30px; border-radius: 20px; background: rgba(29,43,79,.94); color: #fff; font-size: 56px; font-weight: 700; line-height: 1.2; }}
  </style>
  <div id="root" data-composition-id="legendas" data-width="{W}" data-height="{H}">
{leg_corpo}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{leg_js}
    window.__timelines["legendas"] = tl;
  </script>
</template>
"""

# ---------------- trilha: loop da trilha calma (violão + pad, 100 BPM), sob a voz ----------------
trilha_src = Path.home() / "Documents/jorge-videos/Reels/materiais/02-cadastro/audio/music_raw.wav"
trilha = P / "assets/audio/trilha.wav"
trilha.parent.mkdir(parents=True, exist_ok=True)
if trilha_src.exists():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(trilha_src), "-i", str(trilha_src), "-filter_complex",
        "[0]atrim=0:57.6[a];[1]atrim=4.8:62.4,asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=1.2[m];"
        f"[m]atrim=0:{TOTAL},afade=t=out:st={TOTAL - 3}:d=3,loudnorm=I=-24:TP=-3[o]", "-map", "[o]", "-ar", "48000", str(trilha)], check=True)

# ---------------- index.html ----------------
hosts = "\n".join(
    f'      <div id="{s}" data-composition-id="{s}" data-composition-src="compositions/{s}.html" data-start="{inicio[s]}" '
    f'data-duration="{dur[s]}" data-track-index="1" data-track-kind="graphics" data-width="{W}" data-height="{H}"></div>'
    for s in ORDEM)
vozes = "\n".join(
    f'      <audio id="vo-{s}" class="clip" src="assets/vo/{s}.wav" data-start="{round(inicio[s] + vo[s]["lead"], 3)}" data-duration="{vo[s]["duracao"]}" data-track-index="3" data-volume="1"></audio>'
    for s in ORDEM)
index = f"""<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: {W}px; height: {H}px; overflow: hidden; background: #dfe5ee; }}
      #fundo {{ position: absolute; inset: 0; background-color: #dfe5ee; background-image: radial-gradient(#cbd3e1 2px, transparent 2px); background-size: 44px 44px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="{W}" data-height="{H}">
      <div id="fundo"></div>
{hosts}
      <div id="legendas" data-composition-id="legendas" data-composition-src="compositions/legendas.html" data-start="0" data-duration="{TOTAL}" data-track-index="2" data-track-kind="captions" data-width="{W}" data-height="{H}"></div>
{vozes}
      <audio id="trilha" class="clip" src="assets/audio/trilha.wav" data-start="0" data-duration="{TOTAL}" data-track-index="4" data-volume="0.5"></audio>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
"""
(P / "compositions").mkdir(exist_ok=True)
for s, html in cenas.items():
    (P / f"compositions/{s}.html").write_text(html, encoding="utf8")
(P / "compositions/legendas.html").write_text(legendas, encoding="utf8")
(P / "index.html").write_text(index, encoding="utf8")
(P / "tempos.json").write_text(json.dumps({"total": TOTAL, "inicio": inicio, "duracao": dur, "grupos": len(grupos)}, indent=1), encoding="utf8")
print(f"ok: {TOTAL}s, {len(cenas)} cenas, {len(grupos)} legendas; prova: {GOLPES}% / {ALARME}%")
