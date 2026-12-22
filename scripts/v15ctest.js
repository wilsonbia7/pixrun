// V15-C checks: the road choice at a chapter's end, the dark road (fog, night, one more boss attack, its reward), the map's road
// switch, both endings with the shadow as the last boss on the dark one, and the ANSİKLOPEDİ page. node v15ctest.js <root> <outDir>
const { open, errors } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const J = async (s) => JSON.parse(await ev('JSON.stringify(' + s + ')'));
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = async (n) => { await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 300000 }); console.log('shot', n); };
  const btn = (id) => ev(`(() => { const b = BTNS.find((b) => b.id === ${JSON.stringify(id)}); return b ? JSON.stringify(b) : null; })()`).then((s) => s && JSON.parse(s));
  const press = async (id) => { const b = await btn(id); if (!b) return false; await ev(`tap(${b.x + b.w / 2}, ${b.y + b.h / 2})`); await step(2); return true; };
  const play = () => page.evaluate(() => { const X = window.__px(), seen = []; for (let i = 0; i < 60000; i++) { if (window.__ev("STATE === 'over'")) return [i, seen]; const k = window.__ev("(CR.on ? CR.kind : TG.on ? 'tg' : '')"); if (k && seen[seen.length - 1] !== k) seen.push(k); if (window.__ev("FIN.ph === 'win'")) window.__ev('finAct()'); X.update(1 / 60); } return [-1, seen]; });
  await step(30); await ev('SAVE.cheat = Object.assign(SAVE.cheat || {}, { boss: true })');   // V19: a full-HP boss escapes; the finisher is what is tested here

  // ---- 1. the dark road into chapter 2
  await ev('SAVE.stDark = 0; SAVE.stEnd = 0; SAVE.encL = 0; SAVE.encS = 0; SAVE.encB = 0; SAVE.keys = 0');
  await ev('stSetPath(1, true); storyBegin(1)'); await step(5);
  ok(await ev('STORY.dark === true && STATE === "story"'), 'chapter 2 on the dark road opens');
  ok(await ev('dayPhase > 0.5 && NIGHT'), 'it is night: ' + await ev('dayPhase.toFixed(2)'));
  ok(await ev("CRS.albasti.sched().length === 7 && CRS.albasti.sched()[6][0] === 'wall'"), 'the boss has one attack more (a wall after its last high one)');
  await ev('storyGo(); countdown = 0; PIXRUN.god(true)'); await step(3);
  ok(await ev("RUNEV.k === 'pus'"), 'the fog comes down');
  await step(200); await shot('01_dark_road');
  const k0 = await ev('SAVE.keys || 0');
  const r1 = await play();
  console.log('chapter 2 dark', JSON.stringify(r1[1]));
  ok(r1[0] >= 0 && await ev('STORY.won'), 'chapter 2 won on the dark road');
  ok(await ev('STORY.pay === 600 && STORY.key') && (await ev('SAVE.keys')) >= k0 + 1, 'the dark road pays 600 and a key');
  await step(30); await shot('02_choice');
  ok(!!(await btn('stAk')) && !!(await btn('stKara')), 'the end screen offers AK YOL and KARA YOL');
  ok(await ev('!CRS.albasti.sched().length || (STORY.dark && CRS.albasti.sched().length === 7)'), 'still enraged while that chapter is on screen');
  await press('stKara');
  ok(await ev('STATE === "story" && STORY.ch === 2 && STORY.dark && stDarkCh(2)'), 'KARA YOL opens chapter 3 on the dark road and remembers it');
  await ev('toMenu()'); await step(3);
  ok(await ev('CRS.albasti.sched().length === 6'), 'outside the story the boss is as before');

  // ---- 2. the light road
  await ev('stSetPath(3, false); storyBegin(3); storyGo(); countdown = 0; PIXRUN.god(true)'); await step(3);
  ok(await ev("!STORY.dark && dayPhase < 0.5 && RUNEV.k === ''"), 'the light road: day, no fog');
  const r2 = await play();
  ok(r2[0] >= 0 && await ev('STORY.won && STORY.pay === 300 && !STORY.key'), 'chapter 4 won on the light road, it pays 300');
  await ev('toMenu()'); await step(3);

  // ---- 3. the map
  await ev('STMAP.open = true; STMAP.sel = 4'); await step(3);
  ok(await ev('!stDarkCh(4)'), 'chapter 5 on the light road');
  await press('stPath'); ok(await ev('stDarkCh(4)'), 'the map switches chapter 5 to the dark road');
  await step(2); await shot('03_map');
  await ev('STMAP.sel = 8'); await step(2);
  ok(await ev("stBoss(8) === 'kokboz'"), 'three dark roads: the last boss is still KÖK BOZ AT');
  await ev('stSetPath(6, true)'); await step(2);
  ok(await ev("stKara() && stBoss(8) === 'golge'"), 'four dark roads: the last boss is the shadow');
  await shot('04_map_kara'); await ev('STMAP.open = false'); await step(2);

  // ---- 4. the dark ending
  await ev('storyBegin(8)'); await step(40);
  ok(await ev("STORY.boss === 'golge' && CR.M.golge && CR.M.golge.root.visible"), 'the last chapter opens with the shadow beside the road');
  await shot('05_last_intro');
  await ev('storyGo(); countdown = 0; PIXRUN.god(true)'); await step(2);
  const r3 = await play();
  console.log('last chapter dark', JSON.stringify(r3[1]), await ev('Math.round(dist - STORY.z0)'));
  ok(r3[1].includes('kokboz') && r3[1].includes('golge'), 'KÖK BOZ AT first, then the shadow');
  ok(r3[0] >= 0 && await ev('STORY.won && STORY.beat'), 'the shadow beaten, the story done');
  await step(20); await shot('06_last_done');
  ok(!!(await btn('stEnd')) && !(await btn('stAk')), 'SONU GÖR, no road choice after the last chapter');
  const c0 = await ev('SAVE.coins');
  await press('stEnd'); await step(200);
  ok(await ev('ENDP.open && ENDP.k === 2 && (SAVE.stEnd & 2)'), 'the dark ending');
  ok((await ev('SAVE.coins')) === c0 + 1000, 'first time: +1000 gold');
  await shot('07_end_kara');
  await press('stEndX'); ok(await ev('!ENDP.open && STATE === "over"'), 'KAPAT goes back to the end screen');
  await ev('toMenu()'); await step(3);

  // ---- 5. the light ending
  await ev('SAVE.stDark = 0; storyBegin(8); storyGo(); countdown = 0; PIXRUN.god(true)'); await step(2);
  ok(await ev("STORY.boss === 'kokboz'"), 'light roads: KÖK BOZ AT is the last boss');
  const r4 = await play();
  ok(r4[0] >= 0 && await ev('STORY.won'), 'the last chapter won on the light road');
  await step(10); const c1 = await ev('SAVE.coins');
  await press('stEnd'); await step(300);
  ok(await ev('ENDP.open && ENDP.k === 1 && SAVE.stEnd === 3'), 'the light ending, both seen');
  await shot('08_end_ak');
  await press('stEndX'); await press('stEnd'); await step(2);
  ok((await ev('SAVE.coins')) === c1 + 1000, 'the gift only once per ending');
  await ev('ENDP.open = false; toMenu()'); await step(5);

  // ---- 6. ANSİKLOPEDİ
  await press('nvYurt'); await step(2); ok(!!(await btn('encOpen')), 'YURT has ANSİKLOPEDİ');
  await shot('09_menu');
  const enc = await J('{ L: SAVE.encL, S: SAVE.encS, B: SAVE.encB, n: encCount() }');
  console.log('enc', JSON.stringify(enc));
  ok((enc.L & 0b100001010) === 0b100001010 && !(enc.L & 0b011110000), 'the lands run are known, the others not');
  ok(await ev("encBeat('golge') && encBeat('kokboz') && encBeat('albasti') && !encSeen('buzcan')"), 'the bosses met are known, the others not');
  await press('encOpen'); ok(await ev('ENC.open'), 'it opens'); await step(2);
  await press('encS1'); await step(2); await shot('10_enc_lands');
  await press('encT1'); await press('encS9'); await step(2); await shot('11_enc_bosses');
  ok(await ev('ENC.tab === 1 && ENC.sel === 9'), 'the PATRONLAR tab, the shadow chosen');
  await ev('__pxMenuBack()'); ok(await ev('!ENC.open'), 'back closes it');

  // ---- 7. the endless run untouched
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(3);
  ok(await ev("STATE === 'run' && !stOn() && CRS.albasti.sched().length === 6"), 'the endless run as before');
  const er = errors(logs);
  ok(er.length === 0, 'no errors in the console' + (er.length ? ': ' + er.slice(0, 5).join(' | ') : ''));
  await close();
})();
