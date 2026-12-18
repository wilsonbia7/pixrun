/* ===== V17-B · YILDIZ VADİSİ'nin büyük olayı: YILKI GEÇİYOR! The wild grey herd of the valley, startled by a falling star, crosses the
   road at a gallop. Two kinds of crossing: a pair of horses runs across two lanes (the red marks show them; the third lane, the one the
   herd is running towards, stays open: change lanes) and a line of three horses leaps over the road from one side to the other, their
   bellies at head height over every lane (slide). The horses are locked to the runner's arrival like every trap: at the moment the
   runner reaches them they are over their lanes; before that they come in from the steppe, after it they gallop off the other side.
   Dust over the road, a rumble of hooves, a warmer dusk. In the endless run the valley is the loop's last land: the herd crosses between
   the boss and the twin, and only when the twin still fits before the cave behind it (the twin comes first in importance); in the
   story's ninth chapter it comes after the boss.
   ASSET SLOT (yılkı): yvWildHorse(v) rig, YH colours, OBK yv_herd / yv_leap, TRAP_OBJ yv_herdvis / yv_leapvis ===== */
// three wild coats: a grey, a dun with a dark dorsal stripe, a dark bay; no tack, thick manes, long tails
const YH = { coat: [0xa8a6a2, 0xb89a6e, 0x6a4a3a], coat2: [0x8e8c88, 0x9c7e56, 0x54382c], coat3: [0x74726e, 0x7e6444, 0x3e2a22],
  belly: [0xc4c2bc, 0xd2bc96, 0x86685a], mane: [0x2e2c2e, 0x2a201a, 0x1a1412], mane2: [0x4a4644, 0x46342a, 0x2e2420],
  leg: [0x5a5652, 0x3a2e26, 0x241c18], hoof: 0x24201e, muzzle: [0x4a4644, 0x5a4a3c, 0x2e2420], eye: 0x0e0a08 };
const YH_SC = 1.15;   // a little bigger than Kırat: wild, full-grown
// the wild horse shares Kırat's anatomy (built facing −z, metres before scaling): barrel, deep chest, round quarters, an arched neck
function yhBody(m, v) {
  const c = YH.coat[v], c2 = YH.coat2[v], cb = YH.belly[v];
  m.sph(c, 0, 1.0, 0, 0.28, 0.31, 0.74).sph(cb, 0, 0.84, 0.02, 0.22, 0.19, 0.58);
  m.sph(c, 0, 1.04, -0.6, 0.26, 0.31, 0.3).sph(c, 0, 1.08, 0.58, 0.29, 0.33, 0.35);
  for (const s of [-1, 1]) { m.sph(c, s * 0.14, 1.12, 0.62, 0.16, 0.24, 0.26); m.sph(c2, s * 0.13, 1.06, -0.58, 0.14, 0.24, 0.2); }
  m.sph(c, 0, 1.28, -0.42, 0.1, 0.08, 0.22);
  m.box(YH.mane[v], 0, 1.305, 0.05, 0.05, 0.03, 1.05);   // the dark dorsal stripe of the steppe horse
  for (let k = 0; k < 10; k++) {   // a few lighter flecks on the flanks
    const s = k & 1 ? 1 : -1, z = -0.4 + hash(k * 11 + v) * 0.9, y = 0.95 + hash(k * 11 + 5) * 0.2;
    m.sph(cb, s * 0.265, y, z, 0.02, 0.05, 0.07);
  }
}
function yhNeck(m, v) {
  const c = YH.coat[v];
  for (let k = 0; k <= 5; k++) { const t = k / 5; m.sph(c, 0, t * 0.5, -t * 0.34, 0.14 - t * 0.04, 0.21 - t * 0.06, 0.21 - t * 0.07); }
  m.sph(YH.coat2[v], 0, 0.1, -0.13, 0.1, 0.14, 0.12);
  // a heavy, tousled mane that falls on both sides
  for (let k = 0; k < 12; k++) { const t = k / 11, s = k % 3 === 0 ? -1 : 1; m.box(k & 1 ? YH.mane[v] : YH.mane2[v], s * 0.055, 0.14 + t * 0.46, 0.15 - t * 0.39, 0.06, 0.26 - t * 0.08, 0.1, 0.6, 0, -s * 0.36); }
}
function yhHead(m, v) {
  const c = YH.coat[v], mu = YH.muzzle[v];
  m.sph(c, 0, 0.0, -0.06, 0.12, 0.125, 0.14).sph(c, 0, -0.08, 0.0, 0.115, 0.145, 0.12);
  m.sphR(c, 0, -0.17, -0.2, 0.088, 0.098, 0.25, -0.71, 0, 0);
  m.sphR(mu, 0, -0.29, -0.36, 0.083, 0.088, 0.115, -0.71, 0, 0);
  for (const s of [-1, 1]) {
    m.sph(0x1a1412, s * 0.044, -0.31, -0.45, 0.019, 0.025, 0.012);
    m.sph(YH.eye, s * 0.104, -0.03, -0.12, 0.026, 0.032, 0.036).sph(0xf0ece0, s * 0.116, -0.02, -0.135, 0.006, 0.008, 0.008);
    m.cone(6, c, s * 0.05, 0.14, 0.03, 0.038, 0.16, -0.1, 0, s * 0.3).cone(6, YH.coat3[v], s * 0.05, 0.13, 0.01, 0.022, 0.1, -0.1, 0, s * 0.3);   // ears pricked back in the run
  }
  m.box(YH.mane[v], 0, 0.06, -0.15, 0.09, 0.16, 0.03, -0.5, 0, 0.15);   // a shaggy forelock
}
function yhLegU(m, v, front) {
  const c = front ? YH.coat2[v] : YH.coat[v];
  if (front) m.sph(c, 0, -0.04, 0, 0.11, 0.17, 0.13).cyl(8, c, 0, -0.22, 0, 0.075, 0.38).sph(YH.coat3[v], 0, -0.42, 0, 0.06, 0.06, 0.06);
  else m.sph(c, 0, -0.06, 0.02, 0.13, 0.23, 0.17).cyl(8, c, 0, -0.27, 0.03, 0.07, 0.32).sph(YH.coat3[v], 0, -0.44, 0.04, 0.054, 0.06, 0.07);
}
function yhLegL(m, v) {   // dark points: cannon, a feathered fetlock, pastern, hoof
  const l = YH.leg[v];
  m.cyl(6, l, 0, -0.18, 0, 0.045, 0.36).sph(l, 0, -0.37, 0.01, 0.052, 0.05, 0.056).box(YH.mane[v], 0, -0.39, 0.045, 0.055, 0.07, 0.035);
  m.cyl(6, l, 0, -0.43, -0.012, 0.04, 0.08).cyl(8, YH.hoof, 0, -0.475, -0.025, 0.058, 0.06);
}
function yhTail(m, v) { m.cyl(6, YH.coat[v], 0, -0.05, 0.05, 0.055, 0.16, -0.6, 0, 0); for (let k = 0; k < 9; k++) m.box(k & 1 ? YH.mane[v] : YH.mane2[v], (k - 4) * 0.022, -0.42, 0.15 + Math.abs(k - 4) * 0.012, 0.055, 0.7, 0.055, 0.22, 0, (k - 4) * 0.045); }
// the rig: root (faces +z for the road code) › flip › sc › body › neck › head, tail, legs lf/rf/lh/rh › low
function yvWildHorse(v) {
  const part = (k, fn) => makeModel(cached('yh' + v + ':' + k, () => { const m = new MB(); fn(m, v); return m.done(); }), false, MAT.vcOb);
  const root = new THREE.Group(), R = { root }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const flip = J(root, 0, 0, 0); flip.rotation.y = PI;
  R.sc = J(flip, 0, 0, 0); R.sc.scale.setScalar(YH_SC);
  R.body = J(R.sc, 0, 0, 0); R.body.add(part('body', yhBody));
  R.neck = J(R.body, 0, 1.18, -0.72); R.neck.add(part('neck', yhNeck));
  R.head = J(R.neck, 0, 0.5, -0.38); R.head.add(part('head', yhHead));
  R.tail = J(R.body, 0, 1.22, 0.9); R.tail.add(part('tail', yhTail));
  R.legs = [];
  for (const [n, x, y, z, front] of [['lf', -0.13, 0.94, -0.6, 1], ['rf', 0.13, 0.94, -0.6, 1], ['lh', -0.14, 0.96, 0.6, 0], ['rh', 0.14, 0.96, 0.6, 0]]) {
    const u = J(R.body, x, y, z); u.add(part(front ? 'legF' : 'legH', (m, vv) => yhLegU(m, vv, front)));
    const l = J(u, 0, front ? -0.42 : -0.44, front ? 0 : 0.04); l.add(part('legL', yhLegL));
    R[n] = u; u.userData.low = l; u.userData.front = front; R.legs.push(u);
  }
  return R;
}
// gallop with Kırat's stride (stance sweep, swing with the knee folded the right way); tuck: forelegs folded under, hind legs stretched back
function yhPose(R, ph, tuck) {
  horsePose(R, ph / (PI * 2), tuck, 0);
  const g = 1 - tuck;
  R.body.position.y = Math.abs(Math.sin(ph)) * 0.08 * g;
  R.body.rotation.x = Math.sin(ph) * 0.05 * g;
  R.neck.rotation.x = 0.05 + Math.sin(ph + 0.6) * 0.12 * g - tuck * 0.25;   // head stretched forward over the leap
  R.head.rotation.x = Math.sin(ph + 1.2) * 0.08 * g;
  R.tail.rotation.x = -0.5 - Math.sin(ph * 2) * 0.15 - tuck * 0.35;          // the tail streams out behind
  R.tail.rotation.z = Math.sin(ph * 1.3) * 0.12;
}

Object.assign(OBK, {
  yv_herd: { t: 'wall', h1: 2.2, d: 1.6, hw: 1.0, nofit: true },
  yv_leap: { t: 'high', h0: 1.15, h1: 2.5, d: 1.4, hw: 1.3, nofit: true },
  yv_herdvis: { t: 'deco', h1: 0, d: 1.6, hw: 0, nofit: true }, yv_leapvis: { t: 'deco', h1: 0, d: 1.4, hw: 0, nofit: true }
});
['yv_herd', 'yv_leap'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { yv_herd: '↔ SÜRÜNÜN GİTTİĞİ ŞERİDE GEÇ', yv_leap: '↓ ATLARIN ALTINDAN KAY' });
const YH_K = 0.42;   // how far the herd runs sideways for every metre the runner comes closer
function yhGroup(n) {
  const g = new THREE.Group(), H = [];
  for (let i = 0; i < n; i++) { const R = yvWildHorse(i % 3); g.add(R.root); H.push(R); }
  g.userData.H = H; return g;
}
TRAP_OBJ.yv_herdvis = () => yhGroup(2);
TRAP_OBJ.yv_leapvis = () => yhGroup(3);
function yhDust(x, zc, s) { if (Math.random() < 0.6 * FR) addPart(x + rnd(-0.6, 0.6), 0.15, zc + rnd(-0.8, 0.8), -s * rnd(0.5, 2), rnd(0.4, 1.4), rnd(-0.4, 0.4), rnd(0.6, 1.1), pick([0xa49a84, 0x8a8270, 0xc0b49a]), rnd(0.14, 0.26), 0.6); }
// two horses side by side across the blocked lanes, running towards the open one
TRAP_AN.yv_herdvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s, zc = (o.z1 + o.z2) / 2, show = a < 60 && a > -30;
  U.H.forEach((R, i) => {
    R.root.visible = show; if (!show) return;
    const x0 = laneX(t.L[i]), x = x0 + s * a * YH_K;
    R.root.position.set(x - laneX(o.lane), 0, (i ? 0.7 : -0.5)); R.root.rotation.y = -s * PI / 2;
    yhPose(R, time * 11 + i * 1.7, 0);
    if (Math.abs(x) < ROAD_HALF + 8) yhDust(x, zc, s);
  });
  if (!t.cry && a < 40) { t.cry = true; sfx('gallop'); if (chance(0.5)) sfx('neigh'); }
};
// three horses in a line, each over its lane at the moment of arrival, in the top of its leap
TRAP_AN.yv_leapvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s, zc = (o.z1 + o.z2) / 2, show = a < 60 && a > -30;
  U.H.forEach((R, i) => {
    R.root.visible = show; if (!show) return;
    const u = s * a * YH_K + (i - 1) * s * 0.5, x = laneX(i - 1) + u, d = (Math.abs(x) - (ROAD_HALF + 1.5)) / 3;
    // the leap: off the ground from the roadside, highest over the middle of the road, down on the far side
    const air = clamp(1 - d, 0, 1), e = smooth(air), y = e * 0.55;
    R.root.position.set(x - laneX(o.lane), y, (i - 1) * 0.35); R.root.rotation.set(0, -s * PI / 2, 0);
    yhPose(R, time * 11 + i * 1.3, e);
    R.body.rotation.x = (x * s > 0 ? 1 : -1) * 0.22 * e * (air < 1 ? 1 : 0.4);   // nose up on the way up, down on the way down
    if (air < 0.05) yhDust(x, zc, s);
  });
  if (!t.cry && a < 34) { t.cry = true; sfx('neigh'); sfx('gallop'); }
};

const YV_EVENT = {
  intro: 'YILKI GEÇİYOR!', outro: 'SÜRÜ DAĞILDI',
  cry() { sfx('gallop'); sfx('neigh'); sfx('rumble'); },
  sched() { return [['herd', 3.2], ['leap', 5.3], ['herd', 7.4], ['leap', 9.5]]; },
  place(k, lane, zt, th, U, side) {
    const s = chance(0.5) ? 1 : -1;   // the side the horses come from
    if (k === 'herd') {
      const L = [s, 0], open = -s, v = trapAdd('yv_herdvis', 0, zt, th); v.tr = { s, L };
      for (const l of L) { const mk = trapAdd('cr_markvis', l, zt, th); mk.tr = { aI: 2 }; trapAdd('yv_herd', l, zt, th, { vis: v }); }
      return open;
    }
    const v = trapAdd('yv_leapvis', 0, zt, th); v.tr = { s };
    for (const l of [-1, 0, 1]) trapAdd('yv_leap', l, zt, th, { vis: v });
    return rndi(-1, 1);
  },
  step(k, dt) {
    // dust hanging over the steppe, a far line of horses kicking it up, a rumble now and then
    if (Math.random() < 2.2 * k * FR) { const s = chance(0.5) ? 1 : -1; addPart(s * rnd(ROAD_HALF + 3, ROAD_HALF + 20), rnd(0.3, 2.5), dist + rnd(10, 90), -s * rnd(0.5, 2), rnd(0.2, 1), rnd(-0.5, 0.5), rnd(1.5, 2.6), pick([0xa49a84, 0x8a8270, 0xc0b49a]), rnd(0.3, 0.6), 0.15); }
    if (Math.random() < 0.01 * k * FR) { addShake(1.2); sfx('gallop'); }
  },
  light(k) {
    const u = postMat.uniforms;
    SKYH.lerp(_c3.setHex(0xd8a878), 0.35 * k); SKYT.lerp(_c3.setHex(0x3a3468), 0.2 * k);
    u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH);
    scene.fog.near = lerp(scene.fog.near, 14, k * 0.6); scene.fog.far = lerp(scene.fog.far, 115, k * 0.6);
  }
};
K8[8].event = YV_EVENT;

// where the herd may cross: after the boss; in the endless run's last land only if the twin still fits behind it
function yvBioPlan(z0, nb) {
  if ((CR.on && z0 < CR.zB + 5) || TG.on || BIO.on) return false;   // the boss may still be on behind it: the herd is its own stretch
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (BIO.done.has(w) || off < 1150 || off > 2600) return false;
  if ((REALM.ph !== 'off' && z0 < REALM.zX + 30) || (ANKA.ph !== 'off' && z0 < ANKA.z1 + 40) || HORSE.ph !== 'off' || ROPE.ph !== 'off') return false;
  const E = YV_EVENT, U = Math.max(15, speed || 14), sched = E.sched(), last = sched[sched.length - 1][1], len = (last + 3.2) * U + 30, tier = tierFor(z0), th = 8;
  let room = 0;
  if (!stOn() && glLoopEnd(w) && !GLP.done.has(w)) { const D = CRS.golge, gs = D.sched(); room = (gs[gs.length - 1][1] + 2.5) * U + 5 * U + 20; }
  if (z0 + len + room > caveZ0(nb) - 20) return false;
  BIO.done.add(w);
  Object.assign(BIO, { on: true, w, th, E, zA: z0 + 4, zB: z0 + 4 + len, st: 0, U });
  const info = [];
  for (const [k, u] of sched) {
    const zt = BIO.zA + u * U, cl = E.place(k, 0, zt, th, U, 1);
    for (let j = 0; j < 6; j++) addCoin(cl, zt - 2.2 * U + j * 1.5, 0.7);
    info.push({ u, lane: null, cl });
  }
  crGapFill(BIO.zA, U, info, th, tier);
  crFill(BIO.zA + 1.2 * U, BIO.zA + (sched[0][1] - 2.6) * U, tier, th, null, 'mixed');
  crFill(BIO.zA + (last + 2.4) * U, BIO.zB - 0.4 * U, tier, th, null, 'mixed');
  SP.cursor = BIO.zB + 10;
  return true;
}
// the herd is planned before the twin gets its turn at the same stretch of road
function golgePlan(z0, nb) { if (themeAt(z0) === 8 && !stOn() && yvBioPlan(z0, nb)) return true; return golgePlan__v17b(z0, nb); }
function bioPlan(z0, nb) { if (themeAt(z0) === 8) return yvBioPlan(z0, nb); return bioPlan__v17b(z0, nb); }
