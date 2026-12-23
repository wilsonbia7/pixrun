/* ===== V38-E · the nine lands drawn as pixels: the giants on the horizon, the full roadside, roads and grounds, bridges over a sea of
   mist. Pictures come from art/v38 (lands.py, landlist.py, ground.py, landpix.py).
   ASSET SLOT (lands): LSP = the parts beside the road, LPN = horizon (two giants, far row, near row), LGR = road, bridge, ground, LCLD = clouds ===== */
const LTX = {}, LTQ = new Set();
function pxTex(src, wrap, mip) {   // a picture kept as it was drawn: hard pixels near, soft far away
  const t = new THREE.Texture(document.createElement('canvas')); t.image.width = t.image.height = 1; t.flipY = false; t.generateMipmaps = !!mip; t.magFilter = THREE.NearestFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.NearestFilter;
  if (wrap) { t.wrapS = THREE.RepeatWrapping; t.wrapT = wrap > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; } if (mip) t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const im = new Image(); im.onload = () => { t.dispose(); t.image = im; t.needsUpdate = true; t.userData = { ok: 1 }; try { renderer.initTexture(t); } catch (e) { /* later, then */ } }; im.src = 'data:image/webp;base64,' + src; return t;
}
function landTex(k, th) { const id = k + th; let q = LTX[id]; if (!q) q = LTX[id] = { t: k === 'S' ? pxTex(LSP[th], 0, 1) : pxTex(LPN[th], 1, 0) }; q.at = time; return q.t; }
function landTexSweep(a, b) { for (const id in LTX) { const th = +id.slice(1); if (th !== a && th !== b && time - LTX[id].at > 12) { LTX[id].t.dispose(); delete LTX[id]; } } }
const BLANK38 = (() => { const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true; return t; })();
const TINT38 = { d: new THREE.Color(), n: new THREE.Color(0xd2d8ff) };
/* ---------- the sky ---------- */
(() => {
  let f = skyArt.fragmentShader; const cut = (a, b, w) => { const i = f.indexOf(a), j = f.indexOf(b, i); if (i < 0 || j < 0) throw new Error('v38 sky ' + a); f = f.slice(0, i) + w + f.slice(j); };
  cut('      // clouds: four banks', '      // under the ground: light falls', `
      if (cov > 0.01) for (int j = 0; j < 3; j++) {
        float fj = float(j), S = uSRes.y / 780.0, h = j == 0 ? 56.0 : j == 1 ? 92.0 : 150.0, r0 = j == 0 ? 0.0 : j == 1 ? 56.0 : 148.0, y = floor(py - (j == 0 ? 96.0 : j == 1 ? 176.0 : 268.0) * S), x = floor(fp.x - cx + pan * (0.3 + 0.12 * fj) + time * (0.8 + 1.1 * fj) + 977.0 * fj + 5000.0);
        if (y < 0.0 || y >= h) continue; vec4 q = texture2D(tC, vec2((x + 0.5) / 1024.0, (r0 + h - 0.5 - y) / 298.0)); if (q.a < 0.5) continue;
        float ne = exp(-abs(fp.x - lx) / 110.0), up = fj * 0.5, v = q.r + ne * 0.10 - 0.04; vec3 bs = mix(skyHor, skyTop, 0.10 + 0.42 * up);
        vec3 dk = bs * vec3(0.74, 0.68, 0.88), md = mix(bs, skyHor, 0.30) * vec3(0.94, 0.90, 0.98), lt = mix(skyHor, liC, 0.28 + 0.2 * ne), hi = mix(skyHor, liC, 0.60 + 0.3 * ne) * 1.12;
        vec3 cl = v < 0.46 ? dk : v < 0.62 ? mix(dk, md, 0.6) : v < 0.76 ? md : v < 0.90 ? lt : hi; col = mix(col, cl, mix(0.66, 0.94, up)); gA *= 0.2;
      }
`);
  cut('      // three rows of the land itself', '      // stone teeth hang', `
      float sc = uSRes.y / 780.0;
      { bool B = kM > 0.002 && g21(floor(fp.xy) + 0.5) < kM; float w = fp.x - cx + pan * 0.55; vec4 c = vec4(0.0);
        for (int j = 0; j < 4; j++) {
          float fj = float(j), y = floor(py - (j == 0 ? fY.x : j == 3 ? fY.z : fY.y)), h = j == 0 ? 144.0 : j == 3 ? 102.0 : 312.0, r0 = j == 0 ? 312.0 : j == 3 ? 456.0 : 0.0, x, on = 1.0;
          if (j == 0) x = floor(w * 0.8 + 6000.0); else if (j == 3) x = floor(fp.x - cx + pan * 0.95 + 9210.0);
          else { x = mod(floor(w * (j == 1 ? 1.0 : 1.12) + drift + (j == 1 ? 150.0 : 150.0 + 540.0) + 11200.0), 1120.0); on = step(x, 383.5); x = min(x, 383.0) + (j == 1 ? 0.0 : 512.0); }
          if (on < 0.5 || y >= h || y < (j == 1 || j == 2 ? 0.0 : -120.0)) continue;
          bool lk = y < 0.0; if (lk) { y = min(-1.0 - y, h - 1.0); x += floor(1.6 * sin(y * 0.9 + time * 1.7) * min(1.0, y * 0.1) + 0.5); }   // below its foot a row lies mirrored in still water, under haze
          vec2 uv = vec2((x + 0.5) / 1024.0, (r0 + h - 0.5 - y) / 558.0); vec4 q = B ? texture2D(tPB, uv) : texture2D(tPA, uv); if (q.a < 0.5) { if (!lk) continue; q = vec4(skyHor * 0.8, 1.0); }
          float u01 = clamp(y / h, 0.0, 1.0), hz = j == 0 ? mix(0.66, 0.34, smoothstep(0.0, 0.8, u01)) : j == 3 ? mix(0.42, 0.08, smoothstep(0.05, 0.55, u01)) : mix(0.56, 0.13, smoothstep(0.0, 0.42, u01)); if (lk) hz = max(hz, 0.58); hz *= hzK;
          vec3 c3 = q.rgb * tint; float lit = exp(-abs(fp.x - lx) / 130.0) * smoothstep(0.35, 0.8, dot(q.rgb, vec3(0.4, 0.5, 0.2))); c3 = mix(c3, c3 * liC * 1.7, 0.30 + 0.35 * lit); if (q.a < 0.9) c3 = mix(q.rgb, c3, 0.25);
          col = mix(c3, skyHor, hz); gA = q.a < 0.9 ? (0.18 + 0.42 * nightF) * (1.0 - hz) : 0.0;
        } }
`);
  f = f.replace('uniform vec3 liC;', 'uniform vec3 liC; uniform sampler2D tC, tPA, tPB; uniform vec3 fY; uniform vec3 tint; uniform float drift; uniform float hzK;');
  skyArt.fragmentShader = f; Object.assign(skyArt.uniforms, { tC: { value: null }, tPA: { value: null }, tPB: { value: null }, fY: { value: new THREE.Vector3(-26, -6, -46) }, tint: { value: TINT38.d }, drift: { value: 0 }, hzK: { value: 1 } }); skyArt.needsUpdate = true;
})();
function sky38(a, b, k) {
  const u = skyArt.uniforms; if (!u.tC.value) u.tC.value = pxTex(LCLD, 1, 0); u.tPA.value = landTex('P', a); u.tPB.value = landTex('P', b); landTexSweep(a, b);
  const N = clamp(nightF, 0, 1); TINT38.d.setRGB(1.04, 1.02, 1.0).lerp(TINT38.n, N * 0.86); u.drift.value = (dist * 0.05) % 1120; u.hzK.value = lerp(1, 0.82, N);
  if (dist % WORLD_LEN > WORLD_LEN - 420) { const n = worldTheme(Math.floor(dist / WORLD_LEN) + 1); landTex('P', n); landTex('S', n); }
}
/* ---------- the roadside: flat pictures standing in the land, one mesh a land ---------- */
const FLD = { F: {}, N: 640, CH: 20, k1: 0, on: true, dist: { value: 0 }, lit: { value: new THREE.Color(1, 1, 1) }, t: { value: 0 } };
// what stands where: [parts, how many a 20 m chunk and side, nearest x, farthest x, size from, to]
const FLD_ROWS = [['s', 7, 5.0, 8.4, 0.85, 1.2], ['m', 2.6, 7.0, 13, 0.9, 1.25], ['s', 5, 8.4, 17, 1.0, 1.5], ['t', 2.1, 8.5, 19, 0.85, 1.2], ['t', 2.8, 18, 38, 1.1, 1.7], ['m', 2.2, 14, 30, 1.2, 1.8]];
function fldMesh(th) { if (FLD.F[th]) return FLD.F[th]; const F = FLD.F[th] = fldMake(th, FLD.N, FLD.dist); scene.add(F.me); scene.add(F.shade); return F; }
function fldMake(th, N, uD) {   // uD: how far the whole field has come towards the eye
  const g = new THREE.InstancedBufferGeometry(), a = (n, s) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(N * s), s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const F = { th, P: a('iP', 4), S: a('iS', 4), U: a('iU', 4), meta: [], head: 0 }; g.instanceCount = N;
  const m = new THREE.MeshBasicMaterial({ map: LTX['S' + th] ? landTex('S', th) : BLANK38, alphaTest: 0.42, side: THREE.DoubleSide }); m.defines = { GLOW_A: 'own38' };
  m.onBeforeCompile = (sh) => { bendPatch(sh); sh.uniforms.uDst = uD; sh.uniforms.uLit38 = FLD.lit; sh.uniforms.uT38 = FLD.t;
    sh.vertexShader = 'attribute vec4 iP;\nattribute vec4 iS;\nattribute vec4 iU;\nuniform float uDst;\nuniform float uT38;\nvarying float vH38;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', 'vec3 rt38 = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 transformed = vec3(iP.x, iP.y, uDst - iP.z) + rt38 * ((position.x + iS.z) * iS.x) + vec3(0.0, position.y * iS.y, 0.0); vH38 = position.y * iS.y;\ntransformed += rt38 * iS.w * position.y * position.y * (sin(uT38 * 1.25 + iP.x * 0.7 + iP.z * 0.23) + 0.4 * sin(uT38 * 2.9 + iP.z)) * step(0.001, iS.x);')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = iU.xy + uv * iU.zw;');
    sh.fragmentShader = 'uniform vec3 uLit38;\nvarying float vH38;\nfloat own38 = 0.0;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 q38 = texture2D(map, vMapUv, -0.4); diffuseColor.rgb = q38.rgb; diffuseColor.a = q38.a > 0.42 ? 1.0 : 0.0; float fw38 = length(fwidth(vMapUv)), self38 = step(q38.a, 0.84) * step(0.73, q38.a) * step(fw38, 0.006); own38 = self38 * 0.5 * step(fw38, 0.0022); diffuseColor.rgb *= mix(uLit38 * mix(0.62, 1.0, clamp(vH38 * 0.9 + 0.25, 0.0, 1.0)), vec3(1.15), self38);'); };
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.castShadow = false; me.receiveShadow = false; F.me = me; F.shade = shd38(g, N, uD); return F;
}
// a soft dark patch where each thing stands
function shd38(g0, N, uD) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 1, 1, 0, 1, 1, 0, -1, -1, 0, -1]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iP', g0.attributes.iP); g.setAttribute('iS', g0.attributes.iS); g.instanceCount = N;
  const m = keepAlpha(new THREE.MeshBasicMaterial({ color: 0x0a0814, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  m.onBeforeCompile = (sh) => { bendPatch(sh); sh.uniforms.uDst = uD; sh.vertexShader = 'attribute vec4 iP;\nattribute vec4 iS;\nuniform float uDst;\nvarying vec2 v38;\nvarying float d38;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'v38 = position.xz; float w38 = min(iS.x * 0.42, 1.6) * step(-0.5, iP.y); vec3 transformed = vec3(iP.x + position.x * w38, iP.y + 0.05, uDst - iP.z + position.z * w38 * 0.5); d38 = iP.z - uDst;');
    sh.fragmentShader = 'varying vec2 v38;\nvarying float d38;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'float r38 = dot(v38, v38); if (r38 > 1.0) discard; diffuseColor.a = (r38 < 0.45 ? 0.42 : 0.22) * clamp(1.0 - d38 / 90.0, 0.0, 1.0);'); };
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 1; return me;
}
const _fk = {}; function fldKinds(th) { return _fk[th] || (_fk[th] = (() => { const m = LSM[th][1], K = { t: [], m: [], s: [], l: [] }; for (const n in m) if (K[n[0]]) K[n[0]].push(n); return K; })()); }
const CR38 = { 0: ['sprout', 'hopper', 'pup'], 1: ['turtle', 'hopper'], 3: ['watcher'], 8: ['pup', 'hopper'] };   // the small folk beside the road
function hill38(x) { return smooth(clamp((Math.abs(x) - 6) / 26, 0, 1)) * 1.45 - 0.03; }
function fldPut(th, n, x, y, z, sc, mir, F0) {
  const F = F0 || fldMesh(th), [SZ, M] = LSM[th], q = M[n]; if (!q) return; const i = F.head = (F.head + 1) % F.P.count, w = q[2] / 36 * sc, h = q[3] / 36 * sc, off = (mir ? q[4] - q[2] / 2 : q[2] / 2 - q[4]) / q[2], soft = n[0] === 't' ? 0.07 : /^s/.test(n) ? 0.05 : 0;
  F.P.setXYZW(i, x, y, z, 0); F.S.setXYZW(i, w, h, off, soft * sc); F.U.setXYZW(i, (mir ? q[0] + q[2] : q[0]) / SZ[0], q[1] / SZ[1], (mir ? -q[2] : q[2]) / SZ[0], q[3] / SZ[1]); F.meta[i] = { x, z, s: x < 0 ? -1 : 1 }; F.dirty = true;
}
function fldFree(z, side, x) { if (gateNear(z) || GZ.open && Math.abs(x) < 20 && z > GZ.zC0 - 4 && z < GZ.zC1 + 4 || Math.abs(x) < 18 && inCave(z, 4)) return false; return !(Math.abs(x) < 17 && evClear(z, side)); }
function fldChunk(c) {
  const r = mulberry32(c * 7919 + 11), z0 = c * FLD.CH;
  for (const s of [-1, 1]) {
    for (const [k, n, xa, xb, sa, sb] of FLD_ROWS) { let m = n * (QUAL.sparse ? 0.55 : 1); m = Math.floor(m) + (r() < m % 1 ? 1 : 0);
      for (let i = 0; i < m; i++) {
        const z = z0 + (i + r()) / m * FLD.CH, th = propTheme38(z, r()), K = fldKinds(th)[k], id = K[Math.floor(r() * K.length)], q = LSM[th][1][id], sc = sa + (sb - sa) * r(), mir = r() < 0.5, w = q[2] / 36 * sc, u = r(), b = brg38(z);
        let x = xa + (xb - xa) * u, y; x = Math.max(x, 4.75 + w / 2 * (k === 't' ? 0.92 : 1)); if (b) { if (k !== 't') continue; x += 6; y = -7.5 - 5 * r(); } else y = hill38(x);
        if (fldFree(z, s, x)) fldPut(th, id, s * x, y, z, b ? sc * 1.5 : sc, mir);
      } }
    if (r() < 0.22) { const z = z0 + 10, th = propTheme38(z, 0.5), n = CR38[th]; if (n && !brg38(z) && fldFree(z, s, 6)) addProp({ n: 'cr:' + n[Math.floor(r() * n.length)], x: s * (5.6 + r() * 1.8), ry: -s * 1.2 }, z, s); }
    if ((c & 1) === (s < 0 ? 0 : 1)) { const z = z0 + 6 + 6 * r(), th = propTheme38(z, 0.5); if (!brg38(z) && fldFree(z, s, 5.7)) fldPut(th, 'l1', s * 5.75, -0.02, z, 1.12, s > 0); }
  }
}
function propTheme38(z, r) { const w = Math.floor(Math.max(0, z) / WORLD_LEN), into = Math.max(0, z) - w * WORLD_LEN; if (into > WORLD_LEN - WBLEND) { const k = (into - (WORLD_LEN - WBLEND)) / WBLEND; if (r < k * k * 0.75) return worldTheme(w + 1); } else if (w > 0 && into < 70 && r < (1 - into / 70) * 0.35) return worldTheme(w - 1); return worldTheme(w); }
function fldClear(side, z0, z1, xm) { for (const k in FLD.F) { const F = FLD.F[k]; F.meta.forEach((q, i) => { if (q && q.s === side && q.z > z0 && q.z < z1 && Math.abs(q.x) < xm + 2) { F.S.setXYZW(i, 0, 0, 0, 0); F.P.setY(i, -99); F.meta[i] = null; F.dirty = true; } }); } }
function fldReset(z0) { for (const k in FLD.F) { const F = FLD.F[k]; F.S.array.fill(0); F.meta.length = 0; F.head = 0; F.dirty = true; } FLD.k1 = Math.floor((z0 - 30) / FLD.CH); }
function fldStep(ahead) {
  const c1 = Math.floor((dist + ahead) / FLD.CH); if (FLD.k1 < c1 - 30 || FLD.k1 > c1 + 3) FLD.k1 = Math.floor((dist - 30) / FLD.CH); let n = 0; while (FLD.k1 < c1 && n++ < 14) fldChunk(FLD.k1++);
}
function fldLit() {   // how bright the hour is on flat pictures
  FLD.t.value = time; const u = FLD.lit.value, s = sunL.intensity / LI, h = hemi.intensity / LI; u.setRGB(0, 0, 0); const q = LK38[curTheme] || 1;
  for (const c of ['r', 'g', 'b']) u[c] = Math.min(1.22, ((sunL.color[c] * s * 0.52 + (hemi.color[c] * 0.75 + hemi.groundColor[c] * 0.25) * h * 0.62) * 1.75 + 0.13) * q);
}
function fldDraw() {
  FLD.dist.value = dist; fldLit();
  for (const k in FLD.F) { const F = FLD.F[k]; F.me.visible = F.shade.visible = FLD.on && !REALM.on; let last = -1e9; if (F.dirty) { for (const q of F.meta) if (q && q.z > last) last = q.z; F.last = last; F.P.needsUpdate = F.S.needsUpdate = F.U.needsUpdate = true; F.dirty = false; }
    if (F.last < dist - 30) F.me.visible = F.shade.visible = false; else F.me.material.map = landTex('S', +k); }
}
const LK38 = [1, 1, 1, 1, 1, 1, 1, 1, 1];
/* ---------- roads, grounds and the bridges over the mist ---------- */
const GTX = {}, BR38 = new Map(); let MR38 = null;
function gmat38(th, k) {
  const id = th + k; if (GTX[id]) return GTX[id]; const t = pxTex(LGR['G' + th + k], 2, 1); const m = toon({ map: t, vertexColors: true }, { NO_AO: '', GLOW_A: 'own38' }), o = m.onBeforeCompile;
  m.onBeforeCompile = (sh) => { o(sh); sh.fragmentShader = 'float own38 = 0.0;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (diffuseColor.a < 0.93) { float e38 = clamp((0.95 - diffuseColor.a) * 5.5, 0.0, 1.0); totalEmissiveRadiance += diffuseColor.rgb * e38 * 0.75; own38 = e38 * 0.38; } diffuseColor.a = 1.0;'); }; return GTX[id] = m;
}
// a stretch of 100 m where the road leaves the ground and runs on planks high over the mist
function brg38(z) {
  if (z < 0) return false; const b = Math.floor(z / 100), q = BR38.get(b); if (q !== undefined) return q; const w = Math.floor(z / WORLD_LEN), into = b * 100 - w * WORLD_LEN, th = worldTheme(w); let r;
  if (into < 200 || into > WORLD_LEN - 420 || ARN.on || REALM.on) r = false; else if (th === 0) r = zoneAt(b * 100 + 50) === Z_BRIDGE; else r = hash(b * 31 + 5) < 0.30 && !brg38(b * 100 - 50);
  if (r) for (const c of EV_CLEAR) if (c.z1 > b * 100 && c.z0 < b * 100 + 100 && !c.lo) r = false; if (r && GZ.open && GZ.zC1 > b * 100 && GZ.zC0 < b * 100 + 100) r = false; BR38.set(b, r); if (BR38.size > 400) for (const k of BR38.keys()) { if (k < dist / 100 - 3) BR38.delete(k); } return r;
}
function brgOff(z0, z1) { let ch = false; for (let b = Math.floor(z0 / 100); b <= Math.floor(z1 / 100); b++) if (BR38.get(b)) { BR38.set(b, false); ch = true; for (const s of [-1, 1]) for (const k in FLD.F) { const F = FLD.F[k]; F.meta.forEach((q, i) => { if (q && q.z >= b * 100 && q.z < b * 100 + 100 && F.P.getY(i) < -3) { F.P.setY(i, hill38(q.x)); F.dirty = true; } }); } } if (ch) for (const t of TILES) { t.key = ''; t.k = -999; } }
function tile38(th, v) {
  return cached('t38:' + v, () => { const hill = (x, z) => hill38(x) + smooth(clamp((Math.abs(x) - 14) / 20, 0, 1)) * 1.3 * Math.sin(x * 0.08 + v) * Math.cos(z / TILE * PI * 2 + x * 0.04);
    return { road: planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5), ground: planeXZ(170, TILE, 34, 10, 0, [25 / 3, 25 / 3], hill, (x) => Math.abs(x) < 5.6 ? 0.74 : 1) }; });
}
const DECK = [[0x7a5438, 0x4e3426, 0xc89848], [0x5e5a42, 0x3a3830, 0x8a9a50], [0x7c4e3e, 0x4a2e38, 0xc87838], [0x525a98, 0x30346c, 0x7ae8ff], [0x504044, 0x2e242a, 0xff7a28], [0x54425c, 0x30243a, 0xc83a34], [0x7c6e6e, 0x50464e, 0xe8f0fa], [0xa0744a, 0x6a4a2e, 0xd8a050], [0x6064a0, 0x3a3e70, 0xc8d4ff]];
function deck38(th) {   // what holds the bridge: rails with sagging ropes, posts with a lamp, cross beams and tall trestles going down into the mist
  return cached('deck38:' + th, () => { const m = new MB(), [a, b, c] = DECK[th], L = TILE, gl = th === 3 || th === 8 || th === 4;
    for (const s of [-1, 1]) { m.box(b, s * 4.42, -0.26, -L / 2, 0.24, 0.5, L);
      for (let i = 0; i < 8; i++) { const z = -1.56 - i * 3.125; m.box(a, s * 4.52, 0.5, z, 0.22, 1.5, 0.22).box(b, s * 4.52, 1.28, z, 0.32, 0.12, 0.32); if (gl) m.gbox(c, s * 4.52, 1.42, z, 0.14, 0.18, 0.14); else m.box(c, s * 4.52, 1.38, z, 0.18, 0.1, 0.18);
        for (const y of [0.58, 1.02]) m.beam(0xb89a68, [s * 4.52, y, z], [s * 4.52, y - 0.12, z - 1.56], 0.04).beam(0xb89a68, [s * 4.52, y - 0.12, z - 1.56], [s * 4.52, y, z - 3.125], 0.04); }
      for (const z of [-6.25, -18.75]) { m.beam(b, [s * 3.7, -0.4, z], [s * 6.2, -16, z], 0.42).beam(a, [s * 4.6, -6, z - 0.1], [-s * 5.0, -8.6, z - 0.1], 0.24); } }
    for (const z of [-6.25, -18.75]) m.box(b, 0, -0.55, z, 9.6, 0.4, 0.5).box(a, 0, -8, z, 10.6, 0.35, 0.35); return m.done(); });
}
const MST = { me: null, wall: null };
function mist38() {   // the sea of mist far below, and the cliff the bridge leaves and reaches
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); m.defines = {}; m.onBeforeCompile = (sh) => { bendPatch(sh); Object.assign(sh.uniforms, { uDst: FLD.dist, uT38: FLD.t, uMA: { value: SKYH }, uMB: { value: SKYT }, uML: { value: skyArt.uniforms.liC.value } });
    sh.vertexShader = 'varying vec3 vW38;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW38 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vW38; uniform float uDst, uT38; uniform vec3 uMA, uMB, uML;
float h38(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n38(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h38(i), h38(i + vec2(1.0, 0.0)), f.x), mix(h38(i + vec2(0.0, 1.0)), h38(i + 1.0), f.x), f.y); }
` + sh.fragmentShader.replace('#include <map_fragment>', 'vec2 p = vec2(vW38.x, uDst - vW38.z) * vec2(0.075, 0.05) + vec2(uT38 * 0.03, 0.0); float v = n38(p) * 0.55 + n38(p * 2.3 + 4.0) * 0.3 + n38(p * 5.1 + 9.0) * 0.15 + 0.10 * sin(uT38 * 0.3 + p.x * 3.0); v = floor(v * 7.0 + h38(floor(gl_FragCoord.xy)) * 0.8) / 7.0; diffuseColor.rgb = mix(mix(uMA, uMB, 0.62) * 0.72, mix(uMA, uML, 0.35), smoothstep(0.25, 0.75, v)); diffuseColor.rgb = mix(diffuseColor.rgb, uMA, smoothstep(40.0, 190.0, -vW38.z));'); };
  const me = MST.me = new THREE.Mesh(new THREE.PlaneGeometry(420, 330, 30, 40).rotateX(-PI / 2), m); me.position.set(0, -15.5, -140); me.frustumCulled = false; me.visible = false; scene.add(me);
  MST.wall = [0].map(() => { const g = new THREE.PlaneGeometry(760, 20, 180, 6), P = g.attributes.position, c = new Float32Array(P.count * 3), uv = g.attributes.uv; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) - 10; P.setXYZ(i, x, y + (y > -0.1 ? hill38(x) : 0), y > -0.1 ? 0 : Math.sin(x * 0.9 + y) * 0.7 + 0.7); uv.setXY(i, x / 8.33, y / 8.33); c.fill(0.62 + 0.03 * y, i * 3, i * 3 + 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const w = new THREE.Mesh(g, gmat38(0, 'g')); w.frustumCulled = false; w.visible = false; w.receiveShadow = false; scene.add(w); return w; });
}
function brgDraw() {
  if (!MST.me) mist38(); const b0 = Math.floor((dist - 12) / 100); let any = false, near = -1; for (let b = b0; b < b0 + 4; b++) if (brg38(b * 100 + 50)) { any = true; if (near < 0) near = b; } if (ARN.on || REALM.on) any = false; MST.me.visible = any; MST.wall[0].visible = any;
  if (any) { let e = near; while (brg38(e * 100 + 150) && e < near + 6) e++; const th = themeAt(near * 100 + 50), g = gmat38(th, 'g'); MST.wall[0].position.z = zOf(e * 100 + 100); MST.wall[0].material = g; }
}
// everything of the first lands is ready before the first run; the rest of the roads follow at once, their horizons when they come near
function land38Warm() { for (let v = 0; v < 4; v++) tile38(0, v); for (let th = 0; th < NTH; th++) { deck38(th); fldMesh(th).me.visible = false; for (const k of 'rbg') gmat38(th, k); } landTex('P', worldTheme(0)); landTex('S', worldTheme(0)); if (!MST.me) mist38(); return Object.values(GTX).concat([MST.me.material]); }
