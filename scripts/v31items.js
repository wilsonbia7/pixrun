/* ===== V31 · HD items: forged weapons with bevelled blades, armour pieces and trinkets modelled in 3D, item icons rendered
   from those models at high resolution, and a minted coin. ===== */
// an extruded, bevelled shape. pts: outline [[u,v],…] (curved through the points); o.plane 'yz' (u = z) or 'xy' (u = x)
function hdShape(m, c, pts, t, o) {
  o = o || {};
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length > 2) sh.quadraticCurveTo(p[2], p[3], p[0], p[1]); else sh.lineTo(p[0], p[1]); }
  const b = o.bevel === undefined ? Math.min(0.009, t * 0.45) : o.bevel;
  const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(0.001, t - b * 2), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 14 });
  g.translate(0, 0, -(t - b * 2) / 2);
  const yz = o.plane !== 'xy';
  hdPart(m, m.L, g, c, o.x || 0, o.y || 0, o.z || 0, 1, 1, 1, 0, yz ? -PI / 2 : 0, 0, false);
  g.dispose();
  return m;
}
// a ring lying across the direction d (angle a in the y–z plane) at point p: ferrules and grip bindings
function hdBand(m, c, p, a, r, tt) { const d = [0, Math.cos(a), Math.sin(a)]; m.tube(c, [[0, p[0] - d[1] * tt, p[1] - d[2] * tt], [0, p[0] + d[1] * tt, p[1] + d[2] * tt]], r, { seg: 12, sub: 1, spec: hdSpec(c), grain: 0.05 }); }
// a blade from point P (y, z) along angle a, length L, width w, total bend k: a lens section with a ground edge and a fuller
function hdBlade(m, P, a, L, w, k, cS, cD, plane) {
  const N = 12, spine = [], edge = [], mid = [];
  let p = P.slice();
  for (let i = 0; i <= N; i++) {
    const t = i / N, aa = a + k * t, nrm = [-Math.sin(aa), Math.cos(aa)];   // (y, z) across the blade
    const ww = w * 0.5 * (t < 0.78 ? 1 - t * 0.18 : (1 - 0.78 * 0.18) * Math.max(0.02, 1 - (t - 0.78) / 0.22) ** 0.75);
    spine.push([p[1] + nrm[1] * ww, p[0] + nrm[0] * ww]); edge.push([p[1] - nrm[1] * ww, p[0] - nrm[0] * ww]); mid.push([p[1], p[0]]);
    p = [p[0] + Math.cos(aa) * L / N, p[1] + Math.sin(aa) * L / N];
  }
  const out = spine.concat(edge.reverse());
  hdShape(m, cS, out, 0.016, { plane, bevel: 0.0065 });
  const full = [];
  for (let i = 1; i <= N - 3; i++) full.push([plane === 'xy' ? mid[i][0] : 0, mid[i][1], plane === 'xy' ? 0 : mid[i][0]]);
  for (const s of [-1, 1]) m.tube(cD, full.map((q) => (plane === 'xy' ? [q[0], q[1], s * 0.0078] : [s * 0.0078, q[1], q[2]])), [w * 0.09, w * 0.07, 0.001], { seg: 6, sub: 2, spec: 0.9, grain: 0.04 });
}
function hdGrip(m, F, a, back, fwd, col, trim, gr) {
  const d = [Math.cos(a), Math.sin(a)], at = (k) => [0, F[0] + d[0] * k, F[1] + d[1] * k];
  m.tube(col, [at(-back), at(fwd)], gr, { seg: 12, sub: 14, ridge: { a: 0.14, n: 7 }, spec: 0.22, grain: 0.2 });
}
function hdSword(m, o) {
  const F = [-0.214, -0.016], a = o.a, d = [Math.cos(a), Math.sin(a)], G0 = [F[0] + d[0] * 0.055, F[1] + d[1] * 0.055];
  const n = [-d[1], d[0]];
  hdGrip(m, F, a, 0.062, 0.05, o.grip || 0x3a2418, o.trim, 0.014);
  const P = [F[0] - d[0] * 0.078, F[1] - d[1] * 0.078];
  m.sph(o.trim, 0, P[0], P[1], 0.022, 0.022, 0.022).sph(o.gem || o.steel, 0, P[0] - d[0] * 0.019, P[1] - d[1] * 0.019, 0.009, 0.009, 0.009);
  const gw = (o.gw || 0.09) / 2, g = (s, f) => [0, G0[0] + n[0] * gw * s + d[0] * f, G0[1] + n[1] * gw * s + d[1] * f];
  m.tube(o.trim, [g(-1.15, 0.03), g(-0.7, 0.002), g(0, 0), g(0.7, 0.002), g(1.15, 0.03)], [0.006, 0.012, 0.016, 0.012, 0.006], { seg: 10, sub: 6, spec: 0.95 });
  for (const s of [-1.15, 1.15]) { const q = g(s, 0.03); m.sph(o.trim, q[0], q[1], q[2], 0.009, 0.009, 0.009); }
  m.sph(o.gem || 0xb02a3a, 0.013, G0[0], G0[1], 0.006, 0.008, 0.008).sph(o.gem || 0xb02a3a, -0.013, G0[0], G0[1], 0.006, 0.008, 0.008);
  hdBlade(m, [G0[0] + d[0] * 0.008, G0[1] + d[1] * 0.008], a, o.len, o.w, o.bend || 0, o.steel, o.steelD);
}
// the weapons, held at the fist exactly where the old ones were; head: 'xy' turns broad heads to face the camera behind
function hdWep(m, fam, r, left, head) {
  const Q = RAR[r], F = [-0.214, -0.016], st = Q.steel, sd = Q.steelD, tr = Q.trim, wood = r === 3 ? 0xe8dcc0 : r === 2 ? 0x2a1a22 : 0x6a4428;
  const gem = [0x8a5a2a, 0x2ac8e8, 0x9a4aff, 0xffb020][r];
  const sx = left ? -1 : 1, pl = head || 'xy';
  const dirOf = (a) => [Math.cos(a), Math.sin(a)];
  const at = (d, k) => [F[0] + d[0] * k, F[1] + d[1] * k];
  const P3 = (p) => [0, p[0], p[1]];
  const shaft = (a, back, fwd, w) => {
    const d = dirOf(a);
    m.tube(wood, [P3(at(d, -back)), P3(at(d, fwd * 0.5)), P3(at(d, fwd))], [w * 0.6, w * 0.52, w * 0.56], { seg: 12, sub: 4, spec: 0.25, grain: 0.3 });
    m.tube(0x3a2418, [P3(at(d, -0.045)), P3(at(d, 0.05))], w * 0.68, { seg: 12, sub: 16, ridge: { a: 0.16, n: 7 }, spec: 0.2 });
    hdBand(m, tr, at(d, -back), a, w * 0.72, 0.016); hdBand(m, tr, at(d, fwd - 0.05), a, w * 0.72, 0.012);
    return d;
  };
  // a point of a head drawn in its plane: u sideways (x for 'xy', z for 'yz'), v up
  const H = (h, u, v) => (pl === 'xy' ? [u, h[0] + v, h[1]] : [0, h[0] + v, h[1] + u]);
  const O = (h) => ({ plane: pl, y: 0, z: pl === 'xy' ? h[1] : 0 });
  const shp = (h, c, pts, t) => hdShape(m, c, pts.map((p) => (p.length > 2 ? [p[0] + (pl === 'xy' ? 0 : h[1]), p[1] + h[0], p[2] + (pl === 'xy' ? 0 : h[1]), p[3] + h[0]] : [p[0] + (pl === 'xy' ? 0 : h[1]), p[1] + h[0]])), t, O(h));
  switch (fam) {
    case 'kilic': hdSword(m, { len: 0.68, w: 0.072, bend: 0.12, a: 2.25, trim: tr, steel: st, steelD: sd, gw: 0.14, gem }); break;
    case 'hancer': hdSword(m, { len: 0.32, w: 0.068, bend: -0.22, a: 2.4, trim: tr, steel: st, steelD: sd, gw: 0.09, gem }); break;
    case 'cift': hdSword(m, { len: 0.58, w: 0.07, bend: 0.5, a: 2.3, trim: tr, steel: st, steelD: sd, gw: 0.1, gem }); break;
    case 'topuz': {
      const d = shaft(2.25, 0.07, 0.42, 0.038), h = at(d, 0.48);
      m.blob(st, 0, h[0], h[1], 0.078, 0.078, 0.078, { det: 3, amp: 0, spec: 0.95 });
      for (let k = 0; k < 6; k++) { const q = (k / 6) * PI * 2; const e = [Math.sin(q) * d[1], Math.cos(q), -Math.sin(q) * d[0]]; m.horn(sd, [[e[0] * 0.066, h[0] + e[1] * 0.066, h[1] + e[2] * 0.066], [e[0] * 0.128, h[0] + e[1] * 0.128, h[1] + e[2] * 0.128]], 0.024, { spec: 0.9 }); }
      m.horn(sd, [[0, h[0] + d[0] * 0.06, h[1] + d[1] * 0.06], [0, h[0] + d[0] * 0.14, h[1] + d[1] * 0.14]], 0.022, { spec: 0.9 });
      hdBand(m, tr, at(d, 0.415), 2.25, 0.04, 0.018);
      break;
    }
    case 'balta': {
      const d = shaft(2.25, 0.07, 0.62, 0.036), h = at(d, 0.56);
      shp(h, st, [[0.01 * sx, 0.04], [0.19 * sx, 0.13, 0.1 * sx, 0.05], [0.19 * sx, -0.19, 0.29 * sx, -0.03], [0.01 * sx, -0.07, 0.09 * sx, -0.08]], 0.026);
      shp(h, sd, [[-0.01 * sx, 0.035], [-0.1 * sx, 0.01], [-0.01 * sx, -0.06]], 0.03);
      m.tube(sd, [H(h, 0.155 * sx, 0.085), H(h, 0.2 * sx, -0.03), H(h, 0.155 * sx, -0.14)], [0.002, 0.008, 0.002], { seg: 6, sub: 6, spec: 0.9 });
      hdBand(m, tr, h, 2.25, 0.032, 0.05);
      break;
    }
    case 'balyoz': {
      const d = shaft(2.2, 0.09, 0.64, 0.042), h = at(d, 0.66);
      shp(h, st, [[-0.14, -0.072], [0.14, -0.072], [0.162, -0.05], [0.162, 0.05], [0.14, 0.072], [-0.14, 0.072], [-0.162, 0.05], [-0.162, -0.05]], 0.14);
      for (const s of [-1, 1]) { shp(h, sd, [[s * 0.162 - 0.018, -0.084], [s * 0.162 + 0.018, -0.084], [s * 0.162 + 0.018, 0.084], [s * 0.162 - 0.018, 0.084]], 0.17); }
      shp(h, tr, [[-0.028, -0.082], [0.028, -0.082], [0.028, 0.082], [-0.028, 0.082]], 0.158);
      break;
    }
    case 'mizrak': {
      const d = shaft(2.0, 0.55, 0.8, 0.03), h = at(d, 0.8);
      hdBlade(m, at(d, 0.815), 2.0, 0.26, 0.09, 0, st, sd);
      hdBand(m, tr, h, 2.0, 0.024, 0.04);
      for (let i = 0; i < 12; i++) { const q = i / 12 * PI * 2, c = i & 1 ? 0xc0362a : 0x8a2018, b = at(d, 0.74); m.tube(c, [[0, b[0], b[1]], [Math.cos(q) * 0.03, b[0] - 0.035 + Math.sin(q) * 0.012, b[1]], [Math.cos(q) * 0.045, b[0] - 0.125, b[1] + Math.sin(q) * 0.03]], [0.009, 0.007, 0.001], { seg: 5, sub: 3 }); }
      break;
    }
    case 'tirpan': {
      const d = shaft(2.1, 0.36, 0.72, 0.032), h = at(d, 0.74);
      shp(h, st, [[0, 0.035], [0.44 * sx, -0.11, 0.3 * sx, 0.15], [0.2 * sx, 0.0, 0.34 * sx, -0.02], [0, -0.04, 0.09 * sx, -0.015]], 0.018);
      m.tube(sd, [H(h, 0, 0.03), H(h, 0.2 * sx, 0.075), H(h, 0.36 * sx, 0.01), H(h, 0.43 * sx, -0.1)], [0.012, 0.01, 0.006, 0.001], { seg: 8, sub: 7, spec: 0.9 });
      hdBand(m, tr, h, 2.1, 0.03, 0.045);
      break;
    }
    case 'kamci': {
      const d = shaft(2.2, 0.05, 0.18, 0.038), h = at(d, 0.18), pts = [[0, h[0], h[1]]];
      for (let i = 1; i <= 9; i++) pts.push([Math.sin(i * 0.8) * 0.06 * sx, h[0] - i * 0.072, h[1] + Math.sin(i * 0.5) * 0.02]);
      m.tube(0x6a3c1c, pts, [0.016, 0.013, 0.01, 0.005], { seg: 8, sub: 6, ridge: { a: 0.22, n: 34 }, spec: 0.3 });
      const e = pts[pts.length - 1];
      for (let k = -1; k <= 1; k++) m.tube(tr, [e, [e[0] + k * 0.02, e[1] - 0.05, e[2]]], [0.006, 0.001], { seg: 5, sub: 2 });
      break;
    }
    case 'asa': {
      const d = shaft(2.05, 0.5, 0.7, 0.034), h = at(d, 0.76), orb = [h[0] + d[0] * 0.07, h[1] + d[1] * 0.07];
      for (let k = 0; k < 4; k++) { const q = k / 4 * PI * 2 + 0.4; m.tube(tr, [P3(at(d, 0.69)), [Math.cos(q) * 0.072, orb[0] - 0.02, orb[1] + Math.sin(q) * 0.072], [Math.cos(q) * 0.058, orb[0] + 0.06, orb[1] + Math.sin(q) * 0.058], [Math.cos(q) * 0.012, orb[0] + 0.095, orb[1] + Math.sin(q) * 0.012]], [0.014, 0.011, 0.008, 0.002], { seg: 8, sub: 6, spec: 0.95 }); }
      m.blob(r >= 2 ? 0xff7a2a : 0xf0c050, 0, orb[0], orb[1], 0.052, 0.052, 0.052, { det: 3, amp: 0, glow: true });
      break;
    }
    case 'yay': {
      const R0 = 0.42, z = F[1], pts = [];
      const bx = (t) => (0.12 * (1 - Math.cos(t * PI * 0.9)) - 0.035 * Math.pow(Math.abs(t) * 2, 6)) * sx;
      for (let i = -8; i <= 8; i++) { const t = i / 16; pts.push(H([F[0], z], bx(t), t * R0 * 2)); }
      m.tube(wood, pts, [0.008, 0.015, 0.022, 0.015, 0.008], { seg: 10, sub: 3, spec: 0.45, grain: 0.25 });
      m.tube(0x3a2418, [H([F[0], z], bx(-0.07), -0.06), H([F[0], z], bx(0), 0), H([F[0], z], bx(0.07), 0.06)], 0.026, { seg: 10, sub: 12, ridge: { a: 0.16, n: 6 } });
      for (const t of [-0.5, 0.5]) m.sph(tr, ...H([F[0], z], bx(t), t * R0 * 2), 0.014, 0.014, 0.014);
      m.tube(0xf2ecdc, [H([F[0], z], bx(-0.47), -0.47 * R0 * 2), H([F[0], z], bx(0.47), 0.47 * R0 * 2)], 0.0035, { seg: 5, sub: 1 });
      for (const t of [-0.22, 0.22]) m.tube(tr, [H([F[0], z], bx(t - 0.015), (t - 0.015) * R0 * 2), H([F[0], z], bx(t + 0.015), (t + 0.015) * R0 * 2)], 0.025, { seg: 10, sub: 1, spec: 0.9 });
      break;
    }
    case 'arbalet': {
      m.tube(wood, [[0, F[0], F[1] + 0.1], [0, F[0], F[1] - 0.06], [0, F[0], F[1] - 0.32]], [0.036, 0.03, 0.022], { seg: 12, sub: 6, spec: 0.3, grain: 0.3 });
      m.tube(st, [[-0.25, F[0] + 0.01, F[1] - 0.19], [-0.15, F[0] + 0.01, F[1] - 0.26], [0, F[0] + 0.012, F[1] - 0.28], [0.15, F[0] + 0.01, F[1] - 0.26], [0.25, F[0] + 0.01, F[1] - 0.19]], [0.008, 0.018, 0.024, 0.018, 0.008], { seg: 10, sub: 6, spec: 0.95 });
      m.tube(0xf2ecdc, [[-0.245, F[0] + 0.022, F[1] - 0.192], [0, F[0] + 0.035, F[1] - 0.06], [0.245, F[0] + 0.022, F[1] - 0.192]], 0.0035, { seg: 5, sub: 2 });
      m.tube(0xb89060, [[0, F[0] + 0.035, F[1] - 0.06], [0, F[0] + 0.035, F[1] - 0.33]], 0.007, { seg: 6, sub: 1 });
      m.horn(st, [[0, F[0] + 0.035, F[1] - 0.32], [0, F[0] + 0.035, F[1] - 0.4]], 0.016, { spec: 0.9 });
      m.geo(G.ring, tr, 0, F[0], F[1] - 0.35, 0.036, 0.036, 0.05, PI / 2, 0, 0, 0, true);
      m.box(tr, 0, F[0], F[1] - 0.26, 0.07, 0.07, 0.035).box(sd, 0, F[0] - 0.04, F[1] - 0.02, 0.012, 0.045, 0.012);
      break;
    }
    case 'sapan': {
      const d = shaft(2.2, 0.05, 0.14, 0.034), h = at(d, 0.14);
      for (const s of [-1, 1]) {
        m.tube(wood, [[0, h[0], h[1]], [s * 0.05, h[0] - 0.05, h[1]], [s * 0.075, h[0] - 0.135, h[1]]], [0.018, 0.015, 0.011], { seg: 10, sub: 6, spec: 0.25, grain: 0.3 });
        hdBand(m, tr, [h[0] - 0.13, h[1]], 0, 0.001, 0.001); m.sph(tr, s * 0.075, h[0] - 0.14, h[1], 0.015, 0.012, 0.015);
        m.tube(0x8a3a22, [[s * 0.075, h[0] - 0.13, h[1]], [s * 0.03, h[0] - 0.14, h[1] + 0.07], [0, h[0] - 0.14, h[1] + 0.085]], 0.006, { seg: 6, sub: 5 });
      }
      m.blob(st, 0, h[0] - 0.14, h[1] + 0.085, 0.03, 0.026, 0.03, { det: 2, amp: 0.08, spec: 0.7 });
      break;
    }
    case 'bumerang': {
      shp([F[0], F[1]], wood, [[-0.02 * sx, 0], [0.19 * sx, 0.18, 0.08 * sx, 0.13], [0.235 * sx, 0.14, 0.24 * sx, 0.195], [0.085 * sx, 0, 0.12 * sx, 0.075], [0.235 * sx, -0.14, 0.12 * sx, -0.075], [0.19 * sx, -0.18, 0.24 * sx, -0.195], [-0.02 * sx, 0, 0.08 * sx, -0.13]], 0.03);
      for (const s of [-1, 1]) { m.tube(tr, [H([F[0], F[1]], 0.14 * sx, s * 0.12), H([F[0], F[1]], 0.185 * sx, s * 0.155)], 0.019, { seg: 10, sub: 1, flatK: 0.9, spec: 0.9 }); }
      m.sph(gem, ...H([F[0], F[1]], 0.035 * sx, 0), 0.02, 0.02, 0.022);
      break;
    }
  }
  if (r === 3) m.gsph(0xfff6d0, 0.02, F[0], F[1], 0.006);
}
/* ---- armour and trinkets, modelled for the icons (and the chest reveal) ---- */
const HD_ITEM = {
  migfer(m, C) {
    m.loft(C.st, [[0.0, 0.2, 0.2], [0.05, 0.196, 0.196], [0.12, 0.165, 0.165], [0.19, 0.105, 0.105], [0.25, 0.045, 0.045], [0.3, 0.014, 0.014]], { seg: 32, sub: 5, spec: 0.95, grain: 0.04 });
    m.cyl(24, C.tr, 0, 0.012, 0, 0.21, 0.05); for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; m.sph(C.sd, Math.sin(a) * 0.212, 0.012, Math.cos(a) * 0.212, 0.013, 0.013, 0.013); }
    for (let k = 0; k < 4; k++) { const a = k / 4 * PI * 2 + PI / 4; m.tube(C.tr, [[Math.sin(a) * 0.2, 0.04, Math.cos(a) * 0.2], [Math.sin(a) * 0.14, 0.15, Math.cos(a) * 0.14], [Math.sin(a) * 0.04, 0.265, Math.cos(a) * 0.04]], [0.014, 0.011, 0.007], { seg: 8, sub: 6, spec: 0.95 }); }
    m.sph(C.tr, 0, 0.31, 0, 0.028, 0.028, 0.028); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; m.tube(C.gem, [[0, 0.32, 0], [Math.cos(a) * 0.035, 0.4, Math.sin(a) * 0.035], [Math.cos(a) * 0.09 + 0.06, 0.34, Math.sin(a) * 0.07]], [0.011, 0.012, 0.001], { seg: 5, sub: 4 }); }
    m.sph(C.gem, 0, 0.045, 0.205, 0.026, 0.032, 0.016);
    for (let s = -5; s <= 5; s++) { const a = PI + s * 0.34; m.tube(C.mail, [[Math.sin(a) * 0.2, -0.01, Math.cos(a) * 0.2], [Math.sin(a) * 0.23, -0.14, Math.cos(a) * 0.23]], [0.032, 0.036], { seg: 8, sub: 8, flatK: 0.35, ridge: { a: 0.3, n: 6 }, spec: 0.6 }); }
  },
  zirh(m, C) {
    m.loft(C.sd, [[-0.2, 0.15, 0.1], [-0.08, 0.14, 0.095], [0.04, 0.17, 0.11], [0.13, 0.19, 0.115], [0.18, 0.15, 0.085], [0.2, 0.06, 0.05]], { seg: 32, sub: 4, spec: 0.6 });
    for (let j = 0; j < 5; j++) for (let k = -5; k <= 5; k++) { const y = -0.16 + j * 0.062, rx = [0.152, 0.146, 0.15, 0.172, 0.19][j], rz = rx * 0.64, a = (k + (j & 1) * 0.5) * 0.27; m.plate(k & 1 ? C.st : C.st, Math.sin(a) * rx, y, Math.cos(a) * rz, 0.03, 0.043, 0.016, -1.5, 3.0, 0.2, 2.5, { t: 0.008, nu: 6, nv: 5, rim: C.sd, rot: undefined, spec: 0.95 }); }
    for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) m.plate(C.st, s * (0.2 + k * 0.012), 0.13 - k * 0.045, 0, 0.08 - k * 0.006, 0.07, 0.1, 0, PI * 2, 0, 1.25, { t: 0.012, nu: 20, nv: 5, rim: C.tr, spec: 0.95 }); }
    m.geo(G.cyl24 || G.cyl12, C.tr, 0, -0.19, 0, 0.162, 0.038, 0.112);
    m.cylZ(24, C.tr, 0, 0.06, 0.128, 0.062, 0.016).cylZ(24, C.st, 0, 0.06, 0.138, 0.046, 0.012).sph(C.gem, 0, 0.06, 0.148, 0.022, 0.022, 0.012);
  },
  eldiven(m, C) {
    m.loft(C.st, [[-0.1, 0.075, 0.072], [0.04, 0.09, 0.085], [0.16, 0.105, 0.1]], { seg: 28, sub: 4, spec: 0.95, open: false });
    for (const y of [-0.095, 0.03, 0.158]) m.cyl(24, C.tr, 0, y, 0, y > 0.1 ? 0.112 : y > 0 ? 0.093 : 0.082, 0.022);
    m.tube(C.sd, [[0, -0.08, 0.078], [0, 0.04, 0.09], [0, 0.14, 0.105]], [0.012, 0.016, 0.012], { seg: 8, sub: 6, spec: 0.9 });
    m.blob(C.leather, 0, -0.16, 0.012, 0.072, 0.075, 0.055, { det: 3, amp: 0.04 });
    for (let k = 0; k < 4; k++) { const x = (k - 1.5) * 0.033; m.tube(k & 1 ? C.st : C.sd, [[x, -0.19, 0.035], [x, -0.245, 0.055], [x, -0.275, 0.028], [x, -0.265, -0.01]], [0.018, 0.017, 0.015, 0.012], { seg: 10, sub: 5, ridge: { a: 0.14, n: 3 }, spec: 0.8 }); }
    m.tube(C.st, [[0.06, -0.14, 0.02], [0.11, -0.185, 0.05], [0.085, -0.235, 0.075]], [0.024, 0.019, 0.013], { seg: 10, sub: 5, spec: 0.8 });
    m.sph(C.gem, 0, 0.05, 0.096, 0.022, 0.028, 0.012);
  },
  bot(m, C) {
    m.loft(C.leather, [[-0.12, 0.085, 0.088], [0.0, 0.076, 0.08], [0.12, 0.092, 0.095], [0.2, 0.096, 0.1]], { seg: 28, sub: 4, spec: 0.3, grain: 0.25 });
    m.blob(C.leather, 0.075, -0.16, 0, 0.155, 0.07, 0.085, { det: 3, amp: 0.02, spec: 0.3 });
    m.horn(C.leather, [[0.18, -0.16, 0], [0.26, -0.14, 0], [0.275, -0.085, 0]], 0.045, { spec: 0.3 });
    m.tube(0x1c130e, [[-0.075, -0.222, 0], [0.07, -0.226, 0], [0.2, -0.212, 0]], [0.03, 0.028, 0.02], { seg: 10, sub: 5, n: [0, 0, 1], flatK: 0.4 });
    m.cyl(24, C.tr, 0, 0.19, 0, 0.108, 0.034).cyl(24, C.tr, 0, -0.085, 0, 0.09, 0.02);
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; m.tube(i & 1 ? 0xe8ddc4 : 0xb8a488, [[Math.sin(a) * 0.092, 0.215, Math.cos(a) * 0.095], [Math.sin(a) * 0.13, 0.24, Math.cos(a) * 0.133], [Math.sin(a) * 0.138, 0.2, Math.cos(a) * 0.14]], [0.02, 0.015, 0.002], { seg: 5, sub: 3 }); }
    m.tube(C.st, [[0, 0.17, 0.104], [0, 0.04, 0.09], [0, -0.07, 0.09]], [0.018, 0.022, 0.016], { seg: 8, sub: 5, flatK: 0.4, n: [1, 0, 0], spec: 0.9 });
    m.sph(C.gem, 0, 0.09, 0.104, 0.022, 0.028, 0.012);
  },
  pelerin(m, C) {
    m.loft((t, a) => (t < 0.1 ? C.tr : Math.sin(a * 7) > 0 ? C.cloth : shade(C.cloth, 0.78)), [[-0.26, 0.23, 0.09], [-0.22, 0.215, 0.086], [-0.04, 0.16, 0.07], [0.13, 0.115, 0.06], [0.2, 0.075, 0.05]], { seg: 56, sub: 4, open: true, spec: 0.12, bump: (t, a) => 1 + 0.16 * Math.sin(a * 7) * (1 - t) });
    m.geo(G.torus, C.tr, 0, 0.2, 0, 0.082, 0.056, 0.06, PI / 2, 0, 0, 0, true);
    for (const s of [-1, 1]) { m.cylZ(20, C.tr, s * 0.085, 0.17, 0.062, 0.032, 0.016).sph(C.gem, s * 0.085, 0.17, 0.074, 0.016, 0.016, 0.01); }
    m.tube(C.tr, [[-0.085, 0.165, 0.07], [0, 0.12, 0.085], [0.085, 0.165, 0.07]], 0.008, { seg: 8, sub: 8, ridge: { a: 0.4, n: 14 }, spec: 0.95 });
  },
  tilsim(m, C) {
    for (const s of [-1, 1]) m.tube(0x5a3418, [[s * 0.015, 0.075, 0], [s * 0.1, 0.16, 0], [s * 0.13, 0.27, 0]], 0.012, { seg: 8, sub: 8, ridge: { a: 0.25, n: 12 } });
    m.geo(G.torus, C.tr, 0, 0.075, 0, 0.026, 0.026, 0.03, 0, 0, 0, 0, true);
    m.cylZ(32, C.tr, 0, -0.07, 0, 0.125, 0.034).cylZ(32, C.sd, 0, -0.07, 0.012, 0.096, 0.022).geo(G.ring, C.tr, 0, -0.07, 0.026, 0.096, 0.096, 0.09, 0, 0, 0, 0, true);
    for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; m.sph(C.st, Math.cos(a) * 0.11, -0.07 + Math.sin(a) * 0.11, 0.02, 0.011, 0.011, 0.01); }
    m.blob(C.gem, 0, -0.07, 0.03, 0.055, 0.055, 0.03, { det: 3, amp: 0, spec: 1 });
    for (let k = -1; k <= 1; k++) m.tube(C.tr, [[k * 0.045, -0.18 - (k ? -0.012 : 0), 0], [k * 0.058, -0.245, 0]], [0.008, 0.016], { seg: 10, sub: 3, spec: 0.9 });
  },
  ybag(m, C) {
    for (let j = 0; j < 2; j++) { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI * 2; pts.push([Math.cos(a) * 0.19, Math.sin(a * 6 + j * PI) * 0.022 - 0.02 + Math.sin(a) * 0.02, Math.sin(a) * 0.11]); } m.tube(j ? 0xd83430 : 0xf0e6d0, pts, 0.022, { seg: 8, sub: 4, spec: 0.15 }); }
    m.cylZ(24, C.tr, 0, -0.035, 0.12, 0.058, 0.026).sph(C.gem, 0, -0.035, 0.138, 0.032, 0.032, 0.018);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) m.tube(0xd83430, [[s * 0.02, -0.08, 0.12], [s * (0.035 + k * 0.012), -0.15, 0.13], [s * (0.04 + k * 0.022), -0.23 + k * 0.012, 0.13]], [0.01, 0.006, 0.001], { seg: 5, sub: 4 });
  },
  ynazar(m, C) {
    const disc = (c, r, z) => m.blob(c, 0, -0.02, z, r, r, r * 0.3, { det: 4, amp: 0, spec: 1 });
    disc(0x1f3a9a, 0.17, 0); disc(0xf4f2ea, 0.114, 0.03); disc(0x4aa8e8, 0.074, 0.052); disc(0x0c0a14, 0.036, 0.068);
    m.gsph(0xffffff, -0.04, 0.03, 0.085, 0.012);
    m.geo(G.ring, C.tr, 0, -0.02, 0, 0.175, 0.175, 0.19, 0, 0, 0, 0, true);
    m.geo(G.torus, C.tr, 0, 0.19, 0, 0.032, 0.032, 0.04, 0, 0, 0, 0, true);
  },
  ycin(m, C) {
    m.loft(C.tr, [[-0.14, 0.16, 0.16], [-0.12, 0.148, 0.148], [-0.05, 0.108, 0.108], [0.05, 0.092, 0.092], [0.11, 0.066, 0.066], [0.13, 0.02, 0.02]], { seg: 32, sub: 5, spec: 1, grain: 0.04 });
    for (const [y, r] of [[-0.135, 0.162], [-0.085, 0.128], [0.075, 0.085]]) m.geo(G.ring, C.sd, 0, y, 0, r, r, r * 0.4, PI / 2, 0, 0, 0, true);
    m.geo(G.torus, C.tr, 0, 0.165, 0, 0.042, 0.042, 0.06, 0, 0, 0, 0, true);
    m.sph(C.sd, 0, -0.17, 0, 0.038, 0.042, 0.038);
    m.sph(C.gem, 0, -0.02, 0.102, 0.02, 0.028, 0.012);
  }
};
// the picture of an item: its model rendered at three quarters, cut out (two backgrounds give a clean alpha)
let ICR = null;
function hdIconRender(it) {
  const S = 192, N = 96;
  if (!ICR) {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 20), rt = new THREE.WebGLRenderTarget(S, S);
    sc.add(new THREE.HemisphereLight(0xfff4e8, 0x5a4a68, 2.0)); const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(-1.6, 2.2, 2.4); sc.add(d);
    ICR = { sc, cam, rt, a: new Uint8Array(S * S * 4), b: new Uint8Array(S * S * 4) };
  }
  const { sc, cam, rt, a, b } = ICR, Q = RAR[it.r];
  const C = { st: Q.steel, sd: Q.steelD, tr: Q.trim, gem: [0xb8662a, 0x2ac8e8, 0x9a4aff, 0xffb020][it.r], mail: shade(Q.steelD, 0.9), leather: [0x8a5a34, 0x5a3a24, 0x3a2230, 0xd8c8a0][it.r], cloth: [0x8a6a48, 0x2a5a8a, 0x8a1e34, 0xf0e4c4][it.r] };
  const keep = MB_LOD, keepR = RECOL; MB_LOD = false; RECOL = null;
  let geo;
  try {
    const m = new MB();
    if (WFAM[it.fam]) {
      const S0 = WSKIN.find((s) => s.k === SAVE.wskin), K = S0 ? { steel: Q.steel, steelD: Q.steelD, trim: Q.trim } : null;
      if (S0) Object.assign(Q, { steel: S0.steel, steelD: S0.steelD, trim: S0.trim });
      try { hdWep(m, it.fam, it.r, false, 'yz'); } finally { if (K) Object.assign(Q, K); }
    } else if (HD_ITEM[it.fam]) HD_ITEM[it.fam](m, C);
    else return null;
    geo = m.done();
  } finally { MB_LOD = keep; RECOL = keepR; }
  const roll = new THREE.Group(), turn = new THREE.Group(); roll.add(turn);
  if (geo.lit) turn.add(new THREE.Mesh(geo.lit, MAT.vcRig));
  if (geo.glow) turn.add(new THREE.Mesh(geo.glow, MAT.glow));
  if (WFAM[it.fam]) {   // seen from the side, the long axis laid on the diagonal
    const ang = { kilic: 2.3, hancer: 2.3, cift: 2.55, topuz: 2.25, balta: 2.25, balyoz: 2.2, mizrak: 2.0, tirpan: 2.1, kamci: -1, yay: -2, arbalet: -3, sapan: -4, bumerang: -5, asa: 2.05 }[it.fam];
    turn.rotation.y = PI / 2;
    roll.rotation.z = it.fam === 'kamci' ? 0.5 : it.fam === 'yay' ? -0.6 : it.fam === 'bumerang' ? -0.3 : ang - PI / 4;
    if (it.fam === 'sapan') { turn.rotation.set(0, 0.35, 0); roll.rotation.z = PI - 0.6; }                  // the fork seen from the front
    if (it.fam === 'arbalet') { turn.rotation.set(1.2, 0, 0); roll.rotation.z = -PI / 4; }                  // the crossbow seen from above
  } else { turn.rotation.y = it.fam === 'bot' ? -0.45 : -0.35; roll.rotation.x = it.fam === 'migfer' || it.fam === 'ybag' ? 0.3 : 0.12; }
  sc.add(roll); roll.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(roll, true), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const h = Math.max(s.x, s.y) * 0.53;
  cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.position.set(c.x, c.y, c.z + 4); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const keepT = renderer.getRenderTarget(), keepC = renderer.getClearColor(new THREE.Color()), keepA = renderer.getClearAlpha();
  renderer.setRenderTarget(rt);
  renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, a);
  renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, S, S, b);
  renderer.setRenderTarget(keepT); renderer.setClearColor(keepC, keepA);
  sc.remove(roll); if (geo.lit) geo.lit.dispose(); if (geo.glow) geo.glow.dispose();
  const [cv, g] = makeCanvas(N, N), im = g.createImageData(N, N), f = S / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let r = 0, gg = 0, bb = 0, al = 0;
    for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) {
      const k = ((S - 1 - (y * f + j)) * S + x * f + i) * 4, q = 1 - clamp((b[k + 1] - a[k + 1]) / 255, 0, 1);
      r += a[k]; gg += a[k + 1]; bb += a[k + 2]; al += q;
    }
    const o = (y * N + x) * 4;
    if (al > 0.01) { im.data[o] = Math.min(255, r / al); im.data[o + 1] = Math.min(255, gg / al); im.data[o + 2] = Math.min(255, bb / al); im.data[o + 3] = al / (f * f) * 255; }
  }
  g.putImageData(im, 0, 0);
  // a soft dark rim so the piece reads on any panel
  const [out, og] = makeCanvas(N, N);
  og.shadowColor = 'rgba(12,6,20,0.95)'; og.shadowBlur = 3;
  og.drawImage(cv, 0, 0); og.drawImage(cv, 0, 0);
  return out;
}
const HDICO = {};
function hdIcon(it) {
  const key = it.fam + ':' + it.r + (WFAM[it.fam] ? ':' + (SAVE.wskin || '') : '');
  if (HDICO[key] === undefined) { try { HDICO[key] = hdIconRender(it); } catch (e) { console.warn('hdIcon', it.fam, e); HDICO[key] = null; } }
  return HDICO[key];
}
/* ---- the coin: a struck gold piece with a raised rim, a ring of beads and the eight-pointed star on both faces ---- */
function coinGeo() {
  const keep = MB_LOD; MB_LOD = false;
  try {
    const m = new MB(), G1 = 0xf4bc34, G2 = 0xc88a1c, G3 = 0xfff0a0;
    const lathe = new THREE.LatheGeometry([[0.001, -0.042], [0.33, -0.042], [0.345, -0.068], [0.4, -0.068], [0.42, -0.045], [0.42, 0.045], [0.4, 0.068], [0.345, 0.068], [0.33, 0.042], [0.001, 0.042]].map((p) => new THREE.Vector2(p[0], p[1])), 28);
    const col = (c, g) => hdPart(m, m.L, g, c, 0, 0, 0, 1, 1, 1, PI / 2, 0, 0, false);
    col(G1, lathe); lathe.dispose();
    const star = []; for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, r = i & 1 ? 0.085 : 0.215; star.push([Math.sin(a) * r, Math.cos(a) * r]); }
    for (const z of [-0.048, 0.048]) { hdShape(m, G3, star, 0.026, { plane: 'xy', z, bevel: 0.009 }); m.sph(G2, 0, 0, z * 1.25, 0.05, 0.05, 0.02); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; for (const z of [-0.046, 0.046]) m.oct(G3, Math.sin(a) * 0.29, Math.cos(a) * 0.29, z, 0.018, 0.018, 0.014, 0, 0, 0); }
    const g = m.done().lit, sp = g.attributes.aSpec; if (sp) sp.array.fill(0.9);
    return g;
  } finally { MB_LOD = keep; }
}
// the power-ups on the road use the smooth primitives too
for (const [k, fn] of [['v6:lode', () => lodestoneGeo()], ['v6:shield', () => shieldGeo(0.42)], ['v6:shieldS', () => shieldGeo(0.27)], ['v6:feather', () => featherGeo()]]) {
  V31S[k] = () => { const keep = MB_LOD; MB_LOD = false; try { return fn(); } finally { MB_LOD = keep; } };
}
