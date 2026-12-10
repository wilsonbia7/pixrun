/* ===== v0.11 · collapsing boardwalk (bridge zones): weathered planks over one or two lanes start to shake well ahead
   (at least 55 m, or 2.3 s at the current speed) and drop into the river (at least 38 m, or 1.55 s, ahead), leaving a long pit
   that forces a lane change. At least one lane always stays whole; the pit is solid from the start, so the bot plans as for any pit.
   ASSET SLOT (collapsing boardwalk): buildColChunk (a 3-plank section), buildCollapsePit(L) (water channel under the deck) */
const COL_P = 0.6;   // chance that a bridge zone (100 m) gives way once
const COLLAPSE_PATS = [
  ['...', 'X.c', 'X.c', 'X.c', 'X..'],
  ['...', 'XXc', 'XXc', 'XXc'],
  ['...', 'X..', 'X..', 'XX.', '.X.', '.X.'],
  ['...', '.X.', '.X.', 'cXc', 'cXc', '.X.']
];
function colPattern(z0) {
  if (themeAt(z0) !== 0 || zoneAt(z0 + 2) !== Z_BRIDGE) return null;
  const zb = Math.floor((z0 + 2) / ZONE_LEN);
  if (SP.colB === zb || !chance(COL_P)) return null;
  const rows = pick(COLLAPSE_PATS), m = chance(0.5), len = rows.length * ROW * rowScale();
  if (zoneAt(z0 + len) !== Z_BRIDGE || conflicts(rows, z0, m)) return null;
  SP.colB = zb;
  return [rows, m];
}
function buildColChunk() {   // three weathered planks (lighter and greyer than the deck: the attentive runner can spot them early)
  const m = new MB(), cols = [0xb08c64, 0xa4805a, 0xbc9870];
  for (let i = 0; i < 3; i++) {
    const z = 0.44 - i * 0.44;
    m.box(cols[i], 0, -0.005, z, 2.2, 0.06, 0.42);
    for (const x of [-1.0, 1.0]) m.box(0x3a3a44, x, 0.027, z, 0.03, 0.006, 0.03);
  }
  m.box(0x3a2618, -0.3, 0.027, 0.3, 0.7, 0.005, 0.02, 0, 0.25, 0).box(0x3a2618, 0.45, 0.027, -0.45, 0.5, 0.005, 0.02, 0, -0.3, 0);
  return m.done();
}
function buildCollapsePit(L) {   // centred on the obstacle like every pit: z from +L/2 (near) to -L/2 (far)
  const inn = new MB(), rim = new MB(), w = 2.2, t = 0.12, dep = 1.4, wd = 0x4a3222;
  for (const s of [-1, 1]) inn.box(shade(wd, 0.8), (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, L);
  inn.box(wd, 0, -dep / 2, -L / 2 - t / 2, w + 2 * t, dep, t).box(shade(wd, 0.6), 0, -dep / 2, L / 2 + t / 2, w + 2 * t, dep, t);
  inn.box(0x1d5a7a, 0, -0.6, 0, w, 0.04, L);
  for (let z = L / 2 - 0.6; z > -L / 2; z -= 1.1) inn.glow(G.box, 0x9fe8ff, -0.6 + hash((z * 7) | 0) * 1.2, -0.575, z, 0.3 + hash((z * 3) | 0) * 0.5, 0.01, 0.04);
  for (const s of [-1, 1]) inn.box(0x3a2618, s * 0.98, -0.2, 0, 0.18, 0.2, L);
  for (let z = L / 2 - 1.5; z > -L / 2 + 0.5; z -= 3) inn.box(0x3a2618, 0, -0.32, z, w, 0.12, 0.14);
  for (const s of [-1, 1]) rim.box(0x6a4029, (w / 2 + 0.07) * s, 0.02, 0, 0.14, 0.04, L);
  const mask = new THREE.PlaneGeometry(w, L - 0.1); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}
function collapseObj(nr) {
  return poolGet('col:' + nr, () => {
    const L = nr * ROW, d = cached('colpit:' + nr, () => buildCollapsePit(L)), grp = new THREE.Group();
    const a = new THREE.Mesh(d.inner, MAT.vc); a.renderOrder = -2; a.receiveShadow = true; grp.add(a);
    if (d.innerGlow) { const ag = new THREE.Mesh(d.innerGlow, MAT.glow); ag.renderOrder = -2; grp.add(ag); }
    const b = new THREE.Mesh(d.mask, MAT.mask); b.renderOrder = -1; grp.add(b);
    grp.add(makeModel(d.rim, false));
    const cg = cached('colchunk', buildColChunk).lit, n = Math.max(1, Math.round(L / 1.32)), cd = L / n, chunks = [];
    for (let i = 0; i < n; i++) { const me = new THREE.Mesh(cg, MAT.vc); me.receiveShadow = true; me.userData.z0 = L / 2 - (i + 0.5) * cd; me.scale.z = cd / 1.32; grp.add(me); chunks.push(me); }
    grp.userData.chunks = chunks;
    return grp;
  });
}
function addCollapse(lane, z, span, th) {
  const nr = Math.max(1, Math.floor(span / ROW + 0.001)), L = nr * ROW;
  const o = { type: 'pit', kind: 'collapse', lane, z1: z, z2: z + L, hw: 1.0, h0: 0, h1: 0.05, theme: th, col: { s: 0, t: 0 } };
  o.obj = collapseObj(nr);
  for (const c of o.obj.userData.chunks) { c.visible = true; c.position.set(0, 0, c.userData.z0); c.rotation.set(0, 0, 0); c.userData.vy = 0; c.userData.sp = false; }
  o.obj.position.set(laneX(lane), 0, zOf(z + L / 2)); o.obj.scale.set(1, 1, 1); o.obj.rotation.set(0, 0, 0);
  OBS.push(o);
}
function colUpdate(o, dt) {
  const c = o.col, g = o.obj; if (!g || c.s > 2) return;
  const ah = o.z1 - dist, v = Math.max(14, speed * dashMul()), ch = g.userData.chunks, x0 = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (c.s === 0) { if (ah < Math.max(55, v * 2.3)) { c.s = 1; c.t = 0; sfx('creak'); } return; }
  c.t += dt;
  if (c.s === 1) {   // shaking: the planks rattle harder and harder and dust drops from the seams
    const k = Math.min(1, c.t / 0.45);
    for (const m of ch) { m.position.y = (Math.random() - 0.5) * 0.05 * k; m.rotation.x = (Math.random() - 0.5) * 0.06 * k; m.rotation.z = (Math.random() - 0.5) * 0.05 * k; }
    if (Math.random() < 0.6) addPart(x0 + rnd(-1, 1), 0.05, rnd(o.z1, o.z2), rnd(-0.3, 0.3), rnd(0.5, 1.4), rnd(-0.3, 0.3), rnd(0.4, 0.7), pick([0xc8a070, 0x8a6a4a, 0xe0c090]), rnd(0.03, 0.06), -2);
    if (ah < Math.max(38, v * 1.55) || c.t > 0.9) {
      c.s = 2; c.t = 0; sfx('crack'); addShake(2);
      ch.forEach((m, i) => { const u = m.userData; u.vy = rnd(0.5, 1.5); u.d = i * 0.035; u.wr = rnd(-3.5, 3.5); u.wz = rnd(-1.2, 1.2); u.sp = false; });
      for (let i = 0; i < 18; i++) addPart(x0 + rnd(-1, 1), 0.06, rnd(o.z1, o.z2), rnd(-1.5, 1.5), rnd(1.5, 4), rnd(-1, 1), rnd(0.5, 0.8), pick([0x9a6438, 0xb08c64, 0x6a4029]), rnd(0.05, 0.1), -14);
    }
  } else {   // falling, from the near end away from the runner; each section splashes into the river
    let live = false;
    for (const m of ch) {
      const u = m.userData; if (!m.visible) continue;
      live = true; if (c.t < u.d) continue;
      u.vy -= 22 * dt; m.position.y += u.vy * dt; m.rotation.x += u.wr * dt; m.rotation.z += u.wz * dt;
      if (!u.sp && m.position.y < -0.6) { u.sp = true; if (m === ch[0]) sfx('splash'); for (let i = 0; i < 4; i++) addPart(x0 + rnd(-0.9, 0.9), -0.55, zc - m.position.z, rnd(-1, 1), rnd(1.5, 3.2), rnd(-0.5, 0.5), rnd(0.3, 0.5), pick([0xbff4ff, 0xffffff, 0x8fdcff]), rnd(0.04, 0.08), -10); }
      if (m.position.y < -1.3) m.visible = false;
    }
    if (!live) c.s = 3;
  }
}

