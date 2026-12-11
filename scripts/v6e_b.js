/* ===== v6-E · biome traps. Every one is fair by construction: its collision is a standard hitbox placed at spawn (wall, low or
   high, in a fixed lane) and its animation is a function of the distance still to run, so what you see when you arrive is exactly
   what the hitbox is. The telegraph is long: bubbling vents, a pumping hammer, a ticking hand, a log or a cog rolling in from the side.
   ASSET SLOT (biome traps): TRAP_OBJ.sw_geyser / sw_cauldron / sw_drift / ck_piston / ck_pend / ck_sweepvis / ck_sweephv /
   ck_rollgear (moving parts in userData), collapseObjT(nr, th) for the floors that give way, makeSecSign(name) for section signs */
Object.assign(SFX, {
  geyser() { noise(0.55, { type: 'lowpass', freq: 600, freq2: 2400, q: 0.8, vol: 0.3 }); noise(0.3, { type: 'bandpass', freq: 1500, freq2: 500, q: 1.4, vol: 0.14 }); tone(78, 0.42, { type: 'triangle', vol: 0.14, slide: 48 }); },
  bubble() { tone(260 + Math.random() * 240, 0.07, { type: 'sine', vol: 0.045, slide: 720 }); },
  tick() { tone(2300, 0.025, { type: 'square', vol: 0.04 }); noise(0.03, { type: 'highpass', freq: 3200, vol: 0.12 }); },
  piston() { noise(0.12, { type: 'lowpass', freq: 900, vol: 0.32 }); tone(105, 0.28, { type: 'triangle', vol: 0.2, slide: 42 }); noise(0.4, { type: 'highpass', freq: 2200, freq2: 700, vol: 0.1, when: AU.ac.currentTime + 0.06 }); },
  gong() { tone(196, 1.2, { type: 'sine', vol: 0.08 }); tone(392, 0.8, { type: 'sine', vol: 0.035 }); tone(587, 0.5, { type: 'triangle', vol: 0.02 }); }
});
Object.assign(OBK, {
  sw_geyser: { t: 'wall', h1: 9, d: 1.4, hw: 1.0, nofit: true },
  sw_cauldron: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  sw_drift: { t: 'low', h1: 0.9, d: 2.3, hw: 1.15, nofit: true },
  ck_piston: { t: 'wall', h1: 9, d: 1.4, hw: 1.0, nofit: true },
  ck_pend: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  ck_rollgear: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true },
  ck_sweepvis: { t: 'deco', h1: 0, d: 0.8, hw: 0, nofit: true }, ck_sweephv: { t: 'deco', h1: 0, d: 0.8, hw: 0, nofit: true },
  ck_sweep: { t: 'low', h1: 0.85, d: 0.7, hw: 1.15, nofit: true }, ck_sweeph: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15, nofit: true }
});
TRAP_NONE.add('ck_sweep'); TRAP_NONE.add('ck_sweeph');
Object.assign(TRAP_HINT, {
  sw_geyser: '↔ GAYZERDEN KAÇ', sw_cauldron: '↓ KAZANIN ALTINDAN KAY', sw_drift: '↑ KÜTÜKTEN ATLA · YA DA KAÇ',
  ck_piston: '↔ ÇEKİÇTEN KAÇ', ck_pend: '↓ SARKACIN ALTINDAN KAY', ck_rollgear: '↑ ÇARKTAN ATLA · YA DA KAÇ',
  ck_sweep: '↑ YELKOVANDAN ATLA', ck_sweeph: '↓ AKREBİN ALTINDAN KAY'
});
const SWING_Y = 3.35;   // pivot height of every pendulum (the bob passes the bottom of its swing as the runner arrives)

// ---- swamp · mud geyser: a crusted vent in the boardwalk; bubbles lazily far away, boils as you near, then erupts and stays up ----
TRAP_OBJ.sw_geyser = () => {
  const g = new THREE.Group();
  g.add(litObj('sw_geyser', (m) => {
    for (const z of [-0.95, 0.95]) for (let i = 0; i < 3; i++) m.box(i & 1 ? SW.plank2 : SW.plankD, -0.72 + i * 0.72, 0.02, z + (i - 1) * 0.06, 0.62, 0.05, 0.22, 0, (i - 1) * 0.25, (i - 1) * 0.05);   // broken boards
    m.cyl(16, SW.mud2, 0, 0.03, 0, 1.06, 0.06);
    m.geo(G.torus, SW.mud, 0, 0.1, 0, 0.7, 0.7, 0.62, PI / 2, 0, 0, 0.15);
    m.cyl(12, 0x0e1610, 0, 0.12, 0, 0.5, 0.05);
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2 + hash(k + 700) * 0.4, r = 0.98 + hash(k + 701) * 0.18; m.rock(7000 + k, k & 1 ? SW.mud : SW.dead2, Math.cos(a) * r, 0.05, Math.sin(a) * r, 0.15 + hash(k) * 0.08, 0.1 + hash(k + 3) * 0.07, 0.13, false, 0.5, SW.moss2); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2 + 0.3; m.box(k & 1 ? SW.slime : shade(SW.slime, 0.8), Math.cos(a) * 0.66, 0.17, Math.sin(a) * 0.66, 0.07, 0.03, 0.26 + hash(k + 9) * 0.12, 0.25, -a + PI / 2, 0); }
    m.cyl(6, SW.bone, 0.78, 0.06, 0.62, 0.035, 0.44, 0, 0.6, PI / 2).sph(SW.bone, 0.97, 0.08, 0.48, 0.07, 0.055, 0.07).sph(SW.bone, 0.6, 0.08, 0.76, 0.06, 0.05, 0.06);
    m.sph(SW.bone2, -0.86, 0.1, 0.4, 0.13, 0.11, 0.12).box(0x1a1a14, -0.91, 0.12, 0.51, 0.035, 0.035, 0.02).box(0x1a1a14, -0.81, 0.12, 0.51, 0.035, 0.035, 0.02);   // a sunk skull
    for (let k = 0; k < 5; k++) m.cyl(5, SW.reed2, -0.95 + hash(k + 720) * 0.3, 0.3, -0.7 + k * 0.1, 0.018, 0.6 + hash(k) * 0.3, 0.12 * (k - 2), 0, 0.15);
  }));
  const glow = glowObj('sw_geyserG', (m) => { m.glow(G.cyl12, shade(SW.toxic, 0.5), 0, 0.15, 0, 0.36, 0.01, 0.36); });
  g.add(glow);
  const ring = glowObj('sw_geyserR', (m) => { m.glow(G.ring, shade(SW.toxic, 0.42), 0, 0.17, 0, 0.62, 0.62, 0.62, PI / 2, 0, 0); });
  g.add(ring);
  const bub = [];
  for (let i = 0; i < 4; i++) { const b = glowObj('sw_bub', (m) => m.gsph(shade(SW.toxic, 0.6), 0, 0, 0, 0.07)); b.position.set(Math.cos(i * 1.7) * 0.22, 0.14, Math.sin(i * 1.7) * 0.22); g.add(b); bub.push(b); }
  const col = new THREE.Group();
  col.add(makeModel(cached('sw_geyserC', () => {
    const m = new MB();
    const R = (y) => 0.5 - y * 0.035 + Math.sin(y * 2.1) * 0.035, W = (y) => Math.sin(y * 1.3) * 0.07;
    for (let i = 0; i < 12; i++) { const y = 0.22 + i * 0.36; m.cyl(12, [SW.slime, shade(SW.slime, 0.94), shade(SW.slime, 1.05)][i % 3], W(y), y, W(y + 1) * 0.8, R(y), 0.44, W(y + 2) * 0.6, i * 0.5, -W(y) * 0.8); }
    for (let k = 0; k < 18; k++) { const a = k * 2.05, y = 0.3 + k * 0.23, r = R(y) * 0.92; m.sph(k % 4 ? shade(SW.slime, 0.97 + hash(k + 60) * 0.1) : shade(SW.slime, 0.84), W(y) + Math.cos(a) * r, y, Math.sin(a) * r, 0.15 + hash(k + 61) * 0.09, 0.22 + hash(k + 62) * 0.14, 0.15 + hash(k + 63) * 0.08); }
    for (let k = 0; k < 6; k++) { const a = k * 1.1 + 0.4, r = R(1) + 0.01; m.box(k & 1 ? SW.mud : SW.mud2, Math.cos(a) * r, 0.9 + hash(k + 70) * 1.8, Math.sin(a) * r, 0.07, 0.5 + hash(k + 71) * 0.7, 0.05, 0, -a, 0); }   // mud streaks carried up
    for (let k = 0; k < 11; k++) { const a = k * 2.4; m.sph(k % 3 ? SW.slime : SW.mud, Math.cos(a) * 0.48, 4.3 + hash(k + 40) * 0.42, Math.sin(a) * 0.48, 0.24, 0.2, 0.24); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + 0.3; m.sph(shade(SW.slime, 0.9), Math.cos(a) * 0.78, 4.0 - hash(k + 50) * 0.5, Math.sin(a) * 0.78, 0.1, 0.16, 0.1); }   // the crown spilling over
    m.sph(shade(SW.slime, 1.1), 0, 4.55, 0, 0.44, 0.36, 0.44);
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; m.glow(G.box, shade(SW.toxic, 0.55), Math.cos(a) * 0.47, 0.6 + (k % 5) * 0.7, Math.sin(a) * 0.47, 0.06, 0.5, 0.06, 0, -a, 0); }
    return m.done();
  }), true, MAT.vcOb));
  col.visible = false; g.add(col);
  Object.assign(g.userData, { col, bub, ring, glow });
  return g;
};

// ---- swamp · a witch's cauldron swinging on a chain from a gallows of dead poles: slide under it ----
TRAP_OBJ.sw_cauldron = () => {
  const g = new THREE.Group();
  g.add(litObj('sw_cauldronF', (m) => {
    for (const s of [-1, 1]) {
      m.cyl(8, SW.dead, s * 1.45, 1.75, 0, 0.13, 3.6, 0, 0, s * 0.04).cyl(8, SW.dead2, s * 1.45, 0.12, 0, 0.24, 0.24);
      m.cyl(6, SW.dead2, s * 1.18, 3.05, 0, 0.06, 0.8, 0, 0, s * 0.75);   // braces
      m.cyl(6, SW.dead, s * 1.75, 3.7, 0.05, 0.05, 0.7, 0.2, 0, -s * 0.6);   // a dead twig
      for (let k = 0; k < 3; k++) m.box(k & 1 ? SW.moss : SW.moss2, s * (1.36 + k * 0.05), 3.2 - k * 0.22, 0.12, 0.05, 0.5 + k * 0.15, 0.03, 0, 0, s * 0.05);
    }
    m.cylX(8, SW.dead2, 0, 3.5, 0, 0.17, 3.4);
    for (let k = 0; k < 9; k++) m.box(k & 1 ? SW.moss : SW.moss2, -1.2 + k * 0.3, 3.18 - hash(k + 760) * 0.22, 0.08, 0.04, 0.45 + hash(k + 761) * 0.4, 0.03);
    m.sph(SW.bone, 0, 3.75, 0, 0.16, 0.13, 0.15).box(0x1a1a14, -0.06, 3.76, 0.14, 0.04, 0.04, 0.02).box(0x1a1a14, 0.06, 3.76, 0.14, 0.04, 0.04, 0.02);   // skull on the beam
    m.box(SW.iron, 0, 3.36, 0, 0.16, 0.12, 0.16);
  }));
  return g;
};
function buildCauldron() {   // pivot at the origin, hanging down
  const m = new MB();
  for (let i = 0; i < 7; i++) m.box(SW.iron, 0, -0.1 - i * 0.16, 0, i & 1 ? 0.03 : 0.07, 0.14, i & 1 ? 0.07 : 0.03);   // chain links
  m.geo(G.ring, SW.iron, 0, -1.28, 0, 0.52, 0.32, 0.52, 0, 0, 0);   // bail handle
  m.geo(G.hemi, 0x2a2a2e, 0, -1.5, 0, 0.56, 0.58, 0.56, PI, 0, 0);   // the pot
  m.geo(G.torus, 0x3e3e44, 0, -1.5, 0, 0.56, 0.56, 0.3, PI / 2, 0, 0);
  for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + 0.4; m.box(0x3e3e44, Math.cos(a) * 0.42, -1.98, Math.sin(a) * 0.42, 0.06, 0.18, 0.06, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); }
  for (let k = 0; k < 5; k++) { const a = k * 1.3; m.box(shade(SW.slime, 0.8), Math.cos(a) * 0.5, -1.62, Math.sin(a) * 0.5, 0.06, 0.22, 0.05, 0, -a, 0); }   // slime running down
  m.sph(SW.bone, 0.2, -1.38, 0.1, 0.09, 0.05, 0.08).cyl(6, SW.bone2, -0.18, -1.36, -0.05, 0.025, 0.36, 0.5, 0, 1.1);
  m.glow(G.cyl16, shade(SW.toxic, 0.5), 0, -1.46, 0, 0.5, 0.02, 0.5);
  m.gsph(shade(SW.toxic, 0.6), 0.12, -1.4, -0.14, 0.07).gsph(shade(SW.toxic, 0.6), -0.2, -1.42, 0.12, 0.05);
  return m.done();
}

// ---- swamp · a slimy log rolls in from the bank across the boardwalk (like the forest's rolling log) ----
function buildDriftLog() {
  const m = new MB();
  m.cylZ(12, 0x3e3428, 0, 0, 0, 0.44, 2.2);
  for (const s of [-1, 1]) { m.cylZ(12, 0x6a5a40, 0, 0, s * 1.1, 0.4, 0.03).cylZ(12, 0x4e4230, 0, 0, s * 1.105, 0.26, 0.03).cylZ(8, 0x2a2218, 0, 0, s * 1.11, 0.1, 0.03); }
  for (let k = 0; k < 9; k++) { const a = k * 2.2, z = -0.9 + (k % 5) * 0.45; m.sph(k % 3 ? SW.moss : SW.moss2, Math.cos(a) * 0.42, Math.sin(a) * 0.42, z, 0.16, 0.1, 0.28, false); }
  for (let k = 0; k < 4; k++) { const a = 0.6 + k * 1.6; m.geo(G.hemi, k & 1 ? SW.violet : SW.violet2, Math.cos(a) * 0.45, Math.sin(a) * 0.45, -0.6 + k * 0.4, 0.14, 0.05, 0.11, 0, 0, a - PI / 2); }
  for (let k = 0; k < 6; k++) { const a = k * 1.05; m.box(0x2a2218, Math.cos(a) * 0.445, Math.sin(a) * 0.445, 0.2 - k * 0.1, 0.03, 0.03, 1.4, 0, 0, a); }   // bark furrows
  m.cyl(6, 0x3e3428, 0.3, 0.3, 0.5, 0.06, 0.5, 0, 0, -0.8).cyl(5, 0x3e3428, -0.32, -0.25, -0.6, 0.05, 0.4, 0, 0, 2.2);   // broken branch stubs
  return m.done();
}
TRAP_OBJ.sw_drift = () => {
  const g = new THREE.Group(), roll = new THREE.Group(); roll.add(makeModel(cached('sw_driftlog', buildDriftLog), true, MAT.vcOb)); g.add(roll);
  const dust = litObj('sw_driftmud', (m) => { for (let k = 0; k < 6; k++) m.sph(k & 1 ? SW.mud : SW.slime, (k - 2.5) * 0.11, 0.05, (hash(k + 330) - 0.5) * 1.8, 0.16, 0.06, 0.24); }, false);
  g.add(dust); g.userData.roll = roll; g.userData.dust = dust; return g;
};

// ---- clock · steam hammer: pumps as you approach, slams down and stays down from ~35 m: change lane ----
TRAP_OBJ.ck_piston = () => {
  const g = new THREE.Group();
  g.add(litObj('ck_pistonF', (m) => {
    for (const s of [-1, 1]) {
      m.box(CK.iron, s * 1.24, 2.35, 0, 0.26, 4.7, 0.34).box(CK.iron2, s * 1.24, 0.12, 0, 0.44, 0.24, 0.56).box(CK.brass2, s * 1.24, 4.62, 0, 0.32, 0.12, 0.42);
      for (let y = 0.6; y < 4.4; y += 0.6) m.box(CK.brass2, s * 1.24, y, 0.18, 0.2, 0.04, 0.02);   // rivet bands
      m.cyl(8, CK.bronze, s * 1.24, 1.6, -0.26, 0.06, 3.0);   // steam pipe
      m.cyl(8, CK.bronze, s * 1.24, 3.1, -0.26, 0.1, 0.12);
    }
    m.box(CK.iron, 0, 4.5, 0, 2.9, 0.42, 0.5).box(CK.brass, 0, 4.73, 0, 2.95, 0.06, 0.54).box(CK.brass2, 0, 4.29, 0.26, 2.7, 0.05, 0.02);
    m.cyl(12, CK.brass, 0, 5.05, 0, 0.42, 0.8).cyl(12, CK.brass2, 0, 5.47, 0, 0.46, 0.06).cyl(12, CK.brass2, 0, 4.67, 0, 0.46, 0.06);   // steam cylinder
    m.cyl(12, CK.iron2, 0.9, 4.98, 0.3, 0.2, 0.05, PI / 2, 0, 0).cyl(12, CK.face, 0.9, 4.98, 0.33, 0.16, 0.02, PI / 2, 0, 0).box(CK.red, 0.93, 5.0, 0.345, 0.02, 0.12, 0.01, 0, 0, -0.7);   // pressure gauge
    m.box(0x2a2830, 0, 0.04, 0, 2.3, 0.08, 1.3).box(CK.iron2, 0, 0.09, 0, 2.1, 0.03, 1.1);   // anvil plate, scorched
    for (let k = 0; k < 6; k++) m.box(0x1a181e, -0.8 + k * 0.32, 0.105, -0.3 + hash(k + 900) * 0.6, 0.18, 0.005, 0.12, 0, hash(k) * 3, 0);
  }));
  const ham = new THREE.Group();
  ham.add(makeModel(cached('ck_hammer', () => {
    const m = new MB();
    m.box(CK.iron, 0, 1.25, 0, 2.2, 2.2, 1.1).box(CK.iron2, 0, 0.12, 0, 2.26, 0.14, 1.16);
    m.box(CK.brass, 0, 2.3, 0, 2.26, 0.14, 1.16).box(CK.brass2, 0, 0.5, 0, 2.24, 0.08, 1.14).box(CK.brass2, 0, 1.95, 0, 2.24, 0.06, 1.14);
    for (const s of [-1, 1]) m.box(CK.iron2, s * 1.04, 1.25, 0, 0.1, 2.0, 1.14);   // corner straps
    for (let k = 0; k < 6; k++) for (const z of [-0.56, 0.56]) { m.sph(CK.brass2, -0.9 + k * 0.36, 2.3, z, 0.045, 0.045, 0.025).sph(CK.brass2, -0.9 + k * 0.36, 0.5, z, 0.04, 0.04, 0.02); }
    m.cyl(16, CK.brass2, 0, 1.25, 0.56, 0.5, 0.05, PI / 2, 0, 0).cyl(16, CK.brass, 0, 1.25, 0.585, 0.4, 0.04, PI / 2, 0, 0).cyl(12, CK.iron2, 0, 1.25, 0.6, 0.14, 0.04, PI / 2, 0, 0);   // a gear boss
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; m.box(CK.brass2, Math.cos(a) * 0.55, 1.25 + Math.sin(a) * 0.55, 0.56, 0.12, 0.12, 0.05, 0, 0, a); }
    for (let k = 0; k < 4; k++) m.box(CK.brass2, 0, 1.25, 0.6, 0.62, 0.05, 0.02, 0, 0, k * PI / 4);
    for (let k = 0; k < 5; k++) m.box(0x24222a, -0.85 + hash(k + 910) * 1.7, 0.25 + hash(k + 911) * 1.9, 0.552, 0.1 + hash(k) * 0.12, 0.06, 0.01);   // dents and soot
    m.cyl(8, CK.iron2, 0, 3.95, 0, 0.13, 3.2).cyl(8, CK.brass2, 0, 2.45, 0, 0.24, 0.14).cyl(8, CK.brass2, 0, 3.4, 0, 0.17, 0.06);
    return m.done();
  }), true, MAT.vcOb));
  g.add(ham); g.userData.ham = ham; return g;
};

// ---- clock · the brass pendulum of a fallen clockwork: slide under it ----
TRAP_OBJ.ck_pend = () => {
  const g = new THREE.Group();
  g.add(litObj('ck_pendF', (m) => {
    for (const s of [-1, 1]) {
      m.box(CK.st2, s * 1.45, 1.8, 0, 0.36, 3.6, 0.42).box(CK.st3, s * 1.45, 0.15, 0, 0.56, 0.3, 0.6).box(CK.brass2, s * 1.45, 3.62, 0, 0.46, 0.1, 0.5);
      m.box(CK.ivy, s * 1.5, 2.6, 0.22, 0.24, 0.9, 0.02).box(CK.ivy2, s * 1.4, 1.2, 0.22, 0.18, 0.6, 0.02);
    }
    m.box(CK.iron, 0, 3.55, 0, 3.3, 0.3, 0.36).box(CK.brass, 0, 3.72, 0, 3.34, 0.06, 0.4);
    m.cyl(12, CK.brass, 0, SWING_Y, 0.22, 0.2, 0.08, PI / 2, 0, 0).cyl(8, CK.iron2, 0, SWING_Y, 0.26, 0.07, 0.04, PI / 2, 0, 0);
    for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; m.box(CK.brass2, Math.cos(a) * 0.46, 3.55 + Math.sin(a) * 0.04, 0.2, 0.06, 0.06, 0.04); }
  }));
  return g;
};
function buildClockBob() {
  const m = new MB(), Y = -1.55, top = -0.05, bot = Y + 0.45, len = top - bot, mid = (top + bot) / 2;   // bob bottom at SWING_Y + Y - 0.62 = 1.18 m
  for (const s of [-1, 1]) m.box(CK.brass2, s * 0.15, mid, 0, 0.06, len, 0.06).box(CK.iron2, s * 0.06, mid, 0, 0.04, len, 0.04);   // gridiron: brass and steel bars
  for (const y of [top - 0.08, mid, bot + 0.06]) m.box(CK.brass, 0, y, 0, 0.42, 0.07, 0.1).sph(CK.brass2, -0.15, y, 0.05, 0.03, 0.03, 0.02).sph(CK.brass2, 0.15, y, 0.05, 0.03, 0.03, 0.02);
  m.cyl(24, CK.bronze, 0, Y, 0, 0.62, 0.14, PI / 2, 0, 0);   // rim
  m.sph(CK.brass, 0, Y, 0, 0.58, 0.58, 0.2, true);   // the lens
  m.cyl(24, CK.brass2, 0, Y, 0.075, 0.6, 0.02, PI / 2, 0, 0).cyl(24, CK.brass2, 0, Y, -0.075, 0.6, 0.02, PI / 2, 0, 0);
  for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, r = k & 1 ? 0.32 : 0.4; m.box(shade(CK.brass, 1.12), Math.sin(a) * r * 0.55, Y + Math.cos(a) * r * 0.55, 0.17, 0.035, r, 0.01, 0, 0, -a); }   // sunburst
  m.cyl(12, CK.bronze, 0, Y, 0.19, 0.11, 0.03, PI / 2, 0, 0);
  m.glow(G.sph, shade(CK.amber, 0.75), 0, Y, 0.205, 0.07, 0.07, 0.03);
  for (const s of [-1, 1]) m.box(CK.verd, s * 0.42, Y - 0.3, 0.06, 0.12, 0.05, 0.02, 0, 0, s * 0.7);   // verdigris at the rim
  return m.done();
}

// ---- clock · a double cog rolls across from the roadside ----
function buildRollGear() {
  const m = new MB();
  m.cylZ(8, CK.iron, 0, 0, 0, 0.12, 1.0);
  for (const z of [-0.38, 0.38]) {
    m.cylZ(16, z < 0 ? CK.brass2 : CK.brass, 0, 0, z, 0.43, 0.16).cylZ(16, CK.bronze, 0, 0, z, 0.2, 0.2);
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; m.box(CK.brass2, Math.cos(a) * 0.47, Math.sin(a) * 0.47, z, 0.1, 0.13, 0.16, 0, 0, a); }
    for (let k = 0; k < 4; k++) m.box(CK.bronze, 0, 0, z + Math.sign(z) * 0.085, 0.62, 0.07, 0.02, 0, 0, k * PI / 4);
    m.cylZ(8, CK.verd, 0.25, 0.1, z + Math.sign(z) * 0.09, 0.05, 0.02);   // verdigris spot
  }
  return m.done();
}
TRAP_OBJ.ck_rollgear = () => {
  const g = new THREE.Group(), roll = new THREE.Group(); roll.add(makeModel(cached('ck_rollgearM', buildRollGear), true, MAT.vcOb)); g.add(roll);
  const dust = litObj('ck_gearDust', (m) => { for (let k = 0; k < 5; k++) m.sph(k & 1 ? CK.sand2 : CK.st, (k - 2) * 0.12, 0.05, (hash(k + 340) - 0.5) * 1.0, 0.15, 0.05, 0.2); }, false);
  g.add(dust); g.userData.roll = roll; g.userData.dust = dust; return g;
};

// ---- clock · the hands of a fallen clock face sweep across the road in ticks: jump the minute hand (low), slide under the hour hand ----
const SWEEP_X = ROAD_HALF + 0.75, SWEEP_L = 9.8;
function buildSweepHand(high) {   // along +x from the pivot
  // low (minute hand): 0.11-0.81 m, under its 0.85 m hitbox; high (hour hand): 1.3-2.1 m, inside 1.15-2.1
  const m = new MB(), y = high ? 1.7 : 0.46, hh = high ? 0.8 : 0.7, c = high ? CK.bronze : CK.iron, c2 = high ? CK.brass : CK.brass2, cx = SWEEP_L * 0.45, lx = SWEEP_L * 0.8;
  m.box(c, cx, y, 0, lx, hh - 0.08, 0.2);
  m.box(c2, cx, y + hh / 2 - 0.03, 0, lx + 0.02, 0.07, 0.28).box(c2, cx, y - hh / 2 + 0.03, 0, lx + 0.02, 0.07, 0.28);   // brass edges
  for (const z of [-0.105, 0.105]) for (let k = 0; k < 7; k++) m.geo(G.ring, c2, 0.9 + k * 1.15, y, z, hh * 0.3, hh * 0.3, 0.5);   // pierced rings along both faces
  m.glow(G.box, shade(CK.amber, high ? 0.62 : 0.55), cx, y + hh / 2 - 0.09, 0.104, lx - 0.1, 0.035, 0.01);
  m.glow(G.box, shade(CK.amber, high ? 0.62 : 0.55), cx, y + hh / 2 - 0.09, -0.104, lx - 0.1, 0.035, 0.01);
  const sp = high ? 0.66 : 0.56, tx = SWEEP_L - 0.7;   // the spade, standing up
  m.box(c2, tx, y, 0, sp, sp, 0.24, 0, 0, PI / 4).box(c, tx, y, 0, sp * 0.62, sp * 0.62, 0.27, 0, 0, PI / 4).geo(G.ring, c2, tx - sp * 0.85, y, 0, hh * 0.38, hh * 0.38, 0.8);
  m.cyl(16, c2, 0, y, 0, 0.44, hh + 0.04).cyl(12, CK.iron2, 0, y + hh / 2 + 0.06, 0, 0.2, 0.1).cyl(8, c2, 0, y + hh / 2 + 0.13, 0, 0.08, 0.06);   // hub
  m.box(c, -0.75, y, 0, 1.2, hh - 0.1, 0.24).box(c2, -0.75, y + hh / 2 - 0.06, 0, 1.22, 0.05, 0.28).cyl(12, c2, -1.4, y, 0, 0.3, hh - 0.04);   // counterweight tail
  if (high) for (let k = 0; k < 5; k++) m.sph(CK.verd, 1.2 + k * 1.6, y - hh / 2 - 0.02, 0.12, 0.12, 0.06, 0.08);   // verdigris drips
  return m.done();
}
function makeSweep(high) {
  const g = new THREE.Group(), piv = new THREE.Group();
  piv.position.set(-SWEEP_X, 0, 0);
  piv.add(makeModel(cached('ck_hand' + (high ? 'H' : 'L'), () => buildSweepHand(high)), true, MAT.vcOb));
  g.add(piv);
  g.add(litObj('ck_handBase' + (high ? 'H' : 'L'), (m) => {
    const x = -SWEEP_X;
    if (high) { m.box(CK.st2, x, 0.7, 0, 0.9, 1.4, 0.9).box(CK.st3, x, 0.08, 0, 1.15, 0.16, 1.15).box(CK.brass2, x, 1.38, 0, 1.0, 0.08, 1.0); for (let k = 0; k < 4; k++) m.box(CK.st3, x, 0.35 + k * 0.3, 0.46, 0.8, 0.02, 0.02); }
    else { m.cyl(16, CK.st3, x, 0.06, 0, 1.0, 0.12).cyl(16, CK.st2, x, 0.13, 0, 0.8, 0.06); for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; m.box(CK.brass2, x + Math.cos(a) * 0.9, 0.13, Math.sin(a) * 0.9, 0.08, 0.02, k % 3 ? 0.08 : 0.2, 0, -a, 0); } }
  }));
  g.userData.piv = piv;
  return g;
}
TRAP_OBJ.ck_sweepvis = () => makeSweep(false);
TRAP_OBJ.ck_sweephv = () => makeSweep(true);

// ---- placement ----
function v6Trap(ch, lane, zc, th, side) {
  if (ch === 'G') {
    if (th === 1) trapAdd('sw_geyser', lane, zc, th);
    else if (th === 2) trapAdd('ck_piston', lane, zc, th);
    else addObs(th === 3 ? 'meteor' : pick(OB_KINDS.low[th]), lane, zc, th);
  } else if (ch === 'Y') {
    if (th === 1) trapAdd('sw_cauldron', lane, zc, th);
    else if (th === 2) trapAdd('ck_pend', lane, zc, th);
    else addObs(th === 3 ? 'lasergate' : 'pendulum', lane, zc, th);
  } else if (ch === 'O') {
    if (th === 1 || th === 2) { const o = trapAdd(th === 1 ? 'sw_drift' : 'ck_rollgear', lane, zc, th); o.tr.s = side; }
    else addObs(th === 3 ? 'rollog' : pick(OB_KINDS.low[th]), lane, zc, th);
  }
}
function trapRow(zc, th, high) {   // a whole row to jump (W) or to slide under (w)
  if (th === 2) {
    const v = trapAdd(high ? 'ck_sweephv' : 'ck_sweepvis', 0, zc, th), s = chance(0.5) ? 1 : -1;
    v.obj.scale.x = s;
    for (const l of [-1, 0, 1]) trapAdd(high ? 'ck_sweeph' : 'ck_sweep', l, zc, th, { vis: v });
    clearProps(-s, zc - 3, zc + SWEEP_L + 2, 8);
    return;
  }
  const k = th === 3 ? (high ? 'laserbar' : 'spiketrap') : pick(OB_KINDS[high ? 'high' : 'low'][th].filter((q) => OBK[q].t === (high ? 'high' : 'low')));
  for (const l of [-1, 0, 1]) addObs(k, l, zc, th);
}

// ---- animation ----
function rollAcross(o, a, R, cols, snd) {
  const U = o.obj.userData, t = o.tr, off = t.s * a * 0.21, x = laneX(o.lane) + off, edge = ROAD_HALF + 5.5;
  if (Math.abs(x) > edge) { U.roll.visible = U.dust.visible = false; return; }
  U.roll.visible = true; U.dust.visible = Math.abs(x) < ROAD_HALF + 0.5;
  const y = R + Math.max(0, Math.abs(x) - ROAD_HALF - 0.3) * 0.4 + Math.abs(Math.sin(off * 1.9)) * 0.04;
  U.roll.position.set(off, y, 0); U.roll.rotation.z = -off / R; U.dust.position.set(off + t.s * 0.4, 0, 0);
  if (!t.snd) { t.snd = true; sfx(snd); }
  if (Math.random() < 0.35 * FR && Math.abs(x) < ROAD_HALF + 1) addPart(x + t.s * 0.4, 0.08, (o.z1 + o.z2) / 2 + rnd(-1, 1), t.s * rnd(0.3, 1), rnd(0.5, 1.4), rnd(-0.3, 0.3), rnd(0.4, 0.7), pick(cols), rnd(0.07, 0.13), -2);
}
function swingBob(o, key, build) {
  const u = o.obj.userData;
  if (!u.pend) { u.pend = makeModel(cached(key, build), true, MAT.vcOb); u.pend.position.y = SWING_Y; o.obj.add(u.pend); }
  const r = 1.2 * Math.sin(Math.max(0, o.z1 - dist) * 0.16); u.pend.rotation.z = r;
  return r;
}
function sweepAn(o, a, dt) {
  const U = o.obj.userData, t = o.tr, n = 6;
  if (!t.init) { t.init = true; t.k = -1; t.t = 0; t.A0 = Math.max(70, (speed || 14) * 3.0); t.A1 = Math.max(26, (speed || 14) * 1.1); }
  const p = clamp((t.A0 - a) / (t.A0 - t.A1), 0, 1), k = Math.min(n, Math.floor(p * n + 1e-6));
  if (k !== t.k) { if (t.k >= 0 && a < 95 && a > 0) sfx(k >= n ? 'gong' : 'tick'); if (k >= n && t.k >= 0 && a > 0) { addShake(1.2); sparks(0, 0.3, (o.z1 + o.z2) / 2, 14, [CK.brass, 0xffe0a0, 0xffffff], 3, 0.4, 0.06, 1); } t.k = k; t.t = 0; }
  t.t += dt;
  const e = k === 0 ? 0 : lerp((k - 1) / n, k / n, Math.min(1, t.t / 0.08)) + (t.t < 0.3 ? 0.014 * Math.sin(t.t * 55) * (1 - t.t / 0.3) : 0);
  U.piv.rotation.y = (PI / 2) * (1 - clamp(e, 0, 1.03));
}
Object.assign(TRAP_AN, {
  sw_geyser(o, a, dt) {
    const U = o.obj.userData, t = o.tr, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
    if (!t.init) { t.init = true; t.e = 0; t.snd = false; t.lb = 0; t.A = Math.max(36, (speed || 14) * 1.5); U.col.visible = false; U.col.scale.set(1, 0.02, 1); }
    const pre = clamp((t.A + 30 - a) / 30, 0, 1);
    U.bub.forEach((b, i) => { const ph = time * (2.2 + pre * 8) + i * 2.1; b.position.y = 0.13 + Math.abs(Math.sin(ph)) * (0.05 + pre * 0.25); b.scale.setScalar(0.6 + 0.6 * Math.abs(Math.cos(ph * 0.7))); b.visible = t.e < 0.5; });
    const rk = 0.85 + pre * 0.3 + 0.05 * Math.sin(time * (4 + pre * 10)); U.ring.scale.set(rk, 1, rk);
    if (a > t.A) {
      if (pre > 0 && Math.random() < 0.3 * pre * FR) addPart(x + rnd(-0.4, 0.4), 0.15, zc + rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(1, 2.6), rnd(-0.3, 0.3), rnd(0.3, 0.5), pick([SW.slime, SW.toxic, SW.mud]), rnd(0.05, 0.09), -6);
      if (pre > 0.3 && a < 80 && time - t.lb > 0.5 - pre * 0.3) { t.lb = time; sfx('bubble'); }
    } else if (a > -5) {
      if (!t.snd) { t.snd = true; sfx('geyser'); addShake(1.4); buzz(15); for (let i = 0; i < 26; i++) addPart(x + rnd(-0.5, 0.5), 0.3, zc + rnd(-0.5, 0.5), rnd(-2.2, 2.2), rnd(5, 10), rnd(-2.2, 2.2), rnd(0.6, 1.1), pick([SW.slime, SW.toxic, SW.mud, SW.mud2]), rnd(0.07, 0.14), -14); }
      t.e = Math.min(1, t.e + dt * 4);
      const w = 1 + 0.07 * Math.sin(time * 17);
      U.col.visible = true; U.col.scale.set(w, Math.max(0.02, smooth(t.e)) * (0.95 + 0.05 * Math.sin(time * 11)), w); U.col.rotation.y += dt * 2.2;
      if (Math.random() < 0.85 * FR) addPart(x + rnd(-0.35, 0.35), 4.3 * t.e, zc + rnd(-0.35, 0.35), rnd(-1.7, 1.7), rnd(1, 3.6), rnd(-1.7, 1.7), rnd(0.6, 1), pick([SW.slime, SW.toxic, SW.mud]), rnd(0.07, 0.13), -12);
    } else { t.e = Math.max(0, t.e - dt * 2); U.col.scale.y = Math.max(0.02, t.e); U.col.visible = t.e > 0.03; }
  },
  sw_cauldron(o, a) {
    const r = swingBob(o, 'sw_cauldronB', buildCauldron), t = o.tr;
    if (a > 0 && a < 70 && Math.random() < 0.3 * FR) addPart(laneX(o.lane) + Math.sin(r) * 2.05, SWING_Y - Math.cos(r) * 2.05, (o.z1 + o.z2) / 2, rnd(-0.2, 0.2), -0.5, 0, rnd(0.4, 0.7), shade(SW.toxic, 0.7), rnd(0.04, 0.07), -9, true);
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('swing'); }
  },
  sw_drift(o, a) { rollAcross(o, a, 0.44, [SW.mud, SW.mud2, SW.slime], 'rumble'); },
  ck_piston(o, a, dt) {
    const U = o.obj.userData, t = o.tr, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
    if (!t.init) { t.init = true; t.last = 1; t.A = Math.max(34, (speed || 14) * 1.45); }
    let h;
    if (a <= t.A) h = a < -4 ? clamp((-4 - a) / 8, 0, 1) * 1.7 : 0;
    else {
      const q = 1 - (((a - t.A) / 9) % 1);   // one stroke per 9 m of approach: a slow lift, a fast slam, a short rest
      h = q < 0.62 ? 1.7 * smooth(q / 0.62) : q < 0.8 ? 1.7 * (1 - ((q - 0.62) / 0.18) ** 2) : 0;
    }
    if (h <= 0.001 && t.last > 0.001 && a > -2) {
      if (a < 95) sfx('piston');
      if (a < 60) { addShake(a <= t.A + 1 ? 1.6 : 0.6); sparks(x, 0.15, zc, 10, [0xffd27a, 0xffffff, CK.brass], 3.5, 0.35, 0.06, 1); }
      for (let i = 0; i < 10; i++) addPart(x + rnd(-1.1, 1.1), 0.12, zc + rnd(-0.6, 0.6), rnd(-1.5, 1.5), rnd(0.3, 1.2), rnd(-0.6, 0.6), rnd(0.5, 0.9), pick([0xe8e4ec, 0xc8c4d0, 0xffffff]), rnd(0.1, 0.18), 1.5);
    }
    t.last = h; U.ham.position.y = h;
    if (a <= t.A && a > -2 && Math.random() < 0.25 * FR) addPart(x + (Math.random() < 0.5 ? -1.24 : 1.24), 3.2, zc - 0.26, rnd(-0.3, 0.3), rnd(0.6, 1.4), rnd(-0.2, 0.2), rnd(0.6, 1), pick([0xe8e4ec, 0xffffff]), rnd(0.1, 0.16), 1.2);
  },
  ck_pend(o, a) {
    const r = swingBob(o, 'ck_pendB', buildClockBob), t = o.tr;
    if (a > 1 && a < 60 && Math.abs(r) < 0.1 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('tick'); }
  },
  ck_rollgear(o, a) { rollAcross(o, a, 0.5, [CK.sand2, CK.st, CK.brass], 'grind'); },
  ck_sweepvis: sweepAn, ck_sweephv: sweepAn
});

/* ---- floors that give way, in every world: the planks / slabs / tiles over the hole are lighter than the floor around them ---- */
const COLT = {
  1: { wall: 0x3a2e22, floor: 0x24402e, film: SW.slime, glow: shade(SW.toxic, 0.45), beam: SW.plankD, rim: SW.plank2, chunk: [0x6e6a4a, 0x625e40, 0x787452], nail: 0x2a2a2a, spot: SW.moss,
    dust: [0x8a8a5a, 0x6e6a4a, 0xa0a070], chips: [SW.plank, SW.plank2, SW.moss], splash: [SW.slime, shade(SW.toxic, 0.8), SW.mud], snd: 'splash', y: -0.55 },
  2: { wall: CK.st3, floor: 0x141218, film: 0x1a1820, glow: shade(CK.amber, 0.45), beam: CK.iron, rim: CK.brass2, chunk: [0xa8a2b2, 0x9a94a6, 0xb2acbc], nail: CK.brass2, spot: 0x5a5466,
    dust: [0xc8c0d0, 0xa8a0b0, CK.sand], chips: [CK.st, CK.st2, CK.sand2], splash: [0xffd27a, CK.amber, 0xffffff], snd: 'thud', y: -1.4 },
  3: { wall: 0x2a2038, floor: 0x0e0a18, film: 0x1a1030, glow: 0x6a3ab0, beam: 0x3a2e48, rim: 0x6a52a0, chunk: [0x5a4a7a, 0x4e406e, 0x66568a], nail: 0x9ad8ff, spot: 0x3ab8cc,
    dust: [0x9ad8ff, 0x6a52a0, 0xffffff], chips: [0x5a4a7a, 0x8a72c0, 0x3ab8cc], splash: [0x9ad8ff, 0xc8a0ff, 0xffffff], snd: 'shard', y: -1.4 }
};
function buildCollapsePitT(L, th) {
  const P = COLT[th], inn = new MB(), rim = new MB(), w = 2.2, t = 0.12, dep = th === 1 ? 1.4 : 2.0;
  for (const s of [-1, 1]) inn.box(shade(P.wall, 0.8), (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, L, 0, 0, 0, 0.15);
  inn.box(P.wall, 0, -dep / 2, -L / 2 - t / 2, w + 2 * t, dep, t).box(shade(P.wall, 0.6), 0, -dep / 2, L / 2 + t / 2, w + 2 * t, dep, t);
  inn.box(P.floor, 0, P.y - 0.04, 0, w, 0.04, L);
  for (let z = L / 2 - 0.6; z > -L / 2; z -= 1.1) inn.glow(G.box, P.glow, -0.6 + hash((z * 7) | 0) * 1.2, P.y - 0.015, z, 0.3 + hash((z * 3) | 0) * 0.5, 0.01, 0.05);
  if (th === 1) for (let k = 0; k < Math.round(L); k++) inn.sph(k & 1 ? SW.bone : SW.dead, -0.8 + hash(k + 600) * 1.6, P.y + 0.02, L / 2 - 0.4 - hash(k + 601) * (L - 0.8), 0.08, 0.03, 0.12);
  if (th === 2) for (let z = L / 2 - 1.0; z > -L / 2 + 0.6; z -= 1.6) { const x = hash((z * 5) | 0) > 0.5 ? -0.5 : 0.5; inn.cyl(16, k2(z) ? CK.brass2 : CK.bronze, x, -1.0, z, 0.5, 0.1); inn.cyl(8, CK.iron, x, -0.95, z, 0.12, 0.2); for (let q = 0; q < 10; q++) { const a = q / 10 * PI * 2; inn.box(CK.brass2, x + Math.cos(a) * 0.55, -1.0, z + Math.sin(a) * 0.55, 0.1, 0.1, 0.1, 0, -a, 0); } }
  if (th === 3) for (let k = 0; k < Math.round(L * 1.2); k++) inn.oct(k & 1 ? 0x3ab8cc : 0x8a52cc, -0.8 + hash(k + 640) * 1.6, -0.9 - hash(k + 641) * 0.4, L / 2 - 0.3 - hash(k + 642) * (L - 0.6), 0.06, 0.22, 0.06, hash(k) * 0.8, k, 0);
  for (const s of [-1, 1]) inn.box(P.beam, s * 0.98, -0.2, 0, 0.16, 0.2, L);
  for (let z = L / 2 - 1.5; z > -L / 2 + 0.5; z -= 3) inn.box(P.beam, 0, -0.32, z, w, 0.12, 0.14);
  for (const s of [-1, 1]) rim.box(P.rim, (w / 2 + 0.07) * s, 0.02, 0, 0.14, 0.04, L);
  const mask = new THREE.PlaneGeometry(w, L - 0.1); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}
function k2(z) { return (Math.round(z * 3) & 1) === 0; }
function buildColChunkT(th) {
  const P = COLT[th], m = new MB();
  for (let i = 0; i < 3; i++) {
    const z = 0.44 - i * 0.44;
    m.box(P.chunk[i], 0, -0.005, z, 2.2, 0.06, 0.42);
    if (th === 1) { m.box(P.spot, -0.5 + i * 0.4, 0.028, z + 0.08, 0.3, 0.005, 0.14); for (const x of [-1.0, 1.0]) m.box(P.nail, x, 0.027, z, 0.03, 0.006, 0.03); }
    else if (th === 2) { m.box(P.nail, 0, 0.028, z + 0.2, 2.2, 0.005, 0.03); m.box(0x3a3442, -0.3 + i * 0.3, 0.028, z - 0.05, 0.4, 0.005, 0.02, 0, 0.5 - i * 0.4, 0); }
    else { m.box(P.nail, -0.4 + i * 0.35, 0.028, z, 0.5, 0.005, 0.02, 0, 0.4 * (i - 1), 0); m.box(P.spot, 0.5 - i * 0.3, 0.028, z + 0.1, 0.02, 0.005, 0.25, 0, 0.3, 0); }
  }
  return m.done();
}
function collapseObjT(nr, th) {
  return poolGet('col:' + th + ':' + nr, () => {
    const L = nr * ROW, d = cached('colpit:' + th + ':' + nr, () => buildCollapsePitT(L, th)), grp = new THREE.Group();
    const a = new THREE.Mesh(d.inner, MAT.vc); a.renderOrder = -2; a.receiveShadow = true; grp.add(a);
    if (d.innerGlow) { const ag = new THREE.Mesh(d.innerGlow, MAT.glow); ag.renderOrder = -2; grp.add(ag); }
    const b = new THREE.Mesh(d.mask, MAT.mask); b.renderOrder = -1; grp.add(b);
    grp.add(makeModel(d.rim, false));
    const cg = cached('colchunk:' + th, () => buildColChunkT(th)).lit, n = Math.max(1, Math.round(L / 1.32)), cd = L / n, chunks = [];
    for (let i = 0; i < n; i++) { const me = new THREE.Mesh(cg, MAT.vc); me.receiveShadow = true; me.userData.z0 = L / 2 - (i + 0.5) * cd; me.scale.z = cd / 1.32; grp.add(me); chunks.push(me); }
    grp.userData.chunks = chunks;
    return grp;
  });
}
function addCollapse(lane, z, span, th) {
  if (!th) { addCollapse__v6(lane, z, span, th); return; }
  const nr = Math.max(1, Math.floor(span / ROW + 0.001)), L = nr * ROW;
  const o = { type: 'pit', kind: 'collapse', lane, z1: z, z2: z + L, hw: 1.0, h0: 0, h1: 0.05, theme: th, col: { s: 0, t: 0 } };
  o.obj = collapseObjT(nr, th);
  for (const c of o.obj.userData.chunks) { c.visible = true; c.position.set(0, 0, c.userData.z0); c.rotation.set(0, 0, 0); c.userData.vy = 0; c.userData.sp = false; }
  o.obj.position.set(laneX(lane), 0, zOf(z + L / 2)); o.obj.scale.set(1, 1, 1); o.obj.rotation.set(0, 0, 0);
  OBS.push(o);
}
function colUpdate(o, dt) {
  if (!o.theme) { colUpdate__v6(o, dt); return; }
  const P = COLT[o.theme], c = o.col, g = o.obj; if (!g || c.s > 2) return;
  const ah = o.z1 - dist, v = Math.max(14, speed * dashMul()), ch = g.userData.chunks, x0 = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (c.s === 0) { if (ah < Math.max(55, v * 2.3)) { c.s = 1; c.t = 0; sfx('creak'); } return; }
  c.t += dt;
  if (c.s === 1) {
    const k = Math.min(1, 0.35 + c.t / 0.45);
    for (const m of ch) { m.position.y = (Math.random() - 0.3) * 0.1 * k; m.rotation.x = (Math.random() - 0.5) * 0.16 * k; m.rotation.z = (Math.random() - 0.5) * 0.08 * k; }
    for (let i = 0; i < 2; i++) if (Math.random() < 0.7 * FR) addPart(x0 + rnd(-1.05, 1.05), 0.06, rnd(o.z1, o.z2), rnd(-0.4, 0.4), rnd(0.6, 1.8), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick(P.dust), rnd(0.05, 0.11), -2);
    if (ah < Math.max(38, v * 1.55) || c.t > 0.9) {
      c.s = 2; c.t = 0; sfx('crack'); addShake(2);
      ch.forEach((m, i) => { const u = m.userData; u.vy = rnd(0.5, 1.5); u.d = i * 0.035; u.wr = rnd(-3.5, 3.5); u.wz = rnd(-1.2, 1.2); u.sp = false; });
      for (let i = 0; i < 18; i++) addPart(x0 + rnd(-1, 1), 0.06, rnd(o.z1, o.z2), rnd(-1.5, 1.5), rnd(1.5, 4), rnd(-1, 1), rnd(0.5, 0.8), pick(P.chips), rnd(0.05, 0.1), -14);
    }
  } else {
    let live = false;
    for (const m of ch) {
      const u = m.userData; if (!m.visible) continue;
      live = true; if (c.t < u.d) continue;
      u.vy -= 22 * dt; m.position.y += u.vy * dt; m.rotation.x += u.wr * dt; m.rotation.z += u.wz * dt;
      if (!u.sp && m.position.y < P.y - 0.05) { u.sp = true; if (m === ch[0]) sfx(P.snd); for (let i = 0; i < 4; i++) addPart(x0 + rnd(-0.9, 0.9), P.y, zc - m.position.z, rnd(-1, 1), rnd(1.5, 3.2), rnd(-0.5, 0.5), rnd(0.3, 0.5), pick(P.splash), rnd(0.04, 0.08), -10, o.theme !== 1); }
      if (m.position.y < P.y - 0.8) m.visible = false;
    }
    if (!live) c.s = 3;
  }
}

/* ---- section signs: the section's name on the world's own signpost; a trap pass also hangs a red lamp, a breather a warm one ---- */
const SEC_MATS = {};
function makeSecSign(name) {
  const [, ths, t] = name.split(':'), th = +ths;
  const post = th === 3 ? 'signpostm' : th === 2 ? 'signpostc' : 'signpost';
  const grp = makeModel(cached('prop:' + post, () => buildProp(post)));
  if (!SEC_MATS[name]) { const c = boardCanvas([SEC_NAME[t][th]], th === 3 ? 'metal' : th === 2 ? 'brass' : 'wood'); SEC_MATS[name] = { mat: toon({ map: tex(c) }, { NO_AO: '' }), w: c.width, h: c.height }; }
  const sb = SEC_MATS[name], sc = 0.034;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(sb.w * sc, sb.h * sc), sb.mat);
  board.position.set(0, 2.32, 0.07); board.castShadow = true; grp.add(board);
  if (t === 'trap' || t === 'rest') {
    const red = t === 'trap', c = red ? 0xff5a3a : 0xffc060;
    grp.add(makeModel(cached('secLamp:' + t, () => { const m = new MB(); m.box(0x2a2420, 0, 2.95, 0, 0.05, 0.36, 0.05).box(0x2a2420, 0, 2.76, 0, 0.22, 0.04, 0.22).box(0x2a2420, 0, 2.5, 0, 0.26, 0.04, 0.26); for (const [x, z] of [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) m.box(0x2a2420, x, 2.63, z, 0.025, 0.24, 0.025); m.gsph(c, 0, 2.63, 0, 0.08); if (red) for (const s of [-1, 1]) m.box(0x9a2a22, s * 0.42, 1.95, 0.04, 0.16, 0.5, 0.01, 0, 0, s * 0.08); return m.done(); })));
  }
  return grp;
}
function makeProp(name) { return name.startsWith('sec:') ? makeSecSign(name) : makeProp__v6(name); }
for (let th = 0; th < 4; th++) for (const t of SEC_TYPES) PROP_NAMES.push('sec:' + th + ':' + t);
