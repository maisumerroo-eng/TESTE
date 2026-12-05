const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('console',m=>console.log('console',m.text()));
await p.goto('http://127.0.0.1:8765/perf.html');await p.waitForFunction(()=>window.ready);
const t0=Date.now();
for(let i=0;i<20;i++){await p.evaluate(t=>window.renderAt(t),i/30);await p.screenshot({type:'jpeg',quality:92,path:i==19?'/tmp/claude-0/-home-user-TESTE/151644dd-f771-5776-88ec-0bf722e806a6/scratchpad/perf.jpg':undefined});}
console.log('ms/frame',(Date.now()-t0)/20);await b.close();})();
