const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('ERR', m.text()); });
  await p.goto('http://127.0.0.1:8765/aquinho.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  for (const t of [6.0, 6.25, 25.5]) { await p.evaluate(t => window.renderAt(t), t); await p.screenshot({ path: process.argv[2] + `/c_${t}.jpg`, type: 'jpeg', quality: 88 }); }
  await b.close();
})();
