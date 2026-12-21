/* ===== V31-6 · HD sky: a painted moon, soft lit clouds, smooth far silhouettes, smaller fork torches =====
   ASSET SLOT (sky): bigMoonCanvas(), cloudAtlas(), hdFar() */
function bigMoonCanvas() {
  const S = 384, C = S / 2, RR = S * 0.43, n = vnoise(81), n2 = vnoise(182), r = mulberry32(183);
  const CR = [];
  for (let i = 0; i < 46; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.86; CR.push([Math.cos(a) * d, Math.sin(a) * d, i < 4 ? 0.11 + r() * 0.07 : 0.018 + r() * r() * 0.07]); }
  const fbm = (f, x, y) => f(x, y) * 0.55 + f(x * 2.1 + 7, y * 2.1 + 3) * 0.28 + f(x * 4.3 + 17, y * 4.3 + 11) * 0.17;
  return rgbaCanvas(S, S, (x, y) => {
    const u = (x - C) / RR, v = (y - C) / RR, d = Math.hypot(u, v);
    const cov = clamp((1 - d) * RR * 0.8 + 0.5, 0, 1);
    const halo = 0.3 * Math.pow(clamp(1 - (d - 1) / 0.16, 0, 1), 2.4);
    if (cov <= 0) return halo > 0.004 ? [206, 196, 240, halo] : null;
    const nz = Math.sqrt(Math.max(0, 1 - d * d));
    let l = 0.66 + 0.3 * Math.pow(nz, 0.45) - 0.11 * (u * 0.7 + v * 0.7);
    const mare = clamp((fbm(n, u * 2.2 + 9, v * 2.2 + 5) - 0.47) * 4.5, 0, 1);
    l *= 1 - 0.3 * mare;
    l += (fbm(n2, u * 9 + 3, v * 9 + 1) - 0.5) * 0.16;
    for (const [cx, cy, cr] of CR) {
      const dx = u - cx, dy = v - cy, dd = Math.hypot(dx, dy) / cr;
      if (dd >= 1.5) continue;
      const side = (dx + dy) / (dd * cr * 1.414 + 1e-6);   // +1 towards the lower right, away from the light
      if (dd < 1) l += -0.07 - side * -0.11 * dd * dd;
      l += Math.exp(-Math.pow((dd - 1.08) / 0.17, 2)) * (-side * 0.13 + 0.03);
    }
    l = clamp(l, 0, 1.04);
    const col = [110 + 136 * l, 102 + 134 * l, 140 + 112 * l];
    return [col[0], col[1], col[2], cov + (1 - cov) * halo];
  });
}
let CLOUD_TEX = null;
function cloudAtlas() {
  const W = 512, H = 256, [c, g] = makeCanvas(W * 2, H * 2);
  for (let k = 0; k < 4; k++) {
    const r = mulberry32(410 + k), n = vnoise(420 + k), P = [];
    const cnt = 9 + Math.floor(r() * 4);
    for (let i = 0; i < cnt; i++) { const t = i / (cnt - 1), e = Math.sin(t * Math.PI); P.push([W * (0.17 + 0.66 * t) + (r() - 0.5) * 30, H * 0.66 - e * H * 0.12 * r() - (r() * 14), 26 + e * 50 * (0.6 + r() * 0.6)]); }
    const den = (x, y) => {
      let s = -9;
      for (const [cx, cy, cr] of P) s = Math.max(s, 1 - Math.hypot(x - cx, (y - cy) * 1.12) / cr);
      return s + (n(x / 22, y / 22) - 0.5) * 0.45 + (n(x / 9 + 31, y / 9 + 5) - 0.5) * 0.2;
    };
    const img = rgbaCanvas(W, H, (x, y) => {
      const d = den(x, y);
      let a = clamp(d * 4.2, 0, 1) * clamp((H * 0.84 - y) / 22, 0, 1);
      if (a <= 0) return null;
      const above = den(x - 6, y - 16), lit = clamp(0.62 + (d - above) * 1.5, 0, 1) * clamp(1.25 - (y / H - 0.3) * 1.1, 0.35, 1);
      return [132 + 82 * lit, 136 + 80 * lit, 166 + 62 * lit, a * 0.94];
    });
    g.drawImage(img, (k & 1) * W, (k >> 1) * H);
  }
  const t = tex(c, 0, 0, true);
  return t;
}
function cloudGeo(seed) {
  if (!CLOUD_TEX) {
    CLOUD_TEX = cloudAtlas();
    Object.assign(MAT.cloud, { map: CLOUD_TEX, emissiveMap: CLOUD_TEX, vertexColors: false, depthWrite: false, side: THREE.DoubleSide, alphaTest: 0.01 });
    Object.defineProperty(MAT.cloud, 'transparent', { get: () => true, set() { } });   // the soft edges need it even at full strength
    MAT.cloud.needsUpdate = true;
  }
  const k = seed % 4, g = new THREE.PlaneGeometry(30, 15), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ((k & 1) + uv.getX(i)) * 0.5, (1 - (k >> 1) + uv.getY(i)) * 0.5);
  g.translate(0, 2.4, 0);
  return g;
}
// a far silhouette at twice the size with smooth edges, darker crests, a thin lit rim and a hazy foot
function hdFar(src) {
  const w = src.width, h = src.height, W = w * 2, H = h * 2, [c, g] = makeCanvas(W, H);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.filter = 'blur(1.7px)';
  for (const x of [-W, 0, W]) { g.drawImage(src, x, 0, W, H); g.drawImage(src, 0, h - 1, w, 1, x, H - 4, W, 10); }   // the neighbours keep the repeat seamless
  g.filter = 'none';
  const img = g.getImageData(0, 0, W, H), a = img.data;
  for (let x = 0; x < W; x++) {
    let depth = 0;
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4, al = clamp((a[i + 3] - 80) / 96, 0, 1);
      a[i + 3] = Math.round(al * al * (3 - 2 * al) * 255);
      depth = al > 0.5 ? depth + 1 : 0;
      const t = y / H, f = Math.min(1, 0.8 + 0.2 * t * t + 0.18 * Math.exp(-depth / 5));
      a[i] *= f; a[i + 1] *= f; a[i + 2] *= f;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
function initScenery() {
  initScenery__v30();
  const done = new Set();
  const smoothTex = (t) => { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.dispose(); t.needsUpdate = true; };
  for (const f of FAR) if (f) for (const b of f.bands) {
    const t = b.material.map;
    b.material.alphaToCoverage = true;
    if (t && !done.has(t)) { done.add(t); t.image = hdFar(t.image); smoothTex(t); }
  }
  for (const t of [TEX.bigmoon, TEX.planet, TEX.earth]) if (t) smoothTex(t);
}
