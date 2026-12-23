/* ===== V38 · the start: a cliff over a valley at sundown, drawn pixel by pixel. Everything lies on one art grid (HV.u screen pixels each, 250 to
   340 across), so nothing blurs and nothing shimmers. Sheets come from Blender (art/v38/menubg.py, menupack.py): sky, three drifts of cloud, the far
   land with its fall and river, the giant, the ledge. The hero is a sheet of twelve wind frames (art/v38/herofr.py, herosheet.py); a hero without
   a sheet (the one the player made) is the 3D body brought onto the same grid with the same dark line.
   ASSET SLOT (menu scene): CLFP (sheets), HSHB (heroes), HMC (camera and light of the 3D body), homeMat (what moves) ===== */
const HMC = { fov: 2 * Math.atan(390 / 900) * 180 / Math.PI, y: 1.2, z: 4.5, face: -0.40, key: [-0.62, 0.50, 0.30], sun: 1.55, sky: 0.80, st: 0.075,
  pose: { torsoY: 0.16, neckY: 0.30, sL: -0.30, sLz: 0.36, eL: 1.12, sR: 0.10, sRz: -0.30, eR: 0.42 } };   // the left hand rests on the hilt, the feet stand apart
const HOME = { ok: 0, n: 0, out: 0, was: false, fl: 1, in: 0, T: {}, H: {}, act: 0 }, HV = { u: 4, w: 270, h: 585, ox: -35, oy: -35 };
const HSPR = { x: 49, y: 153, w: 256, h: 372, n: 12, fps: 7.5, waist: 212 };   // the sheet's place on the picture, frames, the row the breath parts
function homeTexOf(b64, cb) { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.premultiplyAlpha = false; t.flipY = false; t.needsUpdate = true; cb(t); }; im.src = 'data:image/webp;base64,' + b64; }
for (const k in CLFP) { HOME.n++; homeTexOf(CLFP[k][2], (t) => { HOME.T[k] = t; HOME.ok++; homeMat.uniforms['t_' + k].value = t; if (k[0] === 'c') t.wrapS = THREE.RepeatWrapping; }); }
function heroSheet(id) {   // the sheet of a hero in the dress he wears; the four last seen stay in memory
  if (!HSHB[id]) return null; const k = ofShown(id), key = id + ':' + k, q = HOME.H[key]; if (q) { q.at = time; return q.t || null; } const o = (HOME.H[key] = { t: null, at: time });
  homeTexOf(HSHB[id], (t) => { o.t = k ? sheetDress(t, id, OF_FX[OUTFITS[k].k]) : t; o.t.needsUpdate = true; const L = Object.keys(HOME.H); if (L.length > 4) { L.sort((a, b) => HOME.H[a].at - HOME.H[b].at); for (const n of L.slice(0, L.length - 4)) if (HOME.H[n].t) { HOME.H[n].t.dispose(); delete HOME.H[n]; } } }); return null;
}
function sheetDress(t, id, fx) {   // every colour of a cloth goes the way the 3D body's colour of that kind goes; skin, eyes and hair stay
  const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, c.width, c.height), a = D.data, keep = new Set(HSHK[id] || []), M = new Map(), R = {};
  for (let i = 0; i < a.length; i += 4) { const m = 255 - a[i + 3]; if (m > 31 || keep.has(m)) continue; const r = R[m] || (R[m] = [0, 0, 0, 0]), l = a[i] + a[i + 1] + a[i + 2]; if (l > 90) { r[0] += a[i]; r[1] += a[i + 1]; r[2] += a[i + 2]; r[3]++; } }
  for (const m in R) { const r = R[m], n = Math.max(1, r[3]); _ofc.setRGB(r[0] / n / 255, r[1] / n / 255, r[2] / n / 255); _ofc.getHSL(_ofh); const f = fx[ofRole(_ofh.h, _ofh.s, _ofh.l)]; R[m] = f ? [f, _ofh.l] : null; }   // what kind of stuff a material is: judged by its mean colour
  for (let i = 0; i < a.length; i += 4) {
    const m = 255 - a[i + 3], f = R[m]; if (m > 31 || !f) continue; const k = m << 24 | a[i] << 16 | a[i + 1] << 8 | a[i + 2]; let v = M.get(k);
    if (v === undefined) { _ofc.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255); _ofc.getHSL(_ofh); const h = _ofh.h, s = _ofh.s, l = _ofh.l, go = h >= 0.075 && h <= 0.16 && s > 0.40 && l > 0.30 ? fx.trim : f[0], q = l < 0.13 ? null : go(h, s, l); if (q) { _ofc.setHSL(wrap1(q[0]), clamp(q[1], 0, 1), clamp(lerp(l, q[2], 0.8), 0, 1)); v = Math.round(_ofc.r * 255) << 16 | Math.round(_ofc.g * 255) << 8 | Math.round(_ofc.b * 255); } else v = k & 0xffffff; M.set(k, v); }
    a[i] = v >> 16 & 255; a[i + 1] = v >> 8 & 255; a[i + 2] = v & 255;
  }
  const T = new THREE.DataTexture(new Uint8Array(a.buffer), c.width, c.height, THREE.RGBAFormat); T.minFilter = T.magFilter = THREE.NearestFilter; T.flipY = false; t.dispose(); return T;
}
const homeMat = (() => {
  const u = { res: { value: new THREE.Vector2(270, 585) }, off: { value: new THREE.Vector2(-35, -35) }, time: { value: 0 }, sway: { value: 0 }, rise: { value: 0 }, hf: { value: new THREE.Vector4(0, 0, 0, 0) }, hs: { value: new THREE.Vector4(HSPR.x, HSPR.y, HSPR.w, HSPR.h) }, tH: { value: null }, t3: { value: null }, d3: { value: null }, mode: { value: 0 }, dimB: { value: 1 }, fade: { value: 1 } }; for (const k in CLFP) u['t_' + k] = { value: null };
  const sz = (k) => 'vec2(' + CLFP[k][0] + '.0, ' + CLFP[k][1] + '.0)', at = (k) => { const a = CLF.at[k]; return Array.isArray(a) ? 'vec2(' + a[0] + '.0, ' + a[1] + '.0)' : 'vec2(0.0, ' + (a || 0) + '.0)'; };
  return new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform vec2 res, off; uniform float time, sway, rise, mode, dimB, fade; uniform vec4 hf, hs; uniform sampler2D tH, t3, d3, ${Object.keys(CLFP).map((k) => 't_' + k).join(', ')}; varying vec2 vUv;
float h1(float n){ return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec4 tx(sampler2D t, vec2 p, vec2 s){ if (p.y < 0.0 || p.y >= s.y || p.x < 0.0 || p.x >= s.x) return vec4(0.0); return texture2D(t, (p + 0.5) / s); }
float mir(float x){ return x < 0.0 ? -1.0 - x : x > 339.0 ? 679.0 - x : x; }   // screens wider than the picture see its edge mirrored
vec4 cl(sampler2D t, vec2 p, vec2 s, float y0, float sp){ p.x = mod(p.x + floor(time * sp), 512.0); p.y -= y0; return tx(t, p, s); }
vec4 b3(vec2 p){   // the 3D body, four samples to an art pixel
  vec2 r = res * 2.0; vec4 a = vec4(0.0); float n = 0.0, z = 0.0; for (int j = 0; j < 4; j++) { vec2 q = (p * 2.0 + vec2(mod(float(j), 2.0), floor(float(j) * 0.5)) + 0.5) / r; q.y = 1.0 - q.y; float d = texture2D(d3, q).r; if (d < 0.99999) { a.rgb += texture2D(t3, q).rgb; n += 1.0; z += d; } } return n < 2.0 ? vec4(0.0) : vec4(a.rgb / n, z / n);
}
vec3 step3(vec3 c, vec2 p){   // few tones: brightness goes in steps, dark leans to violet, light to gold
  c = 1.0 - exp(-max(c, 0.0) * 1.55); float l = dot(c, vec3(0.3, 0.59, 0.11)), k = 9.0, dth = (mod(p.x + p.y, 2.0) - 0.5) * 0.22, q = (floor(l * k + 0.5 + dth)) / k; c *= (q + 0.02) / max(l, 0.02); c = mix(vec3(q), c, 1.16); return clamp(c + (q - 0.45) * vec3(0.07, 0.02, -0.07) + vec3(0.012, 0.0, 0.03), 0.0, 1.0);
}
void main(){
  vec2 p = vec2(floor(vUv.x * res.x), res.y - 1.0 - floor(vUv.y * res.y)), b = p - off; float s = sway; vec3 col; vec2 q;
  // sky, stars, drifts of cloud
  q = vec2(mir(b.x), clamp(b.y - floor(rise * 6.0), 0.0, 319.0)); col = texture2D(t_sky, (q + 0.5) / ${sz('sky')}).rgb;
  if (b.y < 190.0) { vec2 qs = vec2(q.x, b.y), g = floor(qs / 13.0), o = qs - g * 13.0, a = floor(vec2(h2(g + 5.3), h2(g + 9.1)) * 12.0); float r = h2(g + 1.7); if (r > 0.60 && o == a) col += vec3(1.0, 0.92, 0.82) * (0.30 + 0.45 * r) * (0.55 + 0.45 * sin(time * (0.8 + 2.0 * r) + r * 50.0)) * smoothstep(200.0, 60.0, b.y); }
  vec4 c = cl(t_c1, vec2(b.x, b.y - floor(rise * 8.0)), ${sz('c1')}, ${CLF.at.c1}.0, 0.22); col = mix(col, c.rgb, step(0.5, c.a)); c = cl(t_c2, vec2(b.x, b.y - floor(rise * 10.0)), ${sz('c2')}, ${CLF.at.c2}.0, 0.5); col = mix(col, c.rgb, step(0.5, c.a)); c = cl(t_c3, vec2(b.x, b.y - floor(rise * 12.0)), ${sz('c3')}, ${CLF.at.c3}.0, 0.95); col = mix(col, c.rgb, step(0.5, c.a));
  // birds far off, wings beating, crossing the sun
  { float t = mod(time, 46.0) * 7.0; for (int i = 0; i < 11; i++) { float fi = float(i); vec2 o = vec2(-40.0 + t - abs(fi - 4.0) * 8.0 - 3.0 * h1(fi), 236.0 - t * 0.17 + (fi - 4.0) * 5.0 + 2.0 * sin(time * 0.7 + fi)); vec2 d = floor(b - o); float f = floor(mod(time * 5.0 + fi * 1.7, 3.0)), ax = abs(d.x), w = i < 6 ? 2.0 : 1.0; float y = f < 0.5 ? -ax : f < 1.5 ? (ax > 1.5 ? -1.0 : 0.0) - 0.0 : ax - 1.0; if (ax <= w && d.y == y) col = vec3(0.19, 0.10, 0.23); } }
  // the far land: its fall runs, its river glitters
  q = vec2(mir(b.x - floor(s * 0.6 + 0.5)), b.y - floor(rise * 16.0)); c = tx(t_far, q, ${sz('far')});
  if (c.a > 0.5) { vec3 m = tx(t_mk, q, ${sz('mk')}).rgb; col = c.rgb; if (m.r > 0.5) { float v = h2(vec2(q.x * 3.1, floor((q.y - time * 58.0 - 30.0 * h1(q.x)) / 7.0))); col = v > 0.72 ? col + vec3(0.20, 0.17, 0.16) : v < 0.30 ? col * 0.86 : col; } else if (m.g > 0.5) { float v = h2(vec2(floor(q.x / 3.0), q.y) + floor(time * 1.5 + h2(vec2(floor(q.x / 3.0), q.y)) * 7.0) * 0.37); if (v > 0.93) col = min(col + vec3(0.30, 0.22, 0.12), 1.0); else if (v < 0.10) col *= 0.93; }
    vec2 e = (q - vec2(${(320 - 40)}.0, 592.0)) / vec2(16.0, 9.0); float mi = exp(-dot(e, e)) * (0.6 + 0.4 * h2(floor(q / 2.0) + floor(time * 3.0))); if (mi > 0.42) col = mix(col, vec3(0.74, 0.62, 0.66), 0.35); }
  // the giant: his breath lifts chest and head by a row, his eye burns
  { float br = sin(time * 0.62); q = b - vec2(floor(s * 0.9 + 0.5), floor(rise * 22.0)) - ${at('giant')}; if (q.y < 96.0) q.y += br > 0.35 ? 1.0 : br < -0.75 ? -0.0 : 0.0; if (q.y < 34.0) q.x += sin(time * 0.21) > 0.55 ? 1.0 : 0.0; c = tx(t_giant, q, ${sz('giant')}); if (c.a > 0.5) col = c.rgb;
    float bl = fract(time / 5.7), eo = bl > 0.965 ? 0.0 : 0.72 + 0.28 * sin(time * 1.9); vec2 e = abs(q - vec2(EYEX, EYEY)); if (e.x <= 1.0 && e.y <= (eo > 0.0 ? 1.0 : 0.0)) col = eo > 0.0 ? mix(vec3(1.0, 0.62, 0.20), vec3(1.0, 0.95, 0.72), e.x + e.y < 0.5 ? 1.0 : 0.35 * eo) : vec3(0.20, 0.10, 0.14); else { float d = length(e); col += vec3(1.0, 0.45, 0.14) * exp(-d * 0.34) * 0.75 * eo * step(1.0, d); } }
  // a breath of mist lies in the valley
  { float y = b.y - 318.0, w = h2(vec2(floor((b.x + time * 2.2) / 9.0), 3.0)); float k = exp(-y * y / 900.0) * (0.11 + 0.05 * sin((b.x + time * 3.0) * 0.045) + 0.04 * sin((b.x - time * 1.7) * 0.021 + 2.0)); col = mix(col, vec3(0.86, 0.62, 0.58), floor(k * 16.0 + 0.5) / 16.0); }
  // the ledge we stand on: grass bows when a gust runs over it
  vec2 L = vec2(floor(s * 1.7 + 0.5), floor(rise * 46.0)); q = vec2(mir(b.x - L.x), b.y - L.y - ${CLF.at.ledge}.0); if (q.y >= 0.0) { vec2 z = ${sz('ledge')}; q.y = min(q.y, z.y - 1.0); float g = sin(time * 1.35 - q.x * 0.034 + q.y * 0.017), o = floor(max(0.0, g) * 2.4 * (0.6 + 0.4 * sin(q.y * 0.9 + time * 2.1)) + 0.35); vec2 r = vec2(clamp(q.x - o, 0.0, 339.0), q.y); float a = tx(t_mk, q + vec2(0.0, ${CLF.at.ledge}.0), ${sz('mk')}).b, a2 = tx(t_mk, r + vec2(0.0, ${CLF.at.ledge}.0), ${sz('mk')}).b; c = texture2D(t_ledge, ((a2 > 0.5 && (a > 0.5 || tx(t_ledge, q, z).a < 0.5) ? r : q) + 0.5) / z); if (c.a > 0.5) col = c.rgb * (1.0 + 0.10 * step(0.8, g) * a); }
  // the hero
  if (mode > 0.5 && mode < 1.5) { q = b - hs.xy - L; float up = hf.z; if (q.y < ${HSPR.waist}.0 && up > 0.0) q.y -= -0.0 - up + 0.0 > -0.5 ? 0.0 : -1.0; if (q.x >= 0.0 && q.y >= 0.0 && q.x < hs.z && q.y < hs.w) { c = texture2D(tH, (q + vec2(hf.x * hs.z, hf.y * hs.w) + 0.5) / vec2(hs.z * 4.0, hs.w * 3.0)); if (c.a > 0.5) col = c.rgb; } }
  else if (mode > 1.5) { q = p - L; vec4 a = b3(q), n0 = b3(q + vec2(1.0, 0.0)), n1 = b3(q - vec2(1.0, 0.0)), n2 = b3(q + vec2(0.0, 1.0)), n3 = b3(q - vec2(0.0, 1.0)); if (a.a > 0.0) { col = step3(a.rgb, p); float e = max(max(n0.a, n1.a), max(n2.a, n3.a)) - a.a, m = max(max(a.a - (n0.a > 0.0 ? n0.a : 1.0), a.a - (n1.a > 0.0 ? n1.a : 1.0)), max(a.a - (n2.a > 0.0 ? n2.a : 1.0), a.a - (n3.a > 0.0 ? n3.a : 1.0))); if (m > 0.0009) col *= vec3(0.60, 0.54, 0.64); if (n3.a == 0.0 || n1.a == 0.0) col = min(col * 1.18 + vec3(0.09, 0.05, 0.01), 1.0); } else if (n0.a + n1.a + n2.a + n3.a > 0.0) col = step3((n0.rgb * step(0.0001, n0.a) + n1.rgb * step(0.0001, n1.a) + n2.rgb * step(0.0001, n2.a) + n3.rgb * step(0.0001, n3.a)) / (step(0.0001, n0.a) + step(0.0001, n1.a) + step(0.0001, n2.a) + step(0.0001, n3.a)), p) * vec3(0.20, 0.15, 0.26) + vec3(0.05, 0.025, 0.08); }
  // sparks and petals on the wind
  for (int i = 0; i < 34; i++) { float fi = float(i), sp = 9.0 + 26.0 * h1(fi), t = time * sp + 400.0 * h1(fi + 9.0), k = floor(t / 400.0); vec2 o = floor(vec2(mod(t, 400.0) - 30.0, 170.0 + 440.0 * h1(fi * 1.3 + k * 0.7) + 9.0 * sin(t * 0.045 + fi) + 4.0 * sin(t * 0.13 + fi * 2.0))), d = b - o; float z = i < 5 ? 2.0 : 1.0; if (d.x >= 0.0 && d.y >= 0.0 && d.x < z && d.y < z) { float h = h1(fi + 3.0), a = 0.55 + 0.45 * sin(time * 3.0 + fi * 2.2); vec3 m = h < 0.35 ? vec3(1.0, 0.82, 0.46) : h < 0.6 ? vec3(1.0, 0.62, 0.34) : h < 0.85 ? vec3(0.93, 0.36, 0.32) : vec3(1.0, 0.94, 0.80); col = mix(col, m, h < 0.6 ? a : 0.9); } }
  float y = (p.y + 0.5) / res.y; col = mix(col, vec3(0.07, 0.04, 0.10), smoothstep(0.80, 0.96, y) * 0.62 * dimB); col = mix(col, vec3(0.086, 0.055, 0.17), clamp((0.17 - y) / 0.17, 0.0, 1.0) * 0.45); gl_FragColor = vec4(col * fade, 1.0);
}`.replace('EYEX', CLF.eye[0] + '.0').replace('EYEY', CLF.eye[1] + '.0') });
})();
const homeUp = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, a: { value: new THREE.Vector4() } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: 'uniform sampler2D t; uniform vec4 a; void main(){ vec2 p = floor(vec2(gl_FragCoord.x, a.y - gl_FragCoord.y) / a.x) + 0.5; gl_FragColor = vec4(texture2D(t, vec2(p.x / a.z, 1.0 - p.y / a.w)).rgb, 1.0); }' });   // each art pixel becomes a whole square of screen pixels
const homeOn = () => STATE === 'menu' && HOME.ok >= HOME.n;
function homeSize() {   // how large an art pixel is on this screen, and which part of the picture is seen
  const w = fxc.width, h = fxc.height, u = Math.max(1, Math.min(Math.round(w / 270), Math.floor(h / 505))), aw = Math.ceil(w / u), ah = Math.ceil(h / u); if (HV.u === u && HV.w === aw && HV.h === ah && HOME.R) return; HV.u = u; HV.w = aw; HV.h = ah; HV.ox = Math.round((aw - CLF.w) / 2); HV.oy = ah - 620;
  if (HOME.R) { HOME.R.dispose(); HOME.B.dispose(); HOME.B.depthTexture.dispose(); } HOME.R = new THREE.WebGLRenderTarget(aw, ah, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); HOME.B = new THREE.WebGLRenderTarget(aw * 2, ah * 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(aw * 2, ah * 2) }); HOME.B.depthTexture.type = THREE.UnsignedIntType; const q = homeMat.uniforms; q.res.value.set(aw, ah); q.t3.value = HOME.B.texture; q.d3.value = HOME.B.depthTexture; homeUp.uniforms.t.value = HOME.R.texture;
}
const hvY = (y) => (y + HV.oy) * HV.u / (fxc.height / H), hvYi = (v) => v * (fxc.height / H) / HV.u - HV.oy;   // picture row → page units, and back
const homePlain = () => uiPlain() && !UIX.yurt && !UIX.set;
function homeHero() { if (!homePlain() || meOn()) return null; const c = CHARS[SAVE.char || 0] || CHARS[0]; return heroSheet(c.id); }
function skyPaint() { if (homeOn()) return; skyPaint__h36(); }
const homeHid = [];
function homeBody() {   // the 3D body alone, twice the grid's size
  const pg = PETV.M && PETV.M.g, spr = HOME.spr, L = scene.children, bg = scene.background; homeHid.length = 0; for (const o of L) { if (!o.visible || o.isLight || o.type === 'Object3D' || o === pg || (o === RIG.root && !spr)) continue; o.visible = false; homeHid.push(o); }
  try { scene.background = null; renderer.setRenderTarget(HOME.B); renderer.setClearColor(0x000000, 0); renderer.clear(true, true, false); renderer.render(scene, camera); } finally { scene.background = bg; for (const o of homeHid) o.visible = true; }
}
function renderFrame() {
  if (!homeOn()) { HOME.in = 0; renderFrame__h36(); return; } homeSize(); const q = homeMat.uniforms, t = time % 5120, dt = frameDt || 1 / 60, sh = homeHero(); HOME.spr = !!sh; HOME.in = Math.min(1, HOME.in + dt / 1.7); const e = 1 - HOME.in, f = Math.floor(t * HSPR.fps) % HSPR.n;
  q.time.value = t; q.sway.value = 2.6 * Math.sin(t * 0.17); q.rise.value = HOME.rs === false ? 0 : e * e * e; q.fade.value = 1 - e * e * 0.0; q.off.value.set(HV.ox, HV.oy + (HOME.dy || 0)); q.dimB.value = homePlain() ? 1 : 0.6; q.hf.value.set(f % 4, Math.floor(f / 4), Math.sin(t * 1.5) > 0.25 ? 1 : 0, 0);
  const body = !sh && (heroWin() !== null), pet = !!(PETV.M && PETV.M.g && PETV.M.g.visible && homePlain()); q.tH.value = sh; q.mode.value = sh ? 1 : body ? 2 : 0; if (body) homeBody(); fsPass(homeMat, HOME.R); homeUp.uniforms.a.value.set(HV.u * glc.width / fxc.width, glc.height, HV.w, HV.h); fsPass(homeUp, null);
}
function menuFov() { return homeOn() ? HMC.fov : menuFov__h36(); }
function updateLighting() {
  updateLighting__h36(); const on = homeOn(); if (on !== HOME.was) { HOME.was = on; HOME.out = 1; } if (HOME.out > 0) { HOME.out = Math.max(0, HOME.out - (frameDt || 1 / 60) * 2.6); if (!on) postMat.uniforms.expo.value *= 1 - smooth(HOME.out); } if (!on) return;
  const K = HMC.key; SUN_DIR.set(K[0], K[1], K[2]).normalize(); sunL.color.setHex(0xffc890); sunL.intensity = HMC.sun * LI; hemi.color.setHex(0xb0a0e0); hemi.groundColor.setHex(0x8a5038); hemi.intensity = HMC.sky * LI; U.uRim.value.setHex(0xffb070).multiplyScalar(1.1); sunL.target.position.set(PL.x, 0, -2); sunL.position.copy(sunL.target.position).addScaledVector(SUN_DIR, 60); stabiliseShadow(); scene.fog.near = 200; scene.fog.far = 900;
}
// where the hero stands on a page, in units: from the crown of his helmet to his soles. The ledge follows his soles
function heroSpan() { const w = heroWin(); if (!w) return null; return homePlain() ? [hvY(228), hvY(511)] : w; }
function updateCamera(dt) {
  if (!homeOn()) { updateCamera__h36(dt); return; } homeSize(); updateCamera__v32(dt); camera.clearViewOffset(); camera.zoom = 1; camera.fov = HMC.fov; camera.position.set(0, HMC.y, -HMC.z); _look.set(0, HMC.y, 0); camera.rotation.set(0, PI, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const w = heroSpan() || [hvY(228), hvY(511)], pr = (y) => (1 - HWV.set(PL.x, y, 0).project(camera).y) * H / 2, a = pr(1.98), b = pr(0), z = (w[1] - w[0]) / (b - a), y = H / 2 + ((a + b) / 2 - H / 2) * z - (w[0] + w[1]) / 2, e = HWIN.on ? Math.min(1, dt * 11) : 1, dy = homePlain() ? 0 : Math.round(hvYi(w[1]) - 511); HWIN.z += (z - HWIN.z) * e; HWIN.y += (y - HWIN.y) * e; HWIN.on = true; HOME.dyf = (HOME.dyf || 0) + (dy - (HOME.dyf || 0)) * e; HOME.dy = Math.round(HOME.dyf); camera.zoom = HWIN.z; camera.setViewOffset(W, H, 0, HWIN.y, W, H); camera.updateProjectionMatrix();
}
// ---- the start page: the name above, one thing to press, the hero has the rest
const PXTC = new Map();
function artText(str, k, cols, o) {   // letters on the art grid, k art pixels to a font pixel: light above, gold below, a thick dark foot
  o = o || {}; const key = str + k + cols + (o.t || ''); let c = PXTC.get(key); if (c) return c; if (document.fonts && !document.fonts.check('8px "PxT"')) return null; const n = str.length, S = pxCv(n * 9 + 2, 14), s = S.getContext('2d', { willReadFrequently: true }); s.font = '8px "PxT"'; s.fillStyle = '#fff'; s.textBaseline = 'alphabetic'; let W_ = 0; for (const q of str) { s.clearRect(W_, 0, 40, 14); s.fillText(q, W_, 9); const P = s.getImageData(W_, 0, 9, 14).data; let a = 9, b = -1; for (let i = 0; i < 9 * 14; i++) if (P[i * 4 + 3] > 120) { a = Math.min(a, i % 9); b = Math.max(b, i % 9); } s.clearRect(W_, 0, 40, 14); if (b < 0) { W_ += 4; continue; } s.fillText(q, W_ - a, 9); W_ += b - a + 2; } W_--; const w = W_ * k + 6, h = 10 * k + 8; const D = s.getImageData(0, 0, S.width, 14).data, on = (i, j) => i >= 0 && j >= 0 && i < S.width && j < 14 && D[(j * S.width + i) * 4 + 3] > 120;
  c = pxCv(w, h + 6); const g = c.getContext('2d'), X = 2, Y = 2; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [0, o.sh || 3], [1, o.sh || 3], [-1, o.sh || 3]]) { g.fillStyle = '#2a0f22'; for (let j = 0; j < 12; j++) for (let i = 0; i < S.width; i++) if (on(i, j)) g.fillRect(X + i * k + dx, Y + j * k + dy, k, k); }
  const [a, b, d, e] = cols; for (let j = 0; j < 12; j++) for (let i = 0; i < S.width; i++) if (on(i, j)) for (let q = 0; q < k; q++) { const y = (j - 1) * k + q, t = y / (7 * k); g.fillStyle = t < 0.28 ? a : t < 0.55 ? b : t < 0.8 ? d : e; g.fillRect(X + i * k, Y + j * k + q, k, 1); if (q === 0 && !on(i, j - 1)) { g.fillStyle = '#fffdf0'; g.fillRect(X + i * k, Y + j * k, k, 1); } if (q === k - 1 && !on(i, j + 1)) { g.fillStyle = pxMix(e, '#5a1c1c', 0.4); g.fillRect(X + i * k, Y + j * k + q, k, 1); } }
  c.__w = W_ * k; PXTC.set(key, c); return c;
}
const GOLDC = ['#fff4c8', '#ffdc92', '#f8b45c', '#e88a3c'];
function artPut(c, cx, y, k) { if (!c) return; const u = auU() * (k || 1); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, snp(cx - (c.__w / 2 + 2) * u), snp(y), c.width * u, c.height * u); }
function drawLogo(cx, y, k) {
  const c = artText('PIXRUN', k, GOLDC), u = auU(); artPut(c, cx, y); if (!c) return; const w = c.__w * u, h = 10 * k * u, x = cx - w / 2, T = (time % 6) / 1.1; if (T < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = x + w * T; for (let j = 0; j < 7 * k; j++) { const q = snp(a - j * u * 0.6); ctx.fillStyle = 'rgba(255,240,190,0.0)'; } ctx.restore(); const i = Math.floor(time / 6) % 6, a2 = x + (i * 7.6 + 1) * k * u, b2 = y + 3 * u, s = Math.round(Math.sin(T * PI) * 3); ctx.fillStyle = '#fffbe0'; ctx.fillRect(snp(a2 - s * u), snp(b2), (2 * s + 1) * u, u); ctx.fillRect(snp(a2), snp(b2 - s * u), u, (2 * s + 1) * u); }
  if (HOME.in >= 0.9) { CHT.logo = { x, y, w, h }; CHT.logoT = time; }   // on its way down it lies over the two plates: no taps yet
}
function homeL() { const u = auU(), s = H < 640, kb = H - NAVH - (s ? 5 : 9) * u - 46 * u; return { kb, kh: 46 * u, kw: 164 * u, ty: 9 * u, ly: (s ? 44 : 56) * u, lk: Math.max(2, Math.min(5, Math.floor(W * 0.84 / u / 46))) }; }
function roundB(x, y0, dn, ic, t, id, dot) { const u = auU(), y = y0 + dn, p = upK(id) > 0, s = 32 * u; skn(p ? 'B' : 'T', x, y + (p ? u : 0), s, s); uic(ic, x + s / 2, y + s / 2 + (p ? u : 0), s * 0.29, '#ffe2a0'); ut(t, x + s / 2, y + s + 2 * u, 12, '#ffe9bf', 'c', '#1c0a12'); if (dot) udot(x + s - 3 * u, y + 3 * u); BTNS.push({ x: x - 5 * u, y: y0 - 5 * u, w: s + 10 * u, h: s + 17 * u, id }); }
function menu35() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'uiNone' }); const Q = homeL(), u = auU(), v = lvOf(SAVE.xp), e = Math.pow(1 - Math.min(1, HOME.in * 1.25), 3), a0 = ctx.globalAlpha, up = -e * 60 * u, dn = e * 90 * u;
  BTNS.push({ x: W * 0.2, y: hvY(225), w: W * 0.6, h: Q.kb - hvY(225) - 6, id: 'chNext' }); drawLogo(W / 2, Q.ly + up, Q.lk);
  { const t = 'Seviye ' + v.L, w = Math.max(70 * u, uiW(t, 14) + 18 * u), p = upK('prOpen') > 0, h = 24 * u; skn(p ? 'r' : 'T', 9 * u, Q.ty + up, w, h); ut(t, 9 * u + w / 2, Q.ty + up + h / 2 - 5.6, 14, '#ffeecb', 'c', '#1c0a12'); BTNS.push({ x: 0, y: 0, w: w + 18 * u, h: Q.ty + h + 6 * u, id: 'prOpen' }); }
  { const t = fmtInt(SAVE.coins), w = Math.max(66 * u, uiW(t, 14) + 32 * u), h = 24 * u, x = W - 9 * u - w; skn('T', x, Q.ty + up, w, h); ut(t, x + w - 8 * u, Q.ty + up + h / 2 - 5.6, 14, '#ffe08a', 'r', '#1c0a12'); pxCoin(x + 8 * u, Q.ty + up + h / 2 - 7.5, 15); BTNS.push({ x: x - 6 * u, y: 0, w: w + 15 * u, h: Q.ty + h + 6 * u, id: 'shOpen' }); }
  if (HOME.nmT > 0) { HOME.nmT -= frameDt || 1 / 60; const me = meOn(), ch = CHARS[SAVE.char || 0] || CHARS[0], n = me ? SAVE.me.name || 'SENİN KAHRAMANIN' : ch.name, px = fitPx(n, 21, W - 60), y = Q.kb - 40 * u; ctx.globalAlpha = a0 * Math.min(1, HOME.nmT * 3); ut(n, W / 2, y, px, '#ffe9bf', 'c', '#1c0a12', true); if (!me) ut(cas(ch.sub.replace(' - ', ' · ')), W / 2, y + 12 * u, 14, '#ffd9a0', 'c', '#1c0a12'); ctx.globalAlpha = a0; }
  { const p = upK('uiRun') > 0, x = W / 2 - 82 * u, y = Q.kb + dn + (p ? u : 0), gl = 0.5 + 0.5 * Math.sin(time * 2.2); pxGlow(W / 2, y + 22 * u, 110 * u, '#ff9040', 0.20 + 0.14 * gl, 0.42); if (!ui3('kos', x, y)) skn('B', x, y, 164 * u, 44 * u); artPut(artText('KOŞ!', 3, p ? ['#ffffff', '#ffffff', '#ffe9b0', '#ffc868'] : ['#fff8dc', '#ffe9b0', '#ffcc74', '#f4a850'], { sh: 2, t: 'k' }), W / 2, y + 8.5 * u);
    const T = (time % 4.2) / 0.8; if (T < 1) { ctx.save(); ctx.beginPath(); ctx.rect(snp(x + 17 * u), snp(y + 8 * u), 130 * u, 27 * u); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,150,0.20)'; const a = x + (T * 190 - 20) * u; for (let j = 0; j < 27; j++) ctx.fillRect(snp(a - j * 0.6 * u), snp(y + (8 + j) * u), 16 * u, u); ctx.restore(); } BTNS.push({ x: x + 6 * u, y: Q.kb - 4 * u, w: 152 * u, h: 52 * u, id: 'uiRun' }); }
  const sx = (W / 2 - 82 * u - 32 * u) / 2; roundB(Math.max(4 * u, sx), Q.kb + u, dn, 'map', 'Hikâye', 'stOpen'); roundB(Math.min(W - 36 * u, W - sx - 32 * u), Q.kb + u, dn, 'star', 'Serbest', 'frOpen', uiNew('frOpen')); navBar('r');
}

function heroWin() { if (STATE !== 'menu' || CHO.on || DEVI.open) return null; if (EQUI.open && HUB.tab === 'eq') { const cs = Math.min(56, (H - NAVH - 330) / 7.4); return [104, 82 + 4 * (cs + 9) - 30]; } if (SHOP.open && SHOP.tab === 3) return [104, H - NAVH - wearH() - 8]; if (CRE.open) { const rh = clamp((H * 0.52 - 96) / CRE_ROWS.length, 22, 29); return [56, H - 92 - CRE_ROWS.length * rh - 8]; } if (homePlain()) return [hvY(228), hvY(511)]; return null; }
