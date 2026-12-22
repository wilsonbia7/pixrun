/* ===== V37 · the menu's place: a camp at night. Two pictures from Blender (art/oba.py): the night, and the fire's light on it. They are added
   here with a slow breath, on the grid of art pixels, and the living things are painted over them: stars, moon, thin cloud, flames, sparks,
   smoke, fireflies. The game's camera stands where Blender's stood, so the hero's boots are on the painted rug at any zoom or shift.
   ASSET SLOT (menu scene): OBAP (pictures), HMC (camera, light), homeMat (sky, fire) ===== */
const HMC = { fov: 2 * Math.atan(390 / OBAP.m.f) * 180 / Math.PI, y: OBAP.m.cy, z: OBAP.m.cz, face: -0.40, key: [0.84, 0.40, -0.36], sun: 1.35, sky: 0.62, st: 0.075,
  pose: { torsoY: 0.16, neckY: 0.30, sL: -0.30, sLz: 0.36, eL: 1.12, sR: 0.10, sRz: -0.30, eR: 0.42 } };   // the left hand rests on the hilt, the feet stand apart
const HOME = { ok: 0, out: 0, was: false, t: {}, sh: null, keep: null, fl: 1, x: 0 };
function homeTex(k, b64) {
  const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.premultiplyAlpha = false; t.needsUpdate = true; HOME.t[k] = t; HOME.ok++; homeMat.uniforms[k].value = t; }; im.src = 'data:image/webp;base64,' + b64;
}
const homeMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
  uniforms: { tN: { value: null }, tF: { value: null }, res: { value: new THREE.Vector2(360, 780) }, mp: { value: new THREE.Vector4() }, time: { value: 0 }, fl: { value: 1 }, ok: { value: 0 }, fire: { value: new THREE.Vector3(...OBAP.m.fire) }, roof: { value: OBAP.m.roof.map((r) => new THREE.Vector3(...r)) }, ft: { value: new THREE.Vector3(0, 640, 200) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `#define PW ${OBAP.m.w.toFixed(1)}
uniform sampler2D tN; uniform sampler2D tF; uniform vec2 res; uniform vec4 mp; uniform float time; uniform float fl; uniform float ok; uniform vec3 fire; uniform vec3 roof[3]; uniform vec3 ft; varying vec2 vUv;
float h1(float n){ return fract(sin(n * 127.1 + 3.7) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + 1.0), f.x), f.y); }
float fbm(vec2 p){ return vn(p) * 0.52 + vn(p * 2.03 + 7.1) * 0.28 + vn(p * 4.1 + 3.3) * 0.14 + vn(p * 8.3 + 1.7) * 0.06; }
void main(){
  vec2 s = vec2(floor(vUv.x * res.x) + 0.5, res.y - floor(vUv.y * res.y) - 0.5), q = mp.xy + mp.zw * s; float px = mp.z, gA = 0.0;   // q: picture pixels, from its upper left corner
  // the sky
  float up = clamp((400.0 - q.y) / 400.0, 0.0, 1.0); vec3 sky = mix(vec3(0.44, 0.31, 0.50), vec3(0.18, 0.19, 0.43), smoothstep(0.0, 0.36, up)); sky = mix(sky, vec3(0.055, 0.065, 0.19), smoothstep(0.26, 0.95, up));
  vec2 mo = vec2(398.0, 262.0); float md = length(q - mo); sky += vec3(0.30, 0.34, 0.52) * (exp(-md / 34.0) * 0.55 + exp(-md / 120.0) * 0.30);
  float bd = fbm(vec2((q.x + q.y * 0.9) * 0.010, (q.y - q.x * 0.62) * 0.022)), mw = exp(-pow((q.y - 250.0 + (q.x - 300.0) * 0.62) / 78.0, 2.0)) * smoothstep(0.12, 0.5, up); sky += vec3(0.16, 0.15, 0.30) * mw * smoothstep(0.32, 0.75, bd) * 0.9;
  for (int j = 0; j < 3; j++) { float fj = float(j), c = j == 0 ? 9.0 : j == 1 ? 17.0 : 41.0; vec2 p = floor(q / 1.0), g = floor(p / c), o = p - g * c; float r = h2(g + fj * 31.7); if (r > (j == 0 ? 0.72 - 0.5 * mw : j == 1 ? 0.62 : 0.52)) { vec2 a = floor(vec2(h2(g + 5.3 + fj), h2(g + 9.1 + fj)) * (c - 4.0)) + 2.0, e = abs(o - a); float tw = 0.72 + 0.28 * sin(time * (0.7 + 1.6 * r) + r * 40.0), b = j == 0 ? 0.26 : j == 1 ? 0.6 : 1.0; float d = max(e.x, e.y); vec3 sc = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.86, 0.66), step(0.72, h2(g + 2.0))); float hit = step(d, px * 0.5); if (j == 2) hit = max(hit, step(min(e.x, e.y), px * 0.5) * step(d, px * 1.6) * 0.42); sky += sc * hit * b * tw * smoothstep(0.03, 0.35, up) * step(30.0, md); if (j == 2) gA = max(gA, hit * 0.25 * tw); } }
  { float k = floor(time / 13.0), t = fract(time / 13.0) * 13.0; if (t < 0.7) { vec2 a = vec2(170.0 + 260.0 * h1(k), 130.0 + 70.0 * h1(k + 4.0)), d = normalize(vec2(-1.0, 0.42)), r = q - a - d * t * 210.0; float l = dot(r, d), w = abs(dot(r, vec2(-d.y, d.x))); if (l < 0.0 && l > -46.0 && w < px * 0.7) sky += vec3(0.8, 0.86, 1.0) * (1.0 + l / 46.0) * sin(t / 0.7 * 3.14159); } }
  if (md < 23.0) { vec2 m = (floor(q) - mo) / 22.0; float r = length(m); if (r < 1.0) { float cr = smoothstep(0.50, 0.56, fbm(m * 2.3 + 11.0)), lm = dot(m, vec2(-0.5, -0.45)); vec3 c = mix(vec3(1.0, 0.95, 0.83), vec3(0.80, 0.79, 0.84), cr); c *= 0.94 + 0.16 * lm; sky = c; gA = 0.42; } }
  for (int j = 0; j < 2; j++) { float fj = float(j); vec2 p = vec2(q.x + time * (0.9 + 0.7 * fj) + 700.0 * fj, q.y - (j == 0 ? 330.0 : 262.0)); float e = fbm(vec2(p.x * 0.011, p.y * 0.055 + 3.0 * fj)), d = e - 0.50 - abs(p.y) / (j == 0 ? 130.0 : 110.0); if (d > 0.0) { float ed = fbm(vec2(p.x * 0.011, (p.y - 5.0) * 0.055 + 3.0 * fj)) - e, nm = exp(-md / 130.0); vec3 c = mix(vec3(0.30, 0.27, 0.48), vec3(0.62, 0.62, 0.84), step(ed, -0.006) * (0.35 + 0.65 * nm)); sky = mix(sky, c, (d > 0.05 ? 0.62 : 0.34) * (0.5 + 0.5 * nm + 0.2)); gA *= 0.4; } }
  // the camp: night and firelight, added as light is
  vec2 uv = vec2((q.x - 300.0) / PW + 0.5, 1.0 - q.y / 960.0); vec4 n = texture2D(tN, uv); vec3 f = texture2D(tF, uv).rgb; vec3 l = pow(f, vec3(2.2)); float a = step(0.5, n.a) * ok;
  float lf = dot(f, vec3(0.3, 0.6, 0.1)); vec3 c = pow(n.rgb, vec3(2.2)) * 1.25 + l * 1.45 * fl; c = pow(1.0 - exp(-c * 1.25), vec3(0.4545)) * mix(vec3(1.0), vec3(0.90, 0.60, 0.30), smoothstep(0.62, 0.96, lf));   // bright things roll off, they do not go flat
  vec2 e2 = (q - ft.xy) / vec2(ft.z * 0.30, ft.z * 0.062); c *= 1.0 - 0.55 * exp(-dot(e2, e2) * 1.5);   // the hero's weight on the rug
  vec3 col = mix(sky, c, a); gA = mix(gA, smoothstep(0.62, 0.95, lf) * 0.55, a); float ox = max(abs(q.x - 300.0) - PW * 0.5 + 70.0, 0.0), oy = max(q.y - 958.0, 0.0);
  // smoke from the roof rings and over the fire
  for (int j = 0; j < 4; j++) { vec3 r = j < 3 ? roof[j] : vec3(fire.xy - vec2(0.0, fire.z * 0.66), fire.z); float u = (r.y - q.y) / r.z; if (u < 0.0 || u > 3.4) continue; float x = (q.x - r.x) / r.z - 0.10 * u * u - (vn(vec2(u * 1.7 - time * 0.22, float(j) * 9.0)) - 0.5) * 0.5 * u, w = 0.09 + 0.17 * u; float d = fbm(vec2(x * 3.2 + float(j) * 5.0, u * 2.1 - time * 0.34)) * (1.0 - smoothstep(0.35, 1.0, abs(x) / w)) * smoothstep(0.0, 0.25, u) * (1.0 - smoothstep(1.0, 3.4, u)); float k = d > 0.40 ? 0.30 : d > 0.26 ? 0.17 : d > 0.15 ? 0.08 : 0.0; col = mix(col, mix(vec3(0.50, 0.49, 0.66), vec3(0.86, 0.58, 0.42), exp(-u * 1.5) * (j < 3 ? 0.4 : 0.8)), k); }
  // the fire: tongues of hard-edged colour, a glow, sparks
  { vec2 p = (floor(q) + 0.5 - fire.xy) / fire.z; p.y = -p.y; float gd = length(p - vec2(0.0, 0.28)); col += vec3(1.0, 0.42, 0.14) * (exp(-gd * 3.4) * 0.30 + exp(-gd * 1.2) * 0.12) * fl;
    if (p.y > -0.06 && p.y < 1.0 && abs(p.x) < 0.5) { float t = time * 1.1, v = 0.0, w2 = vn(vec2(p.x * 11.0, p.y * 7.0 - t * 4.6)) - 0.5;   // five tongues, each with its own height and sway, the middle one tallest
      for (int k = 0; k < 5; k++) { float fk = float(k), u = fk - 2.0, a = 1.0 - abs(u) * 0.27, hg = (0.74 * a + 0.05) * (0.80 + 0.20 * sin(t * (2.1 + fk * 0.53) + fk * 2.4) * sin(t * 1.3 + fk)), h = p.y / hg; if (h > 1.0) continue; float sw = u * 0.075 * (1.0 - 0.75 * max(h, 0.0)) + 0.10 * h * h * sin(t * 2.6 + fk * 1.7 - h * 2.6) + w2 * 0.05 * h, wd = (0.050 + 0.055 * a) * pow(max(1.0 - h, 0.0), 0.72) * smoothstep(-0.10, 0.10, h) * (1.0 + 0.35 * sin(3.14159 * clamp(h * 1.6, 0.0, 1.0))); v = max(v, (1.0 - abs(p.x - sw) / max(wd, 0.001)) * (1.0 - 0.62 * max(h, 0.0)) * (0.72 + 0.28 * a)); }
      if (v > 0.0) { vec3 fc = v < 0.13 ? vec3(0.80, 0.18, 0.08) : v < 0.32 ? vec3(0.98, 0.42, 0.10) : v < 0.60 ? vec3(1.0, 0.68, 0.22) : vec3(1.0, 0.92, 0.62); col = mix(col, fc, v < 0.13 ? 0.78 : 0.96); gA = max(gA, 0.72); } }
    for (int i = 0; i < 12; i++) { float fi = float(i), sp = 0.16 + 0.12 * h1(fi), t = fract(time * sp + h1(fi + 20.0)), k = floor(time * sp + h1(fi + 20.0)); vec2 o = vec2((h1(fi * 3.0 + k) - 0.5) * 0.42 + sin(t * 7.0 + fi * 2.0) * 0.12 + t * t * 0.5 * (h1(fi + k * 1.7) - 0.3), 0.25 + 2.1 * t) * fire.z, d = abs(floor(q) - floor(vec2(fire.x + o.x, fire.y - o.y))); if (max(d.x, d.y) < px * 0.6) { col = mix(vec3(1.0, 0.86, 0.5), vec3(1.0, 0.40, 0.12), t); gA = max(gA, 0.8 * (1.0 - t)); } } }
  // fireflies over the grass
  for (int i = 0; i < 9; i++) { float fi = float(i), t = time * (0.10 + 0.05 * h1(fi)) + fi * 7.0; vec2 o = vec2(70.0 + 460.0 * h1(fi + 3.0) + 34.0 * sin(t * 1.7 + fi), 500.0 + 70.0 * h1(fi + 8.0) + 16.0 * sin(t * 2.9 + fi * 2.0)); if (i > 4) o.y += 190.0; float b = smoothstep(0.25, 0.9, sin(t * 6.0 + fi * 1.3)); vec2 d = abs(floor(q) - floor(o)); if (max(d.x, d.y) < px * 0.6) { col = mix(col, vec3(0.98, 0.93, 0.52), b); gA = max(gA, 0.6 * b); } else col += vec3(0.30, 0.27, 0.10) * exp(-dot(d, d) / 26.0) * b * 0.5; }
  col = mix(col, vec3(0.03, 0.035, 0.09), smoothstep(0.0, 70.0, ox) * max(a, step(400.0, q.y))); col = mix(col, vec3(0.03, 0.05, 0.075), step(0.5, oy)); gl_FragColor = vec4(col, gA);
}` });
homeTex('tN', OBAP.n); homeTex('tF', OBAP.f);
const homeOn = () => STATE === 'menu' && HOME.ok > 1;
function homeMap() {   // where each screen pixel falls in the picture, whatever zoom and shift the page asked for
  const P = camera.projectionMatrix.elements, f = OBAP.m.f, x0 = (-1 + P[8]) / P[0], y0 = (1 + P[9]) / P[5]; homeMat.uniforms.mp.value.set(300 + f * (x0 + camera.position.x * 0), OBAP.m.up - f * y0, f * 2 / P[0] / W, f * 2 / P[5] / H);
}
function skyPaint() {
  if (!homeOn()) { skyPaint__h36(); return; } const u = homeMat.uniforms, t = time; homeMap(); u.res.value.set(W, H); u.time.value = t % 5200; u.ok.value = 1;
  HOME.fl = 0.97 + 0.045 * Math.sin(t * 2.3) * Math.sin(t * 0.83 + 1) + 0.03 * Math.sin(t * 5.1 + 2 * Math.sin(t * 0.7)); u.fl.value = HOME.fl; u.ft.value.x = 300 - PL.x * 200; fsPass(homeMat, SKR); for (const f of FAR) if (f) for (const q of f.bands) q.visible = false; for (const c of CLOUDS) c.visible = false;
}
function homeShade() {   // the hero's shadow falls on the painted ground: darkens it, leaves depth and glow alone
  const m = new THREE.ShadowMaterial({ opacity: 0.5, color: 0x0a0818, depthWrite: false }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; m.fog = false; const o = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.4).rotateX(-PI / 2), m); o.position.set(0, 0.006, 0.2); o.receiveShadow = true; o.renderOrder = -9000; o.visible = false; scene.add(o); return o;
}
const homeHid = [];
function renderFrame() {
  const on = homeOn(); if (on && !HOME.sh) HOME.sh = homeShade(); if (HOME.sh) HOME.sh.visible = on; if (!on) { renderFrame__h36(); return; }
  const pg = PETV.M && PETV.M.g, L = scene.children; homeHid.length = 0; for (let i = 0; i < L.length; i++) { const o = L[i]; if (!o.visible || o === RIG.root || o === pg || o === HOME.sh || o === skyQuad || o.isLight || o.type === 'Object3D') continue; if (o.isMesh && !o.isInstancedMesh && o !== LANPOOL && o !== glEyes && o.position.y > -50) continue; o.visible = false; homeHid.push(o); }
  try { renderFrame__h36(); } finally { for (const o of homeHid) o.visible = true; }
}
function menuFov() { return homeOn() ? HMC.fov : menuFov__h36(); }
function updateLighting() {
  updateLighting__h36(); const on = homeOn(), u = postMat.uniforms; if (on !== HOME.was) { HOME.was = on; HOME.out = 1; } if (HOME.out > 0) { HOME.out = Math.max(0, HOME.out - (frameDt || 1 / 60) * 2.6); u.expo.value *= 1 - smooth(HOME.out); }
  u.lutK.value = on ? 0.1 : 0.75; u.gradeK.value = on ? 0.12 : 0.4; u.hiK.value = PXK.hi * (on ? 0.35 : 1); if (!on) return;
  const K = HMC.key, f = HOME.fl; SUN_DIR.set(K[0], K[1], K[2]).normalize(); sunL.color.setHex(0xffb078); sunL.intensity = HMC.sun * f * LI; hemi.color.setHex(0x8ea2ea); hemi.groundColor.setHex(0x6a3c28); hemi.intensity = HMC.sky * LI; U.uRim.value.setHex(0x9fb6ff).multiplyScalar(0.85);
  sunL.target.position.set(PL.x, 0, -2); sunL.position.copy(sunL.target.position).addScaledVector(SUN_DIR, 60); stabiliseShadow(); scene.fog.near = 200; scene.fog.far = 900; u.shTint.value.set(0.92, 0.95, 1.10); u.liTint.value.set(1.05, 1.0, 0.93); u.nightF.value = 0.6; u.liftCol.value.multiplyScalar(0.6);
}
function updateCamera(dt) {
  if (!homeOn()) { updateCamera__h36(dt); return; }
  updateCamera__v32(dt); camera.clearViewOffset(); camera.zoom = 1; camera.fov = HMC.fov; camera.position.set(0, HMC.y, -HMC.z); _look.set(0, HMC.y, 0); camera.rotation.set(0, PI, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const w = heroWin() || [H * 0.3, H * 0.72], pr = (y) => (1 - HWV.set(PL.x, y, 0).project(camera).y) * H / 2, a = pr(2.12), b = pr(-0.04), z = Math.max(W / (OBAP.m.w + 160), Math.min(1.25, (w[1] - w[0]) / (b - a))), y = H / 2 + ((a + b) / 2 - H / 2) * z - (w[0] + w[1]) / 2, e = HWIN.on ? Math.min(1, dt * 11) : 1; HWIN.z += (z - HWIN.z) * e; HWIN.y += (y - HWIN.y) * e; HWIN.on = true; camera.zoom = HWIN.z; camera.setViewOffset(W, H, 0, HWIN.y, W, H); camera.updateProjectionMatrix();
}
// ---- pictures of AYARLAR: a note, a horn that speaks, a phone that shakes, a camera
UII.note = (g) => { g.moveTo(-0.22, 0.56); g.arc(-0.48, 0.56, 0.26, 0, 5.2); g.lineTo(-0.36, -0.72); g.lineTo(0.76, -0.94); g.lineTo(0.76, 0.42); g.arc(0.5, 0.42, 0.26, 0, 5.2); g.lineTo(0.62, -0.5); g.lineTo(-0.22, -0.34); g.closePath(); };
UII.spk = (g) => { g.moveTo(-0.92, -0.3); g.lineTo(-0.56, -0.3); g.lineTo(-0.1, -0.74); g.lineTo(-0.1, 0.74); g.lineTo(-0.56, 0.3); g.lineTo(-0.92, 0.3); g.closePath(); for (const r of [0.5, 0.88]) { g.moveTo(0.04 + r * Math.cos(-0.8), r * Math.sin(-0.8)); g.arc(0.04, 0, r, -0.8, 0.8); g.arc(0.04, 0, r - 0.17, 0.8, -0.8, true); g.closePath(); } };
UII.vib = (g) => { g.rect(-0.38, -0.8, 0.76, 1.6); g.rect(-0.22, -0.58, 0.44, 0.98); for (const s of [-1, 1]) { g.rect(s * 0.62 - 0.075, -0.42, 0.15, 0.84); g.rect(s * 0.9 - 0.075, -0.2, 0.15, 0.4); } };
UII.cam = (g) => { g.moveTo(-0.92, -0.4); g.lineTo(-0.42, -0.4); g.lineTo(-0.26, -0.68); g.lineTo(0.26, -0.68); g.lineTo(0.42, -0.4); g.lineTo(0.92, -0.4); g.lineTo(0.92, 0.68); g.lineTo(-0.92, 0.68); g.closePath(); g.moveTo(0.4, 0.13); g.arc(0, 0.13, 0.4, 0, PI * 2); g.moveTo(0.21, 0.13); g.arc(0, 0.13, 0.21, 0, PI * 2); };
