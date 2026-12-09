#!/bin/bash
# Render de un Short 3D: video sin audio (rápido) + audio aparte + mezcla y volumen (-14 LUFS).
# Uso: bash scripts/render_corto.sh <IdComposicion> [salida.mp4]
set -e
cd "$(dirname "$0")/.."
ID=$1; OUT=${2:-out/$1.mp4}; T=out/.tmp-$ID; mkdir -p $T out
ini=$(date +%s)
npx remotion render $ID $T/video.mp4 --muted --concurrency=3 --timeout=180000 --log=error
npx remotion render $ID $T/audio.wav --codec=wav --concurrency=1 --timeout=180000 --log=error
ffmpeg -y -loglevel error -i $T/video.mp4 -i $T/audio.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 $OUT
rm -rf $T
echo "Listo: $OUT en $(( ($(date +%s)-ini)/60 )) min $(( ($(date +%s)-ini)%60 )) s"
