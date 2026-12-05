#!/bin/bash
# Junta vídeo + mix e aplica a capa (6 quadros, sem B-frames, miniatura embutida).
# uso: fisio_reel_final.sh video_sem_audio.mp4 mix.wav capa.png saida.mp4
set -e
V=$1; A=$2; C=$3; OUT=$4
TMP="${OUT%.mp4}_semcapa.mp4"
ffmpeg -v error -y -i "$V" -i "$A" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$TMP"
bash /home/user/TESTE/ferramentas/fator/capa/add_cover.sh "$C" "$TMP" "$OUT" 6
rm -f "$TMP"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,has_b_frames -show_entries format=duration -of compact "$OUT"
