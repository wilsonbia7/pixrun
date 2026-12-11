/* ===== V7-D · BURGU + ÂLEM: the instant world change (a portal into the Golden Sky Dream or the Shadow Realm) and a 360° corkscrew road
   In the worlds with room for it (see "the plan" below: after the first creature), a great ring stands over the road. Through it the world changes in one frame:
   the ground and the roadside fall away and the road runs on through the sky of the realm, with its own palette, sky, light, fog and
   floating scenery. The realms take turns: ALTIN GÖK RÜYASI (a sea of cloud below, floating islands with golden pavilions, a great low
   sun; coins count double), then GÖLGE ÂLEMİ (an abyss below, black rock shards, spires hanging from above, a black sun in
   a crimson corona; points x2). A little after the portal the road turns a full 360° about its own axis: the track and everything on
   it turn together, so the runner stays on his feet while the realm and its sky wheel round him (visual only, in the vertex shader:
   the game logic, the hitboxes and the bot never see it). Only coins are laid in the turn (a weave of lanes that the turning road
   draws into a spiral); after it the usual patterns come back inside the realm until the exit ring brings him home.
   ASSET SLOT (realm): portalModel / ringModel (kind), rlCloud, rlIsle, rlShard, rlSpire; REALM_LOOK colours; PAL worlds 4 (gold), 5 (shadow) */
const REALM = { ph: 'off', kind: 'gold', zP: 0, zT0: 0, zT1: 0, zX: 0, U: 20, dir: 1, on: false, ann: 0, th: 0 };
BIG.realmW = -1;
const TW_H = 1.4, TW_R0 = 10, TW_R1 = 13;   // the turning axis (along the road, this high above it); the track is everything within TW_R0 of it
U.uTwA = { value: new THREE.Vector4(0, 1, TW_H, 0) };   // start of the turn (metres ahead), its length, axis height, on
U.uTwB = { value: new THREE.Vector4(0, 1, TW_R0, TW_R1) };   // the turn under the runner (the world turns back by this), direction, track radii
skyMat.uniforms.uSR = { value: new THREE.Vector4() };   // sky roll: cos, sin, pivot (render-target pixels; z = 0 is off)
skyMat.uniforms.uSRes = { value: new THREE.Vector2(360, 780) };
skyMat.uniforms.uRealm = { value: 0 };
const TWIST_GLSL = `
if (uTwA.w > 0.5) {
  vec4 twp = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
  twp = instanceMatrix * twp;
  #endif
  twp = modelMatrix * twp;
  float twt = clamp((-twp.z - uTwA.x) / uTwA.y, 0.0, 1.0);
  float twf = 1.0 - smoothstep(uTwB.z, uTwB.w, length(vec2(twp.x, twp.y - uTwA.z)));
  float twa = twf * uTwB.y * 6.2831853 * twt * twt * (3.0 - 2.0 * twt) - uTwB.x;
  float twc = cos(twa), twn = sin(twa), twy = twp.y - uTwA.z;
  twp.xy = vec2(twc * twp.x - twn * twy, twn * twp.x + twc * twy + uTwA.z);
  mvPosition = viewMatrix * twp;
  gl_Position = projectionMatrix * mvPosition;
}`;
function twistPatch(sh) {
  sh.uniforms.uTwA = U.uTwA; sh.uniforms.uTwB = U.uTwB;
  sh.vertexShader = 'uniform vec4 uTwA;\nuniform vec4 uTwB;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifndef DEPTH_PACKING\n' + TWIST_GLSL + '\n#endif');
}
// every curve-aware material turns with the road (the bend that follows works on the turned position)
function bendPatch(sh) { bendPatch__v7d(sh); twistPatch(sh); }

Object.assign(SFX, {
  portal() { const t = AU.ac.currentTime; [[392, 0], [494, 0.07], [587, 0.14], [784, 0.22], [988, 0.3]].forEach(([f, d]) => tone(f, 1.2, { type: 'triangle', vol: 0.045, attack: 0.04, when: t + d })); noise(1.3, { type: 'bandpass', freq: 700, freq2: 4200, q: 2, vol: 0.06 }); tone(98, 1.4, { type: 'sine', vol: 0.09, slide: 60 }); }
});

/* ---------- the looks of the two realms ---------- */
const REALM_LOOK = {
  gold: { top: 0xe48a58, hor: 0xffd9a4, glowC: 0xffb860, glow: 0.5, sun: 0xfff2d0, sunI: 0.72, hemi: 0xffe8cc, ground: 0xb07a50, hemiI: 0.5, fogN: 50, fogF: 330, sh: [0.98, 0.9, 0.98], li: [1.02, 0.95, 0.82], nf: 0, lut: 4, rim: 0xfff0c0, name: 'ALTIN GÖK RÜYASI', bonus: 'ALTINLAR X2', out: 'RÜYADAN UYANDIN', gate: 'ALTIN KAPI!' },
  shadow: { top: 0x07030c, hor: 0x3a0e20, glowC: 0xb01a30, glow: 0.55, sun: 0xff9090, sunI: 0.4, hemi: 0x7a68b8, ground: 0x24081a, hemiI: 0.5, fogN: 30, fogF: 240, sh: [0.86, 0.8, 1.16], li: [1.16, 0.9, 0.92], nf: 0.85, lut: 5, rim: 0xff6080, name: 'GÖLGE ÂLEMİ', bonus: 'PUAN X2', out: 'GÖLGEDEN ÇIKTIN', gate: 'GÖLGE KAPISI!' }
};
const RL = {
  gold: { stone: 0xf6e7c4, stone2: 0xe2c690, gold: 0xf2c14a, gold2: 0xc58a2c, glow: 0xfff0b0, glow2: 0xffc860 },
  shadow: { stone: 0x1c1426, stone2: 0x2c2038, gold: 0x4a3458, gold2: 0x120c18, glow: 0xff3a2a, glow2: 0xc0203a }
};
function rlPart(key, fn) { return makeModel(cached('rl:' + key, () => { const m = new MB(); fn(m); return m.done(); }), false, MAT.vcRig); }
// the gate: a great ring of dressed stone banded in gold (or obsidian banded in dark iron), runes glowing on its face, a keystone at the top
function portalModel(m, kind) {
  const C = RL[kind], R = 6.9, N = 28;
  for (let k = 0; k < N; k++) {
    const a = (k + 0.5) / N * PI * 2, ca = Math.cos(a), sa = Math.sin(a), len = PI * 2 * R / N * 1.05;
    m.box(k & 1 ? C.stone : C.stone2, ca * R, sa * R, 0, len, 0.95, 1.15, 0, 0, a + PI / 2);
    m.box(C.gold, ca * (R - 0.5), sa * (R - 0.5), 0, len * 0.97, 0.14, 1.2, 0, 0, a + PI / 2).box(C.gold, ca * (R + 0.5), sa * (R + 0.5), 0, len * 0.97, 0.14, 1.2, 0, 0, a + PI / 2);
    if (!(k & 1)) m.gbox(C.glow, ca * R, sa * R, 0.6, 0.34, 0.34, 0.05, 0, 0, a + PI / 4).gbox(C.glow, ca * R, sa * R, -0.6, 0.34, 0.34, 0.05, 0, 0, a + PI / 4);
    else m.gbox(C.glow2, ca * R, sa * R, 0.6, 0.08, 0.5, 0.05, 0, 0, a).gbox(C.glow2, ca * R, sa * R, -0.6, 0.08, 0.5, 0.05, 0, 0, a);
    if (kind === 'shadow' && k % 4 === 1) m.cone(5, C.stone, ca * (R + 1.35), sa * (R + 1.35), 0, 0.32, 1.9, 0, 0, a - PI / 2);
    if (kind === 'gold' && k % 4 === 1) m.cone(6, C.gold, ca * (R + 1.0), sa * (R + 1.0), 0, 0.22, 1.0, 0, 0, a - PI / 2).gsph(C.glow, ca * (R + 1.55), sa * (R + 1.55), 0, 0.2);
  }
  m.box(C.gold2, 0, R + 0.25, 0, 1.7, 1.9, 1.5).box(C.gold, 0, R + 1.25, 0, 1.2, 0.2, 1.3);
  if (kind === 'gold') { m.gsph(C.glow2, 0, R + 0.25, 0.8, 0.42); for (let k = 0; k < 8; k++) { const a = k * PI / 4; m.gbox(C.glow, Math.cos(a) * 0.78, R + 0.25 + Math.sin(a) * 0.78, 0.78, 0.5, 0.1, 0.05, 0, 0, a); } }
  else { m.gbox(C.glow, 0, R + 0.25, 0.78, 1.1, 0.18, 0.05).gsph(C.glow2, 0, R + 0.25, 0.8, 0.14); for (const s of [-1, 1]) m.cone(5, C.stone2, s * 1.0, R + 1.4, 0, 0.25, 1.3, 0, 0, -s * 0.5); }
}
// the hoops that stand round the road inside the realm (they turn with the road, so they show the corkscrew)
function ringModel(m, kind) {
  const C = RL[kind], R = 8.8, N = 32;
  for (let k = 0; k < N; k++) {
    const a = (k + 0.5) / N * PI * 2, ca = Math.cos(a), sa = Math.sin(a), len = PI * 2 * R / N * 1.05;
    m.box(kind === 'gold' ? (k & 1 ? C.gold : C.stone) : (k & 1 ? C.stone2 : C.stone), ca * R, sa * R, 0, len, 0.3, 0.42, 0, 0, a + PI / 2);
    if (k % 8 === 4) m.gsph(C.glow, ca * R, sa * R, 0, 0.34).box(kind === 'gold' ? C.gold : C.stone2, ca * R, sa * R, 0, 0.6, 0.6, 0.6, 0, 0, a + PI / 4);
    if (kind === 'shadow' && k % 4 === 0) m.cone(5, C.stone, ca * (R + 0.8), sa * (R + 0.8), 0, 0.18, 1.2, 0, 0, a - PI / 2);
    if (kind === 'gold' && k % 2 === 0) m.box(C.stone, ca * (R + 0.26), sa * (R + 0.26), 0, len * 0.5, 0.1, 0.56, 0, 0, a + PI / 2);
  }
}
function rlCloud(m, v) {   // a heap of soft cream cloud with a shaded underside and a gold-lit crown
  const n = 6 + v * 2;
  for (let k = 0; k < n; k++) {
    const a = hash(v * 31 + k) * PI * 2, r = 0.6 + hash(v * 17 + k * 3) * 3.0;
    m.sph(k & 1 ? 0xfff4e0 : 0xffe8c4, Math.cos(a) * r, 0.2 + hash(k * 5 + v) * 0.9, Math.sin(a) * r * 0.7, 2.0 + hash(k + v * 7) * 1.6, 1.0 + hash(k * 2 + v) * 0.7, 1.8 + hash(k * 3 + v) * 1.2);
  }
  m.sph(0xf2c890, 0, -0.35, 0, 4.4, 0.7, 3.3).sph(0xfffaf0, 0.4, 1.3, 0.2, 1.6, 0.9, 1.4);
}
function rlIsle(m, v) {   // a floating island: a hanging cone of rock, grass, a white pavilion under a golden dome, little trees
  m.cone(8, 0x9a7444, 0, -3.6, 0, 4.2, 6.8, PI, 0, 0).cone(8, 0x7a5834, 0.6, -6.2, 0.3, 1.6, 3.4, PI, 0, 0.1);
  m.cyl(8, 0xb08850, 0, -0.35, 0, 4.4, 0.9).cyl(8, 0x86c45e, 0, 0.22, 0, 4.3, 0.34);
  for (let k = 0; k < 5; k++) { const a = hash(k * 9 + v) * PI * 2; m.box(0x5e8a3a, Math.cos(a) * 3.6, -1.2 - hash(k + v) * 1.2, Math.sin(a) * 3.6, 0.1, 2.0 + hash(k * 3) * 1.5, 0.1); }   // hanging roots
  const px = v ? 0.8 : -0.6;
  m.cyl(12, 0xfff2dc, px, 0.55, 0, 2.2, 0.32);
  for (let k = 0; k < 6; k++) { const a = k * PI / 3; m.cyl(6, 0xfffaf0, px + Math.cos(a) * 1.6, 1.85, Math.sin(a) * 1.6, 0.16, 2.6).box(0xf2c14a, px + Math.cos(a) * 1.6, 3.12, Math.sin(a) * 1.6, 0.36, 0.1, 0.36); }
  m.cyl(12, 0xf2c14a, px, 3.25, 0, 2.05, 0.24).geo(G.hemi, 0xf2c14a, px, 3.35, 0, 1.85, 1.7, 1.85).geo(G.hemi, 0xffd870, px, 3.36, 0, 1.2, 1.9, 1.2);
  m.cone(8, 0xffd870, px, 5.4, 0, 0.18, 1.2).gsph(0xfff4c0, px, 6.1, 0, 0.22);
  for (let k = 0; k < 4; k++) { const a = hash(k * 13 + v * 5) * PI * 2, r = 2.6 + hash(k * 7) * 1.0; m.cyl(5, 0x6a4a2a, Math.cos(a) * r, 0.7, Math.sin(a) * r, 0.1, 0.9).cone(6, k & 1 ? 0x5aa040 : 0x78b850, Math.cos(a) * r, 1.6, Math.sin(a) * r, 0.62, 1.5); }
}
function rlShard(m, v) {   // a black shard of rock adrift, split by cracks that glow red, with small fragments round it
  m.oct(0x1c1424, 0, 0, 0, 2.0 + v * 0.4, 3.4 + v * 0.6, 1.8, 0.15, v * 0.7, 0.1).oct(0x2a2034, 0.9, 1.2, 0.3, 1.0, 1.8, 0.9, 0.3, v, -0.2);
  for (let k = 0; k < 5; k++) { const y = -1.8 + k * 0.9; m.glow(G.box, k & 1 ? 0xff3a2a : 0xff7a3a, 0.2 * Math.sin(k * 2 + v), y, 0.9 - Math.abs(y) * 0.18, 0.08, 0.7, 0.05, 0, 0, 0.5 * Math.sin(k + v)); }
  for (let k = 0; k < 4; k++) { const a = hash(k * 5 + v) * PI * 2; m.oct(0x241a2e, Math.cos(a) * 3.2, hash(k + v * 3) * 4 - 2, Math.sin(a) * 2.6, 0.35, 0.6, 0.35, k, k, 0); }
}
function rlSpire(m, v) {   // a dark tower hanging from above, point down, ringed with ledges and lit by red windows
  m.oct(0x1a1222, 0, 1.2, 0, 3.6, 1.6, 3.2).cone(6, 0x150e1c, 0, -9.5, 0, 2.6, 19, PI, 0, 0);
  for (let k = 0; k < 4; k++) { const y = -2.5 - k * 3.4, r = 2.3 - k * 0.48; m.cyl(6, 0x2a1e34, 0, y, 0, r + 0.25, 0.4); for (let j = 0; j < 3; j++) { const a = j * PI * 2 / 3 + k + v; m.glow(G.box, 0xff3a2a, Math.cos(a) * r * 0.92, y - 0.8, Math.sin(a) * r * 0.92, 0.22, 0.5, 0.22); } }
  m.gsph(0xff5a3a, 0, -19.2, 0, 0.35);
}

/* ---------- the realm's things: two gates, eight hoops, far scenery that drifts past (built once per realm, on its first plan) ---------- */
const RLP = { gold: null, shadow: null };
function noCull(o) { o.traverse((c) => { if (c.isMesh) { c.frustumCulled = false; c.castShadow = false; } }); return o; }
function farProp(o, type) { o.visible = false; noCull(o); scene.add(o); return { o, type, wz: 0, x: 0, y: 0, s: 1, spin: 0 }; }
function realmEnsure(kind) {
  if (RLP[kind]) return RLP[kind];
  const P = { portal: [], rings: [], far: [] }, add = (o) => { o.visible = false; noCull(o); scene.add(o); return o; };
  for (let i = 0; i < 2; i++) P.portal.push(add(rlPart('portal:' + kind, (m) => portalModel(m, kind))));
  for (let i = 0; i < 8; i++) P.rings.push(add(rlPart('ring:' + kind, (m) => ringModel(m, kind))));
  if (kind === 'gold') {
    for (let i = 0; i < 26; i++) P.far.push(farProp(rlPart('cloud' + (i % 3), (m) => rlCloud(m, i % 3)), 'cloud'));
    for (let i = 0; i < 6; i++) P.far.push(farProp(rlPart('isle' + (i % 2), (m) => rlIsle(m, i % 2)), 'isle'));
  } else {
    for (let i = 0; i < 18; i++) P.far.push(farProp(rlPart('shard' + (i % 3), (m) => rlShard(m, i % 3)), 'shard'));
    for (let i = 0; i < 6; i++) P.far.push(farProp(rlPart('spire' + (i % 2), (m) => rlSpire(m, i % 2)), 'spire'));
  }
  RLP[kind] = P; return P;
}
function farPlace(p, wz) {
  p.wz = wz;
  const side = Math.random() < 0.5 ? -1 : 1;
  if (p.type === 'cloud') { p.x = rnd(-120, 120); p.y = rnd(-27, -14); p.s = rnd(1.6, 3.2); }   // the sea of cloud below the road
  else if (p.type === 'isle') { p.x = side * rnd(34, 95); p.y = rnd(-8, 24); p.s = rnd(1.1, 2.0); }
  else if (p.type === 'shard') { p.x = side * rnd(15, 80); p.y = rnd(-24, 28); p.s = rnd(0.8, 2.2); }
  else { p.x = side * rnd(24, 90); p.y = rnd(34, 50); p.s = rnd(1.1, 1.8); }   // the spires hang from above
  p.spin = rnd(0, 6.28); p.o.scale.setScalar(p.s);
}
function realmHideProps(P) { for (const o of P.portal) o.visible = false; for (const o of P.rings) o.visible = false; for (const p of P.far) p.o.visible = false; }
function realmPlaceFar() { const P = RLP[REALM.kind]; if (P) for (const p of P.far) farPlace(p, dist + rnd(-20, 330)); }

/* ---------- the plan: where the big events go in a world ----------
   A world is 3 km: Anka (260-760 m), the first creature (~800-1650 m), and the second creature (~1840-2740 m). Both the realm and
   the horse ride need about 350 m, which leaves no room for them. In worlds where the second encounter only repeats the first
   (the forest's second Tepegöz, the second Karakuş, the second Yelbegen), that repeat is dropped: after the first creature
   comes the realm, then the horse ride. The swamp keeps its two different creatures (Evren and Albastı). The realm type
   alternates gold / shadow across those "free" worlds. */
CR_SLOTS[2].length = 1; CR_SLOTS[3].length = 1;
function tgNext(z) { const P = NTH * WORLD_LEN; for (let b = Math.floor(z / P) * P; ; b += P) if (b + 800 > z) return b + 800; }   // the forest's single chase
function bigFree(w) { const L = CR_SLOTS[themeAt(w * WORLD_LEN + 1500)]; return !L || L.length < 2; }
function realmKind(w) { let n = 0; for (let i = 0; i < w; i++) if (bigFree(i)) n++; return n % 2 ? 'shadow' : 'gold'; }
function bigPlan(z0, nb) {
  if (CR.on || TG.on) return false;
  if (z0 < BIG.lastZ - 60) BIG.realmW = BIG.ankaW = BIG.horseW = -1;   // a new run
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN, free = bigFree(w);
  if (BIG.realmW < w && REALM.ph === 'off' && off >= 1100 && off < (free ? 2100 : 1760) && realmPlan(z0, nb, w, free)) { BIG.realmW = w; BIG.lastZ = z0; return true; }
  if (free && BIG.horseW < w && HORSE.ph === 'off' && off >= 1700 && off < 2720 && (BIG.realmW >= w ? REALM.ph === 'off' || z0 >= REALM.zX + 30 : off >= 2100) && horsePlan(z0, nb)) { BIG.horseW = w; BIG.lastZ = z0; return true; }
  return bigPlan__v7d(z0, nb);
}
function realmPlan(z0, nb, w, free) {
  const U = Math.max(15, speed || 14), zP = z0 + 2 * U, zT0 = zP + 1.2 * U, zT1 = zT0 + 5.5 * U;
  const tail = Math.min(300, w * WORLD_LEN + (free ? 2400 : 1960) - zT1), zX = zT1 + tail;   // time in the realm after the turn, as much as the world allows (the horse or the second creature comes after)
  if (tail < 170 || zX > nb - 60) return false;
  const kind = realmKind(w);
  realmEnsure(kind);
  for (let z = z0 + 8; z < zT0 - 2; z += 2) addCoin(0, z, 0);   // a straight line of gold through the gate
  const seq = [0, 1, 1, 0, -1, -1];   // then a slow weave across the lanes: under the turning road it draws a spiral
  for (let z = zT0, k = 0; z < zT1; z += 2, k++) addCoin(seq[Math.floor(k / 5) % seq.length], z, 0);
  Object.assign(REALM, { ph: 'wait', kind, zP, zT0, zT1, zX, U, dir: chance(0.5) ? 1 : -1, on: false, ann: 0, th: 0 });
  SP.cursor = zT1 + 0.6 * U;   // the usual patterns come back after the turn, inside the realm
  return true;
}
function crPlan(z0, nb) { if (REALM.ph !== 'off' && z0 < REALM.zX + 30) return false; return crPlan__v7d(z0, nb); }   // no creature inside a realm
function realmZone(z) { return REALM.ph !== 'off' && z > REALM.zP - 6 && z < REALM.zT1 + 6; }
function addPU(lane, z, y) { if (realmZone(z)) { for (let i = -1; i <= 1; i++) addCoin(lane, z + i * 1.4, y || 0); return; } addPU__v7d(lane, z, y); }
function puSpotY(l, z) { return realmZone(z) ? null : puSpotY__v7d(l, z); }

/* ---------- game logic: through the gate, the turn, out of the exit ---------- */
function realmTick(dt) {
  const R = REALM; if (R.ph === 'off') return;
  const L = REALM_LOOK[R.kind];
  if (R.ph === 'wait') {
    if (R.ann < 1 && dist > R.zP - 2.0 * R.U) { R.ann = 1; bigText(L.gate, 1.3); }
    if (dist >= R.zP) realmEnter();
  } else {
    if (R.ann < 2 && dist > R.zT0 - 0.7 * R.U) { R.ann = 2; bigText('BURGU!', 1.3); sfx('whoosh'); }
    if (R.ann < 3 && dist > R.zT1 + 0.3 * R.U) { R.ann = 3; if (!PL.dead) { const pts = 1000 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.38, 1.1, 1.3); } }
    if (R.ann < 4 && dist > R.zX - 2.0 * R.U) { R.ann = 4; bigText('ÇIKIŞ KAPISI', 1.1); }
    if (dist >= R.zX) realmLeave();
  }
}
function realmEnter() {
  const L = REALM_LOOK[REALM.kind];
  REALM.ph = 'in'; REALM.on = true; flash = 0.22; addShake(5); buzz(60); sfx('portal');
  realmPlaceFar(); realmHideWorld(true);
  bigText(L.name, 1.9); floatText(L.bonus, W / 2, H * 0.36, 1, 2.4);
}
function realmLeave() {
  const L = REALM_LOOK[REALM.kind];
  REALM.ph = 'off'; REALM.on = false; flash = 0.22; addShake(3); sfx('portal');
  realmHideWorld(false); bigText(L.out, 1.4);
}
// inside the realm the ground, the roadside and its props are gone: only the road (and what is on it) runs through the sky
function realmHideWorld(on) {
  for (const t of TILES) {
    t.ground.visible = !on;
    if (on) t.deco.visible = t.glow.visible = t.surf.visible = t.surfGlow.visible = false;
    else { t.far = null; t.key = ''; t.k = -999; }   // the next syncTiles takes every tile afresh: decoration and zone edges come back
  }
  for (const p of PROPS) if (!p.cr) p.obj.visible = !on;
}
function realmCoinK() { return REALM.on && REALM.kind === 'gold' ? 2 : 1; }
function mult() { return mult__v7d() * (REALM.on && REALM.kind === 'shadow' ? 2 : 1); }
function updatePowerups(dt) { realmTick(dt); updatePowerups__v7d(dt); }
function resetSpawner(z0) {
  resetSpawner__v7d(z0);
  BIG.realmW = -1;
  if (REALM.on) realmHideWorld(false);
  REALM.ph = 'off'; REALM.on = false; REALM.th = 0;
  U.uTwA.value.w = 0; skyMat.uniforms.uSR.value.z = 0; skyMat.uniforms.uRealm.value = 0;
  for (const k in RLP) if (RLP[k]) realmHideProps(RLP[k]);
}

/* ---------- every frame (after the world's own light): the realm's look, its things, the turn ---------- */
function updateLighting() { updateLighting__v7d(); realmFrame(); }
function realmFrame() {
  const s = skyMat.uniforms, u = postMat.uniforms, live = STATE !== 'menu' && REALM.ph !== 'off';
  s.uSRes.value.set(GW, GH);
  for (const k in RLP) if (RLP[k] && (!live || k !== REALM.kind)) realmHideProps(RLP[k]);
  if (!live) { U.uTwA.value.w = 0; s.uSR.value.z = 0; s.uRealm.value = 0; REALM.th = 0; return; }
  const P = RLP[REALM.kind], R = REALM, on = R.on;
  // the gates: the entry stands in the world, the exit in the realm
  const gate = (o, wz, show) => { const dz = wz - dist; o.visible = show && dz > -12 && dz < 340; if (o.visible) { o.position.set(0, TW_H, zOf(wz)); o.rotation.z = Math.sin(time * 0.4) * 0.04; } };
  gate(P.portal[0], R.zP, !on); gate(P.portal[1], R.zX, on);
  if (STATE === 'run' && Math.random() < 0.6 * FR) for (const wz of on ? [R.zX] : [R.zP]) {
    const dz = wz - dist; if (dz < 2 || dz > 120) continue;
    const a = rnd(0, PI * 2), r = rnd(5.6, 6.6), C = RL[R.kind];
    addPart(Math.cos(a) * r, TW_H + Math.sin(a) * r, wz + rnd(-0.4, 0.4), -Math.cos(a) * 1.6, -Math.sin(a) * 1.6, 0, rnd(0.7, 1.2), Math.random() < 0.5 ? C.glow : C.glow2, rnd(0.08, 0.14), 0, true);
  }
  // the hoops: every 45 m from just after the gate to just before the exit
  const r0 = R.zP + 40, j0 = Math.max(0, Math.ceil((dist - 14 - r0) / 45));
  P.rings.forEach((o, i) => { const wz = r0 + 45 * (j0 + i); o.visible = on && wz < R.zX - 30 && wz - dist < 340; if (o.visible) { o.position.set(0, TW_H, zOf(wz)); o.rotation.z = (j0 + i) * 0.4 + time * 0.15 * (i & 1 ? 1 : -1); } });
  // far scenery: placed ahead, drifting, recycled ahead when it falls behind
  for (const p of P.far) {
    p.o.visible = on;
    if (!on) continue;
    if (p.wz - dist < -45) farPlace(p, dist + rnd(290, 345));
    p.o.position.set(p.x, p.y + Math.sin(time * 0.3 + p.spin) * 0.7, zOf(p.wz)); p.o.rotation.set(0, p.spin + time * 0.03, 0);
  }
  if (!on) { U.uTwA.value.w = 0; s.uSR.value.z = 0; s.uRealm.value = 0; R.th = 0; return; }
  realmHideWorld(true);
  if (STATE === 'run' && Math.random() < 0.55 * FR) {   // motes of gold rising / embers and wisps
    if (R.kind === 'gold') addPart(PL.x + rnd(-7, 7), rnd(-2, 5), dist + rnd(6, 45), rnd(-0.2, 0.2), rnd(0.3, 0.9), 0, rnd(1.8, 2.8), pick([0xffe08a, 0xfff4d0, 0xffc860]), rnd(0.05, 0.09), -0.15, true);
    else addPart(PL.x + rnd(-7, 7), rnd(-3, 4), dist + rnd(6, 45), rnd(-0.3, 0.3), rnd(0.4, 1.1), 0, rnd(1.6, 2.6), pick([0xff3a2a, 0xc0203a, 0x8a5ad0]), rnd(0.05, 0.1), -0.2, true);
  }
  // the realm's light, sky and palette, over whatever the world below would show
  const L = REALM_LOOK[R.kind];
  SKYT.setHex(L.top); SKYH.setHex(L.hor);
  u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); u.glowCol.value.setHex(L.glowC); u.glow.value = L.glow;
  u.nightF.value = L.nf; u.nebX.value = 0; u.neb.value = 0; u.sunP.value.set(0, 0, 0); u.moonP.value.set(0, 0, 0, 0);
  u.lutA.value = u.lutB.value = L.lut; u.lutMix.value = 0;
  u.shTint.value.set(L.sh[0], L.sh[1], L.sh[2]); u.liTint.value.set(L.li[0], L.li[1], L.li[2]);
  sunL.color.setHex(L.sun); sunL.intensity = L.sunI * LI; hemi.color.setHex(L.hemi); hemi.groundColor.setHex(L.ground); hemi.intensity = L.hemiI * LI;
  scene.fog.color.copy(SKYH); scene.fog.near = L.fogN; scene.fog.far = L.fogF;
  U.uRim.value.setHex(L.rim).multiplyScalar(0.7);
  nightF = L.nf;
  for (const f of FAR) if (f) for (const b of f.bands) b.visible = false;
  for (const c of CLOUDS) c.visible = false;
  if (EARTH) EARTH.visible = false; if (PLANET) PLANET.visible = false; if (BIGMOON) BIGMOON.visible = false;
  s.uRealm.value = R.kind === 'gold' ? 1 : 2;
  brightness();
  // the turn: from a little before it comes into view until it is behind the camera; the road is kept straight meanwhile
  if (dist > R.zT0 - 340 && dist < R.zT1 + 80) {
    const Lz = R.zT1 - R.zT0, s0 = R.zT0 - dist, t = clamp(-s0 / Lz, 0, 1), th = R.dir * PI * 2 * t * t * (3 - 2 * t);
    U.uTwA.value.set(s0, Lz, TW_H, 1); U.uTwB.value.set(th, R.dir, TW_R0, TW_R1); R.th = th;
    const vp = toScreen(camera.position.x, camera.position.y, camera.position.z - 450);
    s.uSR.value.set(Math.cos(-th), Math.sin(-th), Math.max(1, vp[0] * GF), (H - vp[1]) * GF);   // the sky wheels with the realm round the runner
    curveTarget = 0; curveTimer = Math.max(curveTimer, 2);
  } else { U.uTwA.value.w = 0; s.uSR.value.z = 0; R.th = 0; }
}
