/* ===== V34 · packed vertices: a finished model keeps its normals in 16-bit and its colour and gloss together in four bytes.
   A corner costs 24 bytes instead of 40, in the page's memory and in the graphics chip's. Colours are display values (ColorManagement
   is off), so eight bits lose nothing a screen can show. Reading .array of a packed attribute hands out a fresh plain copy, which is
   for building other models; writing into it changes nothing. Geometry that moves on the CPU must never be packed. ===== */
const GQ = { n: 0, v0: 0, v1: 0, rd: 0 }, GQM = new WeakMap();
function gqAttr(ib, k, off, get) {
  const a = new THREE.InterleavedBufferAttribute(ib, k, off, true);
  Object.defineProperty(a, 'array', { get() { GQ.rd++; return get(); } });
  a.clone = () => new THREE.BufferAttribute(get(), k);
  return a;
}
/* corners that are the same in place, normal and paint become one: an old model that listed three corners for every face gets an index.
   The order of the faces stays, so a draw range still counts the same faces. */
function gqWeld(g) {
  const A = g.attributes, P = A.position.array, N = A.normal && A.normal.array, C = A.color.array, S = A.aSpec && A.aSpec.array, n = A.position.count;
  const B = new Int32Array(P.buffer, P.byteOffset, n * 3), I = new Uint32Array(n), R = new Uint32Array(n); let h = 1024; while (h < n * 1.6) h *= 2; const T = new Int32Array(h).fill(-1), K0 = new Int32Array(n), K1 = new Int32Array(n); let m = 0;
  for (let i = 0, a = 0; i < n; i++, a += 3) {
    const k0 = N ? ((Math.round(N[a] * 1023) & 2047) | ((Math.round(N[a + 1] * 1023) & 2047) << 11) | ((Math.round(N[a + 2] * 1023) & 1023) << 22)) ^ (N[a + 2] < 0 ? 0x155 : 0) : 0, k1 = (C[a] * 255 + 0.5) | ((C[a + 1] * 255 + 0.5) << 8) | ((C[a + 2] * 255 + 0.5) << 16) | ((S ? S[i] * 255 + 0.5 : 0) << 24);
    let q = Math.imul(B[a], 0x9E3779B1) ^ Math.imul(B[a + 1], 0x85EBCA6B) ^ Math.imul(B[a + 2], 0xC2B2AE35) ^ Math.imul(k0, 0x27D4EB2F) ^ k1; q ^= q >>> 15; q = Math.imul(q, 0x2C1B3C6D); q = (q ^ (q >>> 13)) & (h - 1);
    for (;;) { const j = T[q]; if (j < 0) { T[q] = m; R[m] = i; K0[m] = k0; K1[m] = k1; I[i] = m++; break; } const b = R[j] * 3; if (K0[j] === k0 && K1[j] === k1 && B[b] === B[a] && B[b + 1] === B[a + 1] && B[b + 2] === B[a + 2]) { I[i] = j; break; } q = (q + 1) & (h - 1); }
  }
  if (m > n * 0.92) return null;
  const pick = (v, k) => { const o = new Float32Array(m * k); for (let i = 0; i < m; i++) for (let c = 0; c < k; c++) o[i * k + c] = v[R[i] * k + c]; return new THREE.BufferAttribute(o, k); };
  return { position: pick(P, 3), normal: N ? pick(N, 3) : null, color: pick(C, 3), aSpec: S ? pick(S, 1) : null, index: new THREE.BufferAttribute(m > 65535 ? I : new Uint16Array(I), 1) };
}
function gqPack(g) {
  if (!g || !g.isBufferGeometry || g.userData.gq) return g;
  const A = g.attributes, N = A.normal, C = A.color, S = A.aSpec, P = A.position; if (!P || !C || g.morphAttributes.position) return g;
  for (const k in A) if (A[k].usage !== THREE.StaticDrawUsage || A[k].isInterleavedBufferAttribute || A[k].isInstancedBufferAttribute) return g;
  const n = P.count, c = C.array; if (C.itemSize !== 3 || !(c instanceof Float32Array) || c.length !== n * 3 || (S && S.array.length !== n)) return g;
  for (let i = 0; i < c.length; i++) if (!(c[i] >= 0 && c[i] <= 1.002)) return g;
  if (S) for (let i = 0; i < n; i++) if (!(S.array[i] >= 0 && S.array[i] <= 1)) return g;
  const key = P.array, old = GQM.get(key), only = Object.keys(A).every((k) => k === 'position' || k === 'normal' || k === 'color' || k === 'aSpec');
  if (old && old.src.color === c && only) { for (const k in old.at) g.setAttribute(k, old.at[k]); if (old.ix) g.setIndex(old.ix); g.userData.gq = 1; GQ.n++; return g; }
  if (!g.index && n >= 300 && only) { const w = gqWeld(g); GQ.v0 += n; if (w) { for (const k of ['position', 'normal', 'color', 'aSpec']) if (w[k]) g.setAttribute(k, w[k]); g.setIndex(w.index); } GQ.v1 += g.attributes.position.count; }
  gqLay(g); if (only) GQM.set(key, { src: { color: c }, at: Object.assign({}, g.attributes), ix: g.index });
  g.userData.gq = 1; GQ.n++; return g;
}
function gqLay(g) {
  const A = g.attributes, N = A.normal, S = A.aSpec, n = A.position.count, c = A.color.array;
  const q = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { q[i * 4] = Math.min(255, c[i * 3] * 255 + 0.5); q[i * 4 + 1] = Math.min(255, c[i * 3 + 1] * 255 + 0.5); q[i * 4 + 2] = Math.min(255, c[i * 3 + 2] * 255 + 0.5); if (S) q[i * 4 + 3] = S.array[i] * 255 + 0.5; }
  const ib = new THREE.InterleavedBuffer(q, 4);
  g.setAttribute('color', gqAttr(ib, 3, 0, () => { const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { o[i * 3] = q[i * 4] / 255; o[i * 3 + 1] = q[i * 4 + 1] / 255; o[i * 3 + 2] = q[i * 4 + 2] / 255; } return o; }));
  if (S) g.setAttribute('aSpec', gqAttr(ib, 1, 3, () => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = q[i * 4 + 3] / 255; return o; }));
  if (N && N.itemSize === 3 && N.array instanceof Float32Array) {
    const v = N.array, w = new Int16Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) w[i * 4 + k] = Math.round(clamp(v[i * 3 + k] || 0, -1, 1) * 32767);
    g.setAttribute('normal', gqAttr(new THREE.InterleavedBuffer(w, 4), 3, 0, () => { const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) o[i * 3 + k] = w[i * 4 + k] / 32767; return o; }));
  }
}
function gqPackM(m) { if (m) { if (m.isBufferGeometry) gqPack(m); else if (!m.isObject3D) for (const k in m) if (m[k] && m[k].isBufferGeometry) gqPack(m[k]); } return m; }
function gqOpen(g) { if (g.userData.gq) { for (const k in g.attributes) if (g.attributes[k].isInterleavedBufferAttribute) g.setAttribute(k, g.attributes[k].clone()); g.userData.gq = 0; } return g; }
for (const f of ['toNonIndexed', 'computeVertexNormals', 'applyMatrix4', 'normalizeNormals']) { const o = THREE.BufferGeometry.prototype[f]; THREE.BufferGeometry.prototype[f] = function () { gqOpen(this); return o.apply(this, arguments); }; }
