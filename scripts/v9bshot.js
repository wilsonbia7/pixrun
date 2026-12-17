// V9-B checks and pictures: node v9bshot.js <root> <outDir>
// outfits (paging, preview of a locked one, buying with gold, the run starting in the equipped one, TÖREN from its achievement),
// trails (choosing, buying with star shards, wearing, emitting in the menu and in a run, achievement trails), the PAZAR page
// (both tabs, Kut for gold, Esc), save round trip and a broken save
const { open } = require('./lib');
const path = require('path');
(async () => {
  const [root, OUT] = process.argv.slice(2);
  require('fs').mkdirSync(OUT, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  const step = (n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const fastUntil = (cond, max = 12000) => page.evaluate(([cond, max]) => { const X = window.__px(); for (let i = 0; i < max; i++) { if (window.__ev(cond)) return true; X.update(1 / 60); } return false; }, [cond, max]);
  const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const shot = (n) => page.screenshot({ path: path.join(OUT, n + '.png') });
  const tapId = async (id) => { const b = await ev(`(() => { const b = BTNS.find((b) => b.id === '${id}'); return b ? [b.x + b.w / 2, b.y + b.h / 2] : null; })()`); if (!b) return false; await ev(`tap(${b[0]}, ${b[1]})`); return true; };
  // a fingerprint of the hero's colours (material colours and vertex colours)
  const fp = () => ev(`(() => { let s = 0, n = 0; RIG.root.traverse((o) => { if (!o.isMesh) return; const m = o.material; if (m && m.color) { s += m.color.r * 3 + m.color.g * 5 + m.color.b * 7; n++; } const c = o.geometry && o.geometry.attributes.color; if (c) for (let i = 0; i < c.array.length; i += 97) { s += c.array[i] * ((i % 7) + 1); n++; } }); return Math.round(s * 1000) / 1000 + ':' + n; })()`);
  // V10: the purchase rules are the friends build's; the dev build's HER ŞEY AÇIK (test mode) would open everything
  await ev('SAVE.testRev = false; SAVE.trails = SAVE.trails.filter((k) => !trDef(k) || !trDef(k).cost && !trDef(k).ach); SAVE.trail = ""');
  const id0 = await ev('CHARS[SAVE.char || 0].id');

  // ---- 1. the outfit row
  await ev('SAVE.coins = 0; SAVE.shards = 0; SAVE.kut = 0; writeSave()');
  await step(30); await shot('1menu');
  ok(await ev("['ofPrev', 'ofNext', 'shOpen'].every((k) => BTNS.some((b) => b.id === k))"), 'the outfit row and the PAZAR button are on the menu');
  const fA = await fp();
  ok(await ev(`ofShown('${id0}') === 0 && OF.fn === null`), 'ASIL is worn and not recoloured');
  await tapId('ofNext'); await step(10);
  ok(await ev(`ofShown('${id0}') === 1 && ofEquipped('${id0}') === 0`), 'KIŞ is shown but not worn (not owned)');
  const fK = await fp(); ok(fK !== fA, 'the hero is recoloured for the preview');
  ok(await ev("BTNS.some((b) => b.id === 'ofBuy')"), 'a price button for KIŞ'); await shot('2preview');
  await tapId('ofBuy'); await step(2);
  ok(await ev("SAVE.coins === 0 && !SAVE.owned.length && /YETMİYOR/.test(OF.msg)"), 'not enough gold: nothing bought, says so'); await shot('3nogold');
  await ev('SAVE.coins = 5000'); await tapId('ofBuy'); await step(4);
  ok(await ev(`SAVE.coins === 4000 + ACH.find((a) => a.id === 'outfit').rw.g && SAVE.owned.includes('${id0}:1') && ofEquipped('${id0}') === 1 && SAVE.st.outfits === 1`), 'bought KIŞ for 1.000 gold and wearing it (YENİ KAFTAN paid on top)');
  await step(10); ok(await ev("SAVE.ach.includes('outfit')"), 'YENİ KAFTAN achievement'); await shot('4bought');
  await tapId('ofNext'); await step(6);
  ok(await ev(`ofShown('${id0}') === 2 && ofEquipped('${id0}') === 1`), 'paging on to KÜL keeps KIŞ worn');
  const fL = await fp(); ok(fL !== fK && fL !== fA, 'KÜL looks different again');
  await tapId('ofNext'); await step(6);
  ok(await ev(`ofShown('${id0}') === 3 && !BTNS.some((b) => b.id === 'ofBuy')`), 'TÖREN cannot be bought'); await shot('5toren');
  // a run starts in the worn one
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(30);
  ok(await ev(`STATE === 'run' && ofShown('${id0}') === 1`), 'the run starts in KIŞ');
  ok((await fp()) === fK, 'and the hero really wears KIŞ');
  // TÖREN from its achievement: 2 km in one run with this character
  await ev(`SAVE.st['c_${id0}'] = 2100; achCheck()`); await step(10);
  ok(await ev(`SAVE.ach.includes('ch_${id0}') && SAVE.owned.includes('${id0}:3')`), 'the 2 km achievement opens TÖREN');
  await ev("GOD = false; die('crash')"); await fastUntil("STATE === 'over' || STATE === 'revive'", 400);
  if (await ev("STATE === 'revive'")) await ev('finishRun()');
  await ev('toMenu()'); await step(20);
  ok(await ev("STATE === 'menu'"), 'back on the menu');
  await tapId('ofNext'); await tapId('ofNext'); await step(4);
  ok(await ev(`ofEquipped('${id0}') === 3`), 'TÖREN is worn when paged to'); await shot('6toren_worn');
  // other characters keep their own
  await ev('switchChar(1); SAVE.char = 1'); await step(6);
  const id1 = await ev('CHARS[1].id');
  ok(await ev(`ofEquipped('${id1}') === 0 && OF.fn === null`), 'another character is still in ASIL');
  await ev('switchChar(0); SAVE.char = 0'); await step(6);
  ok(await ev(`ofEquipped('${id0}') === 3 && OF.fn !== null`), 'and the first is still in TÖREN');

  // ---- 2. the PAZAR page: trails
  ok(await tapId('shOpen'), 'tap PAZAR'); await step(4);
  ok(await ev('SHOP.open && SHOP.tab === 0 && STATE === "menu"'), 'the page opens on İZLER');
  await shot('7shop');
  await tapId('shSel1'); await step(30);
  ok(await ev("TR.show === 'kivilcim'"), 'choosing a trail shows it on the hero');
  const cols = await ev("TRAILS[0].cols");
  ok(await ev(`PARTS.filter((p) => ${JSON.stringify(cols)}.includes(p.g)).length > 5`), 'its sparks fly in the menu');
  await shot('8sel');
  await tapId('shBuy'); await step(2);
  ok(await ev("!SAVE.trails.length && /YETMİYOR/.test(SHOP.msg)"), 'not enough star shards: nothing bought');
  await ev('SAVE.shards = 20'); await tapId('shBuy'); await step(4);
  ok(await ev("SAVE.trails.includes('kivilcim') && SAVE.trail === 'kivilcim' && SAVE.shards === 14 + ACH.find((a) => a.id === 'trail').rw.s && SAVE.st.trails === 1"), 'bought for 6 star shards and worn (İZ BIRAKAN paid on top)');
  await step(10); ok(await ev("SAVE.ach.includes('trail')"), 'İZ BIRAKAN achievement'); await shot('9bought');
  // a second, then wearing the first again, then none
  await tapId('shSel8'); await step(2); await tapId('shBuy'); await step(2);
  ok(await ev("SAVE.trail === 'kristal' && SAVE.shards === 2 + 2"), 'KRİSTAL bought too (the achievement gave 2 back)');
  await tapId('shSel1'); await tapId('shSel1'); await step(2);
  ok(await ev("SAVE.trail === 'kivilcim'"), 'a second tap wears an owned one');
  await tapId('shSel0'); await step(2); await tapId('shWear'); await step(2);
  ok(await ev("SAVE.trail === ''"), 'İZ YOK takes it off');
  await tapId('shSel1'); await tapId('shSel1');
  // an achievement trail: locked until earned
  await tapId('shSel9'); await step(2);
  ok(await ev("!BTNS.some((b) => b.id === 'shBuy') && !BTNS.some((b) => b.id === 'shWear')"), 'GÖLGE cannot be bought'); await shot('10locked');
  await ev("SAVE.st.clean = 2100; achCheck()"); await step(2);
  ok(await ev("SAVE.trails.includes('golge')"), 'TEMİZ YOL opens GÖLGE');
  // keyboard on the page
  await page.keyboard.press('ArrowRight'); await step(2); ok(await ev('SHOP.sel === 10'), 'arrow keys move the choice');
  // ---- 3. Kut
  await tapId('shTab1'); await step(4); await shot('11kut');
  const c0 = await ev('SAVE.coins');
  await tapId('shKut'); await step(2);
  ok(await ev(`SAVE.kut === 1 && SAVE.coins === ${c0} - KUT_PRICE`), 'a Kut for 1.000 gold');
  await tapId('shKut'); await step(2); ok(await ev('SAVE.kut === 2'), 'and another (no limit)');
  await ev('SAVE.coins = 10'); await tapId('shKut'); await step(2);
  ok(await ev("SAVE.kut === 2 && SAVE.coins === 10 && /YETMİYOR/.test(SHOP.msg)"), 'not enough gold: no Kut');
  await shot('12kut_after');
  await page.keyboard.press('Escape'); await step(2);
  ok(await ev('!SHOP.open && STATE === "menu"'), 'Esc closes the page');
  ok(await ev('window.__pxMenuBack() === false || !SHOP.open'), 'the back chain is intact');

  // ---- 4. a run with the trail
  await ev('PIXRUN.god(true); PIXRUN.start()'); await step(20);
  ok(await fastUntil('dist > 120', 4000), 'running');
  await step(20);
  const n = await ev(`PARTS.filter((p) => ${JSON.stringify(cols)}.includes(p.g) && p.z < dist + 1 && p.z > dist - 12).length`);
  ok(n > 5, 'the trail is left on the road behind the hero (' + n + ')');
  await shot('13run');
  await ev("GOD = false; die('crash')"); await fastUntil("STATE === 'over' || STATE === 'revive'", 400);
  if (await ev("STATE === 'revive'")) await ev('finishRun()');

  // ---- 5. the save
  const sv = await ev('JSON.parse(localStorage.getItem(SAVE_KEY))');
  ok(sv.trail === 'kivilcim' && sv.trails.includes('golge') && sv.owned.includes(id0 + ':1') && sv.owned.includes(id0 + ':3') && sv.outfit[id0] === 3 && sv.kut === 2, 'outfits, trails and Kut are in the save');
  await ev("localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(JSON.parse(localStorage.getItem(SAVE_KEY)), { outfit: [3], owned: 7, trail: 'yok', trails: ['zz', 'kar'] }))); loadSave()");
  ok(await ev("!Array.isArray(SAVE.outfit) && Array.isArray(SAVE.owned) && SAVE.trail === '' && JSON.stringify(SAVE.trails.filter((k) => k !== 'golge')) === '[\"kar\"]'"), 'a broken save is repaired');
  ok(await ev(`SAVE.trails.includes('golge') && SAVE.owned.includes('${id0}:3')`), 'achievement rewards come back from the achievements');

  const errs = logs.filter((l) => /error|Uncaught/i.test(l));
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  await close();
})();
