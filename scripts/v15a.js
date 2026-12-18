/* ===== V15-A · MAĞARA YOLLARI: before each world's border gallery the road runs through a long cave hewn into the mountain: a rock
   face with a carved mouth, then CAVE_L metres of rough rock walls under a vault (crown 14 m: the dove flight and its camera pass),
   with the world's own furniture (timber frames, bone ribs, brass rings, crystals, lava seams, icicles, carved sandstone), torches
   every 8 m, the light dimmed and the view narrowed as in the gallery. The world blend happens out of sight in here. Visual only:
   the road, its obstacles and the hitboxes are those of the open road (the bot sees no difference). Roadside props are not set
   inside the mountain. ASSET SLOT (cave): buildCave(th, v), buildCaveMouth(th); CAVE_X walls, CAVE_SP spring of the vault. ===== */
const CAVE_L = 168, CAVE_SEG = 24, CAVE_X = 6.4, CAVE_SP = 8, CAVE_R = 6.2;
const CAVE = { placed: new Set() };
// where the cave of the border nb starts and ends (world z)
const caveZ0 = (nb) => nb - 22 - CAVE_L, caveZ1 = (nb) => nb - 22;
function inCave(z, pad) { const nb = Math.ceil(z / WORLD_LEN) * WORLD_LEN; if (nb <= 0) return false; pad = pad || 0; return z > caveZ0(nb) - pad && z < caveZ1(nb) + pad; }
const CAVE_EXTRA = ['roots', 'fungus', 'brass', 'crystal', 'lava', 'bone', 'ice', 'sand', 'star'];
function buildCave(th, v) {
  const m = new MB(), [st, st2, acc, moss] = TUN_STYLE[th] || TUN_STYLE[0], ex = CAVE_EXTRA[th] || 'roots', r = mulberry32(900 + th * 17 + v * 5), HL = CAVE_SEG / 2;
  for (let z = HL; z > -HL; z -= 4) {
    for (const s of [-1, 1]) {
      // the wall: two rough rock masses on a footing, the lower one leaning in a little
      m.rock(1000 + th * 97 + v * 31 + Math.round(z) * 3 + (s > 0 ? 1 : 0), r() < 0.5 ? st : st2, (CAVE_X + 0.9) * s, 2.2, z - 2, 1.6, 2.8, 2.6, true, 0.35);
      m.rock(2000 + th * 97 + v * 31 + Math.round(z) * 3 + (s > 0 ? 1 : 0), r() < 0.5 ? st2 : st, (CAVE_X + 1.2) * s, 6.2, z - 2, 1.7, 2.6, 2.6, true, 0.35);
      m.box(st2, (CAVE_X + 2.2) * s, CAVE_SP / 2, z - 2, 1.6, CAVE_SP + 0.4, 4.2);   // the solid behind (no gaps to the sky)
    }
    // the vault: a ring of rough rocks over the spring line, a solid shell behind
    for (let k = 0; k < 9; k++) { const a = PI * (k + 0.5) / 9; m.rock(3000 + th * 97 + v * 31 + Math.round(z) * 11 + k, (k + v) & 1 ? st : st2, Math.cos(a) * (CAVE_R + 0.6), CAVE_SP + Math.sin(a) * (CAVE_R + 0.6), z - 2, 1.5, 1.3, 2.4, false, 0.3); }
    for (let k = 0; k < 7; k++) { const a = PI * (k + 0.5) / 7; m.box(st2, Math.cos(a) * (CAVE_R + 1.8), CAVE_SP + Math.sin(a) * (CAVE_R + 1.8), z - 2, 3.4, 0.8, 4.2, 0, 0, a - PI / 2); }
  }
  // every 8 m: the world's furniture and a pair of torches
  for (let z = HL - 4; z > -HL; z -= 8) {
    if (ex === 'roots' || ex === 'sand') {   // timber frames (sandstone: carved lintel)
      const c = ex === 'sand' ? st : 0x5a3e26, cD = ex === 'sand' ? st2 : 0x3e2a1a;
      for (const s of [-1, 1]) m.box(c, (CAVE_X - 0.5) * s, 3.6, z, 0.5, 7.2, 0.5).box(cD, (CAVE_X - 0.5) * s, 7.3, z, 0.7, 0.3, 0.7);
      m.box(c, 0, 7.5, z, 2 * CAVE_X - 0.4, 0.55, 0.55).box(cD, 0, 7.15, z, 2 * CAVE_X - 1, 0.15, 0.6);
      for (const s of [-1, 1]) m.box(c, (CAVE_X - 1.4) * s, 6.6, z, 0.3, 1.8, 0.3, 0, 0, 0.8 * s);
      if (ex === 'roots') for (let k = 0; k < 6; k++) { const x = (r() - 0.5) * 9, l = 1 + r() * 2.5; m.cyl(5, k & 1 ? moss : 0x4a3a2a, x, CAVE_SP + CAVE_R - 0.6 - l / 2 - Math.abs(x) * 0.5, z - 2 + r() * 2, 0.05, l); }
      if (ex === 'sand') for (let k = 0; k < 5; k++) m.gbox(acc, (k - 2) * 1.4, 7.5, z + 0.29, 0.3, 0.2, 0.02);
    } else if (ex === 'fungus') {
      for (let k = 0; k < 8; k++) { const s = k & 1 ? 1 : -1, y = 1 + r() * 6; m.geo(G.hemi, k % 3 ? 0x5a8a4a : 0x8a5a7a, (CAVE_X - 0.4) * s, y, z - r() * 6, 0.35 + r() * 0.3, 0.12, 0.35, 0, 0, PI / 2 * s, 0, true); m.gsph(0x9ef6a0, (CAVE_X - 0.5) * s, y - 0.05, z - 1, 0.05); }
      for (let k = 0; k < 7; k++) { const x = (r() - 0.5) * 10, l = 1.5 + r() * 3; m.cyl(5, moss, x, CAVE_SP + CAVE_R - 0.8 - l / 2 - Math.abs(x) * 0.4, z - r() * 6, 0.04, l); }
    } else if (ex === 'brass') {
      m.geo(G.ring, 0xb08a3a, 0, CAVE_SP, z, CAVE_R - 0.1, CAVE_R - 0.1, 2.2, 0, 0, 0);
      for (const s of [-1, 1]) { m.box(0xb08a3a, (CAVE_X - 0.4) * s, 3.8, z, 0.35, 7.6, 0.35); m.cyl(8, 0x8a6a2a, (CAVE_X - 0.6) * s, 5.5, z - 4, 0.22, 8, PI / 2, 0, 0); }
      for (let k = 0; k < 3; k++) { const a = PI * (0.25 + k * 0.25); m.geo(G.cyl16, 0x8a6a2a, Math.cos(a) * (CAVE_R - 0.4), CAVE_SP + Math.sin(a) * (CAVE_R - 0.4), z - 4, 0.9, 0.18, 0.9, PI / 2, 0, 0); m.gsph(acc, Math.cos(a) * (CAVE_R - 0.4), CAVE_SP + Math.sin(a) * (CAVE_R - 0.4), z - 3.88, 0.12); }
    } else if (ex === 'crystal' || ex === 'ice') {
      const cc = ex === 'ice' ? 0xcfe8f6 : 0x8a6aff;
      for (let k = 0; k < 6; k++) { const s = k & 1 ? 1 : -1, y = 0.4 + r() * 3; m.glow(G.cone6, k % 3 ? cc : acc, (CAVE_X - 0.6) * s, y, z - r() * 6, 0.25 + r() * 0.25, 1.2 + r() * 1.5, 0.25, 0, 0, -0.5 * s); }
      for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * 10, l = 0.6 + r() * (ex === 'ice' ? 2.6 : 1.4), y = CAVE_SP + Math.sqrt(Math.max(0, CAVE_R * CAVE_R - x * x)) - 0.4; m.cone(6, ex === 'ice' ? 0xdcecf6 : cc, x, y - l / 2, z - r() * 6, 0.16 + r() * 0.1, l, PI, 0, 0); }
    } else if (ex === 'lava') {
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.gbox(k === 1 ? 0xffb040 : acc, (CAVE_X - 0.15) * s, 0.6 + k * 2.1 + r(), z - r() * 6, 0.04, 0.5 + r() * 1.2, 0.12, 0.3 * k, 0, 0);
      for (let k = 0; k < 4; k++) m.gbox(acc, (r() - 0.5) * 8, CAVE_SP + CAVE_R - 0.3, z - r() * 6, 1.4, 0.04, 0.12, 0, r() * 3, 0);
    } else if (ex === 'star') {   // Yıldız Vadisi: balbals in niches, felt hangings, the Yedi Han and the Demir Kazık glowing on the vault
      const s = ((z / 8) | 0) & 1 ? 1 : -1, bx = (CAVE_X - 0.7) * s;
      m.box(st2, (CAVE_X - 0.2) * s, 1.4, z - 2, 0.3, 2.8, 1.6).box(0x4a4840, bx, 0.25, z - 2, 0.7, 0.5, 0.8);   // the niche and its plinth
      m.box(0x8a8478, bx, 1.15, z - 2, 0.46, 1.0, 0.34).sph(0x8a8478, bx, 1.92, z - 2, 0.22, 0.26, 0.2).box(0x6e6a60, bx, 2.1, z - 2, 0.36, 0.06, 0.3);
      m.box(0x6e6a60, bx - 0.25 * s, 1.35, z - 1.82, 0.12, 0.12, 0.3).cyl(6, 0xc8902a, bx - 0.25 * s, 1.42, z - 1.66, 0.08, 0.14);   // the cup in its hands
      const fs = -s, fx = (CAVE_X - 0.25) * fs;   // a felt hanging on the other wall: red ground, ochre border, a blue horn motif
      m.box(0xa83a2a, fx, 3.2, z - 2, 0.06, 2.6, 1.8).box(0xc8902a, fx - 0.02 * fs, 3.2, z - 2, 0.06, 2.3, 0.12).box(0xc8902a, fx - 0.02 * fs, 4.4, z - 2, 0.06, 0.12, 1.6).box(0xc8902a, fx - 0.02 * fs, 2.0, z - 2, 0.06, 0.12, 1.6);
      for (const d of [-1, 1]) m.box(0x3a5a8a, fx - 0.04 * fs, 3.4, z - 2 + d * 0.35, 0.06, 0.5, 0.12, d * 0.6, 0, 0).box(0x3a5a8a, fx - 0.04 * fs, 3.0, z - 2 + d * 0.2, 0.06, 0.12, 0.4);
      m.box(0x4a3222, fx - 0.1 * fs, 4.6, z - 2, 0.12, 0.12, 2.1);
      // the stars carved and set with star-iron on the vault: seven in the Yedi Han's shape, the Demir Kazık bright above them
      const SH = [[-0.5, 0.0], [-0.25, 0.08], [0.0, 0.04], [0.2, 0.12], [0.36, 0.0], [0.52, 0.16], [0.3, 0.26]];
      for (const [ax, az] of SH) { const a = PI * (0.5 + ax * 0.55), y = CAVE_SP + Math.sin(a) * (CAVE_R - 0.35); m.gsph(0xffe2a0, Math.cos(a) * (CAVE_R - 0.35), y, z - 3 + az * 6, 0.09); }
      { const a = PI * 0.42; m.gsph(0xfff6dc, Math.cos(a) * (CAVE_R - 0.35), CAVE_SP + Math.sin(a) * (CAVE_R - 0.35), z - 5.5, 0.14); }
      for (let k = 0; k < 3; k++) m.gbox(0xffe2a0, (CAVE_X - 1.0 - r() * 0.6) * (k & 1 ? 1 : -1), 0.15, z - r() * 6, 0.12, 0.3 + r() * 0.3, 0.1, 0.3, r() * 3, 0.4);   // star-iron shards
    } else if (ex === 'bone') {
      for (let k = 0; k < 11; k++) { const a = PI * (k + 0.5) / 11; m.box(0xd8d0bc, Math.cos(a) * (CAVE_R - 0.3), CAVE_SP + Math.sin(a) * (CAVE_R - 0.3), z, 1.9, 0.32, 0.42, 0, 0, a - PI / 2); }
      for (const s of [-1, 1]) { m.box(0xd8d0bc, (CAVE_X - 0.35) * s, CAVE_SP / 2, z, 0.42, CAVE_SP, 0.42); m.sph(0xd8d0bc, (CAVE_X - 0.4) * s, 2.4, z + 0.3, 0.3, 0.3, 0.26); m.gsph(acc, (CAVE_X - 0.5) * s, 2.45, z + 0.55, 0.06); }
    }
    // torches on both walls
    for (const s of [-1, 1]) {
      const bx = (CAVE_X - 0.45) * s;
      m.box(0x2e2620, bx, 2.9, z - 4, 0.14, 0.7, 0.14, 0, 0, -0.35 * s).cone(6, 0x3a302a, bx - 0.12 * s, 3.3, z - 4, 0.16, 0.22, PI, 0, 0);
      m.glow(G.cone8, ex === 'ice' || ex === 'crystal' ? acc : 0xff8a3a, bx - 0.12 * s, 3.62, z - 4, 0.13, 0.42, 0.13).gsph(0xfff0c0, bx - 0.12 * s, 3.48, z - 4, 0.06);
    }
  }
  return m.done();
}
// the mountain face around the mouth: a wide rock wall rising well above the vault, a carved frame round the opening
function buildCaveMouth(th) {
  const m = new MB(), [st, st2, acc] = TUN_STYLE[th] || TUN_STYLE[0], r = mulberry32(700 + th);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) m.rock(5000 + th * 13 + k * 2 + (s > 0 ? 1 : 0), k & 1 ? st : st2, (CAVE_X + 4 + k * 5.2) * s, 6 + r() * 6, 1 + r() * 2, 4 + r() * 2, 9 + r() * 6, 4, true, 0.4);
  for (let k = 0; k < 7; k++) m.rock(5100 + th * 13 + k, k & 1 ? st2 : st, (k - 3) * 6, CAVE_SP + CAVE_R + 5 + r() * 3, 1.5, 5, 5 + r() * 2, 4, true, 0.4);
  m.box(st2, 0, CAVE_SP + CAVE_R + 2.5, 2.5, 2 * CAVE_X + 6, 4, 3);
  for (let k = 0; k < 13; k++) { const a = PI * k / 12; m.box(k & 1 ? st : st2, Math.cos(a) * (CAVE_R + 0.5), CAVE_SP + Math.sin(a) * (CAVE_R + 0.5), 0.4, 1.5, 1.2, 1.2, 0, 0, a - PI / 2); }
  for (const s of [-1, 1]) m.box(st, (CAVE_X - 0.1) * s, CAVE_SP / 2, 0.4, 1.3, CAVE_SP, 1.3);
  m.box(st2, 0, CAVE_SP + CAVE_R + 0.9, 0.5, 1.2, 1.4, 1.4).gbox(acc, 0, CAVE_SP + CAVE_R + 0.9, 1.22, 0.4, 0.6, 0.02);
  for (const s of [-1, 1]) { m.box(0x3a302a, (CAVE_X + 0.9) * s, 2.7, 1.2, 0.32, 0.1, 0.32).cone(6, 0x3a302a, (CAVE_X + 0.9) * s, 2.9, 1.2, 0.3, 0.32, PI, 0, 0); m.glow(G.cone8, acc, (CAVE_X + 0.9) * s, 3.28, 1.2, 0.17, 0.5, 0.17); }
  return m.done();
}
function placeCave(nb) {
  if (CAVE.placed.has(nb) || nb <= 0) return;
  CAVE.placed.add(nb);
  const th = themeAt(nb - 1), z0 = caveZ0(nb);
  GATES.push({ z: z0, cave: true, obj: poolGet('cavem:' + th, () => makeModel(cached('cavem:' + th, () => buildCaveMouth(th)))) });
  for (let i = 0; i < CAVE_L / CAVE_SEG; i++) { const v = (nb / WORLD_LEN + i) % 3; GATES.push({ z: z0 + CAVE_SEG / 2 + i * CAVE_SEG, cave: true, obj: poolGet('cave:' + th + ':' + v, () => makeModel(cached('cave:' + th + ':' + v, () => buildCave(th, v)))) }); }
}
// laid when the spawner is still well short of the mouth, so nothing pops in
function spawnAll() {
  spawnAll__v15a();
  const nb = Math.ceil((SP.cursor + 1) / WORLD_LEN) * WORLD_LEN;
  if (SP.cursor > caveZ0(nb) - 40 && STATE !== 'menu') placeCave(nb);
}
function resetRun() { resetRun__v15a(); CAVE.placed.clear(); }
// no roadside props inside the mountain
function addProp(p, z, side, sc) { if (Math.abs(p.x) < 18 && inCave(z, 4)) return; addProp__v15a(p, z, side, sc); }
// the light and the view: from the cave mouth through the gallery
function tunnelK() {
  if (STATE === 'menu') return 0;
  const nb = Math.round(dist / WORLD_LEN) * WORLD_LEN; if (nb <= 0) return 0;
  const g = 1 - smooth(clamp((Math.abs(dist - nb) - 15) / 9, 0, 1));
  const nc = Math.ceil(dist / WORLD_LEN) * WORLD_LEN, c = CAVE.placed.has(nc) ? smooth(clamp((dist - caveZ0(nc) + 3) / 10, 0, 1)) * (dist < nc ? 1 : 0) : 0;
  return Math.max(g, c);
}
