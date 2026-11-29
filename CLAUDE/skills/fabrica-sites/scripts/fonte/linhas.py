import sys,numpy as np
from PIL import Image
def seg(arq):
    a=np.asarray(Image.open(arq).convert('RGB').resize((1376,768))).astype(int); ink=a.mean(2)<110; H,W=ink.shape
    sub=ink[int(.15*H):int(.62*H),int(.06*W):int(.42*W)]; r=np.where(sub.sum(1)>3)[0]; out=[];s=r[0];p=r[0]
    for y in r[1:]:
        if y-p>2: out.append((s,p)); s=y
        p=y
    out.append((s,p)); res=[(round((a+.15*H)/H*100,1),round((b+.15*H)/H*100,1)) for a,b in out]
    cols=np.where(ink[int(.2*H):int(.6*H),int(.05*W):int(.45*W)].sum(0)>0)[0]; return res,(round(cols.min()/W*100+5,1),round(cols.max()/W*100+5,1))
print('board',seg(sys.argv[1])); print('site ',seg(sys.argv[2]))
