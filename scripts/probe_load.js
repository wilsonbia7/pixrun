const { chromium } = require('playwright');
const path = require('path');
const { serve } = require('./lib');
(async () => {
  const srv = await serve(path.resolve(process.argv[2]));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('console', (m) => { const t = m.text(); if (!/GL Driver|deprecated/.test(t)) console.log('[' + m.type() + '] ' + t.slice(0, 600)); });
  page.on('pageerror', (e) => console.log('[pageerror] ' + (e.stack || e.message).slice(0, 800)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  for (let i = 0; i < 40; i++) { await page.waitForTimeout(1000); const st = await page.evaluate(() => window.PIXRUN ? window.PIXRUN.state() : 'none'); if (st === 'menu') { console.log('menu after', i + 1, 's'); break; } if (i % 10 === 9) console.log('state', st); }
  await browser.close(); srv.close();
})();
