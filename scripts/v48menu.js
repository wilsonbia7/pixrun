/* ===================== V48 · THE HEAD OF THE ROAD =====================
   The start page: he stands on the threshold of the road, face to us; behind him the camp with its fire, the valley with its lake, the snow mountains and the
   notch the sun sinks into. The sun sets while one waits, stars and moon come out, the fire takes over, then morning comes from the same pass. Beasts cross
   the road behind him, a herd runs through the valley, cranes pass over; his companion stands beside him.
   ASSET SLOT (start page): CLFP dag vadi kamp on mk48 (art/v48/esik48.py, paket48.py), CL48 (their rows), DAY48 (the day), PAS48 (who passes) ===== */
const DAY48 = { T: 170, set: [18, 74], dawn: [138, 166], t: 6, nk: 0, sy: 232 };   // seconds: the sun sinks, night, the sun is back
const FIRE48 = [72.5, 413];
const S48 = 0.80, SOL48 = 505;   // the hero's size on the start page
const PAS48 = { A: null, B: null, i: 0, j: 0, wa: 3, wb: 9, R: null, cam: null, cell: [[0, 0, 176, 200], [176, 0, 128, 84], [176, 84, 128, 84]] };
/* who passes. near: over the road behind him (lane = haze number, y = the row of their feet, u = art units to a metre); far: through the valley; sky: over it */
const PASA48 = [['g', 21], ['tilki', 17], ['m', 13], ['tav', 17], ['bori', 19], ['d', 14], ['g', 21], ['doru', 19]], PASL48 = [{ y: 366, z: 77, k: 1 }, { y: 386, z: 71, k: 1.25 }, { y: 412, z: 65, k: 1.6 }];
(() => {
  const u = homeMat.uniforms; Object.assign(u, { nk: { value: 0 }, sun: { value: new THREE.Vector2(216, 232) }, moon: { value: new THREE.Vector2(262, 250) }, fl: { value: 1 }, tB: { value: null }, dB: { value: null }, bP: { value: new THREE.Vector4(0, 0, 0, 0) }, bA: { value: new THREE.Vector4(0, 0, 0, 0) }, bB: { value: new THREE.Vector4(0, 0, 0, 0) } });
  const f = homeMat.fragmentShader, cut = (a, b) => { const i = f.indexOf(a), j = f.indexOf(b, i); if (i < 0 || j < 0) throw new Error('v48 menu ' + a); return f.slice(i, j); }, A = CL48, Y = (k) => A[k] + '.0';
  homeMat.fragmentShader = `uniform vec2 res, off, sun, moon; uniform float time, sway, rise, mode, dimB, fade, nk, fl; uniform vec4 hf, hs, rm, hw, go, bP, bA, bB; uniform sampler2D tRm, tH, t3, d3, tB, dB, t_dag, t_vadi, t_kamp, t_on, t_mk48; varying vec2 vUv;
${cut('float h1(', 'vec4 tx(')}
float vn(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
float mir(float x){ return x < 0.0 ? -0.5 - x : x > 339.5 ? 679.5 - x : x; }
vec4 b3(vec2 p){ p = floor(p * 2.0 + 0.25); vec2 r = res * 2.0; vec4 a = vec4(0.0); float n = 0.0, z = 0.0; for (int j = 0; j < 4; j++) { vec2 q = (p * 2.0 + vec2(mod(float(j), 2.0), floor(float(j) * 0.5)) + 0.5) / r; q.y = 1.0 - q.y; float d = texture2D(d3, q).r; if (d < 0.99999) { a.rgb += texture2D(t3, q).rgb; n += 1.0; z += d; } } return n < 2.0 ? vec4(0.0) : vec4(a.rgb / n, z / n); }
${cut('vec3 step3(', 'uniform sampler2D tL')}
vec4 bs(vec2 q, vec4 c){ if (q.x < 0.5 || q.y < 0.5 || q.x > c.z - 0.5 || q.y > c.w - 0.5) return vec4(0.0); q += c.xy; q = floor(q * 2.0 + 0.25); vec4 a = vec4(0.0); float n = 0.0; for (int j = 0; j < 4; j++) { vec2 e = (q * 2.0 + vec2(mod(float(j), 2.0), floor(float(j) * 0.5)) + 0.5) / vec2(1216.0, 800.0); e.y = 1.0 - e.y; float d = texture2D(dB, e).r; if (d < 0.99999) { a += vec4(texture2D(tB, e).rgb, 1.0); n += 1.0; } } return n < 2.0 ? vec4(0.0) : a / n; }
vec4 beast(vec2 q, vec4 c, vec2 p, float k){   // a beast in few tones with a dark line round it
  vec4 a = bs(q, c); if (a.a > 0.5) { vec3 m = step3(a.rgb * k, p); if (bs(q - vec2(0.0, 0.5), c).a < 0.5) m = min(m * 1.2 + 0.05, 1.0); return vec4(m, 1.0); }
  float e = bs(q + vec2(0.5, 0.0), c).a + bs(q - vec2(0.5, 0.0), c).a + bs(q + vec2(0.0, 0.5), c).a + bs(q - vec2(0.0, 0.5), c).a; return e > 0.5 ? vec4(0.075, 0.045, 0.09, 1.0) : vec4(0.0);
}
vec3 sheet(sampler2D t, vec2 q, float w, float h){ vec2 s = vec2(w, h); vec3 a = texture2D(t, (q + 0.25) / s).rgb, b = texture2D(t, (q + vec2(340.0, 0.0) + 0.25) / s).rgb; return mix(a, b, nk); }
vec3 warm(vec3 c, vec2 b, float k){ float d = length((b - vec2(${FIRE48[0].toFixed(1)}, ${(FIRE48[1] - 20).toFixed(1)})) / vec2(1.0, 1.25)); d = exp(-d / 78.0); d = floor(d * 9.0 + 0.5) / 9.0; return c * mix(vec3(0.92, 0.84, 0.84), vec3(0.55, 0.58, 0.76), nk) * k + c * vec3(1.9, 0.92, 0.36) * d * fl * (0.35 + 0.95 * nk); }
void main(){
  vec2 p = vec2(floor(vUv.x * res.x), res.y - 1.0 - floor(vUv.y * res.y)) * 0.5, b = p - off, q; float s = sway; vec3 col = vec3(0.0); vec4 c = vec4(0.0); vec2 L = vec2(floor(s * 1.7 + 0.5), floor(rise * 46.0));
  if (rm.z < 0.5) {
  // ---- the sky: bands of light over the notch, long thin clouds lit from below, stars, the moon
  q = vec2(b.x, b.y - floor(rise * 6.0)); float hz = (q.y - 35.0) / 248.0, dk = clamp(nk * 2.0, 0.0, 1.0), nt = clamp(nk * 2.0 - 1.0, 0.0, 1.0); hz = floor((hz + 0.012 * (vn(vec2(q.x * 0.03, q.y * 0.25)) - 0.5)) * 46.0) / 46.0;
  vec3 d0 = hz < 0.35 ? mix(vec3(0.125, 0.118, 0.30), vec3(0.298, 0.227, 0.486), max(hz, 0.0) / 0.35) : hz < 0.62 ? mix(vec3(0.298, 0.227, 0.486), vec3(0.706, 0.345, 0.486), (hz - 0.35) / 0.27) : hz < 0.85 ? mix(vec3(0.706, 0.345, 0.486), vec3(1.0, 0.604, 0.361), (hz - 0.62) / 0.23) : mix(vec3(1.0, 0.604, 0.361), vec3(1.0, 0.847, 0.565), clamp((hz - 0.85) / 0.15, 0.0, 1.0));
  vec3 d1 = hz < 0.55 ? mix(vec3(0.075, 0.075, 0.21), vec3(0.20, 0.155, 0.38), max(hz, 0.0) / 0.55) : hz < 0.85 ? mix(vec3(0.20, 0.155, 0.38), vec3(0.50, 0.235, 0.40), (hz - 0.55) / 0.30) : mix(vec3(0.50, 0.235, 0.40), vec3(0.86, 0.42, 0.33), clamp((hz - 0.85) / 0.15, 0.0, 1.0));
  vec3 d2 = hz < 0.6 ? mix(vec3(0.035, 0.043, 0.13), vec3(0.075, 0.098, 0.25), max(hz, 0.0) / 0.6) : mix(vec3(0.075, 0.098, 0.25), vec3(0.17, 0.215, 0.40), clamp((hz - 0.6) / 0.4, 0.0, 1.0));
  col = mix(mix(d0, d1, dk), d2, nt); float ds = length((q - sun) / vec2(1.0, 0.9)); float gl = exp(-floor(ds / 5.0) * 5.0 / 52.0) * (1.0 - nt); col += gl * mix(vec3(0.34, 0.25, 0.10), vec3(0.30, 0.10, 0.06), dk);
  if (nt + dk > 0.3) { float a = clamp(nk * 1.5 - 0.4, 0.0, 1.0); vec2 g = floor(q / 9.0), o = floor((q - g * 9.0) * 2.0), c = floor(vec2(h2(g + 5.3), h2(g + 9.1)) * 17.0); float r = h2(g + 1.7), mw = vn(vec2(q.x * 0.024 + q.y * 0.019, q.y * 0.05)) * smoothstep(60.0, 0.0, abs(q.y - 95.0 - (q.x - 170.0) * 0.34)); col += vec3(0.10, 0.10, 0.17) * floor(mw * 6.0) / 6.0 * a;
    if (r > 0.52 && o == c) col += mix(vec3(0.78, 0.86, 1.0), vec3(1.0, 0.86, 0.66), step(0.86, r)) * (0.22 + 0.75 * (r - 0.52) * 2.0) * (0.6 + 0.4 * sin(time * (0.8 + 2.0 * r) + r * 50.0)) * a; else if (r > 0.95 && abs(o.x - c.x) + abs(o.y - c.y) < 1.5) col += vec3(0.30, 0.34, 0.45) * a * (0.6 + 0.4 * sin(time * 2.0 + r * 90.0));
    { float k = floor(time / 11.0), t = fract(time / 11.0) * 11.0; vec2 o0 = vec2(40.0 + 230.0 * h1(k), 60.0 + 90.0 * h1(k + 4.0)), d = q - o0 - vec2(-1.0, 0.42) * t * 170.0; float al = dot(d, normalize(vec2(1.0, -0.42))), ac = abs(dot(d, normalize(vec2(0.42, 1.0)))); if (t < 0.7 && ac < 0.6 && al > 0.0 && al < 34.0) col += vec3(0.9, 0.95, 1.0) * (1.0 - al / 34.0) * a; }
    vec2 m = floor((q - moon) * 2.0) * 0.5; float dm = length(m); if (dm < 11.0) { float cr = smoothstep(0.55, 0.62, vn(m * 0.32 + 7.0)); col = mix(vec3(0.95, 0.94, 0.86), vec3(0.74, 0.76, 0.80), cr) * (length(m - vec2(3.4, -2.0)) > 11.0 ? 0.72 : 1.0); } else col += vec3(0.30, 0.36, 0.52) * exp(-floor((dm - 11.0) / 4.0) * 4.0 / 20.0) * 0.62 * a; }
  if (ds < 15.0) col = mix(vec3(1.0, 0.93, 0.70), vec3(1.0, 0.62, 0.36), clamp(dk * 0.8 + (q.y - sun.y) * 0.012, 0.0, 1.0));
  for (int i = 0; i < 2; i++) { float fi = float(i), y = q.y + fi * 53.0; float n = vn(vec2(q.x * (0.016 + 0.008 * fi) - time * (0.020 + 0.022 * fi) + 9.0 * fi, y * 0.085)) * 0.62 + vn(vec2(q.x * 0.055 - time * (0.034 + 0.03 * fi), y * 0.26 + 3.0)) * 0.27 + vn(vec2(q.x * 0.16 - time * 0.05, y * 0.7)) * 0.11, th = 0.60 + 0.10 * smoothstep(120.0, 40.0, q.y) + 0.12 * smoothstep(205.0, 250.0, q.y);
    if (n > th) { float k = clamp((n - th) * 9.0, 0.0, 1.0), lit = exp(-ds / 150.0); k = floor(k * 4.0) / 4.0; vec3 cd = mix(mix(vec3(0.46, 0.25, 0.46), vec3(1.0, 0.56, 0.40), clamp(hz * 1.15, 0.0, 1.0)), vec3(1.0, 0.82, 0.52), lit * (1.0 - k)), ck = mix(vec3(0.20, 0.13, 0.30), vec3(0.66, 0.28, 0.36), lit), cn = mix(vec3(0.085, 0.11, 0.24), vec3(0.24, 0.29, 0.44), (1.0 - k) * exp(-length(q - moon) / 90.0)); col = mix(col, mix(mix(cd, ck, dk), cn, nt), 0.42 + 0.33 * k); } }
  { float t = mod(time, 46.0) * 7.0; for (int i = 0; i < 9; i++) { float fi = float(i); vec2 o = vec2(-40.0 + t - abs(fi - 4.0) * 8.0 - 3.0 * h1(fi), 232.0 - t * 0.17 + (fi - 4.0) * 5.0 + 2.0 * sin(time * 0.7 + fi)), d = floor((q - o) * 2.0); float f = floor(mod(time * 5.0 + fi * 1.7, 3.0)), ax = abs(d.x), y = f < 0.5 ? -ax : f < 1.5 ? (ax > 1.5 ? -1.0 : 0.0) : floor(ax * 0.6) - 1.0; if (ax <= 4.0 && d.y == y && nk < 0.6) col = vec3(0.19, 0.10, 0.23); } }
  float lf = floor(s * 0.35 + 0.5);
  if (bB.w > 1.5) { c = beast(b - vec2(lf, floor(rise * 14.0)) - bB.xy, vec4(176.0, 84.0, 128.0, 84.0), p, 0.7); if (c.a > 0.5) col = mix(c.rgb * mix(vec3(0.85, 0.62, 0.62), vec3(0.42, 0.48, 0.72), nk), col, 0.18); }
  // ---- the mountains, a breath of mist at their feet
  q = vec2(mir(b.x - lf), b.y - floor(rise * 11.0) - ${Y('dag')}); if (q.y >= 0.0 && q.y < ${CLFP.dag[1]}.0) { c = texture2D(t_dag, (q + 0.25) / vec2(680.0, ${CLFP.dag[1]}.0)); if (c.a > 0.5) { col = sheet(t_dag, q, 680.0, ${CLFP.dag[1]}.0); col += vec3(0.20, 0.09, 0.02) * gl * 1.2; } }
  { float y = q.y + ${Y('dag')} - 262.0, k = exp(-y * y / 260.0) * (0.30 + 0.24 * (vn(vec2(b.x * 0.022 + time * 0.05, 3.0 + y * 0.05)) - 0.2)); col = mix(col, mix(vec3(0.95, 0.58, 0.46), mix(vec3(0.52, 0.28, 0.42), vec3(0.20, 0.25, 0.43), nt), dk), floor(max(k, 0.0) * 18.0 + 0.5) / 18.0); }
  // ---- the valley: the lake holds the sun, then the moon
  float lv = floor(s * 0.7 + 0.5); q = vec2(mir(b.x - lv), b.y - floor(rise * 16.0) - ${Y('vadi')});
  if (q.y >= 0.0) { q.y = min(q.y, ${CLFP.vadi[1] - 1}.0); c = texture2D(t_vadi, (q + 0.25) / vec2(680.0, ${CLFP.vadi[1]}.0)); if (c.a > 0.5) { col = sheet(t_vadi, q, 680.0, ${CLFP.vadi[1]}.0); vec2 w = vec2(q.x, q.y + ${Y('vadi')}); if (texture2D(t_mk48, (w + 0.25) / vec2(340.0, 680.0)).r > 0.5) { float r = h2(vec2(floor(w.x / 4.0 + 7.0 * h1(w.y * 2.0)), w.y * 2.0) + floor(time * 1.7 + 6.0 * h1(w.y * 3.1 + floor(w.x / 4.0))) * 0.37), sx = exp(-abs(w.x - sun.x) / 17.0) * (1.0 - nt), mx = exp(-abs(w.x - moon.x + 20.0) / 13.0) * nt; col = mix(col, vec3(1.0, 0.76, 0.44), 0.85 * step(1.0 - 0.75 * sx, r)); col = mix(col, vec3(0.80, 0.87, 1.0), 0.8 * step(1.0 - 0.6 * mx, r)); if (r > 0.965) col += 0.12; else if (r < 0.07) col *= 0.88; } } else if (q.y > 90.0) col = vec3(0.05, 0.05, 0.09); }
  if (bB.w > 0.5 && bB.w < 1.5) { c = beast(b - vec2(lv, floor(rise * 16.0)) - bB.xy, vec4(176.0, 84.0, 128.0, 84.0), p, 0.62); if (c.a > 0.5) col = c.rgb * mix(vec3(0.95, 0.78, 0.70), vec3(0.42, 0.50, 0.72), nk); }
  // ---- the camp at the head of the road
  q = vec2(b.x - L.x, b.y - L.y); { float mx = mir(q.x), y0 = q.y; vec2 w = vec2(mx, min(q.y, 679.5)); float za = 1.0, gr = 0.0;
    if (w.y >= ${Y('kamp')}) {
      vec3 m = texture2D(t_mk48, (w + 0.25) / vec2(340.0, 680.0)).rgb; vec2 r = w; float g = sin(time * 1.35 - w.x * 0.034 + w.y * 0.017); gr = m.g;
      if (w.x > 121.0 && w.x < 156.0 && w.y > 252.0 && w.y < 300.0) { float k = (w.x - 121.0) / 30.0; r.y += floor(2.0 * k * (2.0 * sin(time * 3.1 - w.x * 0.24) + sin(time * 4.7 - w.x * 0.11)) + 0.5) * 0.5; }   // the standard's cloth
      else { float o = floor(max(0.0, g) * 4.4 * (0.6 + 0.4 * sin(w.y * 0.9 + time * 2.1)) + 0.35) * 0.5; vec2 e = vec2(clamp(w.x - o, 0.0, 339.5), w.y); if (m.g > 0.5 && texture2D(t_mk48, (e + 0.25) / vec2(340.0, 680.0)).g > 0.5) r = e; }
      r.y -= ${Y('kamp')}; vec2 z = vec2(1020.0, ${CLFP.kamp[1]}.0); c = texture2D(t_kamp, (r + 0.25) / z);
      if (c.a > 0.5) { col = mix(c.rgb, texture2D(t_kamp, (r + vec2(340.0, 0.0) + 0.25) / z).rgb, nk); vec3 f = texture2D(t_kamp, (r + vec2(680.0, 0.0) + 0.25) / z).rgb; f = clamp(f * fl * (0.30 + 0.78 * nk), 0.0, 1.0); col = 1.0 - (1.0 - col) * (1.0 - f); col *= 1.0 + 0.09 * step(0.8, g) * gr; za = m.b * 0.5; } }
    if (bA.w > 0.0) { vec2 e = q - bA.xy; c = beast(e, vec4(176.0, 0.0, 128.0, 84.0), p, 0.6); if (c.a > 0.5 && za > bA.w) col = warm(c.rgb, q, 1.0); else { e = (q - vec2(bA.x + 64.0, bA.z)) / vec2(17.0, 2.4); if (dot(e, e) < 1.0 && za > bA.w - 0.012) col *= 0.62; } }
    // smoke over the tent, steam over the pot, the fire itself with its sparks
    for (int i = 0; i < 11; i++) { float fi = float(i), t = fract(time * 0.055 + fi / 11.0), h = t * 96.0; vec2 o = vec2(72.0 + 9.0 * sin(t * 5.0 + time * 0.22) * t + 30.0 * t * t, 274.0 - h); float R = 3.0 + 11.0 * t, d = length((q - o) / vec2(1.0, 0.8)) + 4.0 * (vn(q * 0.22 + vec2(fi * 3.0, time * 0.5)) - 0.5) * (1.0 + t * 2.0); if (d < R) col = mix(col, mix(vec3(0.78, 0.56, 0.60), vec3(0.22, 0.24, 0.36), nk) * (q.x < o.x ? 0.92 : 1.05), 0.17 * (1.0 - t) * (1.0 + step(d, R * 0.6))); }
    { vec2 d = vec2(q.x - ${FIRE48[0].toFixed(1)}, ${FIRE48[1].toFixed(1)} - q.y); if (abs(d.x) < 22.0 && d.y > -3.0 && d.y < 46.0) { float h = max(d.y, 0.0) / (27.0 + 3.0 * fl), n = vn(vec2(d.x * 0.21 + 5.0, d.y * 0.13 - time * 3.4)) * 0.65 + vn(vec2(d.x * 0.45, d.y * 0.30 - time * 5.6)) * 0.35, w = 9.0 * pow(max(0.0, 1.0 - h), 0.62) + 1.0, v = 1.0 - abs(d.x + sin(time * 4.1 + d.y * 0.21) * h * 3.4) / w - h * 0.42 + (n - 0.52) * 1.5; v *= step(d.y, 34.0); if (v > 0.10) col = v > 0.72 ? vec3(1.0, 0.95, 0.72) : v > 0.46 ? vec3(1.0, 0.78, 0.32) : v > 0.25 ? vec3(1.0, 0.50, 0.14) : vec3(0.80, 0.22, 0.08); }
      col += vec3(0.42, 0.17, 0.045) * fl * exp(-floor(length(d - vec2(0.0, 8.0)) / 4.0) * 4.0 / 24.0) * (0.35 + 0.75 * nk);
      for (int i = 0; i < 9; i++) { float fi = float(i), t = fract(time * (0.24 + 0.12 * h1(fi)) + h1(fi + 2.0)), k = floor(time * (0.24 + 0.12 * h1(fi)) + h1(fi + 2.0)); vec2 e = d - vec2((h1(fi + k) - 0.5) * 14.0 + sin(t * 9.0 + fi) * 4.0 + 10.0 * t * t, 12.0 + t * 76.0); e = floor(e * 2.0) * 0.5; if (e.x >= 0.0 && e.y >= 0.0 && e.x < 1.0 - 0.5 * step(0.5, t) && e.y < 1.0 - 0.5 * step(0.5, t)) col = mix(vec3(1.0, 0.82, 0.42), vec3(0.95, 0.34, 0.10), t); } }
  }
  if (dimB < 0.9) { float l = dot(col, vec3(0.3, 0.59, 0.11)); col = mix(vec3(l), col, 0.7) * vec3(0.34, 0.33, 0.44); }
  } else { L = vec2(0.0); q = p - rm.xy; q.y = q.y < 0.0 ? -0.5 - q.y : q.y; q.x = q.x < 0.0 ? -0.5 - q.x : q.x > 299.5 ? 599.5 - q.x : q.x; q.y = q.y > 649.5 ? 1299.5 - q.y : q.y; col = texture2D(tRm, (q + 0.25) / vec2(300.0, 650.0)).rgb; vec2 e = (p - vec2(res.x * 0.5, rm.w)) / vec2(46.0, 9.0); col *= 1.0 - 0.42 * step(dot(e, e), 1.0) * step(0.5, mode); }
  // ---- the companion beside him, then the hero; the fire warms the side it sees
  float op = step(rm.z, 0.5) * step(0.9, dimB); vec2 B = b - L; vec3 raw = col; float who = 0.0;
  if (op > 0.5 && mode > 0.5) { vec2 e = (B - vec2(170.0, 504.0)) / vec2(43.0, 5.5); if (dot(e, e) < 1.0 && go.z > 0.99) col *= 0.52; }
  if (op > 0.5 && bP.w > 0.5) { vec2 e = (B - vec2(bP.x + 88.0, bP.z)) / vec2(26.0, 3.4); if (dot(e, e) < 1.0) col *= 0.55; vec4 c = beast(B - bP.xy, vec4(0.0, 0.0, 176.0, 200.0), p, 0.55); if (c.a > 0.5) col = warm(c.rgb, B, 1.15); }
  ${cut('if (mode > 0.5 && mode < 1.5) { q = hw.w', '// sparks and petals').replace('(p + 0.25 - hw.xy) / hw.z', '(p + 0.25 - hw.xy - L * op) / hw.z').replace('if (a3 > 4.5) col = m3 / a3;', 'if (a3 > 4.5) { col = m3 / a3; who = 1.0; }').replace('if (a.a > 0.0) { col =', 'if (a.a > 0.0) { who = 1.0; col =').replace('(go.z < 1.0 || go.x + go.y > 0.0 ? 0.52 : 0.8)', '0.80')}
  if (op > 0.5 && who > 0.5) col = warm(col, B, 1.12);
  if (op > 0.5) {
    // ---- the grass nearest to us, seed heads by day, fireflies by night
    q = vec2(mir(b.x - floor(s * 3.1 + 0.5) + floor(1.2 * sin(time * 0.9 + b.y * 0.02) * smoothstep(620.0, 520.0, b.y) + 0.5)), b.y - floor(rise * 70.0) - ${Y('on')}); if (q.y >= 0.0 && q.y < ${CLFP.on[1]}.0) { vec2 z = vec2(1020.0, ${CLFP.on[1]}.0); vec4 c = texture2D(t_on, (q + 0.25) / z); if (c.a > 0.5) { col = mix(c.rgb, texture2D(t_on, (q + vec2(340.0, 0.0) + 0.25) / z).rgb, nk); col += texture2D(t_on, (q + vec2(680.0, 0.0) + 0.25) / z).rgb * fl * 0.6 * nk; } }
    for (int i = 0; i < 22; i++) { float fi = float(i), sp = 5.0 + 15.0 * h1(fi), t = time * sp + 400.0 * h1(fi + 9.0), k = floor(t / 400.0), h = h1(fi + 3.0), z = i < 6 ? 1.5 : 1.0; vec2 o = floor(vec2(mod(t, 400.0) - 30.0, 300.0 + 270.0 * h1(fi * 1.3 + k * 0.7) + 9.0 * sin(t * 0.045 + fi) + 4.0 * sin(t * 0.13 + fi * 2.0)) * 2.0) * 0.5, d = b - o; float gw = max(0.0, sin(time * (0.8 + h) + fi * 2.2)); if (d.x >= 0.0 && d.y >= 0.0 && d.x < z && d.y < z) col = mix(col, mix(vec3(1.0, 0.86, 0.60), vec3(1.0, 0.92, 0.46), nk), mix(0.75, gw, nk)); else if (nk > 0.5 && h > 0.4) { float e = length(d - z * 0.5); col += vec3(0.34, 0.26, 0.06) * step(e, 3.0) * gw * nk * 0.6; } }
    { vec2 e = (p - res * vec2(0.25, 0.22)) / (res * 0.5 * vec2(0.80, 0.70)); col *= 1.0 - 0.30 * smoothstep(0.55, 1.35, length(e)); }
  }
  float y = 1.0 - vUv.y; col = mix(col, vec3(0.045, 0.03, 0.08), smoothstep(0.76, 0.93, y) * 0.82 * dimB); col = mix(col, vec3(0.06, 0.045, 0.14), clamp((0.17 - y) / 0.17, 0.0, 1.0) * 0.45); col = mix(col, vec3(1.0, 0.95, 0.84), go.w); gl_FragColor = vec4(col * fade, 1.0);
}`; homeMat.needsUpdate = true;
})();
/* ---- the day: seconds of waiting → how far the night is, where sun and moon stand ---- */
function dayTick48(dt) {
  const D = DAY48, q = homeMat.uniforms; D.t = (D.t + dt) % D.T; const a = smooth(clamp((D.t - D.set[0]) / (D.set[1] - D.set[0]), 0, 1)), b = smooth(clamp((D.t - D.dawn[0]) / (D.dawn[1] - D.dawn[0]), 0, 1)), k = a * (1 - b); D.nk = k;
  const top = -HV.oy, mu = clamp((D.t - 62) / 80, 0, 1), my = Math.max(150, top + 113), z = Math.sin(mu * PI); q.nk.value = Math.round(k * 64) / 64; q.sun.value.set(216, Math.round(232 + 62 * Math.min(1, k * 1.5))); q.moon.value.set(Math.round(266 - 38 * Math.min(1, mu * 2.4)), Math.round(262 + (my - 262) * Math.min(1, z * 1.5)));
  const t = time; q.fl.value = 0.90 + 0.10 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) + 0.07 * Math.sin(t * 17.3) + 0.05 * Math.sin(t * 2.1);
}
/* ---- beasts: drawn small, each into its own cell, then set into the picture ---- */
// draw what is left visible without walking the whole world: only the shown things find their places anew
function rOnly48(cam) { const a = scene.matrixWorldAutoUpdate; scene.matrixWorldAutoUpdate = false; for (const o of scene.children) if (o.visible) o.updateMatrixWorld(); if (cam.parent) cam.updateMatrixWorld(); try { renderer.render(scene, cam); } finally { scene.matrixWorldAutoUpdate = a; } }
function pasOnly48(roots, fn) { const L = scene.children, bg = scene.background, hid = []; for (const o of L) { if (!o.visible || o.isLight || o.type === 'Object3D' || roots.includes(o)) continue; o.visible = false; hid.push(o); } scene.background = null; const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; try { fn(); } finally { renderer.shadowMap.autoUpdate = au; scene.background = bg; for (const o of hid) o.visible = true; } }
function pasDraw48(i, um, x, y, z, front) {   // cell i, um units to a metre; the camera looks from the side (front: from the road's end)
  const P = PAS48, c = P.cell[i], w = c[2] / um / 2, h = c[3] / um, m = P.cam; m.left = -w; m.right = w; m.bottom = -6 / um; m.top = h - 6 / um; m.near = 0.1; m.far = 60; if (front) { m.position.set(x, y, z - 20); m.rotation.set(0, PI, 0); } else { m.position.set(x + 20, y, z); m.rotation.set(0, PI / 2, 0); } m.updateProjectionMatrix(); m.updateMatrixWorld();
  P.R.viewport.set(c[0] * 4, 800 - (c[1] + c[3]) * 4, c[2] * 4, c[3] * 4); P.R.scissor.copy(P.R.viewport); P.R.scissorTest = true; renderer.setRenderTarget(P.R); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, false); rOnly48(m);
}
function pasTake48(k) { const R = hvGet(k); R.root.visible = false; return R; }
function pasNew48(near) {
  if (near) { const [k, um] = PASA48[PAS48.i++ % PASA48.length], l = PASL48[k === 'tilki' || k === 'tav' ? 1 + PAS48.i % 2 : PAS48.i % 2], s = PAS48.i % 2 ? 1 : -1; return { k, R: [pasTake48(k)], s, l, um: um * l.k, x: s > 0 ? -150 : 330, v: k === 'tav' || k === 'tilki' ? 34 : k === 'm' || k === 'd' ? 11 : 17, ph: 0, st: 0, stop: 90 + 130 * Math.random(), w: 3 + 3 * Math.random(), g: 0, up: 0, r: 0, sd: Math.random() }; }
  const j = PAS48.j++ % 4, sky = j % 2 === 0, s = PAS48.j % 3 ? 1 : -1, n = sky ? 3 : 4, ks = sky ? ['tur', 'tur', 'tur'] : ['doru', 'boz', 'yag', 'tay']; return { sky, s, R: ks.map(pasTake48), um: sky ? 7.5 : 7.2, x: s > 0 ? -140 : 340, y: sky ? 128 + 50 * Math.random() : 206, v: sky ? 15 : 21, ph: 0, n, r: 1, sd: 0 };
}
function pasEnd48(a) { for (const R of a.R) { R.root.rotation.set(0, 0, 0); hvPut(R); } }
function pasClear48() { const P = PAS48; if (P.A) { pasEnd48(P.A); P.A = null; } if (P.B) { pasEnd48(P.B); P.B = null; } homeMat.uniforms.bA.value.w = homeMat.uniforms.bB.value.w = 0; }
function pasTick48(dt, plain) {
  const P = PAS48, q = homeMat.uniforms; if (!P.R) { P.R = new THREE.WebGLRenderTarget(1216, 800, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(1216, 800) }); P.R.depthTexture.type = THREE.UnsignedIntType; P.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60); q.tB.value = P.R.texture; q.dB.value = P.R.depthTexture; }
  if (!plain || typeof hvGet !== 'function') { q.bP.value.w = 0; if (P.A || P.B) pasClear48(); return; }
  // someone crosses the road behind him: walks, stops, grazes, looks up, goes on
  if (!P.A && (P.wa -= dt) < 0) P.A = pasNew48(true);
  if (P.A) { const a = P.A, R = a.R[0], fast = a.v > 30; let v = 0;
    if (a.st === 0 || a.st === 2) { v = 1; if (a.st === 0 && (a.s > 0 ? a.x + 64 > a.stop : a.x + 64 < a.stop)) a.st = 1; } else { a.w -= dt; if (a.w < 0) a.st = 2; }
    a.r += (v - a.r) * Math.min(1, dt * 5); const gz = a.st === 1 && a.w > 1.1 ? 1 : 0; a.g += (gz - a.g) * Math.min(1, dt * 3); a.up += ((a.st === 1 && a.w <= 1.1 ? 1 : 0) - a.up) * Math.min(1, dt * 6); a.x += a.s * a.v * a.l.k * a.r * dt; a.ph += dt * a.r * (a.k === 'tav' ? 9 : fast ? 9.5 : R.t === 'l' ? 4.4 : 5.6);
    hvPose(R, a.ph, a.r * (fast ? 0.8 : 0.42), a.g, a.up, a.sd); R.root.position.set(0, 0, 0); R.root.rotation.y = (R.t === 'l' ? PI : 0) + (a.s > 0 ? 0 : PI) + a.s * 0.30; R.root.visible = true; pasOnly48([R.root], () => pasDraw48(1, a.um, 0, 0, 0, false)); R.root.visible = false;
    q.bA.value.set(Math.round(a.x * 2) / 2, a.l.y - 78, a.l.y, a.l.z / 255); if (a.x < -170 || a.x > 350) { pasEnd48(a); P.A = null; P.wa = 5 + 6 * Math.random(); q.bA.value.w = 0; } }
  // a herd in the valley, or cranes over it
  if (!P.B && (P.wb -= dt) < 0) P.B = pasNew48(false);
  if (P.B) { const a = P.B; a.x += a.s * a.v * dt; a.ph += dt * (a.sky ? 5.2 : 9.5); a.R.forEach((R, i) => { const o = a.sky ? [-(i ? 2.3 : 0) * a.s, i === 0 ? 5.2 : i === 1 ? 6.6 : 3.8] : [(i - 1.5) * 2.7 + 0.4 * Math.sin(time + i), 0]; hvPose(R, a.ph + i * 1.7, 1, 0, 0, i); R.root.position.set(0, o[1] + (a.sky ? 0.3 * Math.sin(time * 1.1 + i) : 0), -o[0]); R.root.rotation.y = a.s > 0 ? 0.12 : PI - 0.12; R.root.visible = true; });
    pasOnly48(a.R.map((R) => R.root), () => pasDraw48(2, a.um, 0, 0, 0, false)); for (const R of a.R) R.root.visible = false; q.bB.value.set(Math.round(a.x * 2) / 2, Math.round(a.sky ? a.y - 40 : a.y), 0, a.sky ? 2 : 1); if (a.x < -170 || a.x > 350) { pasEnd48(a); P.B = null; P.wb = 7 + 7 * Math.random(); q.bB.value.w = 0; } }
  // his companion
  const M = PETV.M, g = M && M.g; if (!g || HM41.go > 0.3) { q.bP.value.w = 0; return; }
  const fly = M.kind === 'bird' || !!M.b2 || M.kind === 'wisp', um = 108, ps = g.position, x0 = ps.x, y0 = ps.y, z0 = ps.z, ry = g.rotation.y, vs = g.visible; g.visible = true; ps.set(0, fly ? 1.12 + 0.06 * Math.sin(time * 1.6) : 0, 0); g.rotation.y = (M.kind === 'human' ? 0.25 : 0.30) + 0.10 * Math.sin(time * 0.4);
  pasOnly48([g], () => pasDraw48(0, um, 0, 0, 0, true)); ps.set(x0, y0, z0); g.rotation.y = ry; g.visible = vs; const px = Math.min(252, HV.w - HV.ox - 52); q.bP.value.set(px - 88, 497 - 194, 497, 1);
}
{ const f = renderFrame; renderFrame = function () { if (homeOn()) { const dt = Math.min(0.1, frameDt || 1 / 60); homeSize(); dayTick48(dt); pasTick48(dt, homePlain()); } else if (PAS48.A || PAS48.B) pasClear48(); const g = homeOn() && homePlain() && PETV.M && PETV.M.g, v = g && g.visible; if (g) g.visible = false; f(); if (g) g.visible = v; }; }
/* ---- he wears what he wears: with armour or a weapon on, the living body stands there in place of the painting ---- */
function wear48() { for (const k of ['silah', 'zirh', 'migfer', 'eldiven', 'bot', 'pelerin']) if (SAVE.eq && SAVE.eq[k] && ITEM[SAVE.eq[k]]) return true; return false; }
{ const f = homeHero; homeHero = function () { return wear48() ? null : f(); }; }
{ const f = heroSoon42; heroSoon42 = function () { return !wear48() && f(); }; }
function heroSpan() { const w = heroWin(); if (!w) return null; return homePlain() ? [hvY(SOL48 - 283 * S48), hvY(SOL48)] : w; }
function heroPut42(sh) {   // where he stands on the page that is open: crown and soles come to its window
  const v = homeMat.uniforms.hw.value; if (homePlain()) { if (!sh) { v.w = 0; return; } v.set(HV.ox + 170 - 128 * S48 - 4, HV.oy + SOL48 - (511 - HSPR.y) * S48, S48, 1); return; }
  const w = sh ? heroWin() : null; if (!w) { v.w = 0; return; } const k = HV.u / (fxc.height / H), z = clamp((w[1] - w[0]) / k / 283, 0.3, 1); v.set(Math.round((HV.w - HSPR.w * z) / 2 * 2) / 2, Math.round((w[1] / k - (511 - HSPR.y) * z) * 2) / 2, z, 1);
}
