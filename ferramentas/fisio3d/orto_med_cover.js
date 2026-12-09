const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://127.0.0.1:8765/orto_med.html'); await p.waitForFunction(() => window.ready, null, { timeout: 120000 });
  await p.evaluate(() => window.renderCover()); await p.waitForTimeout(300);
  await p.screenshot({ path: '/home/user/TESTE/referencias/fisioaquatica/ortopedica/render/capa_orto_med.png' });
  await b.close();
})();
