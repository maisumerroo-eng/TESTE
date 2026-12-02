const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('http://127.0.0.1:8765/' + (process.env.SCENE || 'scene.html') + ''); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  await p.evaluate((tt) => { window.renderAt(tt); document.getElementById('ui').style.display = 'none'; document.getElementById('fx').style.display = 'none'; }, Number(process.argv[3] || 16.3));
  await p.screenshot({ path: process.argv[2], type: 'png' }); await b.close();
})();
