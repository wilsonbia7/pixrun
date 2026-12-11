// v6-G core retheme shots: node v6gshots.js <build> <out>
const { open, errors } = require(process.cwd() + '/scripts/lib');
const path = require('path'), OUT = process.argv[3];
const SETS = {
  obs: `addObs('laserbar', -1, dist + 11, 3); addObs('lasergate', 1, dist + 11, 3); addObs('gravvent', 0, dist + 8, 3);`,
  pads: `addObs('gravramp', -1, dist + 9, 3); addObs('magpad', 0, dist + 9, 3); addObs('springpad', 1, dist + 9, 3);`,
  props: `addProp({ n: 'neb_pipe', x: 5.4, ry: 0 }, dist + 27, 1); addProp({ n: 'neb_lamp', x: -5.9, mir: false }, dist + 30, -1); addProp({ n: 'neb_beacon', x: 5.0 }, dist + 21, 1); addProp({ n: 'neb_sentry', x: -4.2, y: 3.6 }, dist + 24, -1); placeWarp(Math.ceil((dist + 34) / 10) * 10);`,
};
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 2 });
  await page.evaluate(() => { window.PIXRUN.god(true); window.PIXRUN.start(); window.requestAnimationFrame = () => 0; });
  for (const D of [9300, 10166]) for (const k in SETS) {
    await page.evaluate(([D, code]) => {
      const X = window.__px(); window.PIXRUN.jump(D); X.resetSpawner(D + 400); X.SP.cursor = D + 400;
      window.__ev('for (const o of OBS) { if (o.obj) o.obj.visible = false; o.gone = true; } for (const p of PROPS) if (p.obj && Math.abs(p.x || 0) < 7) p.obj.visible = false;');
      for (let i = 0; i < 30; i++) X.update(1 / 60);
      window.__ev(code);
      for (let i = 0; i < 6; i++) X.update(1 / 60); X.render(1 / 60); X.render(1 / 60);
    }, [D, SETS[k]]);
    await page.screenshot({ path: path.join(OUT, `g_${k}_${D}.png`) });
  }
  console.log('errors', JSON.stringify(errors(logs))); await close();
})();
