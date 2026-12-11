/* ===== v6-G · theme audit: what was left of the old sci-fi worlds goes. The crystal core's ringed planet becomes a cracked crystal moon,
   its energy-core crates become stone reliquaries bound in bronze with crystals growing through the lid, its road signs speak of the
   world they stand in, and the power-up bag decides in every world (the Nebula's extra shields used to break its order).
   ASSET SLOT (core sky): planetCanvas() · (core crate): NEW_OB.corecrate */
function planetCanvas() {
  const w = 512, h = 320, cx = 256, cy = 160, R0 = 70, n = vnoise(91), n2 = vnoise(92);
  const L = [-0.5, -0.6, 0.62], ln = Math.hypot(...L); L[0] /= ln; L[1] /= ln; L[2] /= ln;
  const vein = (x, y) => { const a = Math.abs(n(x / 9, y / 9) - 0.5), b = Math.abs(n2(x / 5 + 17, y / 5) - 0.5); return Math.min(a * 2.2, b * 3.0); };   // ridged noise: small near a crack
  return rgbaCanvas(w, h, (x, y) => {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > R0 + 0.5) { const g = clamp(1 - (d - R0) / 64, 0, 1); return g > 0.01 ? [200, 186, 255, g * g * 0.32] : null; }   // a soft halo
    const cover = clamp(R0 - d + 0.5, 0, 1), nx = dx / R0, ny = dy / R0, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const lit = clamp(0.25 + 0.9 * Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), 0, 1.1) * (0.8 + 0.2 * nz);
    const mot = 0.82 + 0.18 * n(x / 14, y / 14), cr = n2(x / 7, y / 7) > 0.72 ? 0.8 : 1;   // mottling and shallow craters
    let c = [224 * lit * mot * cr, 214 * lit * mot * cr, 238 * lit * mot * cr];
    const v = vein(x, y);
    if (v < 0.07) { const k = 1 - v / 0.07; c = [lerp(c[0], 150, k), lerp(c[1], 246, k), lerp(c[2], 255, k)]; }   // glowing crystal veins (not lit: they shine on the dark side too)
    else if (v < 0.12) { const k = 1 - (v - 0.07) / 0.05; c = [c[0] * (1 - 0.35 * k), c[1] * (1 - 0.3 * k), c[2] * (1 - 0.15 * k)]; }   // the crack's dark lip
    return [c[0], c[1], c[2], cover];
  });
}
NEW_OB.corecrate = () => {   // a carved stone reliquary of the core, bronze-bound, a glowing tamga on its face, crystals growing through the lid
  const m = new MB(), S = 0x4c4668, S2 = 0x3a3454, S3 = 0x5e5880, BR = 0xb0803e, BR2 = 0x7a5428;
  m.box(S, 0, 0.36, 0, 0.84, 0.64, 0.76).box(S2, 0, 0.72, 0, 0.9, 0.1, 0.82).box(S3, 0, 0.79, 0, 0.78, 0.05, 0.7);
  for (const x of [-0.29, 0.29]) { m.box(BR, x, 0.41, 0, 0.08, 0.74, 0.8); m.box(BR2, x, 0.41, 0.405, 0.1, 0.1, 0.02); }
  m.box(BR, 0, 0.05, 0, 0.9, 0.08, 0.82);
  for (const [x, y] of [[-0.36, 0.15], [0.36, 0.15], [-0.36, 0.62], [0.36, 0.62]]) m.sph(BR2, x, y, 0.39, 0.03, 0.03, 0.02);
  m.gbox(0x9ff0ff, 0, 0.4, 0.385, 0.2, 0.03, 0.01).gbox(0x9ff0ff, 0, 0.4, 0.385, 0.03, 0.24, 0.01).gbox(0x9ff0ff, -0.07, 0.49, 0.385, 0.03, 0.08, 0.01, 0, 0, 0.6).gbox(0x9ff0ff, 0.07, 0.49, 0.385, 0.03, 0.08, 0.01, 0, 0, -0.6);
  for (const [x, z, hh, rz, c] of [[0.12, 0.06, 0.32, -0.2, 0x7ab8dc], [-0.1, -0.08, 0.24, 0.3, 0x9a7ae8], [0.02, 0.14, 0.18, 0.1, 0xb8e8ff], [-0.2, 0.12, 0.14, 0.45, 0x7ab8dc]]) {
    m.cone(6, c, x, 0.8 + hh / 2, z, 0.07, hh, 0.1, 0, rz); m.glow(G.cone6, 0x9ff0ff, x, 0.8 + hh * 0.4, z, 0.03, hh * 0.6, 0.03, 0.1, 0, rz);
  }
  return m.done();
};
SIGN_TXT[3] = ['GÖKTAŞI YAĞAR', 'GÖK BURADA İNCE', 'YEDİ BAŞ UYANIK', 'KRİSTALE DOKUNMA', 'KALINTI BÖLGESİ', 'IŞIK BURADA DOĞAR'];   // index 0 stands by the falling stones, 3 by the crystals, 4 by the ruins
TIPS.push('KIRMIZI NİŞANGAH: O ŞERİTTEN ÇIK', 'YARATIK SALDIRISINI ÖNCEDEN GÖSTERİR', 'TEPEGÖZ AĞACI YERDEN SÜPÜRÜR: ZIPLA');

/* v6-G · the rest of the core's machinery becomes stone, bronze and crystal (same hitboxes, same footprints, no arrows on the floor):
   laser bar → crystal eaves (crystals hang from a lintel down to 1.2 m: slide under) · laser gate → a gate of bronze chains with crystal
   pendants · floor vent → a wind well · gravity ramp → a crystal-veined stone ramp · magnetic pad → a Kut stone · spring pad → a
   crystal bloom · pipe line → a fallen column · sentry orb → a floating guardian crystal · beacon and relay lamp → stone posts with
   bronze lanterns · the sky gate's sign is a stone tablet in a bronze frame instead of hazard stripes.
   ASSET SLOT: NEW_OB.laserbar / lasergate / gravvent / gravramp / magpad / springpad · buildNebProp (neb_pipe, neb_sentry, neb_beacon,
   neb_lamp) · gateCanvas */
const CORE_ST = { S: 0x4c4668, S2: 0x3a3454, S3: 0x5e5880, BR: 0xb0803e, BR2: 0x7a5428, CR: [0x7ab8dc, 0x9a7ae8, 0xb8e8ff], GL: 0x9ff0ff };
NEW_OB.laserbar = () => {
  const m = new MB(), { S, S2, S3, BR, CR, GL } = CORE_ST;
  for (const s of [-1, 1]) {
    m.box(S2, s * 1.3, 0.15, 0, 0.56, 0.3, 0.56, 0, 0, 0, 0.05).box(S, s * 1.3, 1.2, 0, 0.34, 2.1, 0.36, 0, 0, 0, 0.05).box(S3, s * 1.3, 2.36, 0, 0.46, 0.12, 0.46);
    m.box(BR, s * 1.3, 0.62, 0, 0.38, 0.06, 0.4).box(BR, s * 1.3, 1.74, 0, 0.38, 0.06, 0.4);
    m.cone(6, CR[0], s * 1.42, 0.42, 0.16, 0.07, 0.3, 0, 0, s * 0.35).glow(G.cone6, GL, s * 1.42, 0.4, 0.16, 0.03, 0.2, 0.03, 0, 0, s * 0.35);
  }
  m.box(S, 0, 2.2, 0, 3.0, 0.3, 0.5, 0, 0, 0, 0.05).box(S3, 0, 2.4, 0, 3.1, 0.1, 0.56).box(BR, 0, 2.07, 0.255, 2.6, 0.05, 0.02);
  for (let k = 0; k < 9; k++) {   // the lowest tips reach 1.2 m: the eaves read as "slide under"
    const x = -1.0 + k * 0.25, L = 0.55 + ((k * 37) % 5) * 0.075, z = k & 1 ? 0.08 : -0.08, r = 0.085 + (k % 3) * 0.015;
    m.cone(6, CR[k % 3], x, 2.05 - L / 2, z, r, L, PI, 0, 0).glow(G.cone6, GL, x, 2.05 - L * 0.42, z + (k & 1 ? 0.06 : -0.06), r * 0.4, L * 0.7, r * 0.4, PI, 0, 0);
  }
  return m.done();
};
NEW_OB.lasergate = () => {
  const m = new MB(), { S, S2, S3, BR, BR2, CR, GL } = CORE_ST;
  for (const s of [-1, 1]) {
    m.box(S2, s * 1.32, 0.12, 0, 0.6, 0.24, 0.5, 0, 0, 0, 0.05).box(S, s * 1.32, 1.3, 0, 0.32, 2.2, 0.34, 0, 0, 0, 0.05);
    for (const y of [0.5, 1.3, 2.1]) m.box(S3, s * 1.32, y, 0, 0.36, 0.08, 0.38);
    m.oct(CR[1], s * 1.32, 2.95, 0, 0.16, 0.32, 0.16).glow(G.oct, GL, s * 1.32, 2.95, 0, 0.07, 0.2, 0.07);
  }
  m.box(S, 0, 2.47, 0, 3.0, 0.32, 0.46, 0, 0, 0, 0.05).box(S3, 0, 2.67, 0, 3.1, 0.08, 0.5).box(BR, 0, 2.33, 0.235, 2.7, 0.05, 0.02);
  for (let k = 0; k < 7; k++) {   // bronze chains from the lintel, crystal pendants at 1.2-1.4 m
    const x = -0.9 + k * 0.3, py = 1.3 + ((k * 3) % 4) * 0.035;
    for (let i = 0, y = 2.25; y > py + 0.18; i++, y -= 0.11) m.box(i & 1 ? BR : BR2, x, y, 0, 0.035, 0.1, i & 1 ? 0.035 : 0.06);
    m.oct(CR[k % 3], x, py, 0, 0.1, 0.18, 0.1).glow(G.oct, GL, x, py, 0.06, 0.04, 0.1, 0.04);
  }
  return m.done();
};
NEW_OB.gravvent = () => {   // a wind well: a stone ring in the road breathing a cold updraft (lift + glide)
  const m = new MB(), { S, S3, CR, GL } = CORE_ST;
  m.cyl(16, 0x1a1630, 0, 0.02, 0, 0.8, 0.04).glow(G.cyl16, 0x7ff6ff, 0, 0.045, 0, 0.66, 0.02, 0.66).glow(G.cyl16, 0xd8ffff, 0, 0.05, 0, 0.3, 0.02, 0.3);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.box(k & 1 ? S : S3, Math.cos(a) * 0.84, 0.09, Math.sin(a) * 0.72, 0.24, 0.18, 0.36, 0, -a, 0, 0.04); }
  for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2, x = Math.cos(a) * 0.86, z = Math.sin(a) * 0.74; m.cone(6, CR[k % 3], x, 0.32, z, 0.06, 0.28, 0, 0, Math.cos(a) * 0.3).glow(G.cone6, GL, x, 0.3, z, 0.025, 0.18, 0.025, 0, 0, Math.cos(a) * 0.3); }
  for (let k = 0; k < 7; k++) { const a = k * 2.3, r = 0.15 + (k % 3) * 0.15; m.gsph(k & 1 ? GL : 0xd8ffff, Math.cos(a) * r, 0.35 + k * 0.17, Math.sin(a) * r * 0.8, 0.035 + (k % 2) * 0.015); }
  return m.done();
};
NEW_OB.gravramp = () => {   // a carved stone ramp with crystal veins along its slope (launches upward)
  const m = new MB(), { S, S2, S3, BR, CR, GL } = CORE_ST;
  m.box(S2, 0, 0.08, 0, 2.0, 0.16, 1.6, 0, 0, 0, 0.04).box(S3, 0, 0.2, 0, 1.9, 0.06, 1.45, 0.14, 0, 0);
  for (const [x, c, w] of [[-0.5, GL, 0.05], [0, 0xd8ffff, 0.04], [0.5, GL, 0.05]]) m.gbox(c, x, 0.235, 0, w, 0.015, 1.3, 0.14, 0, 0);
  m.box(BR, 0, 0.17, 0.74, 1.9, 0.05, 0.05);
  for (const s of [-1, 1]) {
    m.box(S, s * 1.04, 0.22, -0.4, 0.18, 0.44, 0.6, 0, 0, 0, 0.04);
    m.cone(6, CR[s < 0 ? 0 : 1], s * 1.04, 0.62, -0.5, 0.08, 0.36, 0, 0, s * 0.15).glow(G.cone6, GL, s * 1.04, 0.6, -0.5, 0.035, 0.24, 0.035, 0, 0, s * 0.15);
    m.cone(6, CR[2], s * 1.08, 0.52, -0.25, 0.05, 0.2, 0.3, 0, s * 0.4);
  }
  return m.done();
};
NEW_OB.magpad = () => {   // a Kut stone set in the road: a gold line of light runs along it, two crystal orbs pull the gold in (turbo + magnet)
  const m = new MB(), { S, S2, S3, BR, CR, GL } = CORE_ST;
  m.box(S2, 0, 0.04, 0, 2.0, 0.08, 1.7, 0, 0, 0, 0.03).box(S3, 0, 0.085, 0, 1.6, 0.01, 1.4);
  m.gbox(NB.gold, 0, 0.095, 0, 0.08, 0.01, 1.4).gbox(0xfff0a0, 0, 0.1, 0, 0.03, 0.01, 1.4);
  for (const s of [-1, 1]) {
    m.gbox(GL, s * 0.42, 0.095, 0, 0.04, 0.01, 1.2).box(BR, s * 0.82, 0.09, 0, 0.06, 0.02, 1.5);
    m.cyl(8, S, s * 0.82, 0.12, 0, 0.2, 0.12).oct(CR[2], s * 0.82, 0.32, 0, 0.12, 0.16, 0.12).glow(G.sph, GL, s * 0.82, 0.32, 0, 0.17, 0.17, 0.17);
  }
  for (const z of [-0.5, 0, 0.5]) m.gbox(NB.gold, 0, 0.1, z, 0.22, 0.01, 0.03);   // tamga ticks across the gold line
  return m.done();
};
NEW_OB.springpad = () => {   // a crystal bloom: stone petals round a soft glowing heart (the bounce chains)
  const m = new MB(), { S, S2, CR, GL } = CORE_ST;
  m.cyl(16, S2, 0, 0.06, 0, 0.85, 0.12).cyl(16, S, 0, 0.14, 0, 0.72, 0.06);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.oct(CR[k % 3], Math.cos(a) * 0.55, 0.26, Math.sin(a) * 0.55, 0.3, 0.07, 0.14, 0, -a, 0.35 * (k & 1 ? 1 : 0.6)); }
  m.sph(0x8a7ad8, 0, 0.32, 0, 0.42, 0.16, 0.42).glow(G.ring, GL, 0, 0.47, 0, 0.6, 0.6, 0.6, PI / 2, 0, 0).glow(G.ring, NB.gold, 0, 0.5, 0, 0.32, 0.32, 0.32, PI / 2, 0, 0).gsph(0xfff0a0, 0, 0.52, 0, 0.08);
  return m.done();
};
function buildNebProp(name) {
  const { S, S2, S3, BR, BR2, CR, GL } = CORE_ST;
  if (name === 'neb_pipe') {   // a fallen fluted column along the road, crystals growing out of its cracks
    const m = new MB();
    m.cylZ(12, S, 0, 0.42, -0.4, 0.4, 4.6);
    for (const z of [-2.4, -1.1, 0.2, 1.5]) m.cylZ(12, S3, 0, 0.42, z, 0.43, 0.14);
    m.box(S2, 0, 0.45, 2.3, 1.0, 0.9, 0.7, 0.1, 0.3, 0, 0.05).box(S3, 0, 0.94, 2.32, 1.1, 0.12, 0.8, 0.1, 0.3, 0);
    m.rock(611, S2, 0.45, 0, -2.95, 0.35, 0.3, 0.35, true, 0.3).rock(612, S3, -0.5, 0, -2.7, 0.25, 0.22, 0.3, true, 0.3);
    for (const [x, y, z, h, rz, c] of [[0.1, 0.84, -0.6, 0.42, -0.25, 0], [-0.15, 0.8, -0.35, 0.3, 0.35, 1], [0.2, 0.78, 0.9, 0.26, -0.5, 2], [-0.3, 0.7, 1.1, 0.22, 0.6, 0]])
      m.cone(6, CR[c], x, y + h / 2 - 0.1, z, 0.07, h, 0, 0, rz).glow(G.cone6, GL, x, y + h * 0.4 - 0.1, z, 0.03, h * 0.6, 0.03, 0, 0, rz);
    for (const z of [-1.7, 0.6]) m.sph(NB.moss, 0.05, 0.8, z, 0.3, 0.06, 0.45);
    return m.done();
  }
  if (name === 'neb_sentry') {   // a floating guardian crystal with a bronze band and three shards circling it
    const m = new MB();
    m.oct(0x7a6ad8, 0, 0, 0, 0.34, 0.6, 0.34).cyl(16, BR, 0, 0, 0, 0.3, 0.08).gbox(GL, 0, 0, 0.3, 0.1, 0.04, 0.01).gbox(GL, 0, 0, -0.3, 0.1, 0.04, 0.01);
    m.gsph(GL, 0, 0.66, 0, 0.05).gsph(GL, 0, -0.66, 0, 0.05).glow(G.ring, NB.cyan, 0, 0, 0, 0.55, 0.55, 0.55, PI / 2, 0, 0);
    for (let k = 0; k < 3; k++) { const a = k * 2.1; m.oct(CR[k], Math.cos(a) * 0.72, Math.sin(a * 2) * 0.12, Math.sin(a) * 0.72, 0.07, 0.14, 0.07, 0, 0, 0.3); }
    return m.done();
  }
  if (name === 'neb_beacon') {   // a stone post with a bronze lantern cage (its light blinks before a hazard on its side)
    const m = new MB();
    m.cone(8, S2, 0, 0.3, 0, 0.42, 0.6).box(S, 0, 1.0, 0, 0.18, 1.2, 0.18, 0, 0, 0, 0.04).cyl(8, BR2, 0, 1.62, 0, 0.2, 0.06).cone(8, BR2, 0, 2.27, 0, 0.24, 0.22).gsph(BR, 0, 2.42, 0, 0.04);
    for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) m.box(BR, x, 1.9, z, 0.03, 0.52, 0.03);
    return m.done();
  }
  if (name === 'neb_lamp') {   // a carved stone pillar, a bronze arm and a hanging crystal lantern
    const m = new MB();
    m.cyl(8, S2, 0, 0.2, 0, 0.32, 0.4).box(S, 0, 2.5, 0, 0.3, 4.4, 0.3, 0, 0, 0, 0.05).box(S3, 0, 4.76, 0, 0.42, 0.16, 0.42);
    for (const y of [1.2, 2.6, 4.0]) m.box(S3, 0, y, 0, 0.34, 0.06, 0.34);
    m.box(BR, 0.62, 4.6, 0, 1.3, 0.07, 0.07).box(BR2, 0.34, 4.32, 0, 0.62, 0.05, 0.05, 0, 0, 0.75).box(BR2, 1.25, 4.5, 0, 0.03, 0.18, 0.03);
    m.cyl(6, BR2, 1.25, 4.36, 0, 0.16, 0.06).cone(6, BR2, 1.25, 3.78, 0, 0.1, 0.12, PI, 0, 0);
    m.oct(0xbff8ff, 1.25, 4.05, 0, 0.13, 0.26, 0.13, 0, 0, 0, true).gsph(NB.cyan, 1.25, 4.05, 0, 0.09);
    for (const [x, z] of [[-0.12, 0], [0.12, 0], [0, -0.12], [0, 0.12]]) m.box(BR2, 1.25 + x, 4.05, z, 0.02, 0.56, 0.02);
    return m.done();
  }
  return buildNebProp__v6g(name);
}
function gateCanvas(name) {   // a carved stone tablet in a bronze frame with a tamga at each end
  const w = 208, h = 40;
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = '#1b1427'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b0803e'; g.fillRect(2, 2, w - 4, h - 4);
  g.fillStyle = '#7a5428'; g.fillRect(3, h - 4, w - 6, 1);
  g.fillStyle = '#3a3454'; g.fillRect(4, 4, w - 8, h - 8);
  for (let i = 0; i < 70; i++) { g.fillStyle = i & 1 ? '#4c4668' : '#2e2846'; g.fillRect(5 + ((i * 53) % (w - 12)), 5 + ((i * 29) % (h - 11)), 2, 1); }
  for (const s of [0, 1]) {
    const px = (x, y, ww, hh) => g.fillRect(s ? w - x - ww : x, y, ww, hh);
    g.fillStyle = '#9ff0ff';
    px(11, 10, 2, 21); px(7, 24, 10, 2);
    for (let k = 0; k < 5; k++) { px(11 - k - 1, 15 - k, 1, 1); px(13 + k, 15 - k, 1, 1); }
  }
  drawText(name, w / 2, 9, 9, 2, 'center', 8, g);
  drawText('· · · · ·', w / 2, 27, 11, 1, 'center', -1, g);
  return c;
}
