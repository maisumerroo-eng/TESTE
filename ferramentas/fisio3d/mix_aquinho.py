"""Mix do episódio do Aquinho: voz + trilha com ducking + SFX."""
import numpy as np, subprocess, sys, os
A = sys.argv[1]; OUT = sys.argv[2]; SR = 48000; T = 43.6; N = int(T * SR)
def load(p, ss=0.0, dur=None):
    cmd = ['ffmpeg','-v','error','-ss',str(ss)] + (['-t',str(dur)] if dur else []) + ['-i',os.path.join(A,p),'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def place(b,x,t,g=1.0):
    i=int(t*SR); j=min(N,i+len(x))
    if j>i: b[i:j]+=x[:j-i]*g
def fade(x,fi=.01,fo=.05):
    n=len(x); a=np.ones(n,np.float32); k=int(fi*SR); a[:k]=np.linspace(0,1,k); k=int(fo*SR); a[n-k:]=np.linspace(1,0,k); return x*a[:,None]
voice=np.zeros((N,2),np.float32); place(voice,load('voz_aquinho.mp3'),0.0)
mus=load('musica_pizzicato.mp3',0,T); mus=np.pad(mus,((0,max(0,N-len(mus))),(0,0)))[:N]
env=np.abs(voice).mean(1); k=int(.25*SR); env=np.convolve(env,np.ones(k)/k,'same')
duck=1-.55*np.clip(env/.03,0,1); k=int(.15*SR); duck=np.convolve(duck,np.ones(k)/k,'same')
g=np.ones(N,np.float32); g[N-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); mus=mus*(duck*g)[:,None]
sfx=np.zeros((N,2),np.float32)
pop,ding,wh,party,gota,bub=load('sfx_pop.mp3',0,.45),load('sfx_ding.mp3'),load('sfx_whoosh.mp3'),load('sfx_party.mp3'),load('sfx_gota.mp3'),load('sfx_bubbly.mp3',0,2.5)
place(sfx,wh,.35,.5); place(sfx,gota,2.6,1.0)
for t in [4.45,8.7,14.5,18.8,22.3,27.3,30.2,34.85,35.9,36.7,38.0,39.25]: place(sfx,wh,t-.18,.45)
for t in [0.05,5.5,8.75,12.0,14.5,18.85,20.3,22.35,27.35,30.25,32.5,34.9,39.25]: place(sfx,fade(pop),t,.55)
for t in [14.4,18.7,22.2,27.2,34.7]: place(sfx,ding,t,.6)
place(sfx,fade(bub,.01,.5),23.4,.5)
place(sfx,fade(party,.01,1.0),39.3,.4)
mix=voice+mus*.3+sfx; tmp=OUT+'.raw.wav'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',tmp],input=mix.astype(np.float32).tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i',tmp,'-af','loudnorm=I=-14:TP=-1.0:LRA=9','-ar',str(SR),OUT]); os.remove(tmp); print('ok',OUT)
