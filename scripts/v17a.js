/* ===== V17-A · YOL KENARI: every land's road gets its own edge: a low kerb along both sides, and every 12 m (staggered between the
   sides) a light of the land's kind. Kül Dağı: basalt with a lava seam and iron braziers; Yıldız Vadisi: pale field stones with tufts
   and star-iron lamps on poles; and so on. Drawn as instanced meshes, a pair (lit + glow) for kerbs and a pair for lights in each land,
   so a land's whole edge costs four draw calls (V10-C's loose strips cost ~11 % more draws and were not kept). Decoration only, never
   in the way: nothing within the lanes, no hitboxes, and none inside the caves and galleries, on the rope road, in the realms or where
   the forest's boardwalk, ford and ruin zones already have their own edges. ASSET SLOT (road edge): EDGE_LOOK[th].kerb / .post ===== */
const EDGE_SEG = 2.5, EDGE_POST = 5, EDGE_X = ROAD_HALF + 0.42, EDGE_AHEAD = 240, EDGE_BACK = 16;
const EDGE_N = Math.ceil((EDGE_AHEAD + EDGE_BACK) / EDGE_SEG) * 2 + 4;
// one kerb piece (EDGE_SEG long, built for the right side: +x is away from the road) and one light, per land
const EDGE_LOOK = {
  0: { kerb(m, v) {   // ruined forest: mossy cut stones, a fern now and then
      m.rock(7000 + v, v & 1 ? 0x6a6a5e : 0x5e5e52, 0, 0.14, 0, 0.42, 0.22, 1.15, true, 0.25).box(0x4e6a3a, 0.05, 0.27, -0.2, 0.3, 0.04, 0.7);
      if (v === 2) for (let k = 0; k < 4; k++) m.box(0x3e5a2e, 0.35, 0.3, 0.6, 0.06, 0.5, 0.18, 0.4 * (k - 1.5), k * 1.4, 0.5);
    }, post(m) {   // a carved waystone with a lamp niche
      m.box(0x5e5e52, 0.2, 0.55, 0, 0.42, 1.1, 0.42).box(0x6a6a5e, 0.2, 1.15, 0, 0.56, 0.14, 0.56).box(0x2a2620, 0.0, 0.7, 0, 0.06, 0.3, 0.24);
      m.glow(G.box, 0xffb050, -0.02, 0.7, 0, 0.04, 0.2, 0.16).gsph(0xffe0a0, -0.02, 0.68, 0, 0.05);
    } },
  1: { kerb(m, v) {   // swamp: a row of stakes and a rotten plank
      m.box(0x4a3a28, 0, 0.1, 0, 0.3, 0.12, 2.4, 0, 0, 0.06 * (v - 1));
      for (let k = 0; k < 3; k++) m.cyl(5, k & 1 ? 0x3e3020 : 0x54402a, 0.08, 0.3, -0.8 + k * 0.8, 0.07, 0.6 + hash(v * 5 + k) * 0.3);
    }, post(m) {   // a bent pole with a hanging fen lantern
      m.cyl(6, 0x3e3020, 0.3, 1.1, 0, 0.08, 2.2).box(0x3e3020, 0.05, 2.15, 0, 0.6, 0.07, 0.07).box(0x2a2a24, -0.2, 1.85, 0, 0.02, 0.5, 0.02);
      m.box(0x3a3a30, -0.2, 1.52, 0, 0.24, 0.32, 0.24).glow(G.box, 0xffc060, -0.2, 1.52, 0, 0.18, 0.24, 0.18);
    } },
  2: { kerb(m, v) {   // clock ruins: a dressed kerb with a brass strip
      m.box(0x7a7468, 0, 0.13, 0, 0.42, 0.26, 2.4).box(0xb08a3a, -0.2, 0.27, 0, 0.06, 0.03, 2.4);
      if (v === 1) m.box(0x5a544a, 0.05, 0.13, 1.2, 0.46, 0.28, 0.08);
    }, post(m) {   // an iron lamp post with a glass lamp
      m.cyl(8, 0x2e2e34, 0.25, 1.3, 0, 0.06, 2.6).cyl(8, 0x3a3a42, 0.25, 0.1, 0, 0.16, 0.2).box(0xb08a3a, 0.25, 2.55, 0, 0.32, 0.04, 0.32);
      m.glow(G.box, 0xffd890, 0.25, 2.75, 0, 0.22, 0.32, 0.22).box(0x2e2e34, 0.25, 2.96, 0, 0.3, 0.06, 0.3);
    } },
  3: { kerb(m, v) {   // crystal core: dark stone with violet crystal studs
      m.box(0x3a3448, 0, 0.12, 0, 0.44, 0.24, 2.4);
      for (let k = 0; k < 2; k++) m.glow(G.cone6, k ? 0x8a6aff : 0xb89aff, 0.08, 0.3, -0.6 + k * 1.1 + hash(v * 3 + k) * 0.2, 0.07, 0.26 + hash(v + k) * 0.2, 0.07, 0, 0, -0.3);
    }, post(m) {   // a crystal cluster on a plinth
      m.box(0x2e2a3a, 0.25, 0.25, 0, 0.5, 0.5, 0.5);
      for (let k = 0; k < 4; k++) m.glow(G.cone6, k & 1 ? 0x8a6aff : 0xc8b0ff, 0.25 + (k - 1.5) * 0.08, 0.9, (k % 2 - 0.5) * 0.15, 0.1, 0.8 + k * 0.15, 0.1, 0, 0, (k - 1.5) * 0.25);
    } },
  4: { kerb(m, v) {   // Kül Dağı: basalt blocks, a glowing seam
      m.box(0x2c2826, 0, 0.14, 0, 0.44, 0.28, 2.35).box(0x3a3532, 0.0, 0.29, -0.5 + v * 0.3, 0.36, 0.04, 0.8).glow(G.box, 0xff5a14, -0.23, 0.05, 0, 0.04, 0.06, 2.3);
    }, post(m) {   // an iron brazier on three legs, coals burning
      for (let k = 0; k < 3; k++) { const a = k * 2.1; m.box(0x2e3138, 0.25 + Math.cos(a) * 0.15, 0.45, Math.sin(a) * 0.15, 0.05, 0.9, 0.05, Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); }
      m.cyl(8, 0x2e3138, 0.25, 0.95, 0, 0.32, 0.2).glow(G.sph, 0xff7a2a, 0.25, 1.08, 0, 0.26, 0.12, 0.26).glow(G.cone8, 0xffb040, 0.25, 1.3, 0, 0.14, 0.4, 0.14);
    } },
  5: { kerb(m, v) {   // Erlik's underworld: dark stone with bones laid along it
      m.box(0x2a2630, 0, 0.12, 0, 0.44, 0.24, 2.4).box(0xd8d0bc, 0.02, 0.26, -0.4 + v * 0.3, 0.08, 0.06, 0.9, 0, 0.2 * (v - 1), 0);
      if (v === 0) m.sph(0xd8d0bc, 0.1, 0.32, 0.7, 0.12, 0.11, 0.12);
    }, post(m) {   // a bone post with a pale cold flame
      m.box(0xd8d0bc, 0.25, 0.6, 0, 0.14, 1.2, 0.14).sph(0xd8d0bc, 0.25, 1.28, 0, 0.18, 0.16, 0.16).box(0x14121c, 0.12, 1.3, 0, 0.04, 0.05, 0.2);
      m.glow(G.cone8, 0xa8c0ff, 0.25, 1.6, 0, 0.11, 0.38, 0.11).gsph(0xe8f0ff, 0.25, 1.5, 0, 0.05);
    } },
  6: { kerb(m, v) {   // Ak Buzul: a bank of snow with blocks of ice in it
      m.sph(0xe8eef4, 0, 0.08, 0, 0.36, 0.2, 1.4).box(0xb8d8ec, 0.08, 0.2, -0.5 + v * 0.4, 0.3, 0.26, 0.32, 0.1, v, 0.1);
    }, post(m) {   // an ice pillar with a candle in it
      m.box(0xb8d8ec, 0.25, 0.6, 0, 0.34, 1.2, 0.34).box(0xe8eef4, 0.25, 1.24, 0, 0.42, 0.1, 0.42).glow(G.box, 0xffd890, 0.25, 0.85, 0, 0.12, 0.2, 0.12);
    } },
  7: { kerb(m, v) {   // Taklamakan: sandstone half buried in a drift
      m.sph(0xd8b47a, 0.05, 0.02, 0, 0.5, 0.14, 1.4).box(0xc8a070, 0, 0.12, -0.3 + v * 0.2, 0.4, 0.24, 1.0, 0, 0.1 * v, 0.06);
    }, post(m) {   // a caravan pole: a cloth strip and an oil lamp
      m.cyl(6, 0x6a4a30, 0.25, 1.2, 0, 0.06, 2.4).box(0xa83a2a, 0.12, 2.1, 0, 0.02, 0.55, 0.22, 0, 0, 0.15).box(0x6a4a30, 0.0, 1.6, 0, 0.5, 0.05, 0.05);
      m.cyl(6, 0x8a6a3a, -0.2, 1.4, 0, 0.09, 0.16).glow(G.cone8, 0xffb050, -0.2, 1.56, 0, 0.06, 0.18, 0.06);
    } },
  8: { kerb(m, v) {   // Yıldız Vadisi: pale field stones in the grass, tufts between them
      m.rock(7100 + v, v & 1 ? 0x8a8478 : 0xa49e90, 0, 0.1, -0.5, 0.36, 0.16, 0.5, true, 0.3).rock(7110 + v, 0x6e6a60, 0.04, 0.08, 0.55, 0.3, 0.14, 0.42, true, 0.3);
      for (let k = 0; k < 3; k++) m.cone(4, k & 1 ? 0x7a8a6a : 0x5e6e52, 0.2, 0.12, -1.1 + k * 0.9 + hash(v + k * 7) * 0.3, 0.08, 0.26, 0, k, 0.3);
    }, post(m) {   // a star-iron lamp on a wooden pole
      m.cyl(6, 0x6a4a30, 0.25, 0.9, 0, 0.06, 1.8).box(0x3a3442, 0.25, 1.85, 0, 0.26, 0.06, 0.26).glow(G.box, 0xffe2a0, 0.25, 2.02, 0, 0.18, 0.28, 0.18).box(0x3a3442, 0.25, 2.2, 0, 0.3, 0.06, 0.3);
      m.gsph(0xfff6dc, 0.25, 2.02, 0, 0.05);
    } }
};
const EDGE = { M: {}, vis: true };
function edgeMesh(th, kind) {
  const key = th + ':' + kind;
  if (EDGE.M[key]) return EDGE.M[key];
  const L = EDGE_LOOK[th];
  const mk = (geo, mat) => { if (!geo) return null; const im = new THREE.InstancedMesh(geo, mat, EDGE_N); im.count = 0; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); return im; };
  // the kerb comes in three variants; they are laid one after another in the same piece, so one instanced mesh holds a 7.5 m run
  const d = cached('edge:' + key, () => { const m = new MB(); if (kind === 'kerb') for (let v = 0; v < 3; v++) { const z0 = (v - 1) * EDGE_SEG; const m2 = new MB(); L.kerb(m2, v); edgeShift(m, m2, z0); } else L.post(m); return m.done(); });
  return (EDGE.M[key] = { lit: mk(d.lit, MAT.vc), glow: mk(d.glow, MAT.glow), n: 0 });
}
// MB has no offset: build the piece, then move its vertices along z into the run
function edgeShift(m, m2, dz) {
  const d = m2.done();
  for (const [g, arr] of [[d.lit, m.L], [d.glow, m.Gl]]) { if (!g) continue; g.translate(0, 0, dz); arr.push(g); }
}
const _em = new THREE.Matrix4(), _eq = new THREE.Quaternion(), _ep = new THREE.Vector3(), _es = new THREE.Vector3(1, 1, 1), _eu = new THREE.Vector3(0, 1, 0);
function edgeFree(wz) {
  if (wz < 30) return false;
  const nb = Math.ceil(wz / WORLD_LEN) * WORLD_LEN, pb = Math.floor(wz / WORLD_LEN) * WORLD_LEN;
  if (wz > caveZ0(nb) - 6 || wz < pb + 30) return false;   // the cave, the border gallery and the gate
  if (ROPE.ph !== 'off' || ROPE.w === Math.floor(wz / WORLD_LEN)) { if (wz > ROPE.zG - 30 && wz < ROPE.zE + 10) return false; }
  if (REALM.ph !== 'off' && wz > REALM.zP - 10 && wz < REALM.zX + 10) return false;
  if (themeAt(wz) === 0 && zoneAt(wz) !== Z_STONE) return false;   // the forest's boardwalk, ford and ruin have their own edges
  return true;
}
function edgeUpdate() {
  for (const k in EDGE.M) EDGE.M[k].n = 0;
  if (EDGE.vis && !REALM.on) {
    const i0 = Math.floor((dist - EDGE_BACK) / (EDGE_SEG * 3)), i1 = Math.ceil((dist + EDGE_AHEAD) / (EDGE_SEG * 3));
    for (let i = i0; i <= i1; i++) {
      const wz = (i + 0.5) * EDGE_SEG * 3; if (!edgeFree(wz)) continue;
      const th = themeAt(wz); if (!EDGE_LOOK[th]) continue;
      const K = edgeMesh(th, 'kerb');
      for (const s of [-1, 1]) {
        _ep.set(s * EDGE_X, 0, zOf(wz)); _eq.setFromAxisAngle(_eu, s > 0 ? 0 : PI); _em.compose(_ep, _eq, _es);
        if (K.lit) K.lit.setMatrixAt(K.n, _em); if (K.glow) K.glow.setMatrixAt(K.n, _em); K.n++;
      }
    }
    // the lights: every EDGE_POST kerb pieces on each side, the left side half a step behind the right
    const P = EDGE_SEG * EDGE_POST, j0 = Math.floor((dist - EDGE_BACK) / P), j1 = Math.ceil((dist + EDGE_AHEAD) / P);
    for (let j = j0; j <= j1; j++) for (const s of [-1, 1]) {
      const wz = j * P + (s < 0 ? P / 2 : 0); if (!edgeFree(wz)) continue;
      const th = themeAt(wz); if (!EDGE_LOOK[th]) continue;
      const M = edgeMesh(th, 'post');
      _ep.set(s * (EDGE_X + 0.3), 0, zOf(wz)); _eq.setFromAxisAngle(_eu, s > 0 ? 0 : PI); _em.compose(_ep, _eq, _es);
      if (M.lit) M.lit.setMatrixAt(M.n, _em); if (M.glow) M.glow.setMatrixAt(M.n, _em); M.n++;
    }
  }
  for (const k in EDGE.M) {
    const E = EDGE.M[k];
    for (const im of [E.lit, E.glow]) if (im) { im.count = E.n; im.visible = E.n > 0; im.instanceMatrix.needsUpdate = true; }
  }
}
function update(dt) { update__v17a(dt); edgeUpdate(); }
