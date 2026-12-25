/* ===== V42 · the companions, new from the bones: beasts and birds from art/yoldas.py (keys pt_<id>_<part>), the five people as real bodies like the heroes
   (art/v38/heroes16.py, rig3d.py), portraits and small faces painted from the same shapes (art/v42/yoldas42.py).
   ASSET SLOT (companions 42): QJN joints of the beasts, PT42 portraits (340 art px), PI42 faces (48 art px) ===== */
const QJN = {   // scale, head scale, joints [y, z] of neck, head (from the neck), tail; half width, fore and hind hip
  bori: { sc: 0.46, hs: 1.22, n: [1.1, -0.5], h: [0.24, -0.28], t: [1.12, 0.56], w: 0.095, zf: -0.4, zr: 0.44 }, tilki: { sc: 0.36, hs: 1.22, n: [1.06, -0.48], h: [0.2, -0.26], t: [1.08, 0.54], w: 0.08, zf: -0.38, zr: 0.42 },
  ayi: { sc: 0.50, hs: 1.08, n: [1.1, -0.52], h: [0.05, -0.32], t: [1.14, 0.64], w: 0.17, zf: -0.36, zr: 0.4 }, bars: { sc: 0.42, hs: 1.15, n: [1.08, -0.46], h: [0.13, -0.22], t: [1.12, 0.58], w: 0.1, zf: -0.38, zr: 0.42 },
  geyik: { sc: 0.50, hs: 1, n: [1.14, -0.42], h: [0.56, -0.27], t: [1.17, 0.58], w: 0.09, zf: -0.36, zr: 0.4 }, tay: { sc: 0.52, hs: 1, n: [1.14, -0.42], h: [0.55, -0.27], t: [1.18, 0.56], w: 0.095, zf: -0.36, zr: 0.4 }
};
const pt42 = (k) => makeModel(cached('pt_' + k), true, MAT.vcOb);
function qBuild(id) {
  const J = QJN[id], Q = QSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), s = QJ(body, 0, 0, 0), R = { g, body, legs: [], kind: 'quad', q2: id, Q, h: 0.95 * J.sc }; s.scale.setScalar(J.sc); s.add(pt42(id + '_b'));
  const nk = QJ(s, 0, J.n[0], J.n[1]); nk.add(pt42(id + '_n')); R.head = nk; const hd = QJ(nk, 0, J.h[0], J.h[1]); hd.scale.setScalar(J.hs); hd.add(pt42(id + '_h')); R.skull = hd; const tl = QJ(s, 0, J.t[0], J.t[1]); tl.add(pt42(id + '_t')); R.tail = tl;
  for (const [n, x, front] of [['lf', -1, 1], ['rf', 1, 1], ['lh', -1, 0], ['rh', 1, 0]]) {
    const up = QJ(s, x * J.w, 0.95, front ? J.zf : J.zr); up.add(pt42(id + (front ? '_f' : '_r'))); const lo = QJ(up, 0, -0.42, front ? 0 : -0.05); lo.add(pt42(id + (front ? '_l' : '_k'))); up.userData.front = front; up.userData.low = lo; R[n] = up; R.legs.push(up);
  }
  noCull(g); return R;
}
function bBuild(id, size) {
  const g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, wings: [], kind: 'bird', b2: id }; body.scale.setScalar((size || 1) * 1.06); body.add(pt42(id + '_b'));
  for (const q of [-1, 1]) {   // the right wing is modelled; the left one is its mirror
    const w = QJ(body, 0.07 * q, 0.04, -0.05), a = QJ(w, 0, 0, 0); a.scale.x = q; a.add(pt42(id + '_w')); const o = QJ(w, 0.22 * q, 0, 0), b = QJ(o, 0, 0, 0); b.scale.x = q; b.add(pt42(id + '_o')); w.userData.out = o; M.wings.push(w);
  }
  noCull(g); return M;
}
function wBuild(o) {   // a flame that turns within itself: three shells, a face, three sparks round it
  const g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, orbit: [], kind: 'wisp', sh: [] }; for (const k of 'abc') { const s = QJ(body, 0, 0, 0); s.add(pt42('kut_' + k)); M.sh.push(s); }
  for (let i = 0; i < 3; i++) { const e = qPart((m) => { m.gsph(0xfff0b0, 0, 0, 0, 0.016); m.gsph(0xffa030, 0, 0, 0.018, 0.010); }); body.add(e); M.orbit.push(e); } noCull(g); return M;
}
function wLive(M, t) {   // tongues lick, the face keeps looking where he runs
  M.body.rotation.y = Math.sin(t * 0.8) * 0.3; M.sh.forEach((s, i) => { const a = t * (7 - i * 1.4) + i * 2; s.scale.set(1 + Math.sin(a) * 0.05, 1 + Math.sin(a * 1.31) * (0.12 - i * 0.03), 1 + Math.cos(a * 0.9) * 0.05); s.rotation.z = Math.sin(a * 0.6) * 0.06; if (i < 2) s.rotation.y = Math.sin(t * (1.3 - i * 0.4)) * 0.5; });
}
/* ---- the people: a body of one skin over the old joints; the coat's skirt and the short cape are cloth of their own, hung on hips and thighs */
function drape42(R, id, cape) {
  const M = h3Mats(id), L = cape ? 0.44 : clamp(HM3[id][0], 0.26, 0.46), C = cape ? 8 : 24, N = 6, P = [], T = [], I = [], S = [], Wt = [], B = [R.hips, R.torso, R.hpL, R.hpR], inv = new THREE.Matrix4(), v = new THREE.Vector3(); R.root.updateMatrixWorld(true); inv.copy(R.body.matrixWorld).invert();
  const at = (b) => v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv).clone(), h = at(R.hips), lg = at(R.hpL), sh = at(R.shL), y0 = cape ? sh.y + 0.03 : lg.y + 0.115;
  for (let j = 0; j <= C; j++) for (let r = 0; r <= N; r++) {
    const u = j / C, t = r / N; let x, z;
    if (cape) { const a = (u - 0.5) * 2; x = a * (0.15 + 0.075 * t); z = 0.115 + 0.06 * t + 0.035 * (1 - a * a) + 0.014 * Math.cos(a * 9) * t; } else { const a = u * PI * 2, f = 1 + 0.07 * t * Math.cos(a * 9); x = -Math.sin(a) * (0.148 + 0.085 * t) * f; z = Math.cos(a) * (0.118 + 0.085 * t) * f + 0.004; }
    P.push(h.x + x, y0 - L * t, h.z + z); T.push(cape ? (256 + Math.min(0.998, Math.max(0.002, u)) * 128) / 384 : Math.min(0.998, Math.max(0.002, u)) * 256 / 384, (384.8 + t * 94.4) / 480);
    if (cape) { S.push(1, 0, 0, 0); Wt.push(1 - 0.75 * t, 0.75 * t, 0, 0); } else { const k = smooth(clamp((t - 0.1) / 0.8, 0, 1)) * Math.min(1, Math.abs(x) / 0.13) * 0.8; S.push(0, x < 0 ? 2 : 3, 0, 0); Wt.push(1 - k, k, 0, 0); }
  }
  for (let j = 0; j < C; j++) for (let r = 0; r < N; r++) { const a = j * (N + 1) + r, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(S, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Wt, 4)); g.setIndex(I); g.computeVertexNormals();
  { const n = g.attributes.normal, w = N + 1; if (!cape) for (let r = 0; r < w; r++) for (let c = 0; c < 3; c++) { const a = r * 3 + c, b = (C * w + r) * 3 + c, m = (n.array[a] + n.array[b]) / 2; n.array[a] = n.array[b] = m; } }
  const me = new THREE.SkinnedMesh(g, M[1]); me.frustumCulled = false; me.castShadow = true; R.body.add(me); me.updateMatrixWorld(true); me.bind(new THREE.Skeleton(B, B.map((b) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert())), new THREE.Matrix4()); return me;
}
function humanModel(p) {
  const H = HU[p.id], keep = Object.assign({}, HERO), ci = CHARS.length; let R;
  CHARS.push({ id: 'yol_' + p.id, name: p.n, sub: p.k, armour: false, skirt: 0.4, pal: mePal(H.cfg), dress(R) { buildMe(R, H.cfg, H.gear, { noSword: true, face: H.face }); } }); MB_LOD = false;
  try { R = buildHero__v12a(ci); } finally { CHARS.pop(); MB_LOD = true; Object.assign(HERO, keep); }
  footSplit(R); if (R.head) R.head.scale.multiplyScalar(HEAD_S); h3Body(R, p.id); R.cloth42 = [drape42(R, p.id, false)]; if (HM3[p.id][1]) R.cloth42.push(drape42(R, p.id, true));
  for (const k of ['shield', 'magnet', 'pack', 'flames', 'bow', 'eqW', 'eqW2']) if (R[k]) R[k].visible = false; R.root.scale.setScalar(RIG_S * 0.95); noCull(R.root); const g = new THREE.Group(); g.add(R.root); return { g, R, kind: 'human' };
}
/* ---- pictures: whole for the page, a face for the squares and the running screen */
const PTM42 = {};
function petPic42(id, face) { const T = face ? PI42 : PT42, k = id + (face ? '_i' : ''); let im = PTM42[k]; if (!im && T[id]) { im = PTM42[k] = new Image(); im.src = 'data:image/webp;base64,' + T[id]; } return im && im.complete && im.naturalWidth ? im : null; }
function petIcon(p, x, y, sc) {
  const t = p && petPic42(p.id, true), s = Math.max(1, sc) * 16; if (!t) return; const sm = ctx.imageSmoothingEnabled, k = cvs.width / W, n = t.naturalWidth, a = APX(), d = Math.max(1, Math.round(s * k / a / n * 2) / 2) * n * a / k;   // whole art pixels, never stretched
  ctx.imageSmoothingEnabled = false; const q = s * k / a < n * 0.8 ? s : d; ctx.drawImage(t, Math.round((x + (s - q) / 2) * k) / k, Math.round((y + (s - q) / 2) * k) / k, q, q); ctx.imageSmoothingEnabled = sm;
}
function petThumb(p, big) { return p ? petPic42(p.id, !big) : null; }
function petStage42(p, y, sh, own) {   // on the ground of the camp, whole, in the light of its fire
  for (const q of PETS) { petPic42(q.id); petPic42(q.id, true); } const t = petPic42(p.id), k = cvs.width / W, a = APX(); if (!t) return; const n = t.naturalHeight, rt = t.naturalWidth / n; let q = 1; while (n * q * a / k > sh + 6 && q > 0.5) q -= 0.25; const w = Math.round(n * q) * a / k, wx = w * rt, x = Math.round((W - wx) / 2 * k) / k, b = Math.round((y + sh - 10) * k) / k, kut = p.kind === 'wisp', f = kut ? Math.round(Math.sin(time * 1.7) * 3) * a / k - 14 : 0, sm = ctx.imageSmoothingEnabled;
  if (!own) ctx.globalAlpha = 0.6; ctx.fillStyle = '#140a16'; const r = w * (p.kind === 'human' ? 0.2 : p.kind === 'bird' ? 0.12 : 0.34); if (!kut) for (let i = -4; i <= 4; i++) { const u = Math.sqrt(1 - i * i / 25) * r; ctx.globalAlpha = (own ? 0.3 : 0.2); ctx.fillRect(Math.round((W / 2 - u) * k) / k, b + (i - 3) * a / k * 2 - 2, u * 2, a / k * 2); } ctx.globalAlpha = own ? 1 : 0.6;
  ctx.imageSmoothingEnabled = q !== 1; ctx.drawImage(t, x, b - w + f, wx, w); ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = 1;
}
