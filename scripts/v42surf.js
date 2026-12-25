/* ===================== V42 · PAINTED SURFACES =====================
   Everything that is modelled wears one of six hand-made surfaces (art/v42/yuzey.py): wood, stone, cloth, metal, leaf, hide, at the grid of the world's
   pictures (72 pixels to a metre). The surface follows from the colour and the shine of the part; the grain runs along the part's own length (SRF42.dir).
   ASSET SLOT (surfaces 42): YUZ42 six squares of 128 under each other ===== */
const SRF42 = { t: (() => { const t = new THREE.DataArrayTexture(new Uint8Array(128 * 128 * 6 * 4).fill(128), 128, 128, 6); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })(), k: { value: 1 } };
{ const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 128; c.height = 768; const x = c.getContext('2d'); x.drawImage(im, 0, 0); SRF42.t.image.data.set(x.getImageData(0, 0, 128, 768).data); SRF42.t.needsUpdate = true; }; im.src = 'data:image/webp;base64,' + YUZ42; }
// the long axis of every loose part of a model (welded by place), and a number of its own so two beams never show the same knots
SRF42.dir = function (g) {
  const P = g.attributes.position.array, I = g.index.array, n = P.length / 3, W = new Int32Array(n), H = new Map(), up = new Int32Array(n), A = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const k = (Math.round(P[i * 3] * 500) + 4096) * 67108864 + (Math.round(P[i * 3 + 1] * 500) + 4096) * 8192 + Math.round(P[i * 3 + 2] * 500) + 4096, q = H.get(k); if (q === undefined) { H.set(k, i); W[i] = i; } else W[i] = q; up[i] = i; }
  const top = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < I.length; i += 3) { const a = top(W[I[i]]), b = top(W[I[i + 1]]); if (a !== b) up[b] = a; const c = top(W[I[i + 2]]), d = top(a); if (c !== d) up[c] = d; }
  const S = new Map(); for (let i = 0; i < n; i++) { const r = top(W[i]); let s = S.get(r); if (!s) S.set(r, s = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; s[0]++; s[1] += x; s[2] += y; s[3] += z; s[4] += x * x; s[5] += y * y; s[6] += z * z; s[7] += x * y; s[8] += x * z; s[9] += y * z; }
  let q = 0; for (const s of S.values()) { const m = s[0], a = s[1] / m, b = s[2] / m, c = s[3] / m, xx = s[4] / m - a * a, yy = s[5] / m - b * b, zz = s[6] / m - c * c, xy = s[7] / m - a * b, xz = s[8] / m - a * c, yz = s[9] / m - b * c;
    let u = xx >= yy && xx >= zz ? [1, 0.01, 0.02] : yy >= zz ? [0.01, 1, 0.02] : [0.01, 0.02, 1]; for (let i = 0; i < 9; i++) { const v = [xx * u[0] + xy * u[1] + xz * u[2], xy * u[0] + yy * u[1] + yz * u[2], xz * u[0] + yz * u[1] + zz * u[2]], l = Math.hypot(v[0], v[1], v[2]) || 1; u = [v[0] / l, v[1] / l, v[2] / l]; }
    s.u = u; s.q = (q++ * 0.381966) % 1; }
  for (let i = 0; i < n; i++) { const s = S.get(top(W[i])); A[i * 4] = s.u[0]; A[i * 4 + 1] = s.u[1]; A[i * 4 + 2] = s.u[2]; A[i * 4 + 3] = s.q; }
  g.setAttribute('aGr42', new THREE.BufferAttribute(A, 4));
};
// the trader's two plain rolls become rolled kilims: bands and diamonds round the roll, the layers showing at its ends
SRF42.rugs = function (g) {
  const at = g.attributes, I = g.index.array, P = at.position.array, C = at.color.array, out = [], N = P.length / 3; for (let i = 0; i < I.length; i += 3) { const z = (P[I[i] * 3 + 2] + P[I[i + 1] * 3 + 2] + P[I[i + 2] * 3 + 2]) / 3, x = Math.max(Math.abs(P[I[i] * 3]), Math.abs(P[I[i + 1] * 3]), Math.abs(P[I[i + 2] * 3])); if (!(z < -0.09 && x > 0.485)) out.push(I[i], I[i + 1], I[i + 2]); }
  const p = [], c = [], n = [], hx = (h) => new THREE.Color(h), quad = (v, nn, col) => { const k = N + p.length / 3; v.forEach((q, i) => { p.push(...q); n.push(...nn[i]); c.push(col.r, col.g, col.b); }); out.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const roll = (y, z, L, R, K) => { const S = 16, B = 44, k = K.map(hx); for (let b = 0; b < B; b++) for (let s = 0; s < S; s++) { const u = Math.abs(b - (B - 1) / 2), a0 = s / S * PI * 2, a1 = (s + 1) / S * PI * 2, d = Math.abs((b + 0.5) % 11 - 5.5) + Math.abs(s % 8 - 3.5) * 1.1; let q = k[0]; if (u > 20.5) q = k[2]; else if (u > 19.5 || u > 17 && u < 18) q = k[1]; else if (u > 16) q = k[3]; else if (d < 1.7) q = k[2]; else if (d < 3) q = k[3]; else if (d < 3.9) q = k[1];
      const x0 = -L + 2 * L * b / B, x1 = -L + 2 * L * (b + 1) / B, e = (x, a) => [x, y + Math.cos(a) * R, z + Math.sin(a) * R], m = (a) => [0, Math.cos(a), Math.sin(a)]; quad([e(x0, a0), e(x0, a1), e(x1, a1), e(x1, a0)], [m(a0), m(a1), m(a1), m(a0)], q); }
    for (const sx of [-1, 1]) for (let r = 0; r < 5; r++) for (let s = 0; s < S; s++) { const a0 = s / S * PI * 2, a1 = (s + 1) / S * PI * 2, r0 = R * r / 5, r1 = R * (r + 1) / 5, e = (a, q) => [sx * L, y + Math.cos(a) * q, z + Math.sin(a) * q], v = [e(a0, r0), e(a0, r1), e(a1, r1), e(a1, r0)], q = (r + (s > S / 2 ? 1 : 0)) % 2 ? k[2] : k[3]; quad(sx > 0 ? v : v.reverse(), [[sx, 0, 0], [sx, 0, 0], [sx, 0, 0], [sx, 0, 0]], q); } };
  roll(0.13, -0.32, 0.56, 0.13, [0x9c2c26, 0x1e2438, 0xe8d2a0, 0xd08a34]); roll(0.355, -0.24, 0.5, 0.11, [0x2a4a7c, 0x1a1c30, 0xe8d2a0, 0xa8382c]);
  const put = (name, w, add) => { const A = at[name].array, O = new Float32Array(A.length + add.length); O.set(A); if (at[name].normalized) for (let i = 0; i < A.length; i++) O[i] = at[name].getComponent(Math.floor(i / w), i % w); O.set(add, A.length); g.setAttribute(name, new THREE.BufferAttribute(O, w)); };
  put('position', 3, p); put('color', at.color.itemSize, c); put('normal', at.normal.itemSize, n); put('aSpec', at.aSpec.itemSize, new Array(p.length / 3 * at.aSpec.itemSize).fill(0.04)); g.setIndex(out);
};
// what lives and wears clothes: cloth, hide and hair, never bricks. The own number of a part + 2 says so
SRF42.live = /^(fk_|lf_|fo_|hh:|hz:|tg:|ev:|ab:|yb:|adv:|elc:|akb:|kcn:|kb:|kk:|ch\d|archer|boar)/;
// what stands in the snow or in the sand carries it on its back: a torn sheet with a lit edge, not round spots
SRF42.snow = /^(bk6|ramp:6|g41:.6|ct6|colchunk:6|ob:ak_|ak_)/; SRF42.sand = /^(bk7|ramp:7|g41:.7|ct7|colchunk:7|ob:tk_)/;
{ const _bm42 = blModel; blModel = function (key) { const m = _bm42(key); if (key === 'fk_load' && m.lit) SRF42.rugs(m.lit); if (m.lit && m.lit.index && !/^coin/.test(key)) { SRF42.dir(m.lit); const ad = SRF42.live.test(key) ? 2 : SRF42.snow.test(key) ? 4 : SRF42.sand.test(key) ? 6 : 0; if (ad) { const A = m.lit.attributes.aGr42.array; for (let i = 3; i < A.length; i += 4) A[i] += ad; } } return m; }; }
MAT.coin.defines = Object.assign({}, MAT.coin.defines, { COIN42: '' }); MAT.coin.needsUpdate = true;
SRF42.vs = `attribute vec4 aGr42; flat varying vec3 vG42; flat varying vec3 vB42; flat varying vec3 vK42; varying vec3 vN42; flat varying float vC42;
float srf42(vec3 c, float sp, float lv){ c = sqrt(clamp(c, 0.0, 1.0)); float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = mx > 0.01 ? (mx - mn) / mx : 0.0;
  if (sp > 0.32) return 3.0;
  #ifdef NO_AO
  lv = 1.0;
  #endif
  if (lv > 0.5) { if (c.g > c.r * 1.06 && c.g > c.b * 1.10 && s > 0.2) return 5.0; if (s < 0.16) return mx > 0.55 ? 2.0 : 5.0; if (c.r > c.b * 1.2 && c.g > c.b * 1.08 && s < 0.62) return 5.0; return 2.0; }
  if (c.g > c.r * 1.04 && c.g > c.b * 1.10 && s > 0.16) return 4.0; if (s < 0.19) return 1.0; if (c.r > c.b * 1.12 && c.g > c.b * 1.04 && c.g > c.r * 0.52) return s < 0.26 && mx > 0.6 ? 1.0 : 0.0; if (c.b > c.r && s < 0.34) return 1.0; return 2.0;
}
`;
SRF42.fs = `
{ vec3 a42 = abs(vec3(dot(vN42, vG42), dot(vN42, vB42), dot(vN42, cross(vG42, vB42)))), q42 = vec3(dot(vOP, vG42), dot(vOP, vB42), dot(vOP, cross(vG42, vB42)));
  vec2 t42 = a42.x > max(a42.y, a42.z) * 1.5 ? q42.yz : a42.y > a42.z ? q42.xz : q42.xy; float pw = vK42.x < 0.5 && a42.x > max(a42.y, a42.z) * 1.5 ? 0.5 : 1.0;
  float g42 = texture(yuz42, vec3(t42 * (72.0 / 128.0) + vec2(vK42.y, fract(vK42.y * 7.3)), vK42.x)).r * 1.992; g42 = mix(1.0, g42, vK42.z * srfK42 * pw);
  diffuseColor.rgb *= g42 < 1.0 ? g42 * pow(vec3(1.0, 0.97, 1.10), vec3(4.0 * (1.0 - g42))) : vec3(g42) * mix(vec3(1.0), vec3(1.05, 1.02, 0.94), clamp(g42 - 1.0, 0.0, 1.0));
  if (vC42 > 0.5) { diffuseColor.rgb = max(diffuseColor.rgb, vC42 < 1.5 ? vec3(0.12, 0.085, 0.085) : vec3(0.10, 0.06, 0.04));
    if (vN42.y > 0.55) { vec2 p = (floor(vOP.xz * 72.0) + 0.5) / 72.0; float n = sin(p.x * 2.7 + 1.9 * sin(p.y * 1.7 + vC42)) + sin(p.y * 2.3 + 1.6 * sin(p.x * 3.1)) + 0.42 * sin(p.x * 9.0 + 2.0 * sin(p.y * 7.0)) + 0.24 * sin(p.y * 23.0 + 3.0 * sin(p.x * 17.0)) + 0.55;
      bool o = min(diffuseColor.r, diffuseColor.g) > 0.45; vec3 a = vC42 < 1.5 ? vec3(0.80, 0.88, 0.98) : vec3(0.86, 0.62, 0.32), b = vC42 < 1.5 ? vec3(0.47, 0.60, 0.86) : vec3(0.60, 0.35, 0.16);
      if (n > 0.0 || o) diffuseColor.rgb = n > 1.0 || (o && n < 0.0) ? a * 0.94 : n > 0.62 ? a * 0.86 : n > 0.07 ? a : b; else if (n > -0.16) diffuseColor.rgb *= 0.5; } }
  #ifdef COIN42
  if (abs(vN42.z) > 0.4) { vec2 c = floor(vOP.xy * 72.0 + 0.5) / 72.0; float r = length(c), a = (c.y - c.x * sign(vN42.z)) / max(r, 0.01) * 0.7071; vec3 k = r > 0.385 ? (a > 0.35 ? vec3(1.0, 0.86, 0.40) : a > -0.5 ? vec3(0.92, 0.55, 0.10) : vec3(0.60, 0.27, 0.05)) : r > 0.325 ? (a > 0.55 ? vec3(1.0, 0.95, 0.66) : a > -0.35 ? vec3(1.0, 0.72, 0.18) : vec3(0.78, 0.42, 0.07)) : r > 0.29 ? vec3(0.42, 0.17, 0.05) : vec3(0.86, 0.47, 0.08);
    float ang = atan(c.y, c.x), st = 0.13 + 0.115 * pow(abs(cos(ang * 4.0)), 2.2); if (r < 0.29) { if (r < st) k = (mod(floor(ang * 8.0 / 3.14159 + 8.5), 2.0) < 0.5) ? vec3(1.0, 0.93, 0.58) : vec3(1.0, 0.70, 0.18); else if (r < st + 0.022) k = vec3(0.50, 0.21, 0.05); float g = c.x + c.y; if (g > 0.10 && g < 0.17) k = min(vec3(1.0), k * 1.35 + 0.06); if (r < 0.045) k = vec3(0.80, 0.16, 0.10); } diffuseColor.rgb = k * 0.95; }
  else diffuseColor.rgb = vec3(0.62, 0.30, 0.05);
  #endif
}`;
{ const _dps = detailPatch; detailPatch = function (sh) { _dps(sh); sh.uniforms.yuz42 = { value: SRF42.t }; sh.uniforms.srfK42 = SRF42.k;
  sh.vertexShader = SRF42.vs + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec3 g = dot(aGr42.xyz, aGr42.xyz) > 0.5 ? normalize(aGr42.xyz) : vec3(0.0, 0.0, 1.0); vG42 = g; vB42 = normalize(cross(g, abs(g.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))); vN42 = normal; float w = 0.0;
  #ifdef USE_COLOR
  float lv = step(1.5, aGr42.w) * step(aGr42.w, 3.5); vC42 = aGr42.w > 5.5 ? 2.0 : aGr42.w > 3.5 ? 1.0 : 0.0; w = srf42(color, aSpec, lv); vK42 = vec3(w, fract(aGr42.w), dot(aGr42.xyz, aGr42.xyz) > 0.5 ? mix(w > 2.5 && w < 3.5 ? 0.55 : 1.0, 0.7, lv) : 0.0);
  #else
  vK42 = vec3(0.0); vC42 = 0.0;
  #endif
}`);
  sh.fragmentShader = 'uniform highp sampler2DArray yuz42; uniform float srfK42; flat varying vec3 vG42; flat varying vec3 vB42; flat varying vec3 vK42; varying vec3 vN42; flat varying float vC42;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + SRF42.fs); }; }

/* What lives is lit in a few plain steps like the drawn world: the light on it falls into six bands, the dark ones lean to violet, the bright ones to
   gold, and its own colour stands stronger. The texture of its skin stays, softer. */
{ const _dp42 = detailPatch; detailPatch = function (sh) { _dp42(sh);
  sh.vertexShader = 'flat varying float vL42;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvL42 = step(1.5, aGr42.w) * step(aGr42.w, 3.5);');
  sh.fragmentShader = 'flat varying float vL42;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
if (vL42 > 0.5) { const vec3 w42 = vec3(0.299, 0.587, 0.114); float d42 = max(dot(diffuseColor.rgb, w42), 0.004), l42 = sqrt(dot(outgoingLight, w42) / d42), b42 = floor(l42 * 5.0 + 0.5) / 5.0; b42 = max(b42, 0.42);
  vec3 c42 = mix(vec3(d42), diffuseColor.rgb, 1.55), t42 = outgoingLight / max(diffuseColor.rgb, vec3(0.02)); t42 /= max(dot(t42, w42), 0.02); t42 = mix(vec3(1.0), clamp(t42, 0.6, 1.6), 0.45); float k42 = clamp((b42 - 0.5) / 0.9, 0.0, 1.0);
  outgoingLight = max(c42, vec3(0.0)) * t42 * b42 * b42 * 1.12 * mix(vec3(0.94, 0.86, 1.24), vec3(1.07, 1.01, 0.88), k42) + totalEmissiveRadiance * 0.6; }
#include <opaque_fragment>`); }; }
// what is modelled in the page itself (not in Blender) wears the surfaces too: the giant's rock, the stones he throws, the props of the fights
{ const _ca42 = cached; cached = function (key, fn) { const m = _ca42(key, fn); if (m && m.lit && m.lit.index && m.lit.attributes && m.lit.attributes.position && !m.lit.attributes.aGr42 && !/^(coin|dove)/.test(key)) { SRF42.dir(m.lit); if (SRF42.live.test(key) && key !== 'tg:held') { const A = m.lit.attributes.aGr42.array; for (let i = 3; i < A.length; i += 4) A[i] += 2; } } return m; }; }
