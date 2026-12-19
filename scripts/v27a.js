/* ===== v27a · HALKA MEYDAN: the boss stands in the middle, the hero runs round him
   In a boss fight the straight road folds into a ring. The boss stands at its centre; the hero stands on a track round him and
   can run all the way round (a swipe left or right is still one lane: 36 lanes make the outer ring, 22 the inner one). The boss
   turns to face him between his attacks, so running round is a way out of a blow that is coming, not a hiding place.
   Up (a jump) also steps onto the INNER RING (closer: his attacks come sooner, but blows to the weak point hit ×1,3); down (a
   roll) steps back onto the OUTER RING. From the second stage on he may set the ring you stand on alight (YANAN HALKA): change
   rings, or be in the air when it burns.
   How: the fight's logic stays the old flat one (lanes, the boss 15 m in front at the same lane numbers); the picture is bent in
   the vertex shader (like the corkscrew road): every point is turned round the ring's centre by its distance across the road,
   and the boss and what is close to him turn as one body. When the hero has run more than a lane from the boss and nothing is
   in the air, the fight's frame is moved under him (the hero back to lane 0, the boss turned the same amount, which he then
   walks back: he turns to face you). The world is hidden while the ring is up; the ring has its own floor, tracks and stones.
   ASSET SLOT (ring arena): rgBuild() (floor, tracks, curb, standing stones, braziers), rgFire() (the burning ring). ===== */

const RG_RO = 36 * LANE / (2 * PI), RG_RI = 22 * LANE / (2 * PI), RG_MAXL = 9;
const RG = { on: false, s: 0, xr: 0, rh: RG_RO, inner: false, oL: 0, g: null, gO: null, gI: null, blob: null, fire: null, shd: [], innerHint: false, n: 0 };
U.uRgA = { value: new THREE.Vector4(0, 0, -RG_RO, RG_RO) };   // on (0..1), the view's x, the ring's centre z, the hero's ring radius
U.uRgB = { value: new THREE.Vector4(0, -RG_RO, 0, 0) };       // the boss's root x, z and his turn
ARN_HINT.ringfire = 'HALKAN YANIYOR: HALKA DEĞİŞTİR!';

const RING_GLSL = `
#ifndef RG_SKIP
if (uRgA.x > 0.001) {
  vec4 rp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  rp = instanceMatrix * rp;
  #endif
  rp = modelMatrix * rp;
  float rgh = uRgA.w, rgo = rp.z - uRgA.z, rgt = (rp.x - uRgA.y) / max(rgo, rgh);
  vec3 rgp = vec3(uRgA.y + rgo * sin(rgt), rp.y, uRgA.z + rgo * cos(rgt));
  float rgb = uRgB.z, rgc = cos(rgb), rgs = sin(rgb), rgr = uRgB.y - uRgA.z;
  vec2 rgd = rp.xz - uRgB.xy;
  vec3 rgq = vec3(uRgA.y + rgr * sin(rgb) + rgd.x * rgc + rgd.y * rgs, rp.y, uRgA.z + rgr * cos(rgb) - rgd.x * rgs + rgd.y * rgc);
  rgp = mix(rgq, rgp, smoothstep(4.5, 8.0, abs(rp.z - uRgB.y)));
  rp.xyz = mix(rp.xyz, rgp, uRgA.x);
  mvPosition = viewMatrix * rp;
  gl_Position = projectionMatrix * mvPosition;
}
#endif`;
function ringPatch(sh) {
  sh.uniforms.uRgA = U.uRgA; sh.uniforms.uRgB = U.uRgB;
  sh.vertexShader = 'uniform vec4 uRgA;\nuniform vec4 uRgB;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifndef DEPTH_PACKING\n' + RING_GLSL + '\n#endif');
}
// the ring runs first (right after the projection), then the corkscrew and the road's bend work on what it made
function bendPatch(sh) { bendPatch__v37(sh); ringPatch(sh); }

/* ---- the same bend for points (taps, labels over the boss) ---- */
function rgSmooth(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function rgBoss() { const R = ARN.on ? arnRig() : null; const p = R && R.root ? R.root.position : null; return p ? { x: p.x, z: p.z } : { x: ARN.bx, z: arnBz() }; }
function rgMapPt(x, y, z) {
  const s = RG.s; if (!(s > 0)) return null;
  const A = U.uRgA.value, B = U.uRgB.value, rh = A.w, cz = A.z, xr = A.y, rho = z - cz, th = (x - xr) / Math.max(rho, rh);
  let px = xr + rho * Math.sin(th), pz = cz + rho * Math.cos(th);
  const tb = B.z, cb = Math.cos(tb), sb = Math.sin(tb), rb = B.y - cz, dx = x - B.x, dz = z - B.y;
  const qx = xr + rb * Math.sin(tb) + dx * cb + dz * sb, qz = cz + rb * Math.cos(tb) - dx * sb + dz * cb, w = rgSmooth(4.5, 8, Math.abs(z - B.y));
  px = lerp(qx, px, w); pz = lerp(qz, pz, w);
  return [lerp(x, px, A.x), y, lerp(z, pz, A.x)];
}
function toScreen(x, y, z) { const m = rgMapPt(x, y, z); return m ? toScreen__v37(m[0], m[1], m[2]) : toScreen__v37(x, y, z); }
function rgUniforms() {
  const b = rgBoss(), A = U.uRgA.value, B = U.uRgB.value;
  A.set(RG.s, RG.xr, -RG.rh, RG.rh); B.set(b.x, b.z, (b.x - RG.xr) / RG.rh, 0);
}

/* ---- the boss's frame: the boss stands where the flat fight wants him, only nearer when the hero steps in ---- */
function arnBz() { return RG.on ? -RG.rh + ARN.bzo : arnBz__v37(); }

/* ---- the ring's own ground (drawn as it is: these materials skip the bend) ---- */
function rgMats() {
  if (RG.mL) return;
  RG.mL = toon({ vertexColors: true }, { RG_SKIP: '' });
  RG.mG = curveMat(new THREE.MeshBasicMaterial({ vertexColors: true }), { GLOW_A: '1.0', RG_SKIP: '' });
}
function rgObj(fn, shadow) {
  rgMats(); const m = new MB(); fn(m); const d = m.done(), g = new THREE.Group();
  if (d.lit) { const me = new THREE.Mesh(d.lit, RG.mL); me.receiveShadow = true; me.castShadow = !!shadow; g.add(me); }
  if (d.glow) g.add(new THREE.Mesh(d.glow, RG.mG));
  noCull(g); return g;
}
// one stone of a track: a slab across the ring, one lane wide
function rgTrack(m, R, n, c0, c1, rune, edge) {
  const da = (2 * PI) / n, w = R * da;
  for (let k = 0; k < n; k++) {
    const a = k * da, s = Math.sin(a), c = Math.cos(a);
    m.box(k & 1 ? c0 : c1, s * R, 0.0, c * R, w * 0.94, 0.08, 2.1, 0, a, 0);
    const b = a + da / 2;   // the seam between two lanes glows faintly
    m.gbox(rune, Math.sin(b) * R, 0.05, Math.cos(b) * R, 0.045, 0.02, 1.2, 0, b, 0);
    for (const e of [-1.12, 1.12]) m.gbox(edge, s * (R + e), 0.05, c * (R + e), w * 0.9, 0.02, 0.06, 0, a, 0);   // the track's edges
    if (k % 3 === 0) m.gbox(rune, s * (R + 1.5), 0.05, c * (R + 1.5), 0.32, 0.02, 0.12, 0, a, 0);
  }
}
function rgBuild() {
  if (RG.g) return RG.g;
  const g = new THREE.Group(), gO = new THREE.Group(), gI = new THREE.Group();
  gO.add(rgObj((m) => {
    m.cyl(24, 0x463c32, 0, -0.07, 0, 25, 0.1);                       // the earth
    m.cyl(24, 0x4a4036, 0, -0.03, 0, 6.2, 0.06);                     // the boss's floor
    m.cyl(24, 0x544a3e, 0, -0.01, 0, 5.4, 0.06);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * PI * 2, r = 11.95; m.box(k & 1 ? 0x463c32 : 0x40372e, Math.sin(a) * r, -0.015, Math.cos(a) * r, 2.9, 0.04, 3.2, 0, a, 0); }
    rgTrack(m, RG_RO, 36, 0x9a8c76, 0x8e806a, 0x9a5a26, 0xb0702e);
    for (let k = 0; k < 48; k++) { const a = (k / 48) * PI * 2, r = 17.3; m.box(k & 1 ? 0x6a5e50 : 0x7a6c5c, Math.sin(a) * r, 0.1, Math.cos(a) * r, 2.2, 0.2, 0.45, 0, a, 0); }   // the curb
    for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + PI / 8, r = 18.6, x = Math.sin(a) * r, z = Math.cos(a) * r; m.cyl(6, 0x2a2622, x, 0.5, z, 0.14, 1.0); m.cyl(8, 0x3a3430, x, 1.05, z, 0.5, 0.22); }
  }));
  // the standing stones, a carved face each (balbal): one by one, so that they can rise one after another
  RG.stones = [];
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * PI * 2 + 0.1, r = 20.5, h = 2.6 + (k % 3) * 0.8;
    const st = rgObj((m) => {
      m.box(0x5a5048, 0, h / 2, 0, 1.1, h, 0.75, 0, 0, k & 1 ? 0.05 : -0.04);
      m.box(0x6c6258, 0, h + 0.13, 0, 0.85, 0.26, 0.6, 0, 0, 0);
      m.box(0x2a2420, 0, h * 0.62, -0.38, 0.44, 0.44, 0.06, 0, 0, 0);
    });
    st.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); st.rotation.y = a; st.userData.a = a; gO.add(st); RG.stones.push(st);
  }
  RG.fires = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * PI * 2 + PI / 8, f = rgObj((m) => { m.gsph(0xff8a2a, 0, 0, 0, 0.4); m.gsph(0xffd060, 0, -0.05, 0, 0.22); });
    f.position.set(Math.sin(a) * 18.6, 1.5, Math.cos(a) * 18.6); gO.add(f); RG.fires.push(f);
  }
  gI.add(rgObj((m) => rgTrack(m, RG_RI, 22, 0x8a7c68, 0x80725e, 0x8a5024, 0x9a6028)));
  // a dark pool of shade under the boss (his own shadow would fall where the flat fight has him)
  RG.blob = rgObj((m) => { m.cyl(24, 0x1e1a16, 0, 0.012, 0, 3.4, 0.01); m.cyl(24, 0x16120f, 0, 0.018, 0, 2.2, 0.01); });
  // the burning ring: one for each track
  RG.fire = [RG_RO, RG_RI].map((R) => {
    const o = new THREE.Group(), n = Math.round((2 * PI * R) / 1.3);
    const base = rgObj((m) => { for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2; m.gbox(k & 1 ? 0xff3a2a : 0xc81e18, Math.sin(a) * R, 0.07, Math.cos(a) * R, 1.32, 0.03, 2.0, 0, a, 0); } });
    const fl = rgObj((m) => { for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2 + 0.03, r = R + ((k % 3) - 1) * 0.5; m.gbox(k % 3 ? 0xff6a2a : 0xffc060, Math.sin(a) * r, 0.9, Math.cos(a) * r, 0.5, 1.8, 0.5, 0, a, 0); } });
    o.add(base, fl); o.userData.base = base; o.userData.fl = fl; o.visible = false; return o;
  });
  g.add(gO, gI, RG.blob, RG.fire[0], RG.fire[1]);
  g.visible = false; scene.add(g);
  RG.g = g; RG.gO = gO; RG.gI = gI;
  return g;
}

/* ---- the frame moves under the hero (no picture changes: the view, the decor and everything in flight move with it) ---- */
function rgShiftObj(o, dx) { if (o && o.position) o.position.x -= dx; }
function rgShift(dl) {
  if (!dl) return;
  const dx = dl * LANE;
  PL.x -= dx; PL.fromX -= dx; PL.toX -= dx; PL.lane -= dl; if (typeof PL.prevLane === 'number') PL.prevLane -= dl;
  camX -= dx; RG.xr -= dx; RG.oL += dl;
  // the boss: where he faces moves with the frame; between his blows he turns back to the hero, in a charge he keeps his line
  const chg = ARN_HAZ.some((h) => h.k === 'charge' && !h.done);
  ARN.bx -= dx; ARN.btx = chg ? ARN.btx - dx : clamp(ARN.btx - dx, -2.4, 2.4);
  if (typeof ARN.prevLane === 'number') ARN.prevLane -= dl;
  const lt = {}; for (const k in ARN.leftT) lt[+k - dl] = ARN.leftT[k]; ARN.leftT = lt;   // close calls still count across the move
  ARN_DG.lane -= dl; if (typeof YQ === 'object' && typeof YQ.lane === 'number') YQ.lane -= dl;
  // every blow on its way keeps its place on the ring
  for (const h of ARN_HAZ) {
    if (typeof h.lane === 'number') h.lane -= dl;
    if (Array.isArray(h.lanes)) h.lanes = h.lanes.map((l) => l - dl);
    if (typeof h.mx === 'number') h.mx -= dx;
    if (typeof h.bx0 === 'number') h.bx0 -= dx;
    if (h.from && typeof h.from.x === 'number') h.from = Object.assign({}, h.from, { x: h.from.x - dx });
    for (const o of [h.obj, h.mark, h.fx, h.held]) rgShiftObj(o, dx);
    for (const o of h.objs || []) rgShiftObj(o, dx);
    for (const o of h.marks || []) rgShiftObj(o, dx);
  }
  if (ARN.tb) { if (typeof ARN.tb.x === 'number') ARN.tb.x -= dx; rgShiftObj(ARN.tb.obj, dx); }
  if (ARN.fake) { ARN.fake.rx -= dx; for (const F of ARN.fake.list) F.x -= dx; }
  for (const b of ARN.bolts) { b.x0 -= dx; rgShiftObj(b.obj, dx); }
  for (const b of ARN.spB || []) { b.x0 -= dx; rgShiftObj(b.obj, dx); }
  if (V26A.chips) for (const b of V26A.chips) { b.x0 -= dx; rgShiftObj(b.o, dx); }
  for (const f of ARN_FX) rgShiftObj(f.o, dx);
  for (const g of ARN_HERO.ghosts) if (g.obj.visible) rgShiftObj(g.obj, dx);
  for (const p of PARTS) p.x -= dx;
  if (typeof PETV === 'object' && typeof PETV.x === 'number') PETV.x -= dx;
  for (const h of ARN_HAZ) { if (typeof h.sx === 'number') h.sx -= dx; if (typeof h.end === 'number') h.end -= dx; }
  if (ARN.lp) { ARN.lp.x0 -= dx; ARN.lp.x1 -= dx; }
  if (RG.lsh) RG.lsh.x -= dx;
  for (const c of ARN_POOL.crater) if (c.visible) c.position.x -= dx;
  if (ARN_POOL.aim && ARN_POOL.aim.visible) ARN_POOL.aim.position.x -= dx;
  const R = arnRig(); if (R && R.root) R.root.position.x -= dx;
}
// the frame may move whenever the hero is not between two lanes: what is in flight moves with it
function rgCanShift() { return (PL.laneT || 0) >= 0.99 && !ARN.grab; }

/* ---- in and out ---- */
function rgWant() { return ARN.on && (ARN.ph === 'in' || ARN.ph === 'fight' || ARN.ph === 'down' || ARN.ph === 'fin') && STATE !== 'menu'; }
function rgBegin() {
  rgBuild();
  Object.assign(RG, { on: true, s: 0, xr: PL.x, rh: RG_RO, inner: false, oL: 0, innerHint: false });
  flash = Math.max(flash, 0.12); sfx('rumble');
  // his own shadow would fall on the flat fight's ground: the shade under him does it
  RG.shd = []; const R = arnRig(); if (R && R.root) R.root.traverse((o) => { if (o.isMesh && o.castShadow) { o.castShadow = false; RG.shd.push(o); } });
}
function rgFinish() {
  const back = PL.lane - clamp(PL.lane, -1, 1); if (back) rgShift(back);   // the road has three lanes again
  RG.on = false; RG.s = 0; RG.inner = false; RG.rh = RG_RO;
  for (const o of RG.shd) o.castShadow = true; RG.shd = [];
  if (RG.g) RG.g.visible = false;
  for (const o of RG.fire || []) o.visible = false;
  U.uRgA.value.x = 0;
  if (STATE === 'run') flash = Math.max(flash, 0.45);
}
function rgRing(inner) {
  if (RG.inner === inner) return;
  RG.inner = inner; sfx('whoosh'); buzz(8);
  for (let i = 0; i < 10; i++) addPart(PL.x + rnd(-0.4, 0.4), 0.15, dist + rnd(-0.4, 0.4), rnd(-1, 1), rnd(0.5, 1.5), inner ? -3 : 3, 0.4, pick([0xfff0c0, 0xd8c8a8]), 0.08, 0, true);
  if (inner && !RG.innerHint && !ARN.auto) { RG.innerHint = true; floatText('İÇ HALKA: VURUŞLARIN ×1,3 · SALDIRILAR YAKIN', W / 2, H * 0.58, 0.85, 1.6); }
}

/* ---- every frame ---- */
function rgTick(dt) {
  const want = rgWant();
  if (want && !RG.on) rgBegin();
  if (!want && RG.on) rgFinish();
  if (!RG.on) return;
  RG.s = typeof cinOn === 'function' && cinOn() ? Math.max(RG.s, smooth(clamp((ARN.cin - 0.12) / 1.0, 0, 1))) : Math.min(1, RG.s + dt / 0.8);
  // stepping between the rings: the boss comes nearer (or goes back); a shock wave on its way keeps its own distance from him
  const tgt = RG.inner ? RG_RI : RG_RO, prev = RG.rh;
  RG.rh += (tgt - RG.rh) * Math.min(1, dt * 9); if (Math.abs(tgt - RG.rh) < 0.02) RG.rh = tgt;
  const dR = prev - RG.rh; if (dR) for (const h of ARN_HAZ) if (h.k === 'wave' && h.obj && typeof h.z === 'number') h.z += dR;
  // he turns to face the hero a little quicker than he walks
  if (ARN.ph === 'fight' && !ARN.grab && !ARN_HAZ.some((h) => h.k === 'charge')) ARN.bx += (ARN.btx - ARN.bx) * Math.min(1, dt * 2.2);
  RG.xr += (PL.x - RG.xr) * Math.min(1, dt * 5);
  // the ring's ground follows the view and turns with the lanes
  const g = RG.g, a0 = RG.xr + RG.oL * LANE;
  g.visible = true; g.position.set(RG.xr, 0, -RG.rh);
  RG.gO.rotation.y = -a0 / RG_RO; RG.gI.rotation.y = -a0 / RG_RI;
  const up = smooth(clamp(RG.s, 0, 1)); RG.gO.position.y = RG.gI.position.y = -1.2 * (1 - up);
  for (const [i, f] of RG.fires.entries()) { const k = 1 + 0.18 * Math.sin(time * 13 + i * 2) + 0.1 * Math.sin(time * 29 + i); f.scale.set(k, k, k); }   // (the scene's chain of fire, v28a, holds them down until they catch)
  const b = rgBoss(), rb = b.z + RG.rh, tb = (b.x - RG.xr) / RG.rh;
  RG.blob.position.set(rb * Math.sin(tb), 0, rb * Math.cos(tb));
  rgFireTick(dt);
}

/* ---- YANAN HALKA: the ring you stand on burns ---- */
function rgFireTick(dt) {
  let live = null;
  for (let i = ARN_HAZ.length - 1; i >= 0; i--) {
    const h = ARN_HAZ[i]; if (h.k !== 'ringfire') continue;
    if (h.t < 0) continue;
    if (h.ring === undefined) { h.ring = RG.inner ? 1 : 0; sfx('grunt'); sfx('rumble'); }
    live = h;
    if (!h.done && h.t >= h.tw) {
      h.done = true; sfx('whoosh'); sfx('boulder'); addShake(5); flash = Math.max(flash, 0.08);
      const on = (RG.inner ? 1 : 0) === h.ring && Math.abs(RG.rh - (h.ring ? RG_RI : RG_RO)) < 1.5;
      if (on && PL.y < 0.9) arnHurt(h.dmg || 22, 'YANAN HALKA!');
    }
    if (h.done) for (let j = 0; j < 3; j++) { const x = PL.x + rnd(-6, 6); addPart(x, 0.3, dist + (h.ring === (RG.inner ? 1 : 0) ? rnd(-0.6, 0.6) : (h.ring ? 1 : -1) * (RG_RO - RG_RI) + rnd(-0.6, 0.6)), 0, rnd(2, 4), 0, 0.5, pick([0xff6a2a, 0xffc060, 0xff3a2a]), 0.1, -1, true); }
    if (h.t > h.tw + h.tf + 0.3) { ARN_HAZ.splice(i, 1); }
  }
  for (const [i, o] of (RG.fire || []).entries()) {
    const on = !!live && live.ring === i; o.visible = on; if (!on) continue;
    const h = live, nr = clamp(h.t / h.tw, 0, 1), p = 0.6 + 0.4 * Math.sin(time * (8 + 26 * nr));
    o.userData.base.scale.set(1, 0.4 + 1.6 * p * nr, 1);
    const e = h.t - h.tw, k = h.done ? (e < 0.12 ? e / 0.12 : Math.max(0, 1 - (e - 0.12) / (h.tf + 0.15))) : 0;
    o.userData.fl.visible = k > 0.01; o.userData.fl.scale.set(1, Math.max(0.02, k) * (1 + 0.15 * Math.sin(time * 30)), 1);
  }
}
function arnPlan(k) {
  if (k === 'ringfire') return [{ k: 'ringfire', d: 0, tw: Math.max(1.1, arnStage().tw + 0.35), tf: 0.45, dmg: 22 }];
  return arnPlan__v37(k);
}
function arnNext() {
  // from the second stage on, now and then he sets the ring alight
  if (RG.on && ARN.st >= 2 && !ARN.auto && ARN.last !== 'ringfire' && Math.random() < 0.16) { ARN.last = 'ringfire'; return 'ringfire'; }
  return arnNext__v37();
}
function arnDanger() {
  const D = arnDanger__v37(); D.ring = [1e9, 1e9];
  for (const h of ARN_HAZ) if (h.k === 'ringfire' && !h.done && h.t >= 0 && h.ring !== undefined) D.ring[h.ring] = Math.min(D.ring[h.ring], h.tw - h.t);
  return D;
}
function arnHit(dmg, how) { if (RG.on && RG.inner && how === 'eye') dmg = Math.round(dmg * 1.3); return arnHit__v37(dmg, how); }

/* ---- moving ---- */
function rgLo() { return RG.on && RG.s > 0.5 && arnStill() ? -RG_MAXL : -1; }
function rgHi() { return RG.on && RG.s > 0.5 && arnStill() ? RG_MAXL : 1; }
function doAction(a) {
  if (RG.on && RG.s > 0.5 && arnFightIn()) {
    if (a === 'up' && !PL.air && !RG.inner) rgRing(true);
    else if (a === 'down' && RG.inner) rgRing(false);
  }
  doAction__v37(a);
}

/* ---- the view ---- */
function updateCamera(dt) {
  updateCamera__v37(dt);
  if (!(RG.s > 0)) return;
  const k = smooth(RG.s);
  // a little higher and further back: the ring reads as a ring
  camera.position.x = lerp(camera.position.x, RG.xr + shakeX * 0.03, k);
  camera.position.y += 2.4 * k; camera.position.z += 2.2 * k;
  _look.x = lerp(_look.x, RG.xr, k); _look.y += 0.4 * k; camera.lookAt(_look);
}
function rgHideWorld() {
  const hid = [], tiles = new Set(TILES.map((t) => t.grp)), edge = new Set();
  for (const k in EDGE.M) { const e = EDGE.M[k]; if (e.lit) edge.add(e.lit); if (e.glow) edge.add(e.glow); }
  for (const o of STP.obj) if (o) edge.add(o); if (STP.bal) edge.add(STP.bal);
  for (const c of scene.children) {
    if (!c.visible) continue;
    if (c.userData.pk || tiles.has(c) || edge.has(c) || c === ARN.g || c === coinMesh) { c.visible = false; hid.push(c); }
  }
  return hid;
}
function renderFrame() {
  if (!(RG.s > 0) || !RG.on) { U.uRgA.value.x = 0; renderFrame__v37(); return; }
  rgUniforms();
  const hid = rgHideWorld(), cv = U.uCurve.value; U.uCurve.value = cv * (1 - RG.s);
  // what is drawn bent is not where its flat numbers say: nothing is culled by them while the ring is up
  const unc = [];
  for (const c of scene.children) if (c.visible) c.traverseVisible((o) => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isSprite)) { o.frustumCulled = false; unc.push(o); } });
  try { renderFrame__v37(); } finally { for (const o of hid) o.visible = true; for (const o of unc) o.frustumCulled = true; U.uCurve.value = cv; }
}
// the frame moves before the frame's update, so everything is placed from the moved numbers
function update(dt) {
  if (RG.on && RG.s >= 1 && Math.abs(PL.lane) >= 2 && rgCanShift() && (ARN.ph === 'fight' || ARN.ph === 'in') && STATE === 'run') rgShift(PL.lane);
  update__v37(dt); rgTick(Math.min(0.05, dt));
}
function arnEnd(hard) { arnEnd__v37(hard); if (RG.on) rgFinish(); }
