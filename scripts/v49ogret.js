/* ===================== V49 · THE FIRST LESSON =====================
   The first KOŞ! opens a short road of its own. The sage of the road speaks one line, the thing comes, time slows down in front of it and a finger
   shows the move; the right move lets time go on. Nothing can end this road: who is wrong gets up and the same thing comes again. At its end
   his own shadow waits: slip away, strike, use the seal, finish it. "Geç" leaves at any moment; Ayarlar opens it again.
   Nothing here counts: records, missions and stats are put back as they were (ogrOff); only the gold of the first time stays.
   ASSET SLOT (lessons): OGL = [key, the sage's line, the hand's line, gesture, metres before the thing at which time stands] ===================== */
const OGL = [
  { k: 'yan', s: 'Önün kapalı ama yanın açık. Kenara geç.', h: 'Sağa ya da sola kaydır', g: 'lr', d: 6.5 },
  { k: 'yan2', s: 'Bu kez yalnız bir yol açık. Onu seç.', h: '', g: 'one', d: 6.5 },
  { k: 'zip', s: 'Kızıl kenar can yakar. Alçaksa üstünden atla.', h: 'Yukarı kaydır: zıpla', g: 'up', a: 'up', d: 3.4 },
  { k: 'kay', s: 'Kızıl yukarıdaysa altından kay.', h: 'Aşağı kaydır: kay', g: 'dn', a: 'down', d: 3.0 },
  { k: 'cukur', s: 'Çukura düşenin koşusu biter. Üstünden atla.', h: 'Yukarı kaydır: atla', g: 'up', a: 'up', d: 1.8 },
  { k: 'vur', s: 'Altın işaretli sandığı kır, içindekini al.', h: 'Dokun: vur', g: 'tap', d: 3.6 },
  { k: 'hiz', s: 'Topladığın altın seni güçlendirir. Şimdi gücün dolu.', h: 'İki kez dokun: hızlan', g: 'tap2', d: 8 }
];
const OGF = {   // the lessons of the fight
  kac: ['Yerdeki kızıl alan vurulacak yerdir. Oradan çekil.', 'Kaydır: kaç'], kac2: ['Bir daha. Kızıl dolmadan kaç.', 'Kaydır: kaç'], vur: ['Yoruldu, sıra sende!', 'Dokun: vur'],
  yet: ['Silahının gücü bu mühürde saklı.', 'Mühre dokun'], bitir: ['Kaç ve vur. Korkma, seni yenemez.', ''], son: ['Hazırsın. Gerisini yol öğretir.', '']
};
const OGR = { on: false, i: 0, st: '', t: 0, ts: 1, fz: 0, go: false, ok: 0, u: 0, ob: [], fade: 0, after: null, again: false, snap: null, gold: 0, sage: null, f: '', ft: 0, wait: '', n: 0, sw: 0, tp: 0, sk: 0, hit: false, say: null };
const ogOn = () => OGR.on, ogL = () => OGL[OGR.i];
const OG_KEEP = ['music', 'sfx', 'vib', 'quality', 'lit', 'shk', 'fps', 'fpsCap'];
// ---- in and out
function ogrBegin(after) {
  frModesOff(); STORY.on = false; STORY.part = -1; UIX.set = UIX.yurt = false; audioInit(); const S = {}; for (const k in SAVE) S[k] = JSON.stringify(SAVE[k]);
  Object.assign(OGR, { on: true, i: 0, st: 'giris', t: 0, ts: 1, fz: 0, go: false, ok: 0, u: 0, ob: [], fade: 0, after: after || null, again: !after, snap: S, gold: 0, f: '', ft: 0, wait: '', n: 0, hit: false, say: null });
  FG.loss = null; PG.on = false; resetRun(); PG.on = false; STATE = 'run'; tutorialT = 0; WCARD.th = -1; BIGQ.length = 0; GL.t = GL.vis = GL.intro = 0; HP.v = HP.max; sfx('go'); musicStart(0);
  OGR.sage = { z: dist + 27, s: 1, t: 0 }; clearProps(1, dist + 10, dist + 46, 8.6); ogSay('Selam yolcu. Önce ayaklarını tanıyalım.');
}
function ogSay(s) { OGR.say = s; if (!FG.on) fkSay('a', s, 60); else { FK.box = null; OGR.sn = 0; } }
function ogrOff() {   // everything as it was
  if (!OGR.on) return; if (FG.on) arnEnd(true); CR.on = false; CR.kind = ''; if (CR.M.golge) CR.M.golge.root.visible = false; OGR.on = false; OGR.ts = 1; OGR.wait = ''; ogClear(); FK.box = null; if (FK.R.a) FK.R.a.g.visible = false; DASH.t = DASH.m = 0; ARN.recd = false;
  const S = OGR.snap || {}; for (const k in SAVE) { if (OG_KEEP.includes(k)) continue; if (S[k] === undefined) delete SAVE[k]; else if (JSON.stringify(SAVE[k]) !== S[k]) SAVE[k] = JSON.parse(S[k]); } for (const k in S) if (!(k in SAVE)) SAVE[k] = JSON.parse(S[k]); GSC = null; OGR.snap = null;
}
function ogrEnd(how) {   // 1 = to its end, 2 = passed over
  if (!OGR.on) return; const A = OGR.after, g = Math.min(150, Math.floor(OGR.gold)), first = !SAVE.ogr; ogrOff(); if (how === 1) { SAVE.ogr = 1; SAVE.ft43 = 2; if (first) SAVE.coins += g; } else SAVE.ogr = SAVE.ogr || 2; writeSave();
  if (A) { A(); if (SAVE.ogr === 1) tutorialT = 0; } else toMenu();
}
{ const f = run41; run41 = function () { if (SAVE.ogr) return f(); const n = nextStop41(); leap41(() => ogrBegin(() => { if (n) { STMAP.sel = n[0]; STMAP.part = n[1]; stPartBegin(n[0], n[1], false); } else startRun(); })); }; }
{ const f = toMenu; toMenu = function () { if (OGR.on) { coinsRun = 0; NEB.shardsRun = 0; ogrOff(); } return f(); }; }
{ const f = writeSave; writeSave = function () { if (!OGR.on) return f(); }; }
{ const f = onButton; onButton = function (id) { if (id === 'ogGec') { if (OGR.on) { sfx('click'); ogrEnd(2); } return; } if (id === 'ogOpen') { sfx('click'); ogrBegin(null); return; } return f(id); }; }
// ---- the road is quiet: nothing but the lessons stands on it
{ const f = spawnAll; spawnAll = function () { if (!OGR.on) return f(); }; }
{ const f = updateEvents; updateEvents = function (dt, a, sky) { return f(dt, a, OGR.on || sky); }; }
{ const f = speedFor; speedFor = function (d) { return OGR.on ? 13 : f(d); }; }
{ const f = themeAt; themeAt = function (z) { return OGR.on ? 0 : f(z); }; }
{ const f = timeScale; timeScale = function () { return OGR.on ? Math.min(f(), OGR.ts) : f(); }; }
{ const f = drawPause; drawPause = function () { if (!OGR.on) return f(); const Y = SAVE.yq; SAVE.yq = null; try { f(); } finally { SAVE.yq = Y; } }; }
// ---- a mistake costs nothing
function ogMiss(hit, o) {
  if (hit === 'fall') { PL.vy = 11; PL.air = true; } else if (o && !o.gone) { if (o.type === 'block') smash(o); else { o.gone = true; burst(o); } } sfx('stumble'); buzz(45); addShake(5); PL.stumbleT = 0.5; PL.slow = 0.5; PL.inv = Math.max(PL.inv, 1.4); HP.v = HP.max; GL.t = 0;
  if (!FG.on && OGR.st === 'gel') ogAgain();
}
{ const f = hpCrash; hpCrash = function (hit, o) { if (!OGR.on) return f(hit, o); ogMiss(hit, o); return true; }; }
{ const f = stumble; stumble = function () { if (!OGR.on) return f(); ogMiss('side'); }; }
{ const f = die; die = function (r, o) { if (!OGR.on) return f(r, o); PL.dead = false; ogMiss(r, o); }; }
function ogAgain() { OGR.st = 'yine'; OGR.t = 0; OGR.fz = 0; OGR.ts = 1; OGR.n++; ogClear(true); ogSay(ogL().k === 'vur' ? 'Kırmadan geçtin. Bir daha gel.' : ogL().k === 'hiz' ? 'Hızlanmadan olmaz. Bir daha.' : 'Zararı yok, kalk. Bir daha gel.'); }
function ogClear(vis) { for (const o of OGR.ob) if (!o.gone && o.z1 > dist - 1) { o.gone = true; if (vis && o.obj && o.type !== 'pit') burst(o); else if (o.obj) o.obj.visible = false; } OGR.ob = []; }
// ---- what stands on the road for each lesson
function ogBuild() {
  const L = ogL(), z = dist + 38, B = (l) => { const o = { type: 'block', lane: l, z1: z, z2: z + 6, h: BLOCK_H, hw: 1.18, theme: 0, nose: 0, obj: blockObj(0, false, 2, '') }; o.obj.position.set(laneX(l), 0, zOf(z)); OBS.push(o); }, A = (k, q, l) => addObs(k, l, z + (q || 0), 0), all = (k, q) => [-1, 0, 1].forEach((l) => A(k, q, l)), n = OBS.length, me = PL.lane;
  if (L.k === 'yan') { B(me); [-1, 0, 1].filter((l) => Math.abs(l - me) === 1).forEach((l) => { for (let i = 0; i < 6; i++) addCoin(l, z - 2 + i * 1.5, 0.7); }); }
  else if (L.k === 'yan2') { const fr = me === 0 ? (OGR.n % 2 ? -1 : 1) : 0; [-1, 0, 1].forEach((l) => { if (l !== fr) B(l); }); for (let i = 0; i < 6; i++) addCoin(fr, z - 2 + i * 1.5, 0.7); OGR.fr = fr; }
  else if (L.k === 'zip') { all('palisade'); [-1, 0, 1].forEach((l) => coinArc(l, z)); } else if (L.k === 'kay') all('tuggate'); else if (L.k === 'cukur') { all('stakepit'); [-1, 0, 1].forEach((l) => coinArc(l, z)); }
  else if (L.k === 'vur') all('crate'); else { for (const q of [0, 8, 16]) all(q === 8 ? 'cart' : 'palisade', q); DASH.m = DASH_MAX; DASH.t = 0; }
  OGR.ob = OBS.slice(n); OGR.z1 = Math.min(...OGR.ob.map((o) => o.z1)); OGR.z2 = Math.max(...OGR.ob.map((o) => o.z2)); Object.assign(OGR, { st: 'gel', t: 0, fz: 0, go: false, u: 0, hid: false }); ogSay(L.s);
}
function ogSolved() {   // is he already doing it?
  const k = ogL().k; if (k === 'yan' || k === 'yan2') return !OGR.ob.some((o) => !o.gone && o.lane === PL.lane); if (k === 'zip' || k === 'cukur') return PL.air; if (k === 'kay') return PL.roll > 0; if (k === 'vur') return OGR.hid; return DASH.t > 0;
}
function ogHandK() { const L = ogL(); if (L.g !== 'one' && L.g !== 'lr') return L.g; const l = PL.lane; if (L.g === 'one') return OGR.fr < l ? 'l' : 'r'; return l < 0 ? 'r' : l > 0 ? 'l' : Math.floor(OGR.u / 1.15) % 2 ? 'l' : 'r'; }
const ogHandS = () => ogL().g === 'one' ? (OGR.fr < PL.lane ? 'Sola kaydır' : 'Sağa kaydır') : ogL().h;
{ const f = doAction; doAction = function (a) {
  const O = OGR; if (!O.on || STATE !== 'run' || FG.on || O.st !== 'gel') return f(a); const L = ogL(), r = O.z1 - dist; if (L.a === a && r < L.d + 5) { f(a); PL.inv = Math.max(PL.inv, 1.0); return; }
  if (O.fz && !(L.g === 'lr' || L.g === 'one') && L.a !== a) O.go = true; else if (O.fz && (L.g === 'lr' || L.g === 'one') && (a === 'up' || a === 'down')) O.go = true; f(a);   // another move: time goes on and he finds out
}; }
{ const f = strike; strike = function () { const r = f(); if (OGR.on && OGR.st === 'gel' && ogL().k === 'vur' && OGR.z1 - dist < 6) OGR.hid = true; return r; }; }
// ---- one frame on the road
function ogrRoad(dt) {
  const O = OGR, L = ogL(); O.t += dt; GL.t = GL.vis = GL.intro = 0; HP.v = HP.max; DASH.nearTxt = 1e9; tutorialT = 0;
  { const G = O.sage, R = G && fkRig('a'); if (G) { const a = G.z - dist; G.t += dt; R.g.visible = a < 150 && a > -14; if (R.g.visible) { const near = clamp(1 - (a - 14) / 30, 0, 1); R.g.scale.setScalar(1); if (a < 60) fkFlame(R, G.z); R.g.position.set(G.s * (ROAD_HALF + 1.75), 0, zOf(G.z)); R.g.rotation.y = PI + (G.s > 0 ? -1 : 1) * -(0.35 + near * 0.55); fkPose(R, G.t, !!(FK.box && FK.box.n < FK.box.s.length + 6), near); } else if (a < -14) O.sage = null; } }
  if (O.st === 'giris') { if (O.t > 2.4) ogBuild(); return; } if (O.st === 'yine') { if (O.t > 1.5) ogBuild(); return; }
  if (O.st === 'iyi') { if (O.t > 0.9) { O.i++; O.n = 0; if (O.i < OGL.length) ogBuild(); else { O.i = OGL.length - 1; O.st = 'son'; O.t = 0; O.sage = { z: dist + 30, s: -1, t: 0 }; clearProps(-1, dist + 14, dist + 48, 8.6); ogSay('Ayakların hazır. Şimdi gölgenle dövüş.'); } } return; }
  if (O.st === 'son') { if (O.t > 2.3) O.fade = Math.min(1, (O.t - 2.3) / 0.35); if (O.t > 2.75) ogrFight(); return; }
  // the thing comes: time thickens before it, stands, and flows again with the right move
  const a = O.z1 - dist - L.d, ok = ogSolved(); O.u += dt; if (ok || O.go) { O.ts = Math.min(1, O.ts + dt * 7); O.fz = 0; if (ok && O.z1 - dist < L.d + 5) O.ok = 1; } else if (a < 7 && O.z1 - dist > -0.2) { if (!O.fz) { O.fz = 1; O.u = 0; STK.cd = 0; buzz(12); } O.ts = a > 0 ? Math.min(O.ts, Math.max(0.1, a / 7)) : 0.004; if (L.k === 'hiz') { DASH.m = DASH_MAX; } } else O.ts = Math.min(1, O.ts + dt * 7);
  if (dist > O.z2 + 1.2) { O.ts = 1; if (L.k === 'vur' && !O.hid || L.k === 'hiz' && !(DASH.t > 0)) { ogAgain(); return; } O.st = 'iyi'; O.t = 0; O.ok = 0; FK.box = null; O.ob = []; sfx('page'); if (L.k === 'hiz') DASH.t = Math.min(DASH.t, 0.4); }
}
// ---- the shadow
function ogrFight() {
  const R = crEnsure('golge'); Object.assign(CR, { on: true, kind: 'golge', D: CRS.golge, R, zA: dist - 10, zF: dist + 900, zB: dist + 1000, side: 1, atk: [], st: 1, ph: 0, end: true, U: 15, th: 0 }); R.root.visible = true; R.root.position.set(7, 0, -10);
  OGR.gold = coinsRun; OGR.ts = 1; OGR.fade = 0; OGR.st = 'savas'; ogClear(); if (FK.R.a) FK.R.a.g.visible = false; OGR.sage = null; DASH.t = DASH.m = 0; STK.pend.length = 0; ARN.diffNext = 0; if (!arnStart('cr')) { ogrEnd(1); return; }
  FH.hp = FH.lag = FH.max; FB.ph = 3; FB.max = FB.hp = FB.lag = Math.round(FH.S.atk * 34); FG.say = null; OGR.f = ''; HND.sw = HND.tp = 0; FK.box = null; OGR.say = null;
}
function ogStep(f) { Object.assign(OGR, { f, ft: 0, u: 0, n: 0, wait: '', hit: false, sw: HND.sw | 0, tp: HND.tp | 0, sk: ARN.skN | 0, ok: 0 }); ogSay(OGF[f][0]); }
function* ogCut(guided) {   // one honest blow: he comes near, the ground turns red, he cuts
  const B = FB, S = FG_WP.blade.st[0]; own(() => { B.k3 = null; B.spin = 0; }); pose({ chg: 1 }); const q = dirH(), d = Math.max(0, distH() - 2.5); yield* go(offX(B.x, q, d), offZ(B.z, q, d), 0.35); pose({}); snapH(); const a = B.yaw, T = guided ? 0.9 : 1.15; OGR.tel = 1; OGR.hit = false; OGR.sw = HND.sw | 0; tS(a, 0.85, 4.3, T, {}); sfx('swing');
  yield* hold(T - 0.18, (u) => { B.k3 = { k: S.k, u: 0.42 * u }; }); if (guided) { OGR.wait = 'roll'; OGR.u = 0; while (OGR.wait) yield 0; } yield* hold(0.18, () => {}); sfx('swing'); fxSlash(B.x, 1.1, B.z, a, 4.3, 0.85, 'blood', 0.26, 0.1, 1); if (hS(B.x, B.z, a, 0.85, 4.3, 0.5)) OGR.hit = true; OGR.tel = 0; yield* hold(0.22, (u) => { B.k3 = { k: S.k, u: 0.5 + 0.5 * u }; }); yield 0.5; OGR.cut = 1;
}
{ const f = fgPick; fgPick = (id) => { if (!OGR.on) return f(id); const B = FB; if (OGR.f === 'kac' || OGR.f === 'kac2' || OGR.f === 'bitir') { B.cur = { n: '', id: '_og' }; B.wait = 0; B.T = {}; OGR.cut = 0; B.run = ogCut(OGR.f === 'kac'); } else B.gap = 0.3; }; }
{ const f = fgHit; fgHit = function (m, o) { if (!OGR.on) return f(m, o); const r = f(m * 0.3, o); FH.hp = Math.max(FH.hp, FH.max * 0.4); return r; }; }
{ const f = fgHurtBoss; fgHurtBoss = function (m, g, o) { const r = f(m, g, o); if (OGR.on && OGR.f !== 'bitir') FB.hp = Math.max(FB.hp, FB.max * 0.35); return r; }; }
{ const f = fgFall; fgFall = function () { if (!OGR.on) return f(); FH.hp = FH.max * 0.5; }; }
{ const f = fgSlay; fgSlay = function () { if (OGR.on) { ARN.recd = true; OGR.f = 'bitti'; OGR.say = null; OGR.wait = ''; } return f(); }; }
{ const f = gsLootOpen; gsLootOpen = function (k, L, d) { if (!OGR.on) return f(k, L, d); FG.ph = 'ogr'; ogStep('son'); }; }
{ const f = fgLine; fgLine = function (dt) { if (!OGR.on) return f(dt); }; } { const f = fgHint; fgHint = function (dt) { if (!OGR.on) return f(dt); }; } { const f = barkTick; barkTick = function (dt) { if (!OGR.on) return f(dt); }; }
function ogrArena(dt) {
  const O = OGR, B = FB; O.ft += dt; O.u += dt; O.sn = (O.sn || 0) + dt * 62; if (FG.ph === 'ogr') { fgHeroIdle(dt); if (O.ft > 2.6) FG.fade = Math.min(1, FG.fade + dt * 5); if (O.ft > 3.0) ogrEnd(1); return; } if (FG.ph !== 'fight') return;
  FG.bk = FG.tk = FG.note = null; if (!O.f) { ogStep('kac'); B.gap = 0.9; return; } if (O.f !== 'bitir') B.hp = Math.max(B.hp, B.max * 0.35);
  if (O.wait === 'roll') { FG.slowT = 0.1; FG.slowK = 0.0001; if ((HND.sw | 0) > O.sw) { O.wait = ''; O.ok = 1; FG.slowT = 0; FG.slow = 0.6; } }
  if (O.f === 'kac') { if (O.cut && O.ok) { O.cut = 0; ogStep('kac2'); B.gap = 0.8; } }
  else if (O.f === 'kac2') { if (O.cut) { O.cut = 0; if (!O.hit || O.n > 1) { ogStep('vur'); B.run = null; B.T = { kneel: 1 }; B.brk = 60; sfx('gong'); } else { O.n++; ogSay('Biraz erken davran. Kızıl dolmadan!'); B.gap = 0.8; } } }
  else if (O.f === 'vur') { B.brk = Math.max(B.brk, 20); if ((HND.tp | 0) > O.tp && B.hp < B.max * 0.985) { O.ok += dt; if (O.ok > 1.7) { ogStep('yet'); FH.cd[3] = 0; } } else O.ok = 0; }
  else if (O.f === 'yet') { B.brk = Math.max(B.brk, 20); if ((ARN.skN | 0) > O.sk) { O.ok += dt; if (O.ok > 1.9) { ogStep('bitir'); B.brk = 0; B.stg = 0; B.T = {}; B.gap = 1.6; B.hp = Math.min(B.hp, Math.round(B.max * 0.35)); } } else FH.cd[3] = 0; }
}
{ const f = update; update = function (dt) { if (OGR.on && STATE === 'run') { const d = Math.min(0.05, dt); if (FG.on) ogrArena(d); else ogrRoad(d); if (!OGR.on) return; } else if (OGR.on && STATE === 'menu') ogrOff(); f(dt); }; }
// ---- what is written: the sage above, the finger below, "Geç" in the corner
function ogSkip(y) { const w = 58, h = 32, x = W - w - 8, p = upK('ogGec') > 0; ubx(x, y, w, h, 5, p ? '#3a2f44' : 'rgba(30,22,36,0.86)', p ? '#2a2134' : 'rgba(20,14,26,0.86)', 'rgba(236,206,146,0.55)', 1.2); ut('Geç', x + w / 2, y + 10, 16, '#f6ecd6', 'c'); BTNS.push({ x: x - 6, y: y - 6, w: w + 14, h: h + 12, id: 'ogGec', fg: true }); }
// the hand: drawn once, its fingertip is the point; the old spots of light for the same gestures go through it too
const HD49 = ['...##.......', '..#oo#......', '..#oo#......', '..#oo#......', '..#oo###....', '..#oo#oo##..', '..#oo#oo#o#.', '.##oo#oo#oo#', '#o#oooooo#o#', '#oooooooooo#', '#ooooooooos#', '.#oooooooos#', '.#ooooooss#.', '..#oooosss#.', '...#######..', '...#rrrrr#..', '...#rrrrr#..', '...#######..'];
let hd49 = null;
function hand49(x, y, a) {
  if (!hd49) { hd49 = pxCv(12, HD49.length); const g = hd49.getContext('2d'); HD49.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const c = { '#': '#24121a', o: '#fff0d2', s: '#e0b48a', r: '#c8362e' }[l[i]]; if (c) { g.fillStyle = c; g.fillRect(i, j, 1, 1); } } }); }
  const u = hU42(), k = Math.max(1, Math.round(2.7 / u)) * u, o = ctx.globalAlpha, q = ctx.imageSmoothingEnabled; ctx.globalAlpha = o * a; ctx.imageSmoothingEnabled = false; ctx.drawImage(hd49, hS42(x - 3.5 * k), hS42(y - k), 12 * k, HD49.length * k); ctx.imageSmoothingEnabled = q; ctx.globalAlpha = o;
}
function dot49(x, y, r, c, a) { const o = ctx.globalAlpha; ctx.globalAlpha = o * a; ctx.fillStyle = c; x = hS42(x); y = hS42(y); ctx.fillRect(x - r, y - r * 0.6, 2 * r, 1.2 * r); ctx.fillRect(x - r * 0.6, y - r, 1.2 * r, 2 * r); ctx.globalAlpha = o; }
swipeHand = function (k, cx, cy, u) {
  if (k === 'tap') { const d = u < 0.35 ? 1 - u / 0.35 : 0, q = u < 0.35 ? 0 : (u - 0.35) / 0.65; if (q > 0) { const o = ctx.globalAlpha; ctx.globalAlpha = o * clamp(1.15 - q, 0, 1); pxArc(cx, cy, 9 + 22 * q, 3, 1, '#ffd88a'); ctx.globalAlpha = o; dot49(cx, cy, 6, '#fff0c0', 1 - q); } hand49(cx, cy + 9 * d + 4 * Math.max(0, q - 0.6), 1); return; }
  const e = smooth(clamp(u / 0.62, 0, 1)), a = u < 0.1 ? u / 0.1 : u > 0.78 ? clamp((0.96 - u) / 0.18, 0, 1) : 1, D = k === 'l' ? [-1, 0] : k === 'r' ? [1, 0] : k === 'up' ? [0, -1] : [0, 1], R = 32, x0 = cx - D[0] * R, y0 = cy - D[1] * R;
  for (let i = 0; i < 3; i++) { const t = 0.35 + i * 0.32, X = x0 + D[0] * 2 * R * (t + 0.25), Y = y0 + D[1] * 2 * R * (t + 0.25), on = e > t ? 1 : 0.3, o = ctx.globalAlpha; ctx.globalAlpha = o * on * a; ctx.fillStyle = '#ffd88a'; for (let j = -3; j <= 3; j++) { const q = 3 - Math.abs(j); ctx.fillRect(hS42(X + (D[0] ? D[0] * q * 2.4 : j * 3) - 1.5), hS42(Y + (D[1] ? D[1] * q * 2.4 : j * 3) - 1.5), 3.4, 3.4); } ctx.globalAlpha = o; }
  for (let i = 1; i < 6; i++) { const q = e * i / 6; dot49(x0 + D[0] * 2 * R * q, y0 + D[1] * 2 * R * q, 2 + i * 0.8, '#ffe2a0', a * 0.17 * i); } hand49(x0 + D[0] * 2 * R * e, y0 + D[1] * 2 * R * e, a);
};
function ogGest(k, s, cx, cy, ly) {   // the hand where the thumb is, the words under the sage's
  if (k === 'tap2') { const u = (OGR.u % 1.4) / 1.4; swipeHand('tap', cx, cy, u < 0.22 ? u / 0.22 * 0.7 : (u - 0.22) / 0.78); } else swipeHand(k, cx, cy, (OGR.u % 1.15) / 1.15);
  if (s) { const px = fitPx(s, 19, W - 50), w = uiW(s, px) + 36, b = 0.5 + 0.5 * Math.sin(time * 5); ubx(W / 2 - w / 2, ly, w, 33, 5, '#6a3a14', '#4a240e', b > 0.5 ? '#ffe6ac' : '#f0b858', 1.6); ut(s, W / 2, ly + 10, px, '#fff2cc', 'c'); }
}
function ogOkMark(a) { ctx.globalAlpha = a; pxGlow(W / 2, H - 92, 60, '#9af0a0', 0.4); udisc(W / 2, H - 92, 19, '#3a7a48', '#1c3c26', '#c8ffc8'); pxBit('ok', W / 2 - 6, H - 97, '#e8ffe8', true); ctx.globalAlpha = 1; }
function ogrHud() {
  const O = OGR; if (STATE !== 'run') return; if (!FG.on) {
    ogSkip(8); if (O.st === 'gel' && O.fz) { pxFade(0, H - 150, W, 150, '#150a0e', 0, 0.66); ogGest(ogHandK(), ogHandS(), W / 2, H - 84, 142); }; if (O.st === 'iyi') ogOkMark(clamp(Math.min(O.t / 0.12, (0.9 - O.t) / 0.25), 0, 1)); if (O.fade > 0) { ctx.globalAlpha = O.fade; ctx.fillStyle = '#0d0709'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } return;
  }
  if (FG.ph === 'in' || FG.ph === 'down') return; if (O.say) { const w = Math.min(W - 20, 360); fkBox('a', O.say, O.sn || 0, (W - w) / 2, FG.ph === 'ogr' ? 72 : 46, w); } if (FG.ph !== 'fight') return; ogSkip(H - 132); const f = O.f, b = FGB();
  if (f === 'kac' && O.wait) ogGest(['l', 'r', 'dn'][Math.floor(O.u / 1.15) % 3], OGF.kac[1], 82, H - 160, 114); else if (f === 'kac2' && O.tel && (HND.sw | 0) === O.sw) ogGest('l', OGF.kac2[1], 82, H - 160, 114); else if (f === 'vur' && !O.ok) ogGest('tap', OGF.vur[1], 82, H - 160, 114);
  else if (f === 'yet' && !O.ok) { const q = b.find((e) => e.id === 'sk3') || b[0], k = 0.5 + 0.5 * Math.sin(time * 6); pxGlow(q.x, q.y, 44, '#ffd88a', 0.35 + 0.25 * k); pxArc(q.x, q.y, q.r + 5 + 3 * k, 3, 1, '#ffe6a8'); ogGest('tap', OGF.yet[1], q.x + 4, q.y + 2, 114); }
}
{ const f = drawHUD; drawHUD = function () { const r = f(); if (OGR.on && !FG.on) ogrHud(); return r; }; }
{ const f = fgHud; fgHud = function (dt) { const r = f(dt); if (OGR.on) ogrHud(); return r; }; }
// the thread of the road shows the lessons; at its end the shadow
{ const f = roadL; roadL = function (k, bz, left, T) { if (!OGR.on) return f(k, bz, left, T); f(clamp((OGR.i + (OGR.st === 'iyi' || OGR.st === 'son' ? 1 : 0)) / 7.6, 0.02, 0.92), 0.98, 9999, null); }; }
// a chest on the road broken by the blade gives what it gives to the one who runs into it (until now the blow lost it)
{ const f = stkHit; stkHit = function (o, perf) { const c = !o.gone && isBrk(o), x = laneX(o.lane), z = (o.z1 + o.z2) / 2, r = f(o, perf); if (c && o.gone && STATE === 'run') { for (let i = 0; i < 4; i++) COINS.push({ lane: o.lane, z, y: 0.6, taken: false, mag: 0.001 + i * 0.05, mx: x + rnd(-0.9, 0.9), my: rnd(0.8, 2.4), mz: z + rnd(0.2, 1.6), x, yy: 0.6 }); matAdd(0, 1); sfx('crate'); } return r; }; }
// two touches are measured by when the finger came down, not by when a slow frame got to them
let tapAt49 = 0; addEventListener('pointerdown', (e) => { tapAt49 = e.timeStamp; }, true);
function tap__v8c(x, y) {
  { const b = btnAt(x, y); if (b) { onButton(b.id); return; } }
  if (STATE === 'menu') startRun();
  else if (STATE === 'run') { const now = tapAt49 || performance.now(); if (now - lastTapT < (OGR.on ? 600 : 340) && now !== lastTapT) tryDash(); lastTapT = now; }
}
