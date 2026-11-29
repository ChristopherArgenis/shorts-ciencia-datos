#!/usr/bin/env bash
# Render completo del encargo "Space Armor" (24 fps) en 3 partes, una tras otra, sin vigilancia.
# Une las partes y les pone el audio armado con ffmpeg (out/nano/audio.wav).
# Uso: setsid nohup bash scripts/render_nano.sh > out/nano/render.log 2>&1 &
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/nano
TOTAL=5154
PARTES=("0-1717" "1718-3435" "3436-5153")
i=1
for rango in "${PARTES[@]}"; do
  if [ ! -s "out/nano/p$i.mp4" ]; then
    echo "== parte $i ($rango) $(date)"
    npx remotion render Nano-SpaceArmor "out/nano/p$i.mp4" --frames="$rango" \
      --props='{"sinAudio":true}' --muted --concurrency=3 --timeout=180000 --log=error
  fi
  i=$((i + 1))
done
printf "file 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > out/nano/lista.txt
ffmpeg -v error -y -f concat -safe 0 -i out/nano/lista.txt -c copy out/nano/video.mp4
ffmpeg -v error -y -i out/nano/video.mp4 -i out/nano/audio.wav -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 192k -shortest out/SpaceArmor-Nanotecnologia.mp4
echo "== LISTO $(date): out/SpaceArmor-Nanotecnologia.mp4 ($TOTAL cuadros)"
