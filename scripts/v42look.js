/* ===================== V42 · THE BEST PICTURE =====================
   The grid is twice as fine (540 columns on a 1080 screen), the world's pictures are drawn at twice the detail (art/v42), and the look is built of solid patches:
   no dots anywhere, bands instead of blends, a thicker line round what is near, shadows that lean to violet and teal. Lamps, fire and blows throw their light on
   the runner, the road and the trees.
   ASSET SLOT (look 42): HUE42 the air of the land, LMP42 the lamps ===== */
const HUE42 = { top: 0x2a4f9c, mid: 0x4fb3c4, hor: 0xffd0a0, sun: 0xffe0b0, sky: 0xa8b8ff, gnd: 0x7a6a78, fog: 0xa8d0c8, glow: 0xffa070 };
const PL42 = { p: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, -99, 0, 0)) }, c: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Color(0, 0, 0)) }, lm: [], fx: [] };
const PL_GLSL42 = `uniform vec4 uLp42[6]; uniform vec3 uLc42[6];
vec3 pl42(vec3 p, vec3 n, float k){ vec3 s = vec3(0.0); for (int i = 0; i < 6; i++) { vec4 L = uLp42[i]; if (L.w < 0.1) continue; vec3 d = (viewMatrix * vec4(L.xyz, 1.0)).xyz - p; float r = length(d), a = clamp(1.0 - r / L.w, 0.0, 1.0); a *= a * (3.0 - 2.0 * a); a *= mix(1.0, clamp(dot(n, d / max(r, 0.01)) * 0.75 + 0.35, 0.0, 1.0), k); s += uLc42[i] * floor(a * 5.0 + 0.5) / 5.0; } return s; }
`;
{ const _dp42 = detailPatch; detailPatch = function (sh) { _dp42(sh); sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c; sh.fragmentShader = PL_GLSL42 + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pl42(-vViewPosition, normalize(normal), 1.0);\n#include <opaque_fragment>'); }; }
// three hard steps of light on everything that is modelled; the cloth of the hero takes the lamps too
{ const D = toonRamp.image.data; for (let i = 0; i < 64; i++) { const t = i / 63; D[i] = Math.round(255 * (t < 0.46 ? 0.30 : t < 0.60 ? 0.52 : t < 0.80 ? 0.80 : 1.0)); } toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter; toonRamp.needsUpdate = true; }
{ const _hm42 = h3Mats; h3Mats = function (id) { const M = _hm42(id), c = M[1]; if (!c.userData.v42) { c.userData.v42 = 1; const o = c.onBeforeCompile; c.onBeforeCompile = (sh) => { o.call(c, sh); sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c; sh.fragmentShader = PL_GLSL42 + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pl42(-vViewPosition, normalize(normal), 1.0);\n#include <opaque_fragment>'); }; c.needsUpdate = true; } return M; }; }
{ const _fm42 = fldMake; fldMake = function (th, N, uD) { const F = _fm42(th, N, uD), m = F.me.material, o = m.onBeforeCompile; m.onBeforeCompile = (sh) => { o(sh); sh.uniforms.uLp42 = PL42.p; sh.uniforms.uLc42 = PL42.c;
  sh.vertexShader = 'varying vec3 vV42;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvV42 = mvPosition.xyz;'); sh.fragmentShader = 'varying vec3 vV42;\n' + PL_GLSL42 + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight += diffuseColor.rgb * pl42(vV42, vec3(0.0), 0.0) * (1.0 - own38);\n#include <opaque_fragment>'); }; return F; }; }
{ const _fp42 = fldPut; fldPut = function (th, n, x, y, z, sc, mir, F0) { _fp42(th, n, x, y, z, sc, mir, F0); if (n === 'l1' && !F0) { PL42.lm.push([x - Math.sign(x) * 0.62 * sc, y + 2.28 * sc, z]); if (PL42.lm.length > 40) PL42.lm.shift(); } }; }
{ const _rx42 = rfx; rfx = function (k, x, y, z, a, b, t, cols, o) { if (k === 'burst' && Array.isArray(cols)) PL42.fx.push([x, y + 0.6, z, cols[1] ?? cols[0], 1]); return _rx42.apply(null, arguments); }; }
function lamps42(dt) {   // the four nearest lamps, and the two newest flashes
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
  R('hz *= hzK;', 'hz *= hzK; hz = floor(hz * 16.0 + 0.5) / 16.0;');
  R('col = mix(skyHor, skyTop, pow(t, 0.7));', 'float tb = pow(t, 0.66) * 18.0 + 0.35 * sin(uv.x * 7.0 + t * 9.0) + 0.2 * sin(uv.x * 19.0 + 2.0); tb = clamp((floor(tb) + smoothstep(0.90, 1.0, fract(tb))) / 18.0, 0.0, 1.0); col = tb < 0.46 ? mix(skyHor, skyMid, tb / 0.46) : mix(skyMid, skyTop, (tb - 0.46) / 0.54);');
  R('clamp(rays * exp(-sd / (sunP.z * 7.0)) * 0.22, 0.0, 1.0)', 'floor(clamp(rays * exp(-sd / (sunP.z * 7.0)), 0.0, 1.0) * 7.0) / 7.0 * 0.24'); R('exp(-max(0.0, sd - sunP.z) / (sunP.z * 0.85)) * 0.5', 'floor(exp(-max(0.0, sd - sunP.z) / (sunP.z * 1.0)) * 6.0 + 0.3) / 6.0 * 0.55');
  R('uniform vec3 skyTop;', 'uniform vec3 skyTop; uniform vec3 skyMid;'); skyArt.uniforms.skyMid = { value: new THREE.Color(HUE42.mid) }; skyArt.uniforms.fY.value.multiplyScalar(2); skyArt.fragmentShader = f; skyArt.needsUpdate = true;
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
const _lf42 = lightFor; lightFor = function (th) {
  _lf42(th); const c = _c3; SKYT.setHex(HUE42.top); SKYH.setHex(HUE42.hor); sunL.color.setHex(HUE42.sun); hemi.color.setHex(HUE42.sky); hemi.groundColor.setHex(HUE42.gnd); sunL.intensity = 0.86 * LI; hemi.intensity = 0.50 * LI; scene.fog.color.setHex(HUE42.fog); scene.fog.near = 26; scene.fog.far = 210; U.uRim.value.setHex(0xffe0b8).multiplyScalar(0.8);
  const u = postMat.uniforms; u.skyTop && u.skyTop.value.copy(SKYT); u.skyHor && u.skyHor.value.copy(SKYH); if (u.glowCol) u.glowCol.value.setHex(HUE42.glow); if (u.glow) u.glow.value = 0.25; nightF = 0.12;
};
const _md42 = mood41; mood41 = function () { _md42(); postMat.uniforms.vigK.value = 0.14; lamps42(Math.min(0.05, frameDt || 0.016)); const u = postMat.uniforms; u.shTint.value.set(0.93, 0.97, 1.10); u.liTint.value.set(1.05, 1.0, 0.93); if (u.gradeK) u.gradeK.value = 0.35; skyArt.uniforms.skyTop && skyArt.uniforms.skyTop.value.setHex(HUE42.top); skyArt.uniforms.skyHor && skyArt.uniforms.skyHor.value.setHex(HUE42.hor); };
{ const _dn42 = updateDayNight; updateDayNight = function () { _dn42(); if (STATE !== 'menu') { dayPhase = 0.36; if (NIGHT) NIGHT = false; } }; }
/* ---------- SOLID42: clean surfaces: no grain on the models, hard shadows on the pixel grid, light in steps in the drawing pass ---------- */
U.uDet.value = 0.12; U.uBump.value = 0.0; renderer.shadowMap.type = THREE.BasicShadowMap; renderer.shadowMap.needsUpdate = true;
(() => { let f = postMat.fragmentShader; const a = 'gl_FragColor = vec4(col, clamp('; if (!f.includes(a)) throw new Error('v42 solid');
  f = f.replace(a, () => 'if (z < 200.0 && gl < 0.5) { float L4 = dot(col, vec3(0.299, 0.587, 0.114)), s4 = sqrt(max(L4, 0.0)) * 15.0, q4 = (floor(s4) + smoothstep(0.42, 0.58, fract(s4))) / 15.0; col *= mix(1.0, q4 * q4 / max(L4, 0.0005), step(0.004, L4)); }\n  ' + a); postMat.fragmentShader = f; postMat.needsUpdate = true; })();
// boughs are trees now: they stand at the side and lean over
{ const _p42 = put41; put41 = function (th, n, x, y, z, sc, mir) { if (n === 'f1' || n === 'f2') { fldClear(Math.sign(x), z - 1.5, z + 1.5, 8.5); return _p42(th, n, Math.sign(x) * (Math.abs(x) + 0.45), -0.05, z, Math.min(sc, 1.2), mir); } return _p42(th, n, x, y, z, sc, mir); }; }
/* ---------- WAY42: the road is painted by hand now; the shader only adds pools of rain water with the sky in them (the old pass broke at x = 0: its lattice was cut there) ---------- */
WAY_FS = `
{ vec2 w = vec2(vW39.x + 64.0, uDst - vW39.z), q = floor(w * 72.0) / 72.0; float st = floor(q.y / 55.0), fr = fract(q.y / 55.0), k = hw39(vec2(st, 7.0)), in39 = smoothstep(0.0, 0.16, fr) * smoothstep(1.0, 0.84, fr), ax = abs(q.x - 64.0);
  float n = nw39(q * vec2(0.55, 0.4)) * 0.70 + nw39(q * vec2(1.7, 1.3) + 9.0) * 0.30, pd = n + (k < 0.5 ? 0.05 * in39 : -0.2) - 0.3 * smoothstep(3.3, 4.0, ax);
  float tn = nw39(q * vec2(0.3, 0.16) + 50.0); diffuseColor.rgb *= 0.95 + 0.05 * floor(tn * 3.0);
  if (pd > 0.765) { float rp = nw39(vec2(q.x * 1.6 + uT38 * 0.3, q.y * 5.0 - uT38 * 0.5)), e = pd - 0.765; vec3 wc = e < 0.012 ? vec3(0.02, 0.07, 0.10) : e < 0.05 ? vec3(0.03, 0.20, 0.25) : vec3(0.06, 0.36, 0.42); wc = mix(wc, uMA, 0.30 * smoothstep(5.0, 30.0, -vW39.z)); if (e > 0.02) wc = rp > 0.80 ? vec3(0.80, 0.95, 0.90) : rp > 0.66 ? wc * 1.5 + 0.03 : wc; diffuseColor.rgb = mix(diffuseColor.rgb, wc, 0.88); diffuseColor.a = 1.0; }
  else if (pd > 0.745) diffuseColor.rgb *= vec3(0.60, 0.62, 0.72); }
`;
// clouds: cream heads, rose bodies, blue-violet feet; the high bank cooler, so the top of the screen stays sky
{ let f = skyArt.fragmentShader; const cut = (a, b, w) => { const i = f.indexOf(a), k = f.indexOf(b, i); if (i < 0 || k < 0) throw new Error('v42 clouds ' + a); f = f.slice(0, i) + w + f.slice(k); };
  cut('vec3 dk = bs *', 'vec3 cl = v <', 'vec3 dk = mix(vec3(0.27, 0.26, 0.56), vec3(0.10, 0.17, 0.46), up), md = mix(vec3(0.52, 0.42, 0.66), vec3(0.17, 0.27, 0.58), up), lt = mix(vec3(0.98, 0.66, 0.54), vec3(0.50, 0.44, 0.68), up), hi = mix(vec3(1.0, 0.90, 0.68), vec3(0.92, 0.74, 0.70), up); bs = bs;\n        ');
  skyArt.fragmentShader = f; skyArt.needsUpdate = true; }
