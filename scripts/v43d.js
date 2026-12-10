/* ===== V4-3 · Tepegöz chase. The one-eyed giant of the old tales wakes behind the runner, overtakes him on one side of the road and keeps
   pace there, hurling boulders into marked lanes and stamping shockwaves down the road; at the end he kneels at the kerb and slams both
   fists into the road. Every attack is an ordinary arrival-locked trap (tg_rock, tg_wave, tg_fist) that the giant only performs.
   ASSET SLOT (Tepegöz): buildTepegoz() → TG.R (rig: root › hips › torso › head, shoulders/elbows/hands, hips/knees/feet) */
const TG_S = 1.3, TG = { obj: null, R: null, on: false, side: 1, zA: 0, zB: 0, zF: 0, next: 1e9, ph: 0, st: 0, rel: -16, lastStep: 0, atk: [] };
const TGC = { skin: 0x9a8868, skinD: 0x7a6a4e, skinL: 0xb09c78, fur: 0x4a3626, furD: 0x34261a, hide: 0x7a5236, hair: 0x1e1612, eye: 0xe8e2d0 };
function tgPart(key, fn) { return makeModel(cached('tg:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function buildTepegoz() {
  const root = new THREE.Group(), R = { root };
  const J = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  R.hips = J(root, 0, 3.45, 0);
  R.hips.add(tgPart('pelvis', (m) => {
    m.sph(TGC.skin, 0, 0, 0, 1.0, 0.55, 0.68).box(TGC.hide, 0, 0.32, 0, 2.1, 0.26, 1.42, 0, 0, 0, 0.06);
    m.box(TGC.fur, 0, -0.5, 0.58, 1.1, 1.0, 0.12, 0.08, 0, 0, 0.1).box(TGC.furD, 0, -0.45, -0.6, 1.2, 1.0, 0.12, -0.08, 0, 0, 0.1);
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; m.cone(5, k & 1 ? TGC.fur : TGC.furD, Math.sin(a) * 1.0, -0.95, Math.cos(a) * 0.62, 0.12, 0.35, PI, 0, 0); }
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2; m.sph(BONE, Math.cos(a) * 1.07, 0.32, Math.sin(a) * 0.73, 0.1, 0.13, 0.08); }
    m.sph(BONE, 0, 0.3, 0.76, 0.22, 0.24, 0.18).box(0x2a2018, -0.08, 0.34, 0.92, 0.07, 0.07, 0.03).box(0x2a2018, 0.08, 0.34, 0.92, 0.07, 0.07, 0.03);
  }));
  R.torso = J(R.hips, 0, 0.35, 0);
  R.torso.add(tgPart('torso', (m) => {
    m.sph(TGC.skin, 0, 1.35, 0.05, 1.45, 1.25, 1.0).sph(TGC.skinD, 0, 0.6, 0.18, 1.18, 0.9, 0.95).sph(TGC.skinL, -0.5, 1.55, 0.72, 0.55, 0.4, 0.3).sph(TGC.skinL, 0.5, 1.55, 0.72, 0.55, 0.4, 0.3);
    m.beam(0x5a4a36, [-0.7, 1.9, 0.8], [0.1, 1.2, 0.98], 0.04).beam(0x5a4a36, [0.4, 1.0, 0.98], [0.8, 0.55, 0.85], 0.035).beam(0x5a4a36, [-0.3, 0.7, 1.0], [-0.65, 0.35, 0.9], 0.03);
    for (const s of [-1, 1]) m.sph(TGC.fur, s * 1.15, 2.25, -0.1, 0.95, 0.55, 0.85).sph(TGC.furD, s * 1.3, 2.05, -0.25, 0.7, 0.5, 0.7);
    m.sph(TGC.furD, 0, 2.1, -0.55, 1.35, 0.85, 0.75).sph(TGC.fur, 0, 1.4, -0.75, 1.1, 0.9, 0.5);
    for (let k = 0; k < 9; k++) { const a = -1.0 + k * 0.25, x = Math.sin(a) * 0.95, y = 2.15 - Math.cos(a) * 0.55 + 0.4, z = 0.78 + Math.cos(a) * 0.12; m.sph(BONE, x, y, z, 0.08, 0.08, 0.08); if (k & 1) m.cone(5, BONE, x, y - 0.15, z + 0.02, 0.05, 0.22, PI, 0, 0); }
  }));
  R.head = J(R.torso, 0, 2.45, 0.35);
  R.head.add(tgPart('head', (m) => {
    m.sph(TGC.skin, 0, 0.85, 0, 0.95, 1.0, 0.92).box(TGC.skinD, 0, 0.28, 0.25, 1.1, 0.5, 0.82, 0.1, 0, 0, 0.05);
    m.box(0x2a1410, 0, 0.4, 0.66, 0.82, 0.12, 0.06);
    for (let k = 0; k < 7; k++) { const x = -0.33 + k * 0.11; m.cone(5, BONE, x, 0.44, 0.68, 0.035, 0.1, PI, 0, 0).cone(5, BONE, x + 0.05, 0.36, 0.68, 0.03, 0.08); }
    for (const s of [-1, 1]) m.cone(6, 0xf0e8d0, s * 0.42, 0.52, 0.66, 0.06, 0.28, -0.2, 0, -s * 0.15);
    m.box(TGC.skinD, 0, 0.72, 0.86, 0.26, 0.32, 0.22, -0.2, 0, 0).sph(0x3a2a20, -0.07, 0.6, 0.95, 0.04, 0.03, 0.03).sph(0x3a2a20, 0.07, 0.6, 0.95, 0.04, 0.03, 0.03);
    m.sph(0x2a1a14, 0, 1.15, 0.74, 0.44, 0.38, 0.24).sph(TGC.eye, 0, 1.15, 0.8, 0.37, 0.31, 0.2).sph(0x0e0806, 0, 1.15, 1.0, 0.08, 0.1, 0.03);
    m.box(TGC.skinD, 0, 1.47, 0.76, 1.05, 0.24, 0.32, -0.25, 0, 0, 0.06).box(TGC.skinD, -0.35, 1.42, 0.74, 0.4, 0.14, 0.2, 0, 0, 0.3).box(TGC.skinD, 0.35, 1.42, 0.74, 0.4, 0.14, 0.2, 0, 0, -0.3);
    for (const s of [-1, 1]) m.sph(TGC.skinD, s * 0.93, 0.85, 0, 0.18, 0.32, 0.12).sph(0x5a4a36, s * 0.97, 0.85, 0.02, 0.08, 0.18, 0.05);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2, r = 0.62 + (k % 3) * 0.08; m.cone(5, k & 1 ? TGC.hair : 0x2e241c, Math.cos(a) * r, 1.55 + (k % 2) * 0.08, -0.15 + Math.sin(a) * r * 0.8, 0.16, 0.55 + (k % 4) * 0.1, -0.5 + Math.sin(a) * 0.5, 0, Math.cos(a) * -0.9); }
    for (let k = 0; k < 7; k++) { const x = -0.45 + k * 0.15; m.cone(5, TGC.hair, x, -0.05, 0.45 + Math.abs(x) * -0.2, 0.09, 0.42, PI + 0.2, 0, x * 0.4); }
  }));
  R.eye = glowObj('tgeye', (m) => m.gsph(0xffa040, 0, 1.15, 0.94, 0.17).gsph(0xffe0a0, 0, 1.17, 0.98, 0.07)); R.head.add(R.eye);
  const arm = (s) => {
    const sh = J(R.torso, s * 1.55, 2.0, 0); sh.add(tgPart('uarm', (m) => { m.sph(TGC.skin, 0, -0.85, 0, 0.48, 1.05, 0.48).sph(TGC.fur, 0, 0.05, 0, 0.62, 0.45, 0.6); }));
    const el = J(sh, 0, -1.8, 0); el.add(tgPart('farm', (m) => { m.sph(TGC.skin, 0, -0.85, 0, 0.42, 0.95, 0.42); for (const y of [-0.45, -0.75, -1.05]) m.cyl(12, TGC.hide, 0, y, 0, 0.43 - (y + 0.45) * 0.08, 0.1); }));
    const hd = J(el, 0, -1.75, 0); hd.add(tgPart('fist', (m) => { m.box(TGC.skin, 0, -0.22, 0, 0.62, 0.6, 0.66, 0, 0, 0, 0.05); for (let k = 0; k < 4; k++) m.sph(TGC.skinL, -0.21 + k * 0.14, -0.48, 0.26, 0.08, 0.08, 0.08); m.box(TGC.skinD, 0.33, -0.15, 0.1, 0.16, 0.34, 0.2, 0, 0, -0.3); }));
    return [sh, el, hd];
  };
  [R.shL, R.elL, R.hdL] = arm(-1); [R.shR, R.elR, R.hdR] = arm(1);
  R.held = makeModel(cached('tg:held', () => { const m = new MB(); m.rock(560, C.rock2, 0, 0, 0, 0.85, 0.65, 0.8, true, 0.4, C.moss); return m.done(); }), true, MAT.vcOb); R.held.position.set(0, -0.6, 0.3); R.hdR.add(R.held);
  const leg = (s) => {
    const hp = J(R.hips, s * 0.6, 0, 0); hp.add(tgPart('thigh', (m) => { m.sph(TGC.skin, 0, -0.85, 0, 0.56, 1.0, 0.6).sph(TGC.fur, 0, -0.3, 0, 0.62, 0.5, 0.66); }));
    const kn = J(hp, 0, -1.65, 0); kn.add(tgPart('shin', (m) => { m.sph(TGC.skin, 0, -0.75, 0, 0.45, 0.85, 0.48); for (const y of [-0.5, -0.85, -1.2]) m.cyl(12, TGC.furD, 0, y, 0, 0.46, 0.12); }));
    const ft = J(kn, 0, -1.55, 0); ft.add(tgPart('foot', (m) => { m.box(TGC.skinD, 0, -0.1, 0.25, 0.7, 0.36, 1.25, 0, 0, 0, 0.06); for (let k = 0; k < 5; k++) m.sph(TGC.skin, -0.24 + k * 0.12, -0.15, 0.9, 0.07, 0.09, 0.09); }));
    return [hp, kn, ft];
  };
  [R.hpL, R.knL, R.ftL] = leg(-1); [R.hpR, R.knR, R.ftR] = leg(1);
  return R;
}
function tgEnsure() {
  if (TG.R) return;
  TG.R = buildTepegoz(); TG.obj = TG.R.root; TG.obj.scale.setScalar(TG_S); TG.obj.visible = false; scene.add(TG.obj);
}
function tgNext(z) { const P = NTH * WORLD_LEN; for (let b = Math.floor(z / P) * P; ; b += P) for (const off of [1000, 2000]) if (b + off > z) return b + off; }
function tgReset(z0) { TG.on = false; TG.next = tgNext(z0 + 1); TG.atk = []; if (TG.obj) TG.obj.visible = false; }
// the spawner hands the giant a stretch of road: an intro, four or five attacks and the fist slam; nothing else spawns there
function tgPlan(z0, nb) {
  if (TG.on || z0 < TG.next || themeAt(z0) !== 0) return false;
  const U = Math.max(15, (speed || 14) * 1.0), second = (z0 % (NTH * WORLD_LEN)) > 1700, th = 0;
  const sched = second ? [['rock', 10], ['wave', 13], ['rock', 16], ['wave', 19], ['rock', 22]] : [['rock', 10], ['wave', 13.5], ['rock', 17], ['rock', 20]];
  const fin = (second ? 25.5 : 23.5) * U, len = fin + 4 * U;
  if (z0 + len > nb - 70) { TG.next = tgNext(nb + 10); return false; }
  tgEnsure();
  TG.on = true; TG.side = chance(0.5) ? -1 : 1; TG.zA = z0 + 4; TG.zF = TG.zA + fin; TG.zB = TG.zA + len; TG.st = 0; TG.rel = -16; TG.ph = 0; TG.atk = [];
  let lastLane = 0;
  for (const [k, u] of sched) {
    const zt = TG.zA + u * U;
    if (k === 'rock') {
      const lane = [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)]; lastLane = lane;
      const o = trapAdd('tg_rock', lane, zt, th); o.tr = { aL: 15, aR: 15 + Math.max(17, U * 0.9), p0: null }; TG.atk.push(o);
    } else {
      const v = trapAdd('tg_wavevis', 0, zt, th); v.tr = { aS: 22, q: 0.35 }; TG.atk.push(v);
      for (const l of [-1, 0, 1]) trapAdd('tg_wave', l, zt, th, { vis: v });
    }
    // coins in a lane the next attack leaves alone
    const cl = k === 'rock' ? [-1, 0, 1].filter((l) => l !== lastLane)[rndi(0, 1)] : rndi(-1, 1);
    for (let i = 0; i < 6; i++) addCoin(cl, zt - 2.2 * U + i * 1.5, 0.7);
  }
  const f1 = TG.side, f2 = 0;   // the fists fall in the two lanes nearest the giant: the far lane is the way through
  const a = trapAdd('tg_fist', f1, TG.zF, th); a.tr = { aI: 18, hit: false };
  const b = trapAdd('tg_fist', f2, TG.zF + 6, th); b.tr = { aI: 24, hit: false };
  TG.fists = [a, b];
  for (let i = 0; i < 8; i++) addCoin(-TG.side, TG.zF - 8 + i * 1.6, 0.7);
  clearProps(TG.side, TG.zA - 30, TG.zB + 40, 15);
  SP.cursor = TG.zB + 10;
  return true;
}
// ---- attack visuals (entries) ----
function buildTgRock() { const m = new MB(); m.rock(561, 0x7a7468, 0, 0, 0, 0.9, 0.62, 0.8, true, 0.45, C.moss); m.rock(562, 0x6a645a, 0.4, 0.2, 0.2, 0.4, 0.3, 0.35); return m.done(); }
TRAP_OBJ.tg_rock = () => {
  const g = new THREE.Group(), rock = makeModel(cached('tgrock', buildTgRock), true, MAT.vcOb); g.add(rock);
  const crater = litObj('tgcrater', (m) => { m.cyl(16, 0x3a3228, 0, 0.01, 0, 1.25, 0.02); for (let k = 0; k < 10; k++) { const t = (k / 10) * PI * 2; m.rock(570 + k, k & 1 ? 0x7a7468 : 0x5a544a, Math.cos(t) * 1.3, 0, Math.sin(t) * 1.3, 0.22, 0.12 + hash(k) * 0.1, 0.2); } }, false);
  g.add(crater);
  const ring = glowObj('tgring', (m) => m.glow(G.ring, 0xff4a1a, 0, 0, 0, 1.05, 1.05, 0.3, PI / 2, 0, 0).glow(G.ring, 0xff8a3a, 0, 0, 0, 0.6, 0.6, 0.3, PI / 2, 0, 0));
  ring.position.y = 0.12; ring.scale.setScalar(1.2); g.add(ring);
  g.userData.rock = rock; g.userData.crater = crater; g.userData.ring = ring; return g;
};
TRAP_OBJ.tg_wavevis = () => {
  const g = new THREE.Group(), sh = [];
  for (let i = 0; i < 16; i++) { const r = makeModel(cached('tgshard' + (i % 4), () => { const m = new MB(); m.rock(580 + (i % 4), i & 1 ? 0x7a6a56 : 0x5e5244, 0, 0, 0, 0.32, 0.42, 0.3, false, 0.5); return m.done(); }), true, MAT.vcOb); r.position.x = -4.6 + (i / 15) * 9.2; g.add(r); sh.push(r); }
  g.userData.sh = sh; return g;
};
TRAP_OBJ.tg_fistvis = () => new THREE.Group();
Object.assign(TRAP_AN, {
  tg_rock(o, a, dt) {
    const U = o.obj.userData, t = o.tr, zc = (o.z1 + o.z2) / 2;
    if (!t.init) { t.init = true; t.land = false; U.crater.visible = false; U.rock.visible = false; }
    U.ring.visible = a < 64 && !t.land; const k = 1.2 + 0.18 * Math.sin(time * 10); U.ring.scale.set(k, 1, k);
    if (a > t.aR) { U.rock.visible = false; return; }
    if (a > t.aL) {
      const p0 = t.p0 || { x: TG.side * 7.4, y: 8, wz: zc + 6 }, e = clamp((t.aR - a) / (t.aR - t.aL), 0, 1);
      const sx = p0.x - laneX(o.lane), sy = p0.y, sz = zc - p0.wz;
      U.rock.visible = true; U.rock.position.set(sx * (1 - e), sy + (0.45 - sy) * e + 3.5 * 4 * e * (1 - e), sz * (1 - e)); U.rock.rotation.set(e * 7, e * 3, e * 5);
      return;
    }
    if (!t.land) {
      t.land = true; U.crater.visible = true; U.rock.visible = true; U.rock.position.set(0, 0.42, 0); U.rock.rotation.set(0.2, 0.5, 0.1);
      sfx('boulder'); addShake(5); buzz(35);
      const x = laneX(o.lane); for (let i = 0; i < 24; i++) { const an = rnd(0, PI * 2); addPart(x + Math.cos(an) * 0.6, 0.2, zc + Math.sin(an) * 0.6, Math.cos(an) * rnd(2, 5), rnd(2, 6), Math.sin(an) * rnd(2, 5), rnd(0.5, 0.9), pick([0x9a8a70, 0x7a6a50, 0x5a544a]), rnd(0.08, 0.18), -14); }
    }
  },
  tg_wavevis(o, a) {
    const U = o.obj.userData, t = o.tr, zc = (o.z1 + o.z2) / 2;
    const on = a <= t.aS && a > -3; U.sh.forEach((s) => (s.visible = on)); if (!on) return;
    if (!t.boom) { t.boom = true; sfx('stomp'); sfx('boulder'); addShake(6); buzz(40); }
    const fz = -Math.max(0, a) * t.q;
    U.sh.forEach((s, i) => { s.position.set(-4.6 + (i / 15) * 9.2, -0.05 + 0.35 * Math.abs(Math.sin(time * 17 + i * 1.7)), fz + Math.sin(i * 2.3) * 0.25); s.rotation.set(time * 3 + i, i, 0); });
    for (let i = 0; i < 3; i++) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, zc + Math.max(0, a) * t.q + rnd(-0.3, 0.3), rnd(-0.8, 0.8), rnd(1.5, 3.5), rnd(-0.5, 0.5), rnd(0.4, 0.7), pick([0x9a8a70, 0x7a6a50]), rnd(0.08, 0.15), -9);
  },
  tg_fist(o, a) {
    const t = o.tr, zc = (o.z1 + o.z2) / 2, x = laneX(o.lane);
    if (a < 56 && a > t.aI && Math.random() < 0.5) addPart(x + rnd(-1, 1), 0.05, zc + rnd(-1, 1), 0, 0.2, 0, 0.3, 0x1a1410, rnd(0.18, 0.3), 0);
    if (!t.hit && a <= t.aI) {
      t.hit = true; if (o === TG.fists[0]) { sfx('boulder'); sfx('stomp'); addShake(7); buzz(50); }
      for (let i = 0; i < 26; i++) { const an = rnd(0, PI * 2); addPart(x + Math.cos(an) * 0.8, 0.2, zc + Math.sin(an) * 0.8, Math.cos(an) * rnd(2, 6), rnd(2, 6), Math.sin(an) * rnd(2, 6), rnd(0.5, 0.9), pick([0x9a8a70, 0x7a6a50, 0x5a544a]), rnd(0.08, 0.18), -14); }
    }
  }
});
// ---- the giant's performance ----
const _ta = new THREE.Vector3(), _tb = new THREE.Vector3(), _tq1 = new THREE.Quaternion(), _tq2 = new THREE.Quaternion(), _tdn = new THREE.Vector3(0, -1, 0);
function tgAim(sh, el, tx, ty, tz, k) {   // swing a straight arm from its shoulder toward a world point (k blends from the current pose)
  sh.parent.updateWorldMatrix(true, false); sh.updateWorldMatrix(false, false);
  sh.getWorldPosition(_ta); _tb.set(tx, ty, tz).sub(_ta); const d = _tb.length();
  sh.parent.getWorldQuaternion(_tq1); _tb.applyQuaternion(_tq1.invert()).normalize();
  _tq2.setFromUnitVectors(_tdn, _tb); sh.quaternion.slerp(_tq2, k); el.rotation.set(0, 0, 0);
  sh.scale.y = lerp(1, clamp(d / (3.95 * TG_S), 0.8, 1.7), k);
}
function tgUpdate(dt) {
  if (!TG.on || !TG.R) return;
  const R = TG.R, s = TG.side, d = dist - TG.zA, U = Math.max(15, speed);
  if (dist < TG.zA - 5) { TG.obj.visible = false; return; }
  if (dist > TG.zB + 40) { TG.on = false; TG.obj.visible = false; TG.next = tgNext(TG.zB + 50); return; }
  if (TG.st === 0) { TG.st = 1; bigText('TEPEGÖZ UYANDI!', 1.8); sfx('roar'); addShake(3); }
  // where he is: behind, then overtaking, then keeping pace beside the road; at the end he leaps to the kerb and kneels
  const relC = 22 + 2.5 * Math.sin(d * 0.05);
  let rel = d < 1.5 * U ? -16 : lerp(-16, relC, smooth(clamp((d - 1.5 * U) / (4 * U), 0, 1)));
  const fk = smooth(clamp((dist - (TG.zF - 44)) / 14, 0, 1));
  let gz = lerp(dist + rel, TG.zF + 3, fk), gx = s * lerp(7.4, 7.0, fk);
  TG.obj.visible = true; TG.obj.position.set(gx, 0, zOf(gz));
  // stride (a slow giant gait) with heavy footfalls
  const run = 1 - fk;
  TG.ph += dt * 2 * PI * 0.85 * run;
  const sp = Math.sin(TG.ph), cp = Math.cos(TG.ph);
  if (run > 0.5 && Math.sign(sp) !== Math.sign(TG.lastStep || 1)) { const near = Math.abs(gz - dist) < 60; if (near) { addShake(gz < dist ? 2.2 : 1.4); sfx('stomp'); } for (let i = 0; i < 6; i++) addPart(gx + rnd(-1, 1), 0.2, gz + rnd(-1, 1), rnd(-2, 2), rnd(1, 3), rnd(-2, 2), 0.7, pick([0x9a8a70, 0x7a6a50]), rnd(0.15, 0.3), -6); }
  TG.lastStep = sp;
  // default running pose, turned to look back at the runner over his shoulder
  R.root.rotation.set(0, PI + s * 0.55, 0);
  R.hips.position.y = 3.45 - Math.abs(cp) * 0.22 * run; R.hips.rotation.set(0, sp * 0.12 * run, 0);
  R.torso.rotation.set(0.35 * run, s * 0.45 * run, 0); R.head.rotation.set(-0.25 * run, s * 1.0 * run, 0);
  R.hpL.rotation.set(-0.65 * sp * run, 0, 0.05); R.hpR.rotation.set(0.65 * sp * run, 0, -0.05);
  R.knL.rotation.set((0.4 + 0.6 * Math.max(0, -cp)) * run, 0, 0); R.knR.rotation.set((0.4 + 0.6 * Math.max(0, cp)) * run, 0, 0);
  R.ftL.rotation.set(-0.2 * run, 0, 0); R.ftR.rotation.set(-0.2 * run, 0, 0);
  R.shL.scale.y = 1; R.shR.scale.y = 1;
  R.shL.rotation.set(0.55 * sp * run, 0, -0.15); R.shR.rotation.set(-0.55 * sp * run, 0, 0.15);
  R.elL.rotation.set(-0.7, 0, 0); R.elR.rotation.set(-0.7, 0, 0);
  R.held.visible = false; R.root.position.y = 0;
  R.eye.visible = Math.sin(time * 1.3) > -0.96;
  // attacks: the nearest one ahead decides the pose
  let act = null;
  for (const o of TG.atk) { const a = (o.z1 + o.z2) / 2 - dist; if (o.kind === 'tg_rock' && a < o.tr.aR + 18 && a > o.tr.aR - 6) { act = o; break; } if (o.kind === 'tg_wavevis' && a < o.tr.aS + 15 && a > o.tr.aS - 6) { act = o; break; } }
  if (act && fk < 0.05) {
    const a = (act.z1 + act.z2) / 2 - dist;
    if (act.kind === 'tg_rock') {
      const t = act.tr, w = clamp((t.aR + 18 - a) / 18, 0, 1), f = clamp((t.aR - a) / 6, 0, 1);
      R.root.rotation.y = lerp(PI + s * 0.55, PI + s * PI / 2, smooth(Math.min(1, w * 1.6)) * (1 - f * 0.6));
      R.torso.rotation.set(lerp(0.35, -0.25, w) + f * 0.7, 0, 0); R.head.rotation.set(0, 0, 0);
      R.shR.rotation.set(lerp(-0.4, 2.7, smooth(w)) - f * 3.9, 0, 0.25); R.elR.rotation.set(lerp(-0.7, -1.2, w) + f * 1.1, 0, 0);
      R.held.visible = a > t.aR;
      if (!t.p0 && a <= t.aR) { R.hdR.updateWorldMatrix(true, false); R.held.getWorldPosition(_ta); t.p0 = { x: _ta.x, y: _ta.y, wz: dist - _ta.z }; sfx('whoosh'); }
      if (w > 0.2 && w < 0.3 && !t.roar) { t.roar = true; sfx('grunt'); }
    } else {
      const t = act.tr, w = clamp((t.aS + 15 - a) / 15, 0, 1), up = Math.sin(w * PI);
      R.root.position.y = up * 2.2; R.hips.position.y = 3.45 - (w > 0.85 ? (1 - w) * 6 * 0.4 : 0);
      R.hpL.rotation.x = -0.9 * up; R.hpR.rotation.x = -0.6 * up; R.knL.rotation.x = 1.4 * up; R.knR.rotation.x = 1.2 * up;
      R.shL.rotation.set(-2.6 * up, 0, -0.4); R.shR.rotation.set(-2.6 * up, 0, 0.4);
    }
  }
  if (fk > 0) {   // the finale: he leaps to the kerb, kneels facing the road and brings both fists down
    R.root.rotation.y = lerp(R.root.rotation.y, PI + s * PI / 2, fk);
    R.hips.position.y = lerp(R.hips.position.y, 1.85, fk); R.hips.rotation.set(0, 0, 0);
    R.torso.rotation.set(lerp(R.torso.rotation.x, 0.75, fk), 0, 0); R.head.rotation.set(lerp(0, -0.6, fk), 0, 0);
    R.hpL.rotation.set(lerp(R.hpL.rotation.x, -1.5, fk), 0, 0.1); R.knL.rotation.set(lerp(R.knL.rotation.x, 1.55, fk), 0, 0);
    R.hpR.rotation.set(lerp(R.hpR.rotation.x, 0.25, fk), 0, -0.1); R.knR.rotation.set(lerp(R.knR.rotation.x, 2.1, fk), 0, 0); R.ftR.rotation.set(lerp(0, 0.9, fk), 0, 0);
    const [fa, fb] = TG.fists;
    TG.obj.updateMatrixWorld(true);
    R.shL.getWorldPosition(_ta); const zL = _ta.z; R.shR.getWorldPosition(_ta); const nearL = zL > _ta.z;
    for (const [o, n] of [[fa, nearL ? 'L' : 'R'], [fb, nearL ? 'R' : 'L']]) {
      const a = (o.z1 + o.z2) / 2 - dist, t = o.tr, sh = R['sh' + n], el = R['el' + n];
      const raise = smooth(clamp((t.aI + 22 - a) / 10, 0, 1)), strike = smooth(clamp((t.aI + 5 - a) / 5, 0, 1));
      sh.rotation.set(lerp(sh.rotation.x, 3.0, raise), 0, sh.rotation.z * (1 - raise)); el.rotation.set(lerp(-0.7, -0.2, raise), 0, 0);
      if (strike > 0) tgAim(sh, el, laneX(o.lane), 0.45, zOf((o.z1 + o.z2) / 2), strike);
    }
    if (!TG.end && dist > TG.zF + 9) { TG.end = true; bigText('TEPEGÖZ GERİDE KALDI!', 1.8); sfx('roar'); const pts = 2000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.4); }
  } else TG.end = false;
}
