/* ===== V33 · blocks and pits from the Blender parts: a front cap (1.5 m), 3 m middles, and the same cap turned round at the back ===== */
function blJoin(parts, k) {   // parts: [geometry, dz, turned]
  let nv = 0, ni = 0; for (const [g] of parts) { nv += g.attributes.position.count; ni += g.index.count; }
  const names = k ? ['position', 'color'] : ['position', 'color', 'normal', 'aSpec'], out = {}, I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  for (const n of names) out[n] = new Float32Array(nv * (n === 'aSpec' ? 1 : 3));
  let v = 0, q = 0;
  for (const [g, dz, tn] of parts) {
    const P = g.attributes.position, c = P.count, ix = g.index.array, sg = tn ? -1 : 1;
    for (let i = 0; i < c; i++) { const o = (v + i) * 3, a = i * 3; out.position[o] = P.array[a] * sg; out.position[o + 1] = P.array[a + 1]; out.position[o + 2] = P.array[a + 2] * sg + dz; }
    out.color.set(g.attributes.color.array, v * 3);
    if (!k) { const N = g.attributes.normal.array; for (let i = 0; i < c; i++) { const o = (v + i) * 3, a = i * 3; out.normal[o] = N[a] * sg; out.normal[o + 1] = N[a + 1]; out.normal[o + 2] = N[a + 2] * sg; } out.aSpec.set(g.attributes.aSpec.array, v); }
    for (let i = 0; i < ix.length; i++) I[q + i] = ix[i] + v;
    v += c; q += ix.length;
  }
  const g = new THREE.BufferGeometry(); for (const n of names) g.setAttribute(n, new THREE.BufferAttribute(out[n], n === 'aSpec' ? 1 : 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.bl = 1; return g;
}
function blkParts(th, mover, rows, v) {
  const t = v === 'plat' ? 't' : v === 'ruin' ? 'r' : v === 'step' ? 's' : mover ? 'v' : 'p', k = 'bk' + (t === 't' ? Math.min(th, 1) : t === 'r' ? 0 : th) + t;
  const F = cached(k + 'f'), M = cached(k + 'm'), L = rows * ROW, S = { lit: [], glow: [] };
  for (const c of ['lit', 'glow']) { if (F[c]) { S[c].push([F[c], 0, false]); S[c].push([F[c], -L, true]); } if (M[c]) for (let i = 0; i < rows - 1; i++) S[c].push([M[c], -1.5 - i * 3, false]); }
  if (mover) S.glow = S.glow.filter((p) => !p[2]);   // lamps only on the nose
  return { lit: blJoin(S.lit), glow: S.glow.length ? blJoin(S.glow, 1) : null, win: null };
}
const PIT_W = 2.2, PIT_L = 2.6;
function blPit(kind) {
  const a = cached('pi:' + kind), b = cached('pr:' + kind), m = new THREE.PlaneGeometry(PIT_W, PIT_L); m.rotateX(-PI / 2); m.translate(0, 0.016, 0);
  return { inner: a.lit, innerGlow: a.glow, rim: b, mask: m };
}
