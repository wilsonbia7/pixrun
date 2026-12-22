/* ===== V33 · THE FIGHT. A boss is fought on open ground: a round arena of the land it lives in (Blender, art/arena.py), the hero runs
   anywhere in it under a floating stick, the camera stays behind the hero and keeps the boss in view, and every blow is a solid thing
   with a place in the world. While a fight stands the road's own update and drawing do not run (fgFrame / fgRender take over).
     hero   : stick (never lift the finger), hold-to-chain combos per weapon class, a roll with a perfect-dodge window, three skills
              chosen in the skill tree, the rage special
     boss   : health with three phases, a guard that breaks (then it kneels and takes ×1.5), about six attacks of its own (v33boss.js),
              each a small script (generator) of warnings, movement, blows and a rest to punish
   Units: metres; the arena's middle is 0,0; the boss begins at −z, the hero at +z. ARN.on / ph / kind / fT / diff stay true for the
   systems around the fight (music, records, Patron Meydanı, story, missions).
   ASSET SLOT (fight): FG_WP combos and poses, FG_SK skills, FG_CAM camera ===== */
const FG = { on: false, g: null, vis: [], haz: [], sol: [], mins: [], num: [], st: null, fy: 0.13, t: 0, ph: 'off', hs: 0, slow: 1, slowT: 0, dark: 0, darkT: 0, fade: 0, ar: {}, tip: null, inp: { mx: 0, my: 0, atk: false, buf: '', bufT: 0 }, slain: '', cam: { a: 0, d: 7.4, h: 4.3, sx: 0, sz: 0 }, say: null };
const FH = {}, FB = {};   // the hero, the boss
const FG_R = 14.3;
const FG_CAM = { d: 7.4, h: 6.3, fov: 63 };
const D2 = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const angD = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };
const eOut = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3), eIn = (u) => { u = clamp(u, 0, 1); return u * u * u; };

// ---------- the ground ----------
function fgEnsure() {
  if (FG.g) return;
  FG.g = new THREE.Group(); FG.g.visible = false; scene.add(FG.g); fxpInit(); trailInit();
  FG.shH = fgBlob(); FG.shB = fgBlob();
}
function fgBlob() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.renderOrder = 1; FG.g.add(m); return m; }
let MAT_AG = null;
function fgArena(th) {
  if (!MAT_AG) { MAT_AG = MAT.glow.clone(); MAT_AG.color.setScalar(0.42); }
  for (const k in FG.ar) FG.ar[k].visible = +k === th;
  if (FG.ar[th]) return;
  const ks = Object.keys(FG.ar); if (ks.length > 2) { const o = FG.ar[ks[0]]; FG.g.remove(o); o.traverse((c) => { if (c.geometry && c.geometry.userData.bl) c.geometry.dispose(); }); for (const p of ['f', 'r', 'o']) delete GEO['ar:' + ks[0] + ':' + p]; delete FG.ar[ks[0]]; }
  const g = new THREE.Group();
  for (const p of ['f', 'r', 'o']) { const m = makeModel(cached('ar:' + th + ':' + p, null), p === 'r', MAT.vc); m.traverse((c) => { if (c.isMesh) { c.frustumCulled = p !== 'f'; c.receiveShadow = p !== 'o'; } }); g.add(m); }
  g.traverse((c) => { if (c.isMesh && c.material === MAT.glow) c.material = MAT_AG; });   // the floor's own light stays below the warnings'
  FG.g.add(g); FG.ar[th] = g;
}
// ---------- start / end ----------
function fgLevel(kind) { return typeof gsBossLv === 'function' ? gsBossLv(kind) : 1; }
function fgStats() { return typeof gsStats === 'function' ? gsStats() : { hp: 1000, atk: 60, def: 20, crit: 0.1, critD: 1.6, spd: 1, cdr: 0, ls: 0, reg: 0, stg: 1, atkS: 1, pw: 100 }; }
function arnStart(who) {
  if (!arnFor(who)) return false;
  const kind = arnKind(who), D = BOS[kind]; if (!D) return false;
  bdEnd(); fgEnsure();
  Object.assign(ARN, { on: true, who, kind, ph: 'in', t: 0, hp: 100, max: 100, st: 1, key: arnKey(who), diff: clamp(ARN.diffNext | 0, 0, 2), diffNext: 0, recd: false, loot: null, taken: 0, hits: 0, fT: 0, open: 0, rec: 0, stag: 0, hitT: 0, roarT: 0, chg: 0, walkK: 0, wph: 0, bi: 0, wh: null, grab: null, cur: null, fake: null, bx: 0, combo: 0, comboMax: 0, perf: 0, near: 0, skN: 0, brN: 0, gasp: false, cz: dist, wk: arnWkInfo() });
  ARN.auto = GOD && !cht('god') && !cht('fast') && !window.__arnManual;
  if (hasPU('jetpack')) { ACTIVE.jetpack = 0; onPUEnd('jetpack'); }
  FG.on = true; FG.n0 = (FG.n0 | 0) + 1; FG.t = 0; FG.ph = 'in'; FG.th = fgTheme(kind); FG.slow = 1; FG.slowT = 0; FG.hs = 0; FG.dark = FG.darkT = 0; FG.fade = 1; FG.flashT = 0; FG.say = null; FG.num.length = 0; FG.end = 0; FG.x0 = PL.x; FG.y0 = PL.y;
  fgArena(FG.th); FG.g.visible = true;
  const S = fgStats(), L = fgLevel(kind), df = ARN_DIFF[ARN.diff];
  Object.assign(FH, { x: 0, z: 8.5, y: 0, vy: 0, vx: 0, vz: 0, yaw: 0, st: 'move', t: 0, mv: 0, step: -1, cmbT: 0, inv: 0, rollCd: 0, rollN: 2, rollT: 0, hurtT: 0, slowT: 0, S, max: S.hp, hp: Math.max(1, Math.round(S.hp * clamp(HP.v / HP.max, 0.35, 1))), lag: 0, rage: pw(pgId('atesdevi')) ? 50 : 0, combo: 0, comboT: 0, comboMax: 0, perfT: 0, ctr: 0, buffs: {}, cd: [0, 0, 0], cdM: [1, 1, 1], root: 0, spin: 0, wp: FG_WP[FG_CLS[EQS.fam] || 'blade'], cls: FG_CLS[EQS.fam] || 'blade', P: {}, tele: 0, tgt: null, dead: false, shield: 0, dpsT: 0, dealt: 0 });
  FH.lag = FH.hp; FG.tip = null;
  Object.assign(FB, { D, R: kind === 'tg' ? TG.R : CR.R, root: arnRoot(), x: 0, z: -7, y: 0, yaw: 0, sc0: arnRoot().scale.x, L, max: Math.round(fgBossHp(L) * D.hp * df.hp), atk: fgBossAtk(L) * df.hurt, sp: 1 / df.t, ph: 1, st: 'idle', t: 0, gap: 1.0, run: null, cur: null, stg: 0, stgM: D.stg || 60, brk: 0, P: { wind: 0, rel: 0, kneel: 0, grabUp: 0, grabK: 0, stg: 0, chg: 0, wk: 0, sw: 0, roar: 0, hit: 0, open: 0, aR: 0, aL: 0 }, T: {}, rate: {}, oy: 0, rx: 0, rz: 0, spin: 0, spinV: 0, vis: true, hit: true, tint: 0, hitT: 0, bag: [], lastA: '', wphs: 0, guard: 0, mvT: 0, side: 1, r: D.r, chain: 0, dieT: 0, cl: [] });
  FB.hp = FB.lag = FB.max;
  FG.vis.length = 0; FG.haz.length = 0; FG.sol.length = 0; FG.mins.length = 0; FXP.length = 0; FG.force = { x: 0, z: 0 }; FG.wind = null; FG.ice = FG.iceT = 0;
  for (const k in FXPOOL) for (const o of FXPOOL[k]) o.visible = false;
  for (const k in FGPROP) for (const o of FGPROP[k]) o.visible = false;
  if (D.init) D.init(); gsFightStart();
  FTXT.length = 0; BIGQ.length = 0; SLINES.length = 0; HINTQ.length = 0; PL.roll = 0; PL.air = false; PL.vy = 0; PL.y = 0; PL.stumbleT = 0; DASH.t = 0; ptr = null; Object.assign(FG.inp, { mx: 0, my: 0, atk: false, buf: '', bufT: 0 }); FGI.p = {}; FGI.joy = null;
  FG.cam.a = 0; FG.cam.d = FG_CAM.d; FG.cin = 0; FG.cin0 = 0;
  sfx('roar'); sfx('rumble'); buzz([40, 60, 40]); if (typeof arnDrum === 'function') arnDrum('D', 1);
  return true;
}
function fgTheme(kind) { return MEY.on ? themeAt(dist) : themeAt(dist); }
function fgBossHp(L) { return typeof gsBossHp === 'function' ? gsBossHp(L) : 9000; }
function fgBossAtk(L) { return typeof gsBossAtk === 'function' ? gsBossAtk(L) : 110; }
function fgClear() {   // the field is wiped
  for (const v of FG.vis) { v.o.visible = false; if (v.off) v.off(); } FG.vis.length = 0; FG.tl.length = 0; for (const f of FB.bag || []) f(); if (FB.bag) FB.bag.length = 0;
  for (const h of FG.haz) if (h.end) h.end(); FG.haz.length = 0;
  for (const s of FG.sol) if (s.o) s.o.visible = false; FG.sol.length = 0;
  for (const m of FG.mins) m.o.visible = false; FG.mins.length = 0;
  for (const c of FB.cl || []) c.o.visible = false; FB.run = null; FB.cur = null; FG.force.x = FG.force.z = 0; FG.wind = null; FG.ice = FG.iceT = 0; FG.darkT = 0;
}
function arnEnd(hard) {
  if (FG.on) {
    fgClear(); if (FB.D && FB.D.done) FB.D.done(); FG.on = false; FG.ph = 'off'; FG.g.visible = false; FXP.length = 0; if (FG.tr) { FG.tr.pts.length = 0; FG.tr.me.visible = false; }
    if (FB.root) { FB.root.scale.setScalar(FB.sc0); FB.root.rotation.set(0, 0, 0); FB.root.visible = false; FB.root.traverse((o) => { if (o.isMesh && o.userData.fm) { o.material = o.userData.fm; o.userData.fm = null; } }); }
    fgRestRig(); RIG.root.rotation.set(0, 0, 0); RIG.root.position.set(PL.x, PL.y, 0); PL.x = FG.x0; PL.y = 0; PL.roll = 0; PL.vy = 0; PL.air = false; PL.inv = Math.max(PL.inv || 0, 2.2);
    if (!hard) HP.v = Math.max(HP.max * 0.3, HP.max * clamp(FH.hp / FH.max, 0, 1)); FTXT.length = 0; camera.up.set(0, 1, 0);
  }
  if (ARN.on && !hard) ARN.done = ARN.key;
  ARN.on = false; ARN.ph = 'off'; ARN.open = 0; if (hard) ARN.done = null; ARN.ramp = 1;
}
// ---------- the frame ----------
function fgFrame(dt) {
  frameDt = dt; FR = clamp(dt * 60, 0.05, 3); time += dt; runTime += 0;
  if (shake > 0.15) { shakeX = rnd(-shake, shake); shakeY = rnd(-shake, shake); shake *= Math.pow(0.002, dt); } else shake = shakeX = shakeY = 0;
  if (flash > 0) flash -= dt;
  for (let i = FTXT.length - 1; i >= 0; i--) { const f = FTXT[i]; f.life -= dt; f.y -= 16 * dt; if (f.life <= 0) FTXT.splice(i, 1); }
  if (BIGQ.length) { const b = BIGQ[0]; b.t += dt; if (b.t > b.dur) BIGQ.shift(); }
  updateParts(dt);
  const rd = Math.min(0.05, dt); FG.fade = Math.max(0, FG.fade - rd * 1.8);
  if (FG.slowT > 0) { FG.slowT -= rd; FG.slow = lerp(FG.slow, FG.slowK || 0.35, damp(18, rd)); } else FG.slow = lerp(FG.slow, 1, damp(7, rd));
  let sd = rd * FG.slow; if (FG.hs > 0) { FG.hs -= rd; sd *= 0.06; }
  FXT.value += rd * (0.35 + 0.65 * FG.slow); FG.dt = sd; FG.dark = lerp(FG.dark, FG.darkT, damp(3, rd));
  ARN.t += rd; FG.t += sd;
  fgFlow(sd, rd);
  fxVisTick(sd); fxpTick(sd);
  for (let i = FG.num.length - 1; i >= 0; i--) { const n = FG.num[i]; n.t += rd; if (n.t > n.T) FG.num.splice(i, 1); }
  meyTick(); yqTick();
}
function fgFlow(dt, rd) {
  const A = ARN;
  if (FG.ph === 'in') { fgIntro(rd); return; }
  if (FG.ph === 'fight') {
    A.fT += rd; fgInput(rd); fgHero(dt); fgBoss(dt); fgHazTick(dt); fgMins(dt); fgSolids(dt); gsFightTick(dt);
    if (FH.hp <= 0 && !A.auto) { fgFall(); return; }
    if (FB.hp <= 0) fgSlay();
    return;
  }
  if (FG.ph === 'down') { fgDown(rd, dt); return; }
  if (FG.ph === 'loot') { fgHeroIdle(rd); if (typeof gsLootDone !== 'function' || gsLootDone(rd)) { FG.ph = 'out'; FG.end = 0; } return; }
  if (FG.ph === 'out') { FG.end += rd; FG.fade = Math.min(1, FG.end / 0.35); if (FG.end > 0.4) fgLeave(); }
}
// the entrance: the boss lands, roars, its name stands on the screen; a tap skips
const FG_IN = 3.0;
function fgIntro(dt) {
  const c0 = FG.cin; FG.cin += dt * (FG.skip ? 5 : 1); const c = FG.cin, at = (t) => c0 < t && c >= t, B = FB;
  fgHeroIdle(dt);
  const u = clamp((c - 0.45) / 0.75, 0, 1); B.oy = B.D.dig ? -9 * (1 - eOut(u)) : 16 * (1 - u * u); B.z = -7; B.vis = c > 0.45 || !!B.D.dig;
  if (at(0.45)) sfx('whoosh');
  if (at(1.2)) { const E = EL[B.D.el]; sfx('boulder'); sfx('thud'); sfx('stomp'); fgShake(12); buzz([60, 30, 90]); fxBoom(B.x, B.z, 4.2, B.D.el, 1.2); fxDust(B.x, B.z, 6, 34, E.c, 3); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; if (E.p && B.D.el !== 'soul') fxRise(E.p, B.x + Math.sin(a) * 4.4, B.z + Math.cos(a) * 4.4, 0.9, 1.3, a, { rx: 0.5 }); } }
  B.T.roar = c > 1.5 && c < 2.5 ? 1 : 0; if (at(1.55)) { sfx('roar'); fgShake(6); fxRing(B.x, 3, B.z, 1, 12, 0.7, 0xffe0c0); fxRing(B.x, 3, B.z, 1, 9, 0.6, 0xffc080); }
  fgBossPose(dt);
  if (c >= FG_IN) { FG.ph = ARN.ph = 'fight'; FG.skip = false; B.T.roar = 0; B.gap = 0.7; bigText('SAVAŞ!', 0.8); sfx('swing'); sfx('gong'); if (B.D.start) B.D.start();
    if (typeof lndFull === 'function' && lndFull() && !(LND.dbl.has(Math.floor(dist / WORLD_LEN)) && ARN.kind !== 'golge')) { B.hp = Math.round(B.hp * 0.9); B.lag = B.max; fgBreak(); fgNum(B.x, Math.min(B.D.h, 4), B.z, 'ÜÇ TAMGA!', '#ffd84a', 1.6); }
  }
}
function fgSlay() {
  FG.ph = ARN.ph = 'down'; FG.end = 0; fgClear(); FB.hp = 0; FB.stTo = 1; FB.brk = 9; FB.T = { kneel: 1 }; FB.oyT = 0; FG.slowT = 0.9; FG.slowK = 0.18; FG.hs = 0.1; fgShake(10); flash = 0.12; FB.vis = true; FB.spinV = 0; FB.x = clamp(FB.x, -11, 11); FB.z = clamp(FB.z, -11, 11);
  sfx('crack'); sfx('roar'); buzz([80, 40, 160]); bigText('ZAFER!', 1.6); musicMuffle(false);
}
function fgDown(rd, dt) {
  const B = FB, e0 = FG.end; FG.end += rd; const e = FG.end, at = (t) => e0 < t && e >= t; fgHeroIdle(dt);
  if (e > 0.5 && e < 2.3 && Math.random() < 0.7) { const E = EL[B.D.el], a = rnd(0, 6.3), r = rnd(0, B.D.r * 1.2); fp(0, B.x + Math.sin(a) * r, rnd(0, B.D.h), B.z + Math.cos(a) * r, 0, rnd(2, 6), 0, rnd(0.5, 1), 0.3, 0.05, E.a, E.b); }
  if (at(1.1) || at(1.5) || at(1.8)) { fxBoom(B.x + rnd(-1.5, 1.5), B.z + rnd(-1.5, 1.5), 1.8, B.D.el, 0.8); sfx('boulder'); fgShake(5); }
  if (at(2.2)) { B.vis = false; fxBoom(B.x, B.z, 4.5, B.D.el, 1.6); fxBoom(B.x, B.z, 3, 'gold', 1.4); fgShake(14); flash = 0.2; sfx('thud'); sfx('gong'); fxSpark(B.x, 2, B.z, 40, 0xfff6d0, 0xffc030, 14, 0.3); }
  fgBossPose(dt);
  if (e > 2.4 && !ARN.recd) { ARN.recd = true; arnRecord(); if (typeof gsBossWin === 'function') gsBossWin(ARN.kind, B.L, ARN.diff); }
  if (e > 3.1) { FG.ph = 'loot'; if (typeof gsLootOpen === 'function') gsLootOpen(ARN.kind, B.L, ARN.diff); }
}
function fgLeave() {   // back to the road: the reward chain of the road (score, key, xp, story, book) runs from here
  const who = ARN.who, kind = ARN.kind, side = who === 'tg' ? TG.side : CR.side, mey = MEY.on;
  FG.slain = ARN.key; arnEnd(false); FG.fade = 1;
  if (mey) return;
  if (STORY.ph === 'run' && STORY.boss === kind) { STORY.ph = 'boss'; STORY.hits0 = FIN.hits; }
  Object.assign(FIN, { who, kind, side, ph: 'strike', t: 0, k: 0, act: true, st: 9, fly: 9, gone: false, obj: null, par: null, cls: 'blade' }); FIN.from.set(PL.x, 1.2, -1); FIN.wp.set(PL.x, 1.6, -4);
  bigText('YOL AÇILDI!', 1.0);
}
function fgFall() {
  if (typeof gsLast === 'function' && gsLast()) return;
  FH.hp = 0; if (PL.dead) return; if (hasPU('shield')) { usePU('shield'); FH.hp = Math.round(FH.max * 0.25); FH.inv = 1.5; return; }
  FG.loss = { kind: ARN.kind, L: FB.L, d: ARN.diff | 0, k: clamp(FB.hp / FB.max, 0, 1), t: ARN.t, dealt: FH.dealt }; HP.v = 0; die('crash'); FH.dead = true; FG.slow = 0.3;
}
function fgRevived() { FG.loss = null; fgClear(); GFT.rev = (GFT.rev | 0) + 1; FH.dead = false; FH.hp = FH.lag = FH.max; FH.inv = 2.5; FH.st = 'move'; FH.x = 0; FH.z = 9; FB.x = FB.z * 0; FB.z = -5; FB.gap = 1.6; FB.brk = 0; FB.st = 'idle'; FB.vis = FB.hit = true; FB.oy = 0; FB.T = {}; FG.ph = ARN.ph = 'fight'; HP.v = HP.max; PL.y = 0; PL.dead = false; floatText('KALK! SAVAŞ SÜRÜYOR', W / 2, H * 0.4, 1, 1.4); }
const fgShake = (v) => { addShake(v); };
function fgHitStop(t) { FG.hs = Math.max(FG.hs, t); }
function fgNum(x, y, z, s, c, k) { FG.num.push({ x: x + rnd(-0.5, 0.5), y: y + rnd(-0.2, 0.4), z, s, c, k: k || 1, t: 0, T: 0.85 + 0.25 * (k || 1), vx: rnd(-0.7, 0.7) }); if (FG.num.length > 40) FG.num.shift(); }

// ---------- the hero ----------
const FG_CLS = { kilic: 'blade', hancer: 'dagger', cift: 'dual', topuz: 'heavy', balta: 'heavy', balyoz: 'heavy', tirpan: 'scythe', mizrak: 'spear', kamci: 'whip', yay: 'bow', arbalet: 'xbow', sapan: 'sling', bumerang: 'boom', asa: 'staff' };
/* A combo step: T length, h moment of the hit, m damage, g guard damage, r reach, a half arc, l lunge, and the pose: keys [t, {joints}] in
   the runner's convention (arms: + forward and up; sRz − outwards for the right arm; torsoY + turns left). spin = whole turns of the body. */
const FST0 = { sR: 0.95, sRz: -0.35, eR: 1.35, sL: 0.6, sLz: 0.3, eL: 1.3, tY: 0.25, tX: -0.16, hL: 0.42, kL: -0.62, hR: -0.26, kR: -0.44, hY: -0.1, y: 0, sp: 0 };
const K_RL = [[0, { sR: 1.1, sRz: -1.45, eR: 1.0, tY: -0.95, tX: -0.1, sL: 0.9, hL: 0.5, hR: -0.3 }], [0.5, { sR: 1.35, sRz: 0.85, eR: 0.12, tY: 1.0, tX: -0.32, sL: -0.3, eL: 0.9, hL: 0.75, kL: -0.7, hR: -0.6 }], [1, { sR: 1.2, sRz: 0.9, eR: 0.3, tY: 1.05, tX: -0.3 }]];
const K_LR = [[0, { sR: 1.3, sRz: 0.95, eR: 0.9, tY: 0.95, tX: -0.15 }], [0.5, { sR: 1.3, sRz: -1.35, eR: 0.05, tY: -0.95, tX: -0.3, sL: 1.0, hR: 0.6, kR: -0.8, hL: -0.5 }], [1, { sR: 1.15, sRz: -1.35, eR: 0.2, tY: -0.9, tX: -0.25 }]];
const K_TH = [[0, { sR: -0.4, sRz: -0.3, eR: 2.1, tY: -0.8, tX: 0.05, hR: -0.6, hL: 0.6 }], [0.5, { sR: 1.6, sRz: 0.12, eR: 0.0, tY: 0.65, tX: -0.42, sL: -0.7, eL: 0.6, hL: 1.0, kL: -0.9, hR: -0.75, kR: -0.15 }], [1, { sR: 1.45, eR: 0.15, tY: 0.6, tX: -0.4 }]];
const K_OV = [[0, { sR: 3.0, sRz: -0.15, eR: 0.7, sL: 2.8, sLz: 0.15, eL: 0.7, tX: 0.32, tY: 0, hL: 0.9, kL: -1.4, hR: 0.2, kR: -1.2, y: 0.9 }], [0.5, { sR: 0.75, sRz: 0.15, eR: 0.0, sL: 0.75, eL: 0.05, tX: -0.95, tY: 0, hL: 1.1, kL: -1.3, hR: -0.6, kR: -0.8, hY: -0.26, y: 0 }], [1, { sR: 0.7, eR: 0.1, sL: 0.6, tX: -0.85, hY: -0.24 }]];
const K_SP = [[0, { sR: 1.3, sRz: -1.3, eR: 0.3, sL: 1.2, sLz: 1.2, eL: 0.3, tY: -0.4, tX: -0.1, sp: 0 }], [0.5, { sR: 1.45, sRz: -1.3, eR: 0.0, sL: 1.4, sLz: 1.3, eL: 0.1, tY: 0, tX: -0.2, sp: 0.75, hY: -0.16 }], [1, { sR: 1.4, sRz: -0.9, eR: 0.1, sp: 1, tY: 0.4 }]];
const K_BW = [[0, { sL: 1.55, sLz: 0.1, eL: 0.05, sR: 1.45, sRz: -0.35, eR: 1.5, tY: -0.85, tX: -0.05 }], [0.5, { sL: 1.6, sLz: 0.1, eL: 0, sR: 1.3, sRz: -0.9, eR: 2.3, tY: -1.0, tX: 0.05 }], [0.62, { sL: 1.5, eL: 0.05, sR: 0.9, sRz: -1.2, eR: 1.2, tY: -0.95, tX: 0.05 }], [1, { sL: 1.4, sR: 0.8, eR: 1.2, tY: -0.7 }]];
const K_GN = [[0, { sR: 1.5, eR: 0.2, sL: 1.35, sLz: -0.2, eL: 0.6, tY: -0.35, tX: -0.1 }], [0.5, { sR: 1.55, eR: 0.05, sL: 1.4, eL: 0.6, tY: -0.35, tX: -0.05 }], [0.62, { sR: 1.95, eR: 0.35, sL: 1.7, eL: 0.7, tY: -0.35, tX: 0.2 }], [1, { sR: 1.5, eR: 0.2, sL: 1.35, tY: -0.35 }]];
const K_CS = [[0, { sR: 2.4, sRz: -0.4, eR: 1.0, sL: 0.7, eL: 1.2, tY: -0.5, tX: 0.2 }], [0.5, { sR: 1.5, sRz: 0.1, eR: 0.05, sL: -0.2, tY: 0.5, tX: -0.4, hL: 0.8 }], [1, { sR: 1.35, eR: 0.2, tY: 0.45, tX: -0.3 }]];
const FG_WP = {
  blade: { n: 'KILIÇ', r: 3.1, st: [{ T: 0.36, h: 0.15, m: 1, g: 1, a: 1.25, l: 1.5, k: K_RL }, { T: 0.34, h: 0.14, m: 1, g: 1, a: 1.25, l: 1.4, k: K_LR }, { T: 0.4, h: 0.17, m: 1.35, g: 1.3, a: 0.6, l: 2.6, r: 1.25, k: K_TH }, { T: 0.62, h: 0.3, m: 2.3, g: 2.6, a: 1.1, l: 2.2, r: 1.15, k: K_OV, big: 1 }] },
  dagger: { n: 'HANÇER', r: 2.6, st: [{ T: 0.23, h: 0.1, m: 0.62, g: 0.6, a: 1.0, l: 1.2, k: K_RL }, { T: 0.22, h: 0.09, m: 0.62, g: 0.6, a: 1.0, l: 1.2, k: K_LR }, { T: 0.22, h: 0.09, m: 0.7, g: 0.6, a: 0.8, l: 1.6, k: K_TH }, { T: 0.24, h: 0.1, m: 0.7, g: 0.6, a: 1.1, l: 1.0, k: K_RL }, { T: 0.44, h: 0.2, m: 1.9, g: 1.7, a: 2.4, l: 2.6, k: K_SP, big: 1 }] },
  dual: { n: 'ÇİFT KILIÇ', r: 2.9, st: [{ T: 0.3, h: 0.12, m: 0.55, g: 0.6, a: 1.4, l: 1.4, k: K_RL, n: 2 }, { T: 0.3, h: 0.12, m: 0.55, g: 0.6, a: 1.4, l: 1.4, k: K_LR, n: 2 }, { T: 0.42, h: 0.16, m: 0.7, g: 0.8, a: 3.2, l: 1.8, k: K_SP, n: 3 }, { T: 0.55, h: 0.26, m: 1.15, g: 1.4, a: 1.2, l: 2.4, k: K_OV, n: 2, big: 1 }] },
  heavy: { n: 'AĞIR SİLAH', r: 3.4, st: [{ T: 0.62, h: 0.28, m: 1.9, g: 2.4, a: 1.5, l: 1.8, k: K_RL, big: 1 }, { T: 0.6, h: 0.27, m: 1.9, g: 2.4, a: 1.5, l: 1.6, k: K_LR, big: 1 }, { T: 0.9, h: 0.45, m: 3.9, g: 5.2, a: 1.2, l: 2.4, r: 1.15, k: K_OV, big: 2, quake: 2.6 }] },
  scythe: { n: 'TIRPAN', r: 3.7, st: [{ T: 0.5, h: 0.22, m: 1.4, g: 1.3, a: 1.9, l: 1.5, k: K_RL }, { T: 0.48, h: 0.21, m: 1.4, g: 1.3, a: 1.9, l: 1.5, k: K_LR }, { T: 0.72, h: 0.3, m: 1.35, g: 1.4, a: 3.2, l: 2.0, k: K_SP, n: 2, big: 1 }] },
  spear: { n: 'MIZRAK', r: 4.4, st: [{ T: 0.34, h: 0.14, m: 0.95, g: 0.9, a: 0.4, l: 1.4, k: K_TH }, { T: 0.3, h: 0.12, m: 0.95, g: 0.9, a: 0.4, l: 1.2, k: K_TH }, { T: 0.5, h: 0.2, m: 1.3, g: 1.4, a: 3.2, l: 0.8, k: K_SP }, { T: 0.58, h: 0.26, m: 2.3, g: 2.2, a: 0.5, l: 3.8, r: 1.2, k: K_TH, big: 1 }] },
  whip: { n: 'KAMÇI', r: 5.4, st: [{ T: 0.42, h: 0.2, m: 1.0, g: 0.9, a: 0.8, l: 0.4, k: K_CS }, { T: 0.4, h: 0.19, m: 1.0, g: 0.9, a: 1.5, l: 0.4, k: K_LR }, { T: 0.66, h: 0.28, m: 2.1, g: 1.9, a: 3.2, l: 0.8, k: K_SP, big: 1 }] },
  bow: { n: 'YAY', r: 17, far: 'arrow', st: [{ T: 0.46, h: 0.27, m: 0.85, g: 0.6, k: K_BW }, { T: 0.42, h: 0.24, m: 0.85, g: 0.6, k: K_BW }, { T: 0.74, h: 0.44, m: 0.75, g: 1.0, k: K_BW, fan: 3, big: 1 }] },
  xbow: { n: 'ARBALET', r: 18, far: 'bolt', st: [{ T: 0.62, h: 0.3, m: 1.5, g: 1.2, k: K_GN }, { T: 0.6, h: 0.3, m: 1.5, g: 1.2, k: K_GN }, { T: 0.95, h: 0.46, m: 3.1, g: 3.0, k: K_GN, big: 1 }] },
  sling: { n: 'SAPAN', r: 15, far: 'stone', st: [{ T: 0.44, h: 0.22, m: 0.9, g: 1.1, k: K_CS }, { T: 0.42, h: 0.21, m: 0.9, g: 1.1, k: K_CS }, { T: 0.75, h: 0.38, m: 2.0, g: 2.6, k: K_CS, big: 1 }] },
  boom: { n: 'BUMERANG', r: 13, far: 'boom', st: [{ T: 0.42, h: 0.19, m: 0.6, g: 0.6, k: K_RL }, { T: 0.42, h: 0.19, m: 0.6, g: 0.6, k: K_LR }, { T: 0.66, h: 0.28, m: 0.75, g: 0.8, k: K_SP, fan: 2, big: 1 }] },
  staff: { n: 'ASA', r: 15, far: 'orb', st: [{ T: 0.46, h: 0.22, m: 0.95, g: 0.8, k: K_CS }, { T: 0.44, h: 0.21, m: 0.95, g: 0.8, k: K_CS }, { T: 0.85, h: 0.42, m: 2.3, g: 2.0, k: K_OV, big: 1, nova: 1 }] }
};
function fgPoseAt(K, u, base) {   // the keys at u (0..1), eased out so the blow is quick at its start
  let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
  const [t0, A] = K[i], [t1, B_] = K[i + 1], q = clamp((u - t0) / (t1 - t0), 0, 1), k = i === 0 ? q * q * (3 - 2 * q) * 0.35 + q * q * q * 0.65 : smooth(q), o = {};
  for (const n in base) { const a = A[n] === undefined ? base[n] : A[n], b = B_[n] === undefined ? (A[n] === undefined ? base[n] : A[n]) : B_[n]; o[n] = a + (b - a) * k; }
  return o;
}
// the weapon's root and tip in the forearm's frame, found once from its geometry
function fgTip() {
  if (FG.tip && FG.tip.R === RIG) return FG.tip;
  const h = new THREE.Vector3(0, -0.21, -0.01); let best = -1, b = new THREE.Vector3(0, -0.5, -0.5); const v = new THREE.Vector3();
  const G_ = RIG.eqW; if (G_) { G_.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(RIG.elR.matrixWorld).invert(); RIG.elR.updateWorldMatrix(true, false); inv.copy(RIG.elR.matrixWorld).invert(); G_.traverse((c) => { if (!c.isMesh) return; const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(c.matrixWorld).applyMatrix4(inv); const d = v.distanceToSquared(h); if (d > best) { best = d; b.copy(v); } } }); }
  const a = h.clone().lerp(b, 0.25); if (best < 0.25) b.sub(h).setLength(0.75).add(h); return (FG.tip = { R: RIG, a, b });
}
function fgHeroIdle(dt) { FH.st = 'move'; FH.mv = lerp(FH.mv, 0, damp(10, dt)); FH.t += dt; const a = Math.atan2(-(FB.x - FH.x), -(FB.z - FH.z)); FH.yaw += angD(a, FH.yaw) * damp(8, dt); trailTick(dt, false); }
// who the next blow goes for: the nearest small foe within reach, else the boss
function fgTarget(rng) {
  let b = null, d = 1e9; for (const m of FG.mins) { if (m.dead) continue; const q = D2(FH.x, FH.z, m.x, m.z); if (q < Math.min(rng || 4, 5.5) && q < d) { d = q; b = m; } }
  if (b) return b; for (const c of FB.cl) if (c.on && c.dec) { const q = D2(FH.x, FH.z, c.x, c.z) - 1; if (q < d) { d = q; b = c; } }
  if (FB.vis && FB.hit) { const q = D2(FH.x, FH.z, FB.x, FB.z) - FB.r; if (q < d) b = FB; }
  return b;
}
function fgHero(dt) {
  const h = FH, I = FG.inp, S = h.S;
  h.t += dt; h.inv = Math.max(0, h.inv - dt); h.hurtT = Math.max(0, h.hurtT - dt); h.cmbT -= dt; h.rootT = Math.max(0, (h.rootT || 0) - dt); h.slowT = Math.max(0, h.slowT - dt); h.ctr = Math.max(0, h.ctr - dt); h.comboT -= dt; if (h.comboT <= 0) h.combo = 0;
  if (h.rollN < 2) { h.rollCd -= dt * (1 + S.cdr); if (h.rollCd <= 0) { h.rollN++; h.rollCd = 1.5; } }
  for (let i = 0; i < 3; i++) h.cd[i] = Math.max(0, h.cd[i] - dt * (1 + S.cdr));
  for (const b in h.buffs) if ((h.buffs[b] -= dt) <= 0) delete h.buffs[b];
  if (S.reg > 0) h.hp = Math.min(h.max, h.hp + S.reg * dt); h.lag = lerp(h.lag, h.hp, damp(3, dt));
  I.bufT -= dt; const buf = I.bufT > 0 ? I.buf : '';
  // the stick, in the camera's frame
  const ca = FG.cam.a, fx = -Math.sin(ca), fz = -Math.cos(ca), mx = -fz * I.mx + fx * -I.my, mz = fx * I.mx + fz * -I.my, mg = Math.min(1, Math.hypot(mx, mz));
  h.mvx = mg > 0.05 ? mx / Math.max(mg, 1e-3) : 0; h.mvz = mg > 0.05 ? mz / Math.max(mg, 1e-3) : 0; h.mg = mg;
  let want = '';
  if (buf === 'roll' && h.rollN > 0 && h.st !== 'roll' && h.rootT <= 0 && (h.st !== 'hurt' || h.t > 0.2) && h.st !== 'sk') want = 'roll';
  else if (buf.startsWith('sk') && h.st !== 'roll' && h.st !== 'sk' && h.st !== 'hurt') want = buf;
  else if (buf === 'ult' && h.rage >= 100 && h.st !== 'sk') want = 'ult';
  if (want === 'roll') { I.buf = ''; fgRoll(); }
  else if (want === 'ult') { I.buf = ''; fgUlt(); }
  else if (want) { I.buf = ''; fgSkill(+want.slice(2)); }
  let ax = 0, az = 0, v = 0;
  if (h.st === 'roll') {
    const u = h.t / 0.44; v = 12.5 * (1 - 0.72 * u * u); ax = h.rx * v; az = h.rz * v; if (Math.random() < 0.5) fp(1, h.x, 0.2, h.z, 0, 0.6, 0, 0.5, 0.3, 0.8, 0xb8a890, 0xb8a890, { a: 0.35 });
    if (h.t >= 0.44) { h.st = 'move'; h.t = 0; }
  } else if (h.st === 'atk') fgSwing(dt);
  else if (h.st === 'sk') { const r = h.sk.next(dt); if (r.done) { h.st = 'move'; h.t = 0; h.sk = null; h.pose = null; } }
  else if (h.st === 'hurt') { if (h.t > (h.hurtL || 0.35)) { h.st = 'move'; h.t = 0; } }
  else if (I.atk || buf === 'atk' || (ARN.auto || I.auto) && fgAutoSwing()) { I.buf = buf === 'atk' ? '' : I.buf; fgSwingStart(); }
  if (h.st === 'move') {
    v = 7.4 * S.spd * mg * (h.slowT > 0 ? 0.55 : 1) * (h.buffs.kurt ? 1.2 : 1) * (h.rootT > 0 ? 0 : 1); ax = h.mvx * v; az = h.mvz * v;
    if (mg > 0.1) h.yaw += angD(Math.atan2(-h.mvx, -h.mvz), h.yaw) * damp(14, dt); else if (FB.vis) h.yaw += angD(Math.atan2(-(FB.x - h.x), -(FB.z - h.z)), h.yaw) * damp(5, dt);
  }
  if (FG.iceT > 0 && (FG.iceT -= dt) <= 0) FG.ice = 0;
  const ac = FG.ice > 0 && h.st === 'move' ? damp(2.2, dt) : h.st === 'roll' ? 1 : damp(16, dt);
  if (h.st === 'atk' || h.st === 'sk' || h.st === 'hurt') { h.vx = lerp(h.vx, 0, damp(9, dt)); h.vz = lerp(h.vz, 0, damp(9, dt)); } else { h.vx = lerp(h.vx, ax, ac); h.vz = lerp(h.vz, az, ac); }
  h.mv = lerp(h.mv, h.st === 'move' ? Math.min(1, Math.hypot(h.vx, h.vz) / 7) : 0, damp(12, dt));
  const F = FG.force, fk = h.st === 'roll' ? 0.3 : 1; h.x += (h.vx + F.x * fk) * dt; h.z += (h.vz + F.z * fk) * dt; F.x = F.z = 0;
  const rr = Math.hypot(h.x, h.z); if (rr > FG_R) { h.x *= FG_R / rr; h.z *= FG_R / rr; }
  for (const s of FG.sol) { const d = D2(h.x, h.z, s.x, s.z), m = s.r + 0.4; if (d < m && d > 1e-3 && !s.soft) { h.x = s.x + (h.x - s.x) / d * m; h.z = s.z + (h.z - s.z) / d * m; } }
  if (FB.vis && FB.solid !== false && h.st !== 'roll') { const d = D2(h.x, h.z, FB.x, FB.z), m = FB.r * 0.8 + 0.4; if (d < m && d > 1e-3 && FB.oy < 2) { h.x = FB.x + (h.x - FB.x) / d * m; h.z = FB.z + (h.z - FB.z) / d * m; } }
  // rage fills slowly on its own once the fight is long
  trailTick(dt, h.st === 'atk' && h.trail || h.st === 'sk' && h.trail);
}
function fgRoll() {
  const h = FH; h.rollN--; if (h.rollN === 1) h.rollCd = 1.5; h.st = 'roll'; h.t = 0; h.inv = Math.max(h.inv, 0.34 * (pw(pgId('albasti')) ? 1.4 : 1)); h.rolled = false; h.step = -1; h.trail = false;
  if (h.mg > 0.1) { h.rx = h.mvx; h.rz = h.mvz; } else { const d = Math.max(1e-3, D2(h.x, h.z, FB.x, FB.z)); h.rx = (h.x - FB.x) / d; h.rz = (h.z - FB.z) / d; }
  h.yaw = Math.atan2(-h.rx, -h.rz); PL.roll = 0.44; ROLLV.last = 0; sfx('whoosh'); fxDust(h.x, h.z, 0.4, 6, 0xb8a890, 1.2);
}
function fgPerfect() {   // a roll through a blow at the last moment
  const h = FH; h.rolled = true; ARN.perf++; h.ctr = 2.2; h.rage = Math.min(100, h.rage + 14 * (pw(pgId('karakus')) ? 1.3 : 1)); FG.slowT = 0.38; FG.slowK = 0.22; fgNum(h.x, 2.2, h.z, 'KUSURSUZ!', '#8ae8ff', 1.15); fxRing(h.x, 1, h.z, 0.4, 3.2, 0.4, 0x9ae8ff); fxSpark(h.x, 1, h.z, 14, 0xffffff, 0x7ad8ff, 7, 0.15); sfx('power'); buzz(25);
  if (pw(pgId('elci'))) h.hp = Math.min(h.max, h.hp + h.max * 0.08);
}
// ---- the swing ----
function fgSwingStart() {
  const h = FH, W_ = h.wp, n = W_.st.length; h.step = h.cmbT > 0 && h.step >= 0 ? (h.step + 1) % n : 0; h.st = 'atk'; h.t = 0; h.hitN = 0; h.trail = true;
  const s = W_.st[h.step], t = fgTarget(W_.r), d = t ? D2(h.x, h.z, t.x, t.z) : 9; h.sT = s.T / (h.S.atkS * (h.buffs.kurt ? 1.25 : 1)); h.tgt = t;
  if (t && (d < W_.r + 6 || W_.far)) h.yaw = Math.atan2(-(t.x - h.x), -(t.z - h.z)); else if (h.mg > 0.1) h.yaw = Math.atan2(-h.mvx, -h.mvz);
  h.lx = -Math.sin(h.yaw); h.lz = -Math.cos(h.yaw);
  const gap = t ? d - (t.r || 0.5) - W_.r * 0.55 : 1; h.lun = W_.far ? 0 : clamp(gap, 0, (s.l || 1) * 1.6); if (W_.far && h.mg > 0.2) { h.lx = h.mvx; h.lz = h.mvz; h.lun = 0.9; }
  sfx(s.big ? 'swing2' : 'swing'); if (AU.ac && !h.sw2) sfx('swing');
}
function fgSwing(dt) {
  const h = FH, W_ = h.wp, s = W_.st[h.step], k = h.sT / s.T, u = h.t / h.sT, uh = s.h / s.T;
  if (h.t < s.h * k * 1.1) { const v = h.lun / (s.h * k * 1.1); h.x += h.lx * v * dt; h.z += h.lz * v * dt; }
  const nn = s.n || 1; while (h.hitN < nn && h.t >= (s.h + h.hitN * 0.085) * k) { h.hitN++; fgStrike(s, h.hitN); }
  h.trail = u < uh + 0.3;
  if (h.t >= h.sT || (h.hitN >= nn && u > uh + 0.32 && FG.inp.mg > 0.4 && !FG.inp.atk)) { h.st = 'move'; h.t = 0; h.cmbT = 0.45; h.trail = false; if (FG.inp.atk) fgSwingStart(); }
}
const FG_ELW = { yakma: 'fire', zehir: 'poison', dondurma: 'ice', yildirim: 'bolt' };
function fgStrike(s, i) {
  const h = FH, W_ = h.wp, m = s.m * (1 + 0.0) * (h.ctr > 0 && s.big ? 1.5 : 1), y = 1.1;
  if (W_.far) { const n = s.fan || 1; for (let q = 0; q < n; q++) fgShoot(W_.far, h.yaw + (q - (n - 1) / 2) * 0.13, m, s); if (s.nova) fxRing(h.x, 1, h.z, 0.5, 3, 0.35, 0xffd890); return; }
  const R_ = W_.r * (s.r || 1) * (1 + (h.S.rng || 0)), E = EL[h.elW] || null; let any = false;
  const el = h.elW || 'gold', lr = s.k === K_LR ? -1 : 1, rs = R_ * 1.02;
  if (s.k === K_OV) { fxSlash(h.x, 1.15, h.z, h.yaw + PI, rs, 1.5, el, 0.3, 0, -1, PI / 2); fxSlash(h.x, 1.15, h.z, h.yaw + PI, rs * 0.86, 1.3, el, 0.24, 0, -1, PI / 2 + 0.16); const x = h.x + h.lx * R_ * 0.75, z = h.z + h.lz * R_ * 0.75; fxDust(x, z, 0.9, 6, 0xb8a890, 1.6); fxSpark(x, 0.2, z, 8, E ? E.a : 0xfff0c0, E ? E.b : 0xffb040, 6); }
  else if (s.k === K_SP) { fxSlash(h.x, 1.0, h.z, h.yaw + PI, rs, PI, el, 0.34, 0.05, 1); fxSlash(h.x, 1.25, h.z, h.yaw, rs * 0.84, PI, el, 0.28, -0.05, 1); }
  else if (s.k === K_TH) { const b = fxGet('beam', E ? E.b : 0xffb83a, 0xffffff), yw = h.yaw + PI, x = h.x, z = h.z; b.rotation.order = 'YXZ'; b.renderOrder = 6; FG.vis.push({ o: b, t: 0, T: 0.17, f: (u) => { const k = eOut(Math.min(1, u * 2.4)), w = 0.42 * (1 - u); b.position.set(x + Math.sin(yw) * 0.5, 1.12, z + Math.cos(yw) * 0.5); b.rotation.set(0, yw, 0); b.scale.set(w, w * 0.8, R_ * k); b.u.uS.value.set(3, 12, 0, 0); b.u.uA.value = 1.5 * (1 - u * u); } }); fxSlash(h.x, 1.1, h.z, h.yaw + PI, rs, 0.42, el, 0.2, 0, 1, 0.9 * (h.step % 2 ? -1 : 1)); fxRing(x + Math.sin(yw) * R_ * 0.8, 1.1, z + Math.cos(yw) * R_ * 0.8, 0.2, 1.1, 0.2, E ? E.a : 0xffe8b0); }
  else fxSlash(h.x, 1.1, h.z, h.yaw + PI, rs, Math.min(s.a, 3) * 1.12, el, s.big ? 0.32 : 0.25, 0.1, lr, lr * (0.3 + 0.12 * (h.step % 3)));
  if (s.n > 1) { const n = s.n; for (let q = 1; q < n; q++) { const st = s; after(0.075 * q, () => { if (FH.dead) return; fxSlash(FH.x, 1.1, FH.z, FH.yaw + PI, rs * 0.95, Math.min(st.a, 3), el, 0.24, 0.1, -lr, -lr * (0.45 + 0.2 * q)); }).mine = true; } }
  const inArc = (o) => { const dx = o.x - h.x, dz = o.z - h.z, d = Math.hypot(dx, dz) - (o.r || 0.5); if (d > R_) return false; return d < 0.4 || Math.abs(angD(Math.atan2(-dx, -dz), h.yaw)) < s.a + Math.atan2(o.r || 0.5, Math.max(0.6, d + (o.r || 0.5))); };
  if (FB.vis && FB.hit && (FB.oy < 2.6 || FB.D.low) && inArc(FB)) { any = true; fgHurtBoss(m, s.g, { big: s.big }); }
  for (const q of FG.mins) if (!q.dead && inArc(q)) { any = true; fgHurtMin(q, m, s.big); }
  for (const c of FB.cl) if (c.on && c.dec && inArc(c)) { any = true; c.hitBy(); }
  for (const o of FG.sol) if (o.hp > 0 && inArc(o)) { any = true; o.hp -= m; fxChips(o.x, 1, o.z, 6, o.col || 0xb0a090, 5); sfx('crack'); if (o.hp <= 0) fgSolBreak(o); }
  if (s.quake) { const x = h.x + h.lx * 2, z = h.z + h.lz * 2; fxBoom(x, z, s.quake, h.elW || 'stone', 0.7); fgShake(5); }
  if (any) { fgHitStop(s.big ? 0.085 : 0.035); fgShake(s.big ? 3.5 : 1.4); if (s.big) buzz(22); }
}
// the hero's own missiles
function fgShoot(ty, yaw, m, s) {
  const h = FH, o = fgShotObj(ty), dx = -Math.sin(yaw), dz = -Math.cos(yaw), t = h.tgt, v = ty === 'bolt' ? 36 : ty === 'arrow' ? 30 : ty === 'boom' ? 17 : 21;
  const y = 1.25, ty2 = t ? (t === FB ? Math.min(FB.D.h * 0.55, 3) + Math.max(0, FB.oy) : 0.7) : y, d = t ? Math.max(1, D2(h.x, h.z, t.x, t.z)) : 12;
  o.rotation.set(0, yaw + PI, 0); fgHaz({ mine: true, o, x: h.x + dx * 0.6, y, z: h.z + dz * 0.6, t: 0, hitB: false, tick(q, dt) {
    q.t += dt; let vx = dx * v, vz = dz * v;
    if (ty === 'boom') { const T_ = s.big ? 0.75 : 0.6; if (q.t > T_) { const a = Math.atan2(h.x - q.x, h.z - q.z); vx = Math.sin(a) * v; vz = Math.cos(a) * v; if (!q.back) { q.back = true; q.hitB = false; } if (D2(q.x, q.z, h.x, h.z) < 0.8) return false; } else { const k = q.t / T_, a = yaw + PI + (s.big ? 0.9 : 0.5) * Math.cos(k * PI) * (h.step % 2 ? -1 : 1); vx = Math.sin(a) * v; vz = Math.cos(a) * v; } o.rotation.y += dt * 24; }
    q.x += vx * dt; q.z += vz * dt; q.y += (ty2 - y) / (d / v) * dt * (ty === 'boom' ? 0.3 : 1); q.y = Math.max(0.3, q.y); o.position.set(q.x, q.y, q.z);
    const E = EL[h.elW || 'gold']; if (Math.random() < 0.8) fp(0, q.x, q.y, q.z, 0, 0, 0, 0.22, ty === 'orb' || s.big ? 0.3 : 0.14, 0.02, E.a, E.b);
    const hit = (T_, r) => D2(q.x, q.z, T_.x, T_.z) < r;
    if (!q.hitB && FB.vis && FB.hit && hit(FB, FB.r + 0.35) && Math.abs(q.y - Math.max(0, FB.oy)) < FB.D.h + 0.5) { q.hitB = true; fgHurtBoss(m, s.g, { big: s.big, x: q.x, y: q.y, z: q.z }); if (s.big) { fgHitStop(0.06); fgShake(3); if (ty === 'orb') fxBoom(q.x, q.z, 1.4, h.elW || 'gold', 0.6); } if (ty !== 'boom') return false; }
    for (const u of FG.mins) if (!u.dead && hit(u, u.r + 0.4)) { if (q.lm !== u) { q.lm = u; fgHurtMin(u, m, s.big); if (ty !== 'boom') return false; } }
    for (const c of FB.cl) if (c.on && c.dec && hit(c, 1.3)) { c.hitBy(); if (ty !== 'boom') return false; }
    for (const b of FG.sol) if (b.hp > 0 && hit(b, b.r)) { b.hp -= m; fxChips(q.x, q.y, q.z, 6, b.col || 0xb0a090, 4); if (b.hp <= 0) fgSolBreak(b); if (ty !== 'boom') return false; }
    return q.t < 1.6 && Math.hypot(q.x, q.z) < 18;
  } });
}
const FG_SHOT = {};
function fgShotObj(ty) {
  const L = FG_SHOT[ty] || (FG_SHOT[ty] = []); let o = L.find((x) => !x.visible); if (o) { o.visible = true; return o; }
  const m = new MB(), Q = RAR[EQS.wr || 0];
  if (ty === 'arrow' || ty === 'bolt') { const l = ty === 'bolt' ? 0.7 : 1.05; m.box(0x8a6a44, 0, 0, 0, 0.035, 0.035, l).box(Q.steel, 0, 0, l / 2, 0.09, 0.03, 0.16).box(0xe8dcc8, 0, 0.05, -l / 2, 0.012, 0.12, 0.2).box(0xe8dcc8, 0, -0.03, -l / 2, 0.12, 0.012, 0.2); }
  else if (ty === 'stone') m.sph(0x8a8076, 0, 0, 0, 0.16, 0.14, 0.16, true); else if (ty === 'orb') m.gsph(0xffe8b0, 0, 0, 0, 0.2);
  else m.box(Q.steel, 0.2, 0, 0, 0.5, 0.04, 0.12, 0, 0.6, 0).box(Q.steel, -0.2, 0, 0, 0.5, 0.04, 0.12, 0, -0.6, 0).box(Q.trim, 0, 0, 0.1, 0.14, 0.06, 0.14);
  o = makeModel(m.done(), true, MAT.vcRig); L.push(o); FG.g.add(o); return o;
}
function fgHurtBoss(m, g, o) {
  const B = FB, h = FH, S = h.S; o = o || {}; if (B.hp <= 0 || !B.vis) return;
  let d = S.atk * m * rnd(0.92, 1.08), c = Math.random() < S.crit + (B.brk > 0 ? 0.15 : 0); if (c) d *= S.critD; if (B.brk > 0) d *= 1.5; if (h.buffs.kurt) d *= 1.2; if (o.sk) d *= 1 + (S.sk || 0); if (B.D.arm) d *= B.D.arm(o); if (B.guard > 0) d *= 0.25; if (ARN.wk && ARN.wk.fam) d *= 1.25;
  if (h.ctr > 0 && o.big) { d *= 1.6; h.ctr = 0; fgNum(B.x, Math.min(B.D.h, 4.6), B.z, 'KARŞI VURUŞ!', '#8ae8ff', 1.1); }
  d *= 1 + Math.min(0.4, h.combo * 0.01) + (S.cmb && h.combo >= 10 ? S.cmb : 0); d = Math.max(1, Math.round(d)); B.hp = Math.max(0, B.hp - d); h.dealt += d; ARN.hits++; ARN.hp = 100 * B.hp / B.max;
  if (S.ls > 0) h.hp = Math.min(h.max, h.hp + d * S.ls);
  h.combo++; h.comboT = 2.6; ARN.comboMax = Math.max(ARN.comboMax, h.combo); if (!o.ult) h.rage = Math.min(100, h.rage + (o.big ? 3.2 : 1.5) * (1 + (S.rage || 0)) * (pw(pgId('karakus')) ? 1.3 : 1));
  if (B.brk <= 0 && !B.noStg) { B.stg += (g || 0) * S.stg * 1.05; if (B.stg >= B.stgM) fgBreak(); }
  B.hitT = 0.12; const dx = h.x - B.x, dz = h.z - B.z, q = Math.max(0.1, Math.hypot(dx, dz)), x = o.x !== undefined ? o.x : B.x + dx / q * B.r * 0.8, z = o.z !== undefined ? o.z : B.z + dz / q * B.r * 0.8, y = o.y !== undefined ? o.y : Math.min(1.5, B.D.h * 0.5) + Math.max(0, B.oy);
  const E = EL[h.elW || 'gold']; fxSpark(x, y, z, o.big ? 18 : 8, E.a, E.b, o.big ? 11 : 7, o.big ? 0.22 : 0.15); fxChips(x, y, z, o.big ? 6 : 2, EL[B.D.el].b, 5); fp(0, x, y, z, 0, 0, 0, 0.1, o.big ? 1.3 : 0.75, 0.2, E.a, E.b, { a: 0.55 }); for (let q = 0; q < (o.big ? 2 : 1); q++) fp(0, x, y, z, 0, 0, 0, 0.14, o.big ? 2.6 : 1.7, 0.4, 0xfffbe8, E.b, { a: 0.85, sx: 0.05, rv: 0 });
  fgNum(x, y + 0.9, z, fmtInt(d) + (c ? '!' : ''), c ? '#ffb020' : o.big ? '#fff0c0' : '#ffffff', (c ? 1.35 : o.big ? 1.15 : 0.85)); sfx(o.big ? 'thud' : 'slice'); if (c || o.big) sfx('crack');
  fgProc(d, x, y, z);
}
function fgProc(d, x, y, z) { if (typeof gsProc === 'function') gsProc(d, x, y, z); }
function fgChip(d, c) { const B = FB; if (B.hp <= 0) return; d = Math.max(1, Math.round(d)); B.hp = Math.max(0, B.hp - d); ARN.hp = 100 * B.hp / B.max; fgNum(B.x, Math.min(B.D.h, 3.4) + Math.max(0, B.oy), B.z, fmtInt(d), c, 0.7); }
function fgHurtMin(q, m, big) {
  const d = Math.max(1, Math.round(FH.S.atk * m * rnd(0.9, 1.1))); q.hp -= d; q.hitT = 0.15; fgNum(q.x, q.h + 0.4, q.z, fmtInt(d), '#ffffff', 0.8); fxSpark(q.x, q.h * 0.6, q.z, 8, 0xffffff, EL[q.el].b, 7); sfx('slice'); FH.combo++; FH.comboT = 2.6;
  const a = Math.atan2(q.x - FH.x, q.z - FH.z); q.kx = Math.sin(a) * (big ? 9 : 5); q.kz = Math.cos(a) * (big ? 9 : 5);
  if (q.hp <= 0) { q.dead = true; q.o.visible = false; fxBoom(q.x, q.z, 0.8, q.el, 0.5); sfx('crack'); FH.rage = Math.min(100, FH.rage + 5); if (q.die) q.die(q); }
}
// a blow on the hero. o: { x, z from where, kb push, root, slow, dot, raw } → true when it lands
function fgHit(m, o) {
  const h = FH; o = o || {}; if (FG.ph !== 'fight' || h.dead || h.hp <= 0) return false;
  if (h.inv > 0) { if (h.st === 'roll' && !h.rolled && h.t < 0.3 && !o.dot) fgPerfect(); return false; }
  let d = FB.atk * m * rnd(0.94, 1.06); const S = h.S, K = 90 + 26 * FB.L; d *= K / (K + S.def); d *= 1 - Math.min(0.5, S.dr || 0); if (h.buffs.kalkan) d *= 0.35; if (pw(pgId('evren'))) d *= 0.85;
  d = Math.max(1, Math.round(d)); if (ARN.auto) d = 0; if (typeof GFT === 'object' && GFT.block > 0 && !o.dot && d > 0) { GFT.block--; h.inv = 0.6; fgNum(h.x, 2.1, h.z, 'SAVDI!', '#ffe08a', 1.1); fxRing(h.x, 1, h.z, 0.8, 2.2, 0.35, 0xffe08a); sfx('shield'); return false; }
  if (h.shield > 0) { const q = Math.min(h.shield, d); h.shield -= q; d -= q; if (!(d > 0)) { fgNum(h.x, 2, h.z, 'KALKAN', '#ffe08a', 0.9); h.inv = 0.4; fxRing(h.x, 1, h.z, 0.8, 1.8, 0.3, 0xffe08a); return true; } }
  h.hp = Math.max(0, h.hp - d); ARN.taken++; if (!o.dot) { h.combo = 0; h.rage = Math.min(100, h.rage + 4); }
  if (d > 0) fgNum(h.x, 2.1, h.z, '-' + fmtInt(d), '#ff5a4a', o.dot ? 0.75 : 1.1);
  if (o.dot) return true;
  h.inv = 0.7; const big = m >= 1.3; h.st = 'hurt'; h.t = 0; h.hurtL = big ? 0.5 : 0.3; h.hurtT = 0.35; h.sk = null; h.pose = null; h.trail = false; h.step = -1; const ox = o.x === undefined ? FB.x : o.x, oz = o.z === undefined ? FB.z : o.z, a = Math.atan2(h.x - ox, h.z - oz), kb = o.kb === undefined ? (big ? 11 : 6) : o.kb; h.vx = Math.sin(a) * kb; h.vz = Math.cos(a) * kb; h.yaw = Math.atan2(h.vx, h.vz);
  if (o.root) h.rootT = o.root; if (o.slow) h.slowT = o.slow;
  fxSpark(h.x, 1.1, h.z, 14, 0xffffff, 0xff4a3a, 7, 0.16); fgShake(big ? 9 : 5); fgHitStop(big ? 0.09 : 0.05); flash = Math.max(flash, 0.05); FG.flashT = 0.35; buzz(big ? [50, 20, 60] : 40); sfx('hit'); sfx('thud');
  return true;
}
// ---- the hero's poses ----
function fgHeroPose(a, sf) {
  const h = FH, r = runPose__v30(PL.anim, 0.35), b = Math.sin(time * 2.6), g = FST0, m = h.mv; let q = null;
  if (h.st === 'atk') { const s = h.wp.st[h.step]; q = fgPoseAt(s.k, clamp(h.t / h.sT * (0.5 / (s.h / s.T)) , 0, 1) > 0.5 ? 0.5 + 0.5 * clamp((h.t / h.sT - s.h / s.T) / (1 - s.h / s.T), 0, 1) : h.t / h.sT * (0.5 / (s.h / s.T)), g); }
  else if (h.pose) q = h.pose;
  const o = Object.assign({}, r), T = (n, v, k) => { o[n] = lerp(o[n] || 0, v, k); };
  // standing guard under the run
  const i = 1 - m; T('hL', g.hL + 0.03 * b, i); T('kL', g.kL - 0.05 * b, i); T('hR', g.hR, i); T('kR', g.kR - 0.05 * b, i); T('sR', g.sR + 0.05 * b, i); T('sRz', g.sRz, i); T('eR', g.eR, i); T('sL', g.sL + 0.05 * b, i); T('sLz', g.sLz, i); T('eL', g.eL, i); T('torsoY', g.tY, i); T('torsoX', g.tX, i); T('torsoZ', 0, i); T('hipsY', SL_HB - 0.09 + 0.012 * b, i); T('hipRY', 0.2, i); T('hipRZ', 0, i); T('neckY', -0.3, i); T('neckX', 0.02, i); T('wind', -0.04, i); T('flare', 0.12, i); T('flut', 0.02, i);
  if (h.st === 'hurt') { const k = Math.sin(clamp(h.t / 0.3, 0, 1) * PI * 0.6 + 0.4); T('torsoX', 0.55, k); T('neckX', -0.4, k); T('sR', 1.6, k); T('sL', 1.7, k); T('sRz', -1, k); T('sLz', 1, k); T('hL', 0.6, k); T('hR', 0.2, k); }
  if (h.sp !== undefined) h.sp = 0;
  if (q) { const k = h.st === 'atk' ? clamp((h.sT - h.t) / 0.1, 0, 1) * clamp(h.t / 0.04, 0, 1) : 1; T('sR', q.sR, k); T('sRz', q.sRz, k); T('eR', q.eR, k); T('sL', q.sL, k); T('sLz', q.sLz, k); T('eL', q.eL, k); T('torsoY', q.tY, k); T('torsoX', q.tX, k); T('torsoZ', 0, k); T('hL', q.hL, k); T('hR', q.hR, k); T('kL', q.kL, k); T('kR', q.kR, k); T('hipsY', SL_HB + q.hY, k); T('neckY', -q.tY * 0.7, k); T('neckX', -q.tX * 0.6, k); T('hipRY', q.tY * 0.3, k); h.sp = (q.sp || 0) * PI * 2; h.jy = q.y * k; }
  else h.jy = 0;
  h.y = lerp(h.y, h.jy || 0, 0.5);
  h.tw = lerp(h.tw || 0, q ? (q.tY || 0) * 0.4 : 0, 0.5); o.lanT = 0.1 * b; return o;
}
function fgRestRig() { FG.rigOff = true; }

// ---------- solid things on the ground: cover, walls ----------
function fgSolid(key, x, z, r, T, o) { o = Object.assign({ x, z, r, t: 0, T, hp: 0, s: 1, h: 2.5, yaw: rnd(0, 6.3) }, o || {}); if (key) { o.o = fgProp(key); o.o.scale.setScalar(o.s); o.o.rotation.y = o.yaw; } FG.sol.push(o); return o; }
function fgSolids(dt) { for (let i = FG.sol.length - 1; i >= 0; i--) { const s = FG.sol[i]; s.t += dt; if (s.t >= s.T || s.dead) { if (s.o) { fgGhost(s.o, false); s.o.visible = false; } FG.sol.splice(i, 1); continue; } if (s.o && !s.still) { const a = Math.min(1, s.t / 0.18), b = clamp((s.T - s.t) / 0.5, 0, 1); s.o.position.set(s.x, (s.oy || 0) - s.h * (1 - eOut(a) * b), s.z); } } }
function fgSolBreak(o) { if (o.dead) return; o.dead = true; fxBoom(o.x, o.z, o.r * 1.1, o.el || 'stone', 0.6); fxChips(o.x, 1, o.z, 16, o.col || 0xb0a090, 8); sfx('boulder'); if (o.brk) o.brk(o); }
function fgCover(x0, z0, x1, z1) { const dx = x1 - x0, dz = z1 - z0, L = Math.max(1e-3, dx * dx + dz * dz); for (const s of FG.sol) { if (s.soft || s.t < 0.15) continue; const u = ((s.x - x0) * dx + (s.z - z0) * dz) / L; if (u > 0.02 && u < 0.98 && D2(s.x, s.z, x0 + dx * u, z0 + dz * u) < s.r * 0.95) return s; } return null; }
// ---------- moving dangers ----------
function fgHaz(h) { FG.haz.push(h); return h; }
function fgHazTick(dt) { for (let i = FG.haz.length - 1; i >= 0; i--) { const h = FG.haz[i]; if (!h) continue; /* the blow before it may have ended the fight and cleared the list */ if (h.dead || h.tick(h, dt) === false) { if (h.o) h.o.visible = false; if (h.end) h.end(h); const j = FG.haz.indexOf(h); if (j >= 0) FG.haz.splice(j, 1); } } }
function fgMins(dt) {
  for (let i = FG.mins.length - 1; i >= 0; i--) { const m = FG.mins[i]; if (!m) continue; if (m.dead) { m.o.visible = false; FG.mins.splice(i, 1); continue; } m.t += dt; m.hitT = Math.max(0, m.hitT - dt); m.kx = lerp(m.kx, 0, damp(7, dt)); m.kz = lerp(m.kz, 0, damp(7, dt)); m.x += m.kx * dt; m.z += m.kz * dt; m.ai(m, dt); m.o.position.set(m.x, m.y || 0, m.z); const s = m.s * (m.hitT > 0 ? 1.15 : 1) * Math.min(1, m.t / 0.25); m.o.scale.setScalar(s); }
}
function fgMin(key, x, z, o) { const m = Object.assign({ o: fgProp(key), x, z, t: 0, hp: FH.S.atk * 2.2, r: 0.5, h: 1, s: 1, el: 'soul', hitT: 0, kx: 0, kz: 0, y: 0 }, o); m.max = m.hp; FG.mins.push(m); return m; }

// ---------- the camera ----------
function fgCamera(dt) {
  const c = FG.cam, h = FH, B = FB, k = FG.ph === 'in' ? smooth(clamp((FG.cin - 1.9) / 1.0, 0, 1)) : 1;
  let dx = h.x - B.x, dz = h.z - B.z; const d = Math.hypot(dx, dz);
  if (B.vis || FG.ph !== 'fight') { const w = Math.atan2(dx, dz), rt = clamp((d - 1.6) / 4, 0.12, 1) * 4.2; c.a += angD(w, c.a) * damp(rt, dt); }
  const D_ = FG_CAM.d + (B.D.cam || 0) + clamp((d - 9) * 0.12, 0, 1.0), hh = FG_CAM.h + (B.D.cam || 0) * 0.45;
  c.d = lerp(c.d, D_, damp(3, dt)); c.sx = lerp(c.sx, h.x, damp(11, dt)); c.sz = lerp(c.sz, h.z, damp(11, dt));
  const s = Math.sin(c.a), q = Math.cos(c.a), lk = clamp(3.4 + d * 0.16, 3.4, 6.2);
  let px = c.sx + s * c.d, pz = c.sz + q * c.d, py = hh, tx = c.sx - s * lk, tz = c.sz - q * lk, ty = 1.0 + (B.D.look || 0);
  { const r = Math.hypot(px, pz), lim = 13.9; if (r > lim) { px *= lim / r; pz *= lim / r; const o = r - lim; py += o * 0.95; tx += s * o * 0.8; tz += q * o * 0.8; } }   // never out among the ring's stones: higher instead
  let fw = FG_CAM.fov;
  if (B.vis || FG.ph !== 'fight') {   // both stay in the picture: his head under the bars, the hero over the thumbs. Tilt first, a wider lens if that is not enough
    const R = 57.2958, Db = Math.hypot(px - B.x, pz - B.z), Dh = Math.hypot(px - h.x, pz - h.z), hd = Math.hypot(tx - px, tz - pz), aT = Math.atan2(B.D.h * 0.96 + clamp(B.oy, 0, 2) - py, Db) * R, aH = Math.atan2(0.4 - py, Dh) * R, A0 = Math.atan2(ty - py, hd) * R;
    fw = clamp((aT - aH) / 0.69, FG_CAM.fov, 76); const f = fw / 2; let A = Math.max(A0, aT - f * 0.74); A = Math.min(A, aH + f * 0.64); c.pt = c.pt === undefined || FG.ph === 'in' ? A : lerp(c.pt, A, damp(7, dt)); ty = py + Math.tan(c.pt / R) * hd;
  } else c.pt = undefined;
  if (k < 1) {   // the entrance: low and close to the boss, then back behind the hero
    const u = FG.cin, a = 0.5 - 0.22 * u, R_ = 8.6 + (B.D.cam || 0) * 1.6 - 0.5 * u; const ex = B.x + Math.sin(a) * R_, ez = B.z + Math.cos(a) * R_, ey = 1.5 + 0.3 * u; px = lerp(ex, px, k); pz = lerp(ez, pz, k); py = lerp(ey, py, k); tx = lerp(B.x, tx, k); tz = lerp(B.z, tz, k); ty = lerp(B.D.h * 0.55, ty, k);
  }
  if (FG.ph === 'down' || FG.ph === 'loot') { const u = smooth(clamp(FG.end / 1.2, 0, 1)); tx = lerp(tx, B.x, u * 0.5); tz = lerp(tz, B.z, u * 0.5); ty = lerp(ty, 1.8, u); }
  camera.position.set(px + shakeX * 0.035, py + shakeY * 0.035, pz); camera.up.set(0, 1, 0); _look.set(tx, ty, tz); camera.lookAt(_look);
  const fv = fw + (h.st === 'roll' ? 4 : 0) - (FG.slow < 0.6 ? 6 : 0); if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = lerp(camera.fov, fv, damp(8, dt)); camera.updateProjectionMatrix(); }
}
// ---------- drawing ----------
const FG_KEEP = new Set();
function fgView(dt) {   // everything but the picture itself: camera, hero, boss, shadows
  if (FG.flashT > 0) FG.flashT -= dt;
  fgCamera(Math.min(0.05, dt));
  // the hero: the run rig under the fight's poses, then set down where the fight has him
  const h = FH, sd = FG.ph === 'fight' || FG.ph === 'down' ? FG.dt || dt : dt, sx = PL.x, sy = PL.y; PL.x = 0; PL.y = 0; PL.air = false; PL.lean = 0; PL.turn = 0; MV.fxT = FX_T;
  if (h.st === 'roll') PL.roll = Math.max(0.001, 0.44 - h.t); else PL.roll = 0;
  PL.anim += sd * (h.mv > 0.08 ? 4 + 9 * h.mv : 1); if (FH.dead) PL.y = sy;
  poseRig(sd); RIG.root.rotation.set(0, h.yaw + (h.sp || 0) + (h.tw || 0), 0); RIG.root.position.set(h.x, h.y + (FH.dead ? sy : 0), h.z); if (!FH.dead) { PL.x = 0; PL.y = 0; } RIG.root.visible = !(h.inv > 0 && h.st !== 'roll' && h.st !== 'sk' && Math.floor(time * 22) % 2 && h.hurtT <= 0 && h.inv > 0.2 && !h.solidI);
  if (FG.ph === 'fight' || FG.ph === 'loot' || FG.ph === 'out') fgBossDraw();
  FG.shH.visible = true; FG.shH.position.set(h.x, FG.fy + 0.02, h.z); FG.shH.scale.setScalar(0.62); FG.shB.visible = FB.vis; if (FB.vis) { FG.shB.position.set(FB.x, FG.fy + 0.015, FB.z); FG.shB.scale.setScalar(FB.r * 1.7 * (1 - clamp(FB.oy / 18, 0, 0.6))); }
}
function fgRender(dt) {
  fxg.clearRect(0, 0, fxc.width, fxc.height); fgView(dt);
  syncParts(); updateLighting(); fgLight();
  fgSee();
  const u = postMat.uniforms; u.flash.value = flash > 0 ? clamp(flash / 0.14, 0, 1) * 0.6 : 0; u.glitch.value = 0; const ex = u.expo.value; u.expo.value = ex * 1.12 * (1 - 0.72 * FG.dark);
  const cv = U.uCurve.value, bx = fgHide(true); try { renderFrame__v37(); } finally { fgHide(false); U.uCurve.value = cv; u.expo.value = ex; }
  ctx.clearRect(0, 0, W, H); BTNS = [];
  fgHud(dt); drawFloats();
  if (STATE === 'pause') drawPause(); else if (STATE === 'count') drawCount(); else if (STATE === 'dying') drawDying(); else if (STATE === 'revive') drawRevive(); else if (STATE === 'over') drawOver();
  drawBig(); if (SAVE.fps) drawFps();
  if (FG.fade > 0) { fxg.fillStyle = 'rgba(8,6,14,' + Math.min(1, FG.fade) + ')'; fxg.fillRect(0, 0, fxc.width, fxc.height); }
}
// what stands between the camera and the hero turns to a ghost
const MAT_GH = new THREE.MeshBasicMaterial({ color: 0x5a5468, transparent: true, opacity: 0.16, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
function fgGhost(o, on) { if (!!o.userData.gh === on) return; o.userData.gh = on; o.traverse((m) => { if (!m.isMesh) return; if (on) { if (m.material === MAT_GH || m.userData.fm) return; m.userData.gm = m.material; m.material = MAT_GH; } else if (m.userData.gm) { m.material = m.userData.gm; m.userData.gm = null; } }); }
function fgSee() {
  const cx = camera.position.x, cz = camera.position.z, dx = FH.x - cx, dz = FH.z - cz, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
  const test = (o, x, z, r) => { const t = (x - cx) * ux + (z - cz) * uz, q = Math.abs((x - cx) * uz - (z - cz) * ux); fgGhost(o, t > -2 && t < L - 0.5 && q < r + 1.1); };
  for (const s of FG.sol) if (s.o) test(s.o, s.x, s.z, s.r); for (const c of FB.cl || []) if (c.o && c.o.visible) test(c.o, c.x, c.z, FB.r);
}
function fgLight() {   // the arena's own light: the sun over its middle, a strong sky, a fill that follows the camera
  const v = sunL.position.clone().sub(sunL.target.position); sunL.target.position.set(0, 0, 0); v.y = Math.max(v.y, v.length() * 0.62); sunL.position.copy(v.setLength(46)); sunL.target.updateMatrixWorld();
  sunL.intensity = clamp(sunL.intensity * 1.15, 1.45, 1.75); hemi.intensity = Math.max(hemi.intensity, 1.6); _fgc.copy(hemi.color).lerp(_fgw, 0.35); hemi.color.copy(_fgc);
  FILL.intensity = 0.4; FILL.position.set(Math.sin(FG.cam.a) * 9, 6, Math.cos(FG.cam.a) * 9);
}
const _fgc = new THREE.Color(), _fgw = new THREE.Color(0xdfe6ff);
const FG_HID = [];
function fgHide(on) {
  if (!on) { for (const o of FG_HID) o.visible = true; FG_HID.length = 0; return; }
  U.uCurve.value = 0; U.uRgA.value.x = 0; const K_ = FG_KEEP; K_.clear(); for (const o of [skyQuad, FG.g, RIG.root, FB.root, partMesh, sparkMesh, hemi, sunL, sunL.target, FILL, PLANET, BIGMOON]) if (o) K_.add(o);
  if (typeof SCARF === 'object' && SCARF.me) K_.add(SCARF.me);
  for (const c of scene.children) if (c.visible && !K_.has(c) && !c.isLight) { c.visible = false; FG_HID.push(c); }
}
