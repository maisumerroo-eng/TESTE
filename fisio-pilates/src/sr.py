"""Super-resolução 4x (Real-ESRGAN general x4v3 ONNX) de recortes do institucional.
Uso: python3 sr.py modelo.onnx fonte.mp4 inicio dur x0 largura saida.mp4"""
import sys,subprocess as sp,numpy as np,onnxruntime as ort
M,SRC,ss,d,x0,w,OUT=sys.argv[1:8];ss,d,x0,w=float(ss),float(d),int(x0),int(w)
s=ort.InferenceSession(M,providers=['CPUExecutionProvider']);inp=s.get_inputs()[0].name
H=576;rd=sp.Popen(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',SRC,'-vf',f'crop={w}:{H}:{x0}:0','-r','30','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=sp.PIPE)
wr=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w*4}x{H*4}','-r','30','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',OUT],stdin=sp.PIPE)
n=w*H*3
while True:
    b=rd.stdout.read(n)
    if len(b)<n:break
    x=np.frombuffer(b,np.uint8).reshape(H,w,3).astype(np.float32).transpose(2,0,1)[None]/255
    o=s.run(None,{inp:x})[0][0];wr.stdin.write((np.clip(o,0,1).transpose(1,2,0)*255+.5).astype(np.uint8).tobytes())
wr.stdin.close();wr.wait();print('ok',OUT)
