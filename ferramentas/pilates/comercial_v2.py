"""Comercial Pilates v2: planos com super-resolução 4x (sr.py), tela cheia 9:16, easing/pullback, transições com direção,
legenda de anúncio (overlay alpha de ferramentas/fisio3d/pil_overlay.html), grain e SFX. Uso: python3 comercial_v2.py srdir overlay.mov out.mp4"""
import subprocess as sp, sys
R='/home/user/TESTE'; SRC=R+'/referencias/fisioaquatica/pilates/site/institucional-novo.mp4'
AU=R+'/referencias/fisioaquatica/'; MUS=AU+'reel/audio/musica_hopeful.mp3'; WH=AU+'aquinho/audio/sfx_whoosh.mp3'; POP=AU+'aquinho/audio/sfx_pop.mp3'; PA=AU+'pilates/audio/sfx_pa.wav'
SRD,OV,OUT=sys.argv[1:4]; W=SRD
import os; ND=os.environ.get('NARR')
def run(c): sp.run(c,check=True)
# (clip, duração, x inicial 0-1 da janela, x final, zoom inicial, zoom final)
SH=[('A',2.6,.45,.30,1.22,1.0),   # pullback da fachada
    ('B',2.0,.40,.55,1.0,1.08),
    ('C',2.6,.55,.40,1.0,1.07),
    ('D',2.6,.40,.55,1.07,1.0),
    ('E',2.6,.50,.38,1.0,1.07),
    ('F',2.0,.10,.30,1.06,1.0)]
segs=[]
for c,d,x0,x1,z0,z1 in SH:
    D=d+0.4; o=f'{W}/v2_{c}.mp4'; T=f'(on/30/{D})'; S=f'(3*{T}^2-2*{T}^3)'
    rng=1920-1296
    f=(f"crop=1296:2304:'{rng}*({x0}+({x1}-{x0})*(3*(t/{D})^2-2*(t/{D})^3))':0,"
       f"zoompan=z='({z0}+({z1}-{z0})*{S})*(1+0.17*min(max((on/30-{D/2:.2f})*10,0),1))':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,"
       f"eq=saturation=1.06:contrast=1.03,unsharp=5:5:0.35")
    run(['ffmpeg','-v','error','-y','-i',f'{W}/{c}.mp4','-t',str(D),'-vf',f,'-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',o]); segs.append((o,D))
o=f'{W}/v2_end.mp4'
run(['ffmpeg','-v','error','-y','-ss','79','-t','2.15','-i',SRC,'-vf','setpts=2*PTS,scale=-2:1920:flags=lanczos,crop=1080:1920,boxblur=10:2,eq=brightness=-0.06:saturation=1.15','-r','30','-t','4.2','-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p',o]); segs.append((o,4.2))
TR=['fade','smoothleft','smoothup','smoothleft','smoothright','fade']
ins=[]; [ins.extend(['-i',p]) for p,_ in segs]
fc=''; prev='[0:v]'; off=0; cuts=[]
for k in range(1,len(segs)):
    off+=segs[k-1][1]-0.4; cuts.append(off); lab=f'[x{k}]'
    fc+=f"{prev}[{k}:v]xfade=transition={TR[k-1]}:duration=0.4:offset={off:.2f}{lab};"; prev=lab
T=off+segs[-1][1]; n=len(segs)
fc+=f"[{n}:v]format=rgba[ov];{prev}[ov]overlay=0:0,noise=alls=5:allf=t,format=yuv420p[v];"
# áudio: trilha + whoosh nas transições + pop na gota e no CTA
fc+=f"[{n+1}:a]atrim=0:{T:.2f},afade=in:d=0.3,afade=out:st={T-1.3:.2f}:d=1.3,volume={0.5 if ND else 0.85}[m];"
mix=['[m]']; idx=n+2
st=[0]+cuts[:-1]; mids=[st[i]+SH[i][1]/2+0.2 for i in range(len(SH))]
ev=[(c-0.1,'wh') for c in cuts[:-1]]+[(m,'pa') for m in mids]+[(cuts[-1]-0.2,'wh')]+[(cuts[-1]+h,'pa') for h in (.36,.76,1.16)]
import os
ND=os.environ.get('NARR');NT=[0.2,2.3,4.95,7.35,9.3,12.4,15.6] if ND else []
for i,(t,k) in enumerate(ev):
    fc+=f"[{idx+i}:a]adelay={int(t*1000)}|{int(t*1000)},volume={0.35 if k=='wh' else (0.9 if k=='pa' else 0.5)}[e{i}];"; mix.append(f'[e{i}]')
for j,t in enumerate(NT):
    q=idx+len(ev)+j; fc+=f"[{q}:a]aresample=48000,adelay={int(t*1000)}|{int(t*1000)},volume=1.5[n{j}];"; mix.append(f'[n{j}]')
fc+=''.join(mix)+f"amix=inputs={len(mix)}:normalize=0,alimiter=limit=0.95,atrim=0:{T:.2f}[a]"
sfx=[]; [sfx.extend(['-i',{'wh':WH,'pa':PA}.get(k,POP)]) for _,k in ev]
for j in range(len(NT)): sfx.extend(['-i',f'{ND}/l{j}.wav'])
run(['ffmpeg','-v','error','-y',*ins,'-i',OV,'-i',MUS,*sfx,'-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',OUT])
print('ok',round(T,2),[round(c,2) for c in cuts])
