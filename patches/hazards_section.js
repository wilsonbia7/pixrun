/* ===== v0.11 · zone hazards: collapsed plank gap (boardwalk), deep pool (ford), spike pit, fallen column, broken lintel and ancient walls (ruins), spiked water wheel (ford)
   Each one reuses the collision shape of an existing forest kind (pit / low / high / block), so patterns stay exactly as passable (the bot checks it).
   ASSET SLOT (zone hazards): buildZonePit('plankgap' | 'spikepit' | 'deeppool'), NEW_OB.column, NEW_OB.ruinarch, buildRollerWheel + buildRollerTrench, buildRuinWall(L) */
// (OBK was already scaled ×1.15 for low / small / pit kinds above, so the pits copy the scaled forest bog, and the new low kinds give their real size)
Object.assign(OBK, {
  plankgap: { ...OBK.bog }, spikepit: { ...OBK.bog }, deeppool: { ...OBK.bog },
  column: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 }, ruinarch: { t: 'high', h0: 1.1, h1: 1.95, d: 0.9, hw: 1.15 }, roller: { t: 'low', h1: 1.12, d: 2.0, hw: 1.15 }
});
OB_GEO_S.column = [1, 1, 1];
// forest L / H letters per zone (pits are matched to the ground of each obstacle by zonePit)
const ZONE_KINDS = { [Z_FORD]: { low: ['roller', 'roller', 'boulder', 'mosslog', 'bog', 'spikelog'] }, [Z_RUIN]: { low: ['column', 'column', 'boulder', 'stumps', 'bog'], high: ['ruinarch', 'ruinarch', 'vinearch', 'pendulum'] } };
function zonePit(kind, wz) { if (OBK[kind].t !== 'pit' || themeAt(wz) !== 0) return kind; const z = zoneAt(wz); return z === Z_BRIDGE ? 'plankgap' : z === Z_RUIN ? 'spikepit' : z === Z_FORD ? 'deeppool' : 'bog'; }
NEW_OB.column = () => {   // a column drum lying across the lane: radius 0.5 → exactly the low hitbox (top 1.0, depth 1.0)
  const m = new MB(), st = 0xbab2a2, st2 = 0xa49c8c;
  m.cylX(16, st, 0, 0.5, 0, 0.5, 2.3);
  for (const x of [-0.75, -0.25, 0.25, 0.75]) m.cylX(16, st2, x, 0.5, 0, 0.512, 0.05);
  for (const s of [-1, 1]) m.cylX(16, 0xc8c0ae, s * 1.13, 0.5, 0, 0.46, 0.05);
  m.sph(C.moss, -0.3, 0.95, 0.05, 0.6, 0.1, 0.3).sph(C.moss2, 0.6, 0.93, -0.1, 0.35, 0.08, 0.25);
  m.rock(171, st2, 1.3, 0.0, 0.35, 0.22, 0.16, 0.2).rock(172, st2, -1.25, 0.0, -0.4, 0.2, 0.14, 0.22);
  m.gbox(0x5affa0, 0, 0.5, 0.505, 0.6, 0.06, 0.02);
  return m.done();
};
NEW_OB.ruinarch = () => {   // cracked lintel on two broken pillars: the stone fills 1.1–1.9 m across the lane, so it reads as "slide"
  const m = new MB(), st = 0xb4ac9c, st2 = 0x9a9488;
  for (const s of [-1, 1]) { m.cyl(8, st, s * 1.3, 1.25, 0, 0.26, 2.5).cyl(8, st2, s * 1.3, 0.1, 0, 0.36, 0.2).box(0xc8c0ae, s * 1.3, 2.55, 0, 0.62, 0.14, 0.62); m.sph(C.moss, s * 1.3, 2.66, 0, 0.3, 0.07, 0.3); }
  m.box(st, 0, 1.5, 0, 3.0, 0.8, 0.7, 0, 0, 0.03, 0.05).box(st2, 0, 1.13, 0, 2.7, 0.05, 0.72);
  for (let i = 0; i < 7; i++) { const x = -1.05 + i * 0.35, l = 0.03 + hash(i + 31) * 0.04; m.cyl(5, i & 1 ? C.moss2 : C.leaf, x, 1.1 - l / 2, 0.3, 0.025, l); }
  m.sph(C.moss, -0.5, 1.92, 0, 0.7, 0.08, 0.3);
  m.gbox(0x5affa0, 0, 1.55, 0.36, 1.6, 0.08, 0.02).gbox(0x5affa0, -0.9, 1.55, 0.36, 0.08, 0.3, 0.02).gbox(0x5affa0, 0.9, 1.55, 0.36, 0.08, 0.3, 0.02);
  return m.done();
};
// spiked water wheel turning in a trench across the lane; axle at road level, paddles to 1.0 m, spike tips to 1.15 m
function buildRollerWheel() {
  const m = new MB();
  m.cylX(12, 0x5a4a3a, 0, 0, 0, 0.14, 2.5);
  for (const s of [-1, 1]) { m.geo(G.ring, C.bark, s * 0.98, 0, 0, 0.9, 0.9, 0.9, 0, PI / 2, 0, 0, true); m.cylX(12, C.bark2, s * 0.98, 0, 0, 0.2, 0.16); }
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * PI * 2, c = Math.cos(a), sn = Math.sin(a);
    m.box(k & 1 ? 0x9a6438 : 0x8a5630, 0, c * 0.84, sn * 0.84, 1.9, 0.34, 0.07, a, 0, 0);
    for (const x of [-0.6, 0, 0.6]) m.cone(6, 0xe6e0d0, x, c * 1.02, sn * 1.02, 0.06, 0.26, a, 0, 0);
    for (const sx of [-1, 1]) m.box(C.bark2, sx * 0.98, c * 0.42, sn * 0.42, 0.08, 0.84, 0.08, a, 0, 0);
  }
  return m.done();
}
function buildRollerTrench() {
  const inn = new MB(), rim = new MB(), w = 2.2, len = 2.4, dep = 0.9;
  inn.box(0x2a86c0, 0, -0.3, 0, w, 0.04, len).glow(G.box, 0xbff4ff, 0, -0.275, 0.05, w * 0.92, 0.01, 0.06);
  for (const s of [-1, 1]) inn.box(0x5a3a24, (w / 2 + 0.06) * s, -dep / 2, 0, 0.12, dep, len).box(0x6a4029, 0, -dep / 2, s * (len / 2 + 0.06), w + 0.24, dep, 0.12);
  for (const s of [-1, 1]) { rim.box(0x6a4029, 0, 0.03, s * (len / 2 + 0.08), w + 0.5, 0.06, 0.16).box(0x6a4029, (w / 2 + 0.12) * s, 0.03, 0, 0.16, 0.06, len + 0.3); rim.box(0x4a3a2a, (w / 2 + 0.16) * s, 0.16, 0, 0.26, 0.32, 0.4).cyl(8, 0x6a6a72, (w / 2 + 0.16) * s, 0.0, 0, 0.17, 0.3, 0, 0, PI / 2); }
  const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}
function makeRoller() {
  const d = cached('pit:roller', buildRollerTrench), grp = new THREE.Group();
  const a = new THREE.Mesh(d.inner, MAT.vc); a.renderOrder = -2; a.receiveShadow = true; grp.add(a);
  if (d.innerGlow) { const ag = new THREE.Mesh(d.innerGlow, MAT.glow); ag.renderOrder = -2; grp.add(ag); }
  // the wheel is drawn before the road mask, so its lower half shows down in the trench instead of being cut at road level
  const wheel = makeModel(cached('rollerwheel', buildRollerWheel), true, MAT.vcOb); wheel.traverse((c) => { if (c.isMesh) c.renderOrder = -2; }); grp.add(wheel); grp.userData.wheel = wheel;
  const b = new THREE.Mesh(d.mask, MAT.mask); b.renderOrder = -1; grp.add(b);
  grp.add(makeModel(d.rim));
  return grp;
}
// ancient wall segment for the ruins' B blocks: same footprint and height as every block, with a walkable flagstone top
function buildRuinWall(L) {
  const m = new MB(), H = BLOCK_H, hw = 1.16, cols = [0xb8b0a0, 0xaca494, 0xc4bcaa];
  m.box(0x8a8478, 0, H / 2 - 0.05, -L / 2, hw * 2 - 0.12, H - 0.1, L - 0.06);
  // stone courses on both long faces, every other course offset by half a stone (the last stone of a course takes up any short remainder)
  const course = (off, step, fn) => { let a = 0, i = 0, b = -off; while (a > -L + 0.01) { if (b < -L + 0.35) b = -L; fn((a + b) / 2, a - b, i++); a = b; b -= step; } };
  let row = 0;
  for (let y = 0.02; y < H - 0.12; y += 0.62, row++) {
    const h = Math.min(0.6, H - 0.12 - y);
    for (const s of [-1, 1]) course(row & 1 ? 0.62 : 1.25, 1.25, (zc, l, i) => m.box(cols[(i + row + (s > 0 ? 1 : 0)) % 3], s * (hw - 0.05), y + h / 2, zc, 0.1, h - 0.05, l - 0.07));
    const fr = row & 1 ? [[-0.86, 0.48], [0, 1.16], [0.86, 0.48]] : [[-0.57, 1.1], [0.57, 1.1]];
    fr.forEach(([x, w], k) => m.box(cols[(k + row) % 3], x, y + h / 2, 0.02, w - 0.06, h - 0.05, 0.08));
  }
  segs(L - 0.06, 1.0, (zc, l, i) => { m.box(i & 1 ? 0xc8c0ae : 0xbab2a2, 0, H - 0.04, zc, hw * 2, 0.08, l - 0.03); if (hash(i * 7 + L * 3) < 0.35) m.sph(C.moss, (hash(i + 3) - 0.5) * 1.4, H, zc, 0.3, 0.06, 0.25); });
  for (let z = -0.8; z > -L + 0.5; z -= 1.9) for (const s of [-1, 1]) { const l = 0.5 + hash((z * 5 | 0) + s * 3) * 1.2; m.cyl(5, C.moss2, s * (hw + 0.02), H - l / 2, z, 0.025, l); m.sph(C.leaf, s * (hw + 0.02), H - l, z, 0.06, 0.07, 0.06); }
  for (let z = -1.6; z > -L + 1; z -= 3.7) for (const s of [-1, 1]) m.gbox(0x5affa0, s * (hw + 0.01), 1.6 + hash(z * 3 | 0) * 0.6, z, 0.02, 0.3, 0.3);
  m.gbox(0x5affa0, 0, 1.9, 0.07, 0.9, 0.06, 0.02).gbox(0x5affa0, 0, 1.6, 0.07, 0.06, 0.6, 0.02);
  return m.done();
}

// the three zone pits share the forest bog's footprint and road mask; only what you see inside differs
function buildZonePit(kind) {
  const w = 2.2, len = 2.5, t = 0.12, inn = new MB(), rim = new MB();
  const walls = (c, dep) => {
    for (const s of [-1, 1]) inn.box(shade(c, 0.8), (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, len, 0, 0, 0, 0.1);
    inn.box(c, 0, -dep / 2, -len / 2 - t / 2, w + 2 * t, dep, t, 0, 0, 0, 0.1).box(shade(c, 0.6), 0, -dep / 2, len / 2 + t / 2, w + 2 * t, dep, t);
  };
  if (kind === 'plankgap') {   // missing boardwalk planks: joists, a dangling plank and dark river water below
    walls(0x4a3222, 1.4);
    inn.box(0x1d5a7a, 0, -1.25, 0, w, 0.04, len);
    for (let i = 0; i < 5; i++) inn.glow(G.box, 0x9fe8ff, -0.7 + hash(i * 3 + 1) * 1.4, -1.225, -1.0 + i * 0.5, 0.3 + hash(i) * 0.4, 0.01, 0.04);
    for (const z of [-0.75, 0.75]) inn.box(0x3a2618, 0, -0.34, z, w, 0.22, 0.18);
    inn.box(0x8a5630, 0.45, -0.5, -len / 2 + 0.32, 0.9, 0.06, 0.3, 1.15, 0, 0.12).box(0x9a6438, -0.55, -0.28, len / 2 - 0.22, 0.7, 0.06, 0.26, -0.7, 0, -0.1);
    for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.38, a = 0.08 + hash(i + 11) * 0.24, b = 0.05 + hash(i + 17) * 0.16; inn.box(i & 1 ? 0x9a6438 : 0x8a5630, x, -0.035, -len / 2 + a / 2, 0.33, 0.06, a).box(i & 1 ? 0x8a5630 : 0x9a6438, x, -0.035, len / 2 - b / 2, 0.33, 0.06, b); }
    for (const s of [-1, 1]) { rim.box(0x6a4029, 0, 0.022, s * (len / 2 + 0.07), w + 0.3, 0.044, 0.14); for (let i = 0; i < 3; i++) rim.box(0x9a6438, -0.8 + i * 0.8 + hash(i + (s > 0 ? 7 : 3)) * 0.3, 0.03, s * (len / 2 + 0.3 + hash(i) * 0.2), 0.32, 0.04, 0.12, 0, (hash(i + 5) - 0.5) * 1.2, 0); }
    for (let i = 0; i < 6; i++) rim.cyl(5, 0x8a8a92, -0.9 + i * 0.36, 0.05, -len / 2 - 0.07, 0.015, 0.06);
  } else if (kind === 'spikepit') {   // a trap pit in the old flagstones: stone walls, a bed of stone spikes, a faint rune glow
    const dep = 1.7, st = 0x6e6a60;
    walls(st, dep);
    for (let i = 1; i < 4; i++) inn.box(shade(st, 0.7), 0, -i * 0.45, -len / 2 + 0.005, w, 0.04, 0.02);
    inn.box(0x2e2c28, 0, -dep - t / 2, 0, w, t, len).glow(G.box, 0x3aff8a, 0, -dep + 0.02, 0, w * 0.96, 0.02, len * 0.96);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = -0.8 + c * 0.5 + (r & 1) * 0.18, z = -0.8 + r * 0.8; inn.cone(6, r & 1 ? 0x9a948a : 0xb4ae9e, x, -dep + 0.42, z, 0.13, 0.85).cone(5, 0xe6e0d0, x, -dep + 0.82, z, 0.045, 0.12); }
    inn.gbox(0x5affa0, 0, -0.75, -len / 2 + 0.02, 0.5, 0.06, 0.02).gbox(0x5affa0, 0, -0.95, -len / 2 + 0.02, 0.06, 0.4, 0.02);
    for (const s of [-1, 1]) { rim.box(0xa49c8c, 0, 0.02, s * (len / 2 + 0.09), w + 0.3, 0.04, 0.18).box(0x9a9488, (w / 2 + 0.09) * s, 0.02, 0, 0.18, 0.04, len); }
    for (let i = 0; i < 6; i++) rim.rock(140 + i, i & 1 ? 0xaca494 : 0x9a9488, (i < 3 ? -1 : 1) * (w / 2 + 0.25), -0.04, -0.9 + (i % 3) * 0.9, 0.16, 0.1 + hash(i) * 0.06, 0.15, false, 0.4, C.moss);
  } else {   // deeppool: a deep blue hole in the ford, ringed by wet rocks
    walls(0x4a5a5a, 1.6);
    inn.box(0x0e3a5c, 0, -0.42, 0, w, 0.04, len).glow(G.box, 0x4ad8ff, 0, -0.405, -len / 2 + 0.08, w * 0.95, 0.01, 0.06);
    for (let i = 0; i < 3; i++) { const r = 0.25 + i * 0.08; inn.glow(G.ringLo, 0x8fe6ff, -0.5 + i * 0.5, -0.395, -0.6 + hash(i + 5) * 1.2, r, r, r, PI / 2, 0, 0); }
    for (let i = 0; i < 5; i++) inn.gsph(0xbff4ff, -0.8 + hash(i + 21) * 1.6, -0.38, -1.0 + hash(i + 23) * 2.0, 0.035);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; rim.rock(120 + i, i & 1 ? 0x6a7a7a : 0x5a6a6a, Math.cos(a) * (w / 2 + 0.2), -0.07, Math.sin(a) * (len / 2 + 0.2), 0.24, 0.14 + hash(i) * 0.08, 0.22, false, 0.45, C.moss); }
  }
  const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}

