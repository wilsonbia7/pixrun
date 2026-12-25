/* ===================== V41 · THE START PAGE =====================
   Behind the hero stands the land the road has brought him to: its giant, its sky and its ground (the same sheets as in the run, on the same grid).
   RUN! goes on with the next stop of the road: the hero turns, leaps off the cliff, and lands on the road.
   ASSET SLOT (start page of a land): HL41 = [giant near, giant far, sky from dark to light, ground from dark to light, light on the giant] ===== */
const HL41 = [
  [0, 2, null, null, 0xffd2b4], [0, 1, [0x14221e, 0x3a5a40, 0x98a458, 0xf2ecac], [0x0c1810, 0x28401f, 0x688434, 0xc4d488], 0xd8f0b8],
  [0, 1, [0x26102e, 0x662a58, 0xcc5e60, 0xffc88e], [0x180e18, 0x46282e, 0x864e40, 0xe0a070], 0xffc8b0], [2, 0, [0x100a36, 0x442896, 0xb85cce, 0xb4fff0], [0x0a082c, 0x28287a, 0x5464c8, 0xace4ff], 0xe0d4ff],
  [0, 1, [0x1a0d10, 0x582420, 0xd45a26, 0xffd27a], [0x120909, 0x3a1a15, 0x78341f, 0xee8e40], 0xffbc98], [1, 0, [0x10071a, 0x3a1636, 0x86304a, 0xff8c54], [0x0c0512, 0x2c132e, 0x662a4e, 0xcc6a70], 0xffb4b0],
  [1, 0, [0x0c1840, 0x2a5898, 0x88c0e6, 0xf6fcff], [0x102046, 0x3a629e, 0x88b4de, 0xffffff], 0xf0f8ff], [0, 1, [0x361e46, 0xa85650, 0xf2a65a, 0xfff2bc], [0x381915, 0x86482a, 0xcc8840, 0xffdc92], 0xffe0b4],
  [1, 2, [0x08082c, 0x2a2876, 0x8666cc, 0xffe6c6], [0x0a0a2e, 0x2c2a70, 0x665cbc, 0xcec6ff], 0xe4dcff]];
const HG41 = { c: [[288, 38], [268, 134], [290, 37], [288, 111], [288, 0], [286, 50]], top: [[38, 134, 37, 111, 0, 50], [117, 94, 102, 68, 44, 76], [0, 0, 50, 139, 124, 91], [20, 71, 0, 104, 88, 18], [0, 36, 0, 0, 56, 66], [16, 0, 60, 5, 9, 0], [28, 0, 89, 113, 106, 0], [6, 45, 162, 51, 223, 131], [4, 19, 12, 37, 74, 39]],
  cx: [[243, 278, 290, 296, 288, 275], [268, 304, 322, 244, 337, 287], [288, 288, 288, 288, 288, 251], [347, 296, 330, 286, 311, 280], [290, 288, 335, 331, 315, 288], [288, 288, 290, 288, 288, 288], [321, 288, 330, 288, 340, 277], [288, 305, 246, 288, 308, 304], [292, 282, 288, 284, 288, 251]] };
const HM41 = { th: -1, go: 0, T: 1.02, act: null, next: null, nt: -9 };
function nextStop41() {   // the first stop of the road not yet won
  if (time - HM41.nt < 0.5 && time >= HM41.nt) return HM41.next; HM41.nt = time; HM41.next = null;
  for (let c = 0; c < ST_PLAY && !HM41.next; c++) for (let p = 0; p <= STP_N; p++) if (!stpWon(c, p)) { HM41.next = [c, p]; break; } return HM41.next;
}
function homeLand41() { const n = nextStop41(); return n ? stTheme(n[0]) : SAVE.stS && SAVE.stS.some((v) => v) ? 8 : 0; }
{ const f = homeMat.fragmentShader, u = homeMat.uniforms, v3 = () => new THREE.Vector3(), C = '  // the giant: his breath', D = '  // a breath of mist', i = f.indexOf(C), j = f.indexOf(D); if (i < 0 || j < 0) throw new Error('v41 home');
  Object.assign(u, { tL: { value: BLANK38 }, gK: { value: 0 }, gS: { value: [v3(), v3(), v3(), v3()] }, gG: { value: [v3(), v3(), v3(), v3()] }, gT: { value: v3() }, gH: { value: v3() }, gB: { value: new THREE.Vector4() }, gF: { value: new THREE.Vector4() }, go: { value: new THREE.Vector4(0, 0, 1, 0) } });
  let g = f.slice(0, i) + `  if (gK > 0.0 && c.a > 0.5) col = mix(ramp(gS, col), gH, 0.16);
  // two giants of the land: one far in the haze, one behind the hero
  q = b - vec2(floor(s * 0.75 + 0.5), floor(rise * 18.0)) - gF.zw; if (q.x >= 0.0 && q.y >= 0.0 && q.x < 192.0 && q.y < 156.0) { c = texture2D(tL, (gF.xy + q + 0.5) / vec2(1728.0, 1248.0)); if (c.a > 0.5) col = mix(c.rgb * gT, gH, 0.42 + 0.3 * smoothstep(60.0, 156.0, q.y)); }
  q = b - vec2(floor(s * 0.9 + 0.5), floor(rise * 22.0)) - gB.zw; if (q.x >= 0.0 && q.y >= 0.0 && q.x < 576.0 && q.y < 468.0) { c = texture2D(tL, (gB.xy + q + 0.5) / vec2(1728.0, 1248.0)); if (c.a > 0.5) { float self = step(c.a, 0.84); col = mix(mix(c.rgb * gT, gH, 0.10 + 0.42 * smoothstep(300.0, 560.0, b.y - floor(rise * 22.0))), c.rgb * (1.05 + 0.10 * sin(time * 1.9)), self); } }
` + f.slice(j);
  const R = (a, b) => { if (!g.includes(a)) throw new Error('v41 home ' + a); g = g.replace(a, b); };
  R('void main(){', `uniform sampler2D tL; uniform float gK; uniform vec3 gS[4], gG[4], gT, gH; uniform vec4 gB, gF, go;
vec3 ramp(vec3 r[4], vec3 c){ float l = clamp(dot(c, vec3(0.3, 0.59, 0.11)) * 1.12, 0.0, 1.0) * 3.0; vec3 k = l < 1.0 ? mix(r[0], r[1], l) : l < 2.0 ? mix(r[1], r[2], l - 1.0) : mix(r[2], r[3], l - 2.0); return mix(k, c, 0.14); }
void main(){`);
  R('  // the far land: its fall', '  if (gK > 0.0) col = ramp(gS, col);\n  // the far land: its fall');
  R('col = c.rgb * (1.0 + 0.10 * step(0.8, g) * a); }', '{ col = c.rgb * (1.0 + 0.10 * step(0.8, g) * a); if (gK > 0.0) col = ramp(gG, col); } }');
  R('vec3(0.86, 0.62, 0.58), floor(k', 'mix(vec3(0.86, 0.62, 0.58), gH, step(0.5, gK)), floor(k');
  R('else if (mode > 1.5) { q = p - L;', 'else if (mode > 1.5) { vec2 gc = vec2(floor(res.x * 0.5), 478.0 + off.y); q = floor((p - gc - go.xy) / go.z + 0.5) + gc;');
  R('if (a.a > 0.0) { col = step3(a.rgb, p);', 'if (a.a > 0.0) { col = step3(a.rgb * (go.z < 1.0 || go.x + go.y > 0.0 ? 0.52 : 0.8), p);');
  R('gl_FragColor = vec4(col * fade, 1.0);', 'col = mix(col, vec3(1.0, 0.95, 0.84), go.w); gl_FragColor = vec4(col * fade, 1.0);');
  homeMat.fragmentShader = g; homeMat.needsUpdate = true; }
const _hc41 = new THREE.Color();
function homeSet41() {
  const th = homeLand41(), u = homeMat.uniforms; u.tL.value = landTex('P', th); if (HM41.th === th) return; HM41.th = th; const L = HL41[th], S = (h, v) => { _hc41.setHex(h, THREE.LinearSRGBColorSpace); v.set(_hc41.r, _hc41.g, _hc41.b); };
  u.gK.value = L[2] ? 1 : 0; if (L[2]) for (let i = 0; i < 4; i++) { S(L[2][i], u.gS.value[i]); S(L[3][i], u.gG.value[i]); } S(L[4], u.gT.value); if (L[2]) u.gH.value.copy(u.gS.value[1]).lerp(u.gS.value[2], 0.55); else S(0xc88478, u.gH.value);
  const a = L[0], b = L[1]; u.gB.value.set(a % 3 * 576, Math.floor(a / 3) * 468, 92 - HG41.cx[th][a], 142 - HG41.top[th][a]); u.gF.value.set(1024 + b % 3 * 192, 936 + Math.floor(b / 3) * 156, 262 - Math.round(HG41.cx[th][b] / 3), 172);
}
{ const f = renderFrame; renderFrame = function () { if (homeOn()) { homeSet41(); leapDraw41(); } f(); }; }
// ---- RUN!: he turns, crouches, leaps; the land rushes up, the light takes the picture, and he comes down on the road
const leapK41 = (a, b) => smooth(clamp((HM41.go / HM41.T - a) / (b - a), 0, 1));
function leap41(act) { if (HM41.go > 0) return; if (!homeOn() || !homePlain()) { act(); return; } HM41.go = 0.001; HM41.act = act; sfx('swing'); buzz(14); }
function leapDraw41() {
  const g = homeMat.uniforms.go.value, on = HM41.go > 0; if (!on) { g.set(0, 0, 1, 0); HM41.rz = 0; return; } const u = HM41.go / HM41.T, j = clamp((u - 0.34) / 0.62, 0, 1), up = -92 * Math.sin(Math.min(1, j * 1.02) * PI * 0.62) + 210 * j * j * j;
  HM41.rz = 3.2 * j * j;
  g.set(Math.round(18 * j), Math.round(j > 0 ? up : 5 * leapK41(0.16, 0.30)), 1 - 0.62 * j, smooth(clamp((u - 0.80) / 0.20, 0, 1)));
}
{ const f = homeHero; homeHero = function () { return HM41.go > 0.10 ? null : f(); }; }
{ const f = menuPose36; menuPose36 = function () {
  const o = f(); if (!(HM41.go > 0)) return o; const t = leapK41(0.08, 0.30), c = leapK41(0.12, 0.28) * (1 - leapK41(0.30, 0.40)), a = leapK41(0.32, 0.46), m = (k, v, w) => { o[k] = lerp(o[k], v, w); };
  o.bodyY = lerp(o.bodyY, -PI, t); o.hipsY -= 0.14 * c; m('hL', 0.9, c); m('hR', 0.9, c); m('kL', 1.5, c); m('kR', 1.5, c); m('torsoX', 0.55, c); m('sL', -0.7, c); m('sR', -0.7, c); m('neckY', 0, t); m('torsoY', 0, t);
  m('hL', 1.25, a); m('kL', 1.35, a); m('hR', -0.55, a); m('kR', 0.55, a); m('torsoX', 0.22, a); m('sL', 2.35, a); m('sR', 1.9, a); m('sLz', 0.55, a); m('sRz', -0.6, a); m('eL', 0.35, a); m('eR', 0.35, a); m('flare', 0.5, a); m('wind', -0.5, a); return o;
}; }
{ const f = update; update = function (dt) {
  if (HM41.go > 0) { const a = HM41.go; HM41.go += Math.min(dt, 0.05); const T = HM41.T; if (a < T * 0.34 && HM41.go >= T * 0.34) { sfx('whoosh'); buzz([10, 20, 24]); }
    if (HM41.go >= T || STATE !== 'menu') { const act = HM41.act; HM41.go = 0; HM41.act = null; if (STATE === 'menu' && act) { HOME.leap = true; act(); menuK = 0; if (STATE === 'run' && !PL.dead && !RIDE.on && !hasPU('jetpack')) { PL.y = PL.ground + 5.2; PL.vy = -1.5; PL.air = true; PL.inv = Math.max(PL.inv || 0, 1.2); } } } }
  f(dt);
}; }
function run41() { const n = nextStop41(); leap41(() => { if (n) { STMAP.sel = n[0]; STMAP.part = n[1]; stPartBegin(n[0], n[1], false); } else startRun(); }); }
function stopLine41() { const n = nextStop41(); return n ? tcs(THEME_NAME[stTheme(n[0])]) + ' · ' + stgNo(n[1]) : 'Sonsuz koşu'; }
