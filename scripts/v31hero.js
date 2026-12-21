/* ===== V31 · HD hero build. Everything built while MB_LOD is false (the hero, the roster, companions and portraits) goes
   through smooth primitives (rounded boxes, high-segment spheres/cylinders), muscled limbs, sculpted faces, hands and hair,
   and per-vertex gloss so steel and gold read as metal. Joint names and hierarchy are unchanged. ===== */
const HD = {};
// gloss by colour: metals shine, leather and hair a little, cloth not at all
const HD_METAL = [0xd4a548, 0xb8924a, 0xc8a050, 0xe8c060, 0xd8b04a, 0xa8843c, 0xead07a, 0xc89a3a, 0xc89848, 0x9aa2ac, 0xd4dae2, 0x8a929c, 0xe0b040];
function hdSpec(c) {
  if (c === HERO.steel || c === HERO.steel2 || c === HERO.steelL || c === HERO.steelD || c === HERO.mask || c === HERO.maskD) return 0.85;
  if (c === HERO.trim || c === HERO.metal || HD_METAL.indexOf(c) >= 0) return 0.9;
  if (c === HERO.mail || c === HERO.mailD) return 0.55;
  if (c === HERO.belt || c === HERO.boot || c === HERO.glove || c === HERO.lace) return 0.22;
  if (c === HERO.hair || c === HERO.hair2) return 0.25;
  return specOf(c);
}
// a box with rounded edges and smooth normals
const HD_RB = new Map();
function hdBox(sx, sy, sz) {
  const k = (sx * 1000 | 0) + ',' + (sy * 1000 | 0) + ',' + (sz * 1000 | 0);
  let g = HD_RB.get(k); if (g) return g;
  const mn = Math.min(sx, sy, sz), big = mn >= 0.03, r = Math.min(mn * 0.38, big ? 0.024 : 0.0055), n = big ? 5 : 3;
  g = new THREE.BoxGeometry(2, 2, 2, n, n, n);
  const P = g.attributes.position, N = g.attributes.normal, H = [sx / 2, sy / 2, sz / 2];
  const lev = (u, h) => {
    const i = Math.round((u + 1) / 2 * n), s = i * 2 < n ? -1 : 1, j = Math.min(i, n - i), in_ = h - r;
    return s * (j === 0 ? h : big && j === 1 ? h - r * 0.62 : in_);
  };
  for (let i = 0; i < P.count; i++) {
    const p = [lev(P.getX(i), H[0]), lev(P.getY(i), H[1]), lev(P.getZ(i), H[2])];
    const q = p.map((v, a) => clamp(v, -(H[a] - r), H[a] - r));
    const d = [p[0] - q[0], p[1] - q[1], p[2] - q[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
    P.setXYZ(i, q[0] + d[0] / l * r, q[1] + d[1] / l * r, q[2] + d[2] / l * r);
    N.setXYZ(i, d[0] / l, d[1] / l, d[2] / l);
  }
  HD_RB.set(k, g); return g;
}
// add a part keeping its own normals (normals recomputed only when `flat`)
function hdPart(mb, arr, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, smooth) {
  const sp = hdSpec(c); if (RECOL) c = RECOL(c);
  let g = geo.clone();
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _v3.set(x || 0, y || 0, z || 0); _s3.set(sx || 1, sy === undefined ? (sx || 1) : sy, sz === undefined ? (sx || 1) : sz);
  _m4.compose(_v3, _q, _s3); g.applyMatrix4(_m4);
  if (g.index) g = g.toNonIndexed();
  if (g.attributes.uv) g.deleteAttribute('uv');
  if (!smooth) g.computeVertexNormals();
  setColors(g, c, 0);
  g.setAttribute('aSpec', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(sp), 1));
  arr.push(g); return mb;
}
function hdGeos() {
  if (HD.sph) return HD;
  HD.sph = new THREE.SphereGeometry(1, 24, 18); HD.sphS = new THREE.SphereGeometry(1, 14, 10);
  const cyl = (a) => new THREE.CylinderGeometry(a, 1, 1, 24, 1);
  HD.cyl = cyl(1); HD.tcyl8 = cyl(0.62); HD.tcyl12 = cyl(0.7);
  HD.cone = new THREE.ConeGeometry(1, 1, 24);
  HD.hemi = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  HD.torus = new THREE.TorusGeometry(1, 0.32, 12, 32); HD.ring = new THREE.TorusGeometry(1, 0.12, 8, 36);
  return HD;
}
// the low-poly shared geometry → its smooth twin
function hdSwap(geo) {
  const H = hdGeos();
  if (geo === G.sph || geo === G.sphHi) return H.sph;
  if (geo === G.cyl8 || geo === G.cyl12 || geo === G.cyl16) return H.cyl;
  if (geo === G.tcyl8) return H.tcyl8;
  if (geo === G.tcyl12) return H.tcyl12;
  if (geo === G.cone8 || geo === G.cone12 || geo === G.cone16) return H.cone;
  if (geo === G.hemi) return H.hemi;
  if (geo === G.torus) return H.torus;
  if (geo === G.ring) return H.ring;
  return geo;
}
{
  const B = MB.prototype, o = { box: B.box, cyl: B.cyl, tcyl: B.tcyl, cone: B.cone, sph: B.sph, sphR: B.sphR, geo: B.geo, beam: B.beam };
  B.box = function (c, x, y, z, sx, sy, sz, rx, ry, rz, v) {
    if (MB_LOD || sz > 5.5) return o.box.call(this, c, x, y, z, sx, sy, sz, rx, ry, rz, v);
    return hdPart(this, this.L, hdBox(sx, sy, sz), c, x, y, z, 1, 1, 1, rx, ry, rz, true);
  };
  B.cyl = function (n, c, x, y, z, r, h, rx, ry, rz, v, flat) {
    if (MB_LOD || n <= 6) return o.cyl.call(this, n, c, x, y, z, r, h, rx, ry, rz, v, flat);
    return hdPart(this, this.L, hdGeos().cyl, c, x, y, z, r, h, r, rx, ry, rz, true);
  };
  B.tcyl = function (n, c, x, y, z, r, h, rx, ry, rz) {
    if (MB_LOD) return o.tcyl.call(this, n, c, x, y, z, r, h, rx, ry, rz);
    return hdPart(this, this.L, hdSwap(G['tcyl' + n]), c, x, y, z, r, h, r, rx, ry, rz, true);
  };
  B.cone = function (n, c, x, y, z, r, h, rx, ry, rz, v) {
    if (MB_LOD || n <= 6) return o.cone.call(this, n, c, x, y, z, r, h, rx, ry, rz, v);
    return hdPart(this, this.L, hdGeos().cone, c, x, y, z, r, h, r, rx, ry, rz, true);
  };
  B.sph = function (c, x, y, z, sx, sy, sz, hi, v) {
    if (MB_LOD) return o.sph.call(this, c, x, y, z, sx, sy, sz, hi, v);
    const H = hdGeos(), big = Math.max(Math.abs(sx), Math.abs(sy === undefined ? sx : sy)) > 0.035;
    return hdPart(this, this.L, big ? H.sph : H.sphS, c, x, y, z, sx, sy, sz, 0, 0, 0, true);
  };
  B.sphR = function (c, x, y, z, sx, sy, sz, rx, ry, rz) {
    if (MB_LOD) return o.sphR.call(this, c, x, y, z, sx, sy, sz, rx, ry, rz);
    const H = hdGeos(), big = Math.max(sx, sy, sz) > 0.035;
    return hdPart(this, this.L, big ? H.sph : H.sphS, c, x, y, z, sx, sy, sz, rx, ry, rz, true);
  };
  B.geo = function (geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm) {
    if (MB_LOD) return o.geo.call(this, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm);
    const s = hdSwap(geo);
    return hdPart(this, this.L, s, c, x, y, z, sx, sy, sz, rx, ry, rz, !!sm || s !== geo);
  };
  B.beam = function (c, a, b, t, glow) {
    if (MB_LOD || glow) return o.beam.call(this, c, a, b, t, glow);
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = t * 0.25 / (Math.hypot(d[0], d[1], d[2]) || 1);
    const p = [a[0] - d[0] * k, a[1] - d[1] * k, a[2] - d[2] * k], q = [b[0] + d[0] * k, b[1] + d[1] * k, b[2] + d[2] * k];
    return this.tube(c, [p, q], t * 0.56, { seg: 9, sub: 1, spec: hdSpec(c), grain: 0.08 });
  };
}
// a muscled limb segment hanging from its joint: rounded shoulder end, a swell of muscle, a waist at the far joint
function hdLimb(r, len, r2, swell) {
  const pts = [], N = 14;
  pts.push(new THREE.Vector2(0.001, -len - r2 * 0.92));
  pts.push(new THREE.Vector2(r2 * 0.66, -len - r2 * 0.66));
  for (let i = N; i >= 0; i--) {
    const t = i / N, m = Math.sin(PI * clamp(t / 0.72, 0, 1));
    pts.push(new THREE.Vector2(lerp(r, r2, t) * (1 + (swell || 0.14) * m), -t * len));
  }
  pts.push(new THREE.Vector2(r * 0.74, r * 0.62));
  pts.push(new THREE.Vector2(0.001, r * 0.9));
  const g = new THREE.LatheGeometry(pts, 20);   // lathe seam at +z (the back)
  return g;
}

/* ---- hands: a palm, four curled fingers with knuckles, a thumb laid over them ---- */
function hdFist(m, c, s) {
  const cD = tint(c, 0.78), sp = hdSpec(c);
  m.loft(c, [[-0.232, 0.02, 0.016, 0, -0.014], [-0.222, 0.031, 0.027, 0, -0.008], [-0.195, 0.031, 0.029], [-0.168, 0.024, 0.024], [-0.155, 0.02, 0.02]], { seg: 14, sub: 3, spec: sp });
  for (let k = 0; k < 4; k++) {
    const x = (k - 1.5) * 0.0145, l = k === 3 ? 0.86 : k === 0 ? 0.94 : 1;
    m.tube(k & 1 ? c : tint(c, 0.94), [[x, -0.21, -0.022], [x, -0.233 * l, -0.038], [x, -0.247 * l, -0.02], [x, -0.233, -0.002]], [0.0085, 0.0082, 0.0075, 0.006], { seg: 8, sub: 4, spec: sp, grain: 0.06 });
    m.sph(cD, x, -0.222, -0.034, 0.0082, 0.0075, 0.006);
  }
  m.tube(c, [[-s * 0.024, -0.182, -0.006], [-s * 0.035, -0.206, -0.028], [-s * 0.016, -0.228, -0.044]], [0.013, 0.0105, 0.0075], { seg: 9, sub: 4, spec: sp });
}

/* ---- faces ---- */
const hdG = (t, c, w) => Math.exp(-((t - c) * (t - c)) / w);
const hdAng = (a, c) => { let d = Math.abs(a - c) % (PI * 2); if (d > PI) d = PI * 2 - d; return d; };
// the skull, jaw and cheeks in one piece; the face looks toward −z (angle π)
function hdSkull(m, sk, o) {
  o = o || {};
  const jw = o.jaw || 1;
  m.loft((t, a, x, y, z) => {
    if (o.paintFn) return o.paintFn(t, a, x, y, z);
    let c = sk;
    if (z < -0.06 && y < 0.1 && y > 0.045) c = mixC(c, o.blush || mixC(sk, 0xb05048, 0.45), 0.35 * hdG(Math.abs(x), 0.072, 0.0007) * hdG(y, 0.092, 0.0005));
    if (z < -0.08) c = mixC(c, shade(sk, 0.74), 0.75 * hdG(Math.abs(x), 0.045, 0.0005) * hdG(y, 0.147, 0.00018));   // the eye sockets' shade
    if (o.stubble && y < 0.075 && z < -0.02) c = mixC(c, o.stubble, 0.3);
    return c;
  }, [[-0.008, 0.026, 0.022, 0, -0.078], [0.006, 0.058 * jw, 0.052, 0, -0.055], [0.028, 0.086 * jw, 0.092, 0, -0.033], [0.056, 0.108 * jw, 0.116, 0, -0.015], [0.092, 0.122, 0.129, 0, -0.005],
    [0.128, 0.126, 0.136], [0.166, 0.128, 0.139, 0, 0.001], [0.2, 0.124, 0.134, 0, 0.004], [0.235, 0.107, 0.117, 0, 0.007], [0.264, 0.072, 0.081, 0, 0.009], [0.279, 0.014, 0.016, 0, 0.01]],
    { seg: 40, sub: 4, grain: 0.05, spec: o.spec !== undefined ? o.spec : 0.1,
      bump: (t, a) => { const y = t * 0.287 - 0.008, s1 = hdAng(a, PI - 0.36), s2 = hdAng(a, PI + 0.36), f = hdAng(a, PI);
        return 1 - 0.085 * (hdG(s1, 0, 0.035) + hdG(s2, 0, 0.035)) * hdG(y, 0.146, 0.00022) + 0.03 * (hdG(s1, 0.12, 0.05) + hdG(s2, 0.12, 0.05)) * hdG(y, 0.098, 0.0006) + 0.035 * hdG(f, 0, 0.5) * hdG(y, 0.174, 0.00016); } });
}
function hdEar(m, sk, skD, s) {
  m.tube(sk, [[0.122 * s, 0.092, -0.004], [0.136 * s, 0.115, -0.014], [0.142 * s, 0.15, 0.002], [0.135 * s, 0.155, 0.022], [0.126 * s, 0.118, 0.022], [0.124 * s, 0.098, 0.006]], [0.007, 0.0095, 0.01, 0.0095, 0.007, 0.007], { seg: 8, sub: 4 });
  m.sphR(skD, 0.126 * s, 0.122, 0.004, 0.008, 0.02, 0.014, 0, 0, 0);
}
function hdEyes(m, o) {
  const skD = o.skinD, hc = o.hc;
  for (const s of [-1, 1]) {
    const x = 0.046 * s;
    m.sphR(o.white || 0xf4efe6, x, 0.145, -0.113, 0.022, 0.0115, 0.012, 0, 0.2 * s, 0.06 * s);
    m.sphR(o.eye || 0x3a2414, x - 0.001 * s, 0.145, -0.1235, 0.0098, 0.0098, 0.0036);
    m.sphR(0x07050a, x - 0.001 * s, 0.145, -0.1262, 0.0048, 0.0048, 0.002);
    m.gsph(0xffffff, x + 0.0032, 0.1485, -0.1278, 0.0019);                                                                     // the catch light
    m.tube(o.lid || shade(skD, 0.82), [[x - 0.025 * s, 0.144, -0.114], [x - 0.008 * s, 0.156, -0.127], [x + 0.01 * s, 0.1565, -0.126], [x + 0.027 * s, 0.149, -0.107]], [0.0036, 0.005, 0.0046, 0.0028], { seg: 8, sub: 5 });   // upper lid
    m.tube(mixC(skD, o.skin, 0.55), [[x - 0.022 * s, 0.141, -0.115], [x, 0.1345, -0.1245], [x + 0.022 * s, 0.14, -0.111]], [0.0026, 0.0036, 0.0026], { seg: 7, sub: 5 });   // lower lid
    if (o.kohl) m.tube(o.kohl, [[x + 0.022 * s, 0.149, -0.113], [x + 0.046 * s, 0.156, -0.097]], [0.0034, 0.0012], { seg: 6 });
    const ba = (o.browA != null ? o.browA : 0.18), bw = o.browW || 0.008;
    m.tube(o.brow || hc, [[x - 0.029 * s, 0.17 - ba * 0.024, -0.133], [x, 0.1755 + ba * 0.008, -0.136], [x + 0.034 * s, 0.169 + ba * 0.022, -0.116]], [bw * 0.95, bw * 0.8, bw * 0.3], { seg: 8, sub: 6, grain: 0.3, spec: 0.15 });
  }
}
function hdNose(m, sk, skD) {
  m.tube(sk, [[0, 0.158, -0.126], [0, 0.13, -0.14], [0, 0.103, -0.156], [0, 0.095, -0.151]], [0.008, 0.0105, 0.0138, 0.011], { seg: 12, sub: 6, grain: 0.04, spec: 0.1 });
  for (const s of [-1, 1]) m.sphR(sk, 0.0125 * s, 0.096, -0.143, 0.01, 0.0092, 0.012, 0, 0, 0).sphR(shade(skD, 0.55), 0.0082 * s, 0.0888, -0.147, 0.0046, 0.0028, 0.0052, 0, 0, 0);
}
function hdLips(m, lip) {
  m.tube(shade(lip, 0.86), [[-0.028, 0.063, -0.12], [-0.011, 0.0685, -0.134], [0, 0.0655, -0.134], [0.011, 0.0685, -0.134], [0.028, 0.063, -0.12]], [0.002, 0.0054, 0.0046, 0.0054, 0.002], { seg: 8, sub: 5, spec: 0.3 });
  m.tube(lip, [[-0.025, 0.0605, -0.121], [-0.01, 0.0545, -0.131], [0.01, 0.0545, -0.131], [0.025, 0.0605, -0.121]], [0.002, 0.0068, 0.0068, 0.002], { seg: 8, sub: 5, spec: 0.35 });
  m.tube(shade(lip, 0.42), [[-0.03, 0.0622, -0.119], [0, 0.0608, -0.133], [0.03, 0.0622, -0.119]], [0.0012, 0.0024, 0.0012], { seg: 5, sub: 6 });
}
// a shell of hair over the skull with strands lying on it
function hdHairCap(m, hc, o) {
  o = o || {};
  const hd = shade(hc, 0.78), sp = 0.28;
  m.loft(hc, [[0.196, 0.13, 0.108, 0, 0.038], [0.226, 0.118, 0.124, 0, 0.012], [0.258, 0.086, 0.097, 0, 0.01], [0.282, 0.042, 0.048, 0, 0.012], [0.291, 0.004, 0.004, 0, 0.012]], { seg: 32, sub: 4, spec: sp, grain: 0.35, bump: (t, a) => 1 + 0.022 * Math.sin(a * 17 + t * 6) });
  m.plate(hc, 0, 0.158, 0.008, 0.136, 0.135, 0.142, -2.05, 4.1, 0.82, 1.28, { t: 0.014, nu: 24, nv: 10, rim: hd, spec: sp, grain: 0.35 });
  for (let i = 0; i < (o.n || 90); i++) {
    const u = (i + 0.5) / (o.n || 90), a = i * 2.39996, th = 0.12 + Math.sqrt(u) * 1.5;
    const front = Math.cos(a) < -0.45; if (front && th > 0.82) continue;
    const q = (t, k) => [Math.sin(t) * Math.sin(a) * 0.137 * k, 0.158 + Math.cos(t) * 0.136 * k, 0.008 + Math.sin(t) * Math.cos(a) * 0.144 * k];
    m.tube(i % 3 ? hc : hd, [q(Math.max(0.03, th - 0.36), 1.0), q(th, 1.045), q(th + (front ? 0.06 : 0.34), 1.0)], [0.006, 0.0085, 0.0015], { seg: 5, sub: 3, spec: sp, grain: 0.3 });
  }
}
function hdLock(m, c, pts, r, seg) { m.tube(c, pts, [r, r * 0.92, r * 0.62, r * 0.12], { seg: seg || 9, sub: 5, spec: 0.28, grain: 0.35, ridge: { a: 0.08, n: 7 } }); }
// strands of a beard over the jaw; drop: how far the tips reach below the chin
function hdBeard(m, bc, drop, n, wide) {
  const bd = shade(bc, 0.75);
  m.loft(bc, [[-0.015 - drop * 0.55, 0.014, 0.012, 0, -0.098], [0.0 - drop * 0.25, 0.058 * wide, 0.04, 0, -0.082], [0.026, 0.09 * wide, 0.082, 0, -0.047], [0.05, 0.102, 0.083, 0, -0.031]], { seg: 26, sub: 4, spec: 0.12, grain: 0.45, bump: (t, a) => 1 + 0.07 * Math.sin(a * 13 + t * 9) });
  for (let i = 0; i < n; i++) {
    const u = hash(i * 13 + 5), v = hash(i * 29 + 11), a = PI + (u - 0.5) * 3.0, y = 0.012 + v * 0.052;
    const r = 0.112 - (0.05 - Math.min(0.05, y)) * 0.6, p = [Math.sin(a) * r * wide, y, -0.024 + Math.cos(a) * r];
    if (p[2] < -0.11 && y > 0.04 && Math.abs(p[0]) < 0.042) continue;   // keep the lips clear
    const L = 0.026 + drop * (0.55 + 0.5 * hash(i * 3)) * Math.max(0, Math.cos((u - 0.5) * 2.4));
    hdLock(m, i % 4 ? bc : bd, [p, [p[0] * 0.95, y - L * 0.4, p[2] - 0.016], [p[0] * 0.75, y - L * 0.75, p[2] - 0.013], [p[0] * 0.6, y - L - 0.012, p[2]]], 0.0068, 5);
  }
}
function hdMoustache(m, mc, k) {
  for (const s of [-1, 1]) {
    if (k === 'thin') hdLock(m, mc, [[0.004 * s, 0.079, -0.142], [0.036 * s, 0.074, -0.132], [0.058 * s, 0.035, -0.112], [0.062 * s, -0.035, -0.096]], 0.0056, 8);
    else if (k === 'curl') hdLock(m, mc, [[0.003 * s, 0.079, -0.142], [0.038 * s, 0.069, -0.13], [0.068 * s, 0.07, -0.108], [0.074 * s, 0.093, -0.102]], 0.0105);
    else if (k === 'full') for (let j = 0; j < 3; j++) hdLock(m, j & 1 ? shade(mc, 0.82) : mc, [[0.003 * s, 0.081 - j * 0.004, -0.142], [(0.03 + j * 0.004) * s, 0.071 - j * 0.006, -0.135 + j * 0.003], [(0.056 + j * 0.004) * s, 0.053 - j * 0.008, -0.115], [(0.064 + j * 0.006) * s, 0.032 - j * 0.01, -0.1]], 0.0105);
    else hdLock(m, mc, [[0.003 * s, 0.079, -0.142], [0.036 * s, 0.071, -0.131], [0.062 * s, 0.048, -0.11], [0.067 * s, 0.014, -0.096]], 0.0098);
  }
}
function hdFace(m, o) {
  const sk = o.skin, skD = o.skinD, lip = o.lip || mixC(skD, 0xa04c44, 0.45), hc = o.hairC != null ? o.hairC : o.beard || o.moust || 0x1a1410, bc = o.beard || o.beardC || hc;
  m.loft(sk, [[-0.052, 0.066, 0.07], [-0.02, 0.055, 0.06], [0.02, 0.056, 0.058, 0, 0.004], [0.05, 0.062, 0.06, 0, 0.008]], { seg: 22, open: true, grain: 0.04, spec: 0.08 });   // neck
  hdSkull(m, sk, { blush: o.blush, stubble: o.stubble });
  if (!o.noEars) for (const s of [-1, 1]) hdEar(m, sk, skD, s);
  hdEyes(m, { skin: sk, skinD: skD, hc, eye: o.eye, white: o.white, lid: o.lid, kohl: o.kohl, brow: o.brow, browA: o.browA, browW: o.browW });
  if (!o.noNose) hdNose(m, sk, skD);
  hdLips(m, lip);
  if (o.ear) for (const s of [-1, 1]) m.geo(G.torus, o.ear, 0.136 * s, 0.077, -0.004, 0.014, 0.014, 0.014, 0, PI / 2, 0, 0, true);
  if (o.paint) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) m.tube(o.paint, [[0.036 * s, 0.116 - k * 0.019, -0.134], [0.066 * s, 0.111 - k * 0.019, -0.12], [0.092 * s, 0.116 - k * 0.019, -0.096]], [0.0024, 0.0034, 0.001], { seg: 6 });
  const mk = o.mouK || (o.moust ? 'droop' : null);
  if (mk) hdMoustache(m, o.moust || bc, mk);
  const bk = o.beardK || (o.beard ? 'full' : null);
  if (bk === 'full' || bk === 'braids' || bk === 'big') {
    hdBeard(m, bc, bk === 'big' ? 0.11 : 0.055, bk === 'big' ? 150 : 110, bk === 'big' ? 1.1 : 1);
    for (const s of [-1, 1]) hdLock(m, bc, [[0.122 * s, 0.14, -0.012], [0.12 * s, 0.095, -0.028], [0.108 * s, 0.055, -0.042], [0.085 * s, 0.022, -0.06]], 0.017);   // sideburns
    if (bk === 'braids') for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) m.sphR(k & 1 ? shade(bc, 0.82) : bc, 0.031 * s + (k & 1 ? 0.004 : -0.004), -0.028 - k * 0.024, -0.108 + k * 0.003, 0.018, 0.019, 0.016, 0, 0, (k & 1 ? 0.5 : -0.5));
      m.cyl(12, o.bead || 0xb8924a, 0.031 * s, -0.172, -0.092, 0.015, 0.02);
    }
  }
  if (bk === 'wispy' || bk === 'goatee') for (let i = 0; i < 14; i++) { const x = (hash(i * 5) - 0.5) * 0.044; hdLock(m, i % 3 ? bc : shade(bc, 0.75), [[x, 0.03 - hash(i) * 0.012, -0.11], [x * 0.8, 0.0, -0.118], [x * 0.55, -0.028, -0.112], [x * 0.3, bk === 'wispy' ? -0.085 : -0.046, -0.106]], 0.0065, 5); }
  if (bk === 'short') { hdBeard(m, bc, 0.008, 70, 1); for (const s of [-1, 1]) hdLock(m, bc, [[0.122 * s, 0.13, -0.012], [0.117 * s, 0.085, -0.032], [0.098 * s, 0.045, -0.05], [0.07 * s, 0.02, -0.08]], 0.015); }
  if (bk === 'false') for (let k = 0; k < 6; k++) m.geo(G.torus, k & 1 ? o.bead || 0xd4a548 : bc, 0, -0.004 - k * 0.023, -0.098 - k * 0.004, 0.018 - k * 0.0013, 0.018 - k * 0.0013, 0.026, PI / 2, 0, 0, 0, true);
  const hk = o.hairK;
  if (hk === 'short' || hk === 'long' || hk === 'topknot' || hk === 'slick') {
    hdHairCap(m, hc, { n: hk === 'slick' ? 130 : 90 });
    if (hk !== 'slick') for (let k = -3; k <= 3; k++) hdLock(m, hc, [[k * 0.02, 0.272, -0.04], [k * 0.028, 0.245, -0.112], [k * 0.034 + 0.008, 0.216, -0.134], [k * 0.038 + 0.02, 0.19 - (Math.abs(k) & 1) * 0.008, -0.128]], 0.014);
  }
  if (hk === 'long') {
    for (let k = -6; k <= 6; k++) { const a = k * 0.26, x = Math.sin(a), z = Math.cos(a); hdLock(m, k & 1 ? shade(hc, 0.82) : hc, [[x * 0.124, 0.18, 0.008 + z * 0.128], [x * 0.146, 0.08, 0.02 + z * 0.13], [x * 0.138, -0.0, 0.03 + z * 0.118], [x * 0.15, -0.075 - (k & 1) * 0.02, 0.036 + z * 0.11]], 0.03, 8); }
    for (const s of [-1, 1]) hdLock(m, hc, [[0.108 * s, 0.215, -0.07], [0.134 * s, 0.13, -0.052], [0.132 * s, 0.045, -0.044], [0.118 * s, -0.04, -0.062]], 0.02);
  }
  if (hk === 'topknot') {
    for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; hdLock(m, hc, [[Math.cos(a) * 0.02, 0.29, 0.03 + Math.sin(a) * 0.02], [Math.cos(a) * 0.05, 0.325, 0.03 + Math.sin(a) * 0.05], [Math.cos(a + 0.8) * 0.034, 0.352, 0.03 + Math.sin(a + 0.8) * 0.034], [0, 0.357, 0.03]], 0.018, 7); }
    m.cyl(16, o.pin || 0xd4a548, 0, 0.294, 0.028, 0.038, 0.018).beam(o.pin || 0xd4a548, [-0.09, 0.32, 0.03], [0.09, 0.335, 0.03], 0.008);
  }
  if (hk === 'mongol') for (const s of [-1, 1]) {
    for (let j = 0; j < 2; j++) m.tube(j ? shade(hc, 0.75) : hc, [[0.122 * s, 0.14, 0.03 + j * 0.012], [0.144 * s, 0.07, 0.02 + j * 0.03], [0.14 * s, 0.028, 0.055], [0.128 * s, 0.07, 0.075 - j * 0.02], [0.11 * s, 0.12, 0.085]], 0.0115, { seg: 8, sub: 6, ridge: { a: 0.3, n: 14 }, spec: 0.25 });
    for (let k = 0; k < 4; k++) hdLock(m, hc, [[(0.03 + k * 0.026) * s, 0.2, -0.112 + k * 0.02], [(0.05 + k * 0.026) * s, 0.18, -0.13 + k * 0.026], [(0.06 + k * 0.022) * s, 0.168, -0.132 + k * 0.03]], 0.007, 5);
  }
}
/* the Kipchak's silver war mask: a whole face hammered in steel, gilded brows, a sculpted drooping moustache */
function hdMask(m) {
  const M = HERO.mask, MD = HERO.maskD, GD = HERO.trim;
  hdSkull(m, M, { spec: 0.95 });
  m.tube(M, [[0, 0.165, -0.128], [0, 0.132, -0.142], [0, 0.1, -0.16], [0, 0.092, -0.152]], [0.01, 0.012, 0.015, 0.011], { seg: 12, sub: 6, spec: 0.95 });
  for (const s of [-1, 1]) {
    m.sphR(M, 0.0125 * s, 0.093, -0.145, 0.0105, 0.009, 0.012, 0, 0, 0);
    m.sphR(HERO.voidC, 0.047 * s, 0.145, -0.119, 0.03, 0.0095, 0.008, 0, 0.3 * s, 0.2 * s);
    m.tube(MD, [[0.017 * s, 0.146, -0.128], [0.045 * s, 0.1575, -0.133], [0.08 * s, 0.158, -0.108]], [0.004, 0.0052, 0.003], { seg: 8, sub: 6, spec: 0.9 });
    m.tube(M, [[0.018 * s, 0.138, -0.128], [0.046 * s, 0.131, -0.129], [0.076 * s, 0.147, -0.11]], [0.003, 0.0042, 0.0026], { seg: 8, sub: 6, spec: 0.9 });
    m.tube(GD, [[0.009 * s, 0.167, -0.136], [0.046 * s, 0.182, -0.138], [0.094 * s, 0.184, -0.104]], [0.006, 0.0085, 0.0025], { seg: 9, sub: 7, spec: 0.95, ridge: { a: 0.16, n: 12 } });
    m.tube(HERO.moust, [[0.003 * s, 0.078, -0.144], [0.034 * s, 0.072, -0.137], [0.064 * s, 0.05, -0.114], [0.07 * s, 0.01, -0.096]], [0.0095, 0.0105, 0.0062, 0.0015], { seg: 9, sub: 7, spec: 0.7, ridge: { a: 0.14, n: 10 } });
    m.sph(GD, 0.104 * s, 0.1, -0.088, 0.007, 0.007, 0.006).sph(GD, 0.09 * s, 0.05, -0.09, 0.006, 0.006, 0.005).sph(GD, 0.058 * s, 0.018, -0.108, 0.0055, 0.0055, 0.005);   // rivets along the jaw
  }
  m.tube(HERO.voidC, [[-0.026, 0.058, -0.128], [0, 0.0595, -0.139], [0.026, 0.058, -0.128]], [0.002, 0.0038, 0.002], { seg: 6, sub: 6 });
  m.sph(GD, 0, 0.19, -0.14, 0.012, 0.016, 0.008);
}
/* a horsehair plume link: a bunch of tapering strands */
function hdPlume(m, i, w) {
  const n = 13;
  for (let k = 0; k < n; k++) {
    const a = k / n * PI * 2 + i * 0.7, r = w * 0.34 * (0.5 + hash(k * 7 + i)), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.8, L = i === 3 ? 0.13 + 0.06 * hash(k * 3) : 0.136;
    m.tube(k % 3 ? HERO.hair : HERO.hair2, [[x * 0.6, 0.01, z * 0.6], [x * 1.2, -L * 0.5, z * 1.2], [x * (i === 3 ? 1.7 : 1.1), -L, z * (i === 3 ? 1.7 : 1.1)]], [w * 0.17, w * 0.19, i === 3 ? 0.002 : w * 0.13], { seg: 5, sub: 3, spec: 0.3, grain: 0.35 });
  }
}
// the cloth torso in one piece: the same profile the straps follow (trX, trZ), then sloping shoulders
function hdTorso(m, c) {
  const rings = [-0.012, 0.06, 0.13, 0.2, 0.27, 0.32].map((y) => [y, trX(y), trZ(y)]);
  rings.push([0.36, 0.176, 0.116], [0.392, 0.168, 0.102], [0.422, 0.137, 0.084], [0.446, 0.085, 0.062], [0.458, 0.03, 0.03]);
  m.loft(c, rings, { seg: 32, sub: 3, grain: 0.14, bump: (t, a) => 1 + 0.018 * Math.sin(a * 9 + t * 4) * (1 - t) });
  for (const x of [-0.152, 0.152]) m.sphR(c, x, 0.35, 0, 0.05, 0.05, 0.062, 0, 0, x > 0 ? -0.5 : 0.5);
}
