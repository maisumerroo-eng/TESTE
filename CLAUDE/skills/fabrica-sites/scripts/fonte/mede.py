# compara caixas de tinta (texto escuro) entre o board e o print do site, em % da largura/altura
import sys, numpy as np
from PIL import Image
def caixas(arq):
    im=Image.open(arq).convert('RGB').resize((1376,768)); a=np.asarray(im).astype(int); ink=a.mean(2)<110
    H,W=ink.shape
    def bx(x0,x1,y0,y1):
        sub=ink[int(y0*H):int(y1*H),int(x0*W):int(x1*W)]; ys,xs=np.where(sub)
        if len(xs)==0: return None
        return (round(xs.min()/W*100+x0*100,1),round(xs.max()/W*100+x0*100,1),round(ys.min()/H*100+y0*100,1),round(ys.max()/H*100+y0*100,1))
    return {'menu':bx(.12,.47,.03,.12),'titulo1':bx(.05,.5,.19,.385),'titulo2':bx(.05,.43,.395,.6),'paragrafo':bx(.05,.5,.6,.72),'botao':bx(.09,.32,.73,.88)}
b=caixas(sys.argv[1]); s=caixas(sys.argv[2])
for k in b: print(f"{k:10s} board {b[k]}  site {s[k]}")
