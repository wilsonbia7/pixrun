// V8-A sky creature and sky pictures: node skyshot.js <root> <outDir>
// studio_<name>: three of a creature close to the camera (upstroke with the hand folded, level, downstroke; then from above),
// then each world's flights in place (day and night), with the clouds and the moon behind them
const { open, errors } = require('./lib');
const fs = require('fs'), path = require('path');
const STUDIO = [['crow', 0.55], ['bat', 0.35], ['eagle', 1.5], ['heron', 0.8], ['swan', 0.85], ['swift', 0.38], ['moth', 0.3]];
// [label, dist, EV_LIST index, how far in (s)]
const WORLD = [['w0_crows', 250, 0, 2], ['w0_swans', 250, 12, 3], ['w0_eagle', 300, 2, 3], ['w0_bats_n', 1000, 1, 1.5], ['w1_herons', 3080, 11, 2], ['w1_swans', 3080, 12, 2], ['w1_fireflies', 3800, 15, 0],
  ['w2_swifts', 7000, 13, 4], ['w2_crows', 7000, 0, 2], ['w2_bats', 6700, 1, 1.5], ['w3_moths', 9800, 14, 3], ['w3_moths_n', 9150, 14, 2]];
const SPEED = { crows: 6.5, bats: 9, herons: 4.2, swans: 5.5, moths: 2.2 };
(async () => {
  const [root, OUT] = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.__noLoop = true; window.requestAnimationFrame = () => 0; window.PIXRUN.god(true); window.PIXRUN.start(); });
  for (const [name, D] of STUDIO) {
    await page.evaluate(([name, D]) => {
      const X = window.__px(), T = X.THREE, R = X.renderer;
      const sc = new T.Scene(); sc.background = new T.Color(0x8fa6b8);
      sc.add(new T.HemisphereLight(0xdde8ff, 0x50483c, 1.4)); const dl = new T.DirectionalLight(0xfff2dc, 2.2); dl.position.set(3, 6, 4); sc.add(dl);
      const cam = new T.PerspectiveCamera(30, R.domElement.width / R.domElement.height, 0.1, 100); cam.position.set(0, 0, D * 10); cam.lookAt(0, 0, 0);
      const objs = window.__ev('[0,1,2,3,4,5].map(() => evPrep(evObj(' + JSON.stringify(name) + ')))');
      const ph = [-0.6, 0, 0.7], fold = window.__ev('EV_HAND[' + JSON.stringify(name) + '] ? EV_HAND[' + JSON.stringify(name) + '][2] : 0');
      objs.forEach((o, i) => {
        const col = i % 3, row = Math.floor(i / 3);
        o.position.set(0, (row ? -1 : 1) * D * 0.55 + (row ? 0 : -0.1 * D), 0).add(new T.Vector3(0, col * -D * 0.0, 0)); o.position.x = 0; o.position.y = (1 - col) * D * 1.6; o.position.x = (row - 0.5) * D * 1.25;
        o.rotation.set(row ? 1.25 : 0.18, row ? 0 : -0.35, 0);
        const f = ph[col]; o.userData.wings[0].rotation.x = f; o.userData.wings[1].rotation.x = -f;
        if (o.userData.hands) o.userData.hands[0].rotation.x = o.userData.hands[1].rotation.x = col === 0 ? fold : -0.08;
        o.scale.setScalar(1); sc.add(o);
      });
      R.setRenderTarget(null); R.render(sc, cam);
      for (const o of objs) sc.remove(o);
    }, [name, D]);
    await page.screenshot({ path: path.join(OUT, 'studio_' + name + '.png') });
    console.log('studio', name);
  }
  if (process.env.STUDIO_ONLY) { await close(); return; }
  for (const [label, d, i, secs] of WORLD) {
    const r = await page.evaluate(([d, i, secs, SPEED]) => {
      const X = window.__px(), E = X.ev; window.PIXRUN.jump(d); X.resetSpawner(d + 20); for (let k = 0; k < 30; k++) X.update(1 / 60);
      let ok = false, tries = 0; while (tries++ < 12) { E.resetEvents(); ok = E.EV_LIST[i].c(); E.EV_LIST[i].f(); if (E.ROADEV.length || E.EVT.length) break; for (let k = 0; k < 40; k++) X.update(1 / 60); }
      const ev = E.ROADEV.length ? E.ROADEV[E.ROADEV.length - 1] : E.EVT[E.EVT.length - 1];
      if (E.ROADEV.length) { let g = 0; while (ev.z - X.dist > 22 && g++ < 900) X.update(1 / 60); }
      else { ev.t = 0; if ('x' in ev && SPEED[ev.k]) ev.x = -(ev.dir || 1) * SPEED[ev.k] * secs; for (let k = 0; k < secs * 60; k++) X.update(1 / 60); }
      X.render(1 / 60);
      return { ok, k: ev.k, n: ev.objs.length, theme: X.curTheme, night: window.__ev('NIGHT'), x: ev.x && +ev.x.toFixed(1), t: +ev.t.toFixed(1), dur: ev.dur };
    }, [d, i, secs, SPEED]);
    console.log(label, JSON.stringify(r));
    await page.screenshot({ path: path.join(OUT, label + '.png') });
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
