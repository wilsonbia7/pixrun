// V7-C event pictures: node v7cshot.js <root> <outDir> [anka|horse|both] [char]
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT, which = 'both', ch] = process.argv.slice(2);
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 10) { if (await ev(cond)) return true; await step(10); } return false; };
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png') }); console.log('shot', n, JSON.stringify(await ev('({d: Math.round(dist), a: ANKA.ph, h: HORSE.ph, r: RIDE.on, k: +RIDE.k.toFixed(2), y: +PL.y.toFixed(2), jet: +(ACTIVE.jetpack||0).toFixed(1), st: STATE})'))); };
  if (ch) await ev(`switchChar(${ch})`);
  if (which !== 'horse') {
    await ev('PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(3150)');
    console.log('anka planned', await until("ANKA.ph === 'wait'"), await ev('JSON.stringify({zG: Math.round(ANKA.zG), z1: Math.round(ANKA.z1), d: Math.round(dist)})'));
    await until("ANKA.ph === 'in'"); await step(20); await shot('a0_in');
    await step(30); await shot('a1_in');
    await step(30); await shot('a1b_in');
    await step(30); await shot('a2_in');
    await step(25); await shot('a2b_in');
    await until("ANKA.ph === 'carry'"); await step(20); await shot('a3_grab');
    await step(70); await shot('a4_carry');
    await step(120); await shot('a5_carry');
    await ev('doAction("left")'); await step(12); await shot('a6_bank');
    await until("ANKA.ph === 'out'", 900); await step(20); await shot('a7_out');
    await step(40); await shot('a8_out');
  }
  if (which !== 'anka') {
    await ev('PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(2230)');
    console.log('horse planned', await until("HORSE.ph === 'wait'"), await ev('JSON.stringify({zM: Math.round(HORSE.zM), zE: Math.round(HORSE.zE), d: Math.round(dist)})'));
    await until("HORSE.ph === 'come'"); await step(45); await shot('h1_come');
    await until("HORSE.ph === 'ride'"); await step(30); await shot('h2_ride');
    await step(55); await shot('h3_ride');
    await ev('doAction("up")'); await step(14); await shot('h4_jump');
    await step(60); await shot('h5_ride');
    await step(70); await shot('h6_ride');
    await until("HORSE.ph === 'leave'", 2400); await step(25); await shot('h7_leave');
  }
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
