// V8-B story book: node bookshot.js <build> <outdir> — glyph check of every text, the menu buttons, both tabs, a locked page,
// unlocking by world arrival, Esc / Enter / back handling, swipe page turns
const { open, errors } = require('./lib');
(async () => {
  const [root, out] = process.argv.slice(2);
  require('fs').mkdirSync(out, { recursive: true });
  const { page, logs, close } = await open(root, { dpr: 1 });
  await page.waitForTimeout(3000);
  const ev = (s) => page.evaluate((s) => window.__ev(s), s);
  // every character of every text must exist in the pixel font
  console.log('missing glyphs', await ev(`(() => { const bad = new Set(); const chk = (t) => { for (const c of t) if (c !== ' ' && !FONT[c] && !DIAC[c]) bad.add(c); };
    for (const p of BOOK_STORY) { chk(p.t); chk(p.s); } for (const k in CHAR_STORY) chk(CHAR_STORY[k]); for (const c of CHARS) { chk(c.name); chk(c.sub); if (!CHAR_STORY[c.id]) bad.add('nostory:' + c.id); }
    return JSON.stringify([...bad]); })()`));
  console.log('longest page lines', await ev(`(() => { const pw = Math.min(W - 12, 300) - 28; let m = 0, who = ''; const f = (s, n) => { const L = wrapText(s, pw, 1).length; if (L > m) { m = L; who = n; } };
    BOOK_STORY.forEach((p) => f(p.s, p.t)); for (const k in CHAR_STORY) f(CHAR_STORY[k], k); return JSON.stringify({ W, H, m, who }); })()`));
  await ev("SAVE.bk = 0; SAVE.bkRead = 0;");
  await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/1_menu.png' });
  await ev("onButton('bkOpen')");
  await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/2_story0.png' });
  await ev("onButton('bkNext'); onButton('bkNext')");
  await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/3_locked.png' });
  // a run reaches the forest: page 1 opens, the menu button blinks for it
  console.log('enter on book (state must stay menu):', (await page.keyboard.press('Enter'), await page.evaluate(() => window.PIXRUN.state())));
  await ev("BOOK.open = false; worldCard(0, 1, 18); worldCard(1, 2, 3020);");
  console.log('after arrivals bk / unread:', await ev("[SAVE.bk, bookUnread(), JSON.parse(localStorage.getItem(SAVE_KEY)).bk]"));
  await ev("onButton('bkOpen')");
  await page.waitForTimeout(200);
  console.log('opened at page', await ev("[BOOK.tab, BOOK.pg[0], BOOK_STORY[BOOK.pg[0]].t, SAVE.bkRead]"));
  await page.screenshot({ path: out + '/4_forest.png' });
  await ev("onButton('bkNext')");
  await page.waitForTimeout(150);
  await page.screenshot({ path: out + '/5_swamp.png' });
  await ev("onButton('bkTab1')");
  await page.waitForTimeout(150);
  await page.screenshot({ path: out + '/6_char.png' });
  const shots = [];
  for (let i = 0, n = await ev('CHARS.length'); i < n; i++) {
    await ev(`BOOK.pg[1] = ${i}; BOOK.flashT = 0;`);
    await page.waitForTimeout(80);
    if ([4, 8, 11, 14, 15].includes(i)) { await page.screenshot({ path: out + '/7_char' + i + '.png' }); shots.push(i); }
  }
  // swipe left turns forward
  const before = await ev("BOOK.pg[1]");
  await page.mouse.move(300, 420); await page.mouse.down(); await page.mouse.move(200, 425, { steps: 5 }); await page.mouse.move(120, 425, { steps: 5 }); await page.mouse.up();
  console.log('swipe', before, '->', await ev("BOOK.pg[1]"), 'state', await ev("STATE"));
  await page.keyboard.press('ArrowLeft');
  console.log('arrow left ->', await ev("BOOK.pg[1]"));
  console.log('back:', await page.evaluate(() => [window.__pxMenuBack(), window.__pxMenuBack()]), 'open', await ev("BOOK.open"));
  await ev("onButton('bkOpen')"); await page.keyboard.press('Escape');
  console.log('esc closes', !(await ev("BOOK.open")));
  await ev("onButton('upOpen')"); await page.waitForTimeout(120);
  console.log('skills page still opens, book button hidden:', await ev("[UPUI.open, BTNS.some((b) => b.id === 'bkOpen')]"));
  await ev("onButton('upClose')");
  // tap outside the panel does nothing
  await ev("onButton('bkOpen')"); await page.waitForTimeout(100);
  await page.mouse.click(4, 4); await page.waitForTimeout(100);
  console.log('outside tap state', await ev("[STATE, BOOK.open]"));
  await ev("BOOK.open = false; PIXRUN.start()");
  await page.waitForTimeout(600);
  await ev("BOOK.noteT = 2.6");
  await page.waitForTimeout(700);
  await page.screenshot({ path: out + '/8_note.png' });
  console.log('errors', JSON.stringify(errors(logs)));
  await close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
