// Can (SIR BEKÇİSİ) checks and pictures: node canshot.js <root> <outDir>
// the table entries, the mirror's static (it changes, the eyes are amber, red while stumbling), the wheel's rings turning, the
// final strike with the seal class (the rune on the mirror), switching away and back
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 12000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  const until = async (cond, max = 3000) => { for (let i = 0; i < max; i += 5) { if (await ev(cond)) return true; await step(5); } return false; };
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  // the mirror's pixels: a hash, the count of amber and red eye pixels
  const face = () => ev(`(() => { const d = CAN.cx.getImageData(0, 0, CAN.W, CAN.H).data; let h = 0, am = 0, rd = 0;
    for (let i = 0; i < d.length; i += 4) { h = (h * 31 + d[i] + d[i + 1] * 7) | 0; if (d[i] > 200 && d[i + 1] > 130 && d[i + 2] < 120) am++; if (d[i] > 200 && d[i + 1] < 90) rd++; }
    return JSON.stringify({ h, am, rd }); })()`).then(JSON.parse);

  // ---- 1. the table
  const ci = await ev("CHARS.findIndex((c) => c.id === 'can')");
  ok(ci === 15 && (await ev('CHARS.length')) === 16, 'Can is the sixteenth character (' + ci + ')');
  ok(await ev("CHARS[15].name === 'CAN' && CHARS[15].sub.length > 0 && CHARS[15].armour === false"), 'name and subtitle');
  ok(await ev("typeof CHAR_STORY.can === 'string' && CHAR_STORY.can.length > 200 && CHAR_STORY.can === CHAR_STORY.can.toUpperCase()"), 'his story is in the Yol Defteri, upper case');
  ok(await ev("FIN_CLS.can === 'seal' && FIN_COL.seal.length === 3"), 'the final strike uses the seal class');

  // ---- 2. on the menu: build him, the static moves, the rings turn
  await ev(`switchChar(${ci})`); await step(40);
  ok(await ev('!!(RIG.can && RIG.can.r1 && RIG.can.r2) && CAN.tex && CAN.mat.map === CAN.tex'), 'the rig carries the wheel rings and the mirror');
  ok(await ev("RIG.head.children.some((c) => c.isMesh && c.material === CAN.mat)"), 'the mirror face hangs on the head');
  const f0 = await face(); await step(12); const f1 = await face();
  ok(f0.h !== f1.h, 'the static changes from frame to frame');
  await ev('CAN.blink = 3; CAN.gT = 0; CAN.dg = 0; CAN.acc = 1'); await step(1);
  const fa = await face();
  ok(fa.am >= 10 && fa.rd === 0, 'amber eyes in the static ' + JSON.stringify(fa));
  const r0 = await ev('[RIG.can.r1.rotation.z, RIG.can.r2.rotation.z]'); await step(90); const r1 = await ev('[RIG.can.r1.rotation.z, RIG.can.r2.rotation.z]');
  ok(r1[0] > r0[0] + 0.3 && r1[1] < r0[1] - 0.5, 'the dial clicks round and the inner ring turns back ' + JSON.stringify([r0, r1]));
  await shot('1menu');

  // ---- 3. running: red eyes while stumbling, the wheel stays on the back
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(120);
  ok(await ev("RIG.bow.parent === RIG.torso"), 'the wheel rides on the back');
  await ev('PL.stumbleT = 0.45; CAN.blink = 3; CAN.gT = 0'); await step(14);
  const fr = await face();
  ok(fr.rd >= 6, 'red eyes while stumbling ' + JSON.stringify(fr));
  await step(120); await shot('2run');

  // ---- 4. the final strike on Tepegöz: the seal flies, the rune shows on the mirror
  await ev('PIXRUN.jump(120)');
  await fastUntil('TG.on', 30000); await fastUntil('TG.st === 1', 30000);
  await fastUntil("FIN.ph === 'in'", 60000);
  ok(await until("FIN.ph === 'win'"), 'the strike window opens ' + await ev('FIN.ph'));
  ok(await ev("FIN.cls === 'seal'"), 'the strike class is seal');
  const hits = await ev('FIN.hits');
  await page.keyboard.press('ArrowLeft');
  ok(await ev("FIN.ph === 'strike'"), 'the key strikes');
  await step(8); ok(await ev('CAN.gT > 0'), 'the rune is on the mirror while he strikes'); await shot('3strike');
  ok(await until("FIN.ph === 'hit'", 300), 'the seal hits'); ok((await ev('FIN.hits')) === hits + 1, 'one more hit');
  await step(4); await shot('4hit');
  await until("FIN.ph === 'done'", 600); await step(30);

  // ---- 5. switch away and back
  await ev("STATE = 'menu'"); await step(5);
  await ev('switchChar(1)'); await step(20);
  ok(await ev('!RIG.can && !RIG.head.children.some((c) => c.isMesh && c.material === CAN.mat)'), 'another character has no wheel rings and no mirror');
  await ev(`switchChar(${ci})`); await step(20);
  ok(await ev("!!RIG.can && CHARS[SAVE.char].id === 'can'"), 'back to Can');
  const errs = errors(logs);
  ok(errs.length === 0, 'errors ' + JSON.stringify(errs));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
