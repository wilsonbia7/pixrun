/* ===== v0.12 · NEBULA DÜNYASI · interactives (41–50), hazards and world logic
   World 4 of the 8 km rotation. What is new here and how it plays:
   - Energy Core Crate (41, 'K'): breaks like the forest crate (slide, fast-fall or dash into it) and also drops a STAR SHARD,
     the rare currency kept in the save (shop / revive come later). Warp gates give one shard too.
   - Gravity Push Ramp (42) and Floor Vent (39): helpers after a pattern. The ramp throws you high (a warp ring waits at the
     apex), the vent lifts you and you glide down slowly (arms out); the stretch after either is kept clear for the landing.
     Swipe down cancels the glide. Magnetic Pad (46): a short turbo and a 5 s magnet.
   - Spring Pad (47, 'P'): the bounce chain of this world, hop to hop along the coin line.
   - Spiked Void Pit (43): jump it. Laser Barrier (44): slide under it or change lane. Rolling Log (45): rolls toward you,
     jump it. Crystal Spike Trap (48): the spikes rise and sink on a timer, orange warning light before they rise.
   - Falling meteors: a pulsing orange ring marks the impact spot from far away, the rock lands well before you reach it and
     stays as a low obstacle in its crater.
   - Star-Beacon pylons (34) beside the road flash orange when a hazard stands in their side lane right after them.
   - Warp gates every 500 m (not on world borders): fly through for score, a shard and dash charge.
   - Warp rings (50) float on the high arcs: score and dash charge, chains of rings count up.
   - Shield Cube (49): the shield power-up cube, more frequent here.
   Colour language: hazards orange-red, rewards gold, helpers cyan. */
const NTH = 4;
THEME_NAME.push('NEBULA DÜNYASI');
THEMES.push({ sky: [[0x4a3aa8, 0xffa8e0], [0x3a2080, 0xff7aa0], [0x0a0828, 0x3a2470]], glow: 0xff7ad8, hemi: [[0xe8e0ff, 0x4a3a7a], [0x6a5ac8, 0x1a1238]], sun: [0xfff0ff, 0xffa0d0, 0xb0a8ff], far: [[0x6a4ac0, 0x9a7ae8], [0x2a1e60, 0x221a50]], neb: [0.55, 1.0], clouds: [0xffd6f2, 0x5a4a9a] });
SIGN_TXT.push(['DİKKAT: METEOR', 'YER ÇEKİMİ: AZ', 'WARP 500 M', 'KRİSTALE DOKUNMA', 'KALINTI BÖLGESİ', 'SİNYAL: NEBULA']);
{ const s = { bpm: 118, style: 'nebula',   // F lydian, a floating arpeggio over a syncopated bass
  lead: ['F5 . A5 . C6 . A5 . E6 - - . C6 . A5 .', 'G5 . B5 . D6 . B5 . G5 - - . D5 . G5 .', 'A5 . C6 . E6 . C6 . B5 . A5 . G5 . E5 .', 'F5 - - . E5 . D5 . C5 - - . D5 . E5 .',
    'F5 . G5 . A5 . B5 . C6 - - . B5 . A5 .', 'D6 - - . C6 . B5 . G5 - - . A5 . B5 .', 'C6 . A5 . F5 . A5 . E6 - - . D6 . C6 .', 'B5 - - . G5 . E5 . F5 - - - - - - .'],
  bass: ['F2', 'G2', 'A2', 'D2', 'F2', 'G2', 'C2', 'E2'], chords: ['F4 A4 C5', 'G4 B4 D5', 'A4 C5 E5', 'D4 F4 A4', 'F4 A4 E5', 'G4 B4 D5', 'C4 E4 G4', 'E4 G4 B4'] };
  s.leadP = s.lead.map(parseBar); s.bassN = s.bass.map(nn); s.chordN = s.chords.map(chord); SONGS.push(s); }
function nebStep(song, bar, s, t, sd) {
  const root = song.bassN[bar], ch = song.chordN[bar];
  if (s === 0 || s === 6 || s === 8 || s === 14) tone(mf(root + (s === 8 ? 12 : 0)), sd * (s === 0 || s === 8 ? 3.5 : 1.6), { type: 'triangle', vol: 0.2, dest: AU.music, when: t });
  tone(mf(ch[(s + (s >> 2)) % 3] + 12 + ((s >> 3) & 1) * 12), sd * 0.7, { wave: AU.p12, vol: 0.03, dest: AU.music, when: t });
  if (s === 0 || s === 8) kick(t);
  if (s === 4 || s === 12) snare(t);
  if (s & 1) hat(t, 0.022); else if (s === 10) hat(t, 0.05);
}
Object.assign(SFX, {
  warp() { const t = AU.ac.currentTime; tone(180, 0.5, { type: 'sine', vol: 0.18, slide: 1400 }); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.1, { wave: AU.p25, vol: 0.08, when: t + 0.12 + i * 0.05 })); noise(0.4, { type: 'bandpass', freq: 2400, vol: 0.12 }); },
  meteor() { noise(0.5, { type: 'lowpass', freq: 1800, freq2: 120, vol: 0.4 }); tone(70, 0.45, { type: 'triangle', vol: 0.22, slide: 30 }); },
  ring() { const t = AU.ac.currentTime; tone(1046, 0.07, { wave: AU.p25, vol: 0.09 }); tone(1568, 0.12, { wave: AU.p25, vol: 0.08, when: t + 0.06 }); },
  shard() { const t = AU.ac.currentTime; [1318, 1760, 2093, 2637].forEach((f, i) => tone(f, 0.12, { type: 'sine', vol: 0.1, when: t + i * 0.06 })); },
  vent() { tone(160, 0.5, { type: 'sine', vol: 0.16, slide: 620 }); noise(0.5, { type: 'bandpass', freq: 900, vol: 0.12 }); }
});

/* ---------- hitboxes: only interactives and obstacles stand on a lane centre (decor never does) ---------- */
Object.assign(OBK, {
  biocrystal: { t: 'low', h1: 1.05, d: 1.0, hw: 1.0 }, relicrubble: { t: 'low', h1: 1.0, d: 1.1, hw: 1.15 }, meteor: { t: 'low', h1: 0.95, d: 1.3, hw: 1.05 },
  spiketrap: { t: 'low', h1: 0.85, d: 1.2, hw: 1.05 }, rollog: { t: 'low', h1: 1.2, d: 1.0, hw: 1.15 }, voidpit: { t: 'pit', h1: 0.05, d: 2.9, hw: 1.0 },
  laserbar: { t: 'high', h0: 1.1, h1: 2.0, d: 0.6, hw: 1.15 }, relicarch: { t: 'high', h0: 1.1, h1: 2.1, d: 0.9, hw: 1.15 },
  sporepod: { t: 'small', h1: 0.55, d: 0.6, hw: 0.5 }, shardlet: { t: 'small', h1: 0.55, d: 0.5, hw: 0.45 }, corecrate: { t: 'small', h1: 0.85, d: 0.9, hw: 0.55 },
  gravramp: { t: 'pad', h1: 0, d: 1.6, hw: 1.0 }, magpad: { t: 'pad', h1: 0, d: 1.7, hw: 1.0 }, springpad: { t: 'pad', h1: 0, d: 1.5, hw: 1.0 }, gravvent: { t: 'pad', h1: 0, d: 1.6, hw: 1.0 }
});
for (const k of ['biocrystal', 'relicrubble', 'meteor', 'spiketrap', 'rollog', 'laserbar', 'relicarch', 'sporepod', 'shardlet', 'corecrate', 'gravramp', 'magpad', 'springpad', 'gravvent']) OB_GEO_S[k] = [1, 1, 1];
OB_KINDS.low.push(['biocrystal', 'relicrubble', 'meteor', 'spiketrap', 'rollog', 'voidpit', 'biocrystal', 'meteor']);
OB_KINDS.high.push(['laserbar', 'relicarch', 'lasergate', 'laserbar']);
OB_KINDS.small.push(['sporepod', 'shardlet', 'corecrate', 'corecrate']);
const GLIDE_K = 0.3, METEOR_T = 0.85, NEB_CRATE_C = [0x6e6aa2, 0x3ff0ff, 0xffcf3a, 0x8a86bc];
function spikesOn(o) { return ((time + o.z1 * 0.173) % 1.7) < 0.95; }

/* ---------- obstacle and interactive models (origin on the ground at the lane centre, front +Z) ---------- */
Object.assign(NEW_OB, {
  biocrystal() {   // ASSET_SLOT: biocrystal (crystal hazard, low)
    const m = new MB(); m.rock(5101, NB.obsid, 0, -0.12, 0, 1.0, 0.32, 0.55, true, 0.4);
    crystal(m, 0, 0, 0, 1.05, 0.22, NB.hot, 0.05, true); crystal(m, -0.55, 0, 0.1, 0.85, 0.18, NB.hot2, 0.35, true); crystal(m, 0.6, 0, -0.05, 0.9, 0.2, 0xff5a3a, -0.3, true);
    crystal(m, -0.2, 0, 0.3, 0.55, 0.12, NB.magenta, 0.5, true); crystal(m, 0.3, 0, 0.32, 0.5, 0.12, 0xffd27a, -0.4, true); crystal(m, 0.95, 0, 0.1, 0.5, 0.12, NB.hot, -0.6, true); crystal(m, -0.95, 0, 0, 0.55, 0.12, NB.hot2, 0.6, true);
    return m.done();
  },
  relicrubble() {   // ASSET_SLOT: relicrubble (fallen relic blocks, low)
    const m = new MB();
    m.box(NB.stone2, -0.55, 0.32, 0, 1.0, 0.64, 0.9, 0, 0.2, 0, 0.06).box(NB.stone, 0.55, 0.3, 0.05, 0.95, 0.6, 0.85, 0, -0.25, 0.05, 0.06).box(NB.stone3, 0, 0.82, -0.05, 1.3, 0.34, 0.7, 0, 0.1, 0.1, 0.06);
    m.glow(G.ring, NB.hot2, -0.5, 0.35, 0.46, 0.18, 0.18, 0.18, 0, 0.2, 0).gbox(NB.hot, 0.5, 0.3, 0.47, 0.5, 0.05, 0.02, 0, -0.25, 0).gbox(NB.hot2, 0, 0.82, 0.31, 0.8, 0.05, 0.02, 0, 0.1, 0.1);
    m.sph(NB.moss, 0.3, 0.99, -0.05, 0.35, 0.05, 0.25).rock(5111, NB.stone3, 1.0, 0, 0.3, 0.25, 0.18, 0.22).rock(5112, NB.stone2, -1.05, 0, 0.25, 0.22, 0.15, 0.2);
    return m.done();
  },
  rollog() {   // ASSET_SLOT: rollog (45, rolling petrified relic log with crystal studs)
    const m = new MB(); m.cylX(16, 0x5a4a6a, 0, 0, 0, 0.42, 2.0);
    for (const s of [-1, 1]) m.cylX(16, NB.stone3, s * 1.0, 0, 0, 0.38, 0.03).glow(G.ring, NB.cyan, s * 1.02, 0, 0, 0.24, 0.24, 0.24, 0, PI / 2, 0);
    for (let k = 0; k < 14; k++) { const a = k * 2.4, x = -0.8 + (k % 7) * 0.27; m.oct(k % 3 ? NB.hot : NB.hot2, x, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.07, 0.17, 0.07, a, 0, 0, true); }
    for (let k = 0; k < 3; k++) m.gbox(NB.cyan, -0.5 + k * 0.5, 0, 0.425, 0.04, 0.5, 0.01);
    return m.done();
  },
  laserbar() {   // ASSET_SLOT: laserbar (44, static laser beams from 1.3 m up: slide under or change lane)
    const m = new MB();
    for (const s of [-1, 1]) {
      m.box(NB.stone2, s * 1.25, 0.15, 0, 0.5, 0.3, 0.5, 0, 0, 0, 0.05).box(NB.stone, s * 1.25, 1.2, 0, 0.3, 2.1, 0.3, 0, 0, 0, 0.05).box(NB.stone3, s * 1.25, 2.35, 0, 0.42, 0.2, 0.42).gsph(NB.hot, s * 1.25, 2.55, 0, 0.09);
      for (const y of [1.3, 1.6, 1.9]) m.box(NB.dark, s * 1.1, y, 0, 0.12, 0.16, 0.16);
    }
    for (const y of [1.3, 1.6, 1.9]) m.gbox(NB.hot, 0, y, 0, 2.2, 0.07, 0.07).gbox(0xffd0a0, 0, y, 0, 2.2, 0.025, 0.025);
    return m.done();
  },
  relicarch() {   // ASSET_SLOT: relicarch (carved arch with a low lintel: slide under)
    const m = new MB();
    for (const s of [-1, 1]) m.box(NB.stone2, s * 1.22, 0.95, 0, 0.42, 1.9, 0.8, 0, 0, 0, 0.06).box(NB.stone, s * 1.22, 0.1, 0, 0.62, 0.2, 0.95);
    m.box(NB.stone, 0, 1.62, 0, 2.86, 0.92, 0.8, 0, 0, 0, 0.06).box(NB.stone3, 0, 2.17, 0, 3.0, 0.2, 0.9);
    m.gbox(NB.hot2, 0, 1.3, 0.41, 2.2, 0.05, 0.02).glow(G.ring, NB.hot, 0, 1.68, 0.41, 0.22, 0.22, 0.22, 0, 0, 0).gsph(NB.hot, 0, 1.68, 0.42, 0.07);
    for (const s of [-1, 1]) m.gbox(NB.cyan, s * 0.75, 1.75, 0.41, 0.3, 0.04, 0.02);
    nebVines(m, 1.22, 0, 0.2, 1.8, 0.24, 5131);
    return m.done();
  },
  sporepod() {   // ASSET_SLOT: sporepod (small: stumble)
    const m = new MB(); m.cyl(6, 0x5a3a8a, 0, 0.08, 0, 0.08, 0.16);
    m.sph(0x7a3ab0, 0, 0.3, 0, 0.3, 0.26, 0.3).sph(0x9a4ad0, 0.22, 0.18, 0.1, 0.16, 0.14, 0.16).sph(0x6a2a9a, -0.2, 0.16, -0.05, 0.14, 0.12, 0.14);
    for (let k = 0; k < 7; k++) { const a = k * 0.9; m.gsph(k & 1 ? NB.hot2 : 0xffd27a, Math.cos(a) * 0.26, 0.32 + Math.sin(k) * 0.12, Math.sin(a) * 0.26, 0.035); }
    return m.done();
  },
  shardlet() {   // ASSET_SLOT: shardlet (small crystal shard: stumble)
    const m = new MB(); m.rock(5141, NB.obsid, 0, -0.05, 0, 0.32, 0.16, 0.28, false, 0.4);
    crystal(m, 0, 0, 0, 0.55, 0.13, NB.hot2, 0.15, true); crystal(m, 0.15, 0, 0.08, 0.3, 0.08, NB.hot, -0.5, true);
    return m.done();
  },
  corecrate() {   // ASSET_SLOT: corecrate (41, Energy Core Crate: relic case with a gold core)
    const m = new MB(); crate(m, 0, 0, 0.85, 0, 0x5a5688, 0x2a2448);
    m.glow(G.cyl12, NB.gold, 0, 0.43, 0.455, 0.2, 0.02, 0.2, PI / 2, 0, 0).glow(G.cyl12, 0xfff0a0, 0, 0.43, 0.468, 0.09, 0.01, 0.09, PI / 2, 0, 0);
    for (const s of [-1, 1]) m.glow(G.cyl12, NB.gold, s * 0.455, 0.43, 0, 0.14, 0.02, 0.14, 0, 0, PI / 2);
    m.gbox(NB.cyan, 0, 0.86, 0, 0.6, 0.02, 0.06).gbox(NB.cyan, 0, 0.86, 0, 0.06, 0.02, 0.6); crystal(m, 0, 0.86, 0, 0.32, 0.08, NB.gold, 0, true);
    return m.done();
  },
  gravramp() {   // ASSET_SLOT: gravramp (42, Gravity Push Ramp: launches upward instead of hurting)
    const m = new MB();
    m.box(NB.stone2, 0, 0.08, 0, 2.0, 0.16, 1.6, 0, 0, 0, 0.04).box(0x6e6aa2, 0, 0.2, 0, 1.9, 0.06, 1.45, 0.14, 0, 0);
    for (let i = 0; i < 3; i++) { const z = 0.45 - i * 0.45; for (const s of [-1, 1]) m.gbox(i === 1 ? 0x9ff6ff : NB.cyan, s * 0.22, 0.25 - z * 0.14, z, 0.42, 0.02, 0.09, 0.14, -s * 0.6, 0); }
    for (const s of [-1, 1]) { m.cyl(8, NB.stone3, s * 1.05, 0.3, -0.5, 0.1, 0.6).gsph(NB.cyan, s * 1.05, 0.66, -0.5, 0.1); m.glow(G.cone6, NB.cyan, s * 1.05, 0.95, -0.5, 0.08, 0.16, 0.08); }
    return m.done();
  },
  magpad() {   // ASSET_SLOT: magpad (46, Magnetic Pad: turbo + magnet)
    const m = new MB(); m.box(0x3a3f5a, 0, 0.04, 0, 2.0, 0.08, 1.7, 0, 0, 0, 0.03);
    for (const s of [-1, 1]) m.geo(G.torus, 0x7a86a8, s * 0.82, 0.1, 0, 0.3, 0.3, 0.3, PI / 2, 0, 0, 0, true).glow(G.ring, NB.cyan, s * 0.82, 0.16, 0, 0.2, 0.2, 0.2, PI / 2, 0, 0);
    for (let i = 0; i < 3; i++) { const z = 0.5 - i * 0.5; for (const s of [-1, 1]) m.gbox(NB.cyan, s * 0.2, 0.085, z, 0.38, 0.01, 0.09, 0, -s * 0.6, 0); }
    m.gbox(NB.gold, 0, 0.085, -0.75, 1.6, 0.01, 0.05);
    return m.done();
  },
  springpad() {   // ASSET_SLOT: springpad (47, spring launch pad of the bounce chains)
    const m = new MB(); m.cyl(16, NB.stone2, 0, 0.06, 0, 0.85, 0.12);
    for (let i = 0; i < 3; i++) m.geo(G.torus, 0xb8c0d8, 0, 0.17 + i * 0.09, 0, 0.42, 0.42, 0.25, PI / 2, 0, 0, 0, true);
    m.cyl(16, 0x6e6aa2, 0, 0.44, 0, 0.7, 0.08).glow(G.ring, NB.cyan, 0, 0.49, 0, 0.6, 0.6, 0.6, PI / 2, 0, 0).glow(G.ring, NB.gold, 0, 0.5, 0, 0.32, 0.32, 0.32, PI / 2, 0, 0).gsph(0xfff0a0, 0, 0.52, 0, 0.08);
    return m.done();
  },
  gravvent() {   // ASSET_SLOT: gravvent (39, floor vent: lift + glide)
    const m = new MB(); m.box(0x3a3f5a, 0, 0.05, 0, 2.1, 0.1, 1.6, 0, 0, 0, 0.03); m.glow(G.box, 0x7ff6ff, 0, 0.03, 0, 1.8, 0.02, 1.3);
    for (let i = 0; i < 7; i++) m.box(0x6a7090, 0, 0.1, -0.6 + i * 0.2, 1.8, 0.04, 0.06);
    for (const s of [-1, 1]) { m.box(NB.stone3, s * 1.0, 0.09, 0, 0.12, 0.18, 1.6); m.glow(G.cone6, NB.cyan, s * 0.55, 0.42, 0, 0.12, 0.22, 0.12).glow(G.cone6, 0x9ff6ff, s * 0.55, 0.72, 0, 0.08, 0.16, 0.08); }
    return m.done();
  }
});
// meteor: rock + crater + impact marker, animated by nebMeteor
function makeMeteor() {
  const g = new THREE.Group(), u = g.userData;
  u.rock = makeModel(cached('ob:meteorRock', () => { const m = new MB(); m.rock(5121, 0x2e2238, 0, 0, 0, 0.62, 0.52, 0.6, true, 0.5); for (let k = 0; k < 8; k++) { const a = k * 0.8; m.gbox(k & 1 ? NB.hot : NB.hot2, Math.cos(a) * 0.5, Math.sin(k * 1.3) * 0.3, Math.sin(a) * 0.48, 0.05, 0.36, 0.05, k * 0.7, -a, 0.5); } m.gsph(0xffd27a, 0, 0.1, 0.48, 0.09); return m.done(); }), true, MAT.vcOb);
  u.crater = makeModel(cached('ob:meteorCrater', () => { const m = new MB(); m.cyl(16, 0x1a1428, 0, 0.012, 0, 1.0, 0.02); m.glow(G.ring, NB.hot2, 0, 0.03, 0, 0.62, 0.62, 0.62, PI / 2, 0, 0); for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; m.rock(5122 + i, i & 1 ? 0x3a2e4a : 0x4a3a5a, Math.cos(a) * 1.0, -0.04, Math.sin(a) * 0.9, 0.24, 0.14 + hash(i) * 0.08, 0.22, false, 0.45); } return m.done(); }), false);
  u.mark = makeModel(cached('ob:meteorMark', () => { const m = new MB(); m.glow(G.ring, NB.hot, 0, 0.04, 0, 1.0, 1.0, 1.0, PI / 2, 0, 0).glow(G.ring, NB.hot2, 0, 0.04, 0, 0.55, 0.55, 0.55, PI / 2, 0, 0).gbox(NB.hot, 0, 0.04, 0, 0.6, 0.01, 0.06).gbox(NB.hot, 0, 0.04, 0, 0.06, 0.01, 0.6); return m.done(); }), false);
  g.add(u.rock, u.crater, u.mark);
  return g;
}
// spike trap: plate + spikes that rise and sink (nebSpikes), orange warning light
function makeSpikeTrap() {
  const g = makeModel(cached('ob:spikePlate', () => { const m = new MB(); m.box(NB.stone2, 0, 0.06, 0, 2.2, 0.12, 1.3, 0, 0, 0, 0.04); for (let i = 0; i < 10; i++) m.cyl(6, NB.dark, -0.8 + (i % 5) * 0.4, 0.12, -0.3 + Math.floor(i / 5) * 0.6, 0.09, 0.01); for (const s of [-1, 1]) m.box(NB.stone3, s * 1.12, 0.1, 0, 0.12, 0.2, 1.3); return m.done(); }), true, MAT.vcOb);
  const u = g.userData;
  u.spikes = makeModel(cached('ob:spikes', () => { const m = new MB(); for (let i = 0; i < 10; i++) { const x = -0.8 + (i % 5) * 0.4, z = -0.3 + Math.floor(i / 5) * 0.6; m.oct(i & 1 ? NB.hot : 0xff6a3a, x, 0.45, z, 0.09, 0.42, 0.09, 0, i, 0, true); m.cyl(6, 0x4a3a5a, x, 0.06, z, 0.07, 0.12); } return m.done(); }), true, MAT.vcOb);
  u.warn = makeModel(cached('ob:spikeWarn', () => { const m = new MB(); for (const s of [-1, 1]) m.gbox(NB.hot2, s * 1.12, 0.21, 0, 0.06, 0.02, 1.1); m.gbox(NB.hot2, 0, 0.125, 0.62, 2.0, 0.02, 0.04); return m.done(); }), false);
  g.add(u.spikes, u.warn);
  return g;
}
function nebObsObj(kind) {
  if (kind === 'meteor') return poolGet('ob:meteor', makeMeteor);
  if (kind === 'spiketrap') return poolGet('ob:spiketrap', makeSpikeTrap);
  return null;
}
// ASSET_SLOT: voidpit (43, Spiked Void Pit: star-stone walls, crystal spikes far below, a spiked near rim)
function buildVoidPit() {
  const w = 2.2, len = 2.5, dep = 2.6, t = 0.12, inn = new MB();
  inn.box(0x3a3466, 0, -dep / 2, -len / 2 - t / 2, w + 2 * t, dep, t, 0, 0, 0, 0.1);
  for (const s of [-1, 1]) inn.box(0x2e2a58, (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, len, 0, 0, 0, 0.1);
  inn.box(0x24204a, 0, -dep / 2, len / 2 + t / 2, w + 2 * t, dep, t);
  inn.box(0x120e26, 0, -dep - t / 2, 0, w, t, len);
  inn.glow(G.box, NB.violet, 0, -dep + 0.05, 0, w * 0.9, 0.02, len * 0.9);
  for (let i = 0; i < 10; i++) inn.oct(i & 1 ? NB.hot : NB.hot2, -0.85 + (i % 5) * 0.42, -dep + 0.38, -0.7 + Math.floor(i / 5) * 1.3, 0.1, 0.38, 0.1, 0, i, 0, true);
  for (let i = 1; i < 4; i++) inn.gbox(NB.cyan, 0, -i * 0.6, -len / 2 + 0.02, w * 0.9, 0.03, 0.02);
  const rim = new MB();
  for (const s of [-1, 1]) {
    rim.box(NB.stone, 0, 0.03, s * (len / 2 + 0.12), w + 0.5, 0.08, 0.24, 0, 0, 0, 0.03).box(NB.stone2, s * (w / 2 + 0.12), 0.03, 0, 0.24, 0.08, len + 0.5, 0, 0, 0, 0.03);
    for (let x = -0.8; x <= 0.81; x += 0.4) rim.gbox(NB.hot2, x, 0.08, s * (len / 2 + 0.12), 0.18, 0.02, 0.08);
  }
  for (let k = 0; k < 9; k++) rim.oct(k & 1 ? NB.hot : 0xff6a3a, -1.0 + k * 0.25, 0.14, len / 2 + 0.14, 0.04, 0.11, 0.04, 0, k, 0, true);
  const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}

/* ---------- run state ---------- */
const NEB = { shardsRun: 0, rings: [], ringChain: 0, ringT: 0 };
function nebReset() { NEB.shardsRun = 0; NEB.ringChain = 0; NEB.ringT = 0; PL.glideT = 0; PL.glideK = 0; }
function nebResetSpawner() { for (const r of NEB.rings) poolPut(r.obj); NEB.rings.length = 0; SP.minNext = 0; NEB.archZ = -1e9; }
function addShards(n, x, y, wz) {
  NEB.shardsRun += n; sfx('shard'); buzz([15, 25, 15]);
  sparks(x, y, wz, 18, [NB.magenta, NB.cyan, 0xffffff, NB.violet], 4.5, 0.6, 0.1, 2.5);
  floatText('+' + n + ' YILDIZ PARÇASI', W / 2, H * 0.33, 1.15, 1.1);
}
function coreShards(o, x, wz) { addShards(Math.random() < 0.25 ? 2 : 1, x, 0.8, wz); floatText('ÇEKİRDEK!', W / 2, H * 0.4, 1.1, 0.8); }

/* ---------- warp rings (50): collectibles on the high arcs ---------- */
function makeRing() {
  return makeModel(cached('nebring', () => { const m = new MB(); m.glow(G.ring, NB.gold, 0, 0, 0, 0.85, 0.85, 0.85, 0, 0, 0).glow(G.ring, NB.cyan, 0, 0, 0, 0.68, 0.68, 0.4, 0, 0, 0); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; m.gsph(0xfff0a0, Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0, 0.08); } return m.done(); }), false);
}
function addRing(lane, z, y) {
  for (const r of NEB.rings) if (!r.taken && r.lane === lane && Math.abs(r.z - z) < 3) return;
  const obj = poolGet('nebring', makeRing); obj.position.set(laneX(lane), y, zOf(z));
  NEB.rings.push({ lane, z, y, taken: false, obj });
}
function takeRing(r) {
  r.taken = true; r.obj.visible = false;
  NEB.ringChain = NEB.ringT > 0 ? NEB.ringChain + 1 : 1; NEB.ringT = 2.2;
  score += 40 * NEB.ringChain * mult(); dashCoin(); dashCoin(); sfx('ring');
  const x = laneX(r.lane); for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; addPart(x + Math.cos(a) * 0.85, r.y + Math.sin(a) * 0.85, r.z, Math.cos(a) * 3, Math.sin(a) * 3, rnd(-1, 1), 0.45, i & 1 ? NB.gold : NB.cyan, 0.09, 0, true); }
  floatText(NEB.ringChain > 1 ? 'HALKA x' + NEB.ringChain : 'HALKA!', W / 2, H * 0.36, 1 + Math.min(0.5, NEB.ringChain * 0.08), 0.8);
}

/* ---------- warp gates every 500 m ---------- */
function makeWarpGate() {
  const grp = makeModel(cached('warpgate', buildWarpGate));
  if (!GATE_MATS.w) GATE_MATS.w = curveMat(new THREE.MeshBasicMaterial({ map: tex(gateCanvas('WARP KAPISI')) }), { GLOW_A: '0.5' });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(10.92, 2.1), GATE_MATS.w); sign.position.set(0, 13.25, 0.11); grp.add(sign);
  const ring = makeModel(cached('warpspin', () => { const m = new MB(); for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.gbox(k & 1 ? NB.cyan : NB.magenta, Math.cos(a) * 4.7, Math.sin(a) * 4.7, 0, 0.7, 0.16, 0.08, 0, 0, a + PI / 2); } return m.done(); }), false);
  ring.position.set(0, 5.95, 0); grp.add(ring); grp.userData.ring = ring;
  return grp;
}
// the next warp gate this pattern would run into (0 if none): 500 m marks of world 4, never on a world border
function nebWarpAt(z0, len) {
  const wz = Math.ceil((z0 + 1) / 500) * 500;
  return themeAt(wz) === 3 && wz % WORLD_LEN !== 0 && z0 + len > wz - 14 ? wz : 0;
}
function placeWarp(wz) {
  if (SP.gates.has(wz)) return;
  SP.gates.add(wz);
  GATES.push({ z: wz, warp: true, obj: poolGet('warpgate', makeWarpGate) });
  for (const s of [-1, 1]) addProp({ n: 'neb_resonator', x: s * (ROAD_HALF + 1.7), ry: 0 }, wz - 12, s);
  for (let i = 0; i < 5; i++) addRing(0, wz + 4 + i * 3.5, 0.95);
}
function warpPass(g) {
  score += 250 * mult(); for (let i = 0; i < 6; i++) dashCoin();
  addShards(1, PL.x, PL.y + 1, dist + 1.5);
  sfx('warp'); buzz([20, 40, 20]); camKick = Math.max(camKick, 0.7); worldFx = Math.max(worldFx, 0.22);
  for (let i = 0; i < 44; i++) { const a = (i / 44) * PI * 2; addPart(PL.x + Math.cos(a) * 2.6, PL.y + 1 + Math.sin(a) * 2.6, dist + 2, Math.cos(a) * 2, Math.sin(a) * 2, rnd(4, 9), rnd(0.4, 0.7), i & 1 ? NB.magenta : NB.cyan, rnd(0.08, 0.14), 0, true); }
  floatText('WARP KAPISI +250', W / 2, H * 0.3, 1.3, 1.1);
}

/* ---------- helpers after a pattern: ramp / vent / magnetic pad ---------- */
function nebAfterPattern(gz) {
  if (Math.random() > 0.3) return;
  const z = gz + 6.5, lanes = [-1, 0, 1].filter((l) => laneFree(l, z) && laneFree(l, z + 3));
  if (!lanes.length) return;
  const r = Math.random(), kind = r < 0.36 ? 'gravramp' : r < 0.72 ? 'gravvent' : 'magpad', lane = pick(lanes);
  addObs(kind, lane, z, 3);
  // keep the landing stretch clear (the flight is on rails: springAir skips collisions until you touch down)
  if (kind !== 'magpad') SP.minNext = Math.max(SP.minNext || 0, z + speedFor(z) * 1.6 * 1.1 + 6);
  const s = lane < 0 ? -1 : lane > 0 ? 1 : (Math.random() < 0.5 ? -1 : 1);
  addProp({ n: 'neb_resonator', x: s * (ROAD_HALF + 1.6), ry: 0 }, z, s);
}
function nebPad(o) {
  const x = laneX(o.lane);
  if (o.kind === 'magpad') {
    BOOST.t = 1.8; ACTIVE.magnet = Math.max(ACTIVE.magnet || 0, 5);
    sparks(x, 0.3, dist + 1, 20, [NB.cyan, 0x9ff6ff, NB.gold, 0xffffff], 5, 0.5, 0.09, 2); floatText('MANYETİK TURBO!', W / 2, H * 0.36, 1.3, 0.9); sfx('power');
    return true;
  }
  if (o.kind === 'gravramp') {
    PL.vy = 17.5; PL.air = true; PL.roll = 0; PL.springAir = true; PL.hopTz = null; startFlip(); PL.stretch = 1.4; camKick = 1;
    sparks(x, 0.4, dist + 0.5, 22, [NB.cyan, 0x9ff6ff, 0xffffff], 5.5, 0.6, 0.09, 3); sfx('jump'); addShake(3);
    const v = Math.max(14, speed) * dashMul();
    for (let i = 1; i <= 9; i++) { const tt = i * 0.13, y = 0.9 + 17.5 * tt - 14 * tt * tt; if (y > 0.8 && Math.abs(tt - 0.625) > 0.1) addCoin(o.lane, dist + v * tt + 1.5, y); }
    addRing(o.lane, dist + v * 0.625 + 1.5, 6.3);
    return true;
  }
  if (o.kind === 'gravvent') {
    PL.vy = 13; PL.air = true; PL.roll = 0; PL.springAir = true; PL.hopTz = null; PL.glideT = 2.0; PL.stretch = 1.2; camKick = Math.max(camKick, 0.6);
    for (let i = 0; i < 26; i++) addPart(x + rnd(-0.8, 0.8), 0.2, dist + rnd(-0.4, 0.8), rnd(-0.4, 0.4), rnd(5, 9), rnd(0, 2), rnd(0.4, 0.7), pick([0x9ff6ff, NB.cyan, 0xffffff]), rnd(0.06, 0.11), 0, true);
    sfx('vent'); floatText('SÜZÜL!', W / 2, H * 0.28, 1.2, 0.8);
    // coins trace the glide; a ring waits where the glide starts
    const v = Math.max(14, speed) * dashMul(); let y = 0, vy = 13, t = 0, g = 2.0, n = 0, ring = false;
    while (t < 2.4) { const dt = 1 / 60; vy -= GRAV * (g > 0 && vy < 0 ? GLIDE_K : 1) * dt; y += vy * dt; g -= dt; t += dt; if (y <= 0) break;
      if (!ring && vy < 0) { ring = true; addRing(o.lane, dist + v * t + 1.5, y + 0.85); }
      if (++n % 7 === 0 && y > 0.4) addCoin(o.lane, dist + v * t + 1.5, y + 0.85); }
    return true;
  }
  return false;
}

/* ---------- warning signs before hazard groups (38) ---------- */
function nebPatternSign(rows, z0, kL) {
  if (Math.random() > 0.3) return;
  let hz = false; for (const r of rows) if (/[LJHX]/.test(r)) { hz = true; break; }
  if (!hz) return;
  const s = Math.random() < 0.5 ? -1 : 1, i = kL === 'meteor' ? 0 : kL === 'relicrubble' ? 4 : kL === 'biocrystal' ? 3 : rndi(0, SIGN_TXT[3].length - 1);
  addProp({ n: 'sign:3:' + i, x: s * (ROAD_HALF + 1.8), ry: -s * 0.35 }, z0 - 5, s);
}

/* ---------- per-frame logic and sync ---------- */
function nebMeteor(o, dt) {
  const u = o.obj.userData, ahead = o.z1 - dist, zc = (o.z1 + o.z2) / 2;
  if (o.ft == null) { o.ft = -1; u.rock.visible = false; u.rock.scale.setScalar(1); u.crater.visible = false; u.mark.visible = true; o.side = Math.random() < 0.5 ? -1 : 1; }
  if (o.ft < 0) {
    u.mark.visible = ahead < 110; u.mark.scale.setScalar(0.8 + 0.2 * Math.sin(time * 14));
    if (ahead < 18) o.ft = METEOR_T - 1e-4;   // never lands late: forced down well before the runner gets there
    else if (ahead <= Math.max(30, speed * 2.2)) { o.ft = 0; sfx('whoosh'); }
  }
  if (o.ft >= 0 && o.ft < METEOR_T) {
    o.ft = Math.min(METEOR_T, o.ft + dt);
    const e = o.ft / METEOR_T, lx = o.side * 9 * (1 - e), ly = 0.42 + 34 * (1 - e * e), lz = -16 * (1 - e);
    u.rock.visible = true; u.rock.position.set(lx, ly, lz); u.rock.scale.setScalar(1 + 1.1 * (1 - e)); u.rock.rotation.x += dt * 6; u.rock.rotation.z += dt * 3;
    const wx = laneX(o.lane) + lx * o.obj.scale.x, wz = zc - lz;
    for (let i = 0; i < 5; i++) addPart(wx + rnd(-0.5, 0.5), ly + rnd(-0.3, 0.6), wz + rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(0, 1.2), rnd(-0.6, 0.6), rnd(0.35, 0.7), pick([NB.hot, NB.hot2, 0xffd27a, 0xffffff]), rnd(0.2, 0.4), 0, true);
    if (o.ft >= METEOR_T) {
      u.rock.position.set(0, 0.42, 0); u.rock.scale.setScalar(1); u.rock.rotation.set(0.3, 0, 0.2); u.crater.visible = true; u.mark.visible = false;
      const x = laneX(o.lane);
      for (let i = 0; i < 22; i++) { const a = rnd(0, PI * 2); addPart(x + Math.cos(a) * 0.5, 0.2, zc + Math.sin(a) * 0.5, Math.cos(a) * rnd(2, 6), rnd(3, 8), Math.sin(a) * rnd(2, 6), rnd(0.4, 0.8), pick([NB.hot, NB.hot2, 0x4a3a5a, 0x2e2238]), rnd(0.08, 0.18), -18, i & 1); }
      if (ahead < 80) { addShake(2.2); sfx('meteor'); }
    }
  }
}
function nebSpikes(o) {
  const u = o.obj.userData, ph = (time + o.z1 * 0.173) % 1.7;
  const k = ph < 0.1 ? ph / 0.1 : ph < 0.95 ? 1 : ph < 1.07 ? 1 - (ph - 0.95) / 0.12 : 0;
  u.spikes.position.y = -0.8 * (1 - k);
  u.warn.visible = ph < 0.95 || (ph > 1.38 && Math.sin(time * 40) > 0);
}
function nebUpdate(dt) {
  if (STATE !== 'run') return;
  if (NEB.ringT > 0) NEB.ringT -= dt;
  for (const o of OBS) {
    if (o.gone || !o.obj) continue;
    if (o.kind === 'meteor') nebMeteor(o, dt);
    else if (o.kind === 'spiketrap') nebSpikes(o);
    else if (o.kind === 'gravvent' && !o.used && o.z1 - dist < 60 && Math.random() < 0.6) addPart(laneX(o.lane) + rnd(-0.8, 0.8), 0.1, (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), 0, rnd(3, 6), 0, rnd(0.4, 0.8), pick([0x9ff6ff, NB.cyan, 0xffffff]), rnd(0.05, 0.09), 2, true);
  }
  for (const g of GATES) if (g.warp && !g.done && dist >= g.z) { g.done = true; warpPass(g); }
  if (!PL.dead) { const pyc = PL.y + 0.85; for (const r of NEB.rings) if (!r.taken && Math.abs(r.z - dist) < 0.9 && Math.abs(laneX(r.lane) - PL.x) < 1.0 && Math.abs(r.y - pyc) < 1.15) takeRing(r); }
  for (let i = NEB.rings.length - 1; i >= 0; i--) { const r = NEB.rings[i]; if (r.taken || r.z < dist - 6) { poolPut(r.obj); NEB.rings.splice(i, 1); } }
}
function nebSync() {
  for (const r of NEB.rings) { if (r.taken) continue; r.obj.position.set(laneX(r.lane), r.y + Math.sin(time * 3 + r.z) * 0.06, zOf(r.z)); r.obj.rotation.z = time * 1.5 + r.z; }
  for (const g of GATES) if (g.warp && g.obj.userData.ring) g.obj.userData.ring.rotation.z = time * 0.9;
}

/* ---------- roadside, mid and far props of world 4 (decor: always outside the lanes) ---------- */
const NEB_PROPS = ['neb_canopy1', 'neb_canopy2', 'neb_canopy3', 'neb_palm1', 'neb_palm2', 'neb_tendril', 'neb_berry', 'neb_puffball', 'neb_crystal_cyan', 'neb_crystal_amber', 'neb_geode', 'neb_float_ore', 'neb_resonator', 'neb_prism', 'neb_starstone', 'neb_core_crystal', 'neb_vein',
  'neb_column1', 'neb_column2', 'neb_totem', 'neb_float_relic', 'neb_arch', 'neb_pipe', 'neb_glyph', 'neb_font', 'neb_beacon', 'neb_dpost1', 'neb_dpost2', 'neb_dpost3', 'neb_dpost4', 'neb_lamp', 'neb_island', 'neb_ruins', 'neb_sentry', 'sign:3:0'];
function nebProp(s) {
  const r = Math.random(), H0 = ROAD_HALF, face = s > 0 ? -0.6 : 0.6;
  if (r < 0.2) return { n: 'neb_beacon', x: s * (H0 + 0.95), gap: rnd(7, 11) };
  if (r < 0.29) return { n: 'neb_lamp', x: s * 5.9, gap: rnd(9, 13), mir: s > 0 };
  if (r < 0.37) return { n: 'neb_palm' + rndi(1, 2), x: s * (H0 + rnd(3, 10)), gap: rnd(5, 10), ry: rnd(0, 6.28) };
  if (r < 0.43) return { n: 'neb_tendril', x: s * (H0 + rnd(1.6, 5)), gap: rnd(3, 6), ry: rnd(0, 6.28) };
  if (r < 0.48) return { n: 'neb_berry', x: s * (H0 + rnd(1.8, 6)), gap: rnd(3, 6), ry: rnd(0, 6.28) };
  if (r < 0.53) return { n: 'neb_puffball', x: s * (H0 + rnd(1.3, 2.4)), gap: rnd(4, 8) };
  if (r < 0.59) return { n: 'neb_crystal_cyan', x: s * (H0 + rnd(1.8, 7)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  if (r < 0.63) return { n: 'neb_crystal_amber', x: s * (H0 + rnd(1.8, 6)), gap: rnd(4, 8), ry: rnd(0, 6.28) };
  if (r < 0.66) return { n: 'neb_geode', x: s * (H0 + rnd(3, 8)), gap: rnd(8, 14), ry: face + rnd(-0.4, 0.4) };
  if (r < 0.7) return { n: 'neb_prism', x: s * (H0 + 2.2), gap: rnd(10, 14) };
  if (r < 0.73) return { n: 'neb_core_crystal', x: s * (H0 + rnd(3, 6)), gap: rnd(8, 14), ry: rnd(0, 6.28) };
  if (r < 0.76) return { n: 'neb_vein', x: s * (H0 + rnd(2.5, 7)), gap: rnd(6, 11), ry: rnd(0, 6.28) };
  if (r < 0.8) return { n: 'neb_column' + rndi(1, 2), x: s * (H0 + rnd(2.5, 7)), gap: rnd(7, 12), ry: rnd(0, 6.28) };
  if (r < 0.83) return { n: 'neb_totem', x: s * (H0 + rnd(3, 7)), gap: rnd(9, 15), ry: face };
  if (r < 0.86) return { n: 'neb_glyph', x: s * (H0 + rnd(2.4, 5)), gap: rnd(8, 13), ry: face * 1.6 };
  if (r < 0.89) return { n: 'neb_pipe', x: s * (H0 + rnd(2.6, 4)), gap: rnd(12, 18) };
  if (r < 0.91) return { n: 'neb_font', x: s * (H0 + rnd(4, 8)), gap: rnd(12, 20) };
  if (r < 0.95) return { n: 'neb_starstone', x: s * (H0 + rnd(1.6, 5)), gap: rnd(4, 8), ry: rnd(0, 6.28) };
  return { n: 'sign:3:' + rndi(0, SIGN_TXT[3].length - 1), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
// middle band: giant canopy mushrooms, drifting relics, ore and ruins; sentries hover above the roadside; now and then an arch spans the road
function nebBack(z, side) {
  const q = Math.random();
  if (side > 0 && q < 0.05 && z - (NEB.archZ || -1e9) > 160 && Math.abs(z - Math.round(z / 500) * 500) > 30) { NEB.archZ = z; addProp({ n: 'neb_arch', x: 0 }, z, 0); return rnd(10, 16); }
  if (q < 0.42) addProp({ n: 'neb_canopy' + rndi(1, 3), x: side * rnd(13, 22), ry: rnd(0, 6.28) }, z, side, rnd(1, 1.4));
  else if (q < 0.55) addProp({ n: 'neb_float_relic', x: side * rnd(14, 24), y: rnd(5, 9), ry: rnd(0, 6.28) }, z, side);
  else if (q < 0.68) addProp({ n: 'neb_float_ore', x: side * rnd(9, 16), y: rnd(3.5, 6), ry: rnd(0, 6.28) }, z, side);
  else if (q < 0.82) addProp({ n: 'neb_ruins', x: side * rnd(12, 18), ry: rnd(0, 6.28) }, z, side);
  else if (q < 0.9) addProp({ n: 'neb_sentry', x: side * rnd(6.5, 9), y: rnd(4.5, 6.5) }, z, side);
  return rnd(7, 13);
}
function nebFar(z, side) {
  if (Math.random() < 0.55) addProp({ n: 'neb_island', x: side * rnd(30, 60), y: rnd(10, 22), ry: rnd(0, 6.28) }, z, side, rnd(1.5, 2.8));
  else addProp({ n: 'neb_canopy' + rndi(1, 3), x: side * rnd(30, 55), ry: rnd(0, 6.28) }, z, side, rnd(2.4, 3.4));
  return rnd(20, 40);
}
// distance posts (35): one light per 100 m inside each 500 m warp stretch
function nebPosts(lim) {
  if (PC.dp == null) PC.dp = Math.ceil(dist / 100) * 100;
  while (PC.dp < lim) { const z = PC.dp, k = Math.round(z % 500) / 100; if (themeAt(z) === 3 && k > 0) addProp({ n: 'neb_dpost' + k, x: ROAD_HALF + 1.25, ry: -0.35 }, z, 1); PC.dp += 100; }
}
function nebAnimProp(p, u) {
  const o = p.obj, ph = p.z * 0.37;
  if (u.sway) o.rotation.z = Math.sin(time * 1.6 + ph) * u.sway;
  if (u.bob) o.position.y = p.y + Math.sin(time * 0.8 + ph) * u.bob;
  if (u.drift) o.rotation.y = p.ry + time * u.drift;
  if (u.ring) { u.ring.rotation.y = time * 1.4 + ph; u.ring.rotation.x = Math.sin(time * 0.9 + ph) * 0.4; u.ring.position.y = 1.65 + Math.sin(time * 2 + ph) * 0.12; }
  if (u.pulse) u.pulse.scale.setScalar(1 + 0.1 * Math.sin(time * 3.2 + ph));
  if (u.orbit) { o.position.x = p.x + Math.cos(time * 0.6 + ph) * 1.1; o.position.y = p.y + Math.sin(time * 1.1 + ph) * 0.45; o.rotation.y = Math.atan2(PL.x - o.position.x, (p.z - dist) + 0.01) + PI; }
  if (u.puff) { if (!p.popped && p.z - dist < 2.5 && STATE === 'run') { p.popped = true; for (let i = 0; i < 18; i++) addPart(p.x + rnd(-0.3, 0.3), 1.0 + rnd(-0.2, 0.2), p.z, rnd(-1.5, 1.5), rnd(0.5, 2.5), rnd(-2, 1), rnd(0.8, 1.6), pick([0xeaf4ff, 0x9ff6ff, 0xffffff]), rnd(0.04, 0.07), 0.6, true); } u.puff.visible = !p.popped; }
  if (u.font && STATE === 'run' && Math.abs(p.z - dist) < 45 && Math.random() < 0.35) addPart(p.x + rnd(-0.3, 0.3), 0.6, p.z + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(2.5, 4.5), rnd(-0.3, 0.3), rnd(0.6, 1.0), pick([0x9ff6ff, NB.cyan, 0xffffff]), rnd(0.05, 0.09), 0.5, true);
  if (u.warnA) {   // Star-Beacon: flashes orange when a hazard stands in its side lane right after it
    let warn = false;
    if (p.z > dist - 2 && p.z < dist + 110) {
      const lane = p.side < 0 ? -1 : 1, z1 = p.z + Math.max(14, (speed || 14) * 1.2);
      for (const q of OBS) { if (q.gone || q.lane !== lane || q.type === 'pad' || q.type === 'ramp' || q.type === 'small') continue; if (q.z1 >= p.z && q.z1 <= z1) { warn = true; break; } }
    }
    u.warnA.visible = !warn; u.warnB.visible = warn && Math.sin(time * 18) > -0.3;
  }
}

/* ---------- star shards in the HUD ---------- */
function drawShardHud() {
  const x = 33, y = 26;
  R(ctx, x + 2, y, 4, 1, 8); R(ctx, x + 1, y + 1, 6, 5, 8); R(ctx, x + 2, y + 6, 4, 1, 8); R(ctx, x + 3, y + 7, 2, 1, 8);
  R(ctx, x + 2, y + 1, 4, 5, 16); R(ctx, x + 3, y + 2, 1, 3, 11); R(ctx, x + 3, y + 6, 2, 1, 16);
  drawText(fmtInt(NEB.shardsRun), 46, y, 16, 1, 'left', 8);
}
