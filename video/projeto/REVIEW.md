# Revisão — vídeo "Conversa Alerta" (vertical 1080×1920, 1min50s)

## Escolhas criativas
- Caminho A ("A mensagem da Dona Maria"); B e C estão em `../STORYLINES.md`.
- Tudo o que aparece do produto é **captura real** do simulador com a extensão carregada (`scripts/capturar-video.mjs`).
- O diagrama "por dentro" usa a **saída real do motor** para a mensagem de exemplo (99%, motivos reais).
- Os números da prova são lidos de `training/prova_final.json` (98% / 9%); o 42% vem do Radar Febraban (mar/2025), citado na tela.
- Voz: OpenAI `gpt-4o-mini-tts` (voz coral, instruções pt-BR) + rubberband 1,06×; legenda por palavra (tempos do whisper-1).
- Trilha: violão + pad a 100 BPM do acervo `jorge-videos` (mesmo dono), em loop, por baixo da voz. Sem efeitos sonoros.

## O que foi medido e o que não
- `hyperframes check`: ok (1 aviso inofensivo sobre os contadores numéricos).
- Revisão por quadros (`snapshot --review`): enquadramento, legendas, vazios — corrigidos.
- Áudio **medido, não ouvido**: -13,8 LUFS integrados, pico -1,4 dBFS.
- A pronúncia foi conferida só pela transcrição (whisper ouviu "pixel" no fim de uma frase; o texto da legenda vem do roteiro).

## Cena mais fraca
A cena 8 (letra grande e voz) mostra a captura com letra maior, mas a diferença para a letra normal é sutil; com mais tempo, um antes/depois lado a lado ajudaria.

## Custo de API
Ver `../custos.md` (≈ US$ 0,03 de um teto de US$ 1,00).
