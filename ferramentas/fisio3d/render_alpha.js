// node render_alpha.js page.html out.mov TOTAL  -> PNG em MOV com alpha
const { chromium } = require('playwright'); const { spawn } = require('child_process');
(async()=>{const [page,out,T]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('http://127.0.0.1:8765/'+page);await p.waitForFunction(()=>window.ready,null,{timeout:60000});
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','png','-pix_fmt','rgba',out],{stdio:['pipe','inherit','inherit']});
const N=Math.round(Number(T)*30);for(let i=0;i<N;i++){await p.evaluate(t=>window.renderAt(t),i/30);const buf=await p.screenshot({type:'png',omitBackground:true});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();})();
