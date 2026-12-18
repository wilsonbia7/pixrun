/* ===== V20-A · ARENA. A boss fight is no longer something you run past. At the end of the chase the boss leaps in front of the hero,
   the run stops and a ring of standing stones rises around the road: an arena. The hero stops running and takes a fighting stance;
   the boss walks from lane to lane and attacks: rocks at your lane, a shock wave (jump), a log (slide), a charge down a lane
   (step out of it: he runs into nothing and falls), a grab that follows you and locks just before it comes down (move late).
   After each run of attacks the boss tires and kneels: his weak point glows and a tap on it (only on it) sends the hero's strike
   flying into it. Some thrown rocks stay on the ground glowing: a tap on one hurls it back into his eye and stuns him.
   Three stages (rage at 66 % and 33 %: he roars, faster and in combinations), and at the end the slicing duel of V11-C is the
   final blow; then the stones sink and the run goes on.
   Each boss has its own fight in ARN_DEF (V20-A: Tepegöz; the others keep the V19 running duel until V20-B gives them theirs).
   Tests drive the game with PIXRUN.god(true) and cannot fight: then the arena plays itself (GOD without the cheat = ARN.auto).
   Hazards live in scene coordinates: the distance is frozen while the arena stands. ===== */
const ARN = { on: false, who: '', kind: '', ph: 'off', t: 0, hp: 100, max: 100, st: 1, z0: 0, cz: 0, auto: false, key: null, done: null,
  q: [], cur: null, n: 0, open: 0, rec: 0, hitT: 0, hint: {}, sx: -1, sy: -1, ramp: 1, g: null, from: null, hits: 0, taken: 0, gap: 0, bag: [],
  bx: 0, btx: 0, bzo: 0, wph: 0, walkK: 0, lastFoot: 0, stag: 0, roarT: 0, chg: 0, grab: null, tb: null, tbN: 0, bolts: [], swT: 0,
  lag: 100, lagT: 0, eyeT: 0, stunT: 0, stunReq: 0 };
const ARN_DMG = 17, ARN_TBDMG = 10, ARN_BZ = -15;   // a strike in the eye, a rock thrown back; the boss stands 15 m in front of the hero
const ARN_HAZ = [];   // live hazards: { k, lane, t, tw, tf, ..., obj, mark, done }
const ARN_DEF = {
  tg: {
    name: 'TEPEGÖZ', intro: 'TEPEGÖZ YOLU KESTİ!', weak: 'GÖZÜNE VUR!', hit: 'GÖZÜNE İSABET!',
    // per stage: the attacks he picks from, how many before he tires, wind-up, rock flight, wave speed, log flight, pause, open window
    st: [
      { pool: ['rock', 'wave', 'log', 'grab'], n: 2, tw: 0.8, tr: 0.85, wv: 12, tl: 1.15, gap: 0.85, open: 2.3 },
      { pool: ['rock', 'double', 'wave', 'log', 'combo', 'charge', 'grab'], n: 3, tw: 0.65, tr: 0.7, wv: 15, tl: 1.0, gap: 0.6, open: 2.0 },
      { pool: ['double', 'rain', 'wave', 'log', 'combo', 'charge', 'grab'], n: 3, tw: 0.55, tr: 0.6, wv: 18, tl: 0.85, gap: 0.45, open: 1.7 }
    ]
  }
};
const ARN_HINT = { rock: 'ŞERİT DEĞİŞTİR!', double: 'BOŞ ŞERİDE GEÇ!', rain: 'KAYALARIN ARASINDAN GEÇ!', wave: 'ZIPLA!', log: 'KAY!', combo: 'ÖNCE KAÇ, SONRA ZIPLA!',
  charge: 'HÜCUM! ŞERİDİNDEN ÇIK!', grab: 'PENÇE! SON ANDA KAÇ!' };
function arnShuf(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function arnKind(who) { return who === 'tg' ? 'tg' : CR.kind; }
function arnFor(who) { if (typeof RACE !== 'undefined' && RACE.on) return null; return ARN_DEF[arnKind(who)] || null; }
function arnKey(who) { return who === 'tg' ? 'tg@' + TG.zA : 'cr@' + CR.zA; }
function arnRig() { return ARN.who === 'tg' ? TG.R : CR.R; }
function arnRoot() { return ARN.who === 'tg' ? TG.obj : CR.R && CR.R.root; }
function arnWeak() { return ARN.who === 'tg' ? TG.R && TG.R.eye : finWeak(); }
function arnWeakPos(v) {   // the centre of the weak point's own geometry (its origin can sit off it)
  const w = arnWeak(); if (!w) return null;
  if (w.geometry) { if (!w.geometry.boundingSphere) w.geometry.computeBoundingSphere(); v.copy(w.geometry.boundingSphere.center); w.localToWorld(v); } else w.getWorldPosition(v);
  return v;
}
function arnStage() { return ARN_DEF[ARN.kind].st[ARN.st - 1]; }
function arnBz() { return ARN_BZ + ARN.bzo; }   // where the boss stands now (scene z)
// the hero stands and fights while the arena is up (no running on the spot)
function arnStill() { return ARN.on && STATE === 'run' && (ARN.ph === 'in' || ARN.ph === 'fight' || ARN.ph === 'down'); }

/* ---- the ring of standing stones ---- */
function arnDecor() {
  if (ARN.g) return ARN.g;
  const g = new THREE.Group();
  // no floor disc (the arena's light leaves a flat disc dark): a ring of curb stones on the road and beside it marks the ground
  g.add(litObj('a20:curb', (m) => {
    for (let i = 0; i < 32; i++) { const a = (i / 32) * PI * 2, x = Math.cos(a) * 9.3, z = Math.sin(a) * 9.3; if (z > 3) continue; m.box(i & 1 ? 0x6a5e50 : 0x7a6c5c, x, 0.07, z, 1.6, 0.14, 0.4, 0, -a + PI / 2, 0); }
  }, false));
  g.add(glowObj('a20:runes2', (m) => { for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, z = Math.sin(a) * 8.9; if (z > 3) continue; m.gbox(i & 1 ? 0xc8742a : 0xe8a050, Math.cos(a) * 8.9, 0.06, z, 0.42, 0.02, 0.1, 0, -a, 0); } }));
  const stones = litObj('a20:stones', (m) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2 + 0.11, x = Math.cos(a) * 8.2, z = Math.sin(a) * 9.5;
      if (z > -3 && Math.abs(x) < 7.9) continue;
      if (Math.abs(x) < ROAD_HALF + 0.4 && z > -8) continue;   // nothing between the camera and the hero
      const h = 2.6 + (i % 3) * 0.7;
      m.box(0x5a5048, x, h / 2, z, 1.0, h, 0.7, 0, -a + PI / 2, (i & 1 ? 0.06 : -0.05));
      m.box(0x6c6258, x, h + 0.12, z, 0.8, 0.26, 0.55, 0, -a + PI / 2, 0);
      m.box(0x2a2420, x + Math.cos(a) * -0.36, h * 0.62, z + Math.sin(a) * -0.36, 0.42, 0.42, 0.06, 0, -a + PI / 2, 0);   // the carved face (a balbal)
    }
  });
  g.add(stones); g.userData.stones = stones;
  g.userData.fires = [];
  for (const [x, z] of [[-6.6, 2.5], [6.6, 2.5], [-6.6, -6.5], [6.6, -6.5]]) {
    const b = litObj('a20:brazier', (m) => { m.cyl(6, 0x2a2622, 0, 0.5, 0, 0.12, 1.0); m.cyl(8, 0x3a3430, 0, 1.05, 0, 0.45, 0.22); m.box(0x6a4a2a, 0, 1.12, 0, 0.5, 0.08, 0.5); });
    const f = glowObj('a20:fire', (m) => { m.gsph(0xff8a2a, 0, 0, 0, 0.36); m.gsph(0xffd060, 0, -0.05, 0, 0.2); });
    b.position.set(x, 0, z); f.position.set(x, 1.45, z); g.add(b, f); g.userData.fires.push(f);
  }
  g.visible = false; scene.add(g); ARN.g = g;
  return g;
}
function arnDecorTick(dt) {
  const g = ARN.g; if (!g) return;
  if (STATE === 'menu' || (!ARN.on && dist > ARN.cz + 30)) { g.visible = false; return; }
  if (!g.visible) return;
  g.position.set(0, 0, zOf(ARN.cz));
  const u = ARN.on ? smooth(clamp(ARN.t / 0.9, 0, 1)) : 1;
  if (ARN.ph === 'in') {
    g.userData.stones.scale.y = Math.max(0.02, u);
    if (u < 1 && Math.random() < 0.6) { const a = rnd(0, PI * 2); addPart(Math.cos(a) * 8.2, 0.2, dist - (g.position.z + Math.sin(a) * 9.5), rnd(-1, 1), rnd(1, 3), rnd(-1, 1), 0.7, 0x8a7a64, 0.12, 4); }
  }
  for (const [i, f] of g.userData.fires.entries()) {
    const lit = ARN.ph !== 'in' || ARN.t > 0.4 + i * 0.15, k = lit ? 1 + 0.18 * Math.sin(time * 13 + i * 2) + 0.1 * Math.sin(time * 29 + i) : 0.01;
    f.scale.set(k, k, k); if (lit && Math.random() < 0.15) addPart(f.position.x, 1.8, dist - (g.position.z + f.position.z), rnd(-0.3, 0.3), rnd(1.2, 2.2), 0, 0.6, 0xffb040, 0.05, -0.5, true);
  }
  // dust drifting through the light while the fight goes on
  if (ARN.on && Math.random() < 0.25) addPart(rnd(-7, 7), rnd(0.3, 3), dist - rnd(-14, 2), rnd(-0.3, 0.3), rnd(-0.1, 0.2), rnd(-0.3, 0.3), 2.2, pick([0xb8a888, 0x9a8a70]), 0.04, 0);
}

/* ---- the hazards and the pieces of the fight ---- */
const ARN_POOL = { rock: [], mark: [], log: null, wave: null, lane: null, crater: [], bolt: [], aim: null };
function arnRockObj() { let o = ARN_POOL.rock.find((r) => !r.visible); if (!o) { o = litObj('a20:rock', (m) => { m.sph(0x6e655c, 0, 0, 0, 0.78, 0.66, 0.72); m.sph(0x5a524a, 0.28, 0.22, 0.12, 0.46, 0.4, 0.44); m.sph(0x7c7268, -0.3, -0.1, -0.2, 0.4, 0.36, 0.4); m.box(0x4a6a32, 0, 0.55, 0, 0.5, 0.12, 0.4); }); scene.add(o); ARN_POOL.rock.push(o); } o.visible = true; o.scale.setScalar(1); return o; }
function arnMarkObj() { let o = ARN_POOL.mark.find((r) => !r.visible); if (!o) { o = glowObj('v5:dmark', (m) => dangerMark(m, 1.0)); scene.add(o); ARN_POOL.mark.push(o); } o.visible = true; return o; }
function arnLogObj() { if (!ARN_POOL.log) { const o = litObj('a20:log', (m) => { m.cyl(8, 0x5a3a22, 0, 0, 0, 0.34, 2 * ROAD_HALF + 1.2, 0, 0, PI / 2); for (const s of [-1, 1]) m.cyl(8, 0xb08a58, s * (ROAD_HALF + 0.62), 0, 0, 0.3, 0.04, 0, 0, PI / 2); for (let i = 0; i < 6; i++) m.box(0x3e2814, -3.5 + i * 1.4, 0.3, 0, 0.12, 0.2, 0.12, 0.4, 0, 0.3); }); scene.add(o); ARN_POOL.log = o; } ARN_POOL.log.visible = true; return ARN_POOL.log; }
function arnWaveObj() {
  if (!ARN_POOL.wave) {
    const o = new THREE.Group();
    o.add(glowObj('a20:wave', (m) => { m.gbox(0xff6a2a, 0, 0, 0, 2 * ROAD_HALF + 0.6, 0.1, 0.55); m.gbox(0xffc060, 0, 0.06, -0.12, 2 * ROAD_HALF + 0.2, 0.06, 0.18); }));
    const sp = litObj('a21:spikes', (m) => { for (let i = 0; i < 15; i++) { const x = -ROAD_HALF + i * (2 * ROAD_HALF / 14); m.box(i & 1 ? 0x6a5a48 : 0x7e6c56, x, 0.25, 0.05, 0.4, 0.5 + (i % 3) * 0.18, 0.35, 0.2 * (i % 2 ? 1 : -1), 0.3 * i, 0.15); } });
    o.add(sp); o.userData.sp = sp; scene.add(o); ARN_POOL.wave = o;
  }
  ARN_POOL.wave.visible = true; return ARN_POOL.wave;
}
function arnLaneObj() { if (!ARN_POOL.lane) { const o = glowObj('a21:lane', (m) => { m.gbox(0xff3a2a, 0, 0, 0, 1.0, 0.02, 1.0); for (let i = 0; i < 6; i++) m.gbox(0xffa050, 0, 0.01, -0.45 + i * 0.18, 0.5, 0.02, 0.05, 0, PI / 4, 0); }); scene.add(o); ARN_POOL.lane = o; } ARN_POOL.lane.visible = true; return ARN_POOL.lane; }
function arnCraterAt(x, z, r) {
  let o = ARN_POOL.crater.find((c) => !c.visible);
  if (!o) { o = litObj('a21:crater', (m) => { m.cyl(12, 0x5a4c3e, 0, 0.055, 0, 0.62, 0.02); m.cyl(12, 0x463a30, 0, 0.065, 0, 0.36, 0.02); for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; m.box(0x4a3e32, Math.cos(a) * 0.7, 0.06, Math.sin(a) * 0.7, 0.4, 0.02, 0.05, 0, -a, 0); } }, false); scene.add(o); ARN_POOL.crater.push(o); }
  o.visible = true; o.position.set(x, 0, z); o.scale.setScalar(r || 1); o.userData.t = 1.8; o.userData.r = r || 1;
}
function arnBoltObj() { let o = ARN_POOL.bolt.find((b) => !b.visible); if (!o) { o = glowObj('a21:bolt', (m) => { m.gsph(0xffffff, 0, 0, 0, 0.24); m.gsph(0xffd23a, 0, 0, 0.3, 0.17); m.gsph(0xff9a3a, 0, 0, 0.58, 0.1); }); scene.add(o); ARN_POOL.bolt.push(o); } o.visible = true; return o; }
function arnAimObj() { if (!ARN_POOL.aim) { const o = glowObj('v11:aim', (m) => { m.glow(G.ring, 0xffd890, 0, 0, 0, 0.62, 0.62, 0.5); for (let k = 0; k < 4; k++) { const a = (k / 4) * PI * 2 + PI / 4; m.gbox(0xfff0c0, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 0.22, 0.06, 0.02, 0, 0, a); } }); scene.add(o); ARN_POOL.aim = o; } ARN_POOL.aim.visible = true; return ARN_POOL.aim; }
function arnHide(h) { if (h.obj) h.obj.visible = false; if (h.mark) h.mark.visible = false; if (h.held) h.held.visible = false; h.obj = h.mark = h.held = null; }
const _arV = new THREE.Vector3(), _arW = new THREE.Vector3();
function arnHand() { const R = arnRig(); if (ARN.who === 'tg' && R && R.elR) { R.elR.getWorldPosition(_arV); return { x: _arV.x, y: Math.max(3, _arV.y), z: _arV.z }; } return { x: ARN.bx, y: 5, z: arnBz() + 1 }; }
function arnDust(x, y, sz, n, sp, col) { for (let i = 0; i < n; i++) { const a = rnd(0, PI * 2); addPart(x + Math.cos(a) * 0.4, y, dist - sz + Math.sin(a) * 0.4, Math.cos(a) * sp * rnd(0.5, 1), rnd(0.6, 2.2), Math.sin(a) * sp * rnd(0.5, 1), rnd(0.5, 0.9), col || pick([0x8a7a64, 0x9c8c74, 0x6a5a48]), rnd(0.08, 0.14), 3); } }
function arnDebris(x, y, sz, n) { for (let i = 0; i < n; i++) addPart(x + rnd(-0.5, 0.5), y, dist - sz + rnd(-0.5, 0.5), rnd(-3.5, 3.5), rnd(2.5, 6), rnd(-2.5, 2.5), rnd(0.6, 1.0), pick([0x6e655c, 0x5a524a, 0x7c7268]), rnd(0.09, 0.16), 14); }
// one attack = a list of hazards with their own delays; the boss's pose follows the first
function arnPlan(k) {
  const S = arnStage(), L = arnShuf([-1, 0, 1]);
  if (k === 'rock') return [{ k: 'rock', lane: PL.lane, d: 0 }];   // at the lane you are in: move
  if (k === 'double') return [{ k: 'rock', lane: L[0], d: 0 }, { k: 'rock', lane: L[1], d: 0 }];
  if (k === 'rain') return [{ k: 'rock', lane: L[0], d: 0 }, { k: 'rock', lane: L[1], d: 0.42 }, { k: 'rock', lane: L[2], d: 0.84 }];
  if (k === 'combo') return [{ k: 'rock', lane: PL.lane, d: 0 }, { k: 'wave', d: S.tr + 0.25, quick: true }];
  if (k === 'charge') return [{ k: 'charge', lane: PL.lane, d: 0 }];
  return [{ k, d: 0 }];
}
function arnLaunch(k) {
  const S = arnStage(), plan = arnPlan(k);
  ARN.cur = { k, t: 0, end: 0 };
  // between his throws he walks to another lane: he is never a fixed target
  if (k !== 'charge' && k !== 'grab' && Math.random() < 0.8) ARN.btx = pick([-2.4, 0, 2.4].filter((x) => Math.abs(x - ARN.btx) > 0.5));
  let tb = false;
  for (const p of plan) {
    const h = Object.assign({ t: -p.d, tw: p.quick ? 0.25 : S.tw, done: false, obj: null, mark: null }, p);
    if (h.k === 'rock') {
      h.tf = S.tr; h.mark = arnMarkObj(); h.mark.position.set(laneX(h.lane), 0.13, 0); h.mark.scale.set(0.01, 1, 0.01);
      if (!tb && (k === 'rock' || k === 'double') && !ARN.tb && ARN.tbN++ % 2 === 0) { h.tb = true; tb = true; }   // every other throw leaves a rock to hurl back
    }
    if (h.k === 'wave') { h.v = S.wv; h.tf = (0 - (arnBz() + 2)) / h.v; }
    if (h.k === 'log') h.tf = S.tl;
    if (h.k === 'charge') { h.tw = S.tw + 0.5; h.tf = 0.55; ARN.btx = laneX(h.lane) * 0.92; h.mark = arnLaneObj(); }
    if (h.k === 'grab') { h.tw = S.tw + 0.65; h.tf = 0.3; h.mx = PL.x; h.mark = arnMarkObj(); h.mark.position.set(h.mx, 0.13, 0); h.mark.scale.set(0.01, 1, 0.01); }
    ARN_HAZ.push(h);
    ARN.cur.end = Math.max(ARN.cur.end, p.d + h.tw + h.tf + (h.k === 'charge' ? 1.0 : h.k === 'grab' ? 0.95 : 0.3));
  }
  if (!ARN.hint[k] && !ARN.auto) { ARN.hint[k] = true; floatText(ARN_HINT[k], W / 2, H * 0.6, 1.1, 1.4); }
  if (k === 'wave' || k === 'log' || k === 'grab') sfx('grunt');
}
function arnHurt(n, what) {
  sparks(PL.x, PL.y + 1.0, dist, 14, [0xff4a3a, 0xffffff, 0xffa060], 4, 0.45, 0.08, 1);
  PL.squash = Math.max(PL.squash || 0, 0.6);
  if (ARN.auto || PL.dead || (PL.inv || 0) > 0) return;
  ARN.taken++;
  addShake(6); buzz(50); flash = Math.max(flash, 0.06);
  if (what) floatText(what, W / 2, H * 0.55, 0.9, 0.9);
  if (!hpDamage(n)) {   // a blow that empties the bar ends the fight like any other death (shield and horse first)
    if (hasPU('shield')) { usePU('shield'); HP.v = 10; PL.inv = 1.2; return; }
    if (horseSave('caught')) { HP.v = 10; PL.inv = Math.max(PL.inv || 0, 1.2); return; }
    die('crash');   // the field is wiped on revive (never here: this runs inside the hazard loop)
    return;
  }
  PL.inv = Math.max(PL.inv || 0, 0.5);   // one blow at a time
}
// a revive in the arena: the field is wiped and the hero gets a breath before the next throw
function doRevive() {
  doRevive__v20a();
  if (ARN.on && !PL.dead && STATE !== 'revive') { arnClearHaz(); PL.inv = Math.max(PL.inv || 0, 2.2); ARN.stunT = 0; floatText('KALK! SAVAŞ SÜRÜYOR', W / 2, H * 0.4, 1, 1.2); musicMuffle(true); }
}

function arnHazTick(dt) {
  for (let i = ARN_HAZ.length - 1; i >= 0; i--) {
    const h = ARN_HAZ[i]; h.t += dt;
    if (h.t < 0) continue;
    if (h.k === 'rock') {
      const nr = clamp(h.t / (h.tw + h.tf), 0, 1), p = 1.1 + 0.12 * Math.sin(time * (8 + 18 * nr));
      if (h.mark) { const k = 0.4 + 0.8 * nr; h.mark.scale.set(k * p, 1, k * p); }
      if (h.t >= h.tw && !h.obj) { h.obj = arnRockObj(); h.from = arnHand(); sfx('swing'); if (h.held) { h.held.visible = false; h.held = null; } }
      if (h.obj) {
        const u = (h.t - h.tw) / h.tf, tx = laneX(h.lane);
        if (u < 1) {
          h.obj.position.set(lerp(h.from.x, tx, u), lerp(h.from.y, 0.75, u) + 3.2 * Math.sin(u * PI), lerp(h.from.z, 0, u)); h.obj.rotation.x += dt * 7;
          if (Math.random() < 0.7) addPart(h.obj.position.x + rnd(-0.3, 0.3), h.obj.position.y, dist - h.obj.position.z, 0, 0.3, 0, 0.45, pick([0x8a7a64, 0x6a5a48]), 0.07, 0);
        } else {
          if (!h.done) {
            h.done = true; if (h.mark) { h.mark.visible = false; h.mark = null; }
            sfx('thud'); sfx('boulder'); addShake(5); arnDebris(tx, 0.3, 0, 16); arnDust(tx, 0.15, 0, 14, 3.2); arnCraterAt(tx, 0, 1);
            if (Math.abs(PL.x - tx) < 1.05 && PL.y < 1.45) arnHurt(28, 'KAYA!');
            if (h.tb && !ARN.tb && h.obj && !PL.dead) {   // this one stays, glowing: a tap hurls it back
              ARN.tb = { obj: h.obj, x: tx, t: 0, life: 3.0, sx: -1, sy: -1, fly: null }; h.obj = null;
              if (!ARN.hint.tb && !ARN.auto) { ARN.hint.tb = true; floatText('PARLAYAN KAYAYA DOKUN: GERİ FIRLAT!', W / 2, H * 0.52, 0.9, 1.8); }
              arnHide(h); ARN_HAZ.splice(i, 1); continue;
            }
          }
          const r = u - 1; h.obj.position.set(tx, 0.75 + Math.max(0, 0.8 * Math.sin(r * 9)) * Math.exp(-r * 4), r * 14); h.obj.rotation.x += dt * 9;
          if (r > 0.6) { arnHide(h); ARN_HAZ.splice(i, 1); }
        }
      }
    } else if (h.k === 'wave') {
      if (h.t >= h.tw && !h.obj) { h.obj = arnWaveObj(); sfx('thud'); sfx('rumble'); addShake(7); h.z = arnBz() + 2; arnDust(ARN.bx, 0.2, h.z, 24, 5); arnCraterAt(ARN.bx, h.z, 1.6); }
      if (h.obj) {
        const pz = h.z; h.z += h.v * dt;
        h.obj.position.set(0, 0.06, h.z); h.obj.children[0].scale.set(1, 1 + 0.4 * Math.sin(time * 30), 1);
        h.obj.userData.sp.scale.y = 0.6 + 0.5 * Math.abs(Math.sin(time * 18));
        for (let j = 0; j < 2; j++) if (Math.random() < 0.8) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, dist - h.z, 0, rnd(1.5, 3.5), rnd(-1, 1), 0.45, pick([0x8a6a4a, 0x6a5a48, 0xffa050]), 0.09, 6);
        if (!h.done && pz < 0.3 && h.z >= 0.3) { h.done = true; addShake(4); if (PL.y < 0.5) arnHurt(20, 'ŞOK DALGASI!'); }
        if (h.z > 7) { arnHide(h); ARN_HAZ.splice(i, 1); }
      }
    } else if (h.k === 'log') {
      if (h.t >= h.tw && !h.obj) { h.obj = arnLogObj(); sfx('swing'); sfx('whoosh'); h.from = { y: 5.2, z: arnBz() + 1.5 }; }
      if (h.obj) {
        const u = (h.t - h.tw) / h.tf, z = lerp(h.from.z, 0, u), y = u < 1 ? lerp(h.from.y, 1.2, smooth(Math.min(1, u * 1.15))) : 1.2;
        h.obj.position.set(0, y, u < 1 ? z : (u - 1) * h.tf * 16); h.obj.rotation.x -= dt * 8;
        if (Math.random() < 0.5) addPart(rnd(-ROAD_HALF, ROAD_HALF), y, dist - h.obj.position.z, rnd(-1, 1), rnd(0, 2), rnd(-1, 1), 0.5, pick([0x5a3a22, 0x3e2814, 0xb08a58]), 0.07, 8);
        if (!h.done && u >= 1) { h.done = true; sfx('whoosh'); if (PL.roll <= 0 && PL.y < 1.6) arnHurt(24, 'KÜTÜK!'); }
        if (u > 1.5) { arnHide(h); ARN_HAZ.splice(i, 1); }
      }
    } else if (h.k === 'charge') {   // he lowers his head, paws the ground, and runs down the lane
      const tx = laneX(h.lane), go = h.t >= h.tw, u = go ? clamp((h.t - h.tw) / h.tf, 0, 1) : 0;
      if (h.mark) {
        const nr = clamp(h.t / h.tw, 0, 1), len = Math.max(0.5, -(arnBz() + 1.5));
        h.mark.position.set(tx, 0.08, -len / 2); h.mark.scale.set(1.7 * (0.85 + 0.2 * Math.sin(time * (8 + 22 * nr))), 1, len);
        if (h.done) { h.mark.visible = false; h.mark = null; }
      }
      if (!go) { ARN.chg = 0.5 * smooth(clamp(h.t / h.tw, 0, 1)); if (Math.random() < 0.35) arnDust(ARN.bx + 0.9, 0.15, arnBz(), 2, 1.5); if (!h.scr && h.t > h.tw * 0.35) { h.scr = true; sfx('grunt'); sfx('rumble'); } }
      else if (!h.done) {
        if (!h.go) { h.go = true; sfx('roar'); addShake(4); }
        ARN.chg = 1; ARN.bzo = 7 * u * u; ARN.bx += (tx * 0.92 - ARN.bx) * Math.min(1, dt * 10);
        if (Math.random() < 0.9) arnDust(ARN.bx + rnd(-1, 1), 0.15, arnBz() + 1, 2, 2);
        if (u >= 1) {
          h.done = true; addShake(10); sfx('thud'); sfx('boulder'); arnDust(tx, 0.2, arnBz() + 1.5, 30, 5); arnDebris(tx, 0.3, arnBz() + 1.5, 14); arnCraterAt(tx, arnBz() + 1.5, 1.5);
          for (let j = 0; j < 14; j++) { const k = j / 13; addPart(tx + rnd(-0.6, 0.6), 0.3, dist - lerp(arnBz() + 1.5, 0.5, k), 0, rnd(1, 3), 4, 0.5, pick([0x8a7a64, 0xffa050]), 0.1, 4, false, k * 0.15); }   // the slam runs down the lane
          if (Math.abs(PL.x - tx) < 1.6 && PL.y < 2.2) arnHurt(30, 'HÜCUM!');
          else ARN.stunReq = 0.9;   // he ran into nothing and fell
        }
      }
      if (h.done && h.t > h.tw + h.tf + 0.5) { arnHide(h); ARN_HAZ.splice(i, 1); }
    } else if (h.k === 'grab') {   // the hand follows you, locks, and comes down
      const lock = h.tw - 0.45;
      if (h.t < lock) h.mx += (PL.x - h.mx) * Math.min(1, dt * 6);
      else if (!h.lk) { h.lk = true; sfx('swing'); }
      if (h.mark) { const nr = clamp(h.t / h.tw, 0, 1), k = (0.6 + 0.7 * nr) * (h.lk ? 1.15 + 0.18 * Math.sin(time * 40) : 1 + 0.08 * Math.sin(time * 10)); h.mark.position.set(h.mx, 0.13, 0); h.mark.scale.set(k * 1.25, 1, k * 1.25); }
      ARN.grab = h;
      if (h.t >= h.tw) {
        const u = clamp((h.t - h.tw) / h.tf, 0, 1);
        if (!h.done) ARN.bzo = Math.max(ARN.bzo, 5.5 * smooth(u));
        if (u >= 1 && !h.done) {
          h.done = true; if (h.mark) { h.mark.visible = false; h.mark = null; }
          addShake(8); sfx('thud'); sfx('boulder'); arnCraterAt(h.mx, 0, 1.3); arnDust(h.mx, 0.2, 0, 22, 4); arnDebris(h.mx, 0.3, 0, 10);
          if (Math.abs(PL.x - h.mx) < 1.25 && PL.y < 1.6) arnHurt(26, 'PENÇE!');
        }
        if (h.t > h.tw + h.tf + 0.6) { ARN.grab = null; arnHide(h); ARN_HAZ.splice(i, 1); }
      }
    }
  }
}
function arnClearHaz() { for (const h of ARN_HAZ) arnHide(h); ARN_HAZ.length = 0; ARN.grab = null; ARN.chg = 0; if (ARN_POOL.log) ARN_POOL.log.visible = false; for (const r of ARN_POOL.rock) if (!ARN.tb || r !== ARN.tb.obj) r.visible = false; }
function arnTbDrop() { const T = ARN.tb; if (!T) return; if (T.obj) { arnDebris(T.obj.position.x, 0.5, T.obj.position.z, 8); T.obj.visible = false; } ARN.tb = null; if (ARN_POOL.aim) ARN_POOL.aim.visible = false; }
function arnFxTick(dt) {
  for (const c of ARN_POOL.crater) if (c.visible) { c.userData.t -= dt; const k = clamp(c.userData.t / 0.8, 0, 1); c.scale.set(c.userData.r * k, 1, c.userData.r * k); if (c.userData.t <= 0) c.visible = false; }
}

/* ---- the hero's strikes: a bolt into the eye, a rock hurled back ---- */
function arnShoot() {
  ARN.open = 0; ARN.rec = 1.0; ARN.swT = 0.3;
  stkAnim(null); sfx('whoosh');
  ARN.bolts.push({ obj: arnBoltObj(), t: 0, tf: 0.17, x0: PL.x, y0: PL.y + 1.3, z0: -0.6, dmg: ARN_DMG });
}
function arnBoltTick(dt) {
  for (let i = ARN.bolts.length - 1; i >= 0; i--) {
    const b = ARN.bolts[i]; b.t += dt;
    const u = clamp(b.t / b.tf, 0, 1), ok = arnWeakPos(_arV);
    if (ok) { const x = lerp(b.x0, _arV.x, u), y = lerp(b.y0, _arV.y, u) + 0.8 * Math.sin(u * PI), z = lerp(b.z0, _arV.z, u); b.obj.position.set(x, y, z); b.obj.lookAt(b.x0, b.y0, b.z0); for (let j = 0; j < 3; j++) addPart(x + rnd(-0.1, 0.1), y + rnd(-0.1, 0.1), dist - z, 0, 0, 0, 0.28, pick([0xfff0c0, 0xffd23a, 0xff9a3a]), 0.08, 0, true); }
    if (u >= 1 || !ok) { b.obj.visible = false; ARN.bolts.splice(i, 1); if (ok && ARN.on && ARN.ph === 'fight') arnHit(b.dmg, 'eye'); }
  }
}
function arnThrow() {
  const T = ARN.tb; if (!T || T.fly) return;
  T.fly = { t: 0, tf: 0.5, x0: T.obj.position.x, y0: T.obj.position.y, z0: T.obj.position.z };
  ARN.swT = 0.3; stkAnim(null); sfx('swing'); sfx('whoosh'); buzz(20);
  floatText('FIRLAT!', W / 2, H * 0.5, 1.0, 0.6);
  if (ARN_POOL.aim) ARN_POOL.aim.visible = false;
}
function arnTbTick(dt) {
  const T = ARN.tb; if (!T || !T.obj) { ARN.tb = null; if (ARN_POOL.aim) ARN_POOL.aim.visible = false; return; }
  T.t += dt;
  if (T.fly) {
    const f = T.fly; f.t += dt; const u = clamp(f.t / f.tf, 0, 1);
    if (!arnWeakPos(_arV)) { arnTbDrop(); return; }
    T.obj.position.set(lerp(f.x0, _arV.x, u), lerp(f.y0, _arV.y, u) + 2.6 * Math.sin(u * PI), lerp(f.z0, _arV.z, u)); T.obj.rotation.x += dt * 16;
    for (let j = 0; j < 2; j++) addPart(T.obj.position.x, T.obj.position.y, dist - T.obj.position.z, 0, 0, 0, 0.35, pick([0xffd23a, 0xfff0c0, 0x8a7a64]), 0.09, 0, true);
    if (u >= 1) { T.obj.visible = false; ARN.tb = null; arnDebris(_arV.x, _arV.y, _arV.z, 12); if (ARN.ph === 'fight') arnHit(ARN_TBDMG, 'rock'); }
    return;
  }
  const u = smooth(clamp(T.t / 0.35, 0, 1));
  T.obj.position.set(T.x, 0.75 + 0.3 * Math.sin(u * PI), lerp(0, -2.4, u)); T.obj.rotation.x = 0.3; T.obj.rotation.y += dt * 0.8;
  const A = arnAimObj(), p = 1.25 + 0.15 * Math.sin(time * 10); A.position.set(T.x, 0.95, -2.4); A.scale.set(p, p, 1); A.rotation.z = time * 1.2;
  if (Math.random() < 0.3) addPart(T.x + rnd(-0.6, 0.6), rnd(0.5, 1.4), dist + 2.4 + rnd(-0.4, 0.4), 0, rnd(0.5, 1.2), 0, 0.5, pick([0xffd23a, 0xfff0c0]), 0.06, -1, true);
  const s = toScreen(T.x, 0.85, -2.4); T.sx = s[0]; T.sy = s[1];
  if (T.t > T.life) { arnTbDrop(); return; }
  if (ARN.auto && T.t > 0.6 && ARN.ph === 'fight') arnThrow();
}

/* ---- the boss on his feet: walking, charging, staggering, roaring ---- */
function arnBossTick(dt) {
  const busy = ARN_HAZ.some((h) => h.k === 'charge' || h.k === 'grab'), still = ARN.open > 0 || ARN.rec > 0 || ARN.ph !== 'fight' || ARN.roarT > 0;
  let mv = 0;
  if (!busy && !still) { const dz = -ARN.bzo; if (Math.abs(dz) > 0.02) { ARN.bzo += Math.sign(dz) * Math.min(Math.abs(dz), dt * 4.5); mv = 1; } }
  if (!still || busy) { const dx = ARN.btx - ARN.bx; if (Math.abs(dx) > 0.02) { ARN.bx += Math.sign(dx) * Math.min(Math.abs(dx), dt * (busy ? 7 : 3.4)); mv = 1; } }
  if (ARN.chg > 0.9) mv = 2;
  ARN.walkK = lerp(ARN.walkK, mv ? 1 : 0, Math.min(1, dt * 8));
  ARN.wph += dt * (mv === 2 ? 15 : 6.5) * Math.max(0.05, ARN.walkK);
  const st = Math.floor(ARN.wph / PI);
  if (st !== ARN.lastFoot) {
    ARN.lastFoot = st;
    if (ARN.walkK > 0.4) { addShake(mv === 2 ? 3 : 1.6); sfx('stomp'); arnDust(ARN.bx + (st & 1 ? 1 : -1) * 0.9, 0.15, arnBz(), 8, 1.6); }
  }
  ARN.stag = Math.max(0, ARN.stag - dt * 1.8);
  if (ARN.roarT > 0) { ARN.roarT -= dt; addShake(1.2); }
  if (!ARN_HAZ.some((h) => h.k === 'charge')) ARN.chg = Math.max(0, ARN.chg - dt * 3);
  if (ARN.lagT > 0) ARN.lagT -= dt; else ARN.lag = Math.max(ARN.hp, ARN.lag - dt * 40);
}

/* ---- the fight ---- */
function arnStart(who) {
  const def = arnFor(who); if (!def) return false;
  bdEnd();
  Object.assign(ARN, { on: true, who, kind: arnKind(who), ph: 'in', t: 0, hp: cht('boss') ? 34 : 100, max: 100, st: cht('boss') ? 3 : 1, z0: dist, cz: dist + 7, key: arnKey(who), q: [], cur: null, n: 0, open: 0, rec: 0, hitT: 0, hits: 0, taken: 0, gap: 1.2, ramp: 0, bag: [],
    bx: 0, btx: 0, bzo: 0, wph: 0, walkK: 0, lastFoot: 0, stag: 0, roarT: 0, chg: 0, grab: null, tbN: 0, swT: 0, eyeT: 0, stunT: 0, stunReq: 0, lagT: 0 });
  ARN.lag = ARN.hp; arnTbDrop(); for (const b of ARN.bolts) b.obj.visible = false; ARN.bolts.length = 0;
  ARN.auto = GOD && !cht('god') && !cht('fast') && !window.__arnManual;
  const r = arnRoot(); ARN.from = r ? { x: r.position.x, z: r.position.z } : { x: 7, z: 4 };
  // the road ahead is cleared: the arena is the boss's ground
  for (let i = OBS.length - 1; i >= 0; i--) { const o = OBS[i]; if (o.z1 < dist + 70 && o.z2 > dist - 3) { poolPut(o.obj); OBS.splice(i, 1); } }
  for (let i = COINS.length - 1; i >= 0; i--) if (COINS[i].z < dist + 70 && COINS[i].z > dist - 3) COINS.splice(i, 1);
  for (let i = PUS.length - 1; i >= 0; i--) { const p = PUS[i]; if (p.z < dist + 70 && p.z > dist - 3) { poolPut(p.obj); PUS.splice(i, 1); } }
  // the doves let go: the fight is on the ground
  if (hasPU('jetpack')) { ACTIVE.jetpack = 0; onPUEnd('jetpack'); }
  MV.fxT = FX_T; DASH.t = 0;
  arnDecor().visible = true; ARN.g.userData.stones.scale.y = 0.02;
  bigText(def.intro, 1.8); bigText('MEYDAN SAVAŞI!', 1.2); sfx('roar'); sfx('rumble'); addShake(6); dangerPulse(1); buzz([40, 60, 40]);
  return true;
}
function arnEnd(hard) {
  arnClearHaz(); arnTbDrop();
  for (const b of ARN.bolts) b.obj.visible = false; ARN.bolts.length = 0;
  for (const c of ARN_POOL.crater) c.visible = false;
  if (ARN.mk) ARN.mk.visible = false;
  if (ARN.on && !hard) ARN.done = ARN.key;
  ARN.on = false; ARN.ph = 'off'; ARN.open = 0; ARN.roarT = 0;
  if (hard) { ARN.done = null; ARN.ramp = 1; if (ARN.g) ARN.g.visible = false; }
}
function arnNext() {
  const S = arnStage();
  if (!ARN.bag.length) { ARN.bag = arnShuf(S.pool.slice()); if (ARN.last && ARN.bag[0] === ARN.last && ARN.bag.length > 1) ARN.bag.push(ARN.bag.shift()); }
  ARN.last = ARN.bag.shift(); return ARN.last;
}
function arnStun(txt, k) {
  const S = arnStage();
  arnClearHaz(); ARN.cur = null; ARN.n = 0; ARN.rec = 0; ARN.open = S.open * k; ARN.stunT = 0.7;
  if (txt) floatText(txt, W / 2, H * 0.3, 1.2, 1.1); sfx('grunt'); addShake(5);
}
function arnRage() {
  ARN.st++; ARN.bag = []; arnClearHaz(); ARN.cur = null; ARN.open = 0; ARN.rec = 0; ARN.n = 0; ARN.roarT = 1.5;
  bigText(ARN_DEF[ARN.kind].name + ' ÖFKELENDİ!', 1.6); bigText(ARN.st === 2 ? 'II. EVRE' : 'III. EVRE · SON', 1.2);
  sfx('roar'); sfx('rumble'); addShake(10); dangerPulse(1); buzz([60, 40, 60]); ARN.gap = 0.8;
  for (let i = 0; i < 40; i++) addPart(rnd(-8, 8), rnd(6, 11), dist - rnd(-13, 3), 0, 0, 0, 1.6, pick([0x8a7a64, 0x6a5a48, 0x5a4a3a]), rnd(0.06, 0.13), 9, false, rnd(0, 0.8));   // dust and pebbles from above
}
function arnHitFx(v, dmg) {
  const wz = dist - v.z;
  sparks(v.x, v.y, wz, 40, [0xffffff, 0xffd23a, 0xff6a2a], 10, 0.8, 0.12, 1);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; addPart(v.x, v.y, wz, Math.cos(a) * 7, Math.sin(a) * 7, 0, 0.32, 0xfff0c0, 0.1, 0, true); }
  for (let i = 0; i < 14; i++) addPart(v.x + rnd(-0.3, 0.3), v.y + rnd(-0.3, 0.3), wz, rnd(-3, 3), rnd(0.5, 4), rnd(-1, 2), 1.0, pick([0x8a2a1a, 0x5a1a12, 0xc84a2a]), rnd(0.07, 0.12), 14);
  const s = toScreen(v.x, v.y, v.z); floatText('-' + dmg, s[0] + rnd(-14, 14), s[1] - 26, 1.7, 0.9);
  hitStop = 0.09; flash = Math.max(flash, 0.1); addShake(9); buzz([30, 30, 60]); sfx('crack'); sfx('thud'); sfx('roar');
}
function arnHit(dmg, how) {
  ARN.hits++; ARN.hitT = 0.45; ARN.stag = 1; ARN.eyeT = 0.5; ARN.lagT = 0.5;
  if (arnWeakPos(_arW)) arnHitFx(_arW, dmg);
  ARN.hp = Math.max(0, ARN.hp - dmg);
  const pts = Math.round((how === 'rock' ? 500 : 800) * mult()); score += pts;
  floatText((how === 'rock' ? 'KAYA GÖZÜNE! SERSEMLEDİ' : ARN_DEF[ARN.kind].hit) + '  +' + pts, W / 2, H * 0.34, 1.0, 1.0);
  if (ARN.hp <= 0) { ARN.ph = 'down'; ARN.t = 0; ARN.open = 0; arnClearHaz(); arnTbDrop(); bigText('SENDELİYOR · BİTİR ONU!', 1.4); return; }
  if ((ARN.st === 1 && ARN.hp <= 66) || (ARN.st === 2 && ARN.hp <= 33)) { arnRage(); return; }
  if (how === 'rock') arnStun(null, 1);
}
function arnTap(x, y) {
  if (ARN.ph !== 'fight') return false;
  const T = ARN.tb;
  if (T && !T.fly && T.sx >= 0 && Math.hypot(x - T.sx, y - T.sy) < Math.max(44, Math.min(W, H) * 0.12)) { arnThrow(); return true; }
  if (ARN.open > 0 && ARN.sx >= 0 && !ARN.bolts.length && Math.hypot(x - ARN.sx, y - ARN.sy) <= Math.max(42, Math.min(W, H) * 0.13)) { arnShoot(); return true; }
  if (ARN.swT <= 0) { ARN.swT = 0.35; stkAnim(null); }   // a swing at the air
  if (ARN.open > 0) floatText('ISKA', x, y - 10, 0.7, 0.5);
  return false;
}
function arnTick(dt) {
  arnDecorTick(dt);
  if (!ARN.on) { if (ARN.ramp < 1) ARN.ramp = Math.min(1, ARN.ramp + dt / 1.6); return; }
  if (STATE === 'menu') { arnEnd(true); return; }
  if (STATE !== 'run' || PL.dead) return;
  ARN.t += dt; ARN.hitT = Math.max(0, ARN.hitT - dt); ARN.eyeT = Math.max(0, ARN.eyeT - dt); ARN.swT -= dt; ARN.stunT -= dt; SLINES.length = 0;
  arnBossTick(dt); arnBoltTick(dt); arnTbTick(dt); arnFxTick(dt);
  if (ARN.ph === 'in') { if (ARN.t > 2.0) { ARN.ph = 'fight'; ARN.t = 0; } return; }
  if (ARN.ph === 'down') { if (ARN.t > 1.2) { ARN.ph = 'fin'; ARN.t = 0; finOpen__v20a(ARN.who); } return; }
  if (ARN.ph === 'fin') { if (FIN.ph === 'done' || FIN.ph === 'off' || ARN.t > 20) { ARN.ph = 'out'; ARN.t = 0; } return; }
  if (ARN.ph === 'out') { arnEnd(false); bigText('YOL AÇILDI!', 1.0); return; }
  // fight
  arnHazTick(dt);
  if (ARN.stunReq) { const k = ARN.stunReq; ARN.stunReq = 0; arnStun('SERSEMLEDİ!', k); }
  if (ARN.roarT > 0) return;
  const S = arnStage();
  if (ARN.open > 0) {
    ARN.open -= dt;
    if (ARN.auto && S.open - ARN.open > 0.35 && !ARN.bolts.length) { arnShoot(); return; }
    if (ARN.open <= 0) { ARN.rec = 0.7; sfx('roar'); floatText('KALKTI!', W / 2, H * 0.4, 0.9, 0.8); }
    return;
  }
  if (ARN.rec > 0) { ARN.rec -= dt; if (ARN.rec <= 0) ARN.gap = 0.6; return; }
  if (ARN.cur) { ARN.cur.t += dt; if (ARN.cur.t >= ARN.cur.end && !ARN_HAZ.length) { ARN.cur = null; ARN.n++; ARN.gap = S.gap; } return; }
  ARN.gap -= dt; if (ARN.gap > 0) return;
  if (ARN.n >= S.n) { ARN.n = 0; ARN.open = S.open; sfx('grunt'); floatText('YORULDU!', W / 2, H * 0.3, 1.0, 0.8); return; }
  arnLaunch(arnNext());
}

/* ---- Tepegöz in the arena: poses ---- */
function arnPoseTG(dt) {
  const R = TG.R, o = TG.obj; if (!R || !o) return;
  o.visible = true;
  const bz = arnBz(), stg = smooth(Math.min(1, ARN.stag));
  let x = ARN.bx, z = bz - 1.3 * stg, y = 0;
  if (ARN.ph === 'in') {
    const u = smooth(clamp(ARN.t / 1.2, 0, 1)); x = lerp(ARN.from.x, ARN.bx, u); z = lerp(ARN.from.z, bz, u); y = 6 * Math.sin(u * PI);
    if (ARN.t > 1.2 && !ARN.land) { ARN.land = true; sfx('stomp'); sfx('thud'); addShake(9); arnCraterAt(x, bz, 2.2); for (let i = 0; i < 30; i++) addPart(rnd(-3, 3), 0.3, dist - bz + rnd(-2, 2), rnd(-5, 5), rnd(2, 6), rnd(-3, 3), 0.8, 0x7a6a58, 0.12, 10); }
  } else ARN.land = false;
  o.position.set(x, y, z);
  // the pose: what he is doing now
  const br = Math.sin(time * 1.6), c = ARN.cur, h0 = ARN_HAZ.find((h) => h.t >= 0 && !h.done && h.k !== 'grab' && h.k !== 'charge');
  const wk = ARN.walkK, sw = Math.sin(ARN.wph), chg = ARN.chg, g = ARN.grab;
  const roar = ARN.roarT > 0 ? smooth(clamp((1.5 - ARN.roarT) / 0.25, 0, 1)) * smooth(clamp(ARN.roarT / 0.3, 0, 1)) : 0;
  let kneel = 0, armsUp = 0, throwR = 0, slam = 0, log = 0, grabUp = 0, grabK = 0;
  if (ARN.open > 0 || ARN.ph === 'down' || ARN.ph === 'fin') kneel = 1;
  else if (ARN.rec > 0) kneel = clamp(ARN.rec / 0.7, 0, 1);
  if (c && h0) {
    const w = clamp(h0.t / h0.tw, 0, 1);
    if (h0.k === 'rock') throwR = h0.t < h0.tw ? smooth(w) : Math.max(0, 1 - (h0.t - h0.tw) * 5) * -1;
    if (h0.k === 'wave') { armsUp = h0.t < h0.tw ? smooth(w) : 0; slam = h0.t >= h0.tw ? Math.max(0, 1 - (h0.t - h0.tw) * 2) : 0; }
    if (h0.k === 'log') log = h0.t < h0.tw ? smooth(w) : Math.max(0, 1 - (h0.t - h0.tw) * 4);
  }
  if (g) {
    if (g.t < g.tw) grabUp = smooth(clamp(g.t / g.tw, 0, 1));
    else { const e = g.t - g.tw - g.tf - 0.3; grabK = smooth(clamp((g.t - g.tw) / g.tf, 0, 1)) * (e > 0 ? Math.max(0, 1 - e / 0.3) : 1); }
  }
  const K = (a, b, k) => a + (b - a) * k;
  R.root.rotation.set(0, ARN.ph === 'in' ? 0 : clamp(Math.atan2(PL.x - x, Math.max(2, -z)) * 0.8, -0.4, 0.4), 0);
  // legs: the stride while he walks (a heavy run when he charges), the kneel when he is spent
  const sr = (1 + 0.5 * chg) * wk;
  R.hips.position.y = K(3.45 + 0.04 * br, 2.05, kneel) - 0.4 * slam + 0.1 * Math.abs(Math.cos(ARN.wph)) * wk - 0.3 * chg; R.hips.rotation.set(0, 0.12 * sw * wk, 0);
  R.torso.rotation.set(K(0.08, 0.85, kneel) + 0.5 * slam - 0.25 * log + 0.55 * chg - 0.5 * stg - 0.3 * roar + 0.2 * grabK - 0.15 * grabUp, 0.25 * Math.max(0, throwR) - 0.1 * sw * wk - 0.3 * grabUp, 0);
  R.torso.scale.set(1 + 0.012 * br + 0.04 * roar, 1 + 0.02 * br, 1 + 0.04 * roar);
  R.head.rotation.set(K(-0.12, -0.75, kneel) - 0.2 * slam - 0.45 * chg + 0.35 * stg - 0.45 * roar, 0, ARN.hitT > 0 ? Math.sin(time * 50) * 0.15 : ARN.open > 0 ? Math.sin(time * 5) * 0.12 : 0);
  R.hpL.rotation.set(K(-0.15 - 0.5 * sw * sr, -1.45, kneel), 0, 0.12); R.hpR.rotation.set(K(0.1 + 0.5 * sw * sr, 0.3, kneel), 0, -0.12);
  R.knL.rotation.set(K(0.25 + 0.75 * Math.max(0, Math.sin(ARN.wph + 1.6)) * sr, 1.5, kneel), 0, 0);
  R.knR.rotation.set(K(0.2 + 0.75 * Math.max(0, Math.sin(ARN.wph + 1.6 + PI)) * sr, 2.05, kneel), 0, 0); if (R.ftR) R.ftR.rotation.set(0.9 * kneel, 0, 0);
  // arms: swinging with the stride, back when charging, to the eye when hit, wide and beating the chest when he roars
  R.shL.scale.y = 1; R.shR.scale.y = 1;
  const shX = K(0.2, 0.6, kneel), elX = K(-0.4, -0.2, kneel), beat = roar * (1.2 + 0.6 * Math.sin(time * 16));
  R.shL.rotation.set(shX + 0.45 * sw * wk * (1 - chg) + 2.8 * armsUp + 2.8 * log - 0.9 * chg + 2.2 * stg + beat, 0, 0.25 * (1 - armsUp - log) + 0.5 * roar);
  R.elL.rotation.set(elX * (1 - armsUp) - 1.5 * stg - 1.2 * roar, 0, 0);
  R.shR.rotation.set(shX - 0.45 * sw * wk * (1 - chg) + 2.8 * Math.max(armsUp, log, Math.max(0, throwR), grabUp) + 1.2 * Math.min(0, throwR) - 0.9 * chg + 2.2 * stg + roar * (1.2 + 0.6 * Math.sin(time * 16 + PI)), 0, -0.25 * (1 - armsUp - log) - 0.5 * roar - 0.3 * grabUp);
  R.elR.rotation.set(elX * (1 - Math.max(armsUp, Math.max(0, throwR), grabUp)) - 1.5 * stg - 1.2 * roar, 0, 0);
  if (slam > 0) { o.updateMatrixWorld(true); tgAim(R.shL, R.elL, x - 1.2, 0, z + 3.5, slam); tgAim(R.shR, R.elR, x + 1.2, 0, z + 3.5, slam); }
  if (grabK > 0) { o.updateMatrixWorld(true); tgAim(R.shR, R.elR, g.mx, 0.4, 0, grabK); }
  // the eye: wide and burning while he is open, shut for a moment when struck
  const open = ARN.open > 0;
  R.jawO = K(R.jawO || 0, ARN.hitT > 0 || armsUp > 0.6 || roar > 0.3 || chg > 0.9 ? 1 : open ? 0.5 : 0.1, Math.min(1, dt * 10));
  R.jaw.visible = R.maw.visible = R.jawO > 0.04; R.jaw.rotation.x = 0.62 * R.jawO; R.maw.scale.set(1, 0.3 + R.jawO, 1);
  R.lid.visible = ARN.eyeT > 0.15; R.eye.visible = true;
  R.eye.scale.setScalar((open ? 1.7 + 0.3 * Math.sin(time * 14) : 1.0 + 0.25 * roar) * (ARN.hitT > 0 ? 0.6 : 1));
  // stunned: little lights going round his head
  if (open && Math.random() < 0.45) { R.head.getWorldPosition(_arW); const a = time * 6 + rnd(0, 0.4); addPart(_arW.x + Math.cos(a) * 1.5, _arW.y + 1.8, dist - _arW.z + Math.sin(a) * 1.0, 0, 0.2, 0, 0.35, pick([0xffe080, 0xffffff]), 0.08, 0, true); }
  // a log in his hands: carried over the head during the wind-up; a rock in the throwing hand
  if (log > 0 && h0 && !h0.obj) { const L = arnLogObj(); R.head.getWorldPosition(_arW); L.position.set(x, _arW.y + 1.2, _arW.z + 0.6); L.rotation.set(0, 0, 0); }
  if (c && h0 && h0.k === 'rock' && !h0.obj && h0.t > h0.tw * 0.25) { if (!h0.held) h0.held = arnRockObj(); const p = arnHand(); h0.held.position.set(p.x, p.y + 0.6, p.z); }
}
// where the glowing weak point is on the screen (for the tap and the ring)
function arnScreen() {
  if (ARN.open <= 0) { ARN.sx = -1; if (ARN.mk) ARN.mk.visible = false; return; }
  if (!arnWeakPos(_arV)) return;
  if (!ARN.mk) { const t = new THREE.CanvasTexture(finMarkCanvas()); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; ARN.mk = new THREE.Sprite(keepAlpha(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false }))); ARN.mk.renderOrder = 990; scene.add(ARN.mk); }
  ARN.mk.visible = true; ARN.mk.position.copy(_arV); const p = 1.7 + 0.3 * Math.sin(time * 12); ARN.mk.scale.set(p, p, 1); ARN.mk.material.rotation = time * 1.5;
  const s = toScreen(_arV.x, _arV.y, _arV.z); ARN.sx = s[0]; ARN.sy = s[1];
}
function arnHud() {
  if (!ARN.on || STATE !== 'run' || ARN.ph === 'fin' || ARN.ph === 'out') return;
  const D = ARN_DEF[ARN.kind], bw = Math.min(220, W - 100), bx = Math.round(W / 2 - bw / 2), by = 128, bh = 8;
  const k = ARN.hp / ARN.max, kl = ARN.lag / ARN.max, sx = ARN.hitT > 0 ? Math.round(Math.sin(time * 70) * 2) : 0;
  drawText(D.name + (ARN.st > 1 ? (ARN.st === 2 ? ' · II' : ' · III') : ''), W / 2, by - 12, ARN.st >= 3 ? 12 : 9, 1, 'center', 8);
  ctx.fillStyle = 'rgba(16,10,14,0.9)'; ctx.fillRect(bx - 2 + sx, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = '#2a1214'; ctx.fillRect(bx + sx, by, bw, bh);
  ctx.fillStyle = '#f0e0c0'; ctx.fillRect(bx + sx, by, Math.round(bw * kl), bh);   // the part just lost, draining
  ctx.fillStyle = ARN.hitT > 0 && Math.floor(ARN.hitT * 20) % 2 ? '#ffffff' : ARN.st >= 3 ? '#e8402c' : ARN.st === 2 ? '#e0702a' : '#c83a3a';
  ctx.fillRect(bx + sx, by, Math.round(bw * k), bh);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(bx + sx, by, Math.round(bw * k), 2);
  ctx.fillStyle = '#1a0e10'; for (const t of [0.33, 0.66]) ctx.fillRect(bx + sx + Math.round(bw * t), by - 1, 1, bh + 2);
  if (ARN.open > 0 && ARN.sx >= 0) {
    const r = Math.round(Math.max(42, Math.min(W, H) * 0.13) * 0.6);
    if (Math.floor(time * 8) % 2) { ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Math.round(ARN.sx), Math.round(ARN.sy), r, 0, PI * 2); ctx.stroke(); }
    const S = arnStage(), w2 = Math.round(bw * 0.5 * Math.max(0, ARN.open) / (S.open || 1));
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(Math.round(W / 2 - w2), by + bh + 4, Math.min(bw, w2 * 2), 2);
    if (Math.floor(time * 6) % 3) drawText(D.weak, W / 2, Math.round(H * 0.64), 9, W >= 300 ? 2 : 1, 'center', 8);
  }
  const T = ARN.tb;
  if (T && !T.fly && T.sx >= 0 && Math.floor(time * 6) % 3) drawText('DOKUN!', Math.round(T.sx), Math.round(T.sy - 34), 7, 1, 'center', 8);
}

/* ---- wiring ---- */
function finOpen(who) {
  if (STATE === 'run' && arnFor(who) && ARN.done !== arnKey(who) && !ARN.on) { if (arnStart(who)) return; }
  finOpen__v20a(who);
}
function bdStart(who) { if (arnFor(who)) { bdEnd(); return; } bdStart__v20a(who); }
function tgUpdate__v6(dt) { if (ARN.on && ARN.who === 'tg') { arnPoseTG(dt); return; } tgUpdate__v20o(dt); }
function dashMul() { return ARN.on ? 0 : dashMul__v20a() * ARN.ramp; }
function tryDash() { if (ARN.on) return; tryDash__v20a(); }
// a fighting stance instead of the run: feet apart, weight low, the weapon up, swaying, the head on the boss
function runPose(a, sf) {
  if (!arnStill()) return runPose__v20a(a, sf);
  const b = Math.sin(time * 2.6), q = Math.sin(time * 5.2), up = ARN.open > 0 ? 1 : 0, o = {};
  o.hL = 0.4 + 0.04 * b; o.kL = -0.6 - 0.06 * b; o.hR = -0.22 - 0.03 * b; o.kR = -0.42 - 0.06 * b;
  o.sL = 0.7 + 0.08 * b; o.sR = 0.9 + 0.06 * q + 0.5 * up; o.eL = 1.3; o.eR = 1.5 - 0.6 * up;
  o.sLz = 0.3; o.sRz = -0.3;
  o.hipsY = SL_HB - 0.11 + 0.015 * b; o.hipRY = 0.2; o.hipRZ = 0.02 * q;
  o.torsoX = -0.18 + 0.025 * b; o.torsoY = 0.22 - 0.1 * up; o.torsoZ = 0.02 * q;
  o.neckX = 0.02 - 0.1 * up; o.neckY = -0.32 + 0.1 * up;
  o.wind = -0.04; o.flare = 0.12; o.flut = 0.02; o.lanT = 0.1 * b;
  return o;
}
// the companions wait beside the hero in the arena instead of running on the spot
function petView(dt) {
  if (!arnStill()) { petView__v20a(dt); return; }
  const s = STATE; STATE = 'arena';
  try { petView__v20a(dt); } finally { STATE = s; }
  if (PETV.M && PETV.M.g) PETV.M.g.rotation.y = 0;
}
function tap(x, y) {
  if (STATE === 'run' && ARN.on && FIN.ph === 'off') {
    for (const b of BTNS) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { tap__v20a(x, y); return; }   // pause and the other buttons still work
    arnTap(x, y); return;
  }
  tap__v20a(x, y);
}
function update(dt) {
  const a0 = PL.anim, keep = ARN.on && STATE === 'run' ? PU_TYPES.map((t) => ACTIVE[t]) : null;
  update__v20a(dt);
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  // power-ups do not run out while the arena stands; the stride stops (a slow shuffle of the feet)
  if (keep && STATE === 'run') PU_TYPES.forEach((t, i) => { if (t !== 'jetpack' && ACTIVE[t] > 0) ACTIVE[t] = Math.max(ACTIVE[t], keep[i]); });
  if (arnStill()) { PL.anim = a0 + rdt * 1.2; MV.fxT = FX_T; }
  arnTick(rdt);
  if (ARN.on) arnScreen();
}
function drawHUD() { drawHUD__v20a(); arnHud(); }
function resetRun() { resetRun__v20a(); arnEnd(true); ARN.hint = {}; }
