// Smoke test: load Pixrun in headless Chromium (SwiftShader WebGL), collect errors, take screenshots per theme.
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = process.argv[2];           // folder with index.html + three.min.js
const OUT = process.argv[3];            // screenshot folder
const DPR = +(process.argv[4] || 1);

function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; }
      const ext = path.extname(f);
      rsp.writeHead(200, { 'Content-Type': ext === '.js' ? 'text/javascript' : ext === '.html' ? 'text/html; charset=utf-8' : 'application/octet-stream' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  const srv = await serve(ROOT);
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: DPR, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => logs.push('[' + m.type() + '] ' + m.text()));
  page.on('pageerror', (e) => logs.push('[pageerror] ' + (e.stack || e.message)));
  const t0 = Date.now();
  await page.goto(url, { timeout: 120000 });
  await page.waitForFunction(() => window.PIXRUN && window.PIXRUN.state() === 'menu', null, { timeout: 120000 });
  console.log('menu ready in', Date.now() - t0, 'ms');
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, 'menu.png') });
  const gl = await page.evaluate(() => { const c = document.getElementById('g'); const g = c.getContext('webgl2'); return g ? { v: g.getParameter(g.VERSION), r: g.getParameter(g.RENDERER) } : null; });
  console.log('gl', JSON.stringify(gl));
  // start run
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(1000);
    console.log('t' + i, JSON.stringify(await page.evaluate(() => window.PIXRUN.info())));
  }
  await page.screenshot({ path: path.join(OUT, 'run_jungle.png') });
  for (const [d, name] of [[700, 'jungle_dusk'], [1050, 'jungle_night'], [2850, 'blend_to_canyon'], [3150, 'canyon'], [4300, 'canyon_b'], [6150, 'moon'], [9150, 'nebula'], [9480, 'nebula_warp'], [10300, 'nebula_b'], [12150, 'jungle2']]) {
    await page.evaluate((d) => window.PIXRUN.jump(d), d);
    await page.waitForTimeout(2500);
    console.log(name, JSON.stringify(await page.evaluate(() => window.PIXRUN.info())));
    await page.screenshot({ path: path.join(OUT, 'run_' + name + '.png') });
  }
  // power-ups
  for (const pu of ['jetpack', 'magnet', 'shield', 'ghost', 'sjump', 'x2']) await page.evaluate((p) => window.PIXRUN.pu(p), pu);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, 'run_powerups.png') });
  // death path (disable god, stumble twice)
  await page.evaluate(() => { window.PIXRUN.god(false); window.PIXRUN.stumble(); window.PIXRUN.stumble(); });
  await page.waitForTimeout(2500);
  console.log('state after double stumble', await page.evaluate(() => window.PIXRUN.state()));
  await page.screenshot({ path: path.join(OUT, 'over.png') });
  console.log('--- console (' + logs.length + ') ---');
  for (const l of logs.slice(0, 80)) console.log(l.slice(0, 600));
  await browser.close();
  srv.close();
})().catch((e) => { console.error('SMOKE FAIL', e); process.exit(1); });
