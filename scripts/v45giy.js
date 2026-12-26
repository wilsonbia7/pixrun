/* ===================== V45 · WHAT HE WEARS IS SEEN =====================
   The helmet, the armour, the gloves, the boots and the cape of the bag stand on the running and fighting hero; an outfit of the market
   (KIŞ, KÜL, TÖREN) is cut as clothes of its own and goes over them. All pieces are one skin on his bones: two draw calls and one cape.
   ASSET SLOT (worn gear): gy:<item id>, of:<outfit>:<bas|omuz|kol|bot> (art/v45/giy45.py), PEL45 (cloth, art/v45/pel45.py) ===== */
const W45 = { G: {}, H: {}, T: {}, ord: [] };
function wornSet(id) {   // which pieces stand on him now
  const o = OUTFITS[ofShown(id) || 0].k, of = BLM['of:' + o + ':bas'] ? o : '', it = (s) => { const q = eqItem(s); if (!q) return ''; const n = BLM['gy:' + q.id] ? q.id : s + q.r; return BLM['gy:' + n] ? 'gy:' + n : ''; }, p = (s, k) => (of ? 'of:' + of + ':' + k : it(s));
  const S = { bas: p('migfer', 'bas'), om: p('zirh', 'omuz'), kol: p('eldiven', 'kol'), bot: p('bot', 'bot'), yaka: of ? '' : it('pelerin'), bez: of || (it('pelerin') || '').slice(3), of }; S.key = [S.bas, S.om, S.kol, S.bot, S.yaka].join('|'); return S;
}
function wornSkin(sl, x, y, sx) {   // [bone, bone, weight of the first]
  const L = x < 0;
  if (sl === 'bas') return [2, 2, 255]; if (sl === 'kol') return L ? [4, 4, 255] : [6, 6, 255]; if (sl === 'bot') { const w = clamp((y - 0.045) / 0.06, 0, 1) * 255; return L ? [8, 9, w] : [11, 12, w]; }
  const w = clamp((Math.abs(x) - 0.15) / 0.07, 0, 1) * clamp((y - 1.0) / 0.08, 0, 1) * 0.55; return [1, L ? 3 : 5, 255 * (1 - w)];
}
function wornGeo(S) {   // every piece in one skin: [lit, glowing]
  if (W45.G[S.key]) return W45.G[S.key]; const out = [];
  for (const w of ['lit', 'glow']) {
    const J = []; for (const sl of ['bas', 'om', 'yaka', 'kol', 'bot']) { if (!S[sl]) continue; const g = cached(S[sl])[w]; if (g) { J.push([g, sl, 1]); if (sl === 'kol' || sl === 'bot') J.push([g, sl, -1]); } } if (!J.length) { out.push(null); continue; }
    const nm = Object.keys(J[0][0].attributes), g = new THREE.BufferGeometry(); let n = 0, f = 0; for (const [q] of J) { n += q.attributes.position.count; f += q.index ? q.index.count : q.attributes.position.count; }
    const SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4), I = new Uint32Array(f), A = {}; for (const k of nm) { const a = J[0][0].attributes[k]; A[k] = [new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized]; } let v = 0, t = 0;
    for (const [q, sl, m] of J) {
      const c = q.attributes.position.count, P = q.attributes.position; for (const k of nm) if (q.attributes[k]) A[k][0].set(q.attributes[k].array.subarray(0, c * A[k][1]), v * A[k][1]);
      for (let i = 0; i < c; i++) { const x = P.getX(i) * m, [a, b, wt] = wornSkin(sl, x, P.getY(i)), o = (v + i) * 4; SI[o] = a; SI[o + 1] = b; SW[o] = Math.round(wt); SW[o + 1] = 255 - SW[o]; if (m < 0) { A.position[0][(v + i) * 3] = q.attributes.position.array[i * 3] * -1; if (A.normal) A.normal[0][(v + i) * A.normal[1]] *= -1; } }
      const ix = q.index, l = ix ? ix.count : c; for (let i = 0; i < l; i += 3) { const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, d = ix ? ix.getX(i + 2) : i + 2; I[t++] = v + a; I[t++] = v + (m < 0 ? d : b); I[t++] = v + (m < 0 ? b : d); } v += c;
    }
    for (const k of nm) g.setAttribute(k, new THREE.BufferAttribute(A[k][0], A[k][1], A[k][2])); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); out.push(g);
  }
  W45.G[S.key] = out; W45.ord.push(S.key); if (W45.ord.length > 4) { const k = W45.ord.shift(); if (k !== S.key) { for (const g of W45.G[k] || []) if (g) g.dispose(); delete W45.G[k]; } } return out;
}
function underGeo(id, S) {   // his own clothes drawn in where a piece lies over them: the old hat goes, the coat and the sleeves lie flat
  const k = id + (S.bas ? 1 : 0) + (S.om ? (S.of ? 2 : 1) : 0) + (S.kol ? 1 : 0) + (S.bot ? 1 : 0) + (S.bez ? 1 : 0); if (/0{5}$/.test(k)) return h3Geo(id); if (W45.H[k]) return W45.H[k];
  const G_ = h3Geo(id), g = G_.clone(), P = g.attributes.position.array, B = g.attributes.skinIndex.array, Wt = g.attributes.skinWeight.array, n = P.length / 3, cut = new Uint8Array(n), press = (i, cx, cz, rx, rz) => { const x = P[i * 3] - cx, z = P[i * 3 + 2] - cz, d = Math.hypot(x / rx, z / rz); if (d > 1) { P[i * 3] = cx + x / d; P[i * 3 + 2] = cz + z / d; } };
  for (let i = 0; i < n; i++) {
    const b = Wt[i * 4] >= 128 ? B[i * 4] : B[i * 4 + 1], y = P[i * 3 + 1], s = P[i * 3] < 0 ? -1 : 1;
    if (b === 2 && S.bas && y > 1.345) cut[i] = 1; else if (b === 2 && S.bas && y > 1.22) press(i, 0, -0.062, 0.118, 0.142);
    if (b === 1 && S.om && y > (S.of ? 1.06 : 0.84)) { const t = clamp((y - 1.14) / 0.1, 0, 1); press(i, 0, -0.012, lerp(0.142, 0.095, t), lerp(0.098, 0.075, t)); } else if (b === 1 && S.bez && y > 0.8 && P[i * 3 + 2] > 0.12) P[i * 3 + 2] = 0.12;
    if ((b === 4 || b === 6) && S.kol && y > 0.70 && y < 0.845) press(i, s * 0.158, -0.005, 0.044, 0.044); if ((b === 3 || b === 5) && S.om) press(i, s * 0.158, 0, 0.056, 0.056);
    if ((b === 8 || b === 11) && S.bot && y < 0.34) press(i, s * 0.085, 0.018, 0.048, 0.048); if ((b === 9 || b === 12) && S.bot) { P[i * 3] = s * 0.085 + clamp(P[i * 3] - s * 0.085, -0.035, 0.035); P[i * 3 + 1] = Math.max(0.02, y); P[i * 3 + 2] = Math.max(-0.12, Math.min(0.05, P[i * 3 + 2])); }
  }
  const I = G_.index.array, J = []; for (let i = 0; i < I.length; i += 3) if (!(cut[I[i]] && cut[I[i + 1]] && cut[I[i + 2]])) J.push(I[i], I[i + 1], I[i + 2]); g.setIndex(J); const K = Object.keys(W45.H); if (K.length > 5) { const q = K.find((z) => !RIG || !RIG.skin || RIG.skin.geometry !== W45.H[z]); if (q) { W45.H[q].dispose(); delete W45.H[q]; } } return (W45.H[k] = g);
}
function wornOn(R, id) {
  const S = (R.wn = wornSet(id)); if (!S.key.replace(/\|/g, '') && !S.bez) return; const A = S.key.replace(/\|/g, '') ? wornGeo(S) : [null, null]; R.skin.geometry = underGeo(id, S);
  A.forEach((g, i) => { if (!g) return; const me = new THREE.SkinnedMesh(g, i ? MAT.glow : MAT.vcRig); me.frustumCulled = false; me.castShadow = !i; me.userData.base = me.material; R.body.add(me); me.updateMatrixWorld(true); me.bind(R.skin.skeleton, new THREE.Matrix4()); if (!i) R.meshes.push(me); R['wn' + i] = me; });
}
function pelMat(k) {   // the cloth of a cape
  if (W45.T[k]) return W45.T[k]; const T = new THREE.Texture(new Image()); T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.flipY = false; T.image.onload = () => { T.needsUpdate = true; }; T.image.src = 'data:image/webp;base64,' + PEL45[k];
  const o = { vertexColors: true, map: T, alphaTest: 0.5, side: THREE.DoubleSide }, m = new THREE.MeshToonMaterial(Object.assign({ gradientMap: toonRamp }, o)); m.onBeforeCompile = bendPatch; kutPatch(m); return (W45.T[k] = [null, m, toon(Object.assign({}, o, { transparent: true, opacity: 0.45, depthWrite: false }))]);
}
function h3Body(R, id) { h3Body__v44(R, id); if (!MB_LOD) wornOn(R, id); return R; }
function h3Robe() {
  CAPE3.wide = 1; h3Robe__v44(); if (!RIG || !RIG.h3 || !RIG.wn) return; const k = RIG.wn.bez; if (!k || !PEL45[k]) return; if (RIG.bk) RIG.bk.visible = false;
  const old = CAPE3.me; if (old) { old.parent && old.parent.remove(old); const i = RIG.meshes.indexOf(old); if (i >= 0) RIG.meshes.splice(i, 1); old.geometry.dispose(); }
  cape3Make(pelMat(k)); CAPE3.wide = 1.22; const W = CAPE3.W, H = CAPE3.H, u = CAPE3.me.geometry.attributes.uv; for (let r = 0; r <= H; r++) for (let j = 0; j <= W; j++) u.setXY(r * (W + 1) + j, j / W, r / H);
}
