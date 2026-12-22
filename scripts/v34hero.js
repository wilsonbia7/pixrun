/* ===== V34 · heroes: the Blender pass. art/heroes.py measures every hero in Blender (ambient occlusion of the standing body, creases,
   worn edges, cloth grain) and stores ONE brightness per point, so any outfit's colours go through it unchanged. Here the hero's parts
   are welded (four times fewer vertices to draw) and each point takes its baked brightness; a part the bake does not know (a new
   piece of armour, the creator's own mix) gets its creases measured on the spot. ===== */
const HZB = '/*HZB*/';
let HZT = null;
function hzTable() {
  if (HZT) return HZT; HZT = new Map(); if (HZB.length < 9) return HZT;
  const bin = atob(HZB), z = new Uint8Array(bin.length); for (let i = 0; i < z.length; i++) z[i] = bin.charCodeAt(i);
  const n = z[0] | (z[1] << 8) | (z[2] << 16) | (z[3] << 24), r = blInflate(z.subarray(4), n), hl = r[0] | (r[1] << 8) | (r[2] << 16) | (r[3] << 24);
  let o = 4 + hl; for (const h of JSON.parse(new TextDecoder().decode(r.subarray(4, o)))) { const v = [r, o, h[1]], q = h[0].slice(h[0].indexOf(':') + 1); HZT.set(h[0], v); if (!HZT.has(q)) HZT.set(q, v); o += h[1]; }
  return HZT;
}
// unique points in order of first appearance (art/herox.js exports the same order), and their signature
function hzPoints(P, n) {
  let sz = 1024; while (sz < n * 2) sz *= 2;
  const T = new Int32Array(sz).fill(-1), id = new Int32Array(n), Q = new Int32Array(n * 3), first = new Int32Array(n); let m = 0, sg = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.round(P[i * 3] * 1e4), y = Math.round(P[i * 3 + 1] * 1e4), z = Math.round(P[i * 3 + 2] * 1e4);
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (sz - 1), k;
    while ((k = T[h]) >= 0 && (Q[k * 3] !== x || Q[k * 3 + 1] !== y || Q[k * 3 + 2] !== z)) h = (h + 1) & (sz - 1);
    if (k < 0) { k = T[h] = m; Q[m * 3] = x; Q[m * 3 + 1] = y; Q[m * 3 + 2] = z; first[m++] = i; sg = (Math.imul(sg, 31) + x + Math.imul(y, 7) + Math.imul(z, 13)) | 0; }
    id[i] = k;
  }
  return { id, m, first, sig: m + ':' + sg };
}
function hzCreases(P, N, id, m, n) {   // how far the neighbours stand above (a crease) or below (a ridge) each point
  const nx = new Float32Array(m * 3), px = new Float32Array(m * 3), c = new Float32Array(m), w = new Float32Array(m), f = new Float32Array(m);
  for (let i = 0; i < n; i++) { const k = id[i] * 3, a = i * 3; for (let q = 0; q < 3; q++) { nx[k + q] += N[a + q]; px[k + q] = P[a + q]; } }
  for (let k = 0; k < m; k++) { const l = Math.hypot(nx[k * 3], nx[k * 3 + 1], nx[k * 3 + 2]) || 1; nx[k * 3] /= l; nx[k * 3 + 1] /= l; nx[k * 3 + 2] /= l; }
  for (let t = 0; t < n; t += 3) for (let e = 0; e < 3; e++) { const a = id[t + e], b = id[t + (e + 1) % 3]; if (a === b) continue; const x = px[b * 3] - px[a * 3], y = px[b * 3 + 1] - px[a * 3 + 1], z = px[b * 3 + 2] - px[a * 3 + 2], l = Math.hypot(x, y, z) || 1; c[a] += (nx[a * 3] * x + nx[a * 3 + 1] * y + nx[a * 3 + 2] * z) / l; c[b] -= (nx[b * 3] * x + nx[b * 3 + 1] * y + nx[b * 3 + 2] * z) / l; w[a]++; w[b]++; }
  for (let k = 0; k < m; k++) { const v = clamp(-(c[k] / (w[k] || 1)) / 0.3, -1, 1); f[k] = 0.92 + (v < 0 ? 0.3 : 0.14) * v; }
  return f;
}
/* the soft parts every hero shares are sculpted in Blender (art/herolib.py → 'hz:*'): folds at the knee and the elbow, muscle, boots in one
   piece, soles cut to the foot. While a hero is built they take the place of the plain limb of the same joint, in that limb's own colour.
   ASSET SLOT (hero limbs): hz:thigh_c/_s (cloth / skin), shin_c/_b/_s, foot_b/_s, sole_b/_s, uarm_c/_s, farm_c/_s, chest_c/_s, hem */
const HZL = { on: false, sh: '', n: {}, ft: 0, hem: false, G: {} };
function hzLimb(k, flip) {
  const key = k + (flip ? '-' : ''); if (HZL.G[key]) return HZL.G[key];
  const g = V31S['hz:' + k]().lit.toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, n = P.length / 3, B = new Float32Array(n);
  for (let i = 0; i < n; i++) B[i] = C[i * 3 + 1] * 1.4;
  if (flip) for (let i = 0; i < n; i++) { P[i * 3] = -P[i * 3]; N[i * 3] = -N[i * 3]; if (i % 3 === 2) { for (const [A, w] of [[P, 3], [N, 3], [B, 1]]) for (let e = 0; e < w; e++) { const a = (i - 1) * w + e, b = i * w + e, t = A[a]; A[a] = A[b]; A[b] = t; } } }
  return (HZL.G[key] = { P, N, B, n });
}
function hzPut(m, k, c, x, y, z, sx, sy, sz, one) {
  const q = HZL.n[k] = (HZL.n[k] | 0) + 1, H = hzLimb(k, !one && q % 2 === 0), n = H.n, P = new Float32Array(n * 3), N = H.N.slice(), C = new Float32Array(n * 3), S = new Float32Array(n).fill(hdSpec(c)), o = [x, y, z], s = [sx, sy, sz];
  if (RECOL) c = RECOL(c); const r = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { P[i * 3 + e] = H.P[i * 3 + e] * s[e] + o[e]; C[i * 3 + e] = Math.min(1, r[e] * H.B[i]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aSpec', new THREE.BufferAttribute(S, 1)); m.L.push(g); return m;
}
const hzSkin = (c) => { const s = hdSpec(c); return s > 0.12 && s < 0.4; };
{
  const B = MB.prototype, o = { geo: B.geo, sph: B.sph, box: B.box, cyl: B.cyl }, U = () => HZL.on && !MB_LOD, near = (a, b, e) => Math.abs(a - b) < (e || 0.004);
  B.geo = function (geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm) {
    if (U() && typeof c === 'number') {
      const k = geo === G.legU ? (hzSkin(c) ? 'thigh_s' : 'thigh_c') : geo === G.legL ? (!HZL.sh || HZL.sh === 'boot' || HZL.sh === 'slipper' ? 'shin_b' : hzSkin(c) ? 'shin_s' : 'shin_c') : geo === G.armU ? (hzSkin(c) ? 'uarm_s' : 'uarm_c') : geo === G.armL ? (hzSkin(c) ? 'farm_s' : 'farm_c') : '';
      if (k) { this.hz = k[0]; const w = HZL.sh === 'wrap' && geo === G.legL ? 0.9 : 1; return hzPut(this, k, c, x, y, z, sx * w, sy, sz * w); }
      if (geo === G.sphHi && near(y, -0.3) && near(z, -0.04) && sz > 0.1) { HZL.ft = sy < 0.05 ? 1 : 2; return hzPut(this, HZL.ft === 1 ? 'foot_s' : 'foot_b', c, 0, 0, 0, 1, 1, 1); }
      if (HZL.hem && geo === G.cyl12 && near(y, 0.02) && near(sx, 0.155) && near(sy, 0.12)) return hzPut(this, 'hem', c, 0, 0, 0, 1, 1, 1, true);
    }
    return o.geo.call(this, geo, c, x, y, z, sx, sy, sz, rx, ry, rz, v, sm);
  };
  B.sph = function (c, x, y, z, sx, sy, sz, hi, v) { if (U() && HZL.ft === 2 && z < -0.15 && y > -0.29 && y < -0.25) return this; return o.sph.call(this, c, x, y, z, sx, sy, sz, hi, v); };   // the toe is part of the boot now
  B.cyl = function (n, c, x, y, z, r, h, rx, ry, rz, v, flat) {   // bands lie on the sculpted limb, not half inside it
    if (U() && this.hz && x === 0 && z === 0) { if (HZL.sh === 'wrap') r *= 1.05; else if (this.hz !== 't' && this.hz !== 's' && r > 0.043 && r < 0.056) r += 0.0035; }
    return o.cyl.call(this, n, c, x, y, z, r, h, rx, ry, rz, v, flat);
  };
  B.box = function (c, x, y, z, sx, sy, sz, rx, ry, rz, v) {
    if (U() && HZL.ft && near(y, -0.345) && typeof c === 'number') { if (near(sy, 0.02) && near(sz, 0.21)) return hzPut(this, HZL.ft === 1 ? 'sole_s' : 'sole_b', c, 0, 0, 0, 1, 1, 1); if (near(sy, 0.03) && near(sz, 0.05)) return this; }
    return o.box.call(this, c, x, y, z, sx, sy, sz, rx, ry, rz, v);
  };
}
function hzStart(hem) { const k = { on: HZL.on, hem: HZL.hem }; HZL.on = !MB_LOD && !!V31S['hz:thigh_c']; HZL.hem = !!hem; HZL.n = {}; HZL.ft = 0; HZL.sh = ''; return k; }
function hzGeo(g, who) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, S = g.attributes.aSpec ? g.attributes.aSpec.array : null, n = P.length / 3;
  const { id, m, sig } = hzPoints(P, n), T0 = hzTable(), B = T0.get(who + ':' + sig) || T0.get(sig), cr = B ? null : hzCreases(P, N, id, m, n);
  let sz = 1024; while (sz < n * 2) sz *= 2;
  const T = new Int32Array(sz).fill(-1), K = new Int32Array(n * 3), I = n > 65535 ? new Uint32Array(n) : new Uint16Array(n), src = new Int32Array(n); let u = 0;
  for (let i = 0; i < n; i++) {
    const a = i * 3, k0 = id[i], k1 = (Math.round(N[a] * 24) + 32) | ((Math.round(N[a + 1] * 24) + 32) << 7) | ((Math.round(N[a + 2] * 24) + 32) << 14), k2 = (C[a] * 127 | 0) | ((C[a + 1] * 127 | 0) << 7) | ((C[a + 2] * 127 | 0) << 14) | ((S ? S[i] * 15 | 0 : 0) << 21);
    let h = (Math.imul(k0, 73856093) ^ Math.imul(k1, 19349663) ^ Math.imul(k2, 83492791)) & (sz - 1), k;
    while ((k = T[h]) >= 0 && (K[k * 3] !== k0 || K[k * 3 + 1] !== k1 || K[k * 3 + 2] !== k2)) h = (h + 1) & (sz - 1);
    if (k < 0) { k = T[h] = u; K[u * 3] = k0; K[u * 3 + 1] = k1; K[u * 3 + 2] = k2; src[u++] = i; }
    I[i] = k;
  }
  const p = new Float32Array(u * 3), q = new Float32Array(u * 3), c = new Float32Array(u * 3), s = new Float32Array(u);
  let F = cr; if (B) { F = new Float32Array(m); let a = 0; for (let k = 0; k < m; k++) { const z = B[0][B[1] + k]; a += z & 1 ? -((z + 1) >> 1) : z >> 1; F[k] = a / 48; } }
  for (let k = 0; k < u; k++) {
    const i = src[k] * 3, f = F[id[src[k]]], d = Math.max(0, 1 - f) * 0.12;
    for (let e = 0; e < 3; e++) { p[k * 3 + e] = P[i + e]; q[k * 3 + e] = N[i + e]; c[k * 3 + e] = Math.min(1, C[i + e] * f * (e === 0 ? 1 - d : e === 2 ? 1 + d : 1)); }
    s[k] = S ? S[src[k]] : 0;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(q, 3)); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.setAttribute('aSpec', new THREE.BufferAttribute(s, 1));
  o.setIndex(new THREE.BufferAttribute(I, 1)); o.computeBoundingSphere(); o.userData.hb = B ? 2 : 1; return o;
}
function heroBake(root, who) {
  root.traverse((o) => { if (!o.isMesh || !o.material || !o.material.isMeshToonMaterial || !o.material.vertexColors) return; const g = o.geometry, A = g.attributes; if (g.index || !A.position || !A.normal || !A.color || A.position.count < 60 || g.userData.keep) return; o.geometry = hzGeo(g, who); });
}
