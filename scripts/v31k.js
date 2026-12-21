/* ===== V31 · sculpt kit: smooth organic forms for every code-built model (loft, tube, blob, plate, fur) with per-vertex
   gloss (aSpec). V31S holds new part geometry by cache key: cached(key) builds from it instead of the old primitive model. ===== */
const V31S = {};
// colours that always read as polished metal / gem / wet surfaces (gloss 0..1), used when a part does not say otherwise
const SPEC_HEX = new Map();
function specOf(c) { const v = SPEC_HEX.get(c); return v === undefined ? 0 : v; }
function mixC(a, b, t) {
  const r = lerp((a >> 16) & 255, (b >> 16) & 255, t), g = lerp((a >> 8) & 255, (b >> 8) & 255, t), bl = lerp(a & 255, b & 255, t);
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}
// 3D value noise for displacement and paint (stable, no textures)
function vn3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const h = (i, j, k) => hash((i * 374761393 + j * 668265263 + k * 1440662683) | 0);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const a = lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), b = lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u);
  const c = lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), d = lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u);
  return lerp(lerp(a, b, v), lerp(c, d, v), w);
}
// finish an indexed geometry: smooth (or flat) normals, painted colour per vertex, gloss
function skFinish(pos, idx, cols, spec, flat) {
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.setAttribute('aSpec', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3).fill(spec || 0), 1));
  g.setIndex(idx);
  if (!flat) g.computeVertexNormals();
  g = g.toNonIndexed();
  if (flat) g.computeVertexNormals();
  return g;
}
// colour of a vertex: base (hex or fn(t, ang, x, y, z) → hex) × shading grain
function skCol(out, c, t, a, x, y, z, k, grain) {
  if (typeof c === 'function') c = c(t, a, x, y, z);
  if (RECOL) c = RECOL(c);
  const n = 1 + (grain === undefined ? 0.16 : grain) * (vn3(x * 7.3 + 11, y * 7.3, z * 7.3) - 0.5);
  const q = k * n;
  out.push(Math.min(1, ((c >> 16) & 255) / 255 * q), Math.min(1, ((c >> 8) & 255) / 255 * q), Math.min(1, (c & 255) / 255 * q));
}
const cr1 = (p0, p1, p2, p3, t) => 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
// resample a list of equal-length number tuples with Catmull-Rom (n sub-steps between each pair)
function skSpline(P, n) {
  if (P.length < 2) return P;
  const out = [], at = (i) => P[clamp(i, 0, P.length - 1)];
  for (let i = 0; i < P.length - 1; i++) for (let s = 0; s < n; s++) {
    const t = s / n;
    out.push(P[i].map((_, k) => cr1(at(i - 1)[k], at(i)[k], at(i + 1)[k], at(i + 2)[k], t)));
  }
  out.push(P[P.length - 1].slice());
  return out;
}
/* loft: a closed body through cross sections. rings = [[y, rx, rz, cx, cz], …] bottom to top. opt: seg, sub, spec, grain,
   bump(t, ang) radius factor (muscle, folds), flat, glow (goes to the glow list), open (no caps), rot [rx,ry,rz] + pos */
MB.prototype.loft = function (c, rings, opt) {
  const o = opt || {}, seg = o.seg || 20, R = skSpline(rings.map((r) => [r[0], Math.max(0.001, r[1]), Math.max(0.001, r[2] === undefined ? r[1] : r[2]), r[3] || 0, r[4] || 0]), o.sub || 4);
  const pos = [], cols = [], idx = [], y0 = R[0][0], y1 = R[R.length - 1][0], H = Math.max(0.001, Math.abs(y1 - y0));
  for (let i = 0; i < R.length; i++) {
    const [y, rx, rz, cx, cz] = R[i], t = Math.abs(y - y0) / H;
    for (let s = 0; s <= seg; s++) {
      const a = (s % seg) / seg * PI * 2, b = o.bump ? o.bump(t, a) : 1;
      const x = cx + Math.sin(a) * rx * b, z = cz + Math.cos(a) * rz * b;
      pos.push(x, y, z);
      // painted depth: creases darken, ridges and the top catch light
      const k = clamp(0.8 + 0.22 * t + (o.bump ? (b - 1) * 1.6 : 0), 0.55, 1.18);
      skCol(cols, c, t, a, x, y, z, k, o.grain);
    }
  }
  const W1 = seg + 1;
  for (let i = 0; i < R.length - 1; i++) for (let s = 0; s < seg; s++) {
    const a = i * W1 + s, b = a + 1, d = a + W1, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  if (!o.open) for (const end of [0, 1]) {
    const i = end ? R.length - 1 : 0, [y, , , cx, cz] = R[i], ci = pos.length / 3;
    pos.push(cx, y, cz); skCol(cols, c, end, 0, cx, y, cz, end ? 1.05 : 0.7, o.grain);
    for (let s = 0; s < seg; s++) { const a = i * W1 + s, b = a + 1; end ? idx.push(a, b, ci) : idx.push(b, a, ci); }
  }
  return this._sk(skFinish(pos, idx, cols, o.spec !== undefined ? o.spec : specOf(typeof c === 'function' ? 0 : c), o.flat), o);
};
/* tube along a curve: pts [[x,y,z],…], rad number or array along the length; horns, tails, limbs, ropes, veins */
MB.prototype.tube = function (c, pts, rad, opt) {
  const o = opt || {}, seg = o.seg || 10, radii = Array.isArray(rad) ? rad : [rad, rad];
  const P = skSpline(pts.map((p) => p.slice()), o.sub || 6), n = P.length;
  const pos = [], cols = [], idx = [];
  const T = [], N = [], B = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    T.push(new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
  }
  let nv = o.n ? new THREE.Vector3(o.n[0], o.n[1], o.n[2]) : Math.abs(T[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  nv.sub(T[0].clone().multiplyScalar(nv.dot(T[0]))).normalize();
  for (let i = 0; i < n; i++) {   // parallel transport keeps the tube from twisting
    nv = nv.clone().sub(T[i].clone().multiplyScalar(nv.dot(T[i]))).normalize();
    N.push(nv); B.push(new THREE.Vector3().crossVectors(T[i], nv));
  }
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), rf = t * (radii.length - 1), ri = Math.min(radii.length - 2, Math.floor(rf));
    let r = lerp(radii[ri], radii[ri + 1], rf - ri);
    if (o.ridge) r *= 1 + o.ridge.a * Math.abs(Math.sin(t * o.ridge.n * PI));
    for (let s = 0; s <= seg; s++) {
      const a = (s % seg) / seg * PI * 2, cs = Math.cos(a), sn = Math.sin(a) * (o.flatK || 1);
      const x = P[i][0] + (N[i].x * cs + B[i].x * sn) * r, y = P[i][1] + (N[i].y * cs + B[i].y * sn) * r, z = P[i][2] + (N[i].z * cs + B[i].z * sn) * r;
      pos.push(x, y, z);
      skCol(cols, c, t, a, x, y, z, 0.9 + 0.12 * Math.max(0, N[i].y * cs + B[i].y * sn) + (o.ridge ? 0.1 * Math.abs(Math.sin(t * o.ridge.n * PI)) - 0.05 : 0), o.grain);
    }
  }
  const W1 = seg + 1;
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) {
    const a = i * W1 + s, b = a + 1, d = a + W1, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  for (const end of [0, 1]) {
    const i = end ? n - 1 : 0, ci = pos.length / 3;
    pos.push(P[i][0], P[i][1], P[i][2]); skCol(cols, c, end, 0, P[i][0], P[i][1], P[i][2], 0.85, o.grain);
    for (let s = 0; s < seg; s++) { const a = i * W1 + s, b = a + 1; end ? idx.push(a, b, ci) : idx.push(b, a, ci); }
  }
  return this._sk(skFinish(pos, idx, cols, o.spec !== undefined ? o.spec : specOf(typeof c === 'function' ? 0 : c), o.flat), o);
};
/* blob: a displaced ellipsoid (muscle mass, fur, rock, ice). opt: det 1..5, amp, freq, seed, flat (facets), spec, grain */
MB.prototype.blob = function (c, x, y, z, rx, ry, rz, opt) {
  const o = opt || {}, det = o.det === undefined ? 3 : o.det, amp = o.amp === undefined ? 0.1 : o.amp, fq = o.freq || 2.2, sd = o.seed || 0;
  const src = new THREE.IcosahedronGeometry(1, det), sp = src.attributes.position;
  const key = new Map(), pos = [], cols = [], idx = [];
  for (let i = 0; i < sp.count; i++) {
    const vx = sp.getX(i), vy = sp.getY(i), vz = sp.getZ(i), k = Math.round(vx * 1000) + ',' + Math.round(vy * 1000) + ',' + Math.round(vz * 1000);
    let j = key.get(k);
    if (j === undefined) {
      const n = (vn3(vx * fq + sd, vy * fq + sd * 1.7, vz * fq + sd * 2.3) - 0.5) * 2 + (vn3(vx * fq * 2.6 + sd, vy * fq * 2.6, vz * fq * 2.6) - 0.5);
      const d = 1 + amp * n, px = vx * rx * d, py = vy * ry * d, pz = vz * rz * d;
      j = pos.length / 3; key.set(k, j);
      pos.push(px, py, pz);
      skCol(cols, c, (vy + 1) / 2, Math.atan2(vx, vz), px + x, py + y, pz + z, clamp(0.84 + 0.16 * vy + amp * n * 1.4, 0.55, 1.2), o.grain);
    }
    idx.push(j);
  }
  src.dispose();
  const g = skFinish(pos, idx, cols, o.spec !== undefined ? o.spec : specOf(typeof c === 'function' ? 0 : c), o.flat);
  if (o.rot) { _e.set(o.rot[0], o.rot[1], o.rot[2]); g.applyQuaternion(_q.setFromEuler(_e)); }
  g.translate(x, y, z);
  return this._sk(g, { glow: o.glow });
};
/* plate: a curved armour plate, a patch of an ellipsoid with thickness and a darker rim (phi around, theta down from the top) */
MB.prototype.plate = function (c, x, y, z, rx, ry, rz, phi0, phiL, th0, thL, opt) {
  const o = opt || {}, th = o.t || 0.06, nu = o.nu || 14, nv = o.nv || 8, pos = [], cols = [], idx = [];
  const rimC = o.rim === undefined ? shade(typeof c === 'function' ? 0x808080 : c, 0.55) : o.rim;
  const W1 = nu + 1;
  for (let layer = 0; layer < 2; layer++) {
    const k = layer ? 1 - th / Math.max(rx, ry, rz) : 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const ph = phi0 + phiL * i / nu, t = th0 + thL * j / nv;
      const px = x + Math.sin(t) * Math.sin(ph) * rx * k, py = y + Math.cos(t) * ry * k, pz = z + Math.sin(t) * Math.cos(ph) * rz * k;
      pos.push(px, py, pz);
      const edge = !layer && (i === 0 || j === 0 || i === nu || j === nv);
      skCol(cols, edge ? rimC : c, j / nv, ph, px, py, pz, layer ? 0.55 : 0.86 + 0.24 * (1 - j / nv), o.grain);
    }
  }
  const at = (l, i, j) => l * W1 * (nv + 1) + j * W1 + i;
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    idx.push(at(0, i, j), at(0, i, j + 1), at(0, i + 1, j), at(0, i + 1, j), at(0, i, j + 1), at(0, i + 1, j + 1));
    idx.push(at(1, i, j), at(1, i + 1, j), at(1, i, j + 1), at(1, i + 1, j), at(1, i + 1, j + 1), at(1, i, j + 1));
  }
  for (let i = 0; i < nu; i++) for (const j of [0, nv]) { const a = at(0, i, j), b = at(0, i + 1, j), d = at(1, i, j), e = at(1, i + 1, j); j ? idx.push(a, d, b, b, d, e) : idx.push(a, b, d, b, e, d); }
  for (let j = 0; j < nv; j++) for (const i of [0, nu]) { const a = at(0, i, j), b = at(0, i, j + 1), d = at(1, i, j), e = at(1, i, j + 1); i ? idx.push(a, b, d, b, e, d) : idx.push(a, d, b, b, d, e); }
  return this._sk(skFinish(pos, idx, cols, o.spec !== undefined ? o.spec : specOf(typeof c === 'function' ? 0 : c), false), o);
};
/* fur: tapered tufts scattered over part of an ellipsoid, combed toward `comb` (default down). opt: n, len, w, seed, filter(nx,ny,nz) */
MB.prototype.fur = function (c, x, y, z, rx, ry, rz, opt) {
  const o = opt || {}, n = o.n || 120, len = o.len || 0.35, w = o.w || 0.07, sd = o.seed || 1, comb = o.comb || [0, -1, 0];
  const cs = Array.isArray(c) ? c : [c];
  for (let i = 0; i < n; i++) {
    const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + sd, q = Math.sqrt(1 - u * u);
    const nx = q * Math.sin(a), ny = u, nz = q * Math.cos(a);
    if (o.filter && !o.filter(nx, ny, nz)) continue;
    const p = [x + nx * rx * 0.95, y + ny * ry * 0.95, z + nz * rz * 0.95], L = len * (0.7 + 0.6 * hash(i * 7 + sd));
    const ot = o.out === undefined ? 0.55 : o.out;
    const d = [nx * ot + comb[0] * 0.75, ny * ot + comb[1] * 0.75, nz * ot + comb[2] * 0.75];
    this.tube(cs[i % cs.length], [p, [p[0] + d[0] * L * 0.55 + nx * L * 0.22 * ot, p[1] + d[1] * L * 0.55 + ny * L * 0.22 * ot, p[2] + d[2] * L * 0.55 + nz * L * 0.22 * ot], [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L]],
      [w, w * 0.6, 0.004], { seg: 4, sub: 2, grain: 0.3, spec: o.spec || 0 });
  }
  return this;
};
// curved horn / claw / tooth: a tube that tapers to a point, with growth rings
MB.prototype.horn = function (c, pts, r, opt) { return this.tube(c, pts, [r, r * 0.72, r * 0.4, 0.006], Object.assign({ seg: 9, spec: 0.35 }, opt || {})); };
MB.prototype._sk = function (g, o) {
  if (o && (o.rot || o.pos)) {
    if (o.rot) { _e.set(o.rot[0], o.rot[1], o.rot[2]); g.applyQuaternion(_q.setFromEuler(_e)); }
    if (o.pos) g.translate(o.pos[0], o.pos[1], o.pos[2]);
  }
  (o && o.glow ? this.Gl : this.L).push(g);
  return this;
};
