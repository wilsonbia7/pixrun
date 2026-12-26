/* ===================== V44 · THE DARK ROAD =====================
   The light comes from the horizon, from the lamps and from the runner's own lantern; what stands near and at the sides falls into deep, coloured shadow.
   No land is black: each keeps one glowing colour low in the sky. What the player must read (gold, crimson danger, whatever glows) is never dimmed.
   ASSET SLOT (dark air): HUE44 the air of a land, HOUR41 the hour of its stops, DRK44 how deep the shadows go, LNT44 the lantern ===== */
const HUE44 = [
  { top: 0x0a1030, mid: 0x174454, hor: 0xe8944c, sun: 0xffb478, sky: 0x6c84c0, gnd: 0x30304c, fog: 0x2c5458, glow: 0xff8a48, cl: [0x0e1230, 0x1e2a50, 0x6c4c62, 0xf0a060], n: 0 },      // forest: the last light behind the giant tree
  { top: 0x06161c, mid: 0x174030, hor: 0xacb04c, sun: 0xd8dc84, sky: 0x5c9488, gnd: 0x263424, fog: 0x2c5038, glow: 0xc8d048, cl: [0x081a1c, 0x16342e, 0x48643a, 0xb4b858], n: 0 },      // swamp: a sick green glow over black water
  { top: 0x120a2c, mid: 0x542046, hor: 0xf07428, sun: 0xffa460, sky: 0x7c68b4, gnd: 0x3c2430, fog: 0x6c3440, glow: 0xff7c28, cl: [0x160c2c, 0x3c183c, 0xa4442c, 0xffa850], n: 0.1 },    // clock tower: copper fire at the end of the street
  { top: 0x070a34, mid: 0x1c3494, hor: 0x70b4f0, sun: 0xb8d0ff, sky: 0x6c78e0, gnd: 0x2c2c64, fog: 0x283c88, glow: 0xf078e0, cl: [0x0c0e3c, 0x282c80, 0x8c50b0, 0xf0b0ec], n: 0.3 },    // crystal: a dream at night
  { top: 0x100a10, mid: 0x50181c, hor: 0xff6418, sun: 0xffa060, sky: 0x8c6478, gnd: 0x40201c, fog: 0x5c2420, glow: 0xff5410, cl: [0x120a10, 0x34141a, 0xa03418, 0xff9040], n: 0.15 },   // ash: embers under smoke
  { top: 0x0a041a, mid: 0x381048, hor: 0xc83c5c, sun: 0xffa08c, sky: 0x8058b0, gnd: 0x341838, fog: 0x401848, glow: 0xff5840, cl: [0x0e051e, 0x281038, 0x6c2050, 0xe06868], n: 0.3 },    // underworld: violet, lit from below
  { top: 0x081840, mid: 0x24508c, hor: 0xa8d4ec, sun: 0xc8dcff, sky: 0x7c98d8, gnd: 0x3c4c78, fog: 0x3c6494, glow: 0xa8e0ff, cl: [0x0e2048, 0x2c4c84, 0x7098c0, 0xdcf0f8], n: 0 },      // ice: the blue hour
  { top: 0x0e1038, mid: 0x5c2854, hor: 0xf48a4c, sun: 0xffb080, sky: 0x786cb8, gnd: 0x482c34, fog: 0x7c4450, glow: 0xff8a50, cl: [0x161238, 0x442450, 0xa84c50, 0xffb070], n: 0 },      // desert: the sun is down, the sand still warm
  { top: 0x060620, mid: 0x20206c, hor: 0x7c5ccc, sun: 0xb8bcff, sky: 0x686cdc, gnd: 0x24244c, fog: 0x303080, glow: 0xb088ff, cl: [0x0a0a2c, 0x20205c, 0x584098, 0xc8a8f0], n: 0.75 }];  // star valley: a holy night
/* laid over the tables the page already has */
HUE44.forEach((q, i) => Object.assign(HUE42[i], q)); [0.38, 0.43, 0.46, 0.49, 0.53, 0.50].forEach((h, i) => { HOUR41[i] = h; });
function hue42(out, th, k) {   // the night deepens a land's own colour; mixing blue into green or red only made it grey
  const T = HUE42[th] || HUE42[0], N = clamp(nightF, 0, 1) * (1 - T.n * 0.5), g = GLW42 * (1 - T.n); out.setHex(T[k]); if (DU42[k] && g > 0) out.lerp(_q42.setHex(DU42[k]), 0.22 * g); if (N > 0) out.multiplyScalar(1 - 0.24 * N).lerp(_q42.setHex(NI42[k]), 0.12 * N); return out;
}
/* the hour's own colours, deeper */
Object.assign(NI42, { top: 0x060822, mid: 0x142454, hor: 0x5468b4, sun: 0xa8b8ff, sky: 0x6070c8, gnd: 0x262a50, fog: 0x243460 }); Object.assign(DU42, { top: 0x141034, mid: 0x6c2c48, hor: 0xff8238, sun: 0xff9c60, fog: 0x6c3c48 });
const DRK44 = { value: 1 }, LNT44 = { c: 0xffa860, k: 0.66, r: 13 };
const _lf44 = lightFor; lightFor = function (th) { _lf44(th); sunL.intensity *= 0.86; hemi.intensity *= 0.74; };
const _md44 = mood41; mood41 = function () { _md44(); postMat.uniforms.vigK.value = 0.30; DRK44.value = STATE === 'menu' ? 0.7 : FG.on ? 0.75 : 1; };
const _lm44 = lamps42; lamps42 = function (dt) {   // the lamps burn wider and stronger; the fourth light is the runner's own lantern
  _lm44(dt); const P = PL42.p.value, C = PL42.c.value; for (let i = 0; i < 3; i++) if (P[i].w > 0) { P[i].w *= 1.25; C[i].multiplyScalar(1.7); }
  HB42.value = Math.max(HB42.value, 0.8); const f = 1 + 0.05 * Math.sin(time * 8) + 0.03 * Math.sin(time * 21); if (STATE === 'menu' || !RIG || !RIG.root) return; const q = RIG.root.position; P[3].set(q.x, q.y + 1.9, q.z - 3.4, LNT44.r * f); C[3].setHex(LNT44.c).multiplyScalar(LNT44.k * f * (FG.on ? 0.6 : 1));
};
/* the mist and the rays of the sky take the land's own horizon, never white; the pale roads take less light */
const _lc44 = new THREE.Color(); { const _a44 = air42; air42 = function () { _a44(); const B = worldBlend(dist), men = STATE === 'menu', a = men ? curTheme : B.a, k = men ? 0 : B.k, A = HUE42[a] || HUE42[0], C = HUE42[k > 0 ? B.b : a] || A; _lc44.setHex(A.cl[3]).lerp(_c3.setHex(C.cl[3]), k).multiplyScalar(0.72); skyArt.uniforms.liC.value.copy(_lc44); const N = clamp(nightF, 0, 1); if (N > 0) for (let i = 0; i < 4; i++) { const q = CL42.v[i].setHex(A.cl[i]).lerp(_c3.setHex(C.cl[i]), k).multiplyScalar(1 - 0.22 * N); CL42.v[i + 4].copy(q).lerp(_c3.copy(postMat.uniforms.skyTop.value).lerp(SKYM42[0], 0.3), [0.72, 0.60, 0.48, 0.2][i]); } postMat.uniforms.sunCol.value.lerp(_lc44, 0.7); }; }
Object.assign(GMK42, { 5: { r: [0.66, 0.60, 0.70], b: [0.66, 0.60, 0.70], g: [0.76, 0.70, 0.80] }, 8: { r: [0.66, 0.68, 0.78], b: [0.66, 0.68, 0.78], g: [0.78, 0.80, 0.88] } });
MOOD41[1][1] = 1.16; MOOD41[4][1] = 1.2; MOOD41[5][0] = 0.92;
/* the ring of a fight: the ground and the houses sink, the giant and the runner carry their own light */
const _fl44 = fgLight; fgLight = function () { _fl44(); sunL.intensity *= 0.70; hemi.intensity *= 0.54; FILL.intensity *= 1.5; fldLit(); };
/* the home page: evening over the cliff; the runner stands in the last light */
(() => { let f = homeMat.fragmentShader; const a = '  // the hero\n'; if (f.split(a).length !== 2) throw new Error('v44 home');
  f = f.replace(a, () => '  if (rm.z < 0.5) { float l44 = dot(col, vec3(0.3, 0.59, 0.11)), w44 = 1.0 - 0.45 * clamp(length((p - vec2(res.x * 0.5, res.y * 0.40)) / vec2(res.x * 0.85, res.y * 0.55)), 0.0, 1.0); l44 = (floor(l44 * 12.0) + 0.5) / 12.0; col = mix(col * vec3(0.36, 0.36, 0.58), col * vec3(1.02, 0.86, 0.80), smoothstep(0.42, 0.80, l44)) * w44; }\n' + a); homeMat.fragmentShader = f; homeMat.needsUpdate = true; })();
/* the drawing pass: middle tones sink, lights stay; gold, crimson and what glows keep their strength */
(() => { let f = postMat.fragmentShader; const a = 'if (z < 200.0 && gl < 0.5) { float L4'; if (!f.includes(a)) throw new Error('v44 post');
  f = f.replace(a, () => `{ float L = dot(col, vec3(0.299, 0.587, 0.114)), mx4 = max(col.r, max(col.g, col.b)), mn4 = min(col.r, min(col.g, col.b)), sat = (mx4 - mn4) / max(mx4, 0.01);
    float rd = (col.r - max(col.g, col.b)) / max(col.r, 0.01), red = smoothstep(0.56, 0.72, rd) * smoothstep(0.10, 0.22, col.r), gold = smoothstep(0.55, 0.75, sat) * smoothstep(0.55, 0.8, col.r) * step(col.b, col.g) * step(col.g, col.r);
    float keep = max(max(red, gold), clamp(gl * 1.6, 0.0, 1.0)), sink = z > 200.0 ? mix(0.80, 1.12, smoothstep(0.22, 0.62, L)) : mix(0.74, 1.0, smoothstep(0.26, 0.70, L));
    col *= mix(1.0, sink, uDrk44 * (1.0 - keep)); if (z < 200.0) col *= 1.0 + 0.55 * red * uDrk44 * (1.0 - smoothstep(0.55, 0.85, col.r)); }
  ` + a); f = 'uniform float uDrk44;\n' + f; postMat.uniforms.uDrk44 = DRK44; postMat.fragmentShader = f; postMat.needsUpdate = true; })();
