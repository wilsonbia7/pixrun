/* ===== V36-D · GÖLGE has a body of its own (Blender: art/golge.py). It is still the hero's shadow: it fights with his class's combo and, in the
   chase, moves as he moves; but what got up from the road is a hollow warrior in black iron, an ember where the heart was, a greatsword with a
   red crack. ASSET SLOT (shadow): pieces hh:gg_*, golgeBuild(), GGM materials ===== */
const GGM = { iron: toon({ vertexColors: true }, { NO_AO: '', OB_RIM: '1.0', GLOW_A: 'obRim * 0.35 * uObK' }), rag: toon({ vertexColors: true }, { NO_AO: '' }), ember: curveMat(new THREE.MeshBasicMaterial({ color: 0xff3a2a }), { GLOW_A: '1.0' }) };
const GG_GEO = {};
function ggGeo(k, flip) { const q = k + (flip ? '-' : ''); return GG_GEO[q] || (GG_GEO[q] = makeSolidGeo((m) => hb(m, 'gg_' + k, null, { flip }))); }
function makeSolidGeo(fn) { const m = new MB(); fn(m); return m.done().lit; }
function golgeBuild() {
  if (!V31S['hh:gg_torso']) return golgeBuild__v35();
  const l = MB_LOD, h = HZL.on; MB_LOD = false; HZL.on = true; try { return ggBuild(); } finally { MB_LOD = l; HZL.on = h; }
}
function ggBuild() {
  const R = { meshes: [], lag: [], rags: [], char: SAVE.char || 0 }, G3 = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const put = (p, k, o) => { o = o || {}; const me = new THREE.Mesh(ggGeo(k, o.f), o.m || GGM.iron); me.castShadow = !o.m || o.m === GGM.rag; if (o.p) me.position.set(o.p[0], o.p[1], o.p[2]); if (o.s) me.scale.set(o.s[0], o.s[1], o.s[2]); p.add(me); R.meshes.push(me); return me; };
  R.root = new THREE.Group(); R.hips = G3(R.root, 0, SL_HB, 0); R.torso = G3(R.hips, 0, 0.06, 0); R.neck = G3(R.torso, 0, 0.425, -0.03); R.head = G3(R.neck, 0, 0.02, -0.02);
  put(R.hips, 'pelvis'); put(R.torso, 'torso', { s: [1.1, 1.0, 1.08] }); R.heart = put(R.torso, 'heart', { m: GGM.ember, s: [1.1, 1, 1.08] }); put(R.head, 'head', { s: [0.9, 0.9, 0.9] }); R.eyes = put(R.head, 'eyes', { m: GGM.ember, s: [0.9, 0.9, 0.93] });
  for (const s of [-1, 1]) {
    const f = s < 0, q = f ? 'L' : 'R', sh = R['sh' + q] = G3(R.torso, s * 0.222, 0.352, 0), el = R['el' + q] = G3(sh, 0, -0.275, 0), hp = R['hp' + q] = G3(R.hips, s * 0.09, -0.03, 0), kn = R['kn' + q] = G3(hp, 0, -0.33, 0);
    put(sh, 'uarm', { f, s: [1, 1.14, 1] }); put(sh, 'pauld', { f }); put(el, 'farm', { f, s: [1.08, 1.12, 1.08] }); put(hp, 'thigh', { f }); put(kn, 'shin', { f }); const ft = R['ft' + q] = G3(kn, 0, -0.29, 0); put(ft, 'foot', { f, p: [0, 0.29, 0] });
  }
  const w = R.eqW = G3(R.elR, 0, -0.262, -0.02); w.rotation.x = 2.2; put(w, 'blade', { s: [1.1, 0.95, 1.15] }); put(w, 'edge', { m: GGM.ember, s: [1.1, 0.95, 1.15] });
  // the cloth: five strips from the shoulders, eight round the waist, each on its own hinge
  const rag = (p, a, y, rx, rz, W_, L, k, z0) => { const g = G3(p, Math.sin(a) * rx, y, -Math.cos(a) * rz + (z0 || 0)); g.rotation.order = 'YXZ'; g.rotation.y = PI - a; const me = put(g, 'rag', { m: GGM.rag, s: [W_, L, 0.9] }); R.rags.push({ g, me, k, a, L, w: 0, v: 0, ph: hash(R.rags.length * 7.3) * 6.28 }); };
  for (let i = -2; i <= 2; i++) rag(R.torso, PI + i * 0.36, 0.375 - 0.014 * Math.abs(i), 0.178, 0.125, 0.205, 0.92 - 0.10 * Math.abs(i) + 0.09 * (i & 1), 0);
  for (let i = 0; i < 8; i++) { const a = 0.62 + (i / 7) * (PI * 2 - 1.24), bk = Math.abs(a - PI) / PI; rag(R.hips, a, 0.045, 0.142, 0.115, 0.165, 0.60 - 0.16 * bk + 0.06 * (i % 3), 1); }
  R.root.scale.setScalar(RIG_S * 2.3); R.nodes = []; R.root.traverse((o) => R.nodes.push(o)); noCull(R.root); return R;
}
// cloth and ember: strips lag behind the way he goes, hang and flap at rest, never swing into the legs
function ggTick(R, dt, run) {
  if (!R.rags || !R.rags.length) return; dt = Math.min(0.05, dt || 1 / 60); const t = time, p = R.root.position, sc = R.root.scale.y || 1;
  if (!R.p0) R.p0 = { x: p.x, z: p.z, v: 0, s: 0 }; const Y = R.root.rotation.y, dx = (p.x - R.p0.x) / dt / sc, dz = (p.z - R.p0.z) / dt / sc; R.p0.x = p.x; R.p0.z = p.z;
  const fw = clamp(-(dx * Math.sin(Y) + dz * Math.cos(Y)), -6, 9), sd = clamp(dx * Math.cos(Y) - dz * Math.sin(Y), -5, 5); R.p0.v = lerp(R.p0.v, run ? 5 : fw, damp(6, dt)); R.p0.s = lerp(R.p0.s, sd, damp(6, dt));
  const v = R.p0.v, s = R.p0.s, th = Math.max(R.hpL.rotation.x, R.hpR.rotation.x), tx = R.torso.rotation.x + R.hips.rotation.x;
  for (const q of R.rags) {
    const bk = -Math.cos(q.a), sdw = Math.sin(q.a), fl = 0.05 + 0.02 * Math.min(8, Math.abs(v) + Math.abs(s));
    let k = (q.k ? 0.16 : 0.14) + bk * v * 0.085 - sdw * s * 0.06 + fl * Math.sin(t * (2.2 + Math.abs(v) * 0.9) + q.ph) + 0.6 * fl * Math.sin(t * 5.3 + q.ph * 2);
    if (q.k === 0) k -= tx * 0.9; else if (bk < 0.2) k = Math.max(k, 0.10 + th * (0.2 - bk) * 0.95); else k = Math.max(k, -Math.min(R.hpL.rotation.x, R.hpR.rotation.x) * bk * 0.9);
    q.w = lerp(q.w, clamp(k, q.k ? 0.04 : 0.02, 1.5), damp(q.k ? 14 : 8, dt)); q.g.rotation.x = -q.w; q.g.rotation.z = 0.05 * Math.sin(t * 2.7 + q.ph * 3) - 0.03 * s * bk;
  }
  const b = 1 + 0.10 * Math.sin(t * 5.2) + 0.05 * Math.sin(t * 13); R.heart.scale.set(1.1 * b, b, 1.08);
}
const GG_J = ['torso', 'neck', 'shL', 'shR', 'elL', 'elR', 'hpL', 'hpR', 'knL', 'knR', 'ftL', 'ftR'];
function golgeMimic(R) {   // his moves, a beat late
  if (!R.rags) return golgeMimic__v35(R); if (!RIG) return;
  R.lag.push(GG_J.map((n) => { const o = RIG[n]; return o ? [o.rotation.x, o.rotation.y, o.rotation.z] : null; })); if (R.lag.length > 9) R.lag.shift(); const old = R.lag[0];
  GG_J.forEach((n, i) => { const r = old[i]; if (r && R[n]) R[n].rotation.set(r[0], r[1], r[2]); }); ggTick(R, 1 / 60, true);
}
{ const P0 = BOS.golge.pose; BOS.golge.pose = function (R, P, B, dt) { P0.call(this, R, P, B, dt); if (R.rags) { R.ftL.rotation.x = clamp(-(R.hpL.rotation.x + R.knL.rotation.x) * 0.8, -0.7, 0.9); R.ftR.rotation.x = clamp(-(R.hpR.rotation.x + R.knR.rotation.x) * 0.8, -0.7, 0.9); ggTick(R, dt || FG.dt, false); } }; }
