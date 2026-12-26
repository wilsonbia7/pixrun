// V48: the second line of gear: every thing has its pictures, models, legal likes and a power of real parts, and in a real fight every power fires.
// node scripts/yenitest.js build/X
const { open, errors } = require('./lib');
(async () => {
  const { page, logs, close } = await open(process.argv[2], { dpr: 1, w: 390, h: 844 }); await page.evaluate(() => { window.requestAnimationFrame = () => 0; window.__arnManual = true; });
  const ev = (s) => page.evaluate((s) => window.__ev(s), s), ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
  const N = await ev('ITEMS.filter((i) => i.nw).length'), T = await ev('ITEMS.filter((i) => SLC48[i.slot]).length'); ok(N === 71 && T === 162, 'new ' + N + ', all worn gear ' + T);
  const bad = await ev(`(() => { const B = [], nm = {}; for (const i of ITEMS) { if (!SLC48[i.slot]) continue; if (nm[i.n]) B.push('name twice ' + i.n); nm[i.n] = 1; if (!i.nw) continue; const c = SLC48[i.slot], P = PW[i.id];
    if (EX45[i.id] === undefined || !E48[192][i.id]) B.push('picture ' + i.id); if (i.slot === 'silah' && !BLM['it:' + i.id]) B.push('hand ' + i.id); if (i.slot !== 'silah' && i.slot !== 'tilsim' && !BLM['gy:' + i.id]) B.push('body ' + i.id); if (i.slot === 'pelerin' && !PEL45[i.id]) B.push('cloth ' + i.id);
    for (const k of i.e0) if (!EFN[k] || !EFN[k].s.includes(c) || (EFN[k].m || 0) > i.r) B.push('likes ' + i.id + ' ' + k); if (!P || !(P.e || P.m || P.x || P.r)) B.push('power ' + i.id); for (const k in P.e || {}) if (!EFN[k]) B.push('e ' + i.id + ' ' + k); }
    return B; })()`); ok(!bad.length, 'pictures, models, cloth, names, likes, powers: ' + JSON.stringify(bad));
  // the first enchantment of a dropped piece follows its likes more often than not
  ok(await ev(`(() => { let n = 0; const B = ITEM.kilic3b; for (let i = 0; i < 400; i++) { const it = inst48(B); if (it.a.some((z) => B.e0.includes(z[0]))) n++; delete ITEM[it.id]; } return n; })()`) > 250, 'BUZ ŞAFAĞI likes ice');
  const L = await ev(`(() => { const S = new Set(); for (let i = 0; i < 300; i++) for (const it of glRoll('tg', 5, 2)) if (it.boss || ITEM[it.b] && ITEM[it.b].boss) S.add(it.b || it.id); return [...S].sort().join(); })()`); ok(L === 'pgtg,pytg', 'both relics of a boss fall: ' + L);
  // a real fight: each power alone, its moments come, something happens
  const R = await page.evaluate(() => { const X = window.__px(), E = window.__ev, st = (n) => { for (let i = 0; i < n; i++) X.update(1 / 60); }; PIXRUN.god(true); PIXRUN.start(); PIXRUN.jump(500); st(5); PIXRUN.fight('tg', 0); st(200);
    E('window.__cnt = {}; { const f = pwAct; pwAct = function (k, v) { const o = [FB.hp, FH.hp, FH.rage, FB.stg, FH.inv, (GFT.dot || []).length, GFT.cold || 0, PX48.q.length]; f(k, v); const p = [FB.hp, FH.hp, FH.rage, FB.stg, FH.inv, (GFT.dot || []).length, GFT.cold || 0, PX48.q.length]; if (o.some((z, i) => z !== p[i])) window.__cnt[k] = (window.__cnt[k] || 0) + 1; }; }');
    const out = [], ids = E('Object.keys(PW).filter((k) => ITEM[k] && !ITEM[k].b && (PW[k].x || PW[k].m || PW[k].e))');
    for (const id of ids) { const r = E(`(() => { const it = ITEM[${JSON.stringify(id)}], P = PW[it.id], S = gsCalc({ silah: null, migfer: null, zirh: null, eldiven: null, bot: null, pelerin: null, tilsim: null, [it.slot]: it.id }); window.__cnt = {}; GFT.S = S; PX48.n = {}; PX48.t = {}; PX48.q.length = 0; const B = [];
      for (const k in P.e || {}) if (!(S.af[k] >= Math.min(EFN[k].c, P.e[k]))) B.push('e ' + k);
      const set = (c) => { FB.max = 1e7; FB.hp = c === 'low' ? 1e6 : 9e6; FH.hp = c === 'full' ? FH.max : FH.max * 0.6; GFT.dot = []; GFT.cold = 0; FB.brk = c === 'brk' ? 2 : 0; FB.stg = 0; FH.rage = 0; FH.inv = 0; if (c === 'cold' || c === 'both') GFT.cold = 2; if (c === 'burn' || c === 'both') setBurn48(1); if (c === 'pois') setPois48(1); };
      if (P.m) { const af = S.af; S.af = {}; set('none'); FH.hp = FH.max * 0.6; const a = afMul({}); set(P.m[0]); const b = afMul({}); S.af = af; if (Math.abs(a - 1) > 0.001 || Math.abs(b - 1 - P.m[1] / 100) > 0.001) B.push('m ' + a + ' ' + b); }
      for (const x of P.x || []) { window.__cnt = {}; PX48.n = {}; PX48.t = {}; const n = x[0] === 'hit' ? x[2] : 1; for (let i = 0; i < n; i++) { set(x[1]); pwFire(x[0]); if (i < n - 1 && window.__cnt[x[3]] && !(P.x.filter((y) => y[3] === x[3]).length > 1)) B.push('early ' + x[3]); } if (!window.__cnt[x[3]]) B.push('silent ' + x.join('/')); }
      return B; })()`); if (r.length) out.push(id + ': ' + r.join(', ')); }
    // and with a full set of the new things the hero fights on by himself
    E(`{ SAVE.eq = {}; for (const [s, b] of [['silah', 'cift3b'], ['migfer', 'migfer3b'], ['zirh', 'zirh3b'], ['eldiven', 'pybuzcan'], ['bot', 'pykumcin'], ['pelerin', 'pykarakus'], ['tilsim', 'tilsim3b']]) { const it = inst48(ITEM[b]); own48in(it); SAVE.eq[s] = it.id; } GSC = null; eqCalc(); }`);
    E('arnEnd(true)'); st(30); PIXRUN.start(); PIXRUN.jump(1500); st(5); E('window.__cnt = {}'); PIXRUN.fight('evren', 0); st(200); E('FB.hp = FB.max = 4e5; FH.max = FH.hp = 1e6; FH.inv = 0; ARN.auto = true'); const h0 = E('FB.hp'); st(1500); E('for (let i = 0; i < 3; i++) { fgRoll(); fgPerfect(); fgHit(0.1, {}); }'); st(60); return { out, n: ids.length, cnt: E('window.__cnt'), dmg: h0 - E('FB.hp') }; });
  ok(!R.out.length, R.n + ' powers, each at its moment: ' + JSON.stringify(R.out)); ok(R.dmg > 0 && Object.keys(R.cnt).length >= 4, 'a whole fight in new gear: damage ' + Math.round(R.dmg) + ', powers ' + JSON.stringify(R.cnt));
  const e = errors(logs); ok(!e.length, 'errors ' + JSON.stringify(e).slice(0, 500)); await close();
})().catch((e) => { console.log('FAIL', e.message.slice(0, 900)); process.exit(1); });
