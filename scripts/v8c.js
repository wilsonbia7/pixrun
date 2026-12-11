/* ===== V8-C · enemies that read as enemies.
   1. Every world opens with its boss: Tepegöz at 0.5 km of the forest, Evren / Karakuş / Yelbegen at 0.3 km of theirs; Zümrüdüanka comes
      after the boss (0.82-1.6 km), the realm after her. Red eyes on all of them; the roar comes with KAÇ! and a red danger frame.
   2. SON VURUŞ: when a chase ends the boss lunges in beside the road ahead; for a moment the world slows and a gold mark sits on its weak
      point (Tepegöz's eye, the serpent's head, the hag's face, the bird's head, Yelbegen's great head). Any swipe or tap and the hero strikes
      with their own weapon (blade, bow, gun, drum, a beer mug, a mimed bow); a hit throws the boss off the road. Missing costs nothing.
      The stretch is kept clear of obstacles (a chase's closing train run starts later), so the swipe that strikes also moves safely.
   3. The chaser takes the shape of each land: the forest's Shadow; Batak İyesi, Çark İyesi, Kristal Sürüsü (and the four new lands' own).
   4. Small enemies in the pattern letter E: the swamp's poison toad leaps into a lane (jump), the clock ruins' bronze sentinel steps in
      (change lanes), the core's crystal spider drops on its thread (slide). Each is marked by a red ring before it arrives.
   ASSET SLOT (enemies): FIN_HIT / FIN_CLS, finMarkCanvas(), CHASE (chaser looks), mnToadMB / mnSentMB / mnSpiderMB ===== */

// ---- 1. order and looks
for (const th of [1, 2, 3]) if (CR_SLOTS[th]) CR_SLOTS[th][0][0] = 300;
EVR.eye = 0xff4020; KK.eye = 0xff3a20; YB.eyeF = 0xff3a1a; YB.eyeI = 0xff7a5a;
const DNG = { k: 0, pulse: 0 };
function dangerPulse(p) { DNG.pulse = Math.max(DNG.pulse, p); }
function bossHunting() {
  if (STATE !== 'run') return 0;
  if (FIN.ph !== 'off' && FIN.ph !== 'done') return 1;
  if (TG.on && TG.obj && TG.obj.visible && TG.st && !TG.end) return 1;
  if (CR.on && CR.R && CR.R.root.visible && CR.st && !CR.end) return 1;
  return 0;
}
// the red frame (and, during the strike window, the prompt); drawn after the world card every frame
function drawDanger() {
  const dt = Math.min(0.05, frameDt || 1 / 60);
  DNG.k = lerp(DNG.k, bossHunting(), damp(3, dt)); DNG.pulse = Math.max(0, DNG.pulse - dt * 1.5);
  const a = Math.min(0.8, DNG.k * (0.2 + 0.1 * Math.sin(time * 5)) + DNG.pulse * 0.45);
  if (a > 0.01) {
    ctx.globalAlpha = a; R(ctx, 0, 0, W, 3, 12); R(ctx, 0, H - 3, W, 3, 12); R(ctx, 0, 3, 3, H - 6, 12); R(ctx, W - 3, 3, 3, H - 6, 12);
    ctx.globalAlpha = a * 0.45; R(ctx, 3, 3, W - 6, 3, 12); R(ctx, 3, H - 6, W - 6, 3, 12); R(ctx, 3, 6, 3, H - 12, 12); R(ctx, W - 6, 6, 3, H - 12, 12);
    ctx.globalAlpha = 1;
  }
  if (STATE === 'run' && FIN.ph === 'win' && Math.floor(time * 6) % 3) drawText('KAYDIR YA DA DOKUN: VUR!', W / 2, Math.round(H * 0.64), 9, W >= 300 ? 2 : 1, 'center', 8);
}

// ---- 2. SON VURUŞ
const FIN = { ph: 'off', t: 0, who: '', kind: '', side: 1, slow: 1, k: 0, act: false, st: -1, fly: -1, gone: false, piv: null, obj: null, par: null, mark: null, cls: 'blade',
  base: new THREE.Vector3(), wp: new THREE.Vector3(), from: new THREE.Vector3(), cur: new THREE.Vector3(), hits: 0, tries: 0 };
const FIN_HIT = { tg: 'TEPEGÖZ\'ÜN GÖZÜNE VURDUN!', evren: 'EVREN\'İN BAŞINA VURDUN!', albasti: 'ALBASTI SİSE DAĞILDI!', karakus: 'KARAKUŞ YERE ÇAKILDI!', yelbegen: 'YELBEGEN DİZ ÇÖKTÜ!' };
const FIN_CLS = { hun: 'bow', alpkiz: 'bow', mim: 'mime', kam: 'drum', agojie: 'gun', korsan: 'gun', alman: 'mug' };
const FIN_COL = { blade: [0xffffff, 0xfff0c0, 0xffd27a], bow: [0xfff4d0, 0xffd27a, 0xffffff], gun: [0xffffff, 0xffe080, 0xffb040], drum: [0xffe0a0, 0xffffff, 0xffb860], mug: [0xffc040, 0xfff6e0, 0xe89a20], mime: [0xffffff, 0xf0f0ff, 0xffffff] };
function finRoot() { return FIN.who === 'tg' ? TG.obj : CR.R && CR.R.root; }
function finWeak() {
  if (FIN.who === 'tg') return TG.R && TG.R.eye;
  const R = CR.R; if (!R) return null;
  if (FIN.kind === 'yelbegen' && R.heads && R.heads.length) return (R.heads.find((h) => h.ty === 'B') || R.heads[0]).h;
  return R.head || R.root;
}
function finMarkCanvas() {   // a gold ring with four ticks and a red heart: the weak point
  const [c, g] = makeCanvas(32, 32), P = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const d = Math.hypot(x - 15.5, y - 15.5);
    if (d > 11.2 && d < 13.6) P(x, y, d < 12.4 ? '#ffd23a' : '#b8781e');
    else if (d >= 13.6 && d < 14.6) P(x, y, '#1b1427');
    if (d < 2.6) P(x, y, d < 1.5 ? '#fff6c8' : '#ff4a2a');
  }
  for (const [x, y, w, h] of [[15, 2, 2, 7], [15, 23, 2, 7], [2, 15, 7, 2], [23, 15, 7, 2]]) { g.fillStyle = '#1b1427'; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = '#ffe9b0'; g.fillRect(x, y, w, h); }
  return c;
}
function finMark() {
  if (FIN.mark) return FIN.mark;
  const t = new THREE.CanvasTexture(finMarkCanvas()); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  FIN.mark = new THREE.Sprite(keepAlpha(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false })));
  FIN.mark.renderOrder = 990; FIN.mark.visible = false; scene.add(FIN.mark);
  return FIN.mark;
}
function finAttach() {
  if (!FIN.piv) { FIN.piv = new THREE.Group(); scene.add(FIN.piv); }
  const r = finRoot(); if (!r) return false;
  if (r.parent !== FIN.piv) { FIN.par = r.parent || scene; FIN.piv.position.set(0, 0, 0); FIN.piv.add(r); }
  FIN.obj = r; return true;
}
function finDetach() {
  if (FIN.obj && FIN.par && FIN.obj.parent === FIN.piv) FIN.par.add(FIN.obj);
  FIN.obj = null; FIN.par = null; if (FIN.piv) FIN.piv.position.set(0, 0, 0);
  if (FIN.mark) FIN.mark.visible = false;
}
function finAbort() { finDetach(); FIN.ph = 'off'; FIN.slow = 1; FIN.st = -1; FIN.fly = -1; FIN.gone = false; }
function finOpen(who) {
  if (FIN.ph !== 'off') finAbort();
  Object.assign(FIN, { who, kind: who === 'tg' ? 'tg' : CR.kind, side: who === 'tg' ? TG.side : CR.side, ph: 'in', t: 0, k: 0, act: false, st: -1, fly: -1, gone: false });
  FIN.cls = FIN_CLS[(CHARS[SAVE.char || 0] || CHARS[0]).id] || 'blade';
  if (!finAttach() || !finWeak()) { finMiss(); return; }
  FIN.tries++;
  sfx('roar'); addShake(3); dangerPulse(1); buzz(30);
  bigText('SON VURUŞ!', 1.0);
}
function finAct() { if (FIN.ph === 'win' && !FIN.act) { FIN.act = true; FIN.ph = 'strike'; FIN.t = 0; FIN.st = 0; sfx('swing'); } }
function finSay(str, dur) { for (let i = BIGQ.length - 1; i >= 0; i--) if (BIGQ[i].str === 'SON VURUŞ!') BIGQ.splice(i, 1); bigText(str, dur); }
function finMiss() {
  FIN.ph = 'miss'; FIN.t = 0;
  finSay(FIN.who === 'tg' ? 'TEPEGÖZ GERİDE KALDI!' : CR.D.outro, 1.6);
  const pts = 1000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.0, 1.2);
  if (FIN.who === 'tg') sfx('roar'); else CR.D.cry();
}
function finImpact() {
  const wz = dist - FIN.wp.z, cols = [0xffffff, 0xffe080, 0xff6a2a, 0xffd23a];
  sparks(FIN.wp.x, FIN.wp.y, wz, 34, cols, 7, 0.7, 0.11, 1);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * PI * 2; addPart(FIN.wp.x + Math.cos(a) * 0.4, FIN.wp.y + Math.sin(a) * 0.4, wz, Math.cos(a) * 5, Math.sin(a) * 5, 0, 0.35, 0xfff6c8, 0.09, 0, true); }
  hitStop = 0.09; flash = Math.max(flash, 0.12); addShake(9); buzz([30, 40, 70]); sfx('crack'); sfx('thud'); sfx('power');
  finSay(FIN_HIT[FIN.kind] || 'VURDUN!', 1.8);
  const pts = 3000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.2, 1.5);
  coinsRun += 25; floatText('+25 ALTIN', W / 2, H * 0.44, 0.9, 1.4);
  FIN.hits++; FIN.ph = 'hit'; FIN.t = 0;
  if (FIN.mark) FIN.mark.visible = false;
}
// the projectile or blade wave from the hero's hand to the weak point
function finFly(u, dt) {
  const c = FIN_COL[FIN.cls], p = FIN.cur, arc = FIN.cls === 'mug' ? Math.sin(u * PI) * 1.4 : FIN.cls === 'blade' ? Math.sin(u * PI) * 0.4 : 0;
  p.lerpVectors(FIN.from, FIN.wp, u); p.y += arc;
  const wz = dist - p.z, n = FIN.cls === 'blade' ? 4 : FIN.cls === 'drum' ? 3 : 2;
  for (let i = 0; i < n; i++) {
    if (FIN.cls === 'blade') { const q = (i / (n - 1) - 0.5) * 1.6; addPart(p.x + Math.cos(q) * 0.25, p.y + Math.sin(q) * 0.45, wz, 0, 0, 0, 0.18, c[i % 3], 0.08, 0, true); }
    else if (FIN.cls === 'drum') { const a = time * 20 + i * 2.1; addPart(p.x + Math.cos(a) * 0.35, p.y + Math.sin(a) * 0.35, wz, 0, 0, 0, 0.25, c[i % 3], 0.07, 0, true); }
    else if (FIN.cls === 'mug') addPart(p.x + rnd(-0.1, 0.1), p.y + rnd(-0.1, 0.1), wz, rnd(-0.5, 0.5), rnd(-1, 0.5), 0, 0.4, c[i % 3], 0.07, -6, i === 0);
    else addPart(p.x, p.y, wz, 0, 0, 0, FIN.cls === 'gun' ? 0.12 : 0.22, c[i % 3], FIN.cls === 'gun' ? 0.06 : 0.05, 0, true);
  }
}
function finStep() {
  if (FIN.ph === 'off') return;
  if (PL.dead || STATE !== 'run') { finAbort(); return; }
  const rdt = Math.min(0.05, frameDt || 1 / 60), alive = FIN.who === 'tg' ? TG.on : CR.on;
  FIN.t += rdt;
  if (!alive) { finAbort(); return; }
  // slow motion: in, held through the window and the strike, out after the hit (a short freeze first) or the miss
  let target = 1;
  if (FIN.ph === 'in' || FIN.ph === 'win') target = 0.42;
  else if (FIN.ph === 'strike') target = 0.35;
  else if (FIN.ph === 'hit') target = FIN.t < 0.1 ? 0.06 : 1;
  FIN.slow = lerp(FIN.slow, target, damp(FIN.ph === 'hit' && FIN.t > 0.1 ? 4 : 9, rdt));
  if (FIN.ph === 'done') FIN.slow = 1;
  // where the boss is pulled to: its weak point over the outer lane's edge 12.5 m ahead (its own height, kept between 1.8 and 5 m),
  // well inside a portrait view (at the kerb it sat on the screen's edge)
  if (FIN.ph === 'in') { FIN.k = smooth(clamp(FIN.t / 0.45, 0, 1)); if (FIN.t >= 0.45) { FIN.ph = 'win'; FIN.t = 0; } }
  else if (FIN.ph === 'win') { FIN.k = 1; if (FIN.t > 1.7) finMiss(); }
  else if (FIN.ph === 'strike') {
    FIN.k = 1; FIN.st += rdt;
    const t0 = FIN.cls === 'bow' || FIN.cls === 'mime' ? 0.22 : FIN.cls === 'drum' ? 0.18 : 0.1, dur = FIN.cls === 'gun' ? 0.07 : FIN.cls === 'mug' ? 0.24 : 0.16;
    if (FIN.st >= t0) {
      if (FIN.fly < 0) { FIN.fly = 0; RIG.root.getWorldPosition(FIN.from); FIN.from.x += FIN.side * 0.35; FIN.from.y += 1.25; FIN.from.z -= 0.4; if (FIN.cls === 'gun') { sparks(FIN.from.x, FIN.from.y, dist - FIN.from.z, 10, [0xffffff, 0xffe080], 3, 0.2, 0.07); for (let i = 0; i < 6; i++) addPart(FIN.from.x, FIN.from.y, dist - FIN.from.z, rnd(-0.6, 0.6), rnd(0.2, 1), rnd(-1, 0), 0.6, 0x8a8a8a, 0.1, 0); sfx('crack'); } else sfx('whoosh'); }
      FIN.fly += rdt; finFly(clamp(FIN.fly / dur, 0, 1), rdt);
      if (FIN.fly >= dur) finImpact();
    }
  } else if (FIN.ph === 'hit') { FIN.k = 1; if (FIN.t > 1.0) { FIN.gone = true; FIN.ph = 'done'; } }
  else if (FIN.ph === 'miss') { FIN.k = 1 - smooth(clamp(FIN.t / 0.7, 0, 1)); if (FIN.t > 0.7) FIN.ph = 'done'; }
  else if (FIN.ph === 'done') FIN.k = 0;
  // place the pivot
  const r = FIN.obj, w = finWeak();
  if (!r || !w) return;
  FIN.piv.position.set(0, 0, 0); FIN.piv.updateMatrixWorld(true); w.getWorldPosition(FIN.base);
  const s = FIN.side, k = FIN.k, tx = s * (ROAD_HALF - 0.5), ty = clamp(FIN.base.y, 1.8, 5.0), tz = -12.5;
  let ox = (tx - FIN.base.x) * k, oy = (ty - FIN.base.y) * k, oz = (tz - FIN.base.z) * k;
  if (FIN.ph === 'hit' || (FIN.ph === 'done' && FIN.gone)) { const u = FIN.ph === 'done' ? 1 : smooth(clamp(FIN.t / 1.0, 0, 1)); ox += s * 10 * u; oy += 2.2 * Math.sin(u * PI * 0.7) - 4 * u * u; oz -= 3 * u; }
  FIN.piv.position.set(ox, oy, oz);
  FIN.wp.set(FIN.base.x + ox, FIN.base.y + oy, FIN.base.z + oz);
  const m = finMark(), on = (FIN.ph === 'in' && FIN.t > 0.25) || FIN.ph === 'win' || (FIN.ph === 'strike' && FIN.fly < 0);
  m.visible = on;
  if (on) { const p = 1.5 + 0.25 * Math.sin(time * 14); m.position.copy(FIN.wp); m.scale.set(p, p, 1); m.material.rotation = time * 1.5; }
}
// the hero's strike, layered over the run pose
function finPose(dt, P) {
  if (FIN.st < 0 || FIN.st > 0.6) return;
  const u = clamp(FIN.st / 0.55, 0, 1), w = Math.sin(u * PI), s = FIN.side, T = (n, x) => { P[n] = lerp(P[n], x, w); };
  const c = FIN.cls;
  if (c === 'blade' || c === 'mug') { T('torsoY', s * 0.75); T('torsoX', -0.35); T('sR', 1.6); T('sRz', -0.25 - 1.2 * (1 - u)); T('eR', 0.15); T('neckY', s * 0.4); T('hipsY', P.hipsY - 0.08); }
  else if (c === 'bow' || c === 'mime') { T('torsoY', s * 1.0); T('neckY', s * 0.5); T('sL', 1.55); T('sLz', 0.1); T('eL', 0.05); T('sR', 1.5); T('eR', 2.1); T('sRz', -0.2); }
  else if (c === 'gun') { T('torsoY', s * 0.9); T('neckY', s * 0.4); T('sR', 1.55); T('eR', 0.05); T('sL', 1.4); T('eL', 0.5); }
  else { T('sR', 2.6 - 1.4 * u); T('sL', 2.6 - 1.4 * u); T('eR', 0.4); T('eL', 0.4); T('torsoX', -0.2 + 0.4 * u); }
}
function resetRun() { finAbort(); DNG.k = DNG.pulse = 0; resetRun__v8c(); }
// nothing else starts under Zümrüdüanka's flight (the ground below it keeps only its usual patterns)
function tgPlan(z0, nb) { if (ANKA.ph !== 'off' && z0 < ANKA.z1 + 40) return false; return tgPlan__v8c(z0, nb); }
function moveLayer(dt, P, menu) { P = moveLayer__v8c(dt, P, menu); if (!menu) finPose(dt, P); return P; }
function timeScale() { return Math.min(timeScale__v8c(), FIN.slow); }
function tgUpdate(dt) {
  tgUpdate__v8c(dt);
  finStep();
  if (FIN.gone && FIN.ph === 'done') { if (FIN.who === 'tg' && TG.obj) TG.obj.visible = false; else if (FIN.who === 'cr' && CR.R) CR.R.root.visible = false; }
  if (FIN.ph === 'done' && !(FIN.who === 'tg' ? TG.on : CR.on)) finAbort();
}
function doAction(a) { if (STATE === 'run' && FIN.ph === 'win') finAct(); doAction__v8c(a); }
function tap(x, y) {
  if (STATE === 'run' && FIN.ph === 'win' && !BTNS.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h)) { finAct(); return; }
  tap__v8c(x, y);
}

// ---- 3. the chaser of each land (the forest keeps the Shadow)
const CHASE = [
  null,
  { name: 'BATAK İYESİ', cols: [[0.1, 0.12, 0.07], [0.17, 0.15, 0.08], [0.24, 0.26, 0.15]], spark: [0.62, 0.68, 0.36], sr: 0.04, eye: 0xf0cc30, spin: 0.4, drip: 0x4a5a2a, sq: [1.65, 0.68, 0.6] },
  { name: 'ÇARK İYESİ', cols: [[0.2, 0.11, 0.05], [0.32, 0.2, 0.08], [0.46, 0.3, 0.12]], spark: [1, 0.62, 0.22], sr: 0.07, eye: 0xffa020, spin: 1.7, shard: 1, sq: [1.5, 0.66, 0.6] },
  { name: 'KRİSTAL SÜRÜSÜ', cols: [[0.18, 0.12, 0.32], [0.3, 0.24, 0.55], [0.55, 0.48, 0.85]], spark: [0.95, 0.86, 1], sr: 0.09, eye: 0xffe0f8, spin: 0.9, shard: 1, sq: [1.5, 0.7, 0.6] },
  { name: 'ALAZ', cols: [[0.09, 0.08, 0.08], [0.14, 0.12, 0.11], [0.2, 0.16, 0.14]], spark: [1, 0.45, 0.1], sr: 0.18, eye: 0xffe070, spin: 0.5, rise: 1, sq: [1.5, 0.75, 0.6] },
  { name: 'KARA KORMOS', cols: [[0.05, 0.03, 0.08], [0.09, 0.05, 0.13], [0.15, 0.08, 0.21]], spark: [0.85, 0.82, 0.95], sr: 0.03, eye: 0xf4f0ff, spin: 0.3, sq: [1.6, 0.82, 0.6] },
  { name: 'AYAZ', cols: [[0.6, 0.68, 0.78], [0.76, 0.83, 0.9], [0.9, 0.94, 0.98]], spark: [1, 1, 1], sr: 0.1, eye: 0x9ad8ff, spin: 2.4, sq: [1.4, 0.75, 0.6] },
  { name: 'KUM HORTUMU', cols: [[0.42, 0.3, 0.16], [0.56, 0.42, 0.24], [0.7, 0.55, 0.32]], spark: [1, 0.85, 0.55], sr: 0.05, eye: 0xff6a1a, spin: 3.2, funnel: 1, sq: [1.2, 0.95, 0.6] }
];
function chaserV() { return REALM.on ? 0 : CHASE[curTheme] ? curTheme : 0; }
function chaserName() { const c = CHASE[chaserV()]; return c ? c.name : 'GÖLGE'; }
const CH_EYES = {};
function chEyes(v) {
  if (CH_EYES[v]) return CH_EYES[v];
  const c = CHASE[v].eye, em = new MB();
  for (const s2 of [-1, 1]) { em.gbox(c, 0.36 * s2, 0.25, 0, 0.36, 0.08, 0.06, 0, 0, -0.32 * s2); em.gbox(0xffffff, 0.36 * s2, 0.25, 0.03, 0.14, 0.035, 0.03, 0, 0, -0.32 * s2); }
  const e = makeModel(em.done(), false); e.visible = false; scene.add(e); CH_EYES[v] = e; return e;
}
function syncGlitch(force) {
  const v = chaserV(), C = CHASE[v];
  for (const k in CH_EYES) CH_EYES[k].visible = false;
  if (!C) { syncGlitch__v8c(force); return; }
  const vis = Math.max(force || 0, GL.vis), on = vis > 0.02 && STATE !== 'menu';
  glMesh.visible = on; glEyes.visible = false;
  if (!on) return;
  const lunge = STATE === 'dying' && deathReason === 'caught' ? clamp(dyingT / 0.6, 0, 1) : 0;
  const fade = 1 - vis, cz = 2.2 + fade * 1.4 - lunge * 2.0, cy = 0.62 - fade * 0.45 + lunge * 0.4, cx = GL.x * 0.9, vs = vis * vis * (3 - 2 * vis), tt = Math.floor(time * 24);
  for (let i = 0; i < GLN; i++) {
    const p = GLV[i], wob = 1 + Math.sin(time * 5 + i) * 0.08;
    let x = p[0], y = p[1], z = p[2];
    if (C.spin) { const r = Math.hypot(x, z) * (C.funnel ? 0.45 + (y + 1) * 0.55 : 1), an = Math.atan2(z, x) + time * C.spin * (0.6 + 0.4 * p[3]); x = Math.cos(an) * r; z = Math.sin(an) * r; }
    if (C.rise) y = ((y + 1 + time * 0.5 * (0.5 + p[3])) % 2) - 1;
    _gp.set(cx + x * C.sq[0] * wob, cy + y * C.sq[1] * wob, cz + z * C.sq[2]);
    const s = hash2(i * 3, tt) < 0.06 + fade * 0.55 ? 0 : (0.7 + hash2(i, tt + 3) * 0.9) * vs;
    if (C.shard) _gq.setFromEuler(_ge.set(p[3] * 6 + time * 2, i, time * 3 * p[3])); else _gq.identity();
    _gs.set(s, s * (C.shard ? 1.8 : 1), s); _gm.compose(_gp, _gq, _gs); glMesh.setMatrixAt(i, _gm);
    const hh = hash2(i * 7, tt), q = hash2(i, tt * 3), cc = C.cols[Math.floor(q * 2.999)];
    if (hh < C.sr) _gc.setRGB(C.spark[0], C.spark[1], C.spark[2]); else _gc.setRGB(cc[0], cc[1], cc[2]);
    glMesh.setColorAt(i, _gc);
  }
  glMesh.instanceMatrix.needsUpdate = true; glMesh.instanceColor.needsUpdate = true;
  if (C.drip && STATE === 'run' && Math.random() < 0.4 * vs) addPart(cx + rnd(-1.2, 1.2), cy - 0.3, dist - cz + rnd(-0.3, 0.3), 0, -0.5, 0, 0.5, C.drip, 0.07, -8);
  if (C.rise && STATE === 'run' && Math.random() < 0.5 * vs) addPart(cx + rnd(-1.2, 1.2), cy + 0.3, dist - cz, rnd(-0.3, 0.3), rnd(1, 2), 0, 0.6, 0xff8a2a, 0.05, 0, true);
  const E = chEyes(v), blink = Math.sin(time * 3.1) > 0.94;
  E.visible = true; E.position.set(cx, cy + 0.15, cz + 0.62); E.scale.set(vs, (blink ? 0.15 : 1.0) * vs, vs);
}
const _ge = new THREE.Euler();

// ---- 4. small enemies (pattern letter E): mn_toad (swamp, jump), mn_sentinel (clock ruins, change lanes), mn_spider (core, slide)
function mnToadMB() {
  const m = new MB(), sk = 0x4e5a2c, sk2 = 0x3a4420, sk3 = 0x6a7a38, belly = 0xc8b878, wart = 0xd8742a;
  m.sph(sk, 0, 0.36, -0.05, 0.6, 0.36, 0.66).sph(belly, 0, 0.24, 0.12, 0.48, 0.2, 0.5).sph(sk3, 0, 0.5, 0.3, 0.44, 0.22, 0.36);
  m.box(0x1a140c, 0, 0.4, 0.66, 0.5, 0.025, 0.06);   // the wide mouth
  for (const s of [-1, 1]) {
    m.sph(sk3, s * 0.24, 0.62, 0.48, 0.13, 0.12, 0.13).gsph(0xff3a1a, s * 0.27, 0.65, 0.58, 0.06);
    m.sph(sk2, s * 0.5, 0.22, -0.3, 0.26, 0.2, 0.42).box(sk2, s * 0.62, 0.04, -0.05, 0.22, 0.06, 0.34);   // folded hind legs and feet
    m.cyl(5, sk2, s * 0.36, 0.14, 0.42, 0.06, 0.28, 0, 0, s * 0.3).box(sk2, s * 0.42, 0.02, 0.52, 0.16, 0.04, 0.14);
  }
  for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.18 + (k % 3) * 0.13; m.sph(k & 1 ? wart : 0xb05a20, Math.cos(a) * r, 0.62 + (k % 2) * 0.04 - r * 0.2, Math.sin(a) * r * 0.9 - 0.08, 0.06, 0.04, 0.06); }
  return m.done();
}
function mnSentMB() {
  const m = new MB(), b = CK.bronze, b2 = CK.brass2, b3 = CK.brass, ir = CK.iron;
  for (const s of [-1, 1]) m.box(b, s * 0.18, 0.42, 0, 0.18, 0.84, 0.2).box(ir, s * 0.18, 0.05, 0.04, 0.24, 0.1, 0.32).cyl(8, b3, s * 0.18, 0.56, 0.1, 0.08, 0.06, PI / 2, 0, 0);
  m.box(b2, 0, 0.92, 0, 0.5, 0.18, 0.3).box(b, 0, 1.36, 0, 0.62, 0.72, 0.38).box(b3, 0, 1.36, 0.2, 0.4, 0.46, 0.02);
  m.cyl(12, b2, 0, 1.38, 0.21, 0.15, 0.03, PI / 2, 0, 0).cyl(12, b3, 0, 1.38, 0.23, 0.08, 0.02, PI / 2, 0, 0);   // the chest wheel
  for (const s of [-1, 1]) m.sph(b2, s * 0.4, 1.66, 0, 0.16, 0.14, 0.16).box(b, s * 0.44, 1.32, 0.02, 0.14, 0.5, 0.16);
  m.box(b, 0, 1.94, 0, 0.36, 0.34, 0.34).box(b2, 0, 2.14, 0, 0.42, 0.06, 0.4).box(ir, 0, 1.95, 0.175, 0.3, 0.07, 0.02);
  m.cone(5, b3, 0, 2.3, 0, 0.08, 0.2);
  return m.done();
}
function mnSentHalberd() { const m = new MB(); m.cyl(6, 0x4a3a2a, 0, 0, 0, 0.03, 2.4).box(CK.iron2, 0.12, 1.0, 0, 0.26, 0.34, 0.03).cone(5, CK.iron2, 0, 1.32, 0, 0.05, 0.3); return m.done(); }
function mnSpiderBody() {
  const m = new MB(), v = CRY.violet, r = CRY.rose, d = 0x3a2a52;
  m.oct(d, 0, 0, -0.3, 0.42, 0.34, 0.5).oct(v, 0, 0.12, -0.34, 0.28, 0.2, 0.32).oct(d, 0, 0, 0.22, 0.22, 0.18, 0.24);
  for (let k = 0; k < 4; k++) m.oct(k & 1 ? r : v, Math.sin(k * 1.7) * 0.18, 0.28 + (k % 2) * 0.06, -0.5 + k * 0.14, 0.06, 0.16, 0.06, 0.3, 0, Math.sin(k) * 0.4, true);
  for (const [x, y] of [[-0.08, 0.06], [0.08, 0.06], [-0.13, 0.0], [0.13, 0.0], [-0.04, 0.11], [0.04, 0.11]]) m.gsph(0xff3a2a, x, y, 0.44, 0.03);
  for (const s of [-1, 1]) m.cone(5, 0xd8c8f0, s * 0.07, -0.08, 0.46, 0.025, 0.14, PI, 0, 0);
  return m.done();
}
function mnSpiderLeg() { const m = new MB(); m.box(0x3a2a52, 0.32, 0.16, 0, 0.64, 0.06, 0.06, 0, 0, 0.5).box(CRY.violet, 0.78, -0.02, 0, 0.5, 0.05, 0.05, 0, 0, -0.75).oct(CRY.rose, 0.98, -0.2, 0, 0.04, 0.08, 0.04); return m.done(); }
Object.assign(OBK, {
  mn_toad: { t: 'low', h1: 0.8, d: 1.2, hw: 0.7, nofit: true },
  mn_sentinel: { t: 'wall', h1: 2.3, d: 0.9, hw: 0.75, nofit: true },
  mn_spider: { t: 'high', h0: 1.2, h1: 2.6, d: 0.9, hw: 0.9, nofit: true }
});
Object.assign(TRAP_HINT, { mn_toad: '↑ KURBAĞANIN ÜSTÜNDEN ATLA', mn_sentinel: '↔ BEKÇİNİN YOLUNDAN ÇEKİL', mn_spider: '↓ ÖRÜMCEĞİN ALTINDAN KAY' });
TRAP_OBJ.mn_toad = () => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(1.05);
  b.add(makeModel(cached('mn:toad', mnToadMB), true, MAT.vcOb));
  const sac = litObj('mn:toadsac', (m) => m.sph(0xe0cc88, 0, 0, 0, 0.22, 0.16, 0.14), false); sac.position.set(0, 0.28, 0.6); b.add(sac);
  g.userData.b = b; g.userData.sac = sac; return g;
};
TRAP_OBJ.mn_sentinel = () => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  b.add(makeModel(cached('mn:sent', mnSentMB), true, MAT.vcOb));
  const hb = new THREE.Group(); hb.position.set(0.5, 1.3, 0.12); hb.add(makeModel(cached('mn:halb', mnSentHalberd), true, MAT.vcOb)); b.add(hb);
  const key = litObj('mn:key', (m) => m.cyl(6, CK.brass, 0, 0, 0, 0.03, 0.3, PI / 2, 0, 0).box(CK.brass, 0, 0, -0.18, 0.34, 0.12, 0.03).box(CK.brass, 0, 0, -0.18, 0.12, 0.34, 0.03), false); key.position.set(0, 1.4, -0.2); b.add(key);
  const eye = glowObj('mn:senteye', (m) => m.gbox(0xff3a1a, 0, 0, 0, 0.26, 0.05, 0.02)); eye.position.set(0, 1.95, 0.19); b.add(eye);
  g.userData.b = b; g.userData.hb = hb; g.userData.key = key; g.userData.eye = eye; return g;
};
TRAP_OBJ.mn_spider = () => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  b.add(makeModel(cached('mn:spb', mnSpiderBody), true, MAT.vcOb));
  const legs = [], lg = cached('mn:spl', mnSpiderLeg);
  for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, k = i % 4, p = new THREE.Group(); p.position.set(s * 0.25, 0, 0.12 - k * 0.16); p.rotation.set(0, (s > 0 ? 0 : PI) + (k - 1.5) * 0.42 * s, 0); p.scale.setScalar(0.85); p.add(makeModel(lg, false, MAT.vcOb)); b.add(p); legs.push(p); }
  const thread = glowObj('mn:thread', (m) => m.gbox(0xe8e0ff, 0, 0.5, 0, 0.025, 1, 0.025)); b.add(thread);
  g.userData.b = b; g.userData.legs = legs; g.userData.thread = thread; return g;
};
function mnEnter(o, a, span) { const t = o.tr; return smooth(clamp((t.aI + span - a) / span, 0, 1)); }
TRAP_AN.mn_toad = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, u = clamp((t.aI + 16 - a) / 16, 0, 1), side = s * (ROAD_HALF + 2.4 - laneX(o.lane) * s);
  if (u <= 0) { U.b.position.set(side, -0.15, 0); U.b.rotation.set(0, -s * PI / 2, 0); U.sac.scale.setScalar(1 + 0.3 * Math.max(0, Math.sin(time * 5 + o.z1))); return; }
  if (u < 1) { U.b.position.set(lerp(side, 0, u), Math.sin(u * PI) * 2.0 - 0.15 * (1 - u), 0); U.b.rotation.set(-Math.sin(u * PI) * 0.4, lerp(-s * PI / 2, 0, smooth(u)), 0); U.sac.scale.setScalar(0.8); return; }
  if (!t.land) { t.land = true; sfx('splash'); sfx('squish'); for (let i = 0; i < 14; i++) addPart(laneX(o.lane) + rnd(-0.6, 0.6), 0.1, (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-2, 2), rnd(1.5, 3.5), rnd(-1, 1), rnd(0.4, 0.7), pick([SW.water2, SW.mud, 0x8ab0a0]), rnd(0.06, 0.12), -9); }
  const puff = Math.max(0, Math.sin(time * 4.5 + o.z1));
  U.b.position.set(0, Math.max(0, Math.sin(time * 2.2 + o.z1)) * 0.06, 0); U.b.rotation.set(0, 0, 0); U.sac.scale.set(1 + puff * 0.7, 1 + puff * 0.6, 1 + puff * 0.5);
};
TRAP_AN.mn_sentinel = (o, a, dt) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, u = mnEnter(o, a, 12), side = s * (ROAD_HALF + 1.5 - laneX(o.lane) * s);
  U.key.rotation.z = time * 3;
  U.b.position.set(lerp(side, 0, u), Math.abs(Math.sin(u * PI * 3)) * 0.08 * (u < 1 ? 1 : 0), 0);
  U.b.rotation.set(0, lerp(-s * PI / 2, 0, u), 0);
  U.eye.visible = u > 0.05 && Math.sin(time * 9 + o.z1) > -0.7;
  U.hb.rotation.set(0, 0, u < 1 ? -0.1 : lerp(-0.1, 0.9, smooth(clamp((t.aI - a) / 6, 0, 1))));
  if (u > 0 && u < 1 && !t.st) { t.st = true; sfx('clang'); }
};
TRAP_AN.mn_spider = (o, a) => {
  const U = o.obj.userData, t = o.tr, u = mnEnter(o, a, 18), y = lerp(11, 1.85, u) + (u >= 1 ? Math.sin(time * 2 + o.z1) * 0.06 : 0);
  U.b.position.set(0, y, 0); U.b.visible = a < t.aI + 40;
  U.thread.scale.set(1, Math.max(0.01, 13 - y), 1); U.thread.position.y = 0.2;
  U.legs.forEach((l, i) => { l.rotation.z = (u < 1 ? -0.5 : 0) + Math.sin(time * 9 + i * 1.3) * 0.12 * (u >= 1 ? 1 : 0.3); });
  if (u >= 1 && !t.land) { t.land = true; sfx('creak'); }
};
function mnAdd(lane, zc, th, side) {
  const kind = th === 1 ? 'mn_toad' : th === 2 ? 'mn_sentinel' : th === 3 ? 'mn_spider' : null;
  if (!kind) return false;
  const aI = kind === 'mn_toad' ? 22 : kind === 'mn_sentinel' ? 26 : 24, v = trapAdd('cr_markvis', lane, zc, th); v.tr = { aI };
  const o = trapAdd(kind, lane, zc, th); o.tr = { aI, s: side || (lane ? Math.sign(lane) : chance(0.5) ? 1 : -1) };
  return true;
}
function v6Trap(ch, lane, zc, th, side) {
  if (ch === 'E') { if (!mnAdd(lane, zc, th, lane ? Math.sign(lane) : side)) addObs(pick(OB_KINDS.low[th] || OB_KINDS.low[0]), lane, zc, th); return; }
  v6Trap__v8c(ch, lane, zc, th, side);
}
// new patterns with E (one wall-type enemy never closes more than two lanes of a row)
for (const th of [1, 2, 3]) BIOME_TRAPS[th].push(
  [0, '...', '.E.', '...', '...', 'c.c', '...'],
  [0, 'c..', 'c..', 'E..', '...', '..E', '...', '...'],
  [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'],
  [1, '.c.', '.c.', '.E.', '...', 'E..', '...', '...'],
  [2, '...', 'E.E', '...', '.E.', '...', 'E..', '...', '...'],
  [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
  [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
);
for (const th of [1, 2, 3]) { TRAP_BY_TIER[th] = [[], [], [], []]; for (const p of BIOME_TRAPS[th]) { const r = p.slice(1); while (r.length > 3 && r[r.length - 1] === '...' && r[r.length - 2] === '...') r.pop(); TRAP_BY_TIER[th][p[0]].push(r); } }
