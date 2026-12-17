// Death / restart cycle test without shield.
const { chromium } = require('playwright');
const path = require('path'), http = require('http'), fs = require('fs');
const ROOT = process.argv[2], OUT = process.argv[3];
function serve(root) {
  return new Promise((res) => {
    const srv = http.createServer((req, rsp) => {
      let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
      const f = path.join(root, p);
      if (!f.startsWith(root) || !fs.existsSync(f)) { rsp.writeHead(404); rsp.end(); return; }
      rsp.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' });
      fs.createReadStream(f).pipe(rsp);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}
(async () => {
  const srv = await serve(ROOT);
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader', '--enable-webgl'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => logs.push('[' + m.type() + '] ' + m.text()));
  page.on('pageerror', (e) => logs.push('[pageerror] ' + (e.stack || e.message)));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/');
  await page.waitForFunction(() => window.PIXRUN && window.PIXRUN.state() === 'menu', null, { timeout: 120000 });
  for (let cycle = 0; cycle < 3; cycle++) {
    await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); });
    await page.waitForTimeout(2500);
    await page.evaluate(() => { window.PIXRUN.god(false); window.PIXRUN.stumble(); });
    await page.waitForTimeout(400);
    const s1 = await page.evaluate(() => window.PIXRUN.state());
    await page.evaluate(() => { if (window.__ev) window.__ev('HP.v = 8'); window.PIXRUN.stumble(); });   // v11: a scrape catches only with the health almost gone
    await page.waitForTimeout(3500);
    const s2 = await page.evaluate(() => window.PIXRUN.state());
    console.log('cycle', cycle, 'after 1st stumble:', s1, 'after 2nd:', s2);
    // v5: a death first opens the revive offer (test mode); give up to reach the results screen
    if (s2 === 'revive') { if (cycle === 0) await page.screenshot({ path: path.join(OUT, 'revive_real.png') }); await page.evaluate(() => window.PIXRUN.giveup()); await page.waitForTimeout(600); console.log('  after give up:', await page.evaluate(() => window.PIXRUN.state())); }
    if (cycle === 0) await page.screenshot({ path: path.join(OUT, 'over_real.png') });
    // back to menu / restart: tap center
    await page.mouse.click(195, 600);
    await page.waitForTimeout(1500);
    console.log('  after tap:', await page.evaluate(() => window.PIXRUN.state()));
  }
  console.log('--- console (' + logs.length + ') ---');
  for (const l of logs.slice(0, 40)) console.log(l.slice(0, 400));
  await browser.close(); srv.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
