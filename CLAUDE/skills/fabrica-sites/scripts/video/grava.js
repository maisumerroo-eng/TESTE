// Grava o palco em quadros JPEG (CDP screencast) + linha do tempo. Uso: node grava.js <porta> [pagina=stage.html] [LxA=1280x720] [pasta=quadros]
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const [,,PORTA='8128',PAG='stage.html',TAM='1280x720',PASTA='quadros']=process.argv; const [VW,VH]=TAM.split('x').map(Number);
const dir=path.join(process.cwd(),PASTA); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir);
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
  const p=await b.newPage({viewport:{width:VW,height:VH},deviceScaleFactor:1});
  await p.goto(`http://localhost:${PORTA}/${PAG}`,{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(3000);
  const cdp=await p.context().newCDPSession(p); const quadros=[]; let n=0;
  cdp.on('Page.screencastFrame',async f=>{const t=f.metadata.timestamp?f.metadata.timestamp*1000:Date.now();
    const arq=path.join(dir,`q${String(n++).padStart(5,'0')}.jpg`); fs.writeFileSync(arq,Buffer.from(f.data,'base64'));
    quadros.push([t,arq]); cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:VW,maxHeight:VH,everyNthFrame:1});
  await p.waitForTimeout(400);
  await p.evaluate(()=>{window.rodar()});
  await p.waitForFunction(()=>window.__fim,null,{timeout:200000,polling:500});
  await p.waitForTimeout(300); await cdp.send('Page.stopScreencast');
  const {inicio,fim}=await p.evaluate(()=>({inicio:window.__ini,fim:window.__fim}));
  fs.writeFileSync(path.join(process.cwd(),PASTA+'.json'),JSON.stringify({inicio,fim,quadros}));
  console.log('quadros',quadros.length,'duração',(fim-inicio)/1000);
  await b.close();
})();
