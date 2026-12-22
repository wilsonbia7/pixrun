/* ===== V33 · Blender models. art/*.py builds every model in Blender (bpy): bevels, sculpted remeshes, worn edges, ambient occlusion and the
   light of glowing parts baked into vertex colours. The build packs them into deflated blobs (BLB, base64); here they are inflated once
   and each geometry is decoded the first time its cache key is asked for: V31S[key] wins over the old code-built model.
   ASSET SLOT (every obstacle, block, ramp, trap part, item and decor piece): MODELS['key'] in art/*.py, then python art/build.py <file> ===== */
const BLB = [/*BLB*/];
function blInflate(b, n) {   // raw deflate (RFC 1951)
  const out = new Uint8Array(n); let p = 0, o = 0, bb = 0, bc = 0;
  const bits = (k) => { while (bc < k) { bb |= b[p++] << bc; bc += 8; } const v = bb & ((1 << k) - 1); bb >>>= k; bc -= k; return v; };
  const tree = (L) => {
    const c = new Uint16Array(16), nx = new Uint16Array(16), T = new Uint16Array(32768); let mx = 0;
    for (const l of L) { c[l]++; if (l > mx) mx = l; } c[0] = 0;
    for (let i = 1, k = 0; i < 16; i++) { k = (k + c[i - 1]) << 1; nx[i] = k; }
    for (let s = 0; s < L.length; s++) { const l = L[s]; if (!l) continue; let k = nx[l]++, r = 0; for (let i = 0; i < l; i++) { r = (r << 1) | (k & 1); k >>= 1; } for (let i = r; i < 1 << mx; i += 1 << l) T[i] = (s << 4) | l; }
    return { T, mx };
  };
  const sym = (t) => { while (bc < t.mx && p < b.length) { bb |= b[p++] << bc; bc += 8; } const e = t.T[bb & ((1 << t.mx) - 1)]; bb >>>= e & 15; bc -= e & 15; return e >> 4; };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  let fin = 0;
  while (!fin) {
    fin = bits(1); const ty = bits(2);
    if (ty === 0) { bb = 0; bc = 0; const l = b[p] | (b[p + 1] << 8); p += 4; out.set(b.subarray(p, p + l), o); p += l; o += l; continue; }
    let lt, dt;
    if (ty === 1) { const L = new Uint8Array(288).fill(8); L.fill(9, 144, 256); L.fill(7, 256, 280); lt = tree(L); dt = tree(new Uint8Array(30).fill(5)); }
    else {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, C = new Uint8Array(19), O = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
      for (let i = 0; i < hc; i++) C[O[i]] = bits(3);
      const ct = tree(C), L = new Uint8Array(hl + hd);
      for (let i = 0; i < hl + hd;) { const s = sym(ct); if (s < 16) L[i++] = s; else { const v = s === 16 ? L[i - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L[i++] = v; } }
      lt = tree(L.subarray(0, hl)); dt = tree(L.subarray(hl));
    }
    for (;;) {
      const s = sym(lt); if (s < 256) { out[o++] = s; continue; } if (s === 256) break;
      let l = LB[s - 257] + bits(LX[s - 257]); const d = sym(dt), D = DB[d] + bits(DX[d]);
      for (let q = o - D; l--;) out[o++] = out[q++];
    }
  }
  return out;
}
const BLM = {};   // key → { lit, glow } records into the inflated streams
function blLoad(b64) {
  const bin = atob(b64), z = new Uint8Array(bin.length); for (let i = 0; i < z.length; i++) z[i] = bin.charCodeAt(i);
  const n = z[0] | (z[1] << 8) | (z[2] << 16) | (z[3] << 24), r = blInflate(z.subarray(4), n), dv = new DataView(r.buffer), sz = []; let p = 0;
  for (let i = 0; i < 7; i++, p += 4) sz.push(dv.getUint32(p, true));
  const head = JSON.parse(new TextDecoder().decode(r.subarray(p, p + sz[0]))); p += sz[0];
  const st = {}; ['p0', 'p1', 'c', 's', 'i0', 'i1'].forEach((k, i) => { st[k] = r.subarray(p, p + sz[i + 1]); p += sz[i + 1]; });
  let v3 = 0, s = 0, q = 0;
  for (const h of head) { const M = BLM[h[0]] || (BLM[h[0]] = {}); M[h[1] ? 'glow' : 'lit'] = { st, nv: h[2], ni: h[3], b: h.slice(4), v3, s, q }; v3 += h[2] * 3; if (!h[1]) s += h[2]; q += h[3]; }
}
function blGeo(R, lit) {
  const { st, nv, ni, b } = R, P = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), Yc = new Float32Array(nv * 3);
  for (let k = 0; k < 3; k++) { let a = 0, c = 0; const o = R.v3 + k * nv, m = b[3 + k] / 2047; for (let i = 0; i < nv; i++) { let z = st.p0[o + i] | (st.p1[o + i] << 8); a += z & 1 ? -((z + 1) >> 1) : z >> 1; P[i * 3 + k] = b[k] + a * m; z = st.c[o + i]; c += z & 1 ? -((z + 1) >> 1) : z >> 1; Yc[i * 3 + k] = c; } }
  for (let i = 0; i < nv; i++) { const Y = Yc[i * 3] / 110, co = Yc[i * 3 + 1] / 48, cg = Yc[i * 3 + 2] / 48, g = Y + cg / 2, r = 2 * Y - g + co / 2; C[i * 3] = clamp(r, 0, 1); C[i * 3 + 1] = clamp(g, 0, 1); C[i * 3 + 2] = clamp(r - co, 0, 1); }
  for (let i = 0, hw = 0; i < ni; i++) { const v = hw - (st.i0[R.q + i] | (st.i1[R.q + i] << 8)); I[i] = v; if (v === hw) hw++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
  if (lit) { const S = new Float32Array(nv); for (let i = 0; i < nv; i++) S[i] = st.s[R.s + i] / 255; g.setAttribute('aSpec', new THREE.BufferAttribute(S, 1)); g.computeVertexNormals(); }
  g.userData.bl = 1; return g;
}
function blModel(key) { const M = BLM[key]; return { lit: M.lit ? blGeo(M.lit, true) : null, glow: M.glow ? blGeo(M.glow, false) : null, win: null }; }
for (const b of BLB) blLoad(b);
// jointed creatures (art/rig.py): one blob per creature, inflated when its first part is asked for
const BLR = [/*BLR*/];
for (const r of BLR) for (const k of r.k) V31S[k] = () => { if (r.b) { blLoad(r.b); r.b = ''; } return blModel(k); };
for (const k in BLM) V31S[k] = () => blModel(k);
const BLA = { 'prop:mush4': 'prop:mush1', 'prop:mush5': 'prop:mush2', 'prop:mush6': 'prop:mush3', 'prop:bigm3': 'prop:bigm1', 'prop:bigm4': 'prop:bigm2', 'prop:bigm5': 'prop:bigm1', 'prop:bigm6': 'prop:bigm2', 'prop:palm2': 'prop:palm1', 'prop:palm3': 'prop:palm1', 'prop:palm4': 'prop:palm1', 'prop:neb_palm2': 'prop:neb_palm1' };
for (const k in BLA) if (BLM[BLA[k]]) V31S[k] = () => cached(BLA[k]);
