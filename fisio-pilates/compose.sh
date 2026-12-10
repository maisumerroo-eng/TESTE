#!/bin/bash
# Monta o comercial Pilates (sem capa). Planos reais com super-resolução 4x, zoom lento, texto por plano, cartela final clara.
set -e
cd "$(dirname "$0")"
# plano  duração_saída  duração_fonte
SEG=("c1 2.45 2.5" "c2 3.05 2.0" "c3 2.6 2.8" "c4 2.2 2.8" "c5 2.7 2.8" "c6 1.8 2.0")
END=4.2
IN=""; FC=""; i=0; L=""
for s in "${SEG[@]}"; do
  set -- $s; k=$1; D=$2; SD=$3
  SP=$(python3 -c "print($D/$SD)")
  IN="$IN -i clips/$k.mp4 -loop 1 -t $D -i gfx/$k.png"
  v=$((i*2)); g=$((i*2+1))
  # zoom 1.00 -> 1.07 com easing (seno), alternando ponto de ancoragem
  FC="$FC[$v:v]setpts=PTS*$SP,fps=30,trim=duration=$D,setpts=PTS-STARTPTS,scale=2160:3840,scale=w='2160*(1+0.07*(1-cos(PI*t/$D))/2)':h=-2:eval=frame,crop=2160:3840,scale=1080:1920,setsar=1[b$i];"
  FC="$FC[$g:v]format=rgba,fade=t=in:st=0.12:d=0.3:alpha=1,fade=t=out:st=$(python3 -c "print(round($D-0.18,2))"):d=0.18:alpha=1[t$i];"
  FC="$FC[b$i][t$i]overlay=0:0:format=auto,format=yuv420p[s$i];"
  L="$L[s$i]"; i=$((i+1))
done
n=$i
IN="$IN -f lavfi -t $END -i color=white:s=1080x1920:r=30 -loop 1 -t $END -i gfx/end_logo.png -loop 1 -t $END -i gfx/end_txt.png"
w=$((n*2)); lg=$((n*2+1)); tx=$((n*2+2))
FC="$FC[$lg:v]format=rgba,fade=t=in:st=0.15:d=0.6:alpha=1[lg];[$tx:v]format=rgba,fade=t=in:st=0.7:d=0.5:alpha=1[tx];"
FC="$FC[$w:v][lg]overlay=x=0:y='40*max(0,1-t/0.75)':format=auto[e1];[e1][tx]overlay=x=0:y='30*max(0,1-(t-0.7)/0.5)':format=auto,format=yuv420p[se];"
# dissolve curto do último plano para a cartela
FC="$FC${L}concat=n=$n:v=1:a=0,settb=1/30,fps=30[main];[se]settb=1/30,fps=30[se2];[main][se2]xfade=transition=fade:duration=0.35:offset=$(python3 -c "print(round(2.45+3.05+2.6+2.2+2.7+1.8-0.35,2))"),fade=t=out:st=18.3:d=0.35:color=white[vo]"
TOT=$(python3 -c "print(round(2.45+3.05+2.6+2.2+2.7+1.8-0.35+$END,2))")
ai=$((n*2+3)); mi=$((n*2+4))
ffmpeg -y -v error $IN -i audio/voz.mp3 -i audio/musica.mp3 -filter_complex "$FC;\
[$ai:a]adelay=300|300,apad,atrim=0:$TOT,volume=1.0[vz];[$mi:a]atrim=0:$TOT,volume=0.32,afade=t=out:st=$(python3 -c "print($TOT-1.2)"):d=1.2[mu];[vz][mu]amix=inputs=2:normalize=0,alimiter=limit=0.95[ao]" \
 -map "[vo]" -map "[ao]" -t $TOT -c:v libx264 -crf 19 -preset medium -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k pilates_base.mp4
bash src/add_cover.sh capa_pilates.png pilates_base.mp4 Fisio_Pilates_v6.mp4 6
echo ok $TOT
