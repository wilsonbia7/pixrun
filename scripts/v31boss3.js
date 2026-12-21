/* ===== V31 · bosses III: Erlik's envoy, the Ice Beast, the Sand Djinn, the Grey-Blue Horse, sculpted. Same joints as before. ===== */
// a skull facing +z, glowing sockets
function v31Skull(m, x, y, z, r, bone, eye) {
  m.blob(bone, x, y, z, r, r * 0.95, r * 0.9, { det: 3, amp: 0.04 });
  m.blob(bone, x, y - r * 0.68, z + r * 0.34, r * 0.58, r * 0.38, r * 0.48, { det: 2, amp: 0.04 });
  for (const s of S2) { m.blob(0x14101a, x + s * r * 0.38, y - r * 0.04, z + r * 0.75, r * 0.27, r * 0.25, r * 0.2, { det: 2, amp: 0 }); m.blob(eye, x + s * r * 0.38, y - r * 0.05, z + r * 0.9, r * 0.12, r * 0.12, r * 0.08, { det: 2, amp: 0, glow: true, grain: 0 }); }
  m.blob(0x14101a, x, y - r * 0.4, z + r * 0.86, r * 0.09, r * 0.13, r * 0.07, { det: 1, amp: 0 });
  for (let k = -3; k <= 3; k++) m.horn(bone, [[x + k * r * 0.12, y - r * 0.7, z + r * 0.76], [x + k * r * 0.122, y - r * 0.86, z + r * 0.8], [x + k * r * 0.124, y - r * 0.98, z + r * 0.76]], r * 0.055);
}

/* ---------------- Erlik's envoy: a tall shade in layered violet robes, bone armour, a horned skull, a soul staff ---------------- */
const EL31 = { robe: 0x4a3470, robe2: 0x6a4c98, robeD: 0x2a1c46, robeDD: 0x160e26, bone: 0xece2c8, boneD: 0xb4a684, iron: 0x54505e, ironL: 0x8c8898, ember: 0xff4a24, ember2: 0xff9a40, acid: 0xf0e040, ghost: 0xb8e0ff, root: 0x4a3224 };
const elCol = (t, a, x, y, z) => mixC(mixC(EL31.robeDD, EL31.robe, clamp(t * 1.5, 0, 1)), EL31.robe2, clamp(Math.sin(a * 9 + y * 0.8) * 0.55, 0, 1) * clamp(0.3 + t, 0, 1));
V31B('elc:robe', (m) => {
  m.loft(elCol, [[0.35, 1.5, 1.25], [0.9, 1.22, 1.02], [1.8, 0.92, 0.76], [2.7, 0.7, 0.56], [3.3, 0.92, 0.66], [3.85, 1.0, 0.6], [4.25, 0.45, 0.36]], { seg: 48, sub: 5, open: true, bump: (t, a) => 1 + (1 - t) * 0.16 * Math.abs(Math.sin(a * 7)) });
  // tattered ends, each with a cold light at the tip
  for (let k = 0; k < 20; k++) { const a = k / 20 * PI * 2, sa = Math.sin(a), ca = Math.cos(a), L = 0.05 + hash(k + 40) * 0.2; m.tube(k & 1 ? EL31.robe : EL31.robeD, [[sa * 1.45, 0.75, ca * 1.2], [sa * 1.6, 0.42, ca * 1.34], [sa * 1.68, L, ca * 1.42]], [0.22, 0.15, 0.008], { seg: 6, flatK: 0.3, n: [ca, 0, -sa] }); m.blob(EL31.ghost, sa * 1.68, L, ca * 1.42, 0.035, 0.07, 0.035, { det: 1, amp: 0, glow: true, grain: 0 }); }
  // the open front: a darker inner robe with a column of burning signs and a sash
  m.tube(EL31.robeDD, [[0, 3.1, 0.66], [0, 2.2, 0.8], [0, 1.2, 1.06], [0, 0.45, 1.33]], [0.2, 0.26, 0.33, 0.42], { seg: 10, flatK: 0.25, n: [1, 0, 0] });
  for (const s of S2) m.tube(0xc89a48, [[s * 0.18, 3.2, 0.72], [s * 0.3, 2.2, 0.88], [s * 0.38, 1.2, 1.14], [s * 0.5, 0.45, 1.42]], 0.035, { seg: 6, spec: 0.8 });
  for (let k = 0; k < 5; k++) { const y = 2.25 - k * 0.38, z = 0.86 + k * 0.125; m.tube(EL31.ember, [[-0.12, y, z], [0, y + 0.12, z - 0.02], [0.12, y, z], [0, y - 0.12, z + 0.02], [-0.12, y, z]], 0.022, { seg: 5, glow: true }); m.blob(EL31.ember2, 0, y, z + 0.015, 0.035, 0.045, 0.02, { det: 1, amp: 0, glow: true, grain: 0 }); }
  m.loft(EL31.iron, [[2.5, 0.74, 0.6], [2.62, 0.8, 0.66], [2.74, 0.73, 0.59]], { seg: 32, sub: 2, spec: 0.75 });
  v31Skull(m, 0, 2.62, 0.72, 0.19, EL31.bone, EL31.ember);
  // rib cage worn as a breastplate, spiked pauldrons, chains
  m.tube(EL31.boneD, [[0, 3.9, 0.62], [0, 3.45, 0.75], [0, 3.0, 0.68]], [0.08, 0.075, 0.04], { seg: 8 });
  for (let k = 0; k < 4; k++) for (const s of S2) { const y = 3.8 - k * 0.22; m.tube(EL31.bone, [[0, y, 0.72], [s * 0.45, y + 0.05, 0.68], [s * (0.82 - k * 0.07), y - 0.1, 0.34]], [0.055, 0.045, 0.012], { seg: 6 }); }
  for (const s of S2) {
    m.plate(EL31.iron, s * 1.0, 3.75, 0, 0.66, 0.5, 0.62, -PI, PI * 2, 0, 1.3, { t: 0.08, nu: 22, rim: 0xc89a48, spec: 0.8 });
    v31Skull(m, s * 1.22, 4.02, 0.42, 0.2, EL31.bone, EL31.ember);
    for (let k = 0; k < 3; k++) m.horn(EL31.boneD, [[s * (0.92 + k * 0.2), 4.2 - k * 0.08, -0.12], [s * (1.15 + k * 0.3), 4.65 - k * 0.14, -0.26], [s * (1.16 + k * 0.38), 5.1 - k * 0.28, -0.2]], 0.11);
    for (let i = 0; i < 12; i++) m.loft(EL31.ironL, [[-0.03, 0.08, 0.08], [0.03, 0.08, 0.08]], { seg: 8, sub: 1, spec: 0.8, rot: [i & 1 ? PI / 2 : 0.3, 0, 0], pos: [s * (0.92 - i * 0.015), 3.5 - i * 0.19, 0.55 + i * 0.022] });
  }
  // the high collar behind the head
  for (let k = -4; k <= 4; k++) { const a = PI + k * 0.27; m.tube(k & 1 ? EL31.robe2 : EL31.robeD, [[Math.sin(a) * 0.6, 3.85, Math.cos(a) * 0.5], [Math.sin(a) * 0.95, 4.55, Math.cos(a) * 0.8], [Math.sin(a) * 1.15, 5.25 - Math.abs(k) * 0.12, Math.cos(a) * 0.82]], [0.2, 0.15, 0.008], { seg: 6, flatK: 0.25, n: [Math.cos(a), 0, -Math.sin(a)] }); }
});
V31B('elc:head', (m) => {
  m.blob(EL31.robeDD, 0, 0.36, -0.2, 0.62, 0.68, 0.55, { det: 3, amp: 0.05 });
  m.plate(EL31.robe, 0, 0.36, -0.08, 0.72, 0.82, 0.72, 0.85, PI * 2 - 1.7, 0.1, 2.2, { t: 0.06, nu: 24, nv: 10, rim: 0xc89a48 });   // hood
  v31Skull(m, 0, 0.42, 0.16, 0.42, EL31.bone, EL31.ember);
  m.tube(EL31.iron, [[-0.45, 0.68, 0.34], [0, 0.78, 0.6], [0.45, 0.68, 0.34]], [0.045, 0.065, 0.045], { seg: 8, spec: 0.8 });
  m.blob(EL31.acid, 0, 0.82, 0.6, 0.07, 0.1, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
  for (const s of S2) { m.horn(EL31.boneD, [[s * 0.32, 0.74, 0.2], [s * 0.8, 1.02, 0.1], [s * 0.92, 1.52, -0.02], [s * 0.66, 1.9, 0.06]], 0.14, { ridge: { a: 0.14, n: 8 } }); m.horn(EL31.boneD, [[s * 0.82, 1.1, 0.08], [s * 1.18, 1.22, 0.02], [s * 1.3, 1.52, 0.0]], 0.07); }
});
function elcArm31(m, side) {
  m.tube(elCol, [[0, 0.1, 0], [side * 0.06, -0.6, 0.02], [side * 0.06, -1.2, 0.05], [side * 0.05, -1.55, 0.08]], [0.36, 0.26, 0.34, 0.46], { seg: 18, sub: 5 });
  m.loft(0xc89a48, [[-0.04, 0.47, 0.47], [0.04, 0.47, 0.47]], { seg: 20, sub: 1, open: true, spec: 0.85, pos: [side * 0.05, -1.56, 0.08] });
  m.tube(EL31.boneD, [[side * 0.05, -1.4, 0.07], [side * 0.05, -1.85, 0.12]], [0.11, 0.09], { seg: 8 });
  m.blob(EL31.bone, side * 0.05, -1.92, 0.14, 0.17, 0.19, 0.14, { det: 2, amp: 0.05 });
  for (let f = 0; f < 4; f++) m.horn(EL31.bone, [[side * 0.05 + (f - 1.5) * 0.08, -2.02, 0.16], [side * 0.05 + (f - 1.5) * 0.12, -2.28, 0.3], [side * 0.05 + (f - 1.5) * 0.12, -2.46, 0.22]], 0.045);
}
V31B('elc:armR', (m) => {
  elcArm31(m, 1);
  m.tube(EL31.root, [[0.05, -3.9, 0.22], [0.1, -2.4, 0.2], [0.02, -1.0, 0.24], [0.16, 0.2, 0.18], [0.18, 1.0, 0.2]], [0.04, 0.08, 0.075, 0.085, 0.1], { seg: 9, ridge: { a: 0.18, n: 11 } });
  v31Skull(m, 0.18, 1.25, 0.2, 0.3, EL31.bone, EL31.ember2);
  for (let k = -1; k <= 1; k++) m.horn(EL31.iron, [[0.18 + k * 0.22, 1.3, 0.14], [0.18 + k * 0.5, 1.7, 0.2], [0.18 + k * 0.3, 2.12, 0.22]], 0.08, { spec: 0.8 });
  m.blob(EL31.ghost, 0.18, 1.88, 0.22, 0.14, 0.17, 0.14, { det: 2, amp: 0.12, glow: true, grain: 0 });
});
V31B('elc:armL', (m) => { elcArm31(m, -1); m.blob(EL31.ghost, -0.08, -2.34, 0.36, 0.15, 0.18, 0.15, { det: 2, amp: 0.15, glow: true, grain: 0 }); m.blob(0xffffff, -0.08, -2.34, 0.38, 0.07, 0.09, 0.07, { det: 1, amp: 0.1, glow: true, grain: 0 }); });

/* ---------------- Buz Canavarı: a white-furred brute armoured in glacier ice ---------------- */
const BZ31 = { fur: 0xeef4fc, fur2: 0xccdaee, fur3: 0x9cb0d0, skin: 0x5a7298, skinD: 0x34486c, ice: 0xb8ecfc, ice2: 0x70c4ec, ice3: 0x3a88c4, glint: 0xf4feff, eye: 0x70f4ff, mouth: 0x1a2a4a, tooth: 0xfaffff };
const bzCol = (t, a, x, y, z) => mixC(mixC(BZ31.fur2, BZ31.fur, clamp((vn3(x * 2.2, y * 2.2, z * 2.2) - 0.35) * 2.2, 0, 1)), BZ31.fur3, clamp(-y * 0.16 + 0.22, 0, 0.55));
function v31Ice(m, x, y, z, dx, dy, dz, L, r, c, glow) {
  const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d;
  m.tube(c, [[x, y, z], [x + dx * L * 0.55, y + dy * L * 0.55, z + dz * L * 0.55], [x + dx * L, y + dy * L, z + dz * L]], [r, r * 0.75, 0.004], { seg: 5, sub: 1, spec: 1, grain: 0.35, flat: true });
  if (glow) m.blob(BZ31.eye, x + dx * L, y + dy * L, z + dz * L, r * 0.22, r * 0.3, r * 0.22, { det: 1, amp: 0, glow: true, grain: 0 });
}
V31B('akb:torso', (m) => {
  m.tube(bzCol, [[0, 0.95, -2.0], [0, 1.45, -1.35], [0, 1.95, -0.45], [0, 2.55, 0.35], [0, 3.05, 0.95]], [0.5, 1.12, 1.15, 1.3, 0.75], { seg: 30, sub: 6, n: [1, 0, 0] });
  m.blob(bzCol, 0, 2.55, 0.55, 1.35, 1.15, 0.9, { det: 3, amp: 0.1, seed: 2 });
  m.blob(bzCol, 0, 2.15, 1.14, 0.84, 0.82, 0.42, { det: 3, amp: 0.08, seed: 9 });   // the deep chest
  m.fur([BZ31.fur, BZ31.fur2, BZ31.fur3], 0, 2.2, 1.12, 0.86, 0.86, 0.48, { n: 210, len: 0.42, w: 0.075, filter: (x, y, z) => z > 0.2 && !(Math.abs(x) < 0.3 && Math.abs(y - 0.1) < 0.4) });
  for (const s of S2) { m.blob(bzCol, s * 1.0, 2.9, 0.55, 0.66, 0.62, 0.68, { det: 3, amp: 0.1, seed: s }); }
  m.blob(BZ31.eye, 0, 2.35, 1.6, 0.14, 0.2, 0.08, { det: 2, amp: 0.2, glow: true, grain: 0 });   // the frozen heart
  for (const [x, y, z, x2, y2, z2] of [[0, 2.35, 1.6, -0.42, 2.0, 1.55], [0, 2.35, 1.6, 0.45, 1.95, 1.53], [0, 2.35, 1.6, 0.05, 2.9, 1.48]]) m.tube(BZ31.eye, [[x, y, z], [(x + x2) / 2 + 0.08, (y + y2) / 2, (z + z2) / 2 + 0.05], [x2, y2, z2]], [0.03, 0.022, 0.006], { seg: 5, glow: true });
  // shaggy coat
  m.fur([BZ31.fur, BZ31.fur2, BZ31.fur3], 0, 2.6, 0.4, 1.45, 1.2, 1.0, { n: 380, len: 0.55, w: 0.09, comb: [0, -0.8, -0.5], filter: (x, y, z) => z < 0.55 || Math.abs(x) > 0.6 });
  m.fur([BZ31.fur, BZ31.fur2], 0, 1.65, -0.9, 1.15, 1.05, 1.15, { n: 260, len: 0.5, w: 0.085, comb: [0, -0.8, -0.6] });
  // the ridge of ice along the spine and clusters on the shoulders
  for (let k = 0; k < 9; k++) { const z = 0.75 - k * 0.33, y = 3.7 - k * 0.2 - Math.max(0, k - 5) * 0.08; v31Ice(m, 0, y - 0.3, z, 0, 1, -0.5, 1.25 - k * 0.07, 0.22 - k * 0.011, k & 1 ? BZ31.ice : BZ31.ice2, k % 3 === 0); for (const s of S2) v31Ice(m, s * 0.3, y - 0.42, z - 0.1, s * 0.6, 1, -0.5, 0.6 - k * 0.035, 0.11, BZ31.ice2, false); }
  for (const s of S2) {
    for (let k = 0; k < 5; k++) v31Ice(m, s * (0.95 + k * 0.1), 3.15 - k * 0.1, 0.75 - k * 0.32, s * (0.35 + k * 0.2), 1, -0.15, 1.05 - k * 0.14, 0.2 - k * 0.02, k & 1 ? BZ31.ice2 : BZ31.ice, k < 2);
    // haunches and hind paws
    m.blob(bzCol, s * 0.95, 1.15, -1.35, 0.58, 0.82, 0.8, { det: 3, amp: 0.1, seed: s + 6 });
    m.tube(bzCol, [[s * 1.02, 1.0, -1.3], [s * 1.08, 0.45, -1.05], [s * 1.06, 0.2, -0.9]], [0.42, 0.3, 0.32], { seg: 14 });
    m.blob(BZ31.skin, s * 1.06, 0.18, -0.7, 0.36, 0.2, 0.52, { det: 2 });
    for (let c = -1; c <= 1; c++) m.horn(BZ31.ice, [[s * 1.06 + c * 0.16, 0.16, -0.26], [s * 1.06 + c * 0.18, 0.13, -0.08], [s * 1.06 + c * 0.19, 0.02, 0.0]], 0.07, { spec: 0.9 });
  }
  for (let k = 0; k < 6; k++) v31Ice(m, 0, 1.15 + k * 0.03, -1.9 - k * 0.27, 0, 0.75 - k * 0.1, -1, 0.85 - k * 0.07, 0.24 - k * 0.028, k & 1 ? BZ31.ice : BZ31.ice2, k === 5);
});
for (const [n, side] of [['R', 1], ['L', -1]]) V31B('akb:leg' + n, (m) => {
  m.tube(bzCol, [[0, 0.15, 0], [side * 0.06, -0.7, -0.02], [side * 0.04, -1.5, 0.06], [0, -2.2, 0.15]], [0.55, 0.42, 0.46, 0.34], { seg: 18, sub: 6 });
  m.fur([BZ31.fur, BZ31.fur2, BZ31.fur3], 0, -0.3, 0, 0.56, 0.6, 0.56, { n: 120, len: 0.42, w: 0.08 });
  m.fur([BZ31.fur, BZ31.fur2], side * 0.04, -1.65, 0.08, 0.46, 0.4, 0.46, { n: 110, len: 0.45, w: 0.075 });
  m.blob(BZ31.skin, 0, -2.3, 0.26, 0.44, 0.26, 0.52, { det: 3, amp: 0.06 });
  for (let c = 0; c < 4; c++) { const x = -0.27 + c * 0.18; m.blob(BZ31.skinD, x, -2.36, 0.66, 0.1, 0.11, 0.16, { det: 2 }); m.horn(BZ31.ice, [[x, -2.34, 0.76], [x * 1.1, -2.38, 0.98], [x * 1.14, -2.52, 1.04]], 0.075, { spec: 0.95 }); }
  for (let k = 0; k < 3; k++) v31Ice(m, side * 0.34, -0.5 - k * 0.45, -0.1, side, 0.35, -0.5, 0.55 - k * 0.09, 0.11, BZ31.ice2, false);
});
V31B('akb:head', (m) => {
  m.tube(bzCol, [[0, -0.25, -0.55], [0, 0.1, -0.15], [0, 0.32, 0.12]], [0.62, 0.52, 0.58], { seg: 22 });
  m.blob(bzCol, 0, 0.34, 0.12, 0.64, 0.56, 0.6, { det: 3, amp: 0.08 });
  m.tube(BZ31.skin, [[0, 0.4, 0.45], [0, 0.33, 0.85], [0, 0.24, 1.2]], [0.34, 0.26, 0.17], { seg: 18, flatK: 0.8, n: [1, 0, 0] });
  m.blob(BZ31.skinD, 0, 0.33, 1.3, 0.14, 0.1, 0.09, { det: 2, amp: 0 });
  m.blob(BZ31.mouth, 0, 0.1, 0.72, 0.24, 0.07, 0.46, { det: 2, amp: 0 });
  for (const s of S2) {
    m.tube(BZ31.fur, [[s * 0.06, 0.56, 0.86], [s * 0.28, 0.66, 0.62], [s * 0.54, 0.62, 0.26]], [0.04, 0.12, 0.04], { seg: 8 });
    m.blob(BZ31.skinD, s * 0.27, 0.48, 0.62, 0.14, 0.11, 0.1, { det: 2, amp: 0 });
    m.blob(BZ31.eye, s * 0.29, 0.48, 0.69, 0.085, 0.06, 0.055, { det: 2, amp: 0, glow: true, grain: 0 });
    m.horn(BZ31.tooth, [[s * 0.2, 0.14, 1.02], [s * 0.23, -0.14, 1.06], [s * 0.19, -0.34, 0.96]], 0.065, { spec: 0.9 });
    for (let k = 0; k < 4; k++) m.horn(BZ31.tooth, [[s * (0.2 - k * 0.012), 0.14, 0.9 - k * 0.12], [s * (0.21 - k * 0.012), 0.05, 0.9 - k * 0.12], [s * (0.2 - k * 0.012), -0.02, 0.89 - k * 0.12]], 0.035);
    // great curled horns of ice and tufted ears
    m.horn(BZ31.ice2, [[s * 0.4, 0.68, 0.06], [s * 0.95, 1.02, -0.22], [s * 1.28, 0.82, -0.3], [s * 1.34, 0.36, 0.06], [s * 1.12, 0.28, 0.4], [s * 0.98, 0.48, 0.52]], 0.2, { ridge: { a: 0.16, n: 12 }, spec: 0.95 });
    m.tube(BZ31.fur2, [[s * 0.42, 0.74, -0.1], [s * 0.62, 1.04, -0.22], [s * 0.7, 1.28, -0.32]], [0.13, 0.09, 0.006], { seg: 8, flatK: 0.45 });
  }
  for (let k = -2; k <= 2; k++) v31Ice(m, k * 0.17, 0.78 - Math.abs(k) * 0.03, 0.08, k * 0.3, 1, -0.35, 0.75 - Math.abs(k) * 0.16, 0.1, k & 1 ? BZ31.ice2 : BZ31.ice, k === 0);
  m.fur([BZ31.fur, BZ31.fur2, BZ31.fur3], 0, 0.3, -0.1, 0.68, 0.62, 0.62, { n: 220, len: 0.46, w: 0.075, comb: [0, -0.7, -0.6], filter: (x, y, z) => z < 0.4 || (y < -0.1 && Math.abs(x) > 0.4) });
});
V31B('akb:jaw', (m) => {
  m.tube(BZ31.skin, [[0, -0.02, -0.08], [0, -0.12, 0.35], [0, -0.09, 0.76]], [0.3, 0.22, 0.11], { seg: 16, flatK: 0.55, n: [1, 0, 0] });
  m.tube(0x8ab8e8, [[0, -0.02, 0.1], [0, 0.0, 0.42], [0, 0.02, 0.68]], [0.11, 0.1, 0.01], { seg: 8, flatK: 0.4, n: [1, 0, 0] });
  for (const s of S2) { m.horn(BZ31.tooth, [[s * 0.15, -0.04, 0.66], [s * 0.18, 0.14, 0.72], [s * 0.15, 0.26, 0.66]], 0.055, { spec: 0.9 }); for (let k = 0; k < 3; k++) m.horn(BZ31.tooth, [[s * 0.18, -0.05, 0.5 - k * 0.12], [s * 0.19, 0.03, 0.5 - k * 0.12], [s * 0.18, 0.09, 0.49 - k * 0.12]], 0.032); }
  for (let k = -3; k <= 3; k++) { const x = k * 0.09; m.tube(k & 1 ? BZ31.fur2 : BZ31.fur, [[x, -0.2, 0.45 - Math.abs(x) * 0.3], [x * 1.3, -0.46, 0.48 - Math.abs(x) * 0.3], [x * 1.5, -0.74 + Math.abs(k) * 0.06, 0.34]], [0.085, 0.06, 0.006], { seg: 6 }); }
});

/* ---------------- Kum Cini: a djinn rising out of a whirl of sand, gold and turquoise on his chest ---------------- */
const TK31 = { sand: 0xf0d498, sand2: 0xd8b470, sand3: 0xb48c54, skin: 0xd08a48, skinD: 0x8c5428, skinL: 0xeeb470, gold: 0xf4c250, goldD: 0xb4842c, tile: 0x2ec0c8, tileD: 0x1a7488, red: 0xb83a30, dark: 0x3a2010, eye: 0xffc040, flame: 0xff8a20 };
const tkCol = (t, a, x, y, z) => mixC(TK31.skin, vn3(x * 2.8, y * 2.8, z * 2.8) > 0.55 ? TK31.skinL : TK31.skinD, clamp(Math.abs(vn3(x * 4, y * 4, z * 4) - 0.5) * 1.5, 0, 0.8));
V31B('kcn:funnel', (m) => {
  m.loft((t, a, x, y, z) => [TK31.sand, TK31.sand2, TK31.sand3, TK31.sand2][(Math.floor((a / (PI * 2)) * 6 + y * 2.6) % 4 + 4) % 4], [[0.1, 0.5, 0.45], [0.7, 0.42, 0.38], [1.5, 0.68, 0.6], [2.3, 0.9, 0.72], [3.05, 0.78, 0.6]], { seg: 36, sub: 6, bump: (t, a) => 1 + 0.06 * Math.sin(a * 5 + t * 22) });
  // ribbons of sand spiralling round him
  for (let k = 0; k < 5; k++) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, a = k * PI * 0.4 + t * 8.5, r = 0.5 + t * 1.35 + (k & 1) * 0.2; pts.push([Math.cos(a) * r, 0.12 + t * (2.7 + (k % 3) * 0.2), Math.sin(a) * r * 0.85]); } m.tube(k & 1 ? TK31.sand : TK31.sand2, pts, [0.02, 0.13, 0.17, 0.11, 0.004], { seg: 6, sub: 4, flatK: 0.3, grain: 0.35 }); }
  for (let k = 0; k < 60; k++) { const a = hash(k + 71) * PI * 2, t = hash(k + 72), r = 0.8 + t * 1.3 + hash(k + 73) * 0.5; m.blob(k % 3 ? TK31.sand2 : TK31.sand, Math.cos(a) * r, t * 2.6 + 0.1, Math.sin(a) * r * 0.85, 0.06, 0.04, 0.06, { det: 0, amp: 0.3, seed: k, flat: true }); }
  m.blob(TK31.sand2, 0, 0.02, 0, 2.3, 0.3, 1.9, { det: 3, amp: 0.12, freq: 3 });
});
V31B('kcn:chest', (m) => {
  m.loft(tkCol, [[2.85, 0.62, 0.48], [3.3, 0.78, 0.6], [3.8, 1.15, 0.72], [4.15, 1.1, 0.6], [4.4, 0.5, 0.36]], { seg: 34, sub: 5 });
  for (const s of S2) {
    m.blob(TK31.skinL, s * 0.44, 3.9, 0.55, 0.48, 0.36, 0.26, { det: 3, amp: 0.04 });
    for (let k = 0; k < 3; k++) m.blob(TK31.skin, s * 0.2, 3.45 - k * 0.22, 0.56 - k * 0.04, 0.19, 0.11, 0.1, { det: 2, amp: 0.03 });
    m.blob(tkCol, s * 1.08, 4.02, 0.02, 0.46, 0.42, 0.46, { det: 3, amp: 0.06 });
    m.plate(TK31.gold, s * 1.16, 4.08, 0.0, 0.56, 0.42, 0.56, -PI, PI * 2, 0, 1.0, { t: 0.06, nu: 20, rim: TK31.goldD, spec: 0.9 });
    m.horn(TK31.gold, [[s * 1.4, 4.3, 0], [s * 1.72, 4.55, -0.05], [s * 1.76, 4.95, -0.02]], 0.12, { spec: 0.9 });
    m.blob(TK31.tile, s * 1.2, 4.3, 0.44, 0.1, 0.12, 0.07, { det: 2, amp: 0, spec: 0.9 });
  }
  // broad gold collar set with turquoise, a burning jewel, a red sash
  m.tube(TK31.gold, [[-0.92, 4.28, 0.3], [-0.5, 3.98, 0.82], [0, 3.82, 0.92], [0.5, 3.98, 0.82], [0.92, 4.28, 0.3]], [0.08, 0.13, 0.16, 0.13, 0.08], { seg: 10, flatK: 0.45, spec: 0.9 });
  for (let k = -4; k <= 4; k++) { const x = k * 0.19; m.blob(k & 1 ? TK31.tile : TK31.red, x, 3.83 + x * x * 0.56, 0.99 - x * x * 0.28, 0.055, 0.07, 0.04, { det: 1, amp: 0, spec: 0.9 }); m.horn(TK31.gold, [[x, 3.76 + x * x * 0.56, 0.95 - x * x * 0.28], [x * 1.02, 3.6 + x * x * 0.56, 1.0 - x * x * 0.28], [x * 1.02, 3.48 + x * x * 0.56, 0.94 - x * x * 0.28]], 0.035, { spec: 0.9 }); }
  m.blob(TK31.gold, 0, 3.55, 0.8, 0.24, 0.26, 0.1, { det: 2, amp: 0, spec: 0.9 }); m.blob(TK31.flame, 0, 3.55, 0.9, 0.13, 0.15, 0.06, { det: 2, amp: 0.1, glow: true, grain: 0 });
  m.loft(TK31.red, [[2.82, 0.68, 0.54], [3.02, 0.76, 0.62], [3.18, 0.68, 0.53]], { seg: 32, sub: 3 });
  m.loft(TK31.gold, [[2.96, 0.77, 0.63], [3.02, 0.8, 0.66], [3.08, 0.77, 0.63]], { seg: 32, sub: 2, open: true, spec: 0.9 });
  for (const s of S2) m.tube(TK31.red, [[s * 0.16, 2.95, 0.62], [s * 0.34, 2.4, 0.95], [s * 0.6, 1.95, 0.9]], [0.14, 0.17, 0.02], { seg: 8, flatK: 0.2, n: [1, 0, 0] });
});
V31B('kcn:head', (m) => {
  m.tube(TK31.skinD, [[0, -0.25, 0], [0, 0.1, 0.02]], [0.3, 0.3], { seg: 14 });
  m.blob(tkCol, 0, 0.34, -0.02, 0.52, 0.56, 0.52, { det: 3, amp: 0.03 });
  m.tube(TK31.skinD, [[-0.46, 0.5, 0.26], [-0.2, 0.6, 0.5], [0, 0.54, 0.54], [0.2, 0.6, 0.5], [0.46, 0.5, 0.26]], [0.04, 0.1, 0.085, 0.1, 0.04], { seg: 8 });
  m.tube(TK31.skin, [[0, 0.54, 0.52], [0, 0.34, 0.62], [0, 0.24, 0.66]], [0.055, 0.08, 0.1], { seg: 9 });
  m.blob(TK31.dark, 0, 0.08, 0.46, 0.22, 0.07, 0.06, { det: 2, amp: 0 });
  for (let k = -2; k <= 2; k++) m.horn(0xfff4d8, [[k * 0.075, 0.13, 0.5], [k * 0.076, 0.08, 0.52], [k * 0.077, 0.02, 0.5]], 0.028);
  for (const s of S2) {
    m.blob(TK31.dark, s * 0.2, 0.43, 0.45, 0.13, 0.09, 0.07, { det: 2, amp: 0 });
    m.blob(TK31.eye, s * 0.2, 0.43, 0.5, 0.09, 0.052, 0.045, { det: 2, amp: 0, glow: true, grain: 0 });
    m.tube(TK31.dark, [[s * 0.04, 0.06, 0.55], [s * 0.3, 0.14, 0.52], [s * 0.6, -0.1, 0.4], [s * 0.72, 0.12, 0.3]], [0.045, 0.035, 0.022, 0.004], { seg: 6 });   // long moustache
    m.tube(TK31.skin, [[s * 0.46, 0.34, 0.0], [s * 0.66, 0.5, -0.06], [s * 0.86, 0.72, -0.18]], [0.11, 0.08, 0.006], { seg: 8, flatK: 0.4 });
    m.tube(TK31.gold, [[s * 0.52, 0.32, 0.04], [s * 0.66, 0.14, 0.08], [s * 0.54, 0.02, 0.08], [s * 0.46, 0.18, 0.06]], 0.028, { seg: 6, spec: 0.9 });
    m.horn(TK31.goldD, [[s * 0.3, 0.74, 0.14], [s * 0.72, 1.06, 0.02], [s * 0.96, 1.5, -0.12], [s * 0.82, 1.92, -0.06]], 0.14, { ridge: { a: 0.15, n: 9 }, spec: 0.75 });
  }
  // turban band with jewel, a pointed beard, a topknot of fire
  m.loft(TK31.tileD, [[0.66, 0.53, 0.53], [0.76, 0.52, 0.52], [0.9, 0.34, 0.34]], { seg: 30, sub: 3 });
  m.loft(TK31.gold, [[0.64, 0.545, 0.545], [0.68, 0.565, 0.565], [0.72, 0.54, 0.54]], { seg: 30, sub: 2, open: true, spec: 0.9 });
  m.blob(TK31.flame, 0, 0.73, 0.54, 0.07, 0.1, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
  for (let k = -2; k <= 2; k++) m.tube(TK31.dark, [[k * 0.09, 0.0, 0.44], [k * 0.08, -0.26, 0.54], [k * 0.02, -0.66 + Math.abs(k) * 0.1, 0.48]], [0.085, 0.065, 0.004], { seg: 6, ridge: { a: 0.3, n: 4 } });
  for (let k = -2; k <= 2; k++) m.tube((t) => mixC(TK31.flame, 0xfff0a0, t), [[k * 0.07, 0.86, -0.06], [k * 0.16, 1.22 - Math.abs(k) * 0.05, -0.16], [k * 0.1, 1.62 - Math.abs(k) * 0.14, -0.4]], [0.1, 0.075, 0.004], { seg: 6, glow: true, grain: 0 });
});
for (const [key, side] of [['armR', 1], ['armL', -1]]) V31B('kcn:' + key, (m) => {
  m.tube(tkCol, [[0, 0.1, 0], [side * 0.1, -0.55, 0.0], [side * 0.08, -1.0, 0.03], [side * 0.05, -1.82, 0.1]], [0.38, 0.27, 0.3, 0.17], { seg: 16, sub: 6 });
  m.blob(tkCol, side * 0.08, -0.45, 0.08, 0.26, 0.36, 0.25, { det: 3, amp: 0.04 });
  m.loft(TK31.gold, [[-1.72, 0.2, 0.2], [-1.4, 0.3, 0.3], [-1.18, 0.33, 0.33]], { seg: 22, spec: 0.9, pos: [side * 0.06, 0, 0.07] });
  for (const y of [-0.82, -1.45]) m.loft(TK31.tile, [[-0.04, 0.31, 0.31], [0, 0.33, 0.33], [0.04, 0.31, 0.31]], { seg: 22, sub: 2, open: true, spec: 0.9, pos: [side * 0.07, y, 0.04] });
  m.blob(TK31.skin, side * 0.05, -1.96, 0.12, 0.23, 0.22, 0.18, { det: 2, amp: 0.04 });
  for (let f = 0; f < 4; f++) { const x = side * 0.05 + (f - 1.5) * 0.11; m.tube(TK31.skin, [[x, -2.04, 0.14], [x * 1.05, -2.28, 0.28], [x * 1.08, -2.44, 0.22]], [0.065, 0.055, 0.04], { seg: 8 }); m.horn(TK31.goldD, [[x * 1.08, -2.42, 0.22], [x * 1.1, -2.54, 0.24], [x * 1.08, -2.62, 0.18]], 0.045); }
});

/* ---------------- Kök Boz At: the grey-blue horse of the sky, mane of starlight, a broken iron tether ---------------- */
const KB31 = { coat: 0x8a9cc0, coatD: 0x56688e, coatL: 0xc4d0e8, belly: 0xdce4f4, mane: 0xfff0c8, mane2: 0xffd878, star: 0xbfe4ff, hoof: 0x343040, eye: 0xffd070, red: 0xb83a30, gold: 0xe8b84a, blue: 0x3a62a8, iron: 0x4a4656, ironL: 0x8a86a0 };
const kbCol = (t, a, x, y, z) => mixC(mixC(KB31.coat, KB31.coatL, clamp((vn3(x * 3.4, y * 3.4, z * 3.4) - 0.52) * 4, 0, 1)), KB31.coatD, clamp((2.0 - y) * 0.35, 0, 0.5));
V31B('kb:torso', (m) => {
  m.tube(kbCol, [[0, 2.28, -1.34], [0, 2.3, -0.9], [0, 2.14, -0.1], [0, 2.22, 0.6], [0, 2.36, 1.2], [0, 2.45, 1.4]], [0.34, 0.68, 0.56, 0.68, 0.52, 0.28], { seg: 34, sub: 6, n: [1, 0, 0], spec: 0.35 });
  for (const s of S2) { m.blob(kbCol, s * 0.32, 2.2, 0.88, 0.38, 0.55, 0.46, { det: 3, amp: 0.04, spec: 0.3 }); m.blob(kbCol, s * 0.34, 2.24, -0.9, 0.38, 0.55, 0.5, { det: 3, amp: 0.04, spec: 0.3 }); }
  m.blob(KB31.belly, 0, 1.82, 0.1, 0.46, 0.3, 0.9, { det: 3, amp: 0.03 });
  // saddle cloth with a gold border and tassels, breast strap with a star
  m.plate(KB31.red, 0, 2.18, 0.05, 0.63, 0.72, 0.62, -PI / 2 - 0.85, 1.7, 0.02, 1.35, { t: 0.04, nu: 12, rim: KB31.gold });
  m.plate(KB31.red, 0, 2.18, 0.05, 0.63, 0.72, 0.62, PI / 2 - 0.85, 1.7, 0.02, 1.35, { t: 0.04, nu: 12, rim: KB31.gold });
  m.plate(KB31.blue, 0, 2.2, 0.05, 0.65, 0.73, 0.4, -PI / 2 - 0.5, 1.0, 0.02, 1.15, { t: 0.03, rim: KB31.gold });
  m.plate(KB31.blue, 0, 2.2, 0.05, 0.65, 0.73, 0.4, PI / 2 - 0.5, 1.0, 0.02, 1.15, { t: 0.03, rim: KB31.gold });
  for (const s of S2) for (let k = -2; k <= 2; k++) m.tube(k & 1 ? KB31.gold : KB31.red, [[s * 0.66, 2.3, 0.05 + k * 0.22], [s * 0.7, 2.06, 0.05 + k * 0.23], [s * 0.7, 1.82, 0.05 + k * 0.22]], [0.025, 0.04, 0.008], { seg: 5 });
  m.tube(KB31.red, [[-0.6, 2.56, 0.6], [-0.56, 2.1, 1.14], [0, 1.95, 1.46], [0.56, 2.1, 1.14], [0.6, 2.56, 0.6]], 0.06, { seg: 8, flatK: 0.4 });
  m.blob(KB31.gold, 0, 1.96, 1.52, 0.16, 0.16, 0.06, { det: 2, amp: 0, spec: 0.9 }); m.blob(KB31.star, 0, 1.96, 1.58, 0.07, 0.07, 0.04, { det: 2, amp: 0, glow: true, grain: 0 });
  // starry dapples on the flanks
  for (let k = 0; k < 16; k++) { const s = k & 1 ? 1 : -1, z = -1.15 + hash(k + 6900) * 2.3; if (Math.abs(z - 0.05) < 0.5) continue; const x = s * (0.66 - Math.abs(z) * 0.03), y = 2.0 + hash(k + 6901) * 0.5; m.blob(KB31.star, x, y, z, 0.022, 0.03, 0.03, { det: 1, amp: 0, glow: true, grain: 0 }); }
});
V31B('kb:neck', (m) => {
  m.tube(kbCol, [[0, -0.28, -0.25], [0, 0.3, 0.14], [0, 0.72, 0.42], [0, 1.08, 0.58]], [0.54, 0.38, 0.27, 0.25], { seg: 22, sub: 6, n: [1, 0, 0], flatK: 0.82, spec: 0.35 });
  // a mane of starlight flowing back
  for (let k = 0; k < 12; k++) { const t = k / 11, y = 0.1 + t * 1.15, z = -0.3 + t * 0.66; for (const s of S2) m.tube((u) => mixC(KB31.mane, KB31.mane2, u), [[s * 0.04, y, z + 0.1], [s * (0.2 + 0.05 * Math.sin(k)), y + 0.12, z - 0.34], [s * (0.34 + 0.08 * Math.sin(k * 2)), y - 0.28, z - 0.66], [s * 0.3, y - 0.34, z - 0.96]], [0.075, 0.07, 0.04, 0.004], { seg: 6, flatK: 0.35, glow: true, grain: 0 }); }
  m.loft(KB31.iron, [[-0.07, 0.37, 0.4], [0, 0.41, 0.44], [0.07, 0.36, 0.39]], { seg: 24, sub: 2, open: true, spec: 0.8, rot: [0.55, 0, 0], pos: [0, 0.46, 0.22] });
});
V31B('kb:head', (m) => {
  m.blob(kbCol, 0, 0.1, 0.1, 0.29, 0.33, 0.36, { det: 3, amp: 0.03, spec: 0.35 });
  m.tube(kbCol, [[0, 0.12, 0.15], [0, -0.06, 0.55], [0, -0.22, 0.88], [0, -0.3, 1.02]], [0.27, 0.19, 0.17, 0.1], { seg: 20, sub: 6, n: [1, 0, 0], flatK: 0.92, spec: 0.35 });
  m.blob(KB31.coatL, 0, -0.24, 0.93, 0.17, 0.15, 0.16, { det: 3, amp: 0.02 });
  for (const s of S2) {
    m.blob(0x20242c, s * 0.09, -0.22, 1.06, 0.045, 0.06, 0.03, { det: 1, amp: 0 });
    m.blob(KB31.coatD, s * 0.22, 0.16, 0.28, 0.1, 0.09, 0.1, { det: 2, amp: 0 });
    m.blob(KB31.eye, s * 0.27, 0.15, 0.33, 0.055, 0.05, 0.05, { det: 2, amp: 0, glow: true, grain: 0 });
    m.tube(kbCol, [[s * 0.14, 0.34, -0.02], [s * 0.19, 0.56, -0.05], [s * 0.2, 0.76, -0.02]], [0.09, 0.07, 0.004], { seg: 8, flatK: 0.5 });
    m.tube(KB31.red, [[s * 0.28, 0.24, 0.02], [s * 0.22, 0.0, 0.5], [s * 0.18, -0.18, 0.82]], 0.024, { seg: 6 });
  }
  m.tube(KB31.gold, [[-0.2, -0.04, 0.52], [0, 0.14, 0.58], [0.2, -0.04, 0.52]], 0.028, { seg: 7, spec: 0.9 });
  m.tube(KB31.gold, [[-0.19, -0.22, 0.78], [0, -0.08, 0.85], [0.19, -0.22, 0.78]], 0.028, { seg: 7, spec: 0.9 });
  m.horn(KB31.star, [[0, 0.3, 0.32], [0, 0.56, 0.46], [0, 0.86, 0.5]], 0.075, { ridge: { a: 0.2, n: 8 }, spec: 1 });
  m.blob(KB31.star, 0, 0.3, 0.42, 0.06, 0.07, 0.04, { det: 2, amp: 0, glow: true, grain: 0 });
  for (let k = -1; k <= 1; k++) m.tube((u) => mixC(KB31.mane, KB31.mane2, u), [[k * 0.08, 0.4, 0.14], [k * 0.14, 0.52, -0.1], [k * 0.2, 0.34, -0.36]], [0.06, 0.05, 0.004], { seg: 6, glow: true, grain: 0 });
});
for (const [key, x, hind] of [['fl', -1, false], ['fr', 1, false], ['bl', -1, true], ['br', 1, true]]) {
  V31B('kb:' + key + 'U', (m) => {
    m.tube(kbCol, hind ? [[0, 0.3, 0.06], [x * 0.02, -0.14, 0.14], [0, -0.5, -0.06], [0, -0.8, -0.12]] : [[0, 0.3, 0], [0, -0.15, 0.02], [0, -0.5, 0.03], [0, -0.8, 0.05]], hind ? [0.34, 0.27, 0.13, 0.1] : [0.3, 0.19, 0.12, 0.1], { seg: 16, sub: 6, spec: 0.35 });
    m.blob(kbCol, 0, hind ? 0.02 : -0.02, hind ? 0.04 : 0, 0.25, 0.4, 0.3, { det: 3, amp: 0.04, spec: 0.3 });
  });
  V31B('kb:' + key + 'L', (m) => {
    m.blob(KB31.coatD, 0, 0, 0, 0.12, 0.13, 0.12, { det: 2 });
    m.tube(kbCol, [[0, 0.02, 0], [0, -0.42, -0.01], [0, -0.72, 0.0]], [0.1, 0.075, 0.09], { seg: 12, spec: 0.35 });
    for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2; m.tube((u) => mixC(KB31.coatL, KB31.mane, u), [[Math.sin(a) * 0.07, -0.66, Math.cos(a) * 0.07], [Math.sin(a) * 0.14, -0.82, Math.cos(a) * 0.14 - 0.02], [Math.sin(a) * 0.17, -0.93, Math.cos(a) * 0.17 - 0.03]], [0.04, 0.03, 0.003], { seg: 4, sub: 2 }); }
    m.loft(KB31.hoof, [[-1.02, 0.17, 0.19, 0, 0.04], [-0.93, 0.15, 0.17, 0, 0.02], [-0.83, 0.11, 0.11, 0, 0]], { seg: 20, spec: 0.7 });
    m.loft(KB31.star, [[-1.04, 0.175, 0.195, 0, 0.04], [-1.0, 0.18, 0.2, 0, 0.04]], { seg: 20, sub: 1, open: true, glow: true, grain: 0 });
  });
}
V31B('kb:tail', (m) => {
  m.blob(KB31.coatD, 0, 0, 0, 0.17, 0.17, 0.2, { det: 2 });
  for (let k = 0; k < 16; k++) { const a = (hash(k + 30) - 0.5) * 1.4, L = 1.3 + hash(k + 31) * 0.7; m.tube((u) => mixC(KB31.mane, KB31.mane2, u), [[a * 0.08, 0.04, -0.05], [a * 0.4, 0.14 - hash(k + 32) * 0.2, -0.55], [a * 0.75, -0.5 * L, -0.78 - hash(k + 33) * 0.3], [a * 0.6, -0.95 * L, -0.7 - hash(k + 34) * 0.4]], [0.07, 0.08, 0.05, 0.004], { seg: 5, flatK: 0.45, glow: true, grain: 0 }); }
});
V31B('kb:chain', (m) => {
  for (let k = 0; k < 10; k++) { const y = -0.1 - k * 0.14, pts = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI * 2; pts.push(k & 1 ? [Math.sin(a) * 0.07, y + Math.cos(a) * 0.09, 0.05] : [0, y + Math.cos(a) * 0.09, 0.05 + Math.sin(a) * 0.07]); } m.tube(KB31.ironL, pts, 0.026, { seg: 6, sub: 2, spec: 0.85 }); }
  m.blob(KB31.iron, 0, -1.55, 0.05, 0.16, 0.2, 0.16, { det: 1, amp: 0.1, flat: true, spec: 0.8 }); m.blob(KB31.star, 0, -1.55, 0.2, 0.05, 0.06, 0.03, { det: 1, amp: 0, glow: true, grain: 0 });
});
