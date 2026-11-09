#!/bin/bash
# Pipeline completo: treino → testes → capturas → vídeo. Uso: bash scripts/tudo.sh
set -e
cd "$(dirname "$0")/.."
node data/gerar.mjs
node training/extrair.mjs
python training/treinar.py --verificar | tail -1
node scripts/copiar-engine.mjs
node --test tests/unit/ 2>&1 | grep -E "^# (pass|fail)"
npx playwright test 2>&1 | grep -E "passed|failed"
node training/prova_cega.mjs tests/cego/cego.json | grep -E "golpes_pegos|alarme_"
node training/prova_cega.mjs tests/cego/cego2.json | grep -E "golpes_pegos|alarme_"
# imagens do README
S=$(mktemp -d)
node scripts/capturar.mjs "$S/desk" >/dev/null
node scripts/capturar-video.mjs "$S/cel" >/dev/null
cp "$S/desk/01-falso-filho-cartao.png" docs/imagens/simulador-falso-filho.png
cp "$S/desk/02-filha-salva-cartao.png" docs/imagens/simulador-filha-salva.png
python -c "
from PIL import Image
import sys
for n in ['02-filho-pix','04-filha','06-banco-codigo','08-falsa-central-cartao']:
    im=Image.open(sys.argv[1]+'/'+n+'.png'); im.thumbnail((360,640)); im.save('docs/imagens/celular-'+n+'.png', optimize=True)
" "$S/cel"
# vídeo (narração reaproveitada; só capturas e render novos)
node scripts/capturar-video.mjs video/projeto/assets/capturas >/dev/null
python video/construir.py
export PATH="$HOME/tools/node-v22.20.0-win-x64:$PATH"
(cd video/projeto && npx -y hyperframes check --json >/dev/null 2>&1 || true)
(cd video/projeto && npx -y hyperframes render -o renders/conversa-alerta-demo.mp4 --quality delivery 2>&1 | grep -E "Render complete|MB")
ffmpeg -v error -y -i video/projeto/renders/conversa-alerta-demo.mp4 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -af "volume=-1.5dB,alimiter=limit=0.89" -c:a aac -b:a 128k video/Conversa-Alerta-demo.mp4
ls -la video/Conversa-Alerta-demo.mp4
echo PRONTO
