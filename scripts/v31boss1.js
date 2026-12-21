/* ===== V31 · bosses I: Tepegöz, Evren, Albastı, sculpted. Same joints and local frames as the old parts. ===== */
const V31B = (key, fn) => { V31S[key] = () => { const m = new MB(); fn(m); return m.done(); }; };
const S2 = [-1, 1];
// a row of small round studs along an ellipse (rivets, bone beads)
function v31Beads(m, c, cx, cy, cz, rx, rz, a0, a1, n, r, spec) { for (let k = 0; k < n; k++) { const a = lerp(a0, a1, n > 1 ? k / (n - 1) : 0.5); m.blob(c, cx + Math.sin(a) * rx, cy, cz + Math.cos(a) * rz, r, r, r, { det: 1, amp: 0.05, spec: spec || 0.25 }); } }

/* ---------------- Tepegöz: a mountain of a giant, one great eye under a heavy brow ---------------- */
const TG31 = { skin: 0x97a07c, skinD: 0x626c52, skinL: 0xb8bc92, lip: 0x6e4a3c, fur: 0x55392a, furD: 0x2e1f17, furL: 0x7a5a3e, hide: 0x6e4428, hideD: 0x3e2616,
  iron: 0x565a66, ironL: 0x8a90a0, bone: 0xe8dcc0, boneD: 0xb8a888, rope: 0xbfa06a, rune: 0xff7a2a };
const tgSkin = (t, a, x, y, z) => mixC(TG31.skin, vn3(x * 2.6, y * 2.6, z * 2.6) > 0.55 ? TG31.skinD : TG31.skinL, clamp(Math.abs(vn3(x * 4, y * 4, z * 4) - 0.5) * 1.6, 0, 0.8));
V31B('tg:pelvis', (m) => {
  m.blob(tgSkin, 0, 0.05, 0, 1.0, 0.6, 0.72, { det: 3, amp: 0.07 });
  m.loft(TG31.hide, [[0.16, 1.08, 0.76], [0.3, 1.12, 0.8], [0.46, 1.06, 0.74]], { seg: 28, sub: 2 });
  v31Beads(m, TG31.bone, 0, 0.3, 0, 1.13, 0.81, -PI, PI * 0.9, 18, 0.08);
  // bone skull buckle
  m.blob(TG31.bone, 0, 0.27, 0.86, 0.3, 0.3, 0.2, { det: 3, amp: 0.05, spec: 0.3 });
  m.blob(0x1a120c, -0.11, 0.3, 1.02, 0.08, 0.09, 0.05, { det: 1 }); m.blob(0x1a120c, 0.11, 0.3, 1.02, 0.08, 0.09, 0.05, { det: 1 });
  for (const s of S2) m.horn(TG31.boneD, [[s * 0.2, 0.42, 0.9], [s * 0.46, 0.62, 0.9], [s * 0.52, 0.9, 0.84]], 0.07);
  // fur loincloth: real hanging tufts front and back, hide plates at the sides
  for (const z of [0.62, -0.62]) for (let k = 0; k < 15; k++) { const x = -0.72 + k * 0.103, L = 0.75 + 0.35 * hash(k * 5 + (z > 0 ? 1 : 2)); m.tube(k % 3 ? TG31.fur : TG31.furL, [[x, 0.15, z], [x * 1.05, -0.3, z * 1.14], [x * 1.1, -L, z * 1.02]], [0.11, 0.075, 0.008], { seg: 5, sub: 3, grain: 0.35 }); }
  for (const s of S2) { m.plate(TG31.hideD, s * 0.35, -0.3, 0, 0.82, 0.62, 0.72, s * PI / 2 - 0.62, 1.24, 0.9, 1.4, { t: 0.08 }); }
});
V31B('tg:torso', (m) => {
  // the trunk as one swelling form: narrow waist, barrel chest, sloping shoulders
  m.loft(tgSkin, [[-0.05, 0.86, 0.66, 0, 0], [0.45, 0.9, 0.7, 0, 0.06], [1.0, 1.2, 0.86, 0, 0.1], [1.55, 1.5, 0.98, 0, 0.08], [2.0, 1.55, 0.9, 0, 0], [2.4, 1.05, 0.66, 0, -0.04], [2.6, 0.55, 0.45, 0, 0]], { seg: 36, sub: 5, bump: (t, a) => 1 + 0.035 * Math.abs(Math.sin(a * 2)) * (t > 0.3 ? 1 : 0.3) });
  for (const s of S2) {
    m.blob(TG31.skinL, s * 0.55, 1.62, 0.78, 0.62, 0.45, 0.3, { det: 3, amp: 0.05 });   // pectorals
    m.blob(tgSkin, s * 1.36, 2.02, 0.02, 0.62, 0.56, 0.62, { det: 3, amp: 0.08, seed: s });   // shoulder mass
    for (let k = 0; k < 3; k++) m.blob(TG31.skin, s * 0.27, 0.95 - k * 0.3, 0.72 - k * 0.04, 0.25, 0.14, 0.14, { det: 2, amp: 0.04 });   // belly muscle
    m.tube(TG31.skinD, [[s * 0.3, 2.3, 0.45], [s * 0.85, 2.36, 0.4], [s * 1.35, 2.3, 0.2]], [0.09, 0.11, 0.07], { seg: 8 });   // collar line
  }
  m.tube(TG31.skinD, [[0, 1.95, 0.99], [0, 1.4, 1.08], [0, 0.5, 0.83], [0, 0.1, 0.72]], [0.03, 0.035, 0.03, 0.02], { seg: 6 });
  // old scars and a glowing rune brand over the heart
  for (const [a, b] of [[[-0.95, 2.0, 0.86], [-0.2, 1.25, 1.1]], [[0.5, 1.15, 1.04], [1.0, 0.65, 0.78]]]) m.tube(TG31.lip, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.06], b], 0.03, { seg: 5 });
  for (const [a, b] of [[[0.45, 1.95, 1.02], [0.72, 1.6, 1.08]], [[0.72, 1.6, 1.08], [0.5, 1.4, 1.09]], [[0.45, 1.66, 1.09], [0.85, 1.8, 0.99]]]) m.tube(TG31.rune, [a, b], 0.026, { seg: 5, glow: true });
  // leather harness across the chest with iron bosses
  m.tube(TG31.hide, [[-1.35, 2.3, 0.45], [-0.7, 1.9, 1.02], [0.15, 1.2, 1.13], [0.85, 0.55, 0.82], [1.0, 0.25, 0.45]], 0.12, { seg: 8, flatK: 0.4 });
  m.tube(TG31.hide, [[-1.35, 2.3, 0.45], [-1.2, 2.5, -0.2], [-0.2, 1.4, -0.95], [1.0, 0.3, -0.5]], 0.11, { seg: 8, flatK: 0.5 });
  for (const [x, y, z] of [[-0.95, 2.1, 0.9], [-0.28, 1.54, 1.14], [0.52, 0.86, 1.02]]) m.blob(TG31.ironL, x, y, z, 0.13, 0.13, 0.07, { det: 2, amp: 0, spec: 0.8 });
  // fur mantle over back and shoulders
  m.fur([TG31.fur, TG31.furD, TG31.furL], 0, 1.95, -0.35, 1.55, 0.95, 0.85, { n: 420, len: 0.55, w: 0.085, filter: (x, y, z) => z < 0.15 && y > -0.55 });
  m.blob(TG31.furD, 0, 1.85, -0.5, 1.35, 0.85, 0.66, { det: 3, amp: 0.14, freq: 4 });
  // iron pauldron with spikes on the left shoulder
  m.plate(TG31.iron, -1.45, 2.1, 0.02, 0.86, 0.72, 0.82, -PI, PI * 2, 0, 1.15, { t: 0.08, nu: 24, rim: TG31.ironL, spec: 0.75 });
  for (let k = 0; k < 4; k++) { const a = -2.3 + k * 0.45; m.horn(TG31.boneD, [[-1.45 + Math.sin(a) * 0.55, 2.62, Math.cos(a) * 0.55], [-1.45 + Math.sin(a) * 0.9, 3.0, Math.cos(a) * 0.82], [-1.45 + Math.sin(a) * 1.02, 3.4, Math.cos(a) * 0.9]], 0.14); }
  // necklace of fangs
  for (let k = 0; k < 13; k++) { const a = -1.15 + k * 0.19, x = Math.sin(a) * 1.02, y = 2.42 - Math.cos(a) * 0.55, z = 0.72 + Math.cos(a) * 0.3; m.blob(TG31.rope, x, y, z, 0.06, 0.06, 0.06, { det: 1 }); m.horn(TG31.bone, [[x, y - 0.02, z], [x * 1.02, y - 0.18, z + 0.07], [x * 1.0, y - 0.36, z + 0.02]], k % 2 ? 0.05 : 0.07); }
});
V31B('tg:head', (m) => {
  m.blob(tgSkin, 0, 0.9, -0.04, 0.95, 0.98, 0.9, { det: 4, amp: 0.045, seed: 3 });
  m.blob(tgSkin, 0, 0.36, 0.2, 0.76, 0.46, 0.72, { det: 3, amp: 0.05, seed: 5 });   // heavy jaw
  // mouth: a dark cleft, lips, broken tusks and teeth
  m.blob(0x1c0c0a, 0, 0.42, 0.83, 0.44, 0.11, 0.1, { det: 2, amp: 0 });
  m.tube(TG31.lip, [[-0.48, 0.46, 0.76], [-0.22, 0.53, 0.93], [0, 0.52, 0.96], [0.22, 0.53, 0.93], [0.48, 0.46, 0.76]], [0.04, 0.07, 0.06, 0.07, 0.04], { seg: 8 });
  m.tube(TG31.lip, [[-0.46, 0.4, 0.77], [-0.2, 0.29, 0.93], [0, 0.28, 0.95], [0.2, 0.29, 0.93], [0.46, 0.4, 0.77]], [0.04, 0.08, 0.085, 0.08, 0.04], { seg: 8 });
  for (let k = -3; k <= 3; k++) m.horn(TG31.boneD, [[k * 0.1, 0.49, 0.9], [k * 0.102, 0.44, 0.94], [k * 0.104, 0.39, 0.93]], 0.04);
  for (const s of S2) m.horn(TG31.bone, [[s * 0.36, 0.32, 0.86], [s * 0.47, 0.52, 1.0], [s * 0.46, s > 0 ? 0.82 : 0.68, 1.0]], 0.085);
  // flat broad nose with nostrils and a ring
  m.blob(TG31.skin, 0, 0.73, 0.89, 0.2, 0.19, 0.18, { det: 3, amp: 0.04 });
  for (const s of S2) { m.blob(TG31.skin, s * 0.15, 0.68, 0.88, 0.12, 0.11, 0.12, { det: 2 }); m.blob(0x241410, s * 0.11, 0.63, 1.0, 0.045, 0.035, 0.03, { det: 1 }); }
  m.tube(TG31.ironL, [[-0.1, 0.62, 1.01], [-0.08, 0.52, 1.07], [0, 0.49, 1.09], [0.08, 0.52, 1.07], [0.1, 0.62, 1.01]], 0.022, { seg: 6, spec: 0.9 });
  // the eye: socket, sclera, lids, brow
  m.blob(0x2a1610, 0, 1.15, 0.72, 0.46, 0.4, 0.22, { det: 3, amp: 0 });
  m.blob(0xf0e6cc, 0, 1.15, 0.8, 0.36, 0.3, 0.2, { det: 3, amp: 0, spec: 0.9, grain: 0.04 });
  m.tube(TG31.skinD, [[-0.45, 1.14, 0.8], [-0.24, 1.42, 0.97], [0, 1.47, 1.02], [0.24, 1.42, 0.97], [0.45, 1.14, 0.8]], [0.05, 0.1, 0.11, 0.1, 0.05], { seg: 8 });
  m.tube(TG31.skinD, [[-0.45, 1.14, 0.8], [-0.24, 0.9, 0.93], [0, 0.85, 0.97], [0.24, 0.9, 0.93], [0.45, 1.14, 0.8]], [0.04, 0.07, 0.075, 0.07, 0.04], { seg: 8 });
  m.tube(TG31.skin, [[-0.72, 1.36, 0.6], [-0.38, 1.62, 0.88], [0, 1.55, 0.98], [0.38, 1.62, 0.88], [0.72, 1.36, 0.6]], [0.09, 0.19, 0.16, 0.19, 0.09], { seg: 10 });
  m.tube(TG31.furD, [[-0.66, 1.5, 0.72], [-0.36, 1.74, 0.98], [-0.1, 1.64, 1.04]], [0.02, 0.07, 0.02], { seg: 6 });
  m.tube(TG31.furD, [[0.66, 1.5, 0.72], [0.36, 1.74, 0.98], [0.1, 1.64, 1.04]], [0.02, 0.07, 0.02], { seg: 6 });
  // ears with rings
  for (const s of S2) {
    m.tube(TG31.skin, [[s * 0.88, 0.75, 0.02], [s * 1.08, 0.98, -0.02], [s * 1.22, 1.34, -0.1]], [0.17, 0.14, 0.02], { seg: 9, flatK: 0.55 });
    m.tube(TG31.skinD, [[s * 0.94, 0.8, 0.1], [s * 1.06, 1.0, 0.07], [s * 1.14, 1.2, 0.0]], [0.06, 0.05, 0.02], { seg: 6 });
    m.tube(TG31.ironL, [[s * 0.99, 0.72, 0.04], [s * 1.12, 0.58, 0.06], [s * 1.02, 0.46, 0.06], [s * 0.92, 0.58, 0.05], [s * 0.99, 0.72, 0.04]], 0.028, { seg: 6, spec: 0.9 });
  }
  // two short ridged horns, a wild mane and a braided beard with bone beads
  for (const s of S2) m.horn(TG31.boneD, [[s * 0.5, 1.68, 0.22], [s * 0.82, 2.02, 0.18], [s * 0.86, 2.42, 0.32], [s * 0.7, 2.7, 0.55]], 0.17, { ridge: { a: 0.14, n: 7 } });
  m.fur([TG31.furD, 0x17100c, TG31.fur], 0, 1.12, -0.16, 0.92, 0.82, 0.86, { n: 340, len: 0.62, w: 0.07, comb: [0, -0.5, -0.7], filter: (x, y, z) => z < 0.25 && y > -0.2 && (y > 0.35 || z < -0.15) });
  for (let k = -4; k <= 4; k++) { const x = k * 0.13, L = 0.62 + (4 - Math.abs(k)) * 0.13; m.tube(TG31.furD, [[x, 0.2, 0.74 - Math.abs(x) * 0.3], [x * 1.12, -0.1, 0.82 - Math.abs(x) * 0.25], [x * 1.18, -L, 0.66 - Math.abs(x) * 0.2]], [0.1, 0.085, 0.01], { seg: 6, ridge: { a: 0.3, n: 5 } }); if (k % 2 === 0) m.blob(TG31.bone, x * 1.15, -L * 0.6, 0.78 - Math.abs(x) * 0.22, 0.07, 0.09, 0.07, { det: 1, spec: 0.3 }); }
});
V31S['gl:tgeye'] = () => { const m = new MB(); m.blob(0xff2a0a, 0, 1.15, 0.965, 0.17, 0.17, 0.06, { det: 3, amp: 0, glow: true, grain: 0 }); m.blob(0xffb040, 0, 1.15, 1.005, 0.1, 0.1, 0.035, { det: 2, amp: 0, glow: true, grain: 0 }); m.blob(0x1a0400, 0, 1.15, 1.035, 0.028, 0.11, 0.014, { det: 2, amp: 0, glow: true, grain: 0 }); m.blob(0xfff6e0, -0.06, 1.21, 1.035, 0.028, 0.028, 0.012, { det: 1, amp: 0, glow: true, grain: 0 }); return m.done(); };
V31B('tg:uarm', (m) => {
  m.tube(tgSkin, [[0, 0.1, 0], [0, -0.55, 0.06], [0, -1.15, 0.03], [0, -1.8, 0]], [0.56, 0.46, 0.5, 0.33], { seg: 18, sub: 7 });
  m.blob(tgSkin, 0, -0.75, 0.16, 0.4, 0.55, 0.38, { det: 3, amp: 0.05 });   // biceps
  m.blob(tgSkin, 0, -0.95, -0.17, 0.36, 0.5, 0.32, { det: 3, amp: 0.05, seed: 2 });
  m.loft(TG31.rope, [[-0.34, 0.54, 0.54], [-0.22, 0.56, 0.56]], { seg: 24, sub: 1, open: true });
});
V31B('tg:farm', (m) => {
  m.tube(tgSkin, [[0, 0.04, 0], [0, -0.45, 0.04], [0, -1.1, 0.02], [0, -1.75, 0]], [0.36, 0.5, 0.36, 0.27], { seg: 18, sub: 7 });
  m.blob(TG31.skinD, 0, 0, -0.06, 0.34, 0.34, 0.34, { det: 2 });
  // hide bracer bound with rope, iron studs
  m.loft(TG31.hideD, [[-1.6, 0.34, 0.34], [-1.25, 0.41, 0.41], [-0.85, 0.48, 0.48], [-0.62, 0.52, 0.52]], { seg: 24 });
  for (const y of [-0.72, -1.02, -1.34]) { const r = y > -0.8 ? 0.52 : y > -1.1 ? 0.47 : 0.41; m.loft(TG31.rope, [[y - 0.05, r, r], [y, r + 0.025, r + 0.025], [y + 0.05, r, r]], { seg: 24, sub: 2, open: true }); v31Beads(m, TG31.ironL, 0, y - 0.14, 0, r - 0.02, r - 0.02, -1.6, 1.6, 6, 0.05, 0.8); }
});
V31B('tg:fist', (m) => {
  m.blob(tgSkin, 0, -0.18, 0, 0.36, 0.34, 0.4, { det: 3, amp: 0.05 });
  for (let k = 0; k < 4; k++) {
    const x = -0.24 + k * 0.16;
    m.tube(TG31.skin, [[x, -0.16, 0.3], [x, -0.42, 0.4], [x, -0.58, 0.2], [x, -0.48, 0.02]], [0.1, 0.095, 0.085, 0.065], { seg: 9 });
    m.blob(TG31.skinL, x, -0.3, 0.39, 0.085, 0.085, 0.07, { det: 1 });
    m.horn(0x3a3226, [[x, -0.5, 0.05], [x, -0.46, -0.08], [x, -0.36, -0.13]], 0.055);
  }
  m.tube(TG31.skin, [[0.3, -0.05, 0.1], [0.4, -0.3, 0.3], [0.26, -0.48, 0.36]], [0.12, 0.11, 0.07], { seg: 9 });
});
V31B('tg:thigh', (m) => {
  m.tube(tgSkin, [[0, 0.15, 0], [0, -0.45, 0.06], [0, -1.1, 0.04], [0, -1.65, 0]], [0.62, 0.62, 0.46, 0.36], { seg: 18, sub: 7 });
  m.blob(tgSkin, 0, -0.7, 0.2, 0.42, 0.62, 0.36, { det: 3, amp: 0.05 });
  m.fur([TG31.fur, TG31.furL, TG31.furD], 0, -0.2, 0, 0.66, 0.42, 0.68, { n: 150, len: 0.5, w: 0.075, filter: (x, y) => y < 0.4 });
});
V31B('tg:shin', (m) => {
  m.tube(tgSkin, [[0, 0.08, 0], [0, -0.45, -0.06], [0, -1.05, 0], [0, -1.55, 0]], [0.37, 0.48, 0.3, 0.27], { seg: 18, sub: 7 });
  m.blob(TG31.skinL, 0, 0.0, 0.26, 0.22, 0.22, 0.14, { det: 2 });
  m.loft(TG31.hideD, [[-1.55, 0.34, 0.36], [-1.2, 0.4, 0.42], [-0.8, 0.47, 0.5], [-0.5, 0.5, 0.52]], { seg: 24 });
  for (const y of [-0.6, -0.92, -1.26]) { const r = y > -0.7 ? 0.5 : y > -1.0 ? 0.465 : 0.415; m.loft(TG31.rope, [[y - 0.045, r, r + 0.02], [y, r + 0.025, r + 0.05], [y + 0.045, r, r + 0.02]], { seg: 24, sub: 2, open: true }); }
  m.plate(TG31.iron, 0, -0.55, 0.1, 0.42, 0.5, 0.48, -0.8, 1.6, 0.35, 1.7, { rim: TG31.ironL, spec: 0.75 });
  m.horn(TG31.boneD, [[0, -0.32, 0.55], [0, -0.14, 0.72], [0, 0.1, 0.75]], 0.09);
  m.fur([TG31.fur, TG31.furD], 0, -1.32, 0, 0.42, 0.16, 0.44, { n: 80, len: 0.26, w: 0.06 });
});
V31B('tg:foot', (m) => {
  m.blob(tgSkin, 0, -0.08, 0.2, 0.42, 0.25, 0.66, { det: 3, amp: 0.05 });
  m.blob(tgSkin, 0, 0.02, -0.04, 0.3, 0.3, 0.34, { det: 2 });
  for (let k = 0; k < 5; k++) {
    const x = -0.28 + k * 0.14, z = 0.82 - Math.abs(k - 1) * 0.05, r = k === 1 ? 0.12 : 0.095;
    m.blob(TG31.skin, x, -0.16, z, r, r * 0.9, r * 1.4, { det: 2 });
    m.horn(0x3a3226, [[x, -0.1, z + 0.1], [x, -0.12, z + 0.24], [x, -0.22, z + 0.3]], r * 0.55);
  }
});

// the small parts the older builder hangs on the body: scars, eyelid, the roaring mouth, belt kit
V31B('tg:head2', (m) => {
  m.tube(TG31.lip, [[0.42, 1.0, 0.83], [0.56, 0.84, 0.8], [0.66, 0.62, 0.66]], [0.012, 0.035, 0.012], { seg: 5 });
  for (const [x, y, z, r] of [[-0.62, 0.92, 0.66, 0.06], [-0.3, 1.78, 0.68, 0.045], [-0.42, 0.62, 0.7, 0.05]]) m.blob(TG31.skinL, x, y, z, r, r, r, { det: 2 });
});
V31B('tg:lid', (m) => {
  m.blob(TG31.skin, 0, 0, 0.02, 0.42, 0.34, 0.3, { det: 3, amp: 0.02 });
  m.tube(TG31.skinD, [[-0.4, -0.04, 0.2], [0, -0.14, 0.34], [0.4, -0.04, 0.2]], [0.02, 0.05, 0.02], { seg: 6 });
  for (let k = 0; k < 7; k++) m.horn(TG31.furD, [[-0.27 + k * 0.09, -0.14, 0.3], [-0.29 + k * 0.096, -0.24, 0.35], [-0.3 + k * 0.1, -0.3, 0.33]], 0.02);
});
V31B('tg:maw', (m) => {
  m.blob(0x14040a, 0, 0, 0.14, 0.42, 0.24, 0.14, { det: 3, amp: 0, grain: 0 });
  m.tube(0x8a2a24, [[0, -0.1, 0.18], [0, -0.06, 0.3], [0, -0.14, 0.36]], [0.12, 0.13, 0.06], { seg: 9, flatK: 0.4 });
  for (let k = -3; k <= 3; k++) m.horn(TG31.boneD, [[k * 0.11, 0.2, 0.24], [k * 0.112, 0.13, 0.3], [k * 0.114, 0.05, 0.3]], 0.04);
});
V31B('tg:jaw', (m) => {
  m.tube(tgSkin, [[-0.6, 0.16, 0.14], [-0.44, -0.14, 0.44], [0, -0.22, 0.56], [0.44, -0.14, 0.44], [0.6, 0.16, 0.14]], [0.08, 0.17, 0.19, 0.17, 0.08], { seg: 12 });
  m.tube(TG31.lip, [[-0.46, -0.02, 0.45], [0, -0.07, 0.66], [0.46, -0.02, 0.45]], [0.04, 0.075, 0.04], { seg: 8 });
  for (let k = -3; k <= 3; k++) m.horn(TG31.boneD, [[k * 0.1, -0.08, 0.62], [k * 0.102, -0.01, 0.64], [k * 0.104, 0.05, 0.62]], 0.038);
  for (const s of S2) m.horn(TG31.bone, [[s * 0.36, -0.08, 0.56], [s * 0.46, 0.1, 0.66], [s * 0.45, s > 0 ? 0.36 : 0.26, 0.66]], 0.08);
  for (let k = -4; k <= 4; k++) { const x = k * 0.11; m.tube(TG31.furD, [[x, -0.3, 0.5 - Math.abs(x) * 0.4], [x * 1.1, -0.55, 0.56 - Math.abs(x) * 0.3], [x * 1.16, -0.86 + Math.abs(k) * 0.07, 0.44]], [0.08, 0.06, 0.008], { seg: 5 }); }
});
V31B('tg:torso2', (m) => {
  for (let k = 0; k < 3; k++) m.tube(TG31.lip, [[0.6 + k * 0.14, 2.0, 0.92], [0.76 + k * 0.14, 1.62, 0.97], [0.86 + k * 0.13, 1.28, 0.82]], [0.008, 0.028, 0.008], { seg: 5 });
});
V31B('tg:belt2', (m) => {
  m.loft(TG31.rope, [[0.4, 1.09, 0.76], [0.45, 1.13, 0.8], [0.5, 1.07, 0.75]], { seg: 32, sub: 2, open: true });
  m.horn(TG31.boneD, [[1.0, 0.36, 0.56], [1.18, 0.02, 0.66], [1.14, -0.32, 0.74], [0.94, -0.46, 0.8]], 0.14, { ridge: { a: 0.1, n: 8 } });
  m.blob(TG31.hide, -0.86, 0.08, 0.66, 0.24, 0.28, 0.16, { det: 3, amp: 0.07 });
  m.tube(TG31.hideD, [[-1.06, 0.24, 0.68], [-0.86, 0.3, 0.82], [-0.66, 0.24, 0.72]], 0.05, { seg: 7 });
  m.blob(TG31.ironL, -0.86, 0.18, 0.83, 0.05, 0.05, 0.03, { det: 1, spec: 0.8 });
});
V31B('tg:bracer', () => {});
V31B('tg:nails', (m) => { m.loft(TG31.rope, [[-0.04, 0.33, 0.33], [0.05, 0.36, 0.36], [0.14, 0.32, 0.32]], { seg: 20, sub: 2, open: true }); });
V31B('tg:kneewrap', (m) => { m.loft(TG31.hide, [[-0.18, 0.46, 0.5], [-0.04, 0.5, 0.56], [0.12, 0.44, 0.48]], { seg: 24, sub: 2, open: true }); });
V31B('tg:sandal', () => {});

/* ---------------- Evren: the great water serpent: scaled, finned, whiskered, crowned with antlers ---------------- */
const EV31 = { top: 0x1f5e58, top2: 0x2f8a6e, side: 0x58b07a, belly: 0xf0dc9a, belly2: 0xc8a862, fin: 0xc8327a, finD: 0x7a1e58, finL: 0xff6aa8, horn: 0xf0e2b8, gum: 0x8a1a2c, tooth: 0xfff8e4, eye: 0xd8ff40, scaleHi: 0x9ae8b0, gold: 0xe8b83a };
// colour around a serpent ring: dark back, lighter flank, gold belly; a diamond scale pattern
const evCol = (t, a, x, y, z) => {
  const up = Math.cos(a);
  if (up < -0.55) return (Math.floor((y + z) * 7) & 1) ? EV31.belly : EV31.belly2;
  const sc = Math.abs(((a * 5.1 + y * 9 + z * 9) % 2) - 1) + Math.abs(((a * 5.1 - y * 9 - z * 9) % 2) - 1);
  const base = mixC(EV31.side, EV31.top, clamp((up + 0.55) * 0.85, 0, 1));
  return sc > 1.35 || sc < -1.35 ? mixC(base, EV31.scaleHi, 0.45) : sc > 0.7 ? base : mixC(base, 0x0c2a2c, 0.28);
};
// one body segment lies along +z (towards the head); rings are laid along y then turned to z, so ang 0 = +z before the turn = belly after it
const evSegCol = (t, a, x, y, z) => evCol(t, a + PI, x, y, z);
function evSeg31(m, r, i) {
  const L = EVR_D * 0.62;
  m.loft(evSegCol, [[-L, r * 0.8, r * 0.78], [-L * 0.45, r * 0.98, r * 0.96], [L * 0.1, r * 1.05, r * 1.02], [L * 0.6, r * 0.95, r * 0.93], [L, r * 0.82, r * 0.8]], { seg: 26, sub: 3, spec: 0.55, rot: [PI / 2, 0, 0], grain: 0.1 });
  // overlapping back scales and a spined fin with membrane
  for (let k = -1; k <= 1; k++) m.plate(k ? EV31.top2 : EV31.top, 0, 0, k ? 0.05 : 0, r * 1.1, r * 1.1, r * 0.9, k * 0.9 + PI / 2 * 0 - 0.4, 0.8, 0.15, 0.6, { t: 0.03, nu: 6, nv: 4, spec: 0.6, rim: EV31.gold });
  const h = r * (i & 1 ? 0.95 : 0.6);
  m.horn(EV31.gold, [[0, r * 0.92, 0.1], [0, r + h * 0.6, -0.05], [0, r + h, -0.34]], 0.05);
  m.tube(EV31.fin, [[0, r * 0.95, 0.4], [0, r + h * 0.45, 0.0], [0, r + h * 0.75, -0.32], [0, r * 0.9, -0.5]], [0.02, h * 0.28, h * 0.2, 0.02], { seg: 8, flatK: 0.09, spec: 0.3 });
  for (const s of S2) { m.blob(EV31.scaleHi, s * r * 0.98, r * 0.1, 0.12, 0.04, 0.07, 0.09, { det: 1, spec: 0.8 }); m.blob(EV31.scaleHi, s * r * 0.9, r * 0.42, -0.24, 0.035, 0.06, 0.08, { det: 1, spec: 0.8 }); }
}
for (let b = 0; b < 4; b++) for (let p = 0; p < 2; p++) V31B('ev:seg' + b + p, (m) => evSeg31(m, EVR_R(b * 6 + 2), p));
V31B('ev:head', (m) => {
  // skull and long snout, built along +z
  m.tube(evCol, [[0, 0.05, -0.55], [0, 0.14, -0.1], [0, 0.16, 0.35], [0, 0.08, 0.85], [0, 0.08, 1.22], [0, 0.04, 1.42]], [0.5, 0.56, 0.44, 0.28, 0.24, 0.08], { seg: 24, sub: 6, spec: 0.55, flatK: 0.8 });
  m.blob(EV31.gum, 0, -0.14, 0.62, 0.26, 0.05, 0.62, { det: 2, amp: 0 });
  for (const s of S2) {
    // brow ridge, eye socket and glowing eye with a slit pupil
    m.tube(EV31.top, [[s * 0.34, 0.3, 0.55], [s * 0.45, 0.52, 0.24], [s * 0.42, 0.52, -0.18], [s * 0.36, 0.62, -0.5]], [0.06, 0.14, 0.09, 0.02], { seg: 9, spec: 0.5 });
    m.blob(0x0a1412, s * 0.4, 0.3, 0.32, 0.12, 0.14, 0.18, { det: 2, amp: 0 });
    m.blob(EV31.eye, s * 0.45, 0.31, 0.34, 0.085, 0.1, 0.13, { det: 2, amp: 0, glow: true, grain: 0 });
    m.blob(0x140a00, s * 0.528, 0.31, 0.37, 0.016, 0.085, 0.022, { det: 1, amp: 0, glow: true, grain: 0 });
    // nostrils
    m.blob(EV31.top2, s * 0.14, 0.24, 1.2, 0.1, 0.08, 0.12, { det: 2, spec: 0.5 }); m.blob(0x0a0e0c, s * 0.16, 0.27, 1.3, 0.04, 0.035, 0.03, { det: 1 });
    // upper teeth and two sabre fangs
    for (let k = 0; k < 8; k++) { const z = 0.2 + k * 0.135, w = 0.34 - k * 0.022; m.horn(EV31.tooth, [[s * w, -0.08, z], [s * (w + 0.015), -0.18, z + 0.01], [s * w, -0.27, z - 0.03]], 0.035); }
    m.horn(EV31.tooth, [[s * 0.2, -0.05, 1.2], [s * 0.25, -0.32, 1.28], [s * 0.2, -0.55, 1.12]], 0.075);
    // branching antlers
    m.horn(EV31.horn, [[s * 0.3, 0.48, -0.1], [s * 0.56, 0.98, -0.35], [s * 0.7, 1.32, -0.82], [s * 0.66, 1.5, -1.35]], 0.13, { ridge: { a: 0.1, n: 9 } });
    m.horn(EV31.horn, [[s * 0.55, 0.96, -0.34], [s * 0.82, 1.3, -0.22], [s * 0.86, 1.62, -0.3]], 0.07);
    m.horn(EV31.horn, [[s * 0.68, 1.3, -0.8], [s * 0.98, 1.46, -0.95], [s * 1.1, 1.7, -1.15]], 0.055);
    // long whiskers and cheek fins
    m.tube(EV31.gold, [[s * 0.18, 0.12, 1.34], [s * 0.75, 0.3, 1.45], [s * 1.25, -0.05, 1.0], [s * 1.55, 0.25, 0.35], [s * 1.8, 0.05, -0.2]], [0.045, 0.035, 0.028, 0.018, 0.004], { seg: 6, spec: 0.7 });
    for (let k = 0; k < 4; k++) {
      const y = 0.3 - k * 0.2, tip = [s * (1.05 - k * 0.08), y + 0.34 - k * 0.22, -0.72 - k * 0.04];
      m.horn(EV31.gold, [[s * 0.42, y * 0.6, -0.12], [s * 0.78, y + 0.1 - k * 0.08, -0.4], tip], 0.035);
      m.tube(k & 1 ? EV31.fin : EV31.finD, [[s * 0.44, y * 0.55, -0.22], [s * 0.72, y - 0.04 - k * 0.1, -0.52], [tip[0] * 0.96, tip[1] - 0.08, tip[2] - 0.04]], [0.03, 0.17, 0.02], { seg: 8, flatK: 0.12 });
    }
  }
  // crest of spines down the brow
  for (let k = 0; k < 6; k++) { const z = 0.5 - k * 0.2, y = 0.5 + Math.min(k, 3) * 0.05; m.horn(k & 1 ? EV31.gold : EV31.finL, [[0, y, z], [0, y + 0.22 + k * 0.035, z - 0.12], [0, y + 0.3 + k * 0.06, z - 0.4]], 0.05 + k * 0.006); }
  m.blob(0xd8fff0, 0, 0.6, 0.12, 0.09, 0.09, 0.09, { det: 2, amp: 0, glow: true });   // the pearl on his brow
});
V31B('ev:jaw', (m) => {
  m.tube((t, a) => (Math.cos(a) > 0.1 ? EV31.gum : EV31.belly), [[0, -0.02, -0.35], [0, -0.16, 0.25], [0, -0.2, 0.75], [0, -0.16, 1.18]], [0.36, 0.32, 0.23, 0.07], { seg: 18, sub: 6, flatK: 0.55, spec: 0.4 });
  for (const s of S2) {
    for (let k = 0; k < 7; k++) { const z = 0.22 + k * 0.135, w = 0.27 - k * 0.022; m.horn(EV31.tooth, [[s * w, -0.12, z], [s * (w + 0.01), -0.03, z], [s * w, 0.06, z - 0.03]], 0.03); }
    m.horn(EV31.tooth, [[s * 0.11, -0.13, 1.1], [s * 0.13, 0.08, 1.16], [s * 0.1, 0.22, 1.06]], 0.05);
  }
  m.tube(0xd8304c, [[0, -0.08, -0.1], [0, -0.04, 0.5], [0, -0.06, 0.95], [0, 0.04, 1.25]], [0.1, 0.11, 0.07, 0.012], { seg: 9, flatK: 0.35, spec: 0.6 });
  for (let k = 0; k < 9; k++) { const x = (k - 4) * 0.07; m.tube(EV31.finD, [[x, -0.2, 0.55 - Math.abs(x)], [x * 1.3, -0.5, 0.4 - Math.abs(x)], [x * 1.5, -0.78 - hash(k) * 0.2, 0.15]], [0.05, 0.03, 0.004], { seg: 5 }); }
});
V31B('ev:tail', (m) => {
  m.tube(evCol, [[0, 0, -0.35], [0, 0, 0.3], [0, 0.02, 1.0], [0, 0.06, 1.55]], [0.3, 0.22, 0.12, 0.03], { seg: 18, spec: 0.55 });
  for (const [dy, l] of [[0.75, 1.0], [0.35, 1.25], [-0.02, 1.05], [-0.42, 0.85]]) {
    m.horn(EV31.gold, [[0, 0.02, 0.85], [0, dy * 0.55, 1.35], [0, dy, 0.9 + l]], 0.035);
    m.tube(EV31.fin, [[0, 0.02, 0.75], [0, dy * 0.45, 1.25], [0, dy * 0.92, 0.85 + l]], [0.02, 0.24, 0.02], { seg: 8, flatK: 0.08 });
  }
});

/* ---------------- Albastı: the fog hag, tall and gaunt in layered rags, streaming white hair ---------------- */
const AB31 = { skin: 0xd8e0d8, skinD: 0x9aa8a6, skinDD: 0x5c6a72, robe: 0x4a5a68, robe2: 0x6a7e88, robe3: 0x2c3644, robeL: 0x9ab0b4, hair: 0xe8ece8, hair2: 0xaab8bc, hair3: 0xf8fbf8, cord: 0x6a3a34, bone: 0xe0d6ba, claw: 0x241c22, lip: 0x5a2030, eye: 0xff2a2a, wisp: 0x8affd8 };
const abRobeCol = (t, a, x, y, z) => mixC(mixC(AB31.robe3, AB31.robe, clamp(t * 1.8, 0, 1)), AB31.robe2, clamp((Math.sin(a * 11 + y * 1.2) * 0.5 + 0.2) * t, 0, 1));
V31B('ab:robe', (m) => {
  // a long gown with deep folds, flaring into the fog
  m.loft(abRobeCol, [[0.15, 1.12, 0.98], [0.55, 0.86, 0.76], [1.3, 0.56, 0.48], [2.1, 0.42, 0.34], [2.6, 0.4, 0.3], [3.0, 0.56, 0.36], [3.25, 0.62, 0.34], [3.42, 0.3, 0.22]], { seg: 48, sub: 5, grain: 0.22, bump: (t, a) => 1 + (0.2 * (1 - t) * (1 - t) + 0.02) * Math.sin(a * 11 + t * 4) + 0.05 * (1 - t) * Math.sin(a * 5) });
  for (let k = 0; k < 34; k++) {   // torn hem and hanging rags
    const a = k / 34 * PI * 2, r = 1.08 + 0.1 * hash(k + 40), x = Math.sin(a) * r, z = Math.cos(a) * r * 0.88;
    m.tube(k % 3 === 0 ? AB31.robeL : k % 3 === 1 ? AB31.robe : AB31.robe3, [[x * 0.92, 0.6, z * 0.92], [x, 0.18, z], [x * (1.1 + 0.2 * hash(k)), -0.3 - 0.5 * hash(k + 41), z * (1.1 + 0.2 * hash(k + 1))]], [0.12, 0.09, 0.006], { seg: 5, flatK: 0.25 });
  }
  for (const [y0, rr, n] of [[2.2, 0.47, 9], [1.4, 0.6, 11]]) for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + y0; m.tube(AB31.robeL, [[Math.sin(a) * rr, y0, Math.cos(a) * rr * 0.82], [Math.sin(a) * rr * 1.25, y0 - 0.5, Math.cos(a) * rr * 1.05], [Math.sin(a) * rr * 1.3, y0 - 1.0 - hash(k) * 0.3, Math.cos(a) * rr * 1.1]], [0.09, 0.06, 0.004], { seg: 5, flatK: 0.2 }); }
  // corded belt, bone charms, crossed cords, high collar
  m.loft(AB31.cord, [[2.34, 0.43, 0.32], [2.42, 0.46, 0.35], [2.5, 0.43, 0.32]], { seg: 28, sub: 2, open: true });
  for (let k = 0; k < 7; k++) { const x = -0.3 + k * 0.1, L = 0.28 + 0.3 * hash(k + 9); m.tube(AB31.cord, [[x, 2.4, 0.33], [x * 1.1, 2.4 - L, 0.42]], 0.012, { seg: 4 }); m.blob(AB31.bone, x * 1.1, 2.36 - L, 0.43, 0.045, 0.07, 0.04, { det: 1, spec: 0.3 }); }
  for (const s of S2) {
    m.tube(AB31.cord, [[s * 0.5, 3.2, 0.26], [0, 2.75, 0.42], [-s * 0.36, 2.45, 0.3]], 0.025, { seg: 5 });
    m.blob(abRobeCol, s * 0.56, 3.2, -0.02, 0.3, 0.24, 0.3, { det: 3, amp: 0.2, freq: 3.4 });
    for (let k = 0; k < 5; k++) m.horn(AB31.robe3, [[s * (0.5 + k * 0.05), 3.28, -0.18 + k * 0.08], [s * (0.78 + k * 0.05), 3.5, -0.26 + k * 0.09], [s * (0.92 + k * 0.03), 3.82 - k * 0.04, -0.36 + k * 0.1]], 0.07, { spec: 0 });
  }
  for (let k = -4; k <= 4; k++) m.blob(AB31.bone, k * 0.085, 3.05 - 0.14 + Math.abs(k) * 0.035, 0.4 - Math.abs(k) * 0.025, 0.05, 0.06, 0.04, { det: 1, spec: 0.35 });
  m.blob(AB31.wisp, 0, 2.82, 0.42, 0.09, 0.11, 0.05, { det: 2, amp: 0, glow: true });
});
V31B('ab:head', (m) => {
  m.tube(AB31.skinD, [[0, -0.3, -0.04], [0, 0.0, 0]], [0.1, 0.12], { seg: 10 });
  m.loft(AB31.skin, [[-0.22, 0.07, 0.07, 0, 0.16], [-0.06, 0.17, 0.18, 0, 0.1], [0.14, 0.23, 0.26, 0, 0.03], [0.34, 0.3, 0.31, 0, 0], [0.56, 0.29, 0.32, 0, -0.03], [0.74, 0.16, 0.2, 0, -0.04]], { seg: 28, sub: 4, grain: 0.1 });
  for (const s of S2) {
    m.blob(0x1a1016, s * 0.125, 0.37, 0.255, 0.098, 0.085, 0.06, { det: 2, amp: 0 });
    m.tube(AB31.skinD, [[s * 0.03, 0.47, 0.3], [s * 0.14, 0.52, 0.32], [s * 0.27, 0.44, 0.22]], [0.025, 0.045, 0.02], { seg: 7 });
    m.blob(AB31.skinD, s * 0.19, 0.19, 0.19, 0.06, 0.1, 0.07, { det: 2 });
    m.tube(AB31.skinDD, [[s * 0.2, 0.27, 0.23], [s * 0.15, 0.12, 0.25], [s * 0.1, 0.02, 0.24]], [0.012, 0.015, 0.004], { seg: 4 });
    m.horn(AB31.skinD, [[s * 0.28, 0.36, 0], [s * 0.42, 0.46, -0.06], [s * 0.52, 0.64, -0.16]], 0.055, { spec: 0 });   // pointed ears
    m.tube(0x6a2030, [[s * 0.13, 0.31, 0.29], [s * 0.135, 0.14, 0.3], [s * 0.11, -0.02, 0.24]], [0.012, 0.009, 0.003], { seg: 4 });   // tears
  }
  m.tube(AB31.skin, [[0, 0.44, 0.3], [0, 0.3, 0.38], [0, 0.19, 0.44], [0, 0.14, 0.4]], [0.035, 0.035, 0.045, 0.012], { seg: 9 });
  m.blob(0x14040a, 0, 0.045, 0.262, 0.1, 0.045, 0.035, { det: 2, amp: 0 });
  m.tube(AB31.lip, [[-0.12, 0.04, 0.24], [-0.05, 0.095, 0.295], [0, 0.08, 0.3], [0.05, 0.095, 0.295], [0.12, 0.04, 0.24]], [0.008, 0.02, 0.016, 0.02, 0.008], { seg: 5 });
  m.tube(AB31.lip, [[-0.11, 0.035, 0.245], [0, -0.015, 0.285], [0.11, 0.035, 0.245]], [0.008, 0.024, 0.008], { seg: 5 });
  for (const s of S2) m.horn(0xfff4e0, [[s * 0.045, 0.075, 0.29], [s * 0.05, 0.035, 0.3], [s * 0.045, 0.0, 0.29]], 0.014);
  // hair: long wavy locks framing the face and falling to the water
  for (let k = 0; k < 46; k++) {
    const u = k / 45, a = -PI * 0.98 + u * PI * 1.96, front = Math.abs(a) < 0.95;
    if (front && Math.abs(a) < 0.5) continue;
    const A = a + PI * 0 , sx = Math.sin(A), cz = Math.cos(A), L = 1.5 + 1.4 * hash(k + 60), w = Math.sin(k * 2.3) * 0.12;
    m.tube([AB31.hair, AB31.hair2, AB31.hair3][k % 3], [[sx * 0.14, 0.72, cz * 0.16 - 0.04], [sx * 0.38, 0.45, cz * 0.34 - 0.06], [sx * (0.42 + w), -0.3, cz * 0.28 - 0.14], [sx * (0.56 - w), -L * 0.66, cz * 0.34 - 0.18], [sx * (0.5 + w * 2), -L, cz * 0.4 - 0.22]], [0.045, 0.055, 0.048, 0.032, 0.004], { seg: 5, sub: 4, spec: 0.15 });
  }
  m.blob(AB31.hair, 0, 0.6, -0.08, 0.34, 0.25, 0.36, { det: 3, amp: 0.1, freq: 3 });
  // a crown of dead twigs
  for (let k = -3; k <= 3; k++) { const x = k * 0.09; m.horn(0x3a2e2a, [[x, 0.74, 0.02 - Math.abs(x) * 0.3], [x * 1.6, 0.98 - Math.abs(k) * 0.03, -0.04], [x * 1.9 + Math.sin(k) * 0.06, 1.2 - Math.abs(k) * 0.07, -0.08]], 0.035, { spec: 0 }); }
  m.blob(AB31.wisp, 0, 0.66, 0.27, 0.04, 0.055, 0.025, { det: 2, amp: 0, glow: true });
});
V31S['gl:ab:eyes'] = () => { const m = new MB(); for (const s of S2) { m.blob(AB31.eye, s * 0.125, 0.375, 0.305, 0.055, 0.042, 0.02, { det: 2, amp: 0, glow: true, grain: 0 }); m.blob(0xffd0a0, s * 0.125, 0.375, 0.324, 0.014, 0.034, 0.008, { det: 1, amp: 0, glow: true, grain: 0 }); } return m.done(); };
V31B('ab:hairback', (m) => {
  for (let k = 0; k < 44; k++) {
    const x = -0.55 + (k / 43) * 1.1, L = 2.6 + hash(k + 71) * 1.4, z = -hash(k + 70) * 0.3, w = Math.sin(k * 1.7) * 0.16;
    m.tube([AB31.hair, AB31.hair2, AB31.hair3][k % 3], [[x * 0.5, 0.55, z], [x * 0.9, -0.1, z - 0.18], [x + w, -L * 0.45, z - 0.3], [x * 1.3 - w, -L * 0.75, z - 0.42], [x * 1.45 + w, -L, z - 0.55]], [0.05, 0.07, 0.055, 0.034, 0.004], { seg: 5, sub: 4, spec: 0.15 });
  }
});
V31B('ab:uarm', (m) => {
  m.tube(AB31.skinD, [[0, 0, 0], [0, -0.7, 0.02], [0, -1.5, 0]], [0.13, 0.085, 0.08], { seg: 10 });
  m.loft(abRobeCol, [[-1.05, 0.34, 0.3], [-0.7, 0.24, 0.22], [-0.3, 0.2, 0.19], [0.06, 0.22, 0.2]], { seg: 24, open: true, bump: (t, a) => 1 + 0.18 * (1 - t) * Math.sin(a * 7) });
  for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2; m.tube(k & 1 ? AB31.robe3 : AB31.robe2, [[Math.sin(a) * 0.3, -0.98, Math.cos(a) * 0.27], [Math.sin(a) * 0.36, -1.35 - 0.35 * hash(k + 80), Math.cos(a) * 0.32 - 0.1]], [0.07, 0.004], { seg: 4, flatK: 0.2 }); }
});
V31B('ab:farm', (m) => {
  m.tube(AB31.skin, [[0, 0, 0], [0, -0.55, 0.01], [0, -1.45, 0]], [0.085, 0.082, 0.05], { seg: 10 });
  m.blob(AB31.skinD, 0, 0, 0, 0.1, 0.11, 0.1, { det: 2 });
  for (const s of S2) m.tube(AB31.skinDD, [[s * 0.04, -0.15, 0.07], [s * 0.03, -0.8, 0.072], [s * 0.015, -1.3, 0.05]], 0.012, { seg: 4 });
  for (const y of [-0.85, -1.05]) m.loft(AB31.cord, [[y - 0.03, 0.082, 0.082], [y, 0.092, 0.092], [y + 0.03, 0.082, 0.082]], { seg: 12, sub: 2, open: true });
});
V31B('ab:hand', (m) => {
  m.blob(AB31.skin, 0, -0.08, 0, 0.11, 0.11, 0.06, { det: 2 });
  for (let k = 0; k < 4; k++) {
    const x = -0.075 + k * 0.05, L = k === 0 || k === 3 ? 0.42 : 0.52;
    m.tube(AB31.skinD, [[x, -0.12, 0], [x * 1.7, -0.3, 0.04], [x * 2.1, -L + 0.04, 0.05]], [0.028, 0.022, 0.016], { seg: 6 });
    m.blob(AB31.skin, x * 1.7, -0.3, 0.04, 0.028, 0.028, 0.028, { det: 1 });
    m.horn(AB31.claw, [[x * 2.1, -L + 0.05, 0.05], [x * 2.3, -L - 0.12, 0.09], [x * 2.15, -L - 0.24, 0.2]], 0.022, { spec: 0.7 });
  }
  m.tube(AB31.skinD, [[0.09, -0.05, 0.02], [0.18, -0.18, 0.1], [0.17, -0.3, 0.16]], [0.032, 0.022, 0.014], { seg: 6 });
  m.horn(AB31.claw, [[0.17, -0.29, 0.16], [0.16, -0.38, 0.22], [0.12, -0.42, 0.3]], 0.02, { spec: 0.7 });
});
