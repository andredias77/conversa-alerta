"""Narração com OpenAI TTS (gpt-4o-mini-tts) + tempos por palavra (whisper-1).
A chave vem da variável de ambiente OPENAI_API_KEY (nunca do repositório).
Uso: OPENAI_API_KEY=... python video/gerar_voz.py
Saídas: video/projeto/assets/vo/sNN.wav e video/projeto/assets/vo/palavras.json; custo em video/custos.md."""
import json, os, subprocess, urllib.request, uuid
from pathlib import Path

AQUI = Path(__file__).resolve().parent
VO = AQUI / "projeto/assets/vo"; VO.mkdir(parents=True, exist_ok=True)
KEY = os.environ["OPENAI_API_KEY"]
VOZ = "coral"
INSTR = ("Brasileira nata, sotaque paulista neutro, sem nenhum sotaque estrangeiro. Professora explicando um projeto "
         "para colegas: voz calorosa e clara, ritmo natural e firme, sem exagero e sem tom de comercial.")
TEMPO = 1.06

def tts(texto, saida):
    req = urllib.request.Request("https://api.openai.com/v1/audio/speech", method="POST",
        headers={"Authorization": "Bearer " + KEY, "Content-Type": "application/json"},
        data=json.dumps({"model": "gpt-4o-mini-tts", "voice": VOZ, "input": texto, "instructions": INSTR, "response_format": "wav"}).encode())
    bruto = saida.with_suffix(".bruto.wav"); bruto.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af",
        f"rubberband=tempo={TEMPO}:pitchq=quality:formant=preserved:window=short,"
        "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=7", "-ar", "48000", "-ac", "1", str(saida)], check=True)
    bruto.unlink()

def palavras(arquivo):
    b = "----" + uuid.uuid4().hex
    partes = []
    for nome, valor in [("model", "whisper-1"), ("language", "pt"), ("response_format", "verbose_json"), ("timestamp_granularities[]", "word")]:
        partes.append(f'--{b}\r\nContent-Disposition: form-data; name="{nome}"\r\n\r\n{valor}\r\n'.encode())
    partes.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + arquivo.read_bytes() + b"\r\n")
    partes.append(f"--{b}--\r\n".encode())
    req = urllib.request.Request("https://api.openai.com/v1/audio/transcriptions", method="POST", data=b"".join(partes),
        headers={"Authorization": "Bearer " + KEY, "Content-Type": f"multipart/form-data; boundary={b}"})
    return json.loads(urllib.request.urlopen(req, timeout=120).read())

def duracao(a):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(a)], capture_output=True, text=True).stdout)

cenas = json.loads((AQUI / "narracao.json").read_text(encoding="utf8"))
saida = {}; total_chars = 0; total_seg = 0.0
for c in cenas:
    wav = VO / f"{c['id']}.wav"
    if not wav.exists():
        tts(c["txt"], wav); total_chars += len(c["txt"])
    d = duracao(wav); total_seg += d
    t = palavras(wav)
    saida[c["id"]] = {"txt": c["txt"], "duracao": round(d, 3), "palavras": [{"w": w["word"], "s": round(w["start"], 3), "e": round(w["end"], 3)} for w in t.get("words", [])]}
    print(c["id"], f"{d:.2f}s", len(saida[c["id"]]["palavras"]), "palavras")
(VO / "palavras.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding="utf8")
# Estimativa pela tabela pública: gpt-4o-mini-tts ≈ US$ 0,015/min de áudio; whisper-1 US$ 0,006/min.
custo = total_seg / 60 * (0.015 + 0.006)
with open(AQUI / "custos.md", "a", encoding="utf8") as f:
    f.write(f"| narração ({len(cenas)} cenas, {total_seg:.0f} s de áudio) + tempos por palavra | US$ {custo:.3f} (estimado) |\n")
print(f"total {total_seg:.1f}s, custo estimado US$ {custo:.3f}")
