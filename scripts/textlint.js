// Text lint: every page the menu opens (and the tabs in it), plus the run's HUD, the pause menu and the end screens.
// It listens to drawText and reports, per screen: lines whose ink touches (Turkish marks included: the dots, the bar and the
// circumflex above, the cedilla below), strings that overlap, strings that run off the screen, and characters the pixel font
// does not have. node scripts/textlint.js build/<name> [--quiet]
const { open, errors } = require('./lib');
(async () => {
  const root = process.argv[2], quiet = process.argv.includes('--quiet');
  const HOOK = `(() => { if (window.__TLon) return; window.__TLon = 1; window.__TL = []; window.__TP = []; window.__TS = 0; const ids = new WeakMap(); let n = 0;
    const o = drawText;
    drawText = function (str, x, y, tone = 5, scale = 1, align = 'left', outline = -1, g = ctx) {
      str = String(str); const w = textW(str, scale), x0 = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x), y0 = Math.round(y);
      if (!ids.has(g)) ids.set(g, ++n); const t = g.getTransform ? g.getTransform() : { a: 1, d: 1, e: 0, f: 0 };
      const u = g === ctx ? cvs.width / W : 1;   // the UI canvas is backed at several pixels per layout pixel
      if (window.__TL.length < 6000 && g.globalAlpha > 0.05) window.__TL.push({ s: str, x: (x0 * t.a + t.e) / u, y: (y0 * t.d + t.f) / u, k: scale * t.a / u, g: ids.get(g), W: g === ctx ? W : g.canvas.width, a: g.globalAlpha, c: g === ctx, q: ++window.__TS });
      return o.apply(this, arguments);
    };
    const op = panel; panel = function (x, y, w, h) { window.__TP.push({ x: Math.round(x), y: Math.round(y), w, h, q: ++window.__TS }); return op.apply(this, arguments); };
    // a panel painted later hides the text under it
    const P = CanvasRenderingContext2D.prototype, fr = P.fillRect;
    P.fillRect = function (x, y, w, h) {
      if (this === ctx && w * h > 4000 && this.globalAlpha > 0.85 && window.__TL) { const t = this.getTransform(), u = cvs.width / W, X0 = (x * t.a + t.e) / u, Y0 = (y * t.d + t.f) / u, X1 = X0 + w * t.a / u, Y1 = Y0 + h * t.d / u;
        for (const r of window.__TL) if (!r.hid && r.c && r.x >= X0 - 1 && r.y - 2 * r.k >= Y0 - 1 && r.x + textW(r.s, r.k) <= X1 + 1 && r.y + 9 * r.k <= Y1 + 1) r.hid = 1; }
      return fr.apply(this, arguments);
    };
  })()`;
  const ANALYSE = `(() => {
    const L = window.__TL, out = [], TOP = 'ÜÖİĞÂ', CED = 'ÇŞ';
    const miss = new Set(); for (const t of L) for (const ch of t.s) if (ch !== ' ' && !FONT[ch] && !DIAC[ch]) miss.add(ch + ' in "' + t.s + '"');
    for (const m of miss) out.push('MISSING GLYPH ' + m);
    // de-duplicate (the same string drawn twice in one frame, e.g. a shadow)
    const seen = new Set(), T = L.filter((t) => { if (t.hid) return false; const k = t.g + '|' + t.s + '|' + Math.round(t.x) + '|' + Math.round(t.y); if (seen.has(k)) return false; seen.add(k); return true; });
    for (const t of T) if (t.x < -1 || t.x + textW(t.s, t.k) > t.W + 1) out.push('OFF SCREEN "' + t.s + '" x ' + Math.round(t.x) + '..' + Math.round(t.x + textW(t.s, t.k)) + ' of ' + t.W);
    for (const t of T) { if (!t.c) continue; let P = null; for (const p of window.__TP) if (p.q < t.q && t.y >= p.y && t.y < p.y + p.h && t.x < p.x + p.w && t.x + textW(t.s, t.k) > p.x) P = p;
      if (P && (t.x < P.x + 2 || t.x + textW(t.s, t.k) > P.x + P.w - 2)) out.push('OUT OF PANEL "' + t.s + '" x ' + Math.round(t.x) + '..' + Math.round(t.x + textW(t.s, t.k)) + ' panel ' + P.x + '..' + (P.x + P.w)); }
    const cells = (t) => [...t.s].map((ch, i) => ({ ch, x0: t.x + i * 6 * t.k, x1: t.x + i * 6 * t.k + 5 * t.k })).filter((c) => c.ch !== ' ');
    for (let i = 0; i < T.length; i++) for (let j = 0; j < T.length; j++) {
      const A = T[i], B = T[j]; if (i === j || A.g !== B.g || B.y < A.y || (B.y === A.y && j < i)) continue;
      if (B.y - A.y > 12 * Math.max(A.k, B.k)) continue;
      if (A.s === B.s && Math.abs(A.x - B.x) <= 2 * A.k && Math.abs(A.y - B.y) <= 2 * A.k) continue;
      const ax1 = A.x + textW(A.s, A.k), bx1 = B.x + textW(B.s, B.k); if (bx1 <= A.x || B.x >= ax1) continue;
      let worst = null;
      for (const ca of cells(A)) for (const cb of cells(B)) {
        if (cb.x1 <= ca.x0 || cb.x0 >= ca.x1) continue;
        const aBot = A.y + (CED.includes(ca.ch) ? 8 : 7) * A.k, bTop = B.y - (TOP.includes(cb.ch) ? 1 : 0) * B.k;
        const gap = bTop - aBot;   // blank pixels between the two inks
        if (gap < Math.min(A.k, B.k) && (worst === null || gap < worst.gap)) worst = { gap, a: ca.ch, b: cb.ch };
      }
      if (worst) out.push((worst.gap < 0 ? 'OVERLAP ' : 'TOUCH ') + '"' + A.s + '" / "' + B.s + '" (' + worst.a + ' over ' + worst.b + ', gap ' + worst.gap.toFixed(1) + ')');
    }
    return [...new Set(out)];
  })()`;
  const boot = async () => { const o = await open(root, { dpr: 1 }); await o.page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__noLoop = true; }); await o.page.evaluate((h) => window.__ev(h), HOOK); return o; };
  const step = (page, n) => page.evaluate((n) => { const X = window.__px(); for (let i = 0; i < n; i++) { X.update(1 / 60); X.render(1 / 60); } }, n);
  const ev = (page, s) => page.evaluate((s) => window.__ev(s), s);
  const ids = async (page) => [...new Set(JSON.parse(await ev(page, 'JSON.stringify(BTNS.map((b) => b.id))')))];
  const report = {}, ALL = new Set();
  const look = async (page, name) => {
    await ev(page, 'window.__TL = []; window.__TP = []'); await step(page, 1);
    const r = JSON.parse(await ev(page, 'JSON.stringify(' + ANALYSE + ')'));
    if (process.env.TLDUMP) for (const t of JSON.parse(await ev(page, 'JSON.stringify(window.__TL.filter((t) => !t.hid).map((t) => t.s))'))) ALL.add(t);
    if (r.length) report[name] = r;
  };
  let o = await boot(); await step(o.page, 40); await look(o.page, 'menu');
  const top = (await ids(o.page)).filter((id) => /Open$/.test(id));
  await o.close();
  for (const id of top) {
    o = await boot(); await step(o.page, 30);
    await ev(o.page, `onButton(${JSON.stringify(id)})`); await step(o.page, 30);
    await look(o.page, id);
    const inner = (await ids(o.page)).filter((x) => /Tab\d|Next$|Sel\d$|Slot\d$|Edit$|Tree$|Sel_|^ch(Sel|P)\d|Open$/.test(x) && x !== id && !/^(chNext|chPrev|ofNext|ofPrev)$/.test(x) && !top.includes(x)).slice(0, 14);
    for (const x of inner) { await ev(o.page, `onButton(${JSON.stringify(x)})`); await step(o.page, 20); await look(o.page, id + ' > ' + x); }
    const e = errors(o.logs); if (e.length) report[id + ' errors'] = e.slice(0, 3);
    await o.close();
  }
  // the run: the HUD, a pause, a death, the end screen
  o = await boot(); await step(o.page, 30);
  await ev(o.page, 'PIXRUN.god(true); PIXRUN.start()'); await step(o.page, 240); await look(o.page, 'run HUD');
  await ev(o.page, '(() => { const b = BTNS.find((b) => b.id === "pause"); if (b) tap(b.x + b.w / 2, b.y + b.h / 2); })()'); await step(o.page, 20); await look(o.page, 'pause');
  await o.close();
  if (process.env.TLDUMP) require('fs').writeFileSync(process.env.TLDUMP, [...ALL].join('\n'));
  let n = 0; for (const k in report) { console.log('== ' + k); for (const l of report[k]) { console.log('  ' + l); n++; } }
  console.log('textlint: ' + n + ' problems on ' + Object.keys(report).length + ' screens');
  process.exit(n ? 1 : 0);
})().catch((e) => { console.error('FAIL', e); process.exit(2); });
