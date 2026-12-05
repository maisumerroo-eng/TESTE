// uso: node render3d.js preview "0.5,3,..." outdir   |   node render3d.js full out.mp4 [t0] [t1]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const mode = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('http://127.0.0.1:8765/' + (process.env.SCENE || 'scene.html') + ''); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  if (mode === 'preview') {
    const ts = process.argv[3].split(',').map(Number); const out = process.argv[4];
    for (const t of ts) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: path.join(out, `p_${t}.jpg`), type: 'jpeg', quality: 85 }); }
  } else {
    const out = process.argv[3], fps = 30, t0 = Number(process.argv[4] || 0), t1 = Number(process.argv[5] || await p.evaluate(() => window.TOTAL));
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.round((t1 - t0) * fps); const st = Date.now();
    for (let i = 0; i < N; i++) { const t = t0 + i / fps; await p.evaluate(t => window.renderAt(t), t); const buf = await p.screenshot({ type: 'jpeg', quality: 93 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) console.log(`${t.toFixed(1)}s  ${((Date.now() - st) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
