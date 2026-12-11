/* ===== v6-F · a creature in every world. The giant's chase becomes a general encounter: a creature takes over a stretch of road
   (two per world: swamp Evren then Albastı, clock tower Karakuş twice, crystal core Yelbegen twice; the forest keeps Tepegöz), keeps
   pace beside it and performs a schedule of attacks. Every attack is an ordinary hitbox placed at spawn (a wall in one lane, a low row
   to jump, a high row to slide under, a low block that falls into a lane) and its picture is a function of the distance still to run,
   so what you see when you arrive is what the hitbox is. A slalom runs while the creature arrives and after its last attack.
   ASSET SLOT (creatures): CRS.<kind>.build() → rig (root + parts in userData), the *_vis trap objects for the row attacks */
const CR = { on: false, kind: null, D: null, R: null, zA: 0, zF: 0, zB: 0, side: 1, atk: [], st: 0, ph: 0, done: new Set(), M: {} };
const CR_SLOTS = { 1: [[800, 'evren'], [1800, 'albasti']], 2: [[800, 'karakus'], [1800, 'karakus']], 3: [[800, 'yelbegen'], [1800, 'yelbegen']] };   // world offsets (m); an encounter must end before the world's gate
const CRS = {};
Object.assign(SFX, {
  hiss() { noise(0.9, { type: 'highpass', freq: 2600, freq2: 4200, vol: 0.2 }); noise(0.5, { type: 'bandpass', freq: 5000, q: 2, vol: 0.08, when: AU.ac.currentTime + 0.3 }); },
  shriek() { tone(880, 0.7, { type: 'sawtooth', vol: 0.05, slide: 1240, attack: 0.05 }); tone(1320, 0.6, { type: 'square', vol: 0.025, slide: 1700 }); noise(0.7, { type: 'bandpass', freq: 3000, freq2: 1800, q: 4, vol: 0.08 }); },
  snap() { noise(0.12, { type: 'lowpass', freq: 1200, vol: 0.4 }); tone(180, 0.16, { type: 'triangle', vol: 0.18, slide: 60 }); }
});
function crMarkObj() { const g = new THREE.Group(), ring = glowObj('v5:dmark', (m) => dangerMark(m, 1.0)), sh = litObj('v5:dshadow', (m) => m.cyl(16, 0x140a08, 0, 0, 0, 1, 0.01), false); ring.position.y = 0.13; sh.position.y = 0.115; g.add(sh, ring); g.userData.ring = ring; g.userData.sh = sh; return g; }
Object.assign(OBK, { cr_markvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true } });
TRAP_OBJ.cr_markvis = crMarkObj;
TRAP_AN.cr_markvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, on = a < 70 && a > (t.aI || 0) - 1;
  U.ring.visible = U.sh.visible = on; if (!on) return;
  const nr = clamp(1 - (a - (t.aI || 0)) / 50, 0, 1), p = 1.15 + 0.1 * Math.sin(time * (8 + nr * 16)); U.ring.scale.set(p, 1, p); const k = 0.3 + 0.9 * nr * nr; U.sh.scale.set(k, 1, k);
};
// a sweep picture: pivot at the creature's side of the road, along the road far away, across it from aS on
function crSweepAn(o, a, onHit) {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1));
  U.piv.rotation.y = (PI / 2) * (1 - e); U.piv.visible = a < t.aS + 30;
  if (!t.hit && e >= 1) { t.hit = true; if (onHit) onHit(o); }
  return e;
}
function crSweepObj(key, build, x) { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(-x, 0, 0); piv.add(makeModel(cached(key, build), true, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; }
// place a chain of segment meshes along a polyline (points [x,y,z] in scene space), spacing d; each looks at the one before it
const _cv = new THREE.Vector3();
function chainAlong(segs, pts, d) {
  let i = 0, acc = 0, pi = 0;
  const pos = (k) => pts[Math.min(k, pts.length - 1)];
  let px = pts[0][0], py = pts[0][1], pz = pts[0][2], prev = null;
  for (const s of segs) {
    let need = i === 0 ? 0 : d;
    while (need > 0 && pi < pts.length - 1) {
      const b = pos(pi + 1), dx = b[0] - px, dy = b[1] - py, dz = b[2] - pz, L = Math.hypot(dx, dy, dz);
      if (L >= need) { const f = need / L; px += dx * f; py += dy * f; pz += dz * f; need = 0; } else { px = b[0]; py = b[1]; pz = b[2]; need -= L; pi++; }
    }
    s.position.set(px, py, pz);
    if (prev) { _cv.set(2 * px - prev.x, 2 * py - prev.y, 2 * pz - prev.z); s.lookAt(_cv); }
    prev = { x: px, y: py, z: pz }; i++; acc += d;
  }
}
function crBez(a, c, b, n, out) { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]]); } return out; }

/* ---- the encounter ---- */
function crEnsure(kind) { if (!CR.M[kind]) { const R = CRS[kind].build(); R.root.visible = false; scene.add(R.root); CR.M[kind] = R; } return CR.M[kind]; }
function crReset() { CR.on = false; CR.atk = []; CR.done.clear(); for (const k in CR.M) CR.M[k].root.visible = false; }
function crPlan(z0, nb) {
  if (CR.on || TG.on) return false;
  const th = themeAt(z0), L = CR_SLOTS[th]; if (!L) return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  for (let i = 0; i < L.length; i++) {
    const id = w * 8 + i; if (CR.done.has(id) || off < L[i][0] || off > L[i][0] + 500) continue;
    CR.done.add(id);
    const kind = L[i][1], D = CRS[kind], U = Math.max(15, speed || 14), tier = tierFor(z0), second = i === 1;
    const sched = D.sched(second), last = sched[sched.length - 1][1], fin = (last + 2.5) * U, len = fin + 4 * U;
    if (z0 + len > nb - 70) { CR.done.delete(id); return false; }
    const R = crEnsure(kind);
    Object.assign(CR, { on: true, kind, D, R, zA: z0 + 4, zF: z0 + 4 + fin, zB: z0 + 4 + len, side: chance(0.5) ? -1 : 1, atk: [], st: 0, ph: 0, end: false, U, th });
    let lastLane = 99; const info = [];
    for (const [k, u] of sched) {
      const zt = CR.zA + u * U;
      const lane = k === 'wall' || k === 'drop' ? pick((k === 'drop' ? [-1, 0, 1] : [CR.side, 0]).filter((l) => l !== lastLane)) : 0;
      if (k === 'wall' || k === 'drop') lastLane = lane;
      D.place(k, lane, zt, th, U);
      const cl = k === 'wall' || k === 'drop' ? pick([-1, 0, 1].filter((l) => l !== lane)) : rndi(-1, 1);
      for (let j = 0; j < 6; j++) addCoin(cl, zt - 2.2 * U + j * 1.5, 0.7);
      info.push({ u, lane: k === 'wall' || k === 'drop' ? lane : null, cl });
    }
    crGapFill(CR.zA, U, info, th, tier);
    clearProps(CR.side, CR.zA - 30, CR.zB + 40, 15);
    crFill(CR.zA + 1.2 * U, CR.zA + (sched[0][1] - 2.6) * U, tier, th, null, 'mixed');
    crFill(CR.zA + (last + 1.8) * U, CR.zB - 0.4 * U, tier, th, null, 'trains');
    SP.cursor = CR.zB + 10;
    return true;
  }
  return false;
}
// (v6g) between two attacks the road is not left bare: two rows of static obstacles (one obstacle each, two from tier 1; a lane is always
// free). Row 1 sits where the next attack's coin line begins and never takes that lane, so the coins show the way through; row 2 keeps
// clear of the coin lane and of the lane the next attack will hit, and has a short coin line of its own in a free lane.
function crGapFill(zA, U, info, th, tier) {
  const lows = OB_KINDS.low[th].filter((k) => OBK[k].t === 'low' && k !== 'meteor' && k !== 'rollog'), highs = OB_KINDS.high[th].filter((k) => OBK[k].t === 'high');
  const put = (lane, z) => addObs(chance(0.6) ? pick(lows) : pick(highs), lane, z, th);
  for (let i = 0; i + 1 < info.length; i++) {
    const nx = info[i + 1], z1 = zA + (info[i].u + 1.0) * U, z2 = zA + (info[i].u + 1.9) * U;
    const r1 = [-1, 0, 1].filter((l) => l !== nx.cl);
    if (tier >= 1) for (const l of r1) put(l, z1); else put(pick(r1), z1);
    let r2 = [-1, 0, 1].filter((l) => l !== nx.cl && l !== nx.lane);
    if (!r2.length) r2 = [-1, 0, 1].filter((l) => l !== nx.cl);
    const F = pick(r2), G = tier >= 1 && r2.length > 1 ? pick(r2.filter((l) => l !== F)) : null;
    put(F, z2); if (G !== null) put(G, z2 + 0.6);
    const cl = pick([-1, 0, 1].filter((l) => l !== F && l !== G));
    for (let j = 0; j < 4; j++) addCoin(cl, z2 - 2.5 + j * 1.5, 0.7);
  }
}
// the creature keeps pace: behind at first, then overtaking, then ahead beside the road
function crRel(d, U) { const relC = 22 + 2.5 * Math.sin(d * 0.05); return d < 1.5 * U ? -18 : lerp(-18, relC, smooth(clamp((d - 1.5 * U) / (4 * U), 0, 1))); }
function crAct(kinds, pre, post) { let best = null, ba = 1e9; for (const o of CR.atk) { if (!kinds.includes(o.kind)) continue; const a = (o.z1 + o.z2) / 2 - dist, s = o.tr.aI ?? o.tr.aS ?? o.tr.aR ?? 0; if (a < s + pre && a > -post && a < ba) { best = o; ba = a; } } return best; }
function crUpdate(dt) {
  if (!CR.on || !CR.R) return;
  const R = CR.R;
  if (dist < CR.zA - 5) { R.root.visible = false; return; }
  if (dist > CR.zB + 40) { CR.on = false; R.root.visible = false; return; }
  if (CR.st === 0) { CR.st = 1; bigText(CR.D.intro, 1.8); CR.D.cry(); addShake(3); }
  R.root.visible = true;
  CR.D.update(R, dt, dist - CR.zA);
  if (!CR.end && dist > CR.zF - 1.5 * CR.U) { CR.end = true; bigText(CR.D.outro, 1.8); CR.D.cry(); const pts = 2000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.4); }
}

/* ==== Evren · the great serpent of the swamp. It swims beside the boardwalk, its coils breaking the surface; it heaves a coil up through
   the boards (jump), throws a loop over the road (slide), and rears up to bite down into a lane (change lanes) ==== */
const EVR = { sc: 0x4a7c40, sc2: 0x36643a, sc3: 0x6c9a4c, belly: 0xd0cc84, belly2: 0xa8ae66, fin: 0x9a3a72, fin2: 0x6e2452, spot: 0xc8ff4a, horn: 0xd8ccae, eye: 0xc8ff4a, gum: 0x6a1a24, tooth: 0xf0ead6 };
const EVR_N = 22, EVR_D = 1.05, EVR_R = (i) => 0.78 * (1 - (i / EVR_N) * 0.7), EVR_HS = 1.45;
function evSeg(r, k) {   // one body segment along +z, radius r
  const m = new MB();
  m.sph(k & 1 ? EVR.sc : EVR.sc2, 0, 0, 0, r, r * 0.88, EVR_D * 0.62);
  m.sph(EVR.belly, 0, -r * 0.5, 0, r * 0.78, r * 0.42, EVR_D * 0.55);
  for (let j = -1; j <= 1; j += 2) m.sph(EVR.sc3, j * r * 0.72, r * 0.18, 0, r * 0.32, r * 0.3, EVR_D * 0.42);   // flank scale rows
  m.cone(5, k & 1 ? EVR.fin : EVR.fin2, 0, r * 1.05, -0.05, r * 0.16, r * 0.75, -0.5, 0, 0);   // dorsal spine
  m.box(EVR.fin2, 0, r * 0.95, 0.12, 0.03, r * 0.5, EVR_D * 0.5, -0.3, 0, 0);   // web between spines
  for (const j of [-1, 1]) m.gsph(EVR.spot, j * r * 0.5, r * 0.62, (k & 1 ? 0.12 : -0.12), r * 0.11);   // the glowing spots along the back
  return m.done();
}
function evHead() {
  const m = new MB();
  m.sph(EVR.sc, 0, 0.05, 0.1, 0.62, 0.5, 0.78).sph(EVR.sc2, 0, 0.22, -0.1, 0.5, 0.36, 0.6);   // skull
  m.box(EVR.sc, 0, 0.06, 0.82, 0.66, 0.3, 0.95, 0.06, 0, 0).box(EVR.sc3, 0, 0.22, 0.75, 0.5, 0.06, 0.8, 0.12, 0, 0);   // snout
  m.box(EVR.gum, 0, -0.1, 0.85, 0.56, 0.06, 0.82);
  for (let k = 0; k < 8; k++) { const z = 0.5 + k * 0.1; for (const s of [-1, 1]) m.cone(5, EVR.tooth, s * 0.24, -0.16, z, 0.03, 0.13, PI, 0, 0); }
  for (const s of [-1, 1]) {
    m.cone(6, EVR.horn, s * 0.3, 0.42, -0.25, 0.09, 0.85, -1.15, 0, -s * 0.35).cone(5, EVR.horn, s * 0.18, 0.38, 0.05, 0.05, 0.35, -0.9, 0, -s * 0.2);   // horns
    m.box(EVR.sc2, s * 0.3, 0.32, 0.48, 0.2, 0.08, 0.32, 0.2, 0, -s * 0.3);   // brow ridge
    m.cyl(5, EVR.belly2, s * 0.3, -0.22, 1.05, 0.025, 0.7, 0.4, 0, s * 0.2);   // barbels
    for (let k = 0; k < 4; k++) m.box(k & 1 ? EVR.fin : EVR.fin2, s * (0.5 + k * 0.05), 0.15 - k * 0.12, -0.35 - k * 0.05, 0.03, 0.55 - k * 0.08, 0.3, 0, 0, s * (0.5 + k * 0.25));   // frill
    m.sph(0x101410, s * 0.12, 0.2, 1.27, 0.04, 0.03, 0.03);   // nostril
  }
  m.gsph(EVR.eye, -0.33, 0.24, 0.5, 0.11).gsph(EVR.eye, 0.33, 0.24, 0.5, 0.11).gsph(EVR.spot, -0.18, 0.52, 0.2, 0.05).gsph(EVR.spot, 0.18, 0.52, 0.2, 0.05).gsph(EVR.spot, 0, 0.5, -0.05, 0.06);
  return m.done();
}
function evJaw() { const m = new MB(); m.box(EVR.sc2, 0, -0.08, 0.42, 0.56, 0.16, 0.86).box(EVR.belly, 0, -0.17, 0.42, 0.46, 0.04, 0.8).box(EVR.gum, 0, 0.0, 0.42, 0.46, 0.04, 0.74); for (let k = 0; k < 7; k++) for (const s of [-1, 1]) m.cone(5, EVR.tooth, s * 0.2, 0.06, 0.12 + k * 0.1, 0.025, 0.11); return m.done(); }
CRS.evren = {
  intro: 'EVREN UYANDI!', outro: 'EVREN GERİDE KALDI!',
  cry() { sfx('hiss'); sfx('rumble'); },
  sched(second) { return second ? [['high', 8], ['wall', 11], ['low', 14], ['wall', 17], ['high', 20]] : [['low', 8], ['wall', 11], ['high', 14], ['wall', 17], ['low', 20]]; },
  build() {
    const root = new THREE.Group(), R = { root, segs: [] };
    R.head = makeModel(cached('ev:head', evHead), true, MAT.vcOb); R.jaw = makeModel(cached('ev:jaw', evJaw), true, MAT.vcOb); R.jaw.position.set(0, -0.12, 0.1); R.head.add(R.jaw); R.head.scale.setScalar(EVR_HS); root.add(R.head);
    for (let i = 0; i < EVR_N; i++) { const b = Math.min(3, Math.floor(i / 6)), r = EVR_R(b * 6 + 2), s = makeModel(cached('ev:seg' + b + (i & 1), () => evSeg(r, i)), true, MAT.vcOb); root.add(s); R.segs.push(s); }
    R.tail = makeModel(cached('ev:tail', () => { const m = new MB(); m.cone(6, EVR.sc2, 0, 0, 0.6, 0.14, 1.4, PI / 2, 0, 0); m.box(EVR.fin, 0, 0, 1.0, 0.03, 0.7, 0.9); return m.done(); }), true, MAT.vcOb); root.add(R.tail);
    return R;
  },
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('ev_bite', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'ev_humpvis' : 'ev_archvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8) }; v.obj.scale.x = CR.side < 0 ? 1 : -1; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'ev_hump' : 'ev_arch', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, sx = s * (ROAD_HALF + 2.5), U = CR.U, t = time;
    let H = [sx, 2.1 + 0.3 * Math.sin(t * 2), dist + crRel(d, U)], open = 0.15 + 0.1 * Math.sin(t * 3), pts = [];
    const bite = crAct(['ev_bite'], 24, 4 + 1.2 * U);
    let anchorZ = null;
    if (bite) {
      const a = (bite.z1 + bite.z2) / 2 - dist, aI = bite.tr.aI, zt = (bite.z1 + bite.z2) / 2, tx = laneX(bite.lane);
      const rear = [s * (ROAD_HALF + 1.8), 4.0 + 0.2 * Math.sin(t * 5), zt + 2.5], hit = [tx, 0.95, zt];
      if (a > aI + 8) { const k = smooth(clamp((aI + 24 - a) / 14, 0, 1)); H = [lerp(H[0], rear[0], k), lerp(H[1], rear[1], k), lerp(H[2], rear[2], k)]; open = lerp(open, 1, k); if (!bite.tr.h && k > 0.3) { bite.tr.h = true; sfx('hiss'); } }
      else if (a > aI) { const k = clamp((aI + 8 - a) / 8, 0, 1) ** 2; H = [lerp(rear[0], hit[0], k), lerp(rear[1], hit[1], k), lerp(rear[2], hit[2], k)]; open = 1; }
      else if (a > -4) { H = [hit[0], hit[1] - 0.05 * Math.sin(t * 20), hit[2]]; open = 0; if (!bite.tr.snap) { bite.tr.snap = true; sfx('snap'); sfx('thud'); addShake(4); buzz(30); for (let i = 0; i < 18; i++) addPart(tx + rnd(-0.6, 0.6), 0.2, zt + rnd(-0.6, 0.6), rnd(-3, 3), rnd(2, 5), rnd(-3, 3), rnd(0.5, 0.9), pick([SW.plank, SW.plank2, SW.slime]), rnd(0.07, 0.14), -14); } }
      else { const k = smooth(clamp((-4 - a) / (1.2 * U), 0, 1)); H = [lerp(hit[0], H[0], k), lerp(hit[1], H[1], k), lerp(hit[2], H[2], k)]; open = 0.3; }
      anchorZ = zt - 3.5;
      crBez(H, [lerp(H[0], sx, 0.35), Math.max(H[1], 0.6) + 3.0, H[2] - 1.5], [sx, -0.35, anchorZ], 14, pts);
    } else pts.push(H, [sx, H[1] - 0.5, H[2] - 1.2], [sx, H[1] - 1.3, H[2] - 2.4], [sx, 0.2, H[2] - 3.8]);
    const z0 = pts[pts.length - 1][2];
    for (let i = 1; i < EVR_N + 4; i++) { const ph = t * 1.7 - i * 0.42; pts.push([sx + s * 0.6 * Math.sin(t * 2.4 - i * 0.55), -0.35 + 1.2 * Math.max(0, Math.sin(ph)), z0 - i * EVR_D]); }
    const segs = [R.head, ...R.segs, R.tail];
    chainAlong(segs, pts.map((p) => [p[0], p[1], zOf(p[2])]), EVR_D);
    R.head.lookAt(_cv.set(2 * R.head.position.x - R.segs[0].position.x, 2 * R.head.position.y - R.segs[0].position.y, 2 * R.head.position.z - R.segs[0].position.z));
    R.jaw.rotation.x = 0.7 * open;
    if (Math.random() < 0.25 * FR) { const sg = R.segs[rndi(0, EVR_N - 1)]; if (Math.abs(sg.position.y) < 0.2) addPart(sg.position.x, 0.05, dist - sg.position.z, rnd(-0.5, 0.5), rnd(0.8, 1.6), rnd(-0.5, 0.5), 0.5, pick([SW.water2, SW.slime, 0x8ab0a0]), rnd(0.06, 0.11), -6); }
  }
};
// the coils across the road: lying across the boardwalk (low), arching over it (high); both rise out of the water as you near
function evCoil(high) {
  const m = new MB(), pts = [];
  for (let x = -8; x <= 8.01; x += 0.62) {
    const ax = Math.abs(x);
    const y = high ? (ax <= 4.8 ? 1.6 + 0.12 * (1 - (x / 4.8) ** 2) : 1.6 * Math.cos(Math.min(PI / 2 + 0.5, ((ax - 4.8) / 3.2) * PI / 2))) : (ax < 5.4 ? 0.44 + 0.04 * Math.cos(x) : 0.44 - (ax - 5.4) * 0.45);
    pts.push([x, y]);
  }
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i], n = pts[Math.min(pts.length - 1, i + 1)], p = pts[Math.max(0, i - 1)], ang = Math.atan2(n[1] - p[1], n[0] - p[0]), r = high ? 0.42 : 0.43;
    if (y < -0.6) continue;
    m.sphR(i & 1 ? EVR.sc : EVR.sc2, x, y, 0, 0.5, r, r * 0.92, 0, 0, ang);
    m.sphR(EVR.belly, x + Math.sin(ang) * r * 0.5, y - Math.cos(ang) * r * 0.5, 0, 0.42, r * 0.4, r * 0.75, 0, 0, ang);
    if (i % 2 === 0) m.cone(5, i % 4 ? EVR.fin : EVR.fin2, x - Math.sin(ang) * r, y + Math.cos(ang) * r, 0, 0.06, 0.32, 0, 0, ang);
  }
  return m.done();
}
Object.assign(OBK, {
  ev_bite: { t: 'wall', h1: 9, d: 2.0, hw: 1.05, nofit: true }, ev_hump: { t: 'low', h1: 0.9, d: 1.1, hw: 1.3, nofit: true }, ev_arch: { t: 'high', h0: 1.15, h1: 2.6, d: 1.0, hw: 1.3, nofit: true },
  ev_humpvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, ev_archvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['ev_bite', 'ev_hump', 'ev_arch'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { ev_bite: '↔ ISIRIKTAN KAÇ', ev_hump: '↑ GÖVDE KABARIYOR · ZIPLA', ev_arch: '↓ GÖVDENİN ALTINDAN KAY' });
for (const [k, hi] of [['ev_humpvis', false], ['ev_archvis', true]]) {
  TRAP_OBJ[k] = () => { const g = new THREE.Group(), c = makeModel(cached('ev:coil' + (hi ? 'H' : 'L'), () => evCoil(hi)), true, MAT.vcOb); g.add(c); g.userData.c = c; return g; };
  TRAP_AN[k] = (o, a) => {
    const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 10, 0, 1)) : 0;
    U.c.visible = a < t.aS + 30 && out < 1;
    U.c.position.set(0.5 * Math.sin(time * 1.5 + o.z1), (hi ? -3.2 : -1.3) * (1 - e) - out * 2.5, 0);
    if (e > 0.05 && e < 0.98 && Math.random() < 0.7 * FR) addPart(rnd(-ROAD_HALF - 2, ROAD_HALF + 2), 0.15, (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), rnd(-1, 1), rnd(1.5, 4), rnd(-0.5, 0.5), rnd(0.5, 0.8), pick([SW.water2, SW.slime, SW.plank2]), rnd(0.06, 0.13), -12);
    if (!t.up && e > 0.5) { t.up = true; sfx('splash'); sfx('hiss'); addShake(2.5); }
  };
}

/* ==== Albastı · the fog hag. Tall and gaunt in a tattered robe, hair to the water, a pale long face with red eyes; she floats ahead in
   her own fog, lashes her hair across the road at the ankles (jump), sweeps both arms across at head height (slide) and drives a
   clawed hand down into a lane (change lanes). Her arm over a nearer lane passes high, above a runner ==== */
const AB_S = 1.5, AB = { wisp: 0x9adcc0, skin: 0xe4dcd0, skinD: 0xb8b0a0, robe: 0x8a9088, robe2: 0xa4a8a0, robe3: 0x5e645c, hair: 0xc8c6be, hair2: 0x9a9890, hair3: 0xe0ded6, claw: 0x1a1618, eye: 0xff3020, mouth: 0x1a0a0c };
function abPart(key, fn) { return makeModel(cached('ab:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
CRS.albasti = {
  intro: 'ALBASTI GELİYOR!', outro: 'ALBASTI SİSE KARIŞTI!',
  cry() { sfx('shriek'); },
  sched() { return [['low', 8], ['wall', 11], ['high', 14], ['wall', 17], ['low', 20], ['high', 23]]; },
  build() {
    const root = new THREE.Group(), R = { root }, J = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
    R.body = J(root, 0, 0, 0);
    R.body.add(abPart('robe', (m) => {
      m.cone(12, AB.robe, 0, 1.6, 0, 1.05, 3.2).cone(12, AB.robe2, 0, 2.3, 0.05, 0.75, 1.9);
      for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; m.box(k & 1 ? AB.robe3 : AB.robe, Math.cos(a) * 0.98, 0.15 - hash(k + 40) * 0.5, Math.sin(a) * 0.98, 0.32, 0.6 + hash(k + 41) * 0.7, 0.06, 0, -a + PI / 2, (hash(k) - 0.5) * 0.4); }   // the tattered hem
      m.sph(AB.robe2, 0, 3.15, -0.05, 0.62, 0.42, 0.42);   // shoulders
      m.beam(0x5a4a40, [-0.5, 3.1, 0.3], [0.45, 2.2, 0.55], 0.04).beam(0x5a4a40, [0.5, 3.1, 0.3], [-0.4, 2.0, 0.58], 0.035);   // cords
      for (let k = 0; k < 5; k++) m.sph(0xd8d0b4, -0.3 + k * 0.15, 2.85 - Math.abs(k - 2) * 0.06, 0.42, 0.05, 0.06, 0.04);   // a necklace of knuckle bones
    }));
    R.head = J(R.body, 0, 3.45, 0.1);
    R.head.add(abPart('head', (m) => {
      m.sph(AB.skin, 0, 0.3, 0, 0.32, 0.42, 0.34).box(AB.skin, 0, -0.08, 0.12, 0.22, 0.3, 0.2, 0.25, 0, 0);   // long face, long chin
      m.sph(0x1a1418, -0.12, 0.38, 0.27, 0.09, 0.08, 0.05).sph(0x1a1418, 0.12, 0.38, 0.27, 0.09, 0.08, 0.05);   // sockets
      m.cone(5, AB.skinD, 0, 0.26, 0.36, 0.05, 0.3, PI / 2 + 0.3, 0, 0);   // hooked nose
      m.box(AB.mouth, 0, 0.06, 0.28, 0.14, 0.05, 0.04);
      m.sph(AB.skinD, -0.22, 0.2, 0.2, 0.06, 0.12, 0.06).sph(AB.skinD, 0.22, 0.2, 0.2, 0.06, 0.12, 0.06);   // hollow cheeks
      for (let k = 0; k < 22; k++) { const a = -1.4 + (k / 21) * 2.8; m.box([AB.hair, AB.hair2, AB.hair3][k % 3], Math.sin(a) * 0.3, -0.6, -0.12 + Math.cos(a) * -0.18, 0.07, 2.2 + hash(k + 60) * 0.6, 0.05, (hash(k + 61) - 0.5) * 0.2, 0, Math.sin(a) * 0.15); }   // hair to the waist
      m.sph(AB.hair2, 0, 0.55, -0.05, 0.36, 0.22, 0.38);
    }));
    R.eyes = glowObj('ab:eyes', (m) => m.gsph(AB.eye, -0.12, 0.38, 0.3, 0.07).gsph(AB.eye, 0.12, 0.38, 0.3, 0.07)); R.head.add(R.eyes);
    R.glowHair = glowObj('ab:glowhair', (m) => { for (let k = 0; k < 7; k++) { const a = -1.2 + (k / 6) * 2.4; m.gbox(AB.wisp, Math.sin(a) * 0.32, -0.7, -0.14 + Math.cos(a) * -0.18, 0.03, 2.4, 0.03, (hash(k + 61) - 0.5) * 0.2, 0, Math.sin(a) * 0.15); } }); R.head.add(R.glowHair);
    R.wisps = []; for (let k = 0; k < 4; k++) { const w = glowObj('ab:wisp', (m) => m.gsph(AB.wisp, 0, 0, 0, 0.12).gsph(0xe8fff4, 0, 0, 0, 0.06)); root.add(w); R.wisps.push(w); }
    R.hair = J(R.body, 0, 3.0, -0.25);
    R.hair.add(abPart('hairback', (m) => { for (let k = 0; k < 18; k++) { const x = -0.5 + (k / 17) * 1.0; m.box([AB.hair, AB.hair2, AB.hair3][k % 3], x, -1.7, -hash(k + 70) * 0.25, 0.08, 3.6 + hash(k + 71) * 0.8, 0.05, -0.12, 0, x * 0.2); } }));
    const arm = (s) => {
      const sh = J(R.body, s * 0.62, 3.2, 0.05);
      sh.add(abPart('uarm', (m) => { m.cyl(8, AB.robe2, 0, -0.5, 0, 0.16, 1.0).cyl(8, AB.skinD, 0, -1.2, 0, 0.09, 0.6); for (let k = 0; k < 4; k++) m.box(AB.robe3, (hash(k + 80) - 0.5) * 0.2, -0.9 - k * 0.12, 0.1, 0.12, 0.35, 0.04); }));
      const el = J(sh, 0, -1.5, 0); el.add(abPart('farm', (m) => { m.cyl(8, AB.skin, 0, -0.7, 0, 0.085, 1.4).sph(AB.skinD, 0, 0, 0, 0.1, 0.1, 0.1); }));
      const hd = J(el, 0, -1.45, 0); hd.add(abPart('hand', (m) => { m.box(AB.skin, 0, -0.08, 0, 0.18, 0.16, 0.08); for (let k = 0; k < 4; k++) { const x = -0.07 + k * 0.047; m.cyl(5, AB.skinD, x, -0.3, 0.02, 0.02, 0.28).cone(5, AB.claw, x, -0.52, 0.03, 0.022, 0.2, PI, 0, 0); } m.cone(5, AB.claw, 0.11, -0.3, 0.06, 0.02, 0.18, PI, 0, -0.5); }));
      return [sh, el, hd];
    };
    [R.shL, R.elL, R.hdL] = arm(-1); [R.shR, R.elR, R.hdR] = arm(1);
    root.scale.setScalar(AB_S); return R;
  },
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('ab_claw', lane, zt, th); o.tr = { aI: v.tr.aI }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'ab_hairvis' : 'ab_reachvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8) }; v.obj.scale.x = CR.side < 0 ? 1 : -1; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'ab_hair' : 'ab_reach', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, t = time;
    let x = s * (ROAD_HALF + 2.7), y = 0.6 + 0.25 * Math.sin(t * 1.6), z = dist + crRel(d, U), lean = 0, shriek = 0;
    R.shL.rotation.set(0.25 + 0.1 * Math.sin(t * 1.3), 0, -0.25); R.shR.rotation.set(0.25 + 0.1 * Math.sin(t * 1.3 + 1), 0, 0.25); R.elL.rotation.set(-0.5, 0, 0); R.elR.rotation.set(-0.5, 0, 0);
    R.shL.scale.y = R.shR.scale.y = 1;
    const claw = crAct(['ab_claw'], 22, 4 + U), sw = crAct(['ab_hairvis', 'ab_reachvis'], 26, 2 + 0.8 * U);
    R.root.position.set(x, y, zOf(z));
    if (claw) {
      const a = (claw.z1 + claw.z2) / 2 - dist, aI = claw.tr.aI, zt = (claw.z1 + claw.z2) / 2, k = smooth(clamp((aI + 22 - a) / 14, 0, 1)), back = a < -4 ? smooth(clamp((-4 - a) / U, 0, 1)) : 0, w = k * (1 - back);
      x = lerp(x, s * (ROAD_HALF + 2.3), w); z = lerp(z, zt + 1.6, w); y = lerp(y, 0.8, w); lean = w; shriek = a > aI - 2 && a < aI + 10 ? 1 : 0;
      R.root.position.set(x, y, zOf(z));
      const near = s > 0 ? 'L' : 'R', sh = R['sh' + near], el = R['el' + near], strike = smooth(clamp((aI + 6 - a) / 6, 0, 1)) * (1 - back);
      sh.rotation.set(lerp(0.25, -2.2, k * (1 - strike)), 0, 0);
      if (strike > 0) tgAimAb(sh, el, laneX(claw.lane), 0.35, zOf(zt), strike);
      if (!claw.tr.done && a <= aI) { claw.tr.done = true; sfx('thud'); sfx('snap'); addShake(3.5); buzz(25); for (let i = 0; i < 14; i++) addPart(laneX(claw.lane) + rnd(-0.5, 0.5), 0.2, zt + rnd(-0.5, 0.5), rnd(-2.5, 2.5), rnd(1.5, 4), rnd(-2.5, 2.5), rnd(0.5, 0.8), pick([SW.plank, SW.plank2, 0xc8c8c0]), rnd(0.06, 0.12), -12); }
    }
    if (sw) {
      const a = (sw.z1 + sw.z2) / 2 - dist, aS = sw.tr.aS, k = smooth(clamp((aS + 26 - a) / 12, 0, 1)) * (1 - smooth(clamp((-2 - a) / (0.8 * U), 0, 1))), e = smooth(clamp((aS + 16 - a) / 16, 0, 1));
      x = lerp(x, s * (ROAD_HALF + 2.6), k); z = lerp(z, (sw.z1 + sw.z2) / 2 + 0.8, k); lean = Math.max(lean, k); R.root.position.set(x, y, zOf(z));
      if (sw.kind === 'ab_reachvis') { R.shL.rotation.set(lerp(0.25, -1.5, k), 0, -s * e * 0.6); R.shR.rotation.set(lerp(0.25, -1.5, k), 0, -s * e * 0.6); }
      else R.hair.rotation.z = s * e * 0.9 * k;
      if (e > 0.1 && e < 0.9) shriek = 1;
      if (!sw.tr.cry && k > 0.4) { sw.tr.cry = true; sfx('shriek'); }
    } else R.hair.rotation.z = Math.sin(t * 1.1) * 0.08;
    R.root.rotation.set(0, -s * (0.55 + lean * 0.5), 0);
    R.body.rotation.set(0.12 * lean + 0.04 * Math.sin(t * 1.6), 0, s * 0.18 * lean);
    R.head.rotation.set(-0.1 + 0.05 * Math.sin(t * 2.2) - shriek * 0.25, 0, Math.sin(t * 25) * 0.04 * shriek);
    R.eyes.scale.setScalar(1 + 0.5 * shriek + 0.15 * Math.sin(t * 7));
    R.wisps.forEach((w, i) => { const a = t * (0.9 + i * 0.2) + i * PI / 2; w.position.set(Math.cos(a) * 1.2, 1.4 + i * 0.5 + 0.3 * Math.sin(t * 2 + i), Math.sin(a) * 1.2); w.scale.setScalar(0.8 + 0.3 * Math.sin(t * 5 + i)); });
    if (Math.random() < 0.9 * FR) addPart(x + rnd(-1.6, 1.6), rnd(0.1, 1.6), z + rnd(-1.5, 1.5), rnd(-0.3, 0.3), rnd(0.05, 0.3), rnd(-0.3, 0.3), rnd(1.2, 2.0), pick([0x9aa49c, 0x7a8a84, 0xb4bcb4]), rnd(0.25, 0.45), 0.1);   // her fog
  }
};
function tgAimAb(sh, el, tx, ty, tz, k) {   // the same straight-arm aim as the giant's, for a figure of her proportions
  sh.parent.updateWorldMatrix(true, false); sh.updateWorldMatrix(false, false);
  sh.getWorldPosition(_ta); _tb.set(tx, ty, tz).sub(_ta); const d = _tb.length();
  sh.parent.getWorldQuaternion(_tq1); _tb.applyQuaternion(_tq1.invert()).normalize();
  _tq2.setFromUnitVectors(_tdn, _tb); sh.quaternion.slerp(_tq2, k); el.rotation.set(0, 0, 0);
  sh.scale.y = lerp(1, clamp(d / (3.6 * AB_S), 0.6, 3.2), k);
}
function abHair() {   // a hank of hair along +x, whipping across at ankle height
  const m = new MB();
  for (let k = 0; k < 9; k++) { const y = 0.24 + (k % 3) * 0.2, z = -0.3 + (k / 8) * 0.6; for (let i = 0; i < 6; i++) { const x = 0.6 + i * 1.9; m.box([AB.hair, AB.hair2, AB.hair3][(k + i) % 3], x, y + Math.sin(i * 1.3 + k) * 0.08, z + Math.sin(i * 0.9 + k * 2) * 0.12, 2.0, 0.06, 0.05, 0, (hash(k * 7 + i) - 0.5) * 0.12, Math.sin(i + k) * 0.05); } }
  m.sph(AB.hair2, 0.2, 0.45, 0, 0.5, 0.35, 0.45);
  return m.done();
}
function abReach() {   // both arms, side by side, along +x at head height, the claws at the far end
  const m = new MB();
  for (const [z, y] of [[-0.3, 1.38], [0.3, 1.44]]) {
    m.cylX(8, AB.robe2, 1.0, y, z, 0.17, 2.0).cylX(8, AB.skin, 5.4, y, z, 0.1, 7.0).sph(AB.skinD, 2.1, y, z, 0.12, 0.12, 0.12);
    for (let k = 0; k < 9; k++) m.box(k & 1 ? AB.robe3 : AB.robe, 2.4 + k * 0.7, y - 0.17, z, 0.5, 0.12, 0.05, 0, 0, (hash(k + 90) - 0.5) * 0.3);   // rags hanging from the sleeve
    m.box(AB.skin, 9.0, y, z, 0.24, 0.12, 0.2);
    for (let k = 0; k < 4; k++) m.cylX(5, AB.skinD, 9.3, y - 0.02, z - 0.08 + k * 0.05, 0.02, 0.4).cone(5, AB.claw, 9.62, y - 0.06, z - 0.08 + k * 0.05, 0.022, 0.24, 0, 0, -PI / 2 - 0.4);
    for (let k = 0; k < 5; k++) m.box(AB.robe3, 0.6 + k * 0.35, y - 0.24, z, 0.25, 0.3, 0.04, 0, 0, 0.2);
  }
  return m.done();
}
const AB_X = ROAD_HALF + 1.9;
Object.assign(OBK, {
  ab_claw: { t: 'wall', h1: 9, d: 1.6, hw: 1.0, nofit: true }, ab_hair: { t: 'low', h1: 0.85, d: 0.9, hw: 1.3, nofit: true }, ab_reach: { t: 'high', h0: 1.15, h1: 2.4, d: 0.9, hw: 1.3, nofit: true },
  ab_hairvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, ab_reachvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['ab_claw', 'ab_hair', 'ab_reach'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { ab_claw: '↔ PENÇEDEN KAÇ', ab_hair: '↑ SAÇLAR SAVRULUYOR · ZIPLA', ab_reach: '↓ KOLLARIN ALTINDAN KAY' });
TRAP_OBJ.ab_hairvis = () => crSweepObj('ab:hairsweep', abHair, AB_X);
TRAP_OBJ.ab_reachvis = () => crSweepObj('ab:reachsweep', abReach, AB_X);
TRAP_AN.ab_hairvis = (o, a) => { const e = crSweepAn(o, a, () => { sfx('swing'); addShake(1.5); }); o.obj.userData.piv.position.y = 0.04 * Math.sin(time * 14) * (1 - e); };
TRAP_AN.ab_reachvis = (o, a) => { crSweepAn(o, a, () => { sfx('swing'); addShake(1.5); }); };
