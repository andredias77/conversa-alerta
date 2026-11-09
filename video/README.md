# `video/` — vídeo de demonstração

**Vídeo pronto:** [`Conversa-Alerta-demo.mp4`](Conversa-Alerta-demo.mp4), vertical 1080×1920, 1min50s, 7 MB (dá para encaminhar no WhatsApp).

| arquivo | o que é |
|---|---|
| `ROTEIRO.md` | roteiro cena a cena (tela + narração) |
| `STORYLINES.md` | os três caminhos considerados e o escolhido |
| `narracao.json` | o texto da narração |
| `gerar_voz.py` | gera a narração (OpenAI TTS) e os tempos por palavra — precisa de `OPENAI_API_KEY` no ambiente |
| `construir.py` | monta o projeto HyperFrames a partir da narração, das capturas e dos resultados reais |
| `projeto/` | projeto HyperFrames (HTML → vídeo) |
| `custos.md` | gasto de API |

## Refazer o vídeo

```bash
node scripts/capturar-video.mjs video/projeto/assets/capturas   # capturas reais (simulador + extensão)
OPENAI_API_KEY=... python video/gerar_voz.py                     # só se mudar a narração
python video/construir.py                                        # gera index.html + cenas
cd video/projeto && npx hyperframes check && npx hyperframes render -o renders/demo.mp4   # Node 22+
```

A trilha (`assets/audio/trilha.wav`) é gerada por `construir.py` a partir do acervo `jorge-videos`; sem ele, o vídeo fica só com a voz.
