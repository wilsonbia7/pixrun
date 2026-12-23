/* ===== V38 · the hero of the menu, running. Each hero is one skin of about 5,000 faces with one small painted picture; the skin hangs on the
   joints the game has always moved (RIG: hips, torso, neck, shoulders …), so every pose, jump, roll, ride and fight works as before.
   The kaftan skirt keeps its cloth (ROBE) and wears its own part of the picture; the cape (CAPE3) is a cloth of its own. The hero the
   player made himself keeps the old body, which shows the armour he wears. ===== */
const H3BN = ['hips', 'torso', 'neck', 'shL', 'elL', 'shR', 'elR', 'hpL', 'knL', 'ftL', 'hpR', 'knR', 'ftR'], H3G = {}, H3T = {}, H3M = {}, SHX = 0.158;
const h3Bytes = (b64) => { const s = atob(b64), z = new Uint8Array(s.length); for (let i = 0; i < z.length; i++) z[i] = s.charCodeAt(i); return blInflate(z.subarray(4), z[0] | z[1] << 8 | z[2] << 16 | z[3] << 24); };
function h3Geo(id) {
  if (H3G[id]) return H3G[id];
  const r = h3Bytes(HB3[id]), n = r[0] | r[1] << 8, f = r[2] | r[3] << 8, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2), S = new Uint8Array(n * 4), W = new Uint8Array(n * 4), I = new Uint16Array(f * 3), C = new Uint8Array(n * 3).fill(255);
  const k5 = n * 5; let p = 4;
  for (let c = 0; c < 5; c++) { let a = 0; for (let i = 0; i < n; i++) { const z = r[p + c * n + i] | r[p + k5 + c * n + i] << 8; a += z & 1 ? -((z + 1) >> 1) : z >> 1; if (c < 3) P[i * 3 + c] = a / 4096 - 1; else T[i * 2 + c - 3] = a / (c === 3 ? 1536 : 1920); } }
  p += k5 * 2;
  for (let i = 0; i < n; i++) { let x = (r[p + i] - 128) / 127, z = (r[p + n + i] - 128) / 127; const y = 1 - Math.abs(x) - Math.abs(z); if (y < 0) { const q = x; x = (1 - Math.abs(z)) * (x < 0 ? -1 : 1); z = (1 - Math.abs(q)) * (z < 0 ? -1 : 1); } const l = Math.hypot(x, y, z) || 1; N[i * 3] = x / l; N[i * 3 + 1] = y / l; N[i * 3 + 2] = z / l; }
  p += n * 2;
  for (let i = 0; i < n; i++) { const b = r[p + i], w = r[p + n + i]; S[i * 4] = b >> 4; S[i * 4 + 1] = b & 15; W[i * 4] = w; W[i * 4 + 1] = 255 - w; }
  p += n * 2;
  for (let i = 0, h = 0; i < f * 3; i++) { const v = h - (r[p + i] | r[p + f * 3 + i] << 8); I[i] = v; if (v === h) h++; }
  if (HM3[id][0] > 0.1) { const y0 = Math.max(0.36, 0.78 - HM3[id][0]);   // under a skirt the thighs are slimmer than under trousers, or they would come through the cloth
    for (let i = 0; i < n; i++) { const b = S[i * 4], y = P[i * 3 + 1]; if (y < y0 || y > 0.84 || (b !== 0 && b !== 7 && b !== 10)) continue; const ax = b === 0 ? 0 : (P[i * 3] < 0 ? -0.095 : 0.095), dx = P[i * 3] - ax, dz = P[i * 3 + 2] - 0.005, d = Math.hypot(dx, dz); if (d > (b === 0 ? 0.20 : 0.215)) continue;
      const t = clamp((y - y0) / 0.07, 0, 1) * clamp((0.84 - y) / 0.05, 0, 1), k = 1 - (b === 0 ? 0.10 : 0.22) * t; P[i * 3] = ax + dx * k; P[i * 3 + 2] = 0.005 + dz * k; } }
  const g = new THREE.BufferGeometry(), A = (k, a, s, nm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, nm)); A('position', P, 3); A('normal', N, 3); A('uv', T, 2); A('color', C, 3, true); A('skinIndex', S, 4); A('skinWeight', W, 4, true); g.setIndex(new THREE.BufferAttribute(I, 1)); return H3G[id] = g;
}
function h3Tex(id) {   // the picture, dressed in the outfit the hero wears; kept for the last few heroes
  const k = ofShown(id), key = id + ':' + (k || 0); if (H3T[key]) return H3T[key];
  const T = new THREE.CanvasTexture(document.createElement('canvas')); T.image.width = T.image.height = 4; T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.flipY = false;
  const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
    if (k) h3Dress(g, c.width, c.height, OF_FX[OUTFITS[k].k], h3Bytes(HM3[id][2]));
    T.image = c; T.dispose(); T.needsUpdate = true;
  }; im.src = 'data:image/webp;base64,' + HT3[id];
  const K = Object.keys(H3T); if (K.length > 5) { const o = K.find((q) => !H3T[q].used || H3T[q].used !== RIG); if (o) { H3T[o].dispose(); if (H3M[o]) { for (const m of H3M[o]) m.dispose(); delete H3M[o]; } delete H3T[o]; } }
  return H3T[key] = T;
}
function h3Dress(g, w, h, fx, keep) {
  const D = g.getImageData(0, 0, w, h), a = D.data, M = new Map();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = (y >> 2) * 96 + (x >> 2); if (keep[q >> 3] >> (7 - (q & 7)) & 1) continue;
    const i = (y * w + x) * 4, k = (a[i] >> 2) << 12 | (a[i + 1] >> 2) << 6 | a[i + 2] >> 2; let v = M.get(k);
    if (v === undefined) { _ofc.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255); _ofc.getHSL(_ofh); const l = _ofh.l, f = l < 0.05 ? null : fx[ofRole(_ofh.h, _ofh.s, Math.max(l, 0.12))]; if (f) { const c = f(_ofh.h, _ofh.s, l); _ofc.setHSL(wrap1(c[0]), clamp(c[1], 0, 1), clamp(l < 0.2 ? c[2] * l * 5 : c[2], 0, 1)); v = _ofc.getHex(); } else v = -1; M.set(k, v); }
    if (v >= 0) { a[i] = v >> 16; a[i + 1] = v >> 8 & 255; a[i + 2] = v & 255; }
  }
  g.putImageData(D, 0, 0);
}
function h3Mats(id) {   // [skin, cloth, cloth as a ghost, skin as a ghost]
  const key = id + ':' + (ofShown(id) || 0), T = h3Tex(id); T.used = RIG; if (H3M[key]) return H3M[key];
  const o = { vertexColors: true, map: T }, gh = { transparent: true, opacity: 0.45, depthWrite: false }, two = { side: THREE.DoubleSide };
  const cloth = new THREE.MeshToonMaterial(Object.assign({ gradientMap: toonRamp }, o, two)); cloth.onBeforeCompile = bendPatch; kutPatch(cloth);
  return H3M[key] = [kutPatch(toon(o, { NO_AO: '' })) || null, cloth, toon(Object.assign({}, o, gh, two)), toon(Object.assign({}, o, gh))];
}
const h3Has = (id) => !!(typeof HB3 === 'object' && HB3[id]);
function h3Body(R, id) {   // the new skin over the old joints; the old pieces are put away, the things he may hold or be given stay
  const M = h3Mats(id), stay = new Set(), keep = (g) => g && g.traverse((o) => stay.add(o)); for (const k of ['pack', 'magnet', 'shield', 'flames', 'eqW', 'eqW2', 'bow']) keep(R[k]);
  const away = []; R.root.traverse((o) => { if (o.isMesh && !stay.has(o)) away.push(o); }); for (const o of away) { o.parent.remove(o); const i = R.meshes.indexOf(o); if (i >= 0) R.meshes.splice(i, 1); }
  R.head.scale.setScalar(0.84); R.shL.position.x = -SHX; R.shR.position.x = SHX; R.root.updateMatrixWorld(true);
  const me = new THREE.SkinnedMesh(h3Geo(id), M[0]), B = H3BN.map((k) => R[k]), inv = new THREE.Matrix4().copy(R.body.matrixWorld).invert(), rel = B.map((b) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).invert());
  me.castShadow = true; me.frustumCulled = false; me.userData.base = M[0]; me.userData.ghost = M[3]; me.userData.h3 = 1; R.body.add(me); me.updateMatrixWorld(true);
  me.bind(new THREE.Skeleton(B, rel), new THREE.Matrix4()); R.meshes.push(me); R.h3 = id; R.skin = me; R.shx = SHX; if (R.bow) R.bow.visible = false;
  return R;
}
function h3Robe() {   // the skirt takes its strip of the picture
  if (!ROBE.g || !RIG || !RIG.h3) return;
  const id = RIG.h3, L = HM3[id][0], M = h3Mats(id), C = ROBE.C, N = ROBE.R, T = new Float32Array((C + 1) * N * 2); ROBE.me.visible = L > 0; ROBE.L = L || 0.34;
  for (let j = 0; j <= C; j++) for (let r = 0; r < N; r++) { const i = (j * N + r) * 2; T[i] = Math.min(0.998, Math.max(0.002, j / C)) * 256 / 384; T[i + 1] = (384.8 + ROBE.T[r] * 94.4) / 480; }
  ROBE.g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); ROBE.g.attributes.color.array.fill(1); ROBE.g.attributes.color.needsUpdate = true; ROBE.me.material = ROBE.me.userData.base = M[1]; ROBE.me.userData.ghost = M[2];
  CAPE3.me = null; if (HM3[id][1]) cape3Make(M);
}
const CAPE3 = { me: null, W: 8, H: 8, L: 0.66, a: null, v: null, x: null, y0: 0 };
function cape3Make(M) {
  const W = CAPE3.W, H = CAPE3.H, n = (W + 1) * (H + 1), g = new THREE.BufferGeometry(), T = new Float32Array(n * 2), I = [];
  for (let r = 0; r <= H; r++) for (let j = 0; j <= W; j++) { const i = r * (W + 1) + j; T[i * 2] = (256.7 + 126.6 * j / W) / 384; T[i * 2 + 1] = (384.8 + 94.4 * r / H) / 480; if (r < H && j < W) I.push(i, i + W + 1, i + 1, i + 1, i + W + 1, i + W + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setIndex(I);
  const me = new THREE.Mesh(g, M[1]); me.castShadow = true; me.frustumCulled = false; me.userData.base = M[1]; me.userData.ghost = M[2]; RIG.torso.add(me); RIG.meshes.push(me); CAPE3.me = me; CAPE3.a = new Float32Array(H + 1); CAPE3.v = new Float32Array(H + 1); CAPE3.x = new Float32Array(H + 1);
}
function cape3Step(dt, o) {   // a row follows the row above it, a little later; the wind of the run lifts it, a fall opens it
  const C = CAPE3, me = C.me; if (!me || !C.a || me.parent !== RIG.torso) return; const W = C.W, H = C.H, P = me.geometry.attributes.position.array, h = Math.min(dt, 1 / 30), lean = RIG.torso.rotation.x + RIG.hips.rotation.x + RIG.body.rotation.x;
  const base = clamp(0.16 + o.wind * 0.85 + o.flare * 0.5, 0.1, 1.45) * (1 - o.tuck) + 0.1 * o.tuck - lean * 0.75;
  let y = 0.375, z = 0.135, x = 0; const s = C.L / H;
  for (let r = 0; r <= H; r++) {
    const t = r / H, up = r ? C.a[r - 1] : base, tg = Math.max(0.04 - Math.max(0, -lean) * 0.2, lerp(base, up, 0.62)) + (Math.sin(time * 9 - r * 0.9) * 0.10 + Math.sin(time * 14.3 - r * 1.4) * 0.05) * t * (0.35 + o.flut);
    C.v[r] += ((tg - C.a[r]) * (260 - 120 * t) - C.v[r] * (20 - 6 * t)) * h; C.a[r] = clamp(C.a[r] + C.v[r] * h, -0.2, 2.1); C.x[r] += (o.lat * t * t * 0.45 - C.x[r]) * Math.min(1, h * (14 - 7 * t)); x = C.x[r];
    if (r) { y -= Math.cos(C.a[r]) * s; z += Math.sin(C.a[r]) * s; }
    for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, w = 0.165 + 0.085 * t, i = (r * (W + 1) + j) * 3, f = Math.sin(u * 5.2 + r * 0.35 + time * 3.1) * 0.022 * t; P[i] = x + u * w; P[i + 1] = y - 0.02 * u * u * (1 - t); P[i + 2] = z - u * u * 0.055 * (1 - 0.5 * t) + f; }
  }
  me.geometry.attributes.position.needsUpdate = true; me.geometry.computeVertexNormals();
}
