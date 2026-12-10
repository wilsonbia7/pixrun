/* ===== V4-3 · forest traps that really do something
   Every trap warns (sight and sound), asks a question (which lane, which move), has one answer or more and a real cost.
   Collision is fixed when a trap is placed and never changes, so it is always fair; what the player sees is driven by the distance
   still to run (a = centre − dist), so whenever the runner arrives the trap is in exactly the state its hitbox says, at any speed and
   through a dash. The state at arrival is different every time (which axe stays up, where the tree falls, which lanes the archers
   aim at, which way the boar swerves) and is shown early enough to be read.
   ASSET SLOT (forest traps): NEW_OB.palisade / cart / tuggate / huntnet / mosslog / crate (static), TRAP_OBJ.* (moving parts in userData) */
Object.assign(OBK, {
  palisade: { t: 'low', h1: 1.0, d: 0.9, hw: 1.15 }, cart: { t: 'low', h1: 1.0, d: 1.3, hw: 1.15 },
  tuggate: { t: 'high', h0: 1.15, h1: 1.95, d: 0.6, hw: 1.15 }, huntnet: { t: 'high', h0: 1.15, h1: 2.1, d: 0.5, hw: 1.15 },
  beartrap: { t: 'small', h1: 0.35, d: 1.0, hw: 0.6, nofit: true },
  stakepit: { t: 'pit', h1: 0.05, d: 2.6, hw: 1.0 },
  guard: { t: 'high', h0: 1.15, h1: 1.75, d: 0.7, hw: 1.15, nofit: true },
  rolllog: { t: 'low', h1: 0.9, d: 2.3, hw: 1.15, nofit: true },
  boar: { t: 'low', h1: 0.95, d: 1.4, hw: 0.95, nofit: true },
  // set pieces: one visual entry (no collision) + one collision entry per lane it closes
  axegate: { t: 'deco', h1: 0, d: 1.2, hw: 0, nofit: true }, axeblade: { t: 'wall', h1: 9, d: 1.0, hw: 1.0, nofit: true },
  treevis: { t: 'deco', h1: 0, d: 1.2, hw: 0, nofit: true }, felltree: { t: 'low', h1: 0.95, d: 1.0, hw: 1.15, nofit: true }, fellcrown: { t: 'high', h0: 1.15, h1: 3.0, d: 1.6, hw: 1.15, nofit: true },
  volleyvis: { t: 'deco', h1: 0, d: 2.2, hw: 0, nofit: true }, volley: { t: 'wall', h1: 9, d: 2.2, hw: 1.0, nofit: true },
  tg_rock: { t: 'low', h1: 1.0, d: 1.5, hw: 1.15, nofit: true }, tg_wavevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, tg_wave: { t: 'low', h1: 0.62, d: 1.0, hw: 1.3, nofit: true },
  tg_fist: { t: 'wall', h1: 9, d: 2.0, hw: 1.05, nofit: true }
});
const TRAP_NONE = new Set(['axeblade', 'felltree', 'fellcrown', 'volley', 'tg_wave', 'tg_fist']);
Object.assign(OB_GEO_S, { palisade: [1, 1, 1], cart: [1, 1, 1], tuggate: [1, 1, 1], huntnet: [1, 1, 1], mosslog: [1, 1, 1] });
OB_KINDS.low[0] = ['palisade', 'cart', 'boulder', 'stakepit', 'palisade', 'cart', 'stakepit'];
OB_KINDS.high[0] = ['tuggate', 'huntnet', 'tuggate'];
OB_KINDS.small[0] = ['beartrap', 'beartrap', 'crate'];
ZONE_KINDS[Z_FORD].low = ['roller', 'roller', 'boulder', 'palisade', 'deeppool'];
ZONE_KINDS[Z_RUIN].low = ['column', 'column', 'boulder', 'cart', 'stakepit'];
ZONE_KINDS[Z_RUIN].high = ['guard', 'guard', 'guard', 'ruinarch'];
ROOF_KINDS.low[0] = ['mosslog']; ROOF_KINDS.high[0] = ['tuggate'];
const TRAP_OBJ = {};
function glowObj(key, fn) { const d = cached('gl:' + key, () => { const m = new MB(); fn(m); return m.done(); }); return new THREE.Mesh(d.glow, MAT.glow); }
function litObj(key, fn, shadow) { return makeModel(cached('lt:' + key, () => { const m = new MB(); fn(m); return m.done(); }), shadow !== false, MAT.vcOb); }
const WOOD = { a: 0x8a6440, b: 0x6e4e30, c: 0x9a744c, d: 0x5a3e28, fresh: 0xc8a878, char: 0x2e2218, rope: 0xb89a6a, rope2: 0x9a7e52 };
const IRON = { a: 0x5a5a62, b: 0x8a8a94, c: 0xc8c8d0 }, BRONZE = { a: 0xa87a3a, b: 0xd8a84a, c: 0x7a5426 }, FELT = 0x9e2c26, BONE = 0xe0d6bc;
const LEAVES = [0xb0602a, 0x8a4a22, 0xc87a32, 0x6a3a1c, 0x7a6a2a];

// a Hun camp palisade across the lane: sharpened stakes, rope lashings, braces behind, spent arrows stuck in it, a felt rag
NEW_OB.palisade = () => {
  const m = new MB(), w = [WOOD.a, WOOD.b, WOOD.c, WOOD.d], n = 8;
  for (let i = 0; i < n; i++) {
    const x = -1.05 + i * 0.3, h = 0.66 + hash(i * 7 + 3) * 0.1, r = 0.1 + hash(i + 9) * 0.025, lean = (hash(i + 21) - 0.5) * 0.08;
    m.cyl(6, w[i % 4], x, h / 2, 0, r, h, 0.05, 0, lean, 0.08);
    const tx = x - Math.sin(lean) * h / 2;
    m.cone(6, WOOD.fresh, tx, h + 0.1, 0.02, r, 0.2, 0.05, 0, lean).cone(6, WOOD.char, tx - Math.sin(lean) * 0.12, h + 0.21, 0.025, r * 0.4, 0.07, 0.05, 0, lean);
    m.box(WOOD.char, x, 0.03, 0.02, r * 2.2, 0.06, r * 2.2);
  }
  for (const y of [0.24, 0.56]) { m.box(WOOD.rope, 0, y, 0.12, 2.42, 0.05, 0.05); for (let i = 0; i < n; i++) m.box(WOOD.rope2, -1.05 + i * 0.3, y, 0.12, 0.07, 0.1, 0.06, 0, 0, 0.5); }
  for (const s of [-1, 1]) { m.beam(WOOD.d, [s * 0.8, 0.02, -0.72], [s * 0.62, 0.6, -0.06], 0.1); m.box(WOOD.rope, s * 0.62, 0.58, -0.06, 0.12, 0.05, 0.12); }
  m.box(WOOD.b, 0, 0.05, -0.62, 2.2, 0.1, 0.14);
  for (let k = 0; k < 4; k++) { const x = -0.82 + k * 0.52 + hash(k + 40) * 0.1, y = 0.32 + hash(k + 41) * 0.3; m.beam(0x8a7050, [x, y, 0.08], [x + 0.06, y + 0.1, 0.62], 0.024); m.box(0x1a1612, x + 0.06, y + 0.1, 0.6, 0.012, 0.08, 0.13).box(0x1a1612, x + 0.06, y + 0.1, 0.6, 0.08, 0.012, 0.13); }
  m.box(FELT, 0.18, 0.62, 0.15, 0.22, 0.3, 0.02, 0.1, 0, 0.12).box(shade(FELT, 0.8), 0.18, 0.47, 0.155, 0.2, 0.04, 0.02, 0.1, 0, 0.18);
  m.sph(BONE, -0.45, 0.5, 0.16, 0.07, 0.09, 0.05).box(WOOD.rope, -0.45, 0.6, 0.15, 0.015, 0.12, 0.015);
  m.rock(301, C.rock2, 1.2, 0.0, 0.25, 0.18, 0.12, 0.16).rock(302, C.rock, -1.22, 0.0, -0.3, 0.2, 0.1, 0.18);
  for (let k = 0; k < 6; k++) m.sph(LEAVES[k % 5], -1 + k * 0.4 + hash(k + 50) * 0.2, 0.015, 0.25 + hash(k + 51) * 0.2, 0.09, 0.015, 0.06);
  return m.done();
};
// a broken kağnı (solid-wheeled ox cart): the bed tipped onto its nose, one wheel torn off and lying flat, grain sacks spilled
function kagniWheelUp(m, x, y, z, r) {   // standing wheel facing the runner: three planks, a big hub, no iron rim
  m.cylZ(16, WOOD.c, x, y, z, r, 0.13).cylZ(16, WOOD.b, x, y, z, r * 0.97, 0.15);
  for (const dx of [-r / 3, r / 3]) m.box(WOOD.char, x + dx, y, z + 0.078, 0.025, 2 * Math.sqrt(r * r - dx * dx) * 0.96, 0.01);
  m.cylZ(12, WOOD.d, x, y, z, 0.15, 0.36).cylZ(8, WOOD.char, x, y, z + 0.19, 0.06, 0.02);
}
function kagniWheelFlat(m, x, y, z, r) {
  m.cyl(16, WOOD.c, x, y, z, r, 0.13).cyl(16, WOOD.b, x, y - 0.01, z, r * 0.97, 0.13);
  for (const dz of [-r / 3, r / 3]) m.box(WOOD.char, x, y + 0.068, z + dz, 2 * Math.sqrt(r * r - dz * dz) * 0.96, 0.01, 0.025);
  m.cyl(12, WOOD.d, x, y + 0.05, z, 0.15, 0.3);
}
NEW_OB.cart = () => {
  const m = new MB(), t = 0.42;
  for (let i = 0; i < 6; i++) m.box(i & 1 ? WOOD.a : WOOD.c, -0.1, 0.4, -0.5 + i * 0.19, 1.9, 0.06, 0.17, t, 0, 0.04, 0.06);
  for (const s of [-1, 1]) { m.box(WOOD.d, s * 0.98 - 0.1, 0.42, 0, 0.1, 0.12, 1.2, t, 0, 0); for (let k = 0; k < 4; k++) m.box(WOOD.b, s * 0.98 - 0.1, 0.62 - k * 0.03, -0.45 + k * 0.3, 0.06, 0.34, 0.06, t, 0, 0); }
  m.box(WOOD.d, -0.1, 0.25, -0.15, 2.3, 0.12, 0.12);   // broken axle
  kagniWheelUp(m, -0.72, 0.5, -0.62, 0.48);
  kagniWheelFlat(m, 0.62, 0.07, 0.38, 0.44);
  m.beam(WOOD.b, [0.7, 0.35, -0.1], [1.45, 0.95, 0.55], 0.1).box(WOOD.char, 1.45, 0.95, 0.55, 0.12, 0.12, 0.12);   // snapped draught pole
  for (let k = 0; k < 3; k++) { const x = -0.2 + k * 0.38, z = 0.42 + hash(k + 60) * 0.12; m.sph(0xc8b088, x, 0.2, z, 0.2, 0.16, 0.15).box(WOOD.rope, x + 0.12, 0.3, z, 0.04, 0.06, 0.05); }
  for (let k = 0; k < 12; k++) m.sph(0xe0c060, -0.4 + hash(k + 70) * 1.2, 0.02, 0.55 + hash(k + 71) * 0.35, 0.035, 0.02, 0.035);
  m.tcyl(8, 0xa85a32, -0.05, 0.17, 0.6, 0.12, 0.3, 1.3, 0, 0.3).sph(0x8a4a2a, -0.05, 0.12, 0.78, 0.08, 0.05, 0.08);
  m.rock(321, C.rock2, 1.15, 0, -0.4, 0.2, 0.12, 0.18);
  return m.done();
};
// a tuğ gate: two poles crowned with bronze finials and black horsetail standards, a lashed crossbeam with burnt tamgas at slide height
NEW_OB.tuggate = () => {
  const m = new MB();
  for (const s of [-1, 1]) {
    const x = s * 1.2;
    m.cyl(8, WOOD.d, x, 1.4, 0, 0.085, 2.8).cyl(8, WOOD.char, x, 0.14, 0, 0.14, 0.28).rock(311 + (s > 0 ? 1 : 0), C.rock2, x, 0.0, 0, 0.3, 0.14, 0.3);
    m.sph(BRONZE.b, x, 2.86, 0, 0.1, 0.1, 0.1).cone(6, BRONZE.b, x, 3.1, 0, 0.05, 0.36);
    m.geo(G.ring, BRONZE.b, x, 3.0, 0, 0.16, 0.16, 0.4).geo(G.ring, BRONZE.a, x, 2.74, 0, 0.11, 0.11, 0.6, PI / 2, 0, 0);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2, rr = 0.07; m.cone(5, k & 1 ? 0x1a1410 : 0x2e241c, x + Math.cos(a) * rr, 2.28 - (k % 3) * 0.06, Math.sin(a) * rr, 0.06, 0.8 + (k % 3) * 0.12, PI, 0, Math.cos(a) * 0.12); }
    m.box(FELT, x - s * 0.02, 2.05, 0.09, 0.03, 0.42, 0.18, 0, 0, -s * 0.05);
  }
  m.box(WOOD.a, 0, 1.46, 0, 2.66, 0.32, 0.26, 0, 0, 0, 0.05).box(WOOD.c, 0, 1.66, 0, 2.5, 0.07, 0.3).box(WOOD.b, 0, 1.29, 0.0, 2.5, 0.04, 0.27);
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.box(WOOD.rope, s * 1.2, 1.34 + k * 0.085, 0, 0.24, 0.035, 0.32, 0, 0, (k & 1 ? 0.15 : -0.15));
  const T = 0x9a2a1a;   // burnt-ochre tamgas
  m.box(T, -0.62, 1.47, 0.135, 0.04, 0.22, 0.01).box(T, -0.62, 1.55, 0.135, 0.18, 0.04, 0.01).box(T, -0.68, 1.38, 0.135, 0.1, 0.04, 0.01, 0, 0, 0.6);
  m.geo(G.ring, T, 0, 1.47, 0.135, 0.09, 0.09, 0.08).box(T, 0, 1.47, 0.135, 0.03, 0.2, 0.01);
  m.box(T, 0.62, 1.47, 0.135, 0.2, 0.04, 0.01).box(T, 0.56, 1.47, 0.135, 0.04, 0.2, 0.01).box(T, 0.68, 1.47, 0.135, 0.04, 0.2, 0.01);
  for (let i = 0; i < 7; i++) { const x = -0.96 + i * 0.32; m.sph(BRONZE.b, x, 1.25, 0.02, 0.035, 0.035, 0.035).cone(5, i & 1 ? 0xe8e0d0 : 0x1a1410, x, 1.27, 0.02, 0.035, 0.1, PI, 0, 0); }
  for (let i = 0; i < 4; i++) m.box(i & 1 ? FELT : 0x2a5a8a, -0.75 + i * 0.5, 1.82, 0.0, 0.18, 0.22, 0.02, 0, 0, (hash(i + 80) - 0.5) * 0.2);
  return m.done();
};
// a hunting net strung between two leaning posts at head height: sagging ropes, knotted diamonds, sinker stones, caught leaves
NEW_OB.huntnet = () => {
  const m = new MB();
  for (const s of [-1, 1]) { m.cyl(6, WOOD.d, s * 1.22, 1.15, 0, 0.08, 2.3, 0, 0, -s * 0.06).cone(6, WOOD.char, s * 1.29, 2.35, 0, 0.08, 0.16, 0, 0, -s * 0.06).rock(331 + (s > 0 ? 1 : 0), C.rock2, s * 1.22, 0, 0, 0.26, 0.12, 0.26); }
  const top = (x) => 2.12 - 0.14 * (1 - (x / 1.2) ** 2), bot = (x) => 1.32 - 0.04 * (1 - (x / 1.2) ** 2), N = 8;
  for (let x = -1.2; x < 1.19; x += 0.2) { m.beam(WOOD.rope, [x, top(x), 0], [x + 0.2, top(x + 0.2), 0], 0.034); m.beam(WOOD.rope, [x, bot(x), 0.01], [x + 0.2, bot(x + 0.2), 0.01], 0.034); }
  for (let i = 0; i <= N; i++) {
    const x0 = -1.2 + (i * 2.4) / N;
    for (const d of [-1, 1]) { const x1 = clamp(x0 + d * 0.6, -1.2, 1.2); m.beam(WOOD.rope2, [x0, top(x0), 0.005], [x1, bot(x1), 0.012], 0.016); }
    m.sph(WOOD.rope, x0, top(x0), 0, 0.03, 0.03, 0.03).sph(WOOD.rope, x0, bot(x0), 0.01, 0.03, 0.03, 0.03);
  }
  for (const s of [-1, 1]) { m.box(WOOD.rope, s * 1.08, 1.12, 0.02, 0.015, 0.36, 0.015).rock(335 + (s > 0 ? 1 : 0), C.rock, s * 1.08, 0.86, 0.02, 0.09, 0.09, 0.09); }
  for (let k = 0; k < 9; k++) m.sph(LEAVES[k % 5], -1 + hash(k + 90) * 2, 1.4 + hash(k + 91) * 0.6, 0.03, 0.06, 0.05, 0.015);
  m.box(0xe8e0d0, 0.42, 1.78, 0.03, 0.02, 0.16, 0.04, 0, 0, 0.5).box(0x3a3a3a, 0.44, 1.7, 0.035, 0.02, 0.06, 0.04, 0, 0, 0.5);
  return m.done();
};
// roof obstacle: three logs bound with rope (the old moss log)
NEW_OB.mosslog = () => {
  const m = new MB(), r = 0.25;
  for (const [y, z] of [[r, -0.27], [r, 0.27], [r * 2.75, 0]]) {
    m.cylX(12, z === 0 ? WOOD.d : 0x5e4638, 0, y, z, r, 2.25, 0.06);
    for (const s of [-1, 1]) m.cylX(12, 0xd8b888, s * 1.13, y, z, r * 0.92, 0.02).cylX(12, 0xb08c64, s * 1.14, y, z, r * 0.55, 0.02);
  }
  for (const x of [-0.7, 0.7]) m.geo(G.ring, WOOD.rope, x, 0.45, 0, 0.62, 0.55, 0.6, 0, PI / 2, 0);
  m.sph(C.moss, -0.3, r * 3.7, 0, 0.5, 0.06, 0.16).sph(C.moss2, 0.5, r * 3.65, 0.05, 0.3, 0.05, 0.12);
  return m.done();
};
// the chest: a Hun saddle chest of planks and iron bands with a padlock (no glow: it is something to break, not to pick up)
NEW_OB.crate = () => {
  const m = new MB(), s = 0.82;
  m.box(WOOD.c, 0, s * 0.42, 0, s * 1.1, s * 0.78, s * 0.8, 0, 0, 0, 0.06);
  for (let i = 0; i < 4; i++) m.box(WOOD.char, 0, s * (0.1 + i * 0.2), s * 0.401, s * 1.1, 0.012, 0.01);
  m.geo(G.cyl12, WOOD.a, 0, s * 0.8, 0, s * 0.4, s * 1.1, s * 0.4, 0, 0, PI / 2, 0, true);   // rounded lid
  for (const x of [-0.36, 0, 0.36]) { m.box(IRON.a, x * s, s * 0.42, 0, 0.06, s * 0.8, s * 0.82); m.geo(G.cyl12, IRON.a, x * s, s * 0.8, 0, s * 0.415, 0.06, s * 0.415, 0, 0, PI / 2, 0, true); }
  m.box(IRON.b, 0, s * 0.62, s * 0.42, 0.14, 0.16, 0.04).geo(G.ring, IRON.b, 0, s * 0.72, s * 0.43, 0.05, 0.05, 0.3);
  m.box(0xe0b040, 0.12, s * 0.79, s * 0.405, 0.18, 0.012, 0.01).sph(0xe8c050, -0.22, 0.03, s * 0.5, 0.05, 0.015, 0.05).sph(0xe8c050, 0.3, 0.03, s * 0.55, 0.05, 0.015, 0.05);
  for (const sx of [-1, 1]) m.box(WOOD.rope, sx * s * 0.58, s * 0.55, 0, 0.04, 0.2, 0.3);
  return m.done();
};
// ---- bear trap: iron jaws lying open in the leaves; step on the pan and they slam shut ----
function buildTrapBase() {
  const m = new MB();
  m.geo(G.ringLo, IRON.a, 0, 0.03, 0, 0.44, 0.44, 0.44, PI / 2, 0, 0).box(IRON.a, 0, 0.03, 0, 1.0, 0.04, 0.07).box(IRON.b, 0, 0.035, 0, 0.12, 0.03, 0.88);
  for (const s of [-1, 1]) m.box(IRON.a, s * 0.62, 0.04, 0, 0.32, 0.05, 0.1).box(IRON.b, s * 0.78, 0.05, 0, 0.06, 0.08, 0.14);   // springs
  m.cyl(12, IRON.b, 0, 0.05, 0, 0.13, 0.03).cyl(12, IRON.a, 0, 0.068, 0, 0.08, 0.01).box(IRON.c, 0.06, 0.07, 0.04, 0.05, 0.01, 0.01);
  for (let k = 0; k < 5; k++) m.geo(G.ringLo, IRON.a, 0.85 + k * 0.09, 0.03, -0.25 - k * 0.04, 0.06, 0.06, 0.06, k & 1 ? 0 : PI / 2, 0.4, 0);
  m.cyl(6, WOOD.d, 1.32, 0.08, -0.47, 0.035, 0.22).geo(G.ringLo, IRON.a, 1.32, 0.18, -0.47, 0.05, 0.05, 0.05, PI / 2, 0, 0);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2 + 0.3, r = 0.55 + hash(k + 100) * 0.25; m.sph(LEAVES[k % 5], Math.cos(a) * r, 0.015, Math.sin(a) * r, 0.1, 0.014, 0.07); }
  return m.done();
}
function buildTrapJaw() {   // one half: a toothed half ring lying flat on the +z side, hinged on the x axis at y = 0
  const m = new MB();
  m.geo(new THREE.TorusGeometry(0.4, 0.04, 4, 12, PI), IRON.c, 0, 0, 0, 1, 1, 1, PI / 2, 0, 0);
  for (let k = 0; k < 8; k++) { const a = ((k + 0.5) / 8) * PI; m.cone(5, 0xeceef4, Math.cos(a) * 0.4, 0.07, Math.sin(a) * 0.4, 0.035, 0.14); }
  return m.done();
}
TRAP_OBJ.beartrap = () => {
  const root = new THREE.Group(), g = new THREE.Group(), base = makeModel(cached('trapbase', buildTrapBase), false, MAT.vcOb);
  g.scale.setScalar(1.4); root.add(g); g.add(base);
  g.add(litObj('trapshadow', (m) => m.cyl(16, 0x241e1a, 0, 0.006, 0, 0.62, 0.01), false));
  const jaw = cached('trapjaw', buildTrapJaw), ja = makeModel(jaw, true, MAT.vcOb), jb = makeModel(jaw, true, MAT.vcOb);
  ja.position.y = 0.05; jb.position.y = 0.05; jb.rotation.y = PI; g.add(ja, jb);
  const gl = glowObj('glint', (m) => m.glow(G.oct, 0xffffff, 0, 0, 0, 0.03, 0.09, 0.03).glow(G.oct, 0xffffff, 0, 0, 0, 0.09, 0.025, 0.025)); gl.position.set(0.25, 0.15, 0.3); g.add(gl);
  root.userData.ja = ja; root.userData.jb = jb; root.userData.glint = gl;
  return root;
};
