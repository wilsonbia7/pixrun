/* ===== v0.12 · NEBULA DÜNYASI (world 4, Nebula Relic World): bio-flora, crystals, relic ruins and road props
   NEB_REG is the registry of the 50 concept objects in five categories. Decorative objects (1–40) never enter lane collision
   space: they stand beyond the road edge (|x| > ROAD_HALF), over the road out of reach (arch, y > 11 m) or are painted / merged
   into the road and tile art. Only the interactives (41–50) and the world's obstacles sit on a lane centre, each with its own
   hitbox in OBK. The hero keeps its hitbox half-width PHW 0.42 (a third of a 2.6 m lane). Every builder below is marked with
   // ASSET_SLOT: <id>, the id used in the registry. */
const NEB_REG = {
  flora: [
    { id: 'neb_canopy_shroom', no: 1, name: 'Biyolüminesans Kanopi Mantarı', at: 'bg_mid' }, { id: 'neb_glow_shrooms', no: 2, name: 'Küçük Işıklı Mantar Kümesi', at: 'tile' },
    { id: 'neb_palm', no: 3, name: 'Nebula Palmiyesi', at: 'edge' }, { id: 'neb_spore_fern', no: 4, name: 'Spor Eğrelti Otu', at: 'tile' },
    { id: 'neb_tendril', no: 5, name: 'Dokunaçlı Işık Çalısı', at: 'edge', anim: 'sway' }, { id: 'neb_moss', no: 6, name: 'Sürünücü Yosun', at: 'tile' },
    { id: 'neb_berry', no: 7, name: 'Dikenli Böğürtlen Çalısı', at: 'edge' }, { id: 'neb_vines', no: 8, name: 'Egzotik Sarmaşık Demeti', at: 'attach' },
    { id: 'neb_flower', no: 9, name: 'Nebula Çiçeği', at: 'tile' }, { id: 'neb_puffball', no: 10, name: 'Karahindiba Sporu', at: 'edge', anim: 'puff' }],
  crystals: [
    { id: 'neb_crystal_cyan', no: 11, name: 'Camgöbeği Kristal Kümesi', at: 'edge' }, { id: 'neb_crystal_amber', no: 12, name: 'Kehribar Kristal Parçası', at: 'edge' },
    { id: 'neb_geode', no: 13, name: 'Obsidiyen Jeot', at: 'edge' }, { id: 'neb_float_ore', no: 14, name: 'Süzülen Cevher Kayası', at: 'bg_mid', anim: 'bob' },
    { id: 'neb_resonator', no: 15, name: 'Rezonatör Kristali', at: 'edge', anim: 'spin' }, { id: 'neb_prism', no: 16, name: 'Prizma Sütunu', at: 'edge' },
    { id: 'neb_starstone', no: 17, name: 'Ham Yıldız Taşı Bloğu', at: 'tile' }, { id: 'neb_phosphor', no: 18, name: 'Fosfor Kabuklu Taş', at: 'tile' },
    { id: 'neb_core_crystal', no: 19, name: 'Çekirdek Kristali', at: 'edge' }, { id: 'neb_vein', no: 20, name: 'Damar Kayası', at: 'edge', anim: 'pulse' }],
  ruins: [
    { id: 'neb_column', no: 21, name: 'Kalıntı Sütunu', at: 'edge' }, { id: 'neb_warp_base', no: 22, name: 'Işınlanma Kapısı Tabanı', at: 'gate' },
    { id: 'neb_totem', no: 23, name: 'Kadim Totem', at: 'edge' }, { id: 'neb_float_relic', no: 24, name: 'Süzülen Kalıntı Kaya', at: 'bg_mid', anim: 'drift' },
    { id: 'neb_arch', no: 25, name: 'Oymalı Kemer Parçası', at: 'over' }, { id: 'neb_pipe', no: 26, name: 'Terminal Boru Hattı', at: 'edge' },
    { id: 'neb_glyph', no: 27, name: 'Glif Taşı', at: 'edge' }, { id: 'neb_sentry', no: 28, name: 'Süzülen Gözcü Küre', at: 'air' },
    { id: 'neb_pedestal', no: 29, name: 'Kalıntı Kaidesi', at: 'edge' }, { id: 'neb_font', no: 30, name: 'Enerji Çeşmesi', at: 'edge', anim: 'font' }],
  road_props: [
    { id: 'neb_star_tile', no: 31, name: 'Yıldız Taşı Karosu', at: 'road' }, { id: 'neb_moss_border', no: 32, name: 'Yosunlu Kenar Bordürü', at: 'road' },
    { id: 'neb_lane_light', no: 33, name: 'Şerit Ayırıcı Işık', at: 'road' }, { id: 'neb_beacon', no: 34, name: 'Yıldız Feneri Dubası', at: 'edge', anim: 'warn' },
    { id: 'neb_dpost', no: 35, name: 'Mesafe Direği', at: 'edge' }, { id: 'neb_curb', no: 36, name: 'Modüler Kaldırım Taşı', at: 'tile' },
    { id: 'neb_lamp', no: 37, name: 'Röle Lambası', at: 'edge' }, { id: 'sign:3', no: 38, name: 'Uyarı Levhası', at: 'edge' },
    { id: 'gravvent', no: 39, name: 'Zemin Menfezi', at: 'lane' }, { id: 'neb_fence', no: 40, name: 'Sınır Çiti', at: 'tile' }],
  interactives: [
    { id: 'corecrate', no: 41, name: 'Enerji Çekirdeği Sandığı', at: 'lane' }, { id: 'gravramp', no: 42, name: 'Yerçekimi İtme Rampası', at: 'lane' },
    { id: 'voidpit', no: 43, name: 'Dikenli Çukur Bariyeri', at: 'lane' }, { id: 'laserbar', no: 44, name: 'Lazer Bariyeri', at: 'lane' },
    { id: 'rollog', no: 45, name: 'Yuvarlanan Kütük', at: 'lane' }, { id: 'magpad', no: 46, name: 'Manyetik İvme Platformu', at: 'lane' },
    { id: 'springpad', no: 47, name: 'Yaylı Fırlatma Rampası', at: 'lane' }, { id: 'spiketrap', no: 48, name: 'Kristal Diken Tuzağı', at: 'lane' },
    { id: 'shield', no: 49, name: 'Kalkan Küpü', at: 'lane' }, { id: 'warpring', no: 50, name: 'Işınlanma Halkası', at: 'air' }]
};
// colour language: hazards orange-red, rewards gold, helpers cyan
const NB = { stone: 0x5a5688, stone2: 0x46427a, stone3: 0x726ea6, dark: 0x2a2448, obsid: 0x241c3a, moss: 0x3fd8a8, moss2: 0x2a9c8a, mossV: 0x8a5cff,
  cyan: 0x3ff0ff, teal: 0x2fe0c8, magenta: 0xff4fd8, violet: 0xb86bff, amber: 0xffb03f, gold: 0xffcf3a, hot: 0xff4a2a, hot2: 0xff8a1e,
  stem: 0xd8c8f0, trunk: 0x6a54a0, leaf: 0x2fc8a8, leaf2: 0x8a5cff, pale: 0xeafcff };
function nebVines(m, x, z, y0, y1, r, seed) {   // ASSET_SLOT: neb_vines (8): moss strands spiralling round a column or rock
  const rr = mulberry32(seed);
  for (let k = 0; k < 5; k++) {
    const a0 = rr() * PI * 2, n = 6;
    for (let i = 0; i < n; i++) { const t = i / n, a = a0 + t * 2.4, y = y0 + (y1 - y0) * t; m.sph(i & 1 ? NB.moss : NB.moss2, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.09, 0.16, 0.09); }
    m.gsph(k & 1 ? NB.magenta : NB.cyan, x + Math.cos(a0 + 2.4) * r, y1, z + Math.sin(a0 + 2.4) * r, 0.05);
  }
}
function nebCanopy(m, h, r, capC, gillC, seed) {
  const rr = mulberry32(seed), lean = (rr() - 0.5) * 0.3, cx = lean * h;
  m.tcyl(12, NB.stem, cx * 0.5, h / 2, 0, 0.32 + r * 0.05, h, 0, 0, -lean);
  for (const k of [0.3, 0.58]) m.cyl(12, 0xb8a6dc, cx * k, h * k, 0, (0.34 + r * 0.05) * (1.05 - k * 0.3), 0.14);
  m.geo(G.hemi, capC, cx, h, 0, r, r * 0.52, r, 0, 0, 0, 0, true);
  m.cyl(24, shade(capC, 0.55), cx, h - 0.02, 0, r * 0.97, 0.06);
  m.glow(G.ring, gillC, cx, h - 0.1, 0, r * 0.78, r * 0.78, r * 0.78, PI / 2, 0, 0).glow(G.ring, gillC, cx, h - 0.1, 0, r * 0.5, r * 0.5, r * 0.5, PI / 2, 0, 0);
  for (let k = 0; k < 10; k++) { const a = k * 2.4 + rr(), d = r * (0.25 + (k % 3) * 0.22), yy = h + Math.sqrt(Math.max(0, 1 - (d / r) ** 2)) * r * 0.52; m.sph(0xffe6ff, cx + Math.cos(a) * d, yy, Math.sin(a) * d, 0.16 * r / 2.6, 0.07 * r / 2.6, 0.16 * r / 2.6); }
  for (let k = 0; k < 7; k++) { const a = k * 0.9, d = r * 0.85, l = 0.5 + rr() * 1.1; m.cyl(5, NB.violet, cx + Math.cos(a) * d, h - 0.1 - l / 2, Math.sin(a) * d, 0.02, l); m.gsph(gillC, cx + Math.cos(a) * d, h - 0.12 - l, Math.sin(a) * d, 0.06); }
}
function nebPalm(seed) {
  const m = new MB(), r = mulberry32(seed + 90), h = 5 + r() * 3, N = 7;
  let x = 0, y = 0, a = 0;
  for (let i = 0; i < N; i++) { const l = h / N; a += 0.07 + r() * 0.05; const nx = x + Math.sin(a) * l, ny = y + Math.cos(a) * l; m.tcyl(8, i & 1 ? NB.trunk : 0x55448a, (x + nx) / 2, (y + ny) / 2, 0, 0.2 - i * 0.013, l * 1.1, 0, 0, -a); x = nx; y = ny; }
  for (let k = 0; k < 9; k++) { const b = (k / 9) * PI * 2 + r() * 0.3, c = k & 1 ? NB.leaf : NB.leaf2; m.box(c, x + Math.cos(b) * 1.0, y - 0.15, Math.sin(b) * 1.0, 2.1, 0.06, 0.48, 0, -b, -0.42).box(shade(c, 0.8), x + Math.cos(b) * 1.9, y - 0.7, Math.sin(b) * 1.9, 1.2, 0.05, 0.36, 0, -b, -0.95); }
  for (let k = 0; k < 4; k++) m.gsph(k & 1 ? NB.cyan : NB.magenta, x + (r() - 0.5) * 0.4, y - 0.3, (r() - 0.5) * 0.4, 0.13);
  return m.done();
}
function nebColumn(m, x, z, h, broken, seed) {   // ASSET_SLOT: neb_column (21)
  m.box(NB.stone2, x, 0.2, z, 1.2, 0.4, 1.2, 0, 0, 0, 0.06).box(NB.stone, x, 0.5, z, 1.0, 0.2, 1.0);
  const n = Math.max(2, Math.round(h / 0.9));
  for (let i = 0; i < n; i++) { const y = 0.6 + i * (h - 0.6) / n + (h - 0.6) / n / 2; m.cyl(12, i & 1 ? NB.stone3 : 0x8682b8, x, y, z, 0.38 - (broken && i === n - 1 ? 0.04 : 0), (h - 0.6) / n - 0.04, 0, 0, broken && i === n - 1 ? 0.12 : 0, 0.05); }
  if (!broken) m.box(NB.stone, x, h + 0.12, z, 1.0, 0.24, 1.0, 0, 0, 0, 0.05).box(NB.stone2, x, h + 0.32, z, 1.15, 0.16, 1.15);
  else m.rock(seed, NB.stone3, x + 0.6, 0.05, z + 0.4, 0.35, 0.22, 0.3, false, 0.4, NB.moss);
  m.glow(G.cyl12, NB.cyan, x, h * 0.45, z, 0.392, 0.05, 0.392);
  nebVines(m, x, z, 0.6, h * 0.9, 0.4, seed);
}
// ASSET_SLOT: one case per decorative object; origin on the ground, front (+Z) faces the runner
function buildNebProp(name) {
  const m = new MB();
  switch (name) {
    case 'neb_canopy1': case 'neb_canopy2': case 'neb_canopy3': {   // ASSET_SLOT: neb_canopy_shroom (1)
      const i = +name.slice(-1), caps = [[NB.violet, 0xff9a4a], [0xff7a3d, NB.cyan], [0xc04fff, 0x9effc8]][i - 1];
      nebCanopy(m, 5.5 + i, 2.4 + i * 0.3, caps[0], caps[1], 40 + i);
      break;
    }
    case 'neb_palm1': case 'neb_palm2': return nebPalm(+name.slice(-1));   // ASSET_SLOT: neb_palm (3)
    case 'neb_tendril':   // ASSET_SLOT: neb_tendril (5) · sways
      m.sph(0x3a2a6a, 0, 0.15, 0, 0.45, 0.25, 0.4);
      for (let k = 0; k < 11; k++) { const a = (k / 11) * PI * 2, t = 0.25 + (k % 3) * 0.15, l = 0.8 + (k * 37 % 7) * 0.1; m.cyl(5, k & 1 ? 0x6a4ab0 : 0x4a8aa8, Math.sin(t) * Math.cos(a) * l / 2, 0.2 + Math.cos(t) * l / 2, Math.sin(t) * Math.sin(a) * l / 2, 0.022, l, Math.sin(a) * t, 0, -Math.cos(a) * t); m.gsph(NB.cyan, Math.sin(t) * Math.cos(a) * l, 0.2 + Math.cos(t) * l, Math.sin(t) * Math.sin(a) * l, 0.055); }
      break;
    case 'neb_berry':   // ASSET_SLOT: neb_berry (7)
      for (let k = 0; k < 6; k++) { const a = k * 1.1; m.ico(k & 1 ? 0x2a6a72 : 0x355a8a, Math.cos(a) * 0.35, 0.35 + (k % 2) * 0.2, Math.sin(a) * 0.3, 0.42, 0.36, 0.4); }
      for (let k = 0; k < 14; k++) { const a = k * 2.3, d = 0.45 + (k % 3) * 0.08, y = 0.3 + (k % 4) * 0.16; m.gsph(k % 3 ? NB.magenta : NB.gold, Math.cos(a) * d, y, Math.sin(a) * d, 0.055); }
      for (let k = 0; k < 8; k++) { const a = k * 0.8; m.cone(5, 0xd8c8f0, Math.cos(a) * 0.62, 0.45, Math.sin(a) * 0.55, 0.03, 0.18, 0, 0, -Math.cos(a) * 1.2); }
      break;
    case 'neb_puffball':   // ASSET_SLOT: neb_puffball (10) · the head bursts into spores as the runner passes
      m.cyl(5, 0x8a7ab8, 0, 0.45, 0, 0.03, 0.9); for (let k = 0; k < 4; k++) { const a = k * 1.6; m.box(NB.leaf, Math.cos(a) * 0.18, 0.12, Math.sin(a) * 0.18, 0.4, 0.03, 0.12, 0, -a, 0.4); }
      break;
    case 'neb_puffhead':
      m.sph(0xeaf4ff, 0, 0, 0, 0.26, 0.26, 0.26, true); for (let k = 0; k < 16; k++) { const a = k * 2.4, b = (k % 5) * 0.6 - 1.2; m.gsph(k & 1 ? 0x9ff6ff : 0xffffff, Math.cos(a) * Math.cos(b) * 0.3, Math.sin(b) * 0.3, Math.sin(a) * Math.cos(b) * 0.3, 0.035); }
      break;
    case 'neb_crystal_cyan':   // ASSET_SLOT: neb_crystal_cyan (11)
      m.rock(410, NB.obsid, 0, -0.1, 0, 0.7, 0.3, 0.6, true, 0.4, NB.moss2);
      crystal(m, 0, 0, 0, 1.5, 0.24, NB.cyan, 0.05, true); crystal(m, 0.35, 0, 0.15, 1.0, 0.18, 0x8af7ff, -0.35, true); crystal(m, -0.32, 0, -0.1, 0.9, 0.16, 0x3fb8ff, 0.4, true); crystal(m, 0.1, 0, -0.35, 0.6, 0.12, 0xffffff, 0.2, true);
      break;
    case 'neb_crystal_amber':   // ASSET_SLOT: neb_crystal_amber (12)
      m.rock(420, 0x3a2a40, 0, -0.1, 0, 0.6, 0.28, 0.55, true, 0.4);
      crystal(m, 0, 0, 0, 1.2, 0.22, NB.amber, -0.1, true); crystal(m, 0.3, 0, 0.12, 0.8, 0.16, 0xffe08a, 0.4, true); crystal(m, -0.28, 0, 0.05, 0.65, 0.14, 0xff9a3d, -0.45, true);
      break;
    case 'neb_geode':   // ASSET_SLOT: neb_geode (13) · focal point on rocks
      m.rock(430, NB.obsid, -0.35, 0, 0, 0.6, 0.75, 0.75, true, 0.35).rock(431, 0x2e2448, 0.45, 0, 0.05, 0.5, 0.65, 0.7, true, 0.35);
      m.sph(0x4a2a7a, 0.05, 0.45, 0.1, 0.5, 0.45, 0.4);
      for (let k = 0; k < 7; k++) { const a = k * 0.9; crystal(m, 0.05 + Math.cos(a) * 0.18, 0.15 + Math.sin(a) * 0.2, 0.32, 0.4 + (k % 3) * 0.1, 0.08, k & 1 ? NB.violet : 0x7a9cff, Math.cos(a) * 0.6, true); }
      m.gsph(0xd8b0ff, 0.05, 0.45, 0.3, 0.14);
      break;
    case 'neb_float_ore':   // ASSET_SLOT: neb_float_ore (14) · bobs slowly
      m.rock(440, 0x6a6290, 0, 0, 0, 0.9, 0.7, 0.8, true, 0.45).rock(441, 0x544c7a, 0.2, -0.45, 0.1, 0.5, 0.45, 0.45, true, 0.4);
      for (let k = 0; k < 6; k++) { const a = k * 1.05; m.gsph(k & 1 ? NB.gold : NB.cyan, Math.cos(a) * 0.62, Math.sin(k) * 0.3, Math.sin(a) * 0.55, 0.08); }
      m.glow(G.ring, NB.cyan, 0, -0.95, 0, 0.6, 0.6, 0.6, PI / 2, 0, 0);
      break;
    case 'neb_resonator':   // ASSET_SLOT: neb_resonator (15) · marks warp and boost zones (the ring is its own spinning part)
      m.cyl(8, NB.stone2, 0, 0.15, 0, 0.5, 0.3).cyl(8, NB.stone, 0, 0.4, 0, 0.35, 0.2);
      m.oct(0x9ff6ff, 0, 1.25, 0, 0.22, 0.75, 0.22, 0, 0, 0, true).oct(NB.cyan, 0, 2.3, 0, 0.18, 0.5, 0.18, 0, 0.7, 0, true);
      break;
    case 'neb_resring': m.glow(G.ring, NB.magenta, 0, 0, 0, 0.55, 0.55, 0.55, PI / 2, 0, 0).glow(G.ring, NB.gold, 0, 0, 0, 0.42, 0.42, 0.42, PI / 2 + 0.4, 0, 0); break;
    case 'neb_prism': {   // ASSET_SLOT: neb_prism (16)
      const h = 3.6; m.cyl(6, NB.stone2, 0, 0.15, 0, 0.6, 0.3).cyl(6, 0x6ab8e8, 0, h / 2 + 0.3, 0, 0.36, h, 0, 0, 0, 0.04);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; m.gbox(k & 1 ? 0x9ff6ff : NB.violet, Math.cos(a) * 0.36, h / 2 + 0.3, Math.sin(a) * 0.36, 0.035, h, 0.035); }
      m.oct(0xbff8ff, 0, h + 0.6, 0, 0.36, 0.4, 0.36, 0, 0, 0, true);
      break;
    }
    case 'neb_starstone':   // ASSET_SLOT: neb_starstone (17)
      m.box(0x6c6a98, 0, 0.35, 0, 1.1, 0.7, 0.9, 0, 0.3, 0, 0.08).box(0x5a5888, 0.5, 0.2, 0.45, 0.5, 0.4, 0.45, 0, -0.4, 0, 0.08);
      for (let k = 0; k < 7; k++) m.gsph(0xdfe8ff, (k % 3 - 1) * 0.3, 0.72, (Math.floor(k / 3) - 1) * 0.25, 0.025);
      break;
    case 'neb_core_crystal':   // ASSET_SLOT: neb_core_crystal (19) on a neb_pedestal (29)
      m.box(NB.stone2, 0, 0.15, 0, 1.4, 0.3, 1.4, 0, 0, 0, 0.06).box(NB.stone, 0, 0.42, 0, 1.0, 0.24, 1.0, 0, 0, 0, 0.05).gbox(NB.magenta, 0, 0.3, 0.705, 1.0, 0.04, 0.02);
      crystal(m, 0, 0.54, 0, 1.3, 0.26, 0xff3a6c, 0.05, true); crystal(m, 0.25, 0.54, 0.1, 0.7, 0.14, 0xff8ab8, -0.4, true);
      break;
    case 'neb_vein':   // ASSET_SLOT: neb_vein (20) · its cracks pulse
      m.rock(450, 0x4a3a5a, 0, -0.15, 0, 1.0, 0.8, 0.9, true, 0.4);
      for (let k = 0; k < 7; k++) { const a = k * 0.95; m.gbox(k & 1 ? NB.hot2 : NB.amber, Math.cos(a) * 0.62, 0.15 + (k % 3) * 0.12, Math.sin(a) * 0.55, 0.05, 0.4, 0.05, 0.4 * Math.sin(a), -a, 0.5); }
      break;
    case 'neb_column1': nebColumn(m, 0, 0, 3.6, false, 461); break;
    case 'neb_column2': nebColumn(m, 0, 0, 2.2, true, 462); break;
    case 'neb_totem':   // ASSET_SLOT: neb_totem (23)
      m.box(NB.stone2, 0, 0.25, 0, 1.0, 0.5, 0.9, 0, 0, 0, 0.06);
      for (let i = 0; i < 3; i++) { const y = 0.8 + i * 0.75; m.box(i & 1 ? NB.stone3 : NB.stone, 0, y, 0, 0.8 - i * 0.06, 0.7, 0.7 - i * 0.05, 0, 0, 0, 0.08); m.gsph(i === 2 ? NB.magenta : NB.cyan, -0.18, y + 0.1, 0.36, 0.06).gsph(i === 2 ? NB.magenta : NB.cyan, 0.18, y + 0.1, 0.36, 0.06).gbox(NB.cyan, 0, y - 0.15, 0.36, 0.3, 0.04, 0.02); }
      for (const s of [-1, 1]) m.cone(5, NB.stone3, s * 0.3, 3.0, 0, 0.12, 0.6, 0, 0, s * 0.4);
      m.cone(6, NB.stone, 0, 3.0, 0, 0.3, 0.5); nebVines(m, 0, 0, 0.5, 1.8, 0.42, 463);
      break;
    case 'neb_float_relic':   // ASSET_SLOT: neb_float_relic (24) · drifts
      m.cone(6, NB.stone2, 0, -0.9, 0, 1.6, 1.8, PI, 0, 0).cyl(6, NB.stone, 0, 0.05, 0, 1.6, 0.3).sph(NB.moss, 0.2, 0.22, 0, 1.2, 0.12, 1.0);
      for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; m.gbox(NB.cyan, Math.cos(a) * 0.95, -0.5, Math.sin(a) * 0.95, 0.3, 0.05, 0.04, 0, -a + PI / 2, 0.8); }
      nebColumn(m, -0.6, 0.2, 1.2, true, 464); m.gsph(NB.cyan, 0, -1.8, 0, 0.12);
      break;
    case 'neb_arch': {   // ASSET_SLOT: neb_arch (25) · over the whole road, beam above the jetpack camera (≈ 10.3 m)
      for (const s of [-1, 1]) {
        const cx = 6.6 * s; m.box(NB.stone2, cx, 0.4, 0, 1.8, 0.8, 1.8, 0, 0, 0, 0.06);
        for (let i = 0; i < 7; i++) m.box(i & 1 ? NB.stone : NB.stone3, cx, 1.3 + i * 1.45, 0, 1.25 - (i & 1) * 0.08, 1.4, 1.25, 0, 0, 0, 0.06);
        m.gbox(NB.cyan, cx - 0.64 * s, 6, 0, 0.04, 6, 0.4); nebVines(m, cx, 0, 1, 9.5, 0.66, 470 + s);
      }
      m.box(NB.stone, 0, 11.95, 0, 14.6, 1.1, 1.3, 0, 0, 0, 0.06).box(NB.stone2, 0, 12.75, 0, 15.2, 0.5, 1.5);
      m.box(NB.stone3, 0, 11.95, 0.2, 1.4, 1.3, 1.3, 0, 0, 0, 0.06).gsph(NB.magenta, 0, 11.95, 0.87, 0.22);
      for (let x = -5.5; x <= 5.6; x += 1.1) m.gbox(NB.cyan, x, 11.4, 0.66, 0.5, 0.06, 0.02);
      for (let k = 0; k < 9; k++) { const x = -5.6 + k * 1.4, l = 0.15 + (k * 37 % 5) * 0.04; m.cyl(5, NB.moss2, x, 11.4 - l / 2, 0.3, 0.025, l); m.gsph(k & 1 ? NB.cyan : NB.magenta, x, 11.38 - l, 0.3, 0.05); }
      break;
    }
    case 'neb_pipe':   // ASSET_SLOT: neb_pipe (26) · lies along the road
      m.cylZ(16, 0x7a86a8, 0, 0.55, 0, 0.32, 6);
      for (const z of [-2.6, -0.9, 0.9, 2.6]) { m.cylZ(16, 0x4a5370, 0, 0.55, z, 0.38, 0.22).glow(G.cyl16, NB.cyan, 0, 0.55, z + 0.13, 0.36, 0.03, 0.36, PI / 2, 0, 0); m.box(NB.stone2, 0, 0.12, z, 0.9, 0.24, 0.4, 0, 0, 0, 0.05); }
      m.cyl(8, 0x4a5370, 0, 1.0, 0.3, 0.08, 0.5).geo(G.torus, NB.hot2, 0, 1.28, 0.3, 0.2, 0.2, 0.2, PI / 2, 0, 0, 0, true);
      nebVines(m, 0, 1.6, 0.4, 0.9, 0.35, 480);
      break;
    case 'neb_glyph':   // ASSET_SLOT: neb_glyph (27)
      m.box(NB.stone2, 0, 0.15, 0, 1.4, 0.3, 0.7, 0, 0, 0, 0.06).box(NB.stone, 0, 1.2, 0, 1.0, 1.9, 0.26, 0, 0, 0, 0.06).box(NB.stone3, 0, 2.18, 0, 1.1, 0.12, 0.32);
      for (const z of [0.135, -0.135]) { m.glow(G.ring, NB.cyan, 0, 1.55, z, 0.22, 0.22, 0.22, 0, 0, 0).gbox(NB.cyan, 0, 1.05, z, 0.04, 0.6, 0.01).gbox(NB.magenta, -0.2, 0.85, z, 0.22, 0.04, 0.01).gbox(NB.cyan, 0.2, 0.7, z, 0.22, 0.04, 0.01); }
      break;
    case 'neb_font':   // ASSET_SLOT: neb_font (30) · a column of blue energy rising from a stone basin
      m.cyl(24, NB.stone2, 0, 0.25, 0, 1.25, 0.5).cyl(24, NB.dark, 0, 0.51, 0, 1.0, 0.02).cyl(24, NB.stone, 0, 0.55, 0, 1.3, 0.1);
      m.glow(G.cyl24, 0x7ff6ff, 0, 0.53, 0, 0.95, 0.02, 0.95).glow(G.cyl12, 0x9ff6ff, 0, 2.2, 0, 0.2, 3.3, 0.2).glow(G.ring, NB.cyan, 0, 1.6, 0, 0.45, 0.45, 0.45, PI / 2, 0, 0);
      for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.box(NB.stone3, Math.cos(a) * 1.3, 0.75, Math.sin(a) * 1.3, 0.3, 0.3, 0.3, 0, -a, 0); }
      break;
    case 'neb_beacon':   // ASSET_SLOT: neb_beacon (34) · blinks orange 1 s before a hazard on its side
      m.cone(8, NB.stone2, 0, 0.3, 0, 0.42, 0.6).cyl(8, 0x4a5370, 0, 1.0, 0, 0.07, 1.2).cyl(8, NB.dark, 0, 1.62, 0, 0.2, 0.12).cyl(8, NB.dark, 0, 2.16, 0, 0.2, 0.08);
      for (const s of [-1, 1]) m.box(0x4a5370, s * 0.16, 1.9, 0, 0.04, 0.48, 0.04);
      break;
    case 'neb_beaconA': m.glow(G.sph, NB.cyan, 0, 1.9, 0, 0.15, 0.2, 0.15); break;
    case 'neb_beaconB': m.glow(G.sph, NB.hot2, 0, 1.9, 0, 0.19, 0.24, 0.19).glow(G.ring, NB.hot, 0, 1.9, 0, 0.3, 0.3, 0.3, PI / 2, 0, 0); break;
    case 'neb_dpost1': case 'neb_dpost2': case 'neb_dpost3': case 'neb_dpost4': {   // ASSET_SLOT: neb_dpost (35) · one light per 100 m inside each 500 m warp stretch
      const n = +name.slice(-1);
      m.box(NB.stone2, 0, 0.12, 0, 0.6, 0.24, 0.6, 0, 0, 0, 0.05).box(NB.stone, 0, 0.95, 0, 0.36, 1.5, 0.36, 0, 0, 0, 0.05).cone(4 + 2, NB.stone3, 0, 1.85, 0, 0.3, 0.32);
      for (let k = 0; k < 4; k++) m.gbox(k < n ? NB.gold : 0x2a2448, 0, 0.5 + k * 0.3, 0.185, 0.2, 0.12, 0.02);
      break;
    }
    case 'neb_lamp':   // ASSET_SLOT: neb_lamp (37) · outside the lanes, light pool at night
      m.cyl(8, NB.stone2, 0, 0.2, 0, 0.32, 0.4).cyl(8, 0x4a5370, 0, 2.5, 0, 0.08, 4.4).box(0x4a5370, 0.6, 4.6, 0, 1.3, 0.09, 0.09);
      m.cyl(6, NB.dark, 1.25, 4.38, 0, 0.16, 0.3).oct(0xbff8ff, 1.25, 4.05, 0, 0.13, 0.26, 0.13, 0, 0, 0, true).gsph(NB.cyan, 1.25, 4.05, 0, 0.09);
      break;
    case 'neb_sentry':   // ASSET_SLOT: neb_sentry (28) · hovers beside / above the road, never over a lane centre
      m.sph(0x3a4060, 0, 0, 0, 0.42, 0.42, 0.42, true).cyl(16, 0x6a7090, 0, 0, 0, 0.47, 0.08).glow(G.ring, NB.cyan, 0, 0, 0, 0.5, 0.5, 0.5, PI / 2, 0, 0);
      m.cylZ(12, NB.dark, 0, 0.02, 0.36, 0.17, 0.1).gsph(0x9ff6ff, 0, 0.02, 0.42, 0.11).gsph(0xffffff, 0.03, 0.05, 0.5, 0.035);
      for (const s of [-1, 1]) { m.box(0x4a5370, s * 0.55, 0, 0, 0.3, 0.05, 0.14).box(0x6a7090, s * 0.72, 0, 0, 0.06, 0.32, 0.2); m.gbox(NB.cyan, s * 0.76, 0, 0, 0.02, 0.24, 0.12); }
      m.cone(6, 0x4a5370, 0, -0.52, 0, 0.1, 0.24, PI, 0, 0).gsph(NB.magenta, 0, -0.66, 0, 0.05);
      break;
    case 'neb_island': {   // floating island far over the plain (bg_mid / far)
      m.cone(6, 0x4a3f6e, 0, -2.6, 0, 3.6, 5.2, PI, 0, 0).cone(6, 0x3a3060, 0.6, -4.8, 0.3, 1.6, 3.2, PI, 0.5, 0);
      m.cyl(12, NB.moss2, 0, 0.05, 0, 3.7, 0.3).sph(NB.moss, 0, 0.25, 0, 3.4, 0.3, 3.4);
      nebCanopy(m, 3.6, 1.6, NB.violet, NB.cyan, 490); for (let k = 0; k < 4; k++) crystal(m, Math.cos(k * 1.7) * 2.4, 0.2, Math.sin(k * 1.7) * 2.2, 0.9, 0.18, k & 1 ? NB.cyan : NB.magenta, 0.2, true);
      for (let k = 0; k < 6; k++) { const a = k * 1.05; m.cyl(5, NB.violet, Math.cos(a) * 1.6, -3.3 - k * 0.2, Math.sin(a) * 1.4, 0.04, 2.4); m.gsph(NB.cyan, Math.cos(a) * 1.6, -4.5 - k * 0.2, Math.sin(a) * 1.4, 0.12); }
      break;
    }
    case 'neb_ruins': {   // a relic cluster in the middle distance: columns, a fallen drum, a pedestal (29) with a geode
      nebColumn(m, -1.8, 0, 4.4, false, 495); nebColumn(m, 1.6, -1.2, 2.6, true, 496);
      m.cylX(12, NB.stone3, 0.2, 0.42, 1.6, 0.4, 2.2, 0.05).rock(497, NB.stone2, 2.6, -0.1, 1.0, 0.6, 0.4, 0.5, true, 0.4, NB.moss);
      m.box(NB.stone2, -0.2, 0.2, -2.2, 1.6, 0.4, 1.4, 0, 0.3, 0, 0.06); crystal(m, -0.2, 0.4, -2.2, 1.0, 0.2, NB.violet, 0.1, true);
      break;
    }
    default: m.box(0xff00ff, 0, 0.5, 0, 1, 1, 1);
  }
  return m.done();
}
// group with the moving parts each object animates (see nebAnimProp)
function makeNebProp(name) {
  const g = makeModel(cached('prop:' + name, () => buildNebProp(name)), !name.startsWith('neb_island'));
  const u = g.userData, part = (n) => { const p = makeModel(cached('prop:' + n, () => buildNebProp(n)), false); g.add(p); return p; };
  if (name === 'neb_tendril') u.sway = 0.07;
  else if (name === 'neb_puffball') { u.puff = part('neb_puffhead'); u.puff.position.y = 1.0; }
  else if (name === 'neb_resonator') { u.ring = part('neb_resring'); u.ring.position.y = 1.65; }
  else if (name === 'neb_float_ore') u.bob = 0.35;
  else if (name === 'neb_float_relic') { u.bob = 0.5; u.drift = 0.12; }
  else if (name === 'neb_island') { u.bob = 0.8; u.drift = 0.02; }
  else if (name === 'neb_vein') u.pulse = g.children.find((c) => c.material === MAT.glow);
  else if (name === 'neb_beacon') { u.warnA = part('neb_beaconA'); u.warnB = part('neb_beaconB'); u.warnB.visible = false; }
  else if (name === 'neb_lamp') { const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5).rotateX(-PI / 2), MAT.pool); pool.position.set(1.25, 0.06, 0); g.add(pool); u.pool = pool; }
  else if (name === 'neb_font') u.font = true;
  else if (name === 'neb_sentry') u.orbit = true;
  u.neb = !!(u.sway || u.puff || u.ring || u.bob || u.drift || u.pulse || u.warnA || u.font || u.orbit);
  return g;
}

/* ---------- tile decoration (25 m): curb (36), mossy border (32), lane studs (33), boundary fence (40), glow mushrooms (2),
   spore ferns (4), creeping moss (6), flowers (9), raw star stones (17) and phosphor stones (18) — merged, no hitboxes ---------- */
// ASSET_SLOT: neb_curb · neb_fence · neb_glow_shrooms · neb_spore_fern · neb_moss · neb_flower · neb_starstone · neb_phosphor (tile deco)
function buildNebTile(variant) {
  const r = mulberry32(3000 + variant * 17 + 3), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  const hill = (amp, start) => (x, z) => { const ax = Math.abs(x); const k = smooth(clamp((ax - start) / 26, 0, 1)); return k * (amp * Math.sin(x * 0.08 + variant) * Math.cos((z / TILE) * PI * 2 + x * 0.04) + amp * 0.8) - 0.03; };
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], hill(2.0, 7), (x) => (Math.abs(x) < 5.4 ? 0.85 : 1));
  for (const s of [-1, 1]) {
    // modular curb: straight pieces with a joint every 2.5 m and a corner block every 12.5 m
    segs(TILE, 2.5, (zc, l, i) => { B.box(i % 5 === 0 ? NB.stone3 : NB.stone2, s * 4.52, 0.09, zc, 0.3, 0.18, l - 0.05, 0, 0, 0, 0.05); m.box(NB.dark, s * 4.52, 0.12, zc - l / 2, 0.32, 0.12, 0.05); });
    for (let z = -6.25; z > -TILE; z -= 12.5) m.box(NB.stone, s * 4.52, 0.16, z, 0.42, 0.32, 0.42, 0, 0, 0, 0.06).gbox(NB.cyan, s * 4.52, 0.33, z, 0.12, 0.02, 0.12);
    // mossy border: moss lumps over the curb and glowing spores
    for (let z = -0.5; z > -TILE; z -= 0.9 + r() * 0.8) { m.sph(r() < 0.5 ? NB.moss : NB.moss2, s * (4.62 + r() * 0.2), 0.16, z, 0.22 + r() * 0.12, 0.08, 0.28); if (r() < 0.35) m.gsph(r() < 0.5 ? NB.cyan : NB.magenta, s * (4.7 + r() * 0.3), 0.24, z - 0.2, 0.035); }
    // boundary fence just outside the curb: posts and a glowing rail, with gaps
    for (let z = -1.2; z > -TILE; z -= 2.5) { if (hash(variant * 31 + z * 7 | 0) < 0.22) continue; B.box(0x4a5370, s * 4.95, 0.45, z, 0.1, 0.9, 0.1); m.gsph(NB.cyan, s * 4.95, 0.92, z, 0.05); if (z - 2.5 > -TILE) m.gbox(NB.teal, s * 4.95, 0.62, z - 1.25, 0.03, 0.03, 2.4); }
    // ground blanket of the plain beside the road
    for (let i = 0; i < 12; i++) { const x = s * (5.5 + r() * 9), z = -r() * TILE, sc = 0.45 + r() * 0.4, cc = [NB.violet, NB.magenta, 0xff8a3d, 0x4fd0ff][i & 3]; mushroom(m, x, 0, z, sc, cc, i & 1 ? NB.cyan : 0x9effc8, true); if (i < 5) mushroom(mf, x, 0, z, sc, cc, null, true); }
    for (let i = 0; i < 10; i++) { const x = s * (5.2 + r() * 8), z = -r() * TILE; for (let j = 0; j < 6; j++) { const a = j / 6 * PI * 2 + r() * 0.4; m.box(j & 1 ? NB.leaf : 0x4a8ab8, x + Math.cos(a) * 0.3, 0.2, z + Math.sin(a) * 0.3, 0.7, 0.03, 0.18, 0, -a, 0.55); } }
    for (let i = 0; i < 12; i++) { const x = s * (5.1 + r() * 6), z = -r() * TILE, f = [NB.magenta, 0xffd27a, 0x9ff6ff, 0xffffff][i & 3]; m.cyl(5, NB.moss2, x, 0.14, z, 0.012, 0.28); for (let k = 0; k < 5; k++) { const a = k * 1.26; m.sph(f, x + Math.cos(a) * 0.06, 0.29, z + Math.sin(a) * 0.06, 0.05, 0.02, 0.05); } m.gsph(0xffe45c, x, 0.3, z, 0.025); }
    for (let i = 0; i < 4; i++) { const x = s * (5.6 + r() * 7), z = -r() * TILE, k = 0.5 + r() * 0.6; B.box(i & 1 ? 0x6c6a98 : 0x5a5888, x, 0.3 * k, z, 1.0 * k, 0.6 * k, 0.8 * k, 0, r() * PI, 0, 0.08); m.gsph(0xdfe8ff, x, 0.62 * k, z, 0.03); }
    for (let i = 0; i < 6; i++) { const x = s * (5.2 + r() * 5), z = -r() * TILE; m.rock(3100 + variant * 20 + i + (s > 0 ? 10 : 0), i & 1 ? NB.stone2 : 0x4a3f6e, x, 0.0, z, 0.35 + r() * 0.3, 0.25 + r() * 0.2, 0.3 + r() * 0.3, false, 0.45, NB.moss); for (let k = 0; k < 3; k++) m.gsph(NB.teal, x + (r() - 0.5) * 0.3, 0.3 + r() * 0.15, z + (r() - 0.5) * 0.3, 0.025); }
    for (let i = 0; i < 4; i++) { const x = s * (7 + r() * 10), z = -r() * TILE, c = [0x2a5a7a, 0x3a4a8a, 0x2a6a72, 0x4a3a8a][i & 3]; for (let j = 0; j < 4; j++) B.ico(shade(c, 0.85 + r() * 0.3), x + (r() - 0.5) * 1.2, 0.4 + r() * 0.4, z + (r() - 0.5) * 1.2, 0.7 + r() * 0.4, 0.6, 0.7 + r() * 0.4); }
  }
  // lane studs on the lane lines (flat, under any hitbox)
  for (const lx of [-1.3, 1.3]) for (let z = -1.5; z > -TILE; z -= 3.125) m.gbox(NB.cyan, lx, 0.012, z, 0.12, 0.01, 0.12);
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

/* ---------- floating star platforms (parked blocks) and relic barges (oncoming movers): near face z = 0 → z = −L, top BLOCK_H ---------- */
// ASSET_SLOT: neb_platform · neb_barge (blocks and movers of world 4, walkable top 3.3 m, half-width 1.18)
function buildNebBlock(mover, L) {
  const m = new MB();
  if (!mover) {
    // a monolith of relic stone (solid to the ground, so it never reads as something to run under) carrying a floating star slab
    segs(L - 0.1, 2.6, (zc, l, i) => {
      const z = zc - 0.05;
      m.box(i & 1 ? NB.stone2 : 0x4e4a80, 0, 1.25, z, 2.1, 2.5, l - 0.04, 0, 0, 0, 0.05);
      for (const s of [-1, 1]) { m.box(NB.stone, s * 1.06, 1.25, z, 0.04, 2.3, l - 0.3); m.gbox(i & 1 ? NB.cyan : NB.violet, s * 1.085, 1.4, z, 0.02, 0.06, l * 0.6); m.glow(G.ring, NB.cyan, s * 1.09, 0.85, z, 0.18, 0.18, 0.18, 0, PI / 2, 0); }
    });
    segs(L, 3.0, (zc, l) => { m.box(0x6e6aa2, 0, 3.0, zc, 2.36, 0.6, l + 0.01, 0, 0, 0, 0.06); m.box(0x8a86bc, 0, 3.27, zc, 2.3, 0.06, l - 0.08); });
    for (let z = -0.5; z > -L + 0.3; z -= 0.75) for (const s of [-1, 1]) { if (hash(z * 13 + s | 0) < 0.4) m.sph(hash(z * 7 | 0) > 0.5 ? NB.moss : NB.moss2, s * 1.1, 3.32, z, 0.18, 0.07, 0.3); }
    for (let z = -1.2; z > -L + 1; z -= 2.8) for (const s of [-1, 1]) crystal(m, s * 1.05, 3.3, z + s * 0.4, 0.5, 0.1, s > 0 ? NB.cyan : NB.violet, s * 0.5, true);
    m.gbox(NB.cyan, 0, 3.0, 0.005, 2.0, 0.08, 0.02).box(0x3a3668, 0, 1.4, 0.01, 1.4, 1.6, 0.04).glow(G.ring, NB.magenta, 0, 1.45, 0.04, 0.45, 0.45, 0.45, 0, 0, 0).gsph(NB.magenta, 0, 1.45, 0.05, 0.12);
    for (let z = -2; z > -L + 1; z -= 4) m.rock(Math.round(-z * 10), NB.stone3, (hash(z | 0) - 0.5) * 1.2, 3.6, z, 0.18, 0.12, 0.16);
  } else {
    // relic barge: a hovering stone hull with a carved prow, crystal cargo and cyan thrusters
    segs(L - 0.6, 3.0, (zc, l, i) => {
      const z = zc - 0.6;
      m.box(i & 1 ? NB.stone2 : 0x4e4a80, 0, 1.55, z, 2.2, 2.3, l - 0.06, 0, 0, 0, 0.05).box(0x6e6aa2, 0, 2.9, z, 2.3, 0.4, l).box(NB.dark, 0, 0.5, z, 1.9, 0.3, l - 0.2);
      for (const s of [-1, 1]) { m.gbox(NB.cyan, s * 1.105, 1.0, z, 0.02, 0.08, l * 0.8); m.box(NB.stone3, s * 1.12, 2.3, z, 0.06, 0.3, l - 0.2); }
      m.glow(G.box, NB.cyan, 0, 0.32, z, 1.6, 0.04, l * 0.8);
      crystal(m, 0.45, 3.1, z + 0.2, 0.5, 0.12, NB.cyan, 0.3, true); crystal(m, -0.4, 3.1, z - 0.3, 0.4, 0.1, NB.magenta, -0.3, true);
    });
    m.box(0x6e6aa2, 0, 1.6, -0.3, 2.2, 2.4, 0.6, 0, 0, 0, 0.05).box(NB.stone3, 0, 2.95, -0.3, 2.3, 0.5, 0.7);
    m.box(NB.dark, 0, 1.7, 0.01, 1.5, 1.2, 0.04).gsph(0xfff1a8, -0.45, 1.85, 0.05, 0.16).gsph(0xfff1a8, 0.45, 1.85, 0.05, 0.16).gbox(NB.cyan, 0, 1.35, 0.03, 0.9, 0.06, 0.02);
    for (const s of [-1, 1]) m.cone(6, NB.stone3, s * 0.85, 3.35, -0.3, 0.12, 0.5);
  }
  return m.done();
}
// ASSET_SLOT: gravramp (42, ramp form) · the walk-up ramp onto the floating platforms: a stone wedge with cyan chevrons
function buildNebRamp() {
  const m = new MB(), w = 2.2, h = BLOCK_H, len = RAMP_LEN, ang = Math.atan2(h, len);
  const g = G.box.toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i), z = (p.getZ(i) - 0.5) * len; p.setXYZ(i, x, y > 0 ? Math.max(0.05, h * (-z) / len) : 0, z); }
  g.deleteAttribute('uv'); g.computeVertexNormals(); setColors(g, NB.stone2, 0);
  m.raw(g);
  const along = (s, y0) => [-len * s, h * s + (y0 || 0)];
  for (let i = 0; i < 9; i++) { const s = (i + 0.5) / 9, [z, y] = along(s, 0.03); for (const sx of [-1, 1]) m.gbox(i & 1 ? NB.cyan : 0x9ff6ff, sx * 0.32, y, z, 0.62, 0.02, 0.1, ang, -sx * 0.6, 0); }
  for (const s of [-1, 1]) {
    m.beam(NB.stone3, [s * (w / 2 + 0.04), 0.05, 0], [s * (w / 2 + 0.04), h + 0.05, -len], 0.14);
    for (let k = 1; k < 4; k++) m.box(NB.stone, s * (w / 2 - 0.15), (h * k) / 8, -len * (k / 4), 0.14, (h * k) / 4, 0.14);
    crystal(m, s * (w / 2 + 0.05), 0.1, -0.4, 0.5, 0.1, NB.cyan, s * 0.4, true);
  }
  return m.done();
}
// ASSET_SLOT: neb_warp_base (22) + warp gate frame · every 500 m in world 4; same clearances as the world gate (ring top tucked under the beam)
function buildWarpGate() {
  const m = new MB();
  for (const s of [-1, 1]) {
    const cx = 6.4 * s;
    m.cyl(16, NB.stone2, cx, 0.3, 0, 1.3, 0.6).cyl(16, NB.stone, cx, 0.68, 0, 1.05, 0.16).glow(G.ring, NB.cyan, cx, 0.62, 0, 1.18, 1.18, 1.18, PI / 2, 0, 0);
    for (let i = 0; i < 7; i++) m.box(i & 1 ? NB.stone : NB.stone3, cx, 1.45 + i * 1.4, 0, 0.95, 1.36, 0.95, 0, i * 0.15, 0, 0.05);
    for (let y = 1.8; y < 10.5; y += 1.4) m.gbox(NB.magenta, cx - 0.49 * s, y, 0, 0.03, 0.4, 0.4);
    m.oct(0x9ff6ff, cx, 11.0, 0, 0.3, 0.7, 0.3, 0, 0, 0, true);
  }
  m.box(NB.stone, 0, 11.4, 0, 13.8, 1.2, 0.8, 0, 0, 0, 0.05).box(NB.stone3, 0, 12.1, 0, 14.2, 0.3, 1.0);
  m.box(C.ink, 0, 13.25, 0, 11.5, 2.4, 0.2).box(NB.cyan, 0, 12.07, 0.11, 11.5, 0.06, 0.02);
  for (let x = -6; x <= 6; x += 1.2) m.gbox(NB.gold, x, 11.4, 0.42, 0.3, 0.3, 0.03);
  m.glow(G.ring, NB.magenta, 0, 5.95, 0, 5.4, 5.4, 1, 0, 0, 0).glow(G.ring, NB.cyan, 0, 5.95, 0, 5.1, 5.1, 1, 0, 0, 0);
  return m.done();
}
