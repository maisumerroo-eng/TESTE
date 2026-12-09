#!/usr/bin/env bash
# Auditoria lado a lado: referencia (Pinguim ou outra) | nosso render.
# Uso: bash compare.sh referencia.mp4 nosso.mp4 saida_prefixo [segundos=16]
# Gera: <prefixo>_lado_a_lado.mp4  e  <prefixo>_grade.jpg (5 instantes, ref em cima, nosso embaixo)
set -e
REF="$1"; OUR="$2"; OUT="$3"; DUR="${4:-16}"
FONT=$(fc-match -f '%{file}' 'Inter:bold' 2>/dev/null || echo /usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf)
ffmpeg -v error -y -i "$REF" -i "$OUR" -filter_complex \
 "[0:v]trim=0:$DUR,setpts=PTS-STARTPTS,scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1[a];\
  [1:v]scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2,setsar=1,tpad=stop_mode=clone:stop_duration=$DUR,trim=0:$DUR[b];\
  [a][b]hstack,drawtext=fontfile=$FONT:text='REFERENCIA':x=40:y=1220:fontsize=32:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=10,\
  drawtext=fontfile=$FONT:text='NOSSO':x=760:y=1220:fontsize=32:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=10" \
  -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p "${OUT}_lado_a_lado.mp4"
TMP=$(mktemp -d)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUR")
DR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$REF")
i=0; for f in 0.1 0.3 0.5 0.7 0.9; do
  t=$(python3 -c "print($D*$f)"); tr=$(python3 -c "print($DR*$f)")
  ffmpeg -v error -y -ss "$tr" -i "$REF" -frames:v 1 -vf "scale=360:640:force_original_aspect_ratio=decrease,pad=360:640:(ow-iw)/2:(oh-ih)/2" "$TMP/r$i.png"
  ffmpeg -v error -y -ss "$t" -i "$OUR" -frames:v 1 -vf "scale=360:640:force_original_aspect_ratio=decrease,pad=360:640:(ow-iw)/2:(oh-ih)/2" "$TMP/o$i.png"
  i=$((i+1)); done
ffmpeg -v error -y -i $TMP/r0.png -i $TMP/r1.png -i $TMP/r2.png -i $TMP/r3.png -i $TMP/r4.png \
  -i $TMP/o0.png -i $TMP/o1.png -i $TMP/o2.png -i $TMP/o3.png -i $TMP/o4.png \
  -filter_complex "[0][1][2][3][4]hstack=5[r];[5][6][7][8][9]hstack=5[o];[r][o]vstack" "${OUT}_grade.jpg"
python3 - "$OUR" <<'E'
import cv2, numpy as np, sys
cap=cv2.VideoCapture(sys.argv[1]); fps=cap.get(5) or 30; prev=None; d=[]
while True:
    ok,f=cap.read()
    if not ok: break
    g=cv2.cvtColor(cv2.resize(f,(180,320)),cv2.COLOR_BGR2GRAY).astype(float)
    if prev is not None: d.append(np.abs(g-prev).mean())
    prev=g
d=np.array(d); run=m=0
for v in d:
    run=run+1 if v<0.15 else 0; m=max(m,run)
print(f"quadros parados: {(d<0.15).mean()*100:.0f}% (meta < 15%) | maior trecho parado: {m/fps:.2f}s (meta < 0.5s)")
E
rm -rf "$TMP"; echo "ok: ${OUT}_lado_a_lado.mp4 ${OUT}_grade.jpg"
