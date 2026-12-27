/* ===================== V42 · THE BEST PICTURE =====================
   The grid is twice as fine (540 columns on a 1080 screen), the world's pictures are drawn at twice the detail (art/v42), and the look is built of solid patches:
   no dots anywhere, bands instead of blends, a thicker line round what is near, shadows that lean to violet and teal. Lamps, fire and blows throw their light on
   the runner, the road and the trees.
   ASSET SLOT (look 42): HUE42 the air of the land, LMP42 the lamps ===== */
const HUE42 = [   // top, middle and foot of the sky, the key light, the light of the sky and of the ground, the haze, what glows; clouds: feet, bodies, light, heads; how much of the night is always there
  { top: 0x2a4f9c, mid: 0x4fb3c4, hor: 0xffd0a0, sun: 0xffe0b0, sky: 0xa8b8ff, gnd: 0x7a6a78, fog: 0xa8d0c8, glow: 0xffa070, cl: [0x45428f, 0x856ba8, 0xfaa88a, 0xffe6ad], n: 0 },      // forest: a clear evening
  { top: 0x1d4a58, mid: 0x5a9a78, hor: 0xecdf8c, sun: 0xf8eaa0, sky: 0x9cc8c0, gnd: 0x66704c, fog: 0x9cbc8c, glow: 0xe8d060, cl: [0x2c5a5c, 0x5e8c70, 0xc0c078, 0xf6ecb0], n: 0 },      // swamp: warm haze over still water
  { top: 0x35307c, mid: 0xb0608c, hor: 0xffb468, sun: 0xffcc88, sky: 0xb4a4ec, gnd: 0x80605c, fog: 0xe4aa84, glow: 0xff9440, cl: [0x4a3478, 0x98507c, 0xf08858, 0xffd890], n: 0.1 },    // clock tower: copper dusk
  { top: 0x1c2a92, mid: 0x4c8ce8, hor: 0xd8ecff, sun: 0xecf4ff, sky: 0xacb8ff, gnd: 0x6460a8, fog: 0x9cc4f4, glow: 0xff98e4, cl: [0x3c3ca4, 0x7c78d8, 0xf0a8e0, 0xfff0fc], n: 0.3 },    // crystal: a dream
  { top: 0x35244a, mid: 0x94485c, hor: 0xffa458, sun: 0xffc488, sky: 0xbca0c0, gnd: 0x80483c, fog: 0xc88468, glow: 0xff6c20, cl: [0x3a2840, 0x74404c, 0xd86c40, 0xffc070], n: 0.15 },   // ash: embers under smoke
  { top: 0x2a1458, mid: 0x74347c, hor: 0xeC9c94, sun: 0xffc8a4, sky: 0xb48cd8, gnd: 0x643868, fog: 0x9c5c90, glow: 0xff7c50, cl: [0x2c164c, 0x5c2c68, 0xa85078, 0xf0a08c], n: 0.3 },    // underworld: violet, lit from below
  { top: 0x3a7cd4, mid: 0x94ccf4, hor: 0xfff0dc, sun: 0xfff4e0, sky: 0xc0d8ff, gnd: 0x9cb4dc, fog: 0xd4e8f8, glow: 0xfff0d0, cl: [0x7c9cdc, 0xb4d0f4, 0xffe4dc, 0xfffcf4], n: 0 },      // ice: wide and silent
  { top: 0x2874c4, mid: 0x7cc4dc, hor: 0xffd4b0, sun: 0xf8d0b4, sky: 0xa8b8f0, gnd: 0xa87460, fog: 0xf4c8b0, glow: 0xffc08c, cl: [0xa8809c, 0xe0a4a0, 0xffd0b8, 0xfff0e0], n: 0 },      // desert: glare
  { top: 0x141452, mid: 0x4444b4, hor: 0xc09cf4, sun: 0xdce0ff, sky: 0x9ca4ff, gnd: 0x505098, fog: 0x7c7cdc, glow: 0xc8a8ff, cl: [0x24246c, 0x4c48a4, 0x9c80dc, 0xf0d8ff], n: 0.75 }];  // star valley: a holy night
const SKYM42 = [new THREE.Color(), new THREE.Color()], FOG42 = [new THREE.Color(), new THREE.Color()], CL42 = { v: Array.from({ length: 8 }, () => new THREE.Color()) }, SK42 = { t: new THREE.Color(), h: new THREE.Color() };
const PL42 = { p: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, -99, 0, 0)) }, c: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Color(0, 0, 0)) }, lm: [], fx: [] };
const HB42 = { value: 0 }, _hv42 = new THREE.Vector3();
function hup42(s, w) {   // a word that would lie on the runner goes over his head
  if (!FG.on || !RIG || !RIG.head) return s[1]; _hv42.setFromMatrixPosition(RIG.head.matrixWorld); const f = _hv42.clone(); _hv42.y += 0.75; f.y -= 1.7; _hv42.project(camera); f.project(camera); if (_hv42.z > 1) return s[1];
  const x = (_hv42.x * 0.5 + 0.5) * W, a = (0.5 - _hv42.y * 0.5) * H, b = (0.5 - f.y * 0.5) * H; return Math.abs(s[0] - x) > w + 26 || s[1] < a - 14 || s[1] > b + 12 ? s[1] : a - 16;
}
const PL_GLSL42 = `uniform vec4 uLp42[6]; uniform vec3 uLc42[6];
vec3 pl42(vec3 p, vec3 n, float k){ vec3 s = vec3(0.0); for (int i = 0; i < 6; i++) { vec4 L = uLp42[i]; if (L.w < 0.1) continue; vec3 d = (viewMatrix * vec4(L.xyz, 1.0)).xyz - p; float r = length(d), a = clamp(1.0 - r / L.w, 0.0, 1.0); a *= a * (3.0 - 2.0 * a); a *= mix(1.0, clamp(dot(n, d / max(r, 0.01)) * 0.75 + 0.35, 0.0, 1.0), k); s += uLc42[i] * floor(a * 5.0 + 0.5) / 5.0; } return s; }
`;
{ const _dp42 = detailPatch; detailPatch = function (sh) { _dp42(sh); sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c; sh.fragmentShader = PL_GLSL42 + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pl42(-vViewPosition, normalize(normal), 1.0);\n#include <opaque_fragment>'); }; }
// three hard steps of light on everything that is modelled; the cloth of the hero takes the lamps too
{ const D = toonRamp.image.data; for (let i = 0; i < 64; i++) { const t = i / 63; D[i] = Math.round(255 * (t < 0.46 ? 0.30 : t < 0.60 ? 0.52 : t < 0.80 ? 0.80 : 1.0)); } toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter; toonRamp.needsUpdate = true; }
{ const _hm42 = h3Mats, FILL42 = 'float hf42 = floor(clamp(dot(normalize(normal), normalize(vec3(-0.45, 0.55, 0.75))), 0.0, 1.0) * 3.0 + 0.5) / 3.0, hr42 = step(0.80, 1.0 - abs(normalize(normal).z)); outgoingLight += (diffuseColor.rgb * (0.30 + 0.55 * hf42) + vec3(0.62, 0.80, 1.0) * 0.40 * hr42) * uHb42 * clamp(1.1 - 1.7 * dot(outgoingLight, vec3(0.35, 0.5, 0.15)), 0.0, 1.0);\n';   // in a fight the runner has a light of his own from the camera and a pale edge: he never sinks into the giant behind him
  h3Mats = function (id) { const M = _hm42(id); [M[0], M[1]].forEach((c, i) => { if (!c || c.userData.v42) return; c.userData.v42 = 1; const o = c.onBeforeCompile; c.onBeforeCompile = (sh) => { o.call(c, sh); sh.uniforms.uHb42 = HB42; let d = 'uniform float uHb42;\n', a = FILL42; if (i) { sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c; d += PL_GLSL42; a += 'outgoingLight += diffuseColor.rgb * pl42(-vViewPosition, normalize(normal), 1.0);\n'; } if (!sh.fragmentShader.includes('#include <opaque_fragment>')) throw new Error('v42 hero light'); sh.fragmentShader = d + sh.fragmentShader.replace('#include <opaque_fragment>', a + '#include <opaque_fragment>'); }; const k = c.customProgramCacheKey; c.customProgramCacheKey = function () { return k.call(this) + '|hb42' + i; }; c.needsUpdate = true; }); return M; }; }
{ const _fm42 = fldMake; fldMake = function (th, N, uD) { const F = _fm42(th, N, uD), m = F.me.material, o = m.onBeforeCompile; m.onBeforeCompile = (sh) => { o(sh); sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c;
  sh.vertexShader = 'varying vec3 vV42;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvV42 = mvPosition.xyz;'); sh.fragmentShader = 'varying vec3 vV42;\n' + PL_GLSL42 + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pl42(vV42, vec3(0.0), 0.0) * (1.0 - own38);\n#include <opaque_fragment>'); }; return F; }; }
{ const _fp42 = fldPut; fldPut = function (th, n, x, y, z, sc, mir, F0) { _fp42(th, n, x, y, z, sc, mir, F0); if (n === 'l1' && !F0) { PL42.lm.push([x - Math.sign(x) * 0.62 * sc, y + 2.28 * sc, z]); if (PL42.lm.length > 40) PL42.lm.shift(); } }; }
{ const _rx42 = rfx; rfx = function (k, x, y, z, a, b, t, cols, o) { if (k === 'burst' && Array.isArray(cols)) PL42.fx.push([x, y + 0.6, z, cols[1] ?? cols[0], 1]); return _rx42.apply(null, arguments); }; }
function lamps42(dt) {   // the four nearest lamps, and the two newest flashes
  HB42.value += ((FG.on ? 1 : 0.16) - HB42.value) * Math.min(1, dt * 5);
  const P = PL42.p.value, C = PL42.c.value, L = PL42.lm.filter((q) => q[2] > dist - 6 && q[2] < dist + 60).sort((a, b) => Math.abs(a[2] - dist - 6) - Math.abs(b[2] - dist - 6));
  for (let i = 0; i < 4; i++) { const q = L[i]; if (!q) { P[i].set(0, -99, 0, 0); continue; } const f = 1 + 0.06 * Math.sin(time * 9 + q[2]) + 0.04 * Math.sin(time * 23 + q[2] * 2); P[i].set(q[0], q[1], zOf(q[2]), 7.6 * f); C[i].setHex(0xff8a30).multiplyScalar(0.62 * f); }
  PL42.fx = PL42.fx.filter((q) => (q[4] -= dt * 3.6) > 0).slice(-2); for (let i = 0; i < 2; i++) { const q = PL42.fx[i]; if (!q) { P[4 + i].set(0, -99, 0, 0); continue; } P[4 + i].set(q[0], q[1], q[2], 6.5); C[4 + i].setHex(q[3]).multiplyScalar(1.8 * q[4] * q[4]); }
}
/* ---------- the sky: the same scene, every length doubled, bands for blends ---------- */
(() => {
  let f = skyArt.fragmentShader; const R = (a, b, all) => { if (!f.includes(a)) throw new Error('v42 sky ' + a); f = all ? f.split(a).join(b) : f.replace(a, () => b); };
  R('h = j == 0 ? 56.0 : j == 1 ? 92.0 : 150.0, r0 = j == 0 ? 0.0 : j == 1 ? 56.0 : 148.0', 'h = j == 0 ? 112.0 : j == 1 ? 184.0 : 300.0, r0 = j == 0 ? 0.0 : j == 1 ? 112.0 : 296.0');
  R('floor(ck.x + fp.x - cx + pan * (0.3 + 0.12 * fj) + time * (0.8 + 1.1 * fj) + 977.0 * fj + 5000.0)', 'floor(ck.x * 2.0 + fp.x - cx + pan * (0.3 + 0.12 * fj) + time * (1.6 + 2.2 * fj) + 1954.0 * fj + 10000.0)');
  R('/ 1024.0, (r0 + h - 0.5 - y) / 298.0', '/ 2048.0, (r0 + h - 0.5 - y) / 596.0'); R('exp(-abs(fp.x - lx) / 110.0)', 'floor(exp(-abs(fp.x - lx) / 220.0) * 6.0) / 6.0');
  R('h = j == 0 ? 144.0 : 102.0', 'h = j == 0 ? 288.0 : 204.0'); R('j == 0 ? 936.0 : 1092.0), z41 = vec2(1024.0, h)', 'j == 0 ? 1872.0 : 2184.0), z41 = vec2(2048.0, h)'); R('w * 0.8 + 6000.0', 'w * 0.8 + 12000.0'); R('+ 9210.0', '+ 18420.0');
  R('ls > 0.62', 'ls > 1.24'); R('q41 = big ? 1.5 : 0.5', 'q41 = big ? 3.0 : 1.0'); R('vec2(mod(pc, 3.0) * 576.0, floor(pc / 3.0) * 468.0) : vec2(1024.0 + mod(pc, 3.0) * 192.0, 936.0 + floor(pc / 3.0) * 156.0)', 'vec2(mod(pc, 3.0) * 1152.0, floor(pc / 3.0) * 936.0) : vec2(2048.0 + mod(pc, 3.0) * 384.0, 1872.0 + floor(pc / 3.0) * 312.0)');
  R('26.0 * L.w * L.w', '52.0 * L.w * L.w'); R(': -120.0)', ': -240.0)'); R('1.6 * sin(y * 0.9 + time * 1.7) * min(1.0, y * 0.1)', '3.0 * sin(y * 0.45 + time * 1.7) * min(1.0, y * 0.05)'); R('mod(x, 1024.0)', 'mod(x, 2048.0)'); R('vec2(1728.0, 1248.0)', 'vec2(3456.0, 2496.0)', 1); R('exp(-abs(fp.x - lx) / 130.0)', 'floor(exp(-abs(fp.x - lx) / 260.0) * 5.0) / 5.0');
  R('c3 = max(c3, (skyHor * 1.3 + vec3(0.05, 0.07, 0.11)) * nightF * nightF);', 'c3 += (skyHor * 0.42 + vec3(0.03, 0.05, 0.10)) * (0.12 + 1.5 * dot(q.rgb, vec3(0.35, 0.5, 0.15)) * (1.0 - 0.72 * dot(q.rgb, vec3(0.35, 0.5, 0.15)))) * nightF * nightF;');   // by night the giants keep their drawing
  R('hz *= hzK;', 'hz *= hzK; hz = floor(hz * 16.0 + 0.5) / 16.0;');
  R('col = mix(skyHor, skyTop, pow(t, 0.7));', 'float tb = pow(t, 0.66) * 18.0 + 0.35 * sin(uv.x * 7.0 + t * 9.0) + 0.2 * sin(uv.x * 19.0 + 2.0); tb = clamp((floor(tb) + smoothstep(0.90, 1.0, fract(tb))) / 18.0, 0.0, 1.0); col = tb < 0.46 ? mix(skyHor, skyMid, tb / 0.46) : mix(skyMid, skyTop, (tb - 0.46) / 0.54);');
  R('clamp(rays * exp(-sd / (sunP.z * 7.0)) * 0.22, 0.0, 1.0)', 'floor(clamp(rays * exp(-sd / (sunP.z * 7.0)), 0.0, 1.0) * 7.0) / 7.0 * 0.24'); R('exp(-max(0.0, sd - sunP.z) / (sunP.z * 0.85)) * 0.5', 'floor(exp(-max(0.0, sd - sunP.z) / (sunP.z * 1.0)) * 6.0 + 0.3) / 6.0 * 0.55');
  R('uniform vec3 skyTop;', 'uniform vec3 skyTop; uniform vec3 skyMid;'); skyArt.uniforms.skyMid = { value: new THREE.Color(HUE42[0].mid) }; skyArt.uniforms.fY.value.multiplyScalar(2); skyArt.fragmentShader = f; skyArt.needsUpdate = true;
})();
/* ---------- the drawing pass: no dots, no palette table (the pictures bring their colours), a two pixel line on what is near ---------- */
(() => {
  let f = postMat.fragmentShader; const R = (a, b) => { if (!f.includes(a)) throw new Error('v42 post ' + a); f = f.replace(a, () => b); };
  R('sil = step(far, d * 0.9 - 0.0008) * step(z, 90.0);', `sil = step(far, d * 0.9 - 0.0008) * step(z, 90.0);
  if (z < 16.0) { vec2 r2 = rp * 2.0; float f2 = min(min(iz(cs - vec2(r2.x, 0.0)), iz(cs + vec2(r2.x, 0.0))), min(min(iz(cs - vec2(0.0, r2.y)), iz(cs + vec2(0.0, r2.y))), min(min(iz(cs + rp), iz(cs - rp)), min(iz(cs + vec2(rp.x, -rp.y)), iz(cs + vec2(-rp.x, rp.y)))))); sil = max(sil, step(f2, d * 0.86 - 0.004)); }`);
  R('vec3 q = col + (bay4(gl_FragCoord.xy) - 0.47) * dith * (z > 300.0 ? 2.2 : 1.0);', ''); R('vec3 pc = mix(lut(q, lutA), lut(q, lutB), step(bay4(gl_FragCoord.xy + 1.0) + 0.03, lutMix));', ''); R('mix(col, pc, lutK)', 'col');
  postMat.fragmentShader = f; postMat.needsUpdate = true;
})();
/* ---------- the air ---------- */
// the hour: a land keeps its colours by day, warms at dusk, and turns to moonlit blue at night, never to black
const _q42 = new THREE.Color(), NI42 = { top: 0x10164a, mid: 0x2c4a9c, hor: 0x8a9ce4, sun: 0xc0ccff, sky: 0x8c9cf4, gnd: 0x4c5488, fog: 0x5c70b8 }, DU42 = { top: 0x2c2c78, mid: 0xb4607c, hor: 0xffa860, sun: 0xffb878, fog: 0xe0a088 };
function hue42(out, th, k) { const T = HUE42[th] || HUE42[0], N = clamp(nightF, 0, 1) * (1 - T.n * 0.5), g = GLW42 * (1 - T.n); out.setHex(T[k]); if (DU42[k] && g > 0) out.lerp(_q42.setHex(DU42[k]), 0.55 * g); return N > 0 ? out.lerp(_q42.setHex(NI42[k]), 0.80 * N) : out; }
let GLW42 = 0;
const _lf42 = lightFor; lightFor = function (th) {
  _lf42(th); const T = HUE42[th] || HUE42[0], u = postMat.uniforms, K = K8[th]; if (K && K.under) nightF = 0.12; GLW42 = clamp(sunsetGlow(dayPhase), 0, 1) * (K && K.under ? 0 : 1);
  hue42(SKYT, th, 'top'); hue42(SKYH, th, 'hor'); hue42(sunL.color, th, 'sun'); hue42(hemi.color, th, 'sky'); hue42(hemi.groundColor, th, 'gnd'); const N = clamp(nightF, 0, 1);
  sunL.intensity = lerp(0.86, 0.74, N) * LI; hemi.intensity = lerp(0.50, 0.60, N) * LI; scene.fog.color.copy(SKYH); scene.fog.near = 26; scene.fog.far = 210; U.uRim.value.setHex(T.sun).lerp(_q42.setHex(0xffffff), 0.2).multiplyScalar(0.8);
  u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); u.glowCol.value.setHex(T.glow); u.glow.value = 0.25 + 0.2 * GLW42; if (T.n > 0.5) u.nightF.value = Math.max(u.nightF.value, T.n);
};
function air42() {   // what the blend of two lands does not know: the middle of the sky, the haze, the clouds; an event that dyes the sky dyes them too
  const B = worldBlend(dist), men = STATE === 'menu', a = men ? curTheme : B.a, k = men ? 0 : B.k, b = k > 0 ? B.b : a, u = postMat.uniforms, sky = skyArt.uniforms;
  hue42(SKYM42[0], a, 'mid').lerp(hue42(SKYM42[1], b, 'mid'), k); hue42(FOG42[0], a, 'fog').lerp(hue42(FOG42[1], b, 'fog'), k);
  const top = hue42(SK42.t, a, 'top').lerp(hue42(_c3, b, 'top'), k), d1 = Math.abs(top.r - u.skyTop.value.r) + Math.abs(top.g - u.skyTop.value.g) + Math.abs(top.b - u.skyTop.value.b), hor = hue42(SK42.h, a, 'hor').lerp(hue42(_c3, b, 'hor'), k), H = u.skyHor.value, d2 = Math.abs(hor.r - H.r) + Math.abs(hor.g - H.g) + Math.abs(hor.b - H.b), ev = clamp((d1 + d2 - 0.02) * 2.5, 0, 1);
  if (ev > 0) { SKYM42[0].lerp(_c3.copy(u.skyTop.value).lerp(H, 0.5), ev); FOG42[0].lerp(H, ev); } sky.skyMid.value.copy(SKYM42[0]); scene.fog.color.copy(FOG42[0]);
  const A = HUE42[a] || HUE42[0], C = HUE42[b] || A, N = clamp(nightF, 0, 1); for (let i = 0; i < 4; i++) { const q = CL42.v[i].setHex(A.cl[i]).lerp(_c3.setHex(C.cl[i]), k); if (N > 0) q.lerp(_c3.setHex([0x1c2460, 0x34448c, 0x6c7cc8, 0xc4d0f8][i]), 0.78 * N); if (ev > 0) q.lerp(_c3.copy(H).multiplyScalar([0.4, 0.62, 0.95, 1.2][i]), ev); CL42.v[i + 4].copy(q).lerp(_c3.copy(u.skyTop.value).lerp(SKYM42[0], 0.3), [0.72, 0.60, 0.48, 0.2][i]); }
}
const _md42 = mood41; mood41 = function () { _md42(); const u = postMat.uniforms; if (!REALM.on) air42(); u.vigK.value = 0.14; lamps42(Math.min(0.05, frameDt || 0.016)); const w = curTheme === 0 || curTheme === 2 || curTheme === 4 || curTheme === 7 ? 1 : 0.4; u.shTint.value.set(0.93, 0.97, 1.10); u.liTint.value.set(1 + 0.05 * w, 1.0, 1 - 0.07 * w); if (u.gradeK) u.gradeK.value = 0.35; };
/* ---------- SOLID42: clean surfaces: no grain on the models, hard shadows on the pixel grid, light in steps in the drawing pass ---------- */
U.uDet.value = 0.12; U.uBump.value = 0.0; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.needsUpdate = true;
(() => { let f = postMat.fragmentShader; const a = 'gl_FragColor = vec4(col, clamp('; if (!f.includes(a)) throw new Error('v42 solid');
  f = f.replace(a, () => 'if (z < 200.0 && gl < 0.5) { float L4 = dot(col, vec3(0.299, 0.587, 0.114)), s4 = sqrt(max(L4, 0.0)) * 15.0, q4 = (floor(s4) + smoothstep(0.42, 0.58, fract(s4))) / 15.0; col *= mix(1.0, q4 * q4 / max(L4, 0.0005), step(0.004, L4)); }\n  ' + a); postMat.fragmentShader = f; postMat.needsUpdate = true; })();
// boughs are trees now: they stand at the side and lean over
{ const _p42 = put41; put41 = function (th, n, x, y, z, sc, mir) { if (n === 'f1' || n === 'f2') { fldClear(Math.sign(x), z - 1.5, z + 1.5, 8.5); return _p42(th, n, Math.sign(x) * (Math.abs(x) + 0.45), -0.05, z, Math.min(sc, 1.2), mir); } return _p42(th, n, x, y, z, sc, mir); }; }
/* ---------- WAY42: the road is painted by hand now; the shader only adds pools of rain water with the sky in them (the old pass broke at x = 0: its lattice was cut there) ---------- */
// snow and sand are bright by themselves: they take less of the light, or the drawing drowns in white (road, bridge, ground)
const GMK42 = { 6: { r: [0.56, 0.62, 0.74], b: [0.66, 0.70, 0.80], g: [0.60, 0.68, 0.82] }, 7: { r: [0.75, 0.655, 0.69], b: [0.76, 0.66, 0.72], g: [0.76, 0.62, 0.62] } };
{ const _gm42 = gmat38; gmat38 = function (th, k, cold) { const m = _gm42(th, k, cold), c = GMK42[th] && GMK42[th][k]; if (c && !m.userData.k42) { m.userData.k42 = 1; m.color.setRGB(c[0], c[1], c[2]); } return m; }; }
// what lies in the pools: water, swamp water, rain on copper, a glass of light; ice on ice; no water on ash, under the ground and in the desert
[0x105c6b, 0x4c6a2c, 0x3c5c70, 0x3c78d8, 0, 0, 0x8cc4f0, 0, 0x4c50c8].forEach((c, i) => { WAY39[i][0] = c; WAY39[i][1] = c ? 0.5 : 0; });
WAY_FS = `
{ vec2 w = vec2(vW39.x + 64.0, uDst - vW39.z), q = floor(w * 72.0) / 72.0; float st = floor(q.y / 55.0), fr = fract(q.y / 55.0), k = hw39(vec2(st, 7.0)), in39 = smoothstep(0.0, 0.16, fr) * smoothstep(1.0, 0.84, fr), ax = abs(q.x - 64.0);
  float n = nw39(q * vec2(0.55, 0.4)) * 0.70 + nw39(q * vec2(1.7, 1.3) + 9.0) * 0.30, pd = n + (k < 0.5 ? 0.05 * in39 : -0.2) - 0.3 * smoothstep(3.3, 4.0, ax);
  float tn = nw39(q * vec2(0.3, 0.16) + 50.0); diffuseColor.rgb *= 0.95 + 0.05 * floor(tn * 3.0);
  if (uWs > 0.0 && pd > 0.765) { float rp = nw39(vec2(q.x * 1.6 + uT38 * 0.3, q.y * 5.0 - uT38 * 0.5)), e = pd - 0.765; vec3 wc = uWy[0] * (e < 0.012 ? 0.22 : e < 0.05 ? 0.60 : 1.0); wc = mix(wc, uMA, 0.30 * smoothstep(5.0, 30.0, -vW39.z)); if (e > 0.02) wc = rp > 0.80 ? mix(uMA, vec3(1.0), 0.45) : rp > 0.66 ? wc * 1.5 + 0.03 : wc; diffuseColor.rgb = mix(diffuseColor.rgb, wc, 0.88); diffuseColor.a = 1.0; }
  else if (uWs > 0.0 && pd > 0.745) diffuseColor.rgb *= vec3(0.60, 0.62, 0.72); }
`;
// clouds: four hard colours of the land (CL42), the high bank leaning to the sky
{ let f = skyArt.fragmentShader; const cut = (a, b, w) => { const i = f.indexOf(a), k = f.indexOf(b, i); if (i < 0 || k < 0) throw new Error('v42 clouds ' + a); f = f.slice(0, i) + w + f.slice(k); };
  cut('vec3 dk = bs *', 'vec3 cl = v <', 'vec3 dk = mix(cl42[0], cl42[4], up), md = mix(cl42[1], cl42[5], up), lt = mix(cl42[2], cl42[6], up), hi = mix(cl42[3], cl42[7], up); bs = bs;\n        ');
  f = f.replace('uniform vec3 skyTop;', 'uniform vec3 skyTop; uniform vec3 cl42[8];'); skyArt.uniforms.cl42 = { value: CL42.v }; skyArt.fragmentShader = f; skyArt.needsUpdate = true; }
