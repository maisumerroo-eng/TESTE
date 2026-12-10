"""Comercial Pilates Fisio Aquática com imagens reais do institucional (site). Uso: python3 comercial.py out.mp4"""
import subprocess as sp, sys, os
R='/home/user/TESTE'; SRC=R+'/referencias/fisioaquatica/pilates/site/institucional-novo.mp4'
LOGO=R+'/ferramentas/fisio3d/assets/logo_branco.png'; MUS=R+'/referencias/fisioaquatica/reel/audio/musica_hopeful.mp3'
FB='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FS='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'
W='/tmp/claude-0/-home-user-TESTE/151644dd-f771-5776-88ec-0bf722e806a6/scratchpad/pc'; os.makedirs(W,exist_ok=True)
OUT=sys.argv[1]
# (início na fonte, duração, centro x 0-1, deslocamento px/s, texto principal, texto topo)
SH=[(5.0,2.4,.55,-10,'',"Sua lombar trava\nno fim do dia?"),
    (14.0,2.0,.5,8,'Fisio Aquática · Setor Marista',''),
    (42.1,2.6,.42,6,'aula acompanhada de perto',''),
    (45.1,2.6,.5,-6,'alongar sem dar embalo',''),
    (48.1,2.6,.45,6,'core firme pode ajudar a lombar',''),
    (54.1,2.0,.22,6,'em qualquer idade','')]
def esc(s): return s.replace(':','\\:').replace("'","\u2019")
def run(c): sp.run(c,check=True)
segs=[]
for i,(s,d,cx,v,txt,top) in enumerate(SH):
    x0=int(cx*1024-216); o=f'{W}/s{i}.mp4'
    f=(f"[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=40:2,eq=brightness=-0.08[bg];"
       f"[b]crop=432:576:'min(max({x0}+t*{v},0),592)':0,scale=1080:1440:flags=lanczos,unsharp=5:5:0.6,eq=saturation=1.05[fg];"
       f"[bg][fg]overlay=0:240")
    if top:
        lines=top.split('\n')
        for k,l in enumerate(lines):
            f+=f",drawtext=fontfile={FB}:text='{esc(l)}':fontsize=96:fontcolor=white:borderw=0:shadowcolor=black@0.55:shadowx=0:shadowy=6:x=(w-tw)/2:y={330+k*112}:alpha='min(1,max(0,(t-{0.25+k*0.35})*4))'"
    if txt:
        f+=(f",drawbox=x=0:y=1500:w=1080:h=0:c=black@0,drawtext=fontfile={FB}:text='{esc(txt)}':fontsize=66:fontcolor=white:box=1:boxcolor=0x0b2540@0.82:boxborderw=26:"
            f"x=(w-tw)/2:y=1470:alpha='min(1,max(0,(t-0.2)*5))'")
    run(['ffmpeg','-v','error','-y','-ss',str(s),'-t',str(d+0.4),'-i',SRC,'-filter_complex',f,'-r','30','-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',o]); segs.append((o,d+0.4))
# final: piscina desfocada + gota pinga + logo
o=f'{W}/end.mp4'; D=4.2
f=(f"[0:v]scale=-2:1920,crop=1080:1920,boxblur=18:2,eq=brightness=-0.05[bg];"
   f"[1:v]crop=307:512:379:0,scale=230:-1,format=rgba[drop];[1:v]scale=640:-1,format=rgba,fade=in:st=1.15:d=0.5:alpha=1[logo];"
   f"[bg][drop]overlay=x=(W-w)/2:y='if(lt(t,0.9),-420+(t/0.9)*(t/0.9)*1080,660)':enable='lt(t,1.2)'[b1];"
   f"[b1][logo]overlay=x=(W-w)/2:y=560[b2];"
   f"[b2]drawtext=fontfile={FB}:text='Pilates na Fisio Aquática':fontsize=64:fontcolor=white:shadowcolor=black@0.5:shadowy=5:x=(w-tw)/2:y=1120:alpha='min(1,max(0,(t-1.6)*4))',"
   f"drawtext=fontfile={FB}:text='Comenta PILATES':fontsize=88:fontcolor=0xffe066:shadowcolor=black@0.5:shadowy=6:x=(w-tw)/2:y=1250:alpha='min(1,max(0,(t-2.0)*4))',"
   f"drawtext=fontfile={FS}:text='e agende sua avaliação · Setor Marista, Goiânia':fontsize=40:fontcolor=white:shadowcolor=black@0.5:shadowy=4:x=(w-tw)/2:y=1375:alpha='min(1,max(0,(t-2.2)*4))'")
run(['ffmpeg','-v','error','-y','-ss','76','-t',str(D),'-i',SRC,'-loop','1','-t',str(D),'-i',LOGO,'-filter_complex',f,'-r','30','-an','-c:v','libx264','-crf','16','-pix_fmt','yuv420p',o]); segs.append((o,D))
# junta com dissolve 0.4s
ins=[]; [ins.extend(['-i',p]) for p,_ in segs]
fc=''; prev='[0:v]'; off=0
for k in range(1,len(segs)):
    off+=segs[k-1][1]-0.4; lab=f'[x{k}]'; fc+=f"{prev}[{k}:v]xfade=transition=fade:duration=0.4:offset={off:.2f}{lab};"; prev=lab
T=off+segs[-1][1]
fc+=f"[{len(segs)}:a]atrim=0:{T:.2f},afade=in:d=0.3,afade=out:st={T-1.2:.2f}:d=1.2,volume=0.9[a]"
run(['ffmpeg','-v','error','-y',*ins,'-i',MUS,'-filter_complex',fc.replace(prev+'[',prev+'[',1),'-map',prev,'-map','[a]','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',OUT])
print('ok',round(T,2))
