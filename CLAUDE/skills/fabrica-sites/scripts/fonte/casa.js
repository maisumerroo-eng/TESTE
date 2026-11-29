// Renderiza um texto em várias fontes do Google e mede a sobreposição (IoU) com um recorte do board.
// Uso: node casa.js <board.png> <x0,y0,x1,y1 em px> "<texto>" <peso> "<Fonte1|Fonte2|...>" [transform]
const {chromium}=require('playwright'); const fs=require('fs');
const [,,board,caixa,texto,peso,lista,caixaAlta]=process.argv; const [x0,y0,x1,y1]=caixa.split(',').map(Number);
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1600,height:400}});
  const fams=lista.split('|');
  const url='';
  const img=fs.readFileSync(board).toString('base64');
  const res=await p.evaluate(async({url,img,x0,y0,x1,y1,texto,fams,peso,caixaAlta})=>{
    const pesos=String(peso).split(',');const vars=[];
    for(const f of fams) for(const w of pesos){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+':wght@'+w+'&display=block';
      const ok=await new Promise(r=>{l.onload=()=>r(1);l.onerror=()=>r(0);document.head.appendChild(l)}); if(ok) vars.push([f,w]);}
    await document.fonts.ready; for(const [f,w] of vars){ try{await document.fonts.load(`${w} 100px "${f}"`)}catch(e){} }
    const im=new Image(); im.src='data:image/png;base64,'+img; await im.decode();
    const W=x1-x0,H=y1-y0; const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(im,x0,y0,W,H,0,0,W,H);
    const ink=(cv)=>{const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;const m=new Uint8Array(cv.width*cv.height);for(let i=0;i<m.length;i++){const l=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;m[i]=l<110?1:0}return m};
    const bbox=(m,w,h)=>{let a=w,b2=h,c2=-1,d=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]){a=Math.min(a,x);b2=Math.min(b2,y);c2=Math.max(c2,x);d=Math.max(d,y)}return [a,b2,c2,d]};
    const mB=ink(c); const [bx0,by0,bx1,by1]=bbox(mB,W,H); const bw=bx1-bx0+1,bh=by1-by0+1;
    const ref=document.createElement('canvas');ref.width=bw;ref.height=bh;ref.getContext('2d').drawImage(c,bx0,by0,bw,bh,0,0,bw,bh); const mR=ink(ref);
    const out=[];
    for(const [f,w] of vars){
      const t=document.createElement('canvas');t.width=3000;t.height=500;const tg=t.getContext('2d');tg.fillStyle='#fff';tg.fillRect(0,0,3000,500);
      tg.fillStyle='#0d1834';const sz=Math.min(300,Math.floor(2700/(texto.length*0.62)));tg.font=`${w} ${sz}px "${f}"`;tg.textBaseline='top';tg.fillText(caixaAlta?texto.toUpperCase():texto,20,60);
      const mT=ink(t);const [tx0,ty0,tx1,ty1]=bbox(mT,3000,500);if(tx1<0){out.push([f+' '+w,0,0]);continue}
      const s=document.createElement('canvas');s.width=bw;s.height=bh;s.getContext('2d').drawImage(t,tx0,ty0,tx1-tx0+1,ty1-ty0+1,0,0,bw,bh);const mS=ink(s);
      let inter=0,uni=0;for(let i=0;i<mS.length;i++){inter+=mS[i]&mR[i];uni+=mS[i]|mR[i]}
      const ar=((tx1-tx0+1)/(ty1-ty0+1))/(bw/bh);
      out.push([f+' '+w,+(inter/uni).toFixed(3),+ar.toFixed(3)]);
    }
    return out.sort((a,b)=>b[1]-a[1]);
  },{url,img,x0,y0,x1,y1,texto,fams,peso,caixaAlta:!!caixaAlta});
  res.slice(0,10).forEach(r=>console.log(r.join('  ')));
  await b.close();
})();
