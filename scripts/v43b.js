// ---- giant axe gate: a ruined kurgan gate over all three lanes, a bronze crescent axe hanging over each lane ----
let _cres = null;
function crescentGeos() {   // blade in the x-y plane, horns up, haft socket at (0, -0.3); plus the bright cutting edge band
  if (_cres) return _cres;
  const D = PI / 180, sh = (cx1, cy1, R1, a0, a1, cx2, cy2, R2, b0, b1) => { const s = new THREE.Shape(); s.moveTo(cx1 + Math.cos(a0) * R1, cy1 + Math.sin(a0) * R1); s.absarc(cx1, cy1, R1, a0, a1, false); s.absarc(cx2, cy2, R2, b0, b1, true); return s; };
  const blade = new THREE.ExtrudeGeometry(sh(0, 0.15, 0.85, 166.4 * D, 373.6 * D, 0, 0.55, 0.85, 346.4 * D, 193.6 * D), { depth: 0.07, bevelEnabled: false, curveSegments: 14 });
  blade.translate(0, 0, -0.035);
  const edge = new THREE.ExtrudeGeometry(sh(0, 0.15, 0.85, 178 * D, 362 * D, 0, 0.15, 0.77, 362 * D, 178 * D), { depth: 0.085, bevelEnabled: false, curveSegments: 14 });
  edge.translate(0, 0, -0.0425);
  return (_cres = { blade, edge });
}
const AXE_PIV = 5.25, AXE_L = 4.1;
function buildAxe() {   // pivot at the origin, hanging down: haft, iron bands, bronze socket, crescent blade with its edge at y = −4.6
  const m = new MB(), cg = crescentGeos(), by = -AXE_L + 0.3 * 1.25;
  m.box(IRON.a, 0, -0.05, 0, 0.16, 0.22, 0.24).geo(G.ring, IRON.b, 0, 0.02, 0, 0.12, 0.12, 0.5, 0, PI / 2, 0);
  m.cyl(8, 0x4a3424, 0, -AXE_L / 2, 0, 0.075, AXE_L, 0, 0, 0, 0.06);
  for (const y of [-0.35, -1.9, -3.4]) m.cyl(8, IRON.a, 0, y, 0, 0.092, 0.07);
  m.cyl(8, BRONZE.c, 0, -AXE_L + 0.12, 0, 0.13, 0.34).cyl(8, BRONZE.b, 0, -AXE_L + 0.3, 0, 0.14, 0.05);
  m.geo(cg.blade, BRONZE.a, 0, by, 0, 1.3, 1.25, 1, 0, 0, 0, 0.05).geo(cg.edge, 0xe8dcc0, 0, by, 0, 1.3, 1.25, 1);
  for (const z of [0.04, -0.04]) { m.box(0x5a3a1a, -0.28, by - 0.32, z, 0.05, 0.22, 0.01).box(0x5a3a1a, -0.28, by - 0.22, z, 0.18, 0.05, 0.01); m.geo(G.ring, 0x5a3a1a, 0.3, by - 0.3, z, 0.1, 0.1, 0.1); }
  m.box(FELT, 0.1, -AXE_L + 0.62, 0.09, 0.05, 0.42, 0.02, 0, 0, 0.12).box(FELT, -0.06, -AXE_L + 0.6, 0.09, 0.05, 0.36, 0.02, 0, 0, -0.1);
  return m.done();
}
function buildAxeGate() {
  const m = new MB(), st = [0xa8a090, 0x948c7e, 0xb4ac9c, 0x8a8478], X = 4.85;
  for (const s of [-1, 1]) {
    const x = s * X;
    m.box(st[3], x, 0.25, 0, 1.6, 0.5, 1.5, 0, 0.05 * s, 0, 0.05);
    for (let i = 0; i < 4; i++) m.box(st[i % 3], x + (hash(i * 3 + (s > 0 ? 1 : 0)) - 0.5) * 0.12, 0.5 + 0.62 + i * 1.18, 0, 1.18, 1.14, 1.0, 0, (hash(i + 7) - 0.5) * 0.1, (hash(i + 9) - 0.5) * 0.05, 0.06);
    // a balbal face carved in the top drum, looking down the road
    const fy = 4.15;
    m.box(st[1], x, fy + 0.25, 0.52, 0.7, 0.08, 0.06).box(0x3a362e, x - 0.17, fy + 0.12, 0.515, 0.16, 0.06, 0.03).box(0x3a362e, x + 0.17, fy + 0.12, 0.515, 0.16, 0.06, 0.03);
    m.box(st[1], x, fy - 0.05, 0.53, 0.09, 0.22, 0.05).box(0x6a645a, x - 0.13, fy - 0.24, 0.525, 0.22, 0.05, 0.04, 0, 0, 0.3).box(0x6a645a, x + 0.13, fy - 0.24, 0.525, 0.22, 0.05, 0.04, 0, 0, -0.3);
    m.box(st[2], x, 5.22, 0, 1.45, 0.3, 1.3).sph(C.moss, x, 5.38, 0.1, 0.62, 0.08, 0.5);
    m.cyl(6, WOOD.d, x, 6.5, 0, 0.06, 2.3).sph(BRONZE.b, x, 7.7, 0, 0.1, 0.1, 0.1).geo(G.ring, BRONZE.b, x, 7.92, 0, 0.17, 0.17, 0.4);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2; m.cone(5, k & 1 ? 0x1a1410 : 0x2e241c, x + Math.cos(a) * 0.08, 7.18, Math.sin(a) * 0.08, 0.07, 0.95, PI, 0, Math.cos(a) * 0.14); }
    for (let k = 0; k < 6; k++) m.rock(400 + k + (s > 0 ? 10 : 0), st[k % 4], x + (hash(k + 30) - 0.5) * 2.2, 0, 0.9 + hash(k + 31) * 0.8, 0.22 + hash(k) * 0.16, 0.14, 0.2, false, 0.4, C.moss);
    for (let k = 0; k < 3; k++) { const l = 0.8 + hash(k + 60 + s) * 1.6; m.cyl(5, C.moss2, x + s * 0.6, 4.9 - l / 2, -0.3 + k * 0.3, 0.025, l); }
  }
  // the lintel: two great timbers, iron straps, rope lashings, three pivot brackets
  for (const [y, r] of [[5.62, 0.3], [6.12, 0.26]]) { m.cylX(12, y > 6 ? 0x5e4638 : 0x4e3a2e, 0, y, 0, r, 2 * X + 0.9, 0.06); for (const s of [-1, 1]) m.cylX(12, 0xb08c64, s * (X + 0.45), y, 0, r * 0.92, 0.03); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.geo(G.ring, WOOD.rope, s * (X - 0.4 - k * 0.11), 5.87, 0, 0.4, 0.62, 0.4, 0, PI / 2, 0);
  for (const l of [-1, 0, 1]) { const x = laneX(l); m.box(IRON.a, x, 5.35, 0, 0.42, 0.12, 0.34).box(IRON.a, x - 0.17, 5.5, 0, 0.06, 0.4, 0.34).box(IRON.a, x + 0.17, 5.5, 0, 0.06, 0.4, 0.34); m.box(WOOD.c, x, 6.55, 0.2, 0.62, 0.5, 0.06); m.box(0x3a2a1c, x, 6.55, 0.235, 0.05, 0.34, 0.01).box(0x3a2a1c, x, 6.6, 0.235, 0.3, 0.05, 0.01); }
  return m.done();
}
TRAP_OBJ.axegate = () => {
  const g = makeModel(cached('axegate', buildAxeGate), true, MAT.vcOb), axe = cached('axe', buildAxe), piv = [], tam = [];
  for (const l of [-1, 0, 1]) {
    const p = new THREE.Group(); p.position.set(laneX(l), AXE_PIV, 0); p.add(makeModel(axe, true, MAT.vcOb)); g.add(p); piv.push(p);
    const t = glowObj('tamga', (mm) => mm.gbox(0xffc04a, 0, 0, 0, 0.06, 0.38, 0.02).gbox(0xffc04a, 0, 0.05, 0, 0.34, 0.06, 0.02).gbox(0xff8a2a, 0, 0, -0.005, 0.5, 0.46, 0.005));
    t.position.set(laneX(l), 6.55, 0.25); g.add(t); tam.push(t);
  }
  g.userData.piv = piv; g.userData.tam = tam;
  return g;
};
// ---- the falling tree: a dead giant at the roadside that creaks, cracks and falls across the road. Built lying down along +x from its
// root plate (the hinge) for the crown on the right; mirrored for the left. Trunk lanes are low (jump), the crown arches over its lane (slide) ----
const TREE_X0 = 5.9;
function buildFellTree(cl) {   // cl: crown lane in the unmirrored frame (−1, 0, 1), or 9 for a tree long enough to cross the whole road
  const m = new MB(), bark = [0x7e604a, 0x6c523e, 0x8a6c52], xe = cl === 9 ? TREE_X0 + 4.6 : TREE_X0 + laneX(cl) - 1.3;
  const n = Math.max(2, Math.round(xe / 1.1)), R0 = 0.5, R1 = 0.36;
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n, r = lerp(R0, R1, a), x = xe * a, l = xe / n + 0.03, y = lerp(0.5, 0.42, a);
    m.cylX(12, bark[i % 3], x, y, 0, r, l, 0.07);
    for (let k = 0; k < 7; k++) { const t = (k / 7) * PI * 2 + i * 0.4; m.box(0x4a3828, x, y + Math.cos(t) * r * 0.98, Math.sin(t) * r * 0.98, l * 0.92, 0.05, 0.06, t, 0, 0); }
    if (hash(i + cl * 7 + 200) < 0.55) m.sph(hash(i + 3) > 0.5 ? C.moss : C.moss2, x, y + r * 0.92, (hash(i + 5) - 0.5) * 0.3, l * 0.45, 0.08, r * 0.6);
    if (hash(i + 210) < 0.4) { const sz = hash(i + 211) > 0.5 ? 1 : -1; for (let f = 0; f < 3; f++) m.cyl(12, f & 1 ? 0xd8b070 : 0xc89858, x + (f - 1) * 0.16, y + 0.05 - f * 0.12, sz * (r + 0.06), 0.12 - f * 0.02, 0.04); }
    if (hash(i + 220) < 0.35) { const sz = hash(i + 221) > 0.5 ? 1 : -1; m.cyl(6, bark[1], x, y, sz * (r + 0.25), 0.07, 0.5, PI / 2, 0, 0); m.cyl(6, 0xb08c64, x, y, sz * (r + 0.5), 0.065, 0.02, PI / 2, 0, 0); }
  }
  // root plate torn out of the ground (stands upright at the roadside once the tree is down)
  m.cylX(16, 0x4a3828, -0.15, 0.45, 0, 1.3, 0.4, 0.15).cylX(16, 0x3a2c20, -0.32, 0.45, 0, 1.0, 0.1);
  for (let k = 0; k < 12; k++) { const t = (k / 12) * PI * 2 + 0.2, l = 1.3 + hash(k + 230) * 0.8; m.beam(k & 1 ? 0x5e4638 : 0x4e3a2e, [-0.2, 0.45, 0], [-0.35 - hash(k + 231) * 0.4, 0.45 + Math.cos(t) * l, Math.sin(t) * l], 0.11 - (k % 3) * 0.02); }
  for (let k = 0; k < 6; k++) { const t = hash(k + 240) * PI * 2, r = 0.5 + hash(k + 241) * 0.6; m.rock(450 + k, k & 1 ? C.rock : C.rock2, -0.42, 0.45 + Math.cos(t) * r, Math.sin(t) * r, 0.14, 0.12, 0.12); }
  for (let k = 0; k < 5; k++) { const t = hash(k + 250) * PI * 2; m.cone(5, C.moss, -0.4, 0.45 + Math.cos(t) * 1.1, Math.sin(t) * 1.1, 0.05, 0.25, t, 0, PI / 2); }
  const leafBlob = (x, y, z, s) => { for (let k = 0; k < 5; k++) m.sph(LEAVES[(k + Math.round(x * 3)) % 5], x + (hash(k + x * 9) - 0.5) * s, y + (hash(k + y * 7) - 0.5) * s * 0.5, z + (hash(k + z * 5 + 3) - 0.5) * s, s * 0.45, s * 0.3, s * 0.42); };
  if (cl !== 9) {   // the crown: three limbs arching over its lane (inner clearance 1.25+), twigs and a cloak of dry leaves on top
    const xc = xe + 1.3;
    for (const z of [-0.5, 0.05, 0.55]) {
      let px = xc - 1.45, py = 0.5, pz = 0;
      for (let k = 1; k <= 8; k++) {
        const t = PI - (k / 8) * PI, x = xc + 1.45 * Math.cos(t), y = 0.12 + 1.45 * Math.sin(t), zz = z * Math.sin((k / 8) * PI) * 1.2;
        m.beam(k & 1 ? 0x5e4638 : 0x4e3a2e, [px, py, pz], [x, y, zz], lerp(0.26, 0.12, k / 8)); px = x; py = y; pz = zz;
      }
    }
    for (let k = 0; k < 9; k++) { const t = PI * (0.2 + 0.6 * hash(k + 260)), x = xc + 1.45 * Math.cos(t), y = 0.12 + 1.45 * Math.sin(t), z = (hash(k + 261) - 0.5) * 1.2; m.beam(0x4e3a2e, [x, y, z], [x + (hash(k + 262) - 0.5) * 1.2, y + 0.6 + hash(k + 263) * 0.6, z + (hash(k + 264) - 0.5) * 0.8], 0.05); }
    for (let k = 0; k < 12; k++) leafBlob(xc - 1.6 + (k / 11) * 3.2, 1.9 + hash(k + 270) * 0.9, (hash(k + 271) - 0.5) * 2.4, 0.95 + hash(k + 272) * 0.35);
    for (let k = 0; k < 6; k++) { const x = xc + (k < 3 ? -1 : 1) * (0.75 + hash(k + 280) * 0.35), l = 0.12 + hash(k + 281) * 0.2; m.cyl(5, 0x4e3a2e, x, 1.45 - l / 2, (hash(k + 282) - 0.5) * 0.9, 0.018, l); m.sph(LEAVES[k % 5], x, 1.43 - l, (hash(k + 282) - 0.5) * 0.9, 0.07, 0.05, 0.05); }
  } else {   // a long tree: the crown comes to rest beyond the far kerb
    for (let k = 0; k < 6; k++) { const t = (k / 5) * PI * 0.9 + 0.1; m.beam(0x4e3a2e, [xe, 0.45, 0], [xe + 1.2 + Math.cos(t) * 0.5, 0.4 + Math.sin(t) * 1.6, (hash(k + 290) - 0.5) * 1.6], 0.14); }
    for (let k = 0; k < 7; k++) leafBlob(xe + 0.8 + hash(k + 291) * 2.2, 0.6 + hash(k + 292) * 1.6, (hash(k + 293) - 0.5) * 1.6, 0.85);
  }
  return m.done();
}
function treeObj(cl) {
  return poolGet('ob:tree:' + cl, () => {
    const g = new THREE.Group(), piv = new THREE.Group(); piv.position.x = -TREE_X0; g.add(piv);
    piv.add(makeModel(cached('felltree:' + cl, () => buildFellTree(cl)), true, MAT.vcOb));
    const pit = litObj('roothole', (m) => { m.cyl(12, 0x2a2018, 0.2, 0.012, 0, 1.1, 0.02); for (let k = 0; k < 8; k++) { const t = (k / 8) * PI * 2; m.rock(470 + k, 0x4a3828, 0.2 + Math.cos(t) * 1.15, 0, Math.sin(t) * 1.15, 0.2, 0.1, 0.16); } }, false);
    pit.position.x = -TREE_X0; g.add(pit);
    g.userData.piv = piv; g.userData.hole = pit;
    return g;
  });
}
TRAP_OBJ.treevis = () => treeObj(9);
// ---- rolling log: a log lying along the lane that rolls down the hillside and across the road (its end grain spins toward you) ----
function buildRollLog() {
  const m = new MB(), r = 0.44, L = 2.2;
  m.cylZ(12, 0x5e4638, 0, 0, 0, r, L, 0.07);
  for (let k = 0; k < 9; k++) { const t = (k / 9) * PI * 2; m.box(0x3a2a20, Math.cos(t) * r * 0.98, Math.sin(t) * r * 0.98, 0, 0.055, 0.05, L * 0.94, 0, 0, t); }
  for (const s of [-1, 1]) { m.cylZ(16, 0xd8b888, 0, 0, s * L / 2, r * 0.93, 0.03).cylZ(16, 0xb08c64, 0, 0, s * (L / 2 + 0.006), r * 0.66, 0.02).cylZ(16, 0xd0ac80, 0, 0, s * (L / 2 + 0.012), r * 0.42, 0.02).cylZ(12, 0x8a6440, 0, 0, s * (L / 2 + 0.018), r * 0.14, 0.02); m.box(0x6a4c30, 0.05, 0.1, s * (L / 2 + 0.02), 0.03, r * 0.8, 0.01, 0, 0, 0.5); }
  m.sph(C.moss, 0, r * 0.9, 0.3, 0.3, 0.07, 0.6).cyl(6, 0x4e3a2e, 0.3, -0.3, -0.5, 0.07, 0.4, 0, 0, 2.2);
  return m.done();
}
TRAP_OBJ.rolllog = () => {
  const g = new THREE.Group(), roll = new THREE.Group(); roll.add(makeModel(cached('rolllog', buildRollLog), true, MAT.vcOb)); g.add(roll);
  const dust = litObj('rolldust', (m) => { for (let k = 0; k < 5; k++) m.sph(0x9a8a70, (k - 2) * 0.12, 0.05, (hash(k + 300) - 0.5) * 1.6, 0.18, 0.06, 0.25); }, false);
  g.add(dust); g.userData.roll = roll; g.userData.dust = dust; return g;
};
// ---- stake pit: a trap pit lined with planks, a bed of fire-hardened stakes that spring up when the branch cover drops in ----
function buildStakePit() {
  const w = 2.2, len = 2.5, t = 0.12, dep = 1.6, inn = new MB(), rim = new MB();
  for (const s of [-1, 1]) inn.box(0x4a3628, (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, len, 0, 0, 0, 0.1);
  inn.box(0x6a4c34, 0, -dep / 2, -len / 2 - t / 2, w + 2 * t, dep, t, 0, 0, 0, 0.1).box(0x3a2a1e, 0, -dep / 2, len / 2 + t / 2, w + 2 * t, dep, t);
  for (let i = 0; i < 4; i++) inn.box(i & 1 ? 0x8a6440 : 0x7a5a3c, 0, -0.2 - i * 0.36, -len / 2 + 0.01, w, 0.3, 0.03);
  inn.box(0x241a12, 0, -dep - t / 2, 0, w, t, len);
  for (let k = 0; k < 7; k++) inn.sph(0xe0d6bc, -0.9 + hash(k + 310) * 1.8, -dep + 0.04, -1 + hash(k + 311) * 2, 0.06, 0.03, 0.05);
  for (const s of [-1, 1]) { rim.box(0x5a4434, 0, 0.02, s * (len / 2 + 0.09), w + 0.36, 0.04, 0.18).box(0x5a4434, (w / 2 + 0.09) * s, 0.02, 0, 0.18, 0.04, len); }
  for (let i = 0; i < 8; i++) rim.rock(480 + i, i & 1 ? 0x8a8478 : 0x7a746a, (i < 4 ? -1 : 1) * (w / 2 + 0.28), -0.03, -1.05 + (i % 4) * 0.7, 0.18, 0.1 + hash(i) * 0.08, 0.16, false, 0.4, C.moss);
  for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1; rim.beam(0x4e3a2e, [s * (w / 2 + 0.05), 0.04, -0.9 + (k % 3) * 0.8], [s * (w / 2 - 0.3), -0.25, -0.7 + (k % 3) * 0.8], 0.05); }
  const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, rim: rim.done(), mask };
}
function buildStakes() {   // 4 × 3 stakes from the pit floor; tips reach 0.3 m above the road once sprung
  const m = new MB();
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = -0.78 + c * 0.52 + (r & 1) * 0.2, z = -0.8 + r * 0.8, tl = (hash(r * 4 + c + 320) - 0.5) * 0.25;
    m.cyl(6, r & 1 ? 0x9a7a52 : 0x8a6a48, x, -0.7, z, 0.075, 1.8, tl * 0.5, 0, tl).cone(6, 0xc8a878, x - tl * 1.0, 0.32, z + tl * 0.45, 0.075, 0.24, tl * 0.5, 0, tl).cone(6, WOOD.char, x - tl * 1.1, 0.46, z + tl * 0.5, 0.03, 0.06, tl * 0.5, 0, tl);
  }
  return m.done();
}
function buildPitCover() {   // half of the cover: crossed sticks under a mat of leaves, hinged at x = 0 (its far edge), reaching to x = 1.1
  const m = new MB();
  for (let k = 0; k < 5; k++) m.beam(0x5e4638, [0.02, 0.03, -1.2 + k * 0.6], [1.12, 0.03, -1.1 + k * 0.55 + (hash(k + 330) - 0.5) * 0.3], 0.05);
  for (let k = 0; k < 3; k++) m.beam(0x4e3a2e, [0.15 + k * 0.4, 0.05, -1.25], [0.25 + k * 0.38, 0.05, 1.25], 0.045);
  for (let k = 0; k < 26; k++) m.sph(LEAVES[k % 5], 0.1 + hash(k + 340) * 1.0, 0.07, -1.2 + hash(k + 341) * 2.4, 0.18, 0.025, 0.13);
  for (let k = 0; k < 4; k++) m.sph(C.moss2, 0.2 + hash(k + 350) * 0.8, 0.075, -1 + hash(k + 351) * 2, 0.22, 0.02, 0.18);
  return m.done();
}
TRAP_OBJ.stakepit = () => {
  const d = cached('pit:stakepit', buildStakePit), g = new THREE.Group();
  const a = new THREE.Mesh(d.inner, MAT.vc); a.renderOrder = -2; a.receiveShadow = true; g.add(a);
  const stakes = makeModel(cached('stakes', buildStakes), true, MAT.vcOb); stakes.traverse((c) => { if (c.isMesh) c.renderOrder = -2; }); g.add(stakes);
  const cov = [];
  for (const s of [-1, 1]) { const c = new THREE.Group(), me = makeModel(cached('pitcover', buildPitCover), false, MAT.vcOb); me.traverse((q) => { if (q.isMesh) q.renderOrder = -2; }); c.add(me); c.position.x = s * 1.1; c.scale.x = -s; g.add(c); cov.push(c); }
  const b = new THREE.Mesh(d.mask, MAT.mask); b.renderOrder = -1; g.add(b);
  g.add(makeModel(d.rim));
  g.userData.stakes = stakes; g.userData.cov = cov;
  return g;
};
// ---- shadow ambush: the Gölge's archers on the roadside rocks, ember target rings on the road, a volley that lands as you get there ----
function buildArcher() {   // smoke-cloaked archer standing on a rock, facing +z (turned toward the road when placed); bow arm is a child
  const m = new MB(), ink = 0x16121c, ink2 = 0x221a2a;
  m.rock(500, C.rock2, 0, 0.0, 0, 0.75, 0.5, 0.6, false, 0.35, C.moss);
  m.tcyl(8, ink, 0, 1.35, 0, 0.42, 1.4).sph(ink2, 0, 2.12, 0, 0.26, 0.3, 0.26).cone(8, ink, 0, 2.42, -0.04, 0.24, 0.42, -0.25, 0, 0);
  for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; m.cone(5, k & 1 ? ink : ink2, Math.cos(a) * 0.36, 0.72, Math.sin(a) * 0.36, 0.14, 0.5, PI + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); }
  m.box(ink2, 0, 1.8, 0, 0.62, 0.2, 0.3).box(0x3a2a1c, 0.32, 1.25, -0.18, 0.12, 0.6, 0.12, 0.2, 0, 0).cone(5, 0x8a7050, 0.32, 1.65, -0.2, 0.03, 0.3);
  m.glow(G.box, 0xff6a1a, -0.08, 2.14, 0.24, 0.07, 0.03, 0.02).glow(G.box, 0xff6a1a, 0.08, 2.14, 0.24, 0.07, 0.03, 0.02);
  return m.done();
}
function buildArcherBow() {   // the bow arm: pivot at the left shoulder, the bow held out in front
  const m = new MB();
  m.beam(0x221a2a, [0, 0, 0], [0, -0.05, 0.55], 0.11);
  const pts = []; for (let k = 0; k <= 8; k++) { const t = (k / 8 - 0.5) * 2; pts.push([0, -0.05 + t * 0.62, 0.62 + (1 - t * t) * 0.16 - (Math.abs(t) > 0.85 ? (Math.abs(t) - 0.85) * 0.6 : 0)]); }
  for (let k = 0; k < 8; k++) m.beam(k === 3 || k === 4 ? 0x3a2a1c : 0x6a3a1e, pts[k], pts[k + 1], 0.045);
  m.beam(0xd8c8a8, pts[0], pts[8], 0.008, true);
  return m.done();
}
function buildArrowV() {   // an arrow pointing along +y: iron head, shaft, black fletching
  const m = new MB();
  m.cyl(5, 0xa88a60, 0, 0, 0, 0.038, 1.2).cone(5, IRON.c, 0, 0.68, 0, 0.075, 0.2);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * PI * 2; m.box(0xe8e0d0, Math.cos(a) * 0.06, -0.48, Math.sin(a) * 0.06, 0.016, 0.26, 0.11, 0, -a, 0); }
  m.box(FELT, 0, -0.33, 0, 0.08, 0.05, 0.08);
  m.glow(G.cone5, 0xff6a1a, 0, 0.36, 0, 0.11, 0.42, 0.11, PI, 0, 0).glow(G.cone5, 0xffc060, 0, 0.42, 0, 0.06, 0.26, 0.06, PI, 0, 0).gsph(0xffa040, 0, 0.55, 0, 0.09);
  return m.done();
}
const VOL_N = 8, ARCH_Y = 1.25;
TRAP_OBJ.volleyvis = () => {
  const g = new THREE.Group(), U = { archers: [], bows: [], rings: [], arrows: [] };
  for (let i = 0; i < 2; i++) {
    const h = new THREE.Group(), a = makeModel(cached('archer', buildArcher), true, MAT.vcOb), bw = makeModel(cached('archerbow', buildArcherBow), false, MAT.vcOb);
    h.add(litObj('archerpillar', (m) => { m.rock(505, C.rock, 0, 0.55, 0, 0.95, 0.75, 0.85, false, 0.3, C.moss).rock(506, C.rock2, 0.1, 1.05, -0.05, 0.75, 0.4, 0.7, true, 0.4, C.moss); for (let k = 0; k < 5; k++) m.cone(5, C.moss2, Math.cos(k * 1.3) * 0.8, 0.2, Math.sin(k * 1.3) * 0.7, 0.12, 0.5); }, true));
    a.position.y = ARCH_Y; h.add(a); bw.position.set(-0.3, 1.8, 0.05); a.add(bw); g.add(h); U.archers.push(h); U.bows.push(bw);
  }
  for (let l = 0; l < 3; l++) {
    const r = glowObj('volring', (m) => m.glow(G.ring, 0xff5a1a, 0, 0, 0, 1.0, 1.0, 0.35, PI / 2, 0, 0).glow(G.ring, 0xffb04a, 0, 0, 0, 0.55, 0.55, 0.35, PI / 2, 0, 0).gbox(0xff5a1a, 0, 0, 0, 1.6, 0.01, 0.06).gbox(0xff5a1a, 0, 0, 0, 0.06, 0.01, 1.6));
    r.position.set(laneX(l - 1), 0.11, 0); g.add(r); U.rings.push(r);
    const row = [];
    for (let k = 0; k < VOL_N; k++) { const ar = makeModel(cached('arrowv', buildArrowV), false, MAT.vcOb); g.add(ar); row.push(ar); }
    U.arrows.push(row);
  }
  Object.assign(g.userData, U);
  return g;
};
// ---- wild boar: charges down its lane toward the runner and may swerve one lane (its head turns first) ----
function buildBoarBody() {   // faces +z; legs are separate
  const m = new MB(), hide = 0x6e4a32, hide2 = 0x86603e, belly = 0xa8885e, snout = 0xb88a78;
  m.sph(hide, 0, 0.62, 0, 0.42, 0.38, 0.72).sph(hide2, 0, 0.55, -0.05, 0.38, 0.3, 0.62).sph(hide, 0, 0.74, 0.28, 0.4, 0.36, 0.38);
  m.sph(belly, 0, 0.42, 0.05, 0.3, 0.16, 0.55);
  for (let k = 0; k < 11; k++) { const z = 0.5 - k * 0.1, h = 0.18 + Math.max(0, 1 - Math.abs(k - 2) / 5) * 0.16; m.cone(5, 0x1e1612, (hash(k + 360) - 0.5) * 0.04, 1.0 + (k < 5 ? 0.06 : -0.04 * (k - 5)) + h / 2 - 0.06, z, 0.06, h, -0.4, 0, 0); }
  // head: a long wedge, snout disc, tusks, small ears, eyes
  m.box(hide, 0, 0.66, 0.78, 0.4, 0.38, 0.42, 0.25, 0, 0, 0.06).box(hide2, 0, 0.56, 0.98, 0.3, 0.26, 0.3, 0.35, 0, 0);
  m.cylZ(12, snout, 0, 0.5, 1.15, 0.12, 0.08).cylZ(12, 0x6a4a44, 0, 0.5, 1.19, 0.1, 0.01);
  for (const s of [-1, 1]) {
    m.box(0x2a1a16, s * 0.04, 0.5, 1.2, 0.03, 0.04, 0.01);
    m.beam(0xf4eedc, [s * 0.11, 0.44, 1.07], [s * 0.2, 0.58, 1.14], 0.05).beam(0xfffaf0, [s * 0.2, 0.58, 1.14], [s * 0.17, 0.72, 1.04], 0.035);
    m.cone(5, hide, s * 0.15, 0.92, 0.66, 0.07, 0.18, -0.5, 0, -s * 0.4).cone(5, 0x8a6a5a, s * 0.15, 0.92, 0.68, 0.035, 0.12, -0.5, 0, -s * 0.4);
    m.sph(0x0e0a08, s * 0.16, 0.74, 0.9, 0.045, 0.04, 0.03).glow(G.box, 0xff3a1a, s * 0.165, 0.75, 0.93, 0.06, 0.04, 0.012);
  }
  m.cyl(5, hide, 0, 0.7, -0.72, 0.02, 0.3, -0.9, 0, 0).sph(0x1e1612, 0, 0.6, -0.84, 0.04, 0.07, 0.04);
  return m.done();
}
function buildBoarLeg() { const m = new MB(); m.cyl(6, 0x5e4030, 0, -0.18, 0, 0.065, 0.36).cyl(6, 0x2a1e18, 0, -0.38, 0.01, 0.05, 0.12).box(0x14100c, 0, -0.45, 0.03, 0.08, 0.05, 0.1); return m.done(); }
TRAP_OBJ.boar = () => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.set(1.15, 1, 1.15);
  b.add(makeModel(cached('boarbody', buildBoarBody), true, MAT.vcOb));
  const legs = [], lg = cached('boarleg', buildBoarLeg);
  for (const [x, z] of [[-0.2, 0.4], [0.2, 0.4], [-0.2, -0.38], [0.2, -0.38]]) { const p = new THREE.Group(); p.position.set(x, 0.46, z); p.add(makeModel(lg, true, MAT.vcOb)); b.add(p); legs.push(p); }
  g.userData.b = b; g.userData.legs = legs;
  return g;
};
// ---- stone guardians (ruins): two balbal statues flank the lane; their eyes kindle and they cross their stone spears at chest height ----
function balbalMB(m, x) {
  const st = 0xa8a090, st2 = 0x948c7e, st3 = 0xbab2a2;
  m.box(st2, x, 0.12, 0, 0.72, 0.24, 0.56, 0, 0, 0, 0.05).box(st, x, 0.75, 0, 0.56, 1.06, 0.4, 0, 0, 0, 0.05).box(st3, x, 1.43, 0, 0.46, 0.5, 0.38, 0, 0, 0, 0.04);
  m.sph(st3, x, 1.67, 0, 0.23, 0.08, 0.19).box(st2, x, 1.56, 0.19, 0.42, 0.05, 0.04);
  for (const e of [-1, 1]) m.box(0x2e2a24, x + e * 0.1, 1.49, 0.19, 0.11, 0.05, 0.02).box(0x6a645a, x + e * 0.09, 1.33, 0.195, 0.15, 0.035, 0.025, 0, 0, e * 0.35);
  m.box(st2, x, 1.42, 0.2, 0.06, 0.12, 0.03).box(st2, x, 1.16, 0.2, 0.5, 0.04, 0.03);
  m.box(st2, x - 0.12, 0.98, 0.205, 0.28, 0.07, 0.03, 0, 0, -0.25).cyl(8, st3, x + 0.06, 0.98, 0.22, 0.07, 0.13);
  m.box(st2, x, 0.62, 0.205, 0.54, 0.06, 0.03).box(st2, x - 0.14, 0.4, 0.21, 0.06, 0.42, 0.03, 0, 0, 0.12);
  m.sph(C.moss, x + 0.1, 1.74, 0.02, 0.18, 0.04, 0.14).sph(C.moss2, x - 0.2, 0.28, 0.12, 0.2, 0.08, 0.12);
  m.box(0x6a645a, x + 0.12, 0.85, 0.205, 0.015, 0.3, 0.01, 0, 0, 0.4);
}
function buildGuardSpear() {   // stone spear, pivot at the grip, pointing up: shaft, collar, leaf-shaped head, felt tassel
  const m = new MB();
  m.cyl(6, 0x8a8274, 0, 0.75, 0, 0.06, 2.1).cyl(6, 0x5a544a, 0, -0.3, 0, 0.065, 0.2);
  m.cyl(8, BRONZE.b, 0, 1.8, 0, 0.085, 0.1).oct(0xb4ae9e, 0, 2.1, 0, 0.13, 0.36, 0.045).oct(0xe0d8c6, 0, 2.1, 0, 0.07, 0.3, 0.05);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.cone(5, k & 1 ? FELT : 0xc0402e, Math.cos(a) * 0.08, 1.64, Math.sin(a) * 0.08, 0.06, 0.26, PI + Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); }
  return m.done();
}
TRAP_OBJ.guard = () => {
  const g = new THREE.Group(), st = makeModel(cached('guards', () => { const m = new MB(); balbalMB(m, -1.12); balbalMB(m, 1.12); return m.done(); }), true, MAT.vcOb), sp = [];
  st.scale.set(1.15, 1.3, 1.15); g.add(st);
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.86, 1.24, 0.16); p.add(makeModel(cached('gspear', buildGuardSpear), true, MAT.vcOb)); g.add(p); sp.push(p); }
  const eyes = glowObj('geyes2', (m) => { for (const x of [-1.288, 1.288]) { for (const e of [-1, 1]) m.gbox(0xff8a2a, x + e * 0.115, 1.937, 0.243, 0.11, 0.045, 0.02); m.gbox(0xffa040, x, 1.0, 0.25, 0.05, 0.3, 0.02).gbox(0xffa040, x - 0.06, 1.1, 0.25, 0.04, 0.14, 0.02, 0, 0, 0.6).gbox(0xffa040, x + 0.06, 1.1, 0.25, 0.04, 0.14, 0.02, 0, 0, -0.6); } });
  g.add(eyes); g.userData.sp = sp; g.userData.eyes = eyes;
  return g;
};
