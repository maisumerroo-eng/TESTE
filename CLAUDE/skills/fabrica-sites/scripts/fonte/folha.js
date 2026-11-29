// folha visual: recorte do board + o mesmo texto em cada fonte candidata (mesma altura). node folha.js board.png x0,y0,x1,y1 "texto" "Fonte:peso|..." saida.png
const {chromium}=require('playwright');const fs=require('fs');
const [,,board,caixa,texto,lista,saida]=process.argv;const [x0,y0,x1,y1]=caixa.split(',').map(Number);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:400}});
const fams=lista.split('|').map(s=>s.split(':'));
let html=`<style>body{margin:0;background:#ebe5de;font-size:0;width:1400px}.l{display:flex;align-items:center;gap:16px;padding:6px 10px;border-bottom:1px solid #ccc}.n{font:14px sans-serif;width:200px;color:#333}.t{color:#0d1834;white-space:nowrap}</style>`;
html+=fams.map(([f,w])=>`<link rel=stylesheet href="https://fonts.googleapis.com/css2?family=${f.replace(/ /g,'+')}:wght@${w}&display=block">`).join('');
const img='data:image/png;base64,'+fs.readFileSync(board).toString('base64');
const W=x1-x0,H=y1-y0, esc=1100/W;
html+=`<div class=l><span class=n>BOARD</span><div style="width:${W*esc}px;height:${H*esc}px;background:url(${img}) -${x0*esc}px -${y0*esc}px/${2752*esc}px auto"></div></div>`;
html+=fams.map(([f,w])=>`<div class=l><span class=n>${f} ${w}</span><span class=t style="font-family:'${f}';font-weight:${w};font-size:${H*esc*0.78}px">${texto}</span></div>`).join('');
await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.screenshot({path:saida,fullPage:true});await b.close();})();
