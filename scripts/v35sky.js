/* ===== V35 · the sky, painted at one texel per art pixel (SKR, W x H): banded air, clouds in hard-edged tones lit from the sun's or the
   moon's side, three rows of the land's own far silhouettes with haze at their feet; under the ground a ceiling of stone teeth.
   ASSET SLOT (skies): SKYL (kind, cloud cover, heights), THEMES[].sky ===== */
let SKR = null, skPan = 0;
//            kind cover  far  mid near  (heights in art pixels on a 780 high screen)
const SKYL = [[0, 0.62, 92, 60, 34], [1, 0.66, 60, 44, 26], [2, 0.56, 128, 84, 44], [3, 0.52, 120, 86, 46], [4, 0.66, 150, 92, 40], [5, 0.0, 190, 130, 60], [6, 0.48, 150, 88, 40], [7, 0.44, 70, 46, 22], [8, 0.6, 74, 52, 26]];
const skyArt = new THREE.ShaderMaterial({ uniforms: {}, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: skyMat.fragmentShader
    .replace('uniform float pxs;', 'uniform float gf; const float pxs = 1.0; uniform vec4 kA; uniform vec4 kB; uniform float kM; uniform vec2 nr; uniform float pan; uniform vec3 fcA; uniform vec3 fcB; uniform vec3 liC;')
    .replace('uniform vec3 sunP;', 'uniform vec3 uSunP;').replace('uniform vec4 moonP;', 'uniform vec4 uMoonP;')
    .replace('varying vec2 vUv;', `varying vec2 vUv;
#define sunP vec3(uSunP.xy / gf, uSunP.z / gf * 1.9)
#define moonP vec4(uMoonP.xy / gf, uMoonP.z / gf * 1.5, uMoonP.w)
float h11(float n){ return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float g21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(g21(i), g21(i + vec2(1.0, 0.0)), f.x), mix(g21(i + vec2(0.0, 1.0)), g21(i + 1.0), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * 0.5 + vn(p * 2.03 + 7.1) * 0.27 + vn(p * 4.1 + 3.3) * 0.15 + vn(p * 8.3 + 1.7) * 0.08; }
// one row of far things: x = height at this column, y = which face the light sees (-1..1), z = height of the thing it belongs to
vec3 row(float x, float cell, float H, float k, float sd){
  float c = floor(x / cell); vec3 o = vec3(0.0);
  for (int i = -1; i <= 1; i++) {
    float q = c + float(i), r = h11(q + sd), r2 = h11(q * 1.7 + sd + 9.0), r3 = h11(q * 2.3 + sd + 17.0), w = cell * (0.42 + 0.5 * r2), h = H * (0.4 + 0.6 * r3), cx = (q + 0.2 + 0.6 * r) * cell, dx = x - cx, y = 0.0;
    float d = dx / w, a = min(abs(d), 1.0);
    if (k < 0.5) y = h * (0.72 * sqrt(1.0 - a * a) + 0.16 * sqrt(max(0.0, 1.0 - pow(abs(fract(x / 9.0 + r) * 2.0 - 1.0), 2.0))) * step(a, 0.99)) + step(a, 0.05) * h * 0.2;
    else if (k < 1.5) y = max(h * 0.42 * (1.0 - a * a), step(abs(dx), 1.5 + 2.0 * r) * h * 1.15) + step(abs(dx), 9.0 * r2 + 3.0) * step(0.4, r) * h * 0.1;
    else if (k < 2.5) { float tw = 0.26 + 0.2 * r; y = a < tw ? h * (0.7 + 0.3 * step(0.45, r)) + (r3 > 0.55 ? (tw - a) * w * 2.6 : step(0.5, fract(x / 6.0)) * 3.0) : h * 0.32 * step(a, 0.95) + step(0.5, fract(x / 7.0)) * 2.0 * step(a, 0.95); }
    else if (k < 3.5) y = h * max(0.0, 1.0 - (d > 0.0 ? a * 2.6 : a * 1.5));
    else if (k < 4.5) y = h * (pow(1.0 - a, 1.7) + 0.05 * step(a, 0.14)) - step(a, 0.1) * h * 0.09;
    else if (k < 5.5) y = h * (pow(1.0 - a, 3.0) * 1.05 + 0.12 * (1.0 - a));
    else if (k < 6.5) y = h * (1.0 - a);
    else if (k < 7.5) y = r > 0.62 ? h * 1.1 * (1.0 - smoothstep(0.42, 0.62, a)) : h * 0.6 * (d < 0.0 ? smoothstep(1.0, 0.0, a) : pow(1.0 - a, 1.6));
    else y = h * 0.72 * (0.5 + 0.5 * cos(a * 3.14159));
    if (y > o.x) o = vec3(y, d + (g21(vec2(floor(x / 3.0), q)) - 0.5) * 0.3, y);
  }
  return o;
}
vec3 row2(float x, float cell, float ha, float hb, float sd){ vec3 a = row(x, cell, ha, kA.x, sd); return kM > 0.001 ? mix(a, row(x, cell, hb, kB.x, sd), kM) : a; }`)
    .replace(/if \(uSR\.z > 0\.0\)[^\n]*\n/, '\n')
    .replace('col += (h21(fc + fract(time * 7.0)) - 0.5) / 160.0;', `
    if (uRealm < 0.5) {
      float hy = floor(horizonV * uSRes.y), py = fp.y - hy, cx = uSRes.x * 0.5, lx = sunP.z > 0.5 ? sunP.x : moonP.z > 0.5 ? moonP.x : cx + 60.0; vec2 L = normalize(vec2(lx - fp.x, 120.0));
      float cov = mix(kA.y, kB.y, kM), kind = kM < 0.5 ? kA.x : kB.x;
      // clouds: four banks of round puffs on flat feet, small and pale at the horizon, great and dark overhead; each puff is lit like a ball
      if (cov > 0.01) for (int j = 0; j < 4; j++) {
        float fj = float(j), S = uSRes.y / 780.0, y0 = (j == 0 ? 44.0 : j == 1 ? 104.0 : j == 2 ? 196.0 : 322.0) * S, cell = (j == 0 ? 11.0 : j == 1 ? 20.0 : j == 2 ? 34.0 : 50.0) * S, amp = cell * 1.5, y = py - y0;
        if (y < -cell * 0.5 || y > amp + cell * 1.4) continue;
        float x = fp.x - cx + pan * (0.3 + 0.12 * fj) + time * (1.0 + 1.5 * fj) + 977.0 * fj + 3000.0, v = -9.0;
        for (int k = 0; k < 3; k++) for (int i = -1; i <= 1; i++) {
          float fk = float(k), c = cell * (1.0 - 0.17 * fk), q = floor(x / c) + float(i), r = h11(q * 1.31 + fj * 17.0 + fk * 5.0), r2 = h11(q * 2.17 + fj * 11.0 + fk * 3.0), ox = (q + 0.25 + 0.5 * r) * c, pr = smoothstep(1.0 - cov, 1.12 - cov * 0.8, vn(vec2(ox / (cell * 5.2), fj * 7.3 + 1.0)));
          if (pr < 0.08) continue;
          float R = c * (0.34 + 0.72 * r2 * r2) * (0.3 + 0.7 * pr); vec2 n = (vec2(x, y) - vec2(ox, amp * pr * (0.72 - 0.34 * fk) * (0.45 + 0.55 * r))) / R;
          if (dot(n, n) < 1.0 && y > -cell * 0.1 * r2 - 1.0) v = 0.34 + 0.3 * dot(n, L) + 0.5 * clamp(y / (amp * pr + 1.0), 0.0, 1.1) * (0.6 + 0.4 * L.y) - 0.08 * fk + (g21(floor(vec2(x, y))) - 0.5) * 0.05;
        }
        if (v > -8.0) {
          float ne = exp(-abs(fp.x - lx) / 90.0), up = fj / 3.0, ap = mix(0.62, 0.9, up); vec3 bs = mix(skyHor, skyTop, 0.12 + 0.5 * up);
          vec3 dk = bs * vec3(0.8, 0.74, 0.9), md = mix(bs, skyHor, 0.35) * 0.98, lt = mix(skyHor, liC, 0.3 + 0.2 * ne), hi = mix(skyHor, liC, 0.62 + 0.3 * ne) * 1.1;
          vec3 cl = v < 0.38 ? dk : v < 0.6 ? md : v < 0.86 ? lt : hi; col = mix(col, cl, ap); gA *= 0.2;
        }
      }
      // under the ground: light falls between far pillars
      if (kind > 4.5 && kind < 5.5) { float sx = vn(vec2((fp.x + pan * 0.3) * 0.05, 2.0)), str = vn(vec2((fp.x + pan * 0.3) * 0.16, fp.y * 0.012)); float g = smoothstep(0.35, 0.8, sx * 0.6 + str * 0.5) * smoothstep(0.75, 0.05, t); float am = kM < 0.5 ? 1.0 - kM : kM; col = mix(col, mix(skyHor, liC, 0.45), floor(g * 4.0) / 4.0 * 0.75 * am); }
      // three rows of the land itself, each darker and nearer than the last
      float sc = uSRes.y / 780.0;
      for (int j = 0; j < 3; j++) {
        float fj = float(j), cell = j == 0 ? 74.0 : j == 1 ? 50.0 : 33.0, x = fp.x + pan * (0.5 + 0.35 * fj) + 311.0 * fj + 4000.0;
        vec3 r = row2(x, cell, (j == 0 ? kA.z : j == 1 ? kA.w : nr.x) * sc, (j == 0 ? kB.z : j == 1 ? kB.w : nr.y) * sc, 13.0 + fj * 31.0); float hh = floor(r.x + (kind > 2.5 && kind < 6.5 ? (g21(vec2(floor(x / 2.0), fj)) - 0.5) * 3.0 : kind < 1.5 ? (g21(vec2(floor(x), fj)) - 0.3) * 4.0 : 0.0));
        if (py < hh && py > -90.0) {
          float up = clamp(py / max(8.0, r.z), 0.0, 1.0), side = r.y * sign(lx - fp.x + 0.001); vec3 b = j == 0 ? mix(fcB, skyHor, 0.42) : j == 1 ? mix(fcB, fcA, 0.6) : fcA * 0.8;
          float face = step(0.0, side + (g21(floor(vec2(x, py) / 2.0)) - 0.5) * 0.22 + (kind > 2.5 && kind < 6.5 ? sin(py * 0.23 + x * 0.09) * 0.16 : 0.0));
          vec3 c = b * mix(0.8, 1.22, face); c = mix(c, liC, face * (0.1 + 0.1 * up) * (1.0 - fj * 0.25));
          if (kind > 5.5 && kind < 6.5 && j < 2 && up > 0.52 + (g21(vec2(floor(x / 2.0), 5.0)) - 0.5) * 0.22) c = mix(vec3(0.62, 0.74, 0.92), vec3(0.96, 0.98, 1.0), face) * mix(0.62, 1.0, 1.0 - nightF * 0.5);
          if (kind > 1.5 && kind < 2.5 && py > 4.0 && g21(floor(vec2(x / 3.0, py / 5.0)) + fj * 7.0) > 0.93 && mod(floor(x), 3.0) < 2.0 && mod(floor(py), 5.0) < 3.0) { c = vec3(1.0, 0.76, 0.36); gA = max(gA, 0.35); }
          if (kind > 3.5 && kind < 4.5 && j == 0 && up > 0.86 && r.z > kA.z * sc * 0.7) { c = vec3(1.0, 0.46, 0.14); gA = max(gA, 0.6); }
          float rim = step(hh - 1.0, py) * exp(-abs(fp.x - lx) / 90.0); c = mix(c, liC, rim * 0.75);
          c = mix(c, skyHor, (1.0 - smoothstep(-0.1, 0.62, up)) * (0.72 - 0.16 * fj)); col = c; if (gA < 0.3) gA = 0.0;
        }
      }
      // stone teeth hang from the top of the underworld
      if (kind > 4.5 && kind < 5.5) for (int j = 0; j < 2; j++) { float fj = float(j), x = fp.x + pan * (0.7 + 0.5 * fj) + 900.0 * fj + 7000.0; vec3 r = row(x, j == 0 ? 40.0 : 64.0, (j == 0 ? 210.0 : 150.0) * sc, 5.0, 71.0 + fj * 13.0); if (uSRes.y - fp.y < r.x + 26.0 * sc) { float face = step(0.0, r.y); col = (j == 0 ? mix(fcB, skyHor, 0.25) : fcA * 0.62) * mix(0.82, 1.2, face); gA = 0.0; } }
    }`) });
Object.assign(skyArt.uniforms, skyMat.uniforms, { uSunP: skyMat.uniforms.sunP, uMoonP: skyMat.uniforms.moonP, gf: { value: 2 }, uSRes: { value: new THREE.Vector2(360, 780) }, uRealm: { value: 0 }, kA: { value: new THREE.Vector4() }, kB: { value: new THREE.Vector4() }, kM: { value: 0 }, nr: { value: new THREE.Vector2() }, pan: { value: 0 }, fcA: { value: new THREE.Color() }, fcB: { value: new THREE.Color() }, liC: { value: new THREE.Color() } });
delete skyArt.uniforms.sunP; delete skyArt.uniforms.moonP; delete skyArt.uniforms.pxs;
skyMat.uniforms.tSky = { value: null };
skyMat.fragmentShader = `uniform sampler2D tSky; uniform vec4 uSR; uniform vec2 uSRes; varying vec2 vUv;
void main(){ vec2 uv = vUv; if (uSR.z > 0.0) { vec2 dd = gl_FragCoord.xy - uSR.zw, q = uSR.zw + vec2(uSR.x * dd.x + uSR.y * dd.y, uSR.x * dd.y - uSR.y * dd.x); uv = clamp(q / uSRes, 0.0, 1.0); } gl_FragColor = texture2D(tSky, uv); }`;
skyMat.needsUpdate = true;
function skySetup() { if (SKR) SKR.dispose(); SKR = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, type: THREE.HalfFloatType }); skyMat.uniforms.tSky.value = SKR.texture; skyArt.uniforms.uSRes.value.set(W, H); }
const _skA = new THREE.Color();
function skyPaint() {
  const u = skyArt.uniforms, B = worldBlend(dist), a = STATE === 'menu' ? curTheme : B.a, k = STATE === 'menu' ? 0 : B.k, b = k > 0 ? B.b : a, A = SKYL[a] || SKYL[0], C = SKYL[b] || A;
  u.kA.value.set(A[0], A[1], A[2], A[3]); u.kB.value.set(C[0], C[1], C[2], C[3]); u.nr.value.set(A[4], C[4]); u.kM.value = k; u.gf.value = GF; u.uRealm.value = skyMat.uniforms.uRealm.value;
  const fy = (H / 2) / Math.tan(camera.fov * Math.PI / 360); u.pan.value = skPan * fy + (camera.position.x || 0) * 3;
  const T = THEMES[a] || THEMES[0], N = clamp(nightF, 0, 1), F = T.far || THEMES[0].far; lerpHex(u.fcA.value, F[0][0], F[1][0], N); lerpHex(u.fcB.value, F[0][1], F[1][1], N);
  if (k > 0) { const F2 = (THEMES[b] || T).far; u.fcA.value.lerp(lerpHex(_skA, F2[0][0], F2[1][0], N), k); u.fcB.value.lerp(lerpHex(_skA, F2[0][1], F2[1][1], N), k); }
  u.liC.value.copy(postMat.uniforms.sunCol.value).lerp(_skA.copy(postMat.uniforms.glowCol.value), 0.25 + 0.35 * postMat.uniforms.glow.value).lerp(_skA.setHex(0xb8c8f0), N * 0.8).lerp(_skA.copy(SKYH), 0.15);
  if (SKYL[a][0] === 5) u.liC.value.lerp(_skA.setHex(0xf0b070), 1 - k); 
  fsPass(skyArt, SKR);
  for (const f of FAR) if (f) for (const q of f.bands) q.visible = false; for (const c of CLOUDS) c.visible = false;
}

