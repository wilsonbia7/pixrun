/* ===== V15-D · YILDIZ VADİSİ. The ninth land, beyond the desert at the foot of Kaf Dağı, where a star fell long ago: an old road of dark
   slate studded with star-iron, a steppe of silver-sage grass wet with dew, stone balbals with cups in their hands, grass kurgans and rings
   of standing stones, white felt yurts with smoke rising, shepherds' fires, wild grey horses grazing, the great stone arc of an old
   observatory, star-iron shards stuck in the earth and glowing gold; far off the rim of the crater where the star came down and the
   snow-topped wall of Kaf Dağı. Floor rule: a fresh star-fall crater glows in the road (the pit). Boss: KÖK BOZ AT, the blue-grey stallion
   of the old star lore, one of the two horses tied to the Demir Kazık (the pole star), broken loose: it gallops beside the road, rears and
   hurls a lump of star-iron into a red-marked lane (change lanes), stamps a ring of starlight across the road (jump) and swings the broken
   tether chain at head height (slide). Small enemy: a star wisp (ışık tini) rising in a lane (E, change lanes). Turkic sky lore; no
   religion, no flags, no crescent-and-star.
   ASSET SLOT (Yıldız Vadisi): YV colours, yvRoadPair / yvGround / yvFar canvases, yvTile, K8_PROP k8_y*, NEW_OB yv_*, yvBlock, CRS.kokboz ===== */
const YV = { grass: 0x7a8a6a, grass2: 0x5e6e52, grass3: 0xa4b090, dew: 0xd8e4f0, soil: 0x4a3e34, slate: 0x5a5a6e, slate2: 0x46465a, slate3: 0x74748a,
  stone: 0x8a8478, stone2: 0x6e6a60, stone3: 0xa49e90, felt: 0xe0d4b8, felt2: 0xb8a888, red: 0xa83a2a, ochre: 0xc8902a, blue: 0x3a5a8a,
  wood: 0x6a4a30, wood2: 0x4a3222, star: 0xffe2a0, star2: 0xfff6dc, iron: 0x3a3442, iron2: 0x5a5262, horse: 0x8a94a8, horse2: 0x6a7488,
  horse3: 0xc0c8d6, hoof: 0x2e2a34, mane: 0xfff0c8, eye: 0xffd070, water: 0x2a3a6a, violet: 0x6a4a8a, ember: 0xff9a40 };
Object.assign(SFX, {
  twinkle() { const t = AU.ac.currentTime; for (let i = 0; i < 4; i++) tone(1568 * Math.pow(2, [0, 4, 7, 12][i] / 12), 0.35, { type: 'sine', vol: 0.03, when: t + i * 0.06 }); },
  gallop() { const t = AU.ac.currentTime; for (let i = 0; i < 3; i++) noise(0.08, { type: 'lowpass', freq: 500, vol: 0.22, when: t + i * 0.11 }); }
});

// ---- textures: a road of dark slate flags, star-iron studs that glow at night, dew on the grass shoulders
let YV_RD = null;
function yvRoadPair() {
  if (YV_RD) return YV_RD;
  const [c, g] = makeCanvas(RW, RH), [ce, e] = makeCanvas(RW, RH), r = mulberry32(6501), spans = laneSpans();
  g.fillStyle = '#4e4e60'; g.fillRect(0, 0, RW, RH); e.fillStyle = '#000'; e.fillRect(0, 0, RW, RH);
  // the shoulders: short grass, silver dew, little white flowers
  for (const [a, b] of [[0, spans[0][0] - 4], [spans[2][1] + 4, RW]]) {
    g.fillStyle = '#66745a'; g.fillRect(a, 0, b - a, RH);
    blotches(g, RW, RH, r, 0, [[0, 0, 0]], 1, 1, 0);
    for (let i = 0; i < 260; i++) { const x = a + r() * (b - a), y = r() * RH; g.fillStyle = r() < 0.5 ? '#7e8c6a' : '#56644a'; g.fillRect(x, y, 1.5, 3 + r() * 4); }
    for (let i = 0; i < 40; i++) { const x = a + r() * (b - a), y = r() * RH; g.fillStyle = '#dce6f0'; g.fillRect(x, y, 1.5, 1.5); e.fillStyle = 'rgba(120,130,150,1)'; e.fillRect(x, y, 1.5, 1.5); }
    for (let i = 0; i < 14; i++) { const x = a + r() * (b - a), y = r() * RH; g.fillStyle = '#f0ead8'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
  }
  // between the lanes: a kerb of pale stones
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
    g.fillStyle = '#5e6a52'; g.fillRect(a - 2, 0, b - a + 4, RH);
    for (let y = 0; y < RH; y += 16 + r() * 10) { const h = 10 + r() * 8; g.fillStyle = r() < 0.5 ? '#8a8478' : '#7a766c'; g.fillRect(a + 1, y, b - a - 2, h); g.fillStyle = 'rgba(30,26,40,0.5)'; g.fillRect(a + 1, y + h - 2, b - a - 2, 2); }
  }
  // each lane: big slate flags in uneven courses, the joints dark, a star-iron stud at some crossings, worn pale in the middle
  spans.forEach(([a, b], li) => {
    g.save(); g.beginPath(); g.rect(a, 0, b - a, RH); g.clip(); e.save(); e.beginPath(); e.rect(a, 0, b - a, RH); e.clip();
    for (let y = 0, row = 0; y < RH; row++) {
      const h = 26 + hash(row * 7 + li * 13 + 6510) * 20; let x = a - hash(row + li * 5 + 6511) * 30;
      while (x < b) {
        const w = 30 + hash(x * 3 + y + 6512) * 34, k = hash(x + y * 5 + 6513);
        g.fillStyle = rgbS([70 + k * 22, 70 + k * 20, 88 + k * 22]); g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
        g.fillStyle = 'rgba(150,150,176,0.25)'; g.fillRect(x + 1.5, y + 1.5, w - 3, 2);
        g.fillStyle = 'rgba(20,18,30,0.55)'; g.fillRect(x + 1.5, y + h - 3, w - 3, 2);
        if (hash(x * 7 + y + 6514) < 0.22) { const sx = x + w - 1.5, sy = y + 1.5; g.fillStyle = '#d8b060'; g.fillRect(sx - 3, sy - 3, 6, 6); g.fillStyle = '#fff0c0'; g.fillRect(sx - 1, sy - 1, 2, 2); e.fillStyle = '#ffe0a0'; e.fillRect(sx - 3, sy - 3, 6, 6); }
        x += w;
      }
      y += h;
    }
    const cx = (a + b) / 2, gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, 'rgba(160,160,190,0)'); gr.addColorStop(0.5, 'rgba(160,160,190,0.16)'); gr.addColorStop(1, 'rgba(160,160,190,0)'); g.fillStyle = gr; g.fillRect(a, 0, b - a, RH);
    for (let i = 0; i < 10; i++) { const x = cx + (r() - 0.5) * (b - a) * 0.7, y = r() * RH; g.strokeStyle = 'rgba(20,18,30,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + 6 + r() * 10); g.stroke(); }
    g.restore(); e.restore();
  });
  grain(g, RW, RH, 6503, 0.16);
  return (YV_RD = [c, ce]);
}
function yvGround() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(6504);
  g.fillStyle = '#66745a'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 46, [[110, 126, 94], [86, 100, 74], [124, 138, 108], [96, 104, 84]], 30, 110, 0.55);
  for (let i = 0; i < 1800; i++) { const x = r() * GS, y = r() * GS; g.fillStyle = r() < 0.5 ? 'rgba(140,156,118,0.7)' : 'rgba(70,84,60,0.7)'; g.fillRect(x, y, 1.5, 3 + r() * 3); }
  for (let i = 0; i < 160; i++) { const x = r() * GS, y = r() * GS; g.fillStyle = r() < 0.7 ? '#dce6f0' : '#f0d890'; g.fillRect(x, y, 1.5, 1.5); }
  pebbles(g, GS, GS, r, 30, [[120, 116, 108], [100, 96, 90], [150, 146, 136]], 1.5, 4, true);
  grain(g, GS, GS, 6505, 0.18);
  return c;
}
function yvFar() {
  // in front: the rolling steppe and grass kurgans, a lit crest; behind: the snow-topped wall of Kaf Dağı
  const hills = (() => {
    const w = 1024, h = 90, n = vnoise(6506), top = new Float32Array(w);
    for (let i = 0; i < w; i++) { const p = (i / w) * PI * 2; top[i] = h * (0.22 + 0.12 * Math.sin(p * 3 + n(i / 70, 1) * 2) * 0.5 + 0.1 * n(i / 30, 3) + 0.05 * Math.max(0, Math.sin(p * 17)) + 0.02 * n(i / 8, 5)); }
    return rgbCanvas(w, h, (x, y) => { const xi = Math.floor(x), d = h - y; if (d > top[xi]) return null; return top[xi] - d < 3 ? [255, 255, 255] : [214, 220, 212]; });
  })();
  const range = (() => {
    const w = 1024, h = 170, n = vnoise(6507), top = new Float32Array(w);
    for (let i = 0; i < w; i++) top[i] = h * (0.42 + 0.3 * n(i / 110, 2) + 0.16 * n(i / 26, 5) + 0.05 * n(i / 7, 9));
    return rgbCanvas(w, h, (x, y) => { const xi = Math.floor(x), d = h - y; if (d > top[xi]) return null; return top[xi] - d < 18 && top[xi] > h * 0.55 ? [255, 255, 255] : [206, 204, 226]; });
  })();
  return [hills, range];
}

// ---- the 25 m tile: grass banks, tufts with dew, stones, little star-iron shards, kurgans far off
function yvTile(v) {
  const r = mulberry32(6600 + v * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(v, 3.6, 9, 0.08), (x) => (Math.abs(x) < 6 ? 0.85 : 1));
  for (const s of [-1, 1]) {
    for (let z = -0.5; z > -TILE; z -= 1.1) m.box(r() < 0.5 ? YV.stone2 : YV.slate2, s * (4.62 + r() * 0.08), 0.06, z, 0.3, 0.14 + r() * 0.06, 1.0, 0, r() * 0.1, 0);
    for (let i = 0; i < 9; i++) { const x = s * (5.0 + r() * 11), z = -r() * TILE, k = 0.5 + r() * 0.7; for (let j = 0; j < 5; j++) m.cone(5, j & 1 ? YV.grass : YV.grass3, x + (r() - 0.5) * 0.3 * k, 0.25 * k, z + (r() - 0.5) * 0.3 * k, 0.07 * k, 0.55 * k, (r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7); }
    for (let i = 0; i < 4; i++) m.rock(6650 + v * 40 + i + (s > 0 ? 20 : 0), i & 1 ? YV.stone : YV.stone2, s * (5.4 + r() * 11), -0.02, -r() * TILE, 0.2 + r() * 0.35, 0.14 + r() * 0.25, 0.2 + r() * 0.35, false, 0.4);
    for (let i = 0; i < 3; i++) { const x = s * (5.5 + r() * 9), z = -r() * TILE; m.gsph(YV.dew, x, 0.05 + r() * 0.2, z, 0.03); }
    if (r() < 0.6) { const x = s * (6 + r() * 8), z = -r() * TILE; m.oct(YV.iron2, x, 0.15, z, 0.12, 0.35, 0.12, 0.2, 0, 0.3).glow(G.oct || G.sph, YV.star, x, 0.2, z, 0.06, 0.18, 0.06); }
    for (let i = 0; i < 2; i++) { const x = s * (6 + r() * 10), z = -r() * TILE; for (let k = 0; k < 4; k++) m.cone(5, k & 1 ? YV.felt : YV.ochre, x + (k - 1.5) * 0.12, 0.12, z, 0.04, 0.22, 0, 0, (k - 1.5) * 0.3); }
    for (let i = 0; i < 3; i++) { const x = s * (18 + r() * 16), z = -r() * TILE, k = 2.4 + r() * 2.6; B.sph(i & 1 ? YV.grass2 : YV.grass, x, 0, z, k * 2.0, k * 0.8, k * 1.6); }
  }
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

// ---- props
const YV_PROPS = {
  k8_ybalbal: kpB((m) => {   // a stone balbal: a squat slab man, a carved face, a cup held at the chest with both hands
    m.box(YV.stone, 0, 0.75, 0, 0.62, 1.5, 0.38, 0, 0, 0, 0.08).sph(YV.stone, 0, 1.68, 0, 0.3, 0.32, 0.26);
    m.box(YV.stone2, 0, 1.6, 0.25, 0.36, 0.04, 0.02).box(YV.stone2, -0.1, 1.72, 0.25, 0.08, 0.03, 0.02).box(YV.stone2, 0.1, 1.72, 0.25, 0.08, 0.03, 0.02).box(YV.stone2, 0, 1.5, 0.24, 0.12, 0.03, 0.02);
    for (const s of [-1, 1]) m.beam(YV.stone2, [s * 0.28, 1.25, 0.18], [s * 0.06, 1.0, 0.24], 0.07);
    m.cyl(8, YV.stone3, 0, 1.02, 0.26, 0.09, 0.14).box(YV.stone2, 0, 0.4, 0.2, 0.5, 0.04, 0.02);
    m.sph(YV.grass2, 0, 0.04, 0, 0.6, 0.1, 0.5).rock(6700, YV.stone2, 0.4, 0, 0.3, 0.2, 0.15, 0.2, false, 0.4);
  }),
  k8_yyurt: kpB((m) => {   // a white felt yurt: lattice band, a red door, the roof ring with smoke stains, ropes round it
    m.cyl(12, YV.felt, 0, 0.9, 0, 2.2, 1.8).cone(12, YV.felt2, 0, 2.3, 0, 2.3, 1.1).cyl(8, YV.wood2, 0, 2.88, 0, 0.42, 0.08).cyl(8, 0x2a2420, 0, 2.9, 0, 0.32, 0.04);
    for (const y of [0.5, 1.2]) m.cyl(12, YV.ochre, 0, y, 0, 2.21, 0.05);
    m.box(YV.red, 0, 0.7, 2.18, 0.8, 1.4, 0.06).box(YV.ochre, 0, 1.45, 2.2, 0.95, 0.1, 0.06).box(YV.wood2, 0, 0.02, 2.4, 1.0, 0.05, 0.4);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.box(YV.blue, Math.cos(a) * 2.22, 1.6, Math.sin(a) * 2.22, 0.06, 0.1, 0.3, 0, -a, 0); }
    m.sph(YV.grass2, 0, 0.02, 0, 3.0, 0.08, 3.0);
  }),
  k8_yfire: kpB((m) => {   // a shepherd's fire: a ring of stones, a tripod and a black pot, glowing embers
    for (let k = 0; k < 7; k++) { const a = (k / 7) * PI * 2; m.rock(6710 + k, YV.stone2, Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45, 0.16, 0.12, 0.16, false, 0.4); }
    for (let k = 0; k < 3; k++) { const a = (k / 3) * PI * 2; m.beam(YV.wood2, [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], [0, 1.3, 0], 0.04); }
    m.beam(YV.iron, [0, 1.3, 0], [0, 0.9, 0], 0.015).sph(YV.iron, 0, 0.75, 0, 0.25, 0.2, 0.25).cyl(8, YV.iron2, 0, 0.92, 0, 0.2, 0.04);
    m.glow(G.cone8, YV.ember, 0, 0.25, 0, 0.3, 0.45, 0.3).gsph(0xffd890, 0, 0.12, 0, 0.18);
    for (let k = 0; k < 3; k++) m.box(YV.wood, (k - 1) * 0.15, 0.06, 0, 0.6, 0.07, 0.07, 0, k, 0);
  }),
  k8_ypoplar: kpB((m) => {   // a tall dark poplar, narrow as a spear
    m.cyl(6, YV.wood2, 0, 1.0, 0, 0.16, 2.0);
    for (let k = 0; k < 5; k++) m.sph(k & 1 ? YV.grass2 : 0x46563e, 0, 2.2 + k * 0.85, 0, 0.62 - k * 0.07, 0.9, 0.58 - k * 0.07);
    m.cone(6, 0x46563e, 0, 6.4, 0, 0.3, 1.2);
  }),
  k8_yhorse: kpB((m) => {   // a wild grey horse grazing, head down
    m.sph(YV.horse2, 0, 1.2, 0, 0.42, 0.42, 0.95).sph(YV.horse2, 0, 1.25, 0.6, 0.4, 0.42, 0.4);
    for (const [x, z] of [[-0.22, 0.6], [0.22, 0.55], [-0.22, -0.65], [0.22, -0.6]]) m.cyl(6, YV.horse2, x, 0.5, z, 0.09, 1.0).box(YV.hoof, x, 0.04, z, 0.14, 0.08, 0.16);
    m.beam(YV.horse2, [0, 1.35, 0.8], [0, 0.45, 1.45], 0.17).box(YV.horse2, 0, 0.3, 1.55, 0.2, 0.22, 0.45, 0.6, 0, 0);
    m.beam(YV.felt2, [0, 1.6, 0.75], [0, 0.7, 1.35], 0.06).beam(YV.felt2, [0, 1.35, -0.9], [0, 0.5, -1.2], 0.08);
  }),
  k8_yshard: kpB((m) => {   // a star-iron shard stuck in the earth, still warm: a dark spike with gold seams, burnt grass round it
    m.oct(YV.iron, 0, 0.8, 0, 0.32, 1.0, 0.28, 0.2, 0.5, 0.1).oct(YV.iron2, 0.3, 0.35, 0.2, 0.18, 0.45, 0.16, -0.3, 0, 0.4);
    m.glow(G.box, YV.star, 0, 0.8, 0.12, 0.05, 1.2, 0.05).glow(G.box, YV.star, 0.08, 0.55, -0.1, 0.04, 0.6, 0.04);
    m.sph(YV.soil, 0, 0.02, 0, 0.9, 0.06, 0.8).gsph(YV.star2, 0, 1.5, 0, 0.08);
  }),
  k8_ytuft: kpB((m) => { for (let j = 0; j < 9; j++) { const a = j * 0.7; m.cone(5, j % 3 ? YV.grass : YV.grass3, Math.cos(a) * 0.2, 0.32, Math.sin(a) * 0.2, 0.08, 0.7, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4); } m.sph(YV.grass2, 0, 0.04, 0, 0.5, 0.1, 0.5); }),
  k8_ykurgan: kpB((m) => {   // a grass kurgan, a ring of stones at its foot and a single stone on top
    m.sph(YV.grass2, 0, 0, 0, 5, 2.2, 5).sph(YV.grass, 0, 0.2, 0, 4.2, 2.1, 4.2);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * PI * 2; m.rock(6720 + k, YV.stone2, Math.cos(a) * 5.2, 0, Math.sin(a) * 5.2, 0.35, 0.3, 0.35, false, 0.4); }
    m.box(YV.stone, 0, 2.6, 0, 0.4, 1.0, 0.3);
  }),
  k8_yring: kpB((m) => {   // a ring of standing stones, one lintel still up
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2, h = 2 + hash(k + 6730) * 1.4; if (k === 4) continue; m.box(k & 1 ? YV.stone : YV.stone2, Math.cos(a) * 4, h / 2, Math.sin(a) * 4, 0.7, h, 0.45, 0, -a, (hash(k + 6731) - 0.5) * 0.12); }
    m.box(YV.stone3, Math.cos(0.7) * 4, 3.3, Math.sin(0.7) * 4, 0.6, 0.4, 2.6, 0, -0.7 + PI / 2, 0).rock(6740, YV.stone2, 2, 0, -4.4, 0.8, 0.3, 0.6, false, 0.4);
    m.sph(YV.grass2, 0, 0.02, 0, 5, 0.06, 5).cyl(8, YV.stone3, 0, 0.2, 0, 0.6, 0.4);
  }),
  k8_yarc: kpB((m) => {   // the stone arc of an old observatory: a quarter circle of masonry with the steps of a scale on it
    const R0 = 7; for (let k = 0; k < 14; k++) { const a = (k / 13) * PI / 2, x = Math.cos(a) * R0 - R0, y = Math.sin(a) * R0; m.box(k & 1 ? YV.stone : YV.stone3, x, y + 0.4, 0, 1.4, 1.2, 1.4, 0, 0, a); m.box(YV.ochre, x + Math.sin(a) * 0.71, y + 0.4 - Math.cos(a) * 0.71 + 0.71, 0.71, 0.5, 0.06, 0.02, 0, 0, a); }
    m.box(YV.stone2, -R0 / 2, 0.3, 0, R0 + 1, 0.6, 1.8).box(YV.stone2, -0.2, R0 / 2, -0.8, 0.8, R0 + 0.6, 0.6);
  }),
  k8_ycrater: kpB((m) => {   // far off: the rim of the crater where the star came down, a gold glow inside it
    for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2; m.rock(6750 + k, k & 1 ? YV.slate : YV.stone2, Math.cos(a) * 11, 0, Math.sin(a) * 6, 3, 1.6 + hash(k + 6770) * 1.6, 2.2, false, 0.5); }
    m.glow(G.sph, YV.star, 0, 0.2, 0, 7, 0.6, 3.6).glow(G.sph, YV.star2, 0, 0.4, 0, 3, 0.8, 1.6).oct(YV.iron, 1, 1.8, 0, 1.6, 2.6, 1.4, 0.3, 0.4, 0.2);
  }),
  k8_ylake: kpB((m) => {   // a still lake far off: a sheet of dark water that holds a few stars
    m.box(YV.water, 0, 0.03, 0, 26, 0.04, 6);
    for (let k = 0; k < 9; k++) m.glow(G.box, k % 3 ? YV.dew : YV.star, (hash(k + 6780) - 0.5) * 22, 0.06, (hash(k + 6781) - 0.5) * 4.6, 0.12, 0.02, 0.12);
  })
};
YV_PROPS.k8_yfire.pool = 0;
YV_PROPS.k8_ykurgan.noShadow = YV_PROPS.k8_yring.noShadow = YV_PROPS.k8_yarc.noShadow = YV_PROPS.k8_ycrater.noShadow = YV_PROPS.k8_ylake.noShadow = YV_PROPS.k8_ypoplar.noShadow = true;
function yvProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.14) return { n: 'k8_ybalbal', x: s * (H0 + rnd(1.4, 3)), gap: rnd(10, 16), ry: (s > 0 ? -PI / 2 : PI / 2) + rnd(-0.3, 0.3) };
  if (r < 0.28) return { n: 'k8_ytuft', x: s * (H0 + rnd(1.6, 6)), gap: rnd(4, 8), ry: rnd(0, 6.28) };
  if (r < 0.38) return { n: 'k8_ypoplar', x: s * (H0 + rnd(3, 7)), gap: rnd(8, 14), ry: rnd(0, 6.28) };
  if (r < 0.46) return { n: 'k8_yyurt', x: s * (H0 + rnd(5, 8)), gap: rnd(16, 24), ry: (s > 0 ? -PI / 2 : PI / 2) + rnd(-0.4, 0.4) };
  if (r < 0.54) return { n: 'k8_yfire', x: s * (H0 + rnd(2.4, 4)), gap: rnd(14, 22) };
  if (r < 0.63) return { n: 'k8_yhorse', x: s * (H0 + rnd(3, 6)), gap: rnd(12, 20), ry: rnd(0, 6.28) };
  if (r < 0.72) return { n: 'k8_yshard', x: s * (H0 + rnd(2, 5)), gap: rnd(10, 18), ry: rnd(0, 6.28) };
  if (r < 0.92) return { n: 'k8_ytuft', x: s * (H0 + rnd(2.5, 8)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  return { n: 'sign:8:' + rndi(0, 5), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function yvBack(z, side) {
  const q = Math.random();
  if (q < 0.4) addProp({ n: 'k8_ykurgan', x: side * rnd(17, 26) }, z, side, rnd(0.8, 1.2));
  else if (q < 0.65) addProp({ n: 'k8_yring', x: side * rnd(15, 22), ry: rnd(0, 6.28) }, z, side, rnd(0.8, 1.1));
  else if (q < 0.82) addProp({ n: 'k8_yarc', x: side * rnd(16, 22), ry: side > 0 ? PI : 0 }, z, side, rnd(0.9, 1.1));
  else addProp({ n: 'k8_yyurt', x: side * rnd(12, 18), ry: rnd(0, 6.28) }, z, side, 1);
  return rnd(28, 46);
}
function yvFarProp(z, side) {
  const q = Math.random();
  if (q < 0.18) addProp({ n: 'k8_ycrater', x: side * rnd(55, 80), ry: rnd(-0.3, 0.3) }, z, side, 1);
  else if (q < 0.34) addProp({ n: 'k8_ylake', x: side * rnd(48, 70), ry: rnd(-0.2, 0.2) }, z, side, 1);
  else addProp({ n: 'k8_ykurgan', x: side * rnd(40, 70) }, z, side, rnd(1.2, 2.0));
  return rnd(26, 48);
}

// ---- obstacles (fitted): a fallen balbal, a felt-load sled, a cluster of star-iron shards (jump); a stone gate with bells, a rope hung
// with felt pennants (slide); a stone cup, a tuft (small); a fresh star-fall crater (the pit)
Object.assign(NEW_OB, {
  yv_slab() { const m = new MB(); m.box(YV.stone, 0, 0.36, 0, 2.0, 0.6, 0.7, 0, 0, 0.04, 0.08).sph(YV.stone, 1.05, 0.4, 0, 0.32, 0.3, 0.3); m.box(YV.stone2, 1.3, 0.45, 0, 0.02, 0.05, 0.2).box(YV.stone2, -0.2, 0.67, 0, 0.5, 0.04, 0.4); for (const s of [-1, 1]) m.rock(6800 + s, YV.stone2, s * 0.9, 0, 0.4, 0.25, 0.2, 0.2, false, 0.4); m.sph(YV.grass2, 0, 0.03, 0, 1.2, 0.06, 0.5); return m.done(); },
  yv_sled() { const m = new MB(); for (const s of [-1, 1]) m.box(YV.wood2, s * 0.9, 0.12, 0, 0.1, 0.12, 1.4).beam(YV.wood2, [s * 0.9, 0.12, 0.7], [s * 0.9, 0.35, 0.9], 0.06); m.box(YV.wood, 0, 0.25, 0, 2.0, 0.08, 1.3); m.box(YV.felt, -0.45, 0.62, 0, 0.9, 0.7, 1.1).box(YV.felt2, 0.5, 0.58, 0, 0.9, 0.62, 1.0); m.box(YV.red, -0.45, 0.62, 0.56, 0.9, 0.12, 0.02).box(YV.blue, 0.5, 0.58, 0.51, 0.9, 0.1, 0.02); m.beam(YV.ochre, [-1.0, 0.95, 0], [1.0, 0.9, 0], 0.03); return m.done(); },
  yv_shards() { const m = new MB(); for (let k = 0; k < 5; k++) { const x = -0.9 + k * 0.45, h = 0.55 + hash(k + 6810) * 0.35; m.oct(k & 1 ? YV.iron : YV.iron2, x, h * 0.5, 0, 0.2, h * 0.55, 0.18, (hash(k + 6811) - 0.5) * 0.4, k, (hash(k + 6812) - 0.5) * 0.4); m.glow(G.box, YV.star, x, h * 0.5, 0.12, 0.03, h * 0.7, 0.03); } m.sph(YV.soil, 0, 0.02, 0, 1.2, 0.05, 0.6); return m.done(); },
  yv_gate() { const m = new MB(); for (const s of [-1, 1]) { m.box(YV.stone, s * 1.12, 1.1, 0, 0.4, 2.2, 0.5, 0, 0, 0, 0.06); m.box(YV.stone2, s * 1.12, 0.1, 0, 0.6, 0.2, 0.7); } m.box(YV.stone3, 0, 1.75, 0, 2.8, 0.36, 0.56).box(YV.ochre, 0, 1.75, 0.29, 2.2, 0.1, 0.02); for (let k = 0; k < 3; k++) m.cone(8, YV.ochre, -0.6 + k * 0.6, 1.4, 0.05, 0.08, 0.16).gsph(YV.star, -0.6 + k * 0.6, 1.32, 0.05, 0.035); return m.done(); },
  yv_rope() { const m = new MB(); for (const s of [-1, 1]) m.cyl(6, YV.wood2, s * 1.12, 1.15, 0, 0.08, 2.3).cone(6, YV.wood2, s * 1.12, 2.36, 0, 0.1, 0.14); m.beam(YV.felt2, [-1.12, 1.98, 0], [0, 1.82, 0], 0.03).beam(YV.felt2, [0, 1.82, 0], [1.12, 1.98, 0], 0.03); for (let k = 0; k < 7; k++) { const x = -0.95 + k * 0.32, y = 1.85 + Math.abs(x) * 0.12; m.cone(5, [YV.red, YV.felt, YV.blue, YV.ochre][k % 4], x, y - 0.18, 0, 0.12, 0.34, PI, 0, 0); } return m.done(); },
  yv_bowl() { const m = new MB(); m.cyl(8, YV.stone, 0, 0.12, 0, 0.3, 0.24).cyl(8, YV.stone2, 0, 0.25, 0, 0.32, 0.04).cyl(8, YV.water, 0, 0.24, 0, 0.24, 0.02).gsph(YV.star, 0, 0.26, 0, 0.04); m.sph(YV.grass2, 0, 0.02, 0, 0.4, 0.05, 0.4); return m.done(); },
  yv_tuft() { const m = new MB(); for (let j = 0; j < 7; j++) { const a = j * 0.9; m.cone(5, j % 3 ? YV.grass : YV.grass3, Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12, 0.07, 0.45, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); } m.sph(YV.grass2, 0, 0.03, 0, 0.35, 0.07, 0.35); return m.done(); }
});
for (const k of ['yv_slab', 'yv_sled', 'yv_shards', 'yv_gate', 'yv_rope', 'yv_bowl', 'yv_tuft']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  yv_slab: { t: 'low', h1: 1.0, d: 0.8, hw: 1.15 }, yv_sled: { t: 'low', h1: 1.0, d: 1.4, hw: 1.15 }, yv_shards: { t: 'low', h1: 1.0, d: 0.7, hw: 1.15 },
  yv_crater: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, yv_gate: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15 }, yv_rope: { t: 'high', h0: 1.15, h1: 2.1, d: 0.6, hw: 1.15 },
  yv_bowl: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }, yv_tuft: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }
});
K8_PIT.yv_crater = k8PitB(YV.slate2, YV.star, true, (rim, w, len) => {
  for (const s of [-1, 1]) rim.sph(YV.soil, 0, 0.0, s * (len / 2 + 0.1), 1.25, 0.12, 0.32);
  for (const s of [-1, 1]) rim.box(YV.iron, s * 1.12, 0.03, 0, 0.14, 0.06, len + 0.3);
  for (let k = 0; k < 6; k++) rim.oct(YV.iron2, (hash(k + 6820) - 0.5) * 2.2, 0.06, (k & 1 ? 1 : -1) * (len / 2 + 0.25), 0.12, 0.12, 0.1, 0, k, 0);
}, (inn, w, len, dep) => { inn.oct(YV.iron, 0.3, -dep + 0.7, 0.2, 0.4, 0.45, 0.35, 0.3, 0.5, 0); });
Object.assign(TRAP_HINT, { yv_crater: '↑ YILDIZ ÇUKURUNDAN ATLA' });

// ---- blocks: a wall of carved steles bound with iron bands, gold star inlays (parked); a train of felt-covered wagons on tall wheels,
// a star lantern at the front (oncoming)
function yvBlock(mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (!mover) {
    segs(L - 0.1, 1.6, (zc, l, i, n) => {
      const z = zc - 0.05, c = i & 1 ? YV.stone : YV.stone3;
      m.box(c, 0, H / 2, z, 2.3, H, l + 0.01, 0, 0, 0, 0.04);
      for (const s of [-1, 1]) {
        m.box(YV.iron, s * 1.16, 0.6, z, 0.02, 0.14, l).box(YV.iron, s * 1.16, H - 0.5, z, 0.02, 0.14, l);
        m.box(shade(c, 0.82), s * 1.155, H / 2, z - l / 2 + 0.02, 0.02, H - 0.2, 0.04);
        if (i % 2 === 0) { m.gbox(YV.star, s * 1.165, H * 0.62, z, 0.01, 0.16, 0.16); m.box(YV.ochre, s * 1.16, H * 0.62, z, 0.012, 0.3, 0.04).box(YV.ochre, s * 1.16, H * 0.62, z, 0.012, 0.04, 0.3); }
        else m.box(shade(c, 0.8), s * 1.16, H * 0.62, z, 0.012, 0.5, 0.34);
      }
      m.box(YV.grass2, 0, H + 0.04, z, 2.2, 0.08, l - 0.05);
      if (hash(i * 5 + 6830) < 0.4) for (let k = 0; k < 3; k++) m.cone(5, YV.grass, (k - 1) * 0.5, H + 0.2, z, 0.06, 0.35, 0, 0, (k - 1) * 0.3);
    });
    m.box(YV.stone2, 0, H / 2, 0.03, 2.36, H + 0.04, 0.08);
    m.box(YV.stone3, 0, H * 0.7, 0.08, 1.1, 1.2, 0.02).gbox(YV.star, 0, H * 0.7, 0.1, 0.22, 0.22, 0.01).box(YV.ochre, 0, H * 0.7, 0.095, 0.9, 0.06, 0.01).box(YV.ochre, 0, H * 0.7, 0.095, 0.06, 0.9, 0.01);
  } else {
    segs(L - 0.6, 4.4, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      m.box(YV.wood, 0, 1.0, z, 2.2, 0.18, cl).box(YV.wood2, 0, 0.84, z, 1.8, 0.14, cl - 0.2);
      for (const s of [-1, 1]) for (const dz of [-cl * 0.3, cl * 0.3]) { m.geo(G.cyl16, YV.wood2, s * 1.05, 0.68, z + dz, 0.68, 0.14, 0.68, 0, 0, PI / 2, 0, true); m.cyl(8, YV.iron2, s * 1.13, 0.68, z + dz, 0.14, 0.06, 0, 0, PI / 2); }
      m.box(YV.felt, 0, 2.2, z, 2.2, 2.2, cl - 0.15).geo(G.cyl16, YV.felt2, 0, 2.95, z, 1.1, cl - 0.15, 0.5, PI / 2, 0, 0, 0, true);
      for (const s of [-1, 1]) { m.box(YV.red, s * 1.11, 1.7, z, 0.02, 0.18, cl - 0.3).box(YV.blue, s * 1.11, 2.5, z, 0.02, 0.1, cl - 0.3); for (let k = 0; k < 3; k++) m.box(YV.ochre, s * 1.11, 2.1, z - cl / 2 + 0.4 + k * (cl - 0.8) / 2, 0.03, 0.3, 0.3, PI / 4, 0, 0); }
      m.box(YV.felt2, 0, H - 0.05, z, 1.6, 0.1, cl - 0.4);
      if (i < n - 1) m.box(YV.wood2, 0, 0.95, z - cl / 2 - 0.15, 0.3, 0.12, 0.4);
    });
    m.box(YV.wood, 0, 1.3, 0.15, 2.2, 0.5, 0.6).box(YV.felt, 0, 2.3, -0.1, 2.24, 2.0, 0.3).box(YV.red, 0, 2.3, 0.06, 1.5, 1.4, 0.02).box(YV.ochre, 0, 2.3, 0.07, 1.1, 0.12, 0.02);
    for (const s of [-1, 1]) m.beam(YV.wood2, [s * 0.6, 1.0, 0.4], [s * 0.4, 0.62, 1.6], 0.08);
    m.cyl(6, YV.wood2, 0.95, 2.4, 0.4, 0.05, 1.2).glow(G.oct || G.sph, YV.star, 0.95, 3.0, 0.55, 0.14, 0.2, 0.14).gsph(YV.star2, 0.95, 3.0, 0.55, 0.08).glow(G.cyl8, YV.ember, -0.95, 1.6, 0.5, 0.1, 0.22, 0.1);
  }
  return m.done();
}
const yvRamp = k8RampB(YV.slate, YV.slate3, YV.slate2, YV.wood2, (m, along) => { for (let k = 0; k < 3; k++) { const [z, y] = along((k + 0.5) / 3, 0.06); m.gbox(YV.star, 0, y, z, 0.18, 0.02, 0.18); } });
const yvStep = k8StepB(YV.stone, YV.stone3, YV.star, true, (m, zc, l, i, H) => { m.box(YV.grass2, 0, H + 0.03, zc, 2.0, 0.05, l - 0.3); if (hash(i * 9 + 6840) < 0.5) m.cyl(8, YV.stone2, (hash(i * 3 + 6841) - 0.5) * 1.4, H + 0.12, zc, 0.2, 0.2); });

// ---- biome traps: a spring of starlight bursts out of a lane (G, change lanes); star lanterns swing from a beam (Y, slide); a ball of
// star-iron rolls across (O)
Object.assign(OBK, {
  yv_spring: { t: 'wall', h1: 5, d: 1.4, hw: 1.0, nofit: true }, yv_swlamp: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  yv_roll: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true }
});
Object.assign(TRAP_HINT, { yv_spring: '↔ YILDIZ PINARINDAN KAÇ', yv_swlamp: '↓ FENERLERİN ALTINDAN KAY', yv_roll: '↑ DEMİR TOPTAN ATLA · YA DA KAÇ' });
TRAP_OBJ.yv_spring = k8VentObj('yv_spring', (m) => {
  m.cyl(16, YV.slate2, 0, 0.01, 0, 0.95, 0.03).cyl(16, YV.iron, 0, 0.02, 0, 0.55, 0.03);
  for (let k = 0; k < 8; k++) { const a = k * 0.785; m.oct(YV.iron2, Math.cos(a) * 0.85, 0.05, Math.sin(a) * 0.85, 0.12, 0.1, 0.1, 0, a, 0); }
}, (m) => { for (let k = 0; k < 5; k++) m.cone(8, [YV.star2, YV.star, YV.dew, YV.star2, YV.star][k], 0, 0.5 + k * 0.9, 0, 0.5 - k * 0.05, 1.1, PI, k * 0.6, 0); m.glow(G.cyl8, YV.star, 0, 2.5, 0, 0.2, 5, 0.2); }, YV.star);
function buildSwLamp() {   // pivot at the origin: two chains down to a bar of three star lanterns
  const m = new MB();
  for (const s of [-1, 1]) m.beam(YV.iron2, [0, 0, 0], [s * 0.35, -1.0, 0], 0.02);
  m.box(YV.iron, 0, -1.02, 0, 0.9, 0.06, 0.06);
  for (let k = 0; k < 3; k++) { const x = (k - 1) * 0.32, y = -1.4 - (k & 1) * 0.15; m.beam(YV.iron2, [x, -1.02, 0], [x, y + 0.22, 0], 0.012).cyl(6, YV.iron, x, y + 0.2, 0, 0.12, 0.05).cyl(6, YV.iron, x, y - 0.2, 0, 0.12, 0.05).glow(G.cyl8, YV.star, x, y, 0, 0.1, 0.34, 0.1); }
  return m.done();
}
TRAP_OBJ.yv_swlamp = () => {
  const g = new THREE.Group();
  g.add(litObj('yv_swlampF', (m) => {
    for (const s of [-1, 1]) m.cyl(6, YV.wood2, s * 1.45, 1.75, 0, 0.12, 3.6).rock(6850 + s, YV.stone2, s * 1.45, 0, 0, 0.4, 0.25, 0.4, false, 0.4);
    m.cylX(6, YV.wood, 0, 3.5, 0, 0.12, 3.3);
    for (let k = 0; k < 4; k++) m.cone(5, [YV.red, YV.felt, YV.blue, YV.ochre][k], -1.1 + k * 0.7, 3.25, 0.02, 0.12, 0.3, PI, 0, 0);
  }));
  return g;
};
TRAP_OBJ.yv_roll = k8RollObj('yv_rollM', () => {
  const m = new MB();
  m.ico(YV.iron, 0, 0, 0, 0.52, 0.52, 0.52);
  for (let k = 0; k < 6; k++) { const a = k * 1.05, b = k * 0.9; m.glow(G.box, YV.star, Math.cos(a) * 0.46, Math.sin(b) * 0.3, Math.sin(a) * 0.46, 0.05, 0.05, 0.22); }
  for (let k = 0; k < 5; k++) m.oct(YV.iron2, Math.cos(k * 1.3) * 0.45, Math.sin(k * 1.7) * 0.4, Math.sin(k * 1.3) * 0.45, 0.14, 0.14, 0.12, k, 0, 0);
  return m.done();
});
Object.assign(TRAP_AN, {
  yv_spring: k8VentAn([YV.star, YV.star2, YV.dew], 'twinkle', 'hiss'),
  yv_swlamp(o, a) {
    const r = swingBob(o, 'yv_swlampB', buildSwLamp), t = o.tr;
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('creak'); }
  },
  yv_roll(o, a) { rollAcross(o, a, 0.55, [YV.soil, YV.grass2, YV.star], 'boulder'); }
});
cached('yv_swlampB', buildSwLamp);

// ---- the small enemy: a star wisp (ışık tini) rises out of the road in a lane (E, change lanes): a pale body of light with a long
// trailing tail, a hood of dark star-iron, two gold eyes
function mnWispMB() {
  const m = new MB();
  for (let k = 0; k < 6; k++) m.cone(12, [YV.dew, YV.star2, YV.horse3][k % 3], 0, 0.2 + k * 0.3, 0, 0.12 + k * 0.07, 0.4, PI, k * 0.5, 0);
  m.sph(YV.horse3, 0, 2.0, 0, 0.4, 0.38, 0.38).sph(YV.iron, 0, 2.1, -0.04, 0.44, 0.44, 0.4).sph(0x14121c, 0, 2.02, 0.2, 0.3, 0.3, 0.2);
  m.gsph(YV.eye, -0.11, 2.06, 0.36, 0.06).gsph(YV.eye, 0.11, 2.06, 0.36, 0.06);
  for (const s of [-1, 1]) m.beam(YV.dew, [s * 0.32, 1.8, 0.05], [s * 0.85, 1.35, 0.35], 0.1).beam(YV.star2, [s * 0.85, 1.35, 0.35], [s * 0.8, 1.65, 0.8], 0.06);
  m.glow(G.cone8, YV.star2, 0, 1.0, 0, 0.42, 1.8, 0.42);
  return m.done();
}
Object.assign(OBK, { mn_wisp: { t: 'wall', h1: 2.3, d: 0.9, hw: 0.75, nofit: true } });
Object.assign(TRAP_HINT, { mn_wisp: '↔ IŞIK TİNİNDEN KAÇ' });
TRAP_OBJ.mn_wisp = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(makeModel(cached('mn:wisp', mnWispMB), false, MAT.vcOb)); g.userData.b = b; return g; };
TRAP_AN.mn_wisp = (o, a) => {
  const U = o.obj.userData, t = o.tr, u = clamp((t.aI + 12 - a) / 12, 0, 1), x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (u <= 0) { U.b.visible = false; return; }
  U.b.visible = true; U.b.position.set(Math.sin(time * 2.4 + o.z1) * 0.1, lerp(-2.6, 0.1 * Math.sin(time * 3), smooth(u)), 0); U.b.rotation.set(0, Math.sin(time * 1.5) * 0.4, Math.sin(time * 2.1) * 0.06);
  U.b.scale.set(1, lerp(0.4, 1, smooth(u)), 1);
  if (!t.up) { t.up = true; sfx('twinkle'); sfx('wail'); }
  if (Math.random() < (u < 1 ? 1 : 0.4) * FR) addPart(x + rnd(-0.4, 0.4), rnd(0.2, 2.2) * u, zc + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(0.3, 1.2), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([YV.star, YV.star2, YV.dew]), rnd(0.05, 0.1), -1, true);
};

// ---- the boss: KÖK BOZ AT. A huge blue-grey stallion with a mane and tail of starlight, star-iron hooves, a broken iron tether chain
// hanging from its neck, gold eyes; it gallops beside the road
const KB = { s: 1.55 };
function kbPart(key, fn, shadow) { return makeModel(cached('kb:' + key, () => { const m = new MB(); fn(m); return m.done(); }), shadow !== false, MAT.vcOb); }
function kbBuild() {
  const root = new THREE.Group(), R = { root };
  const body = new THREE.Group(); body.scale.setScalar(KB.s); root.add(body); R.body = body;
  // built facing +z; the root turns it to run with the hero
  body.add(kbPart('torso', (m) => {
    m.sph(YV.horse, 0, 2.2, 0, 0.62, 0.66, 1.35).sph(YV.horse, 0, 2.3, 0.85, 0.62, 0.7, 0.62).sph(YV.horse2, 0, 2.25, -0.85, 0.6, 0.62, 0.6);
    m.sph(YV.horse3, 0, 1.85, 0.2, 0.5, 0.35, 0.9);
    for (let k = 0; k < 7; k++) m.sph(YV.horse3, (hash(k + 6900) - 0.5) * 1.0, 2.2 + (hash(k + 6901) - 0.5) * 0.8, (hash(k + 6902) - 0.5) * 2.2, 0.14, 0.1, 0.14);
    m.box(YV.red, 0, 2.86, 0.1, 1.0, 0.06, 0.8).box(YV.ochre, 0, 2.87, 0.1, 1.06, 0.04, 0.1).box(YV.blue, 0, 2.6, 0.1, 1.26, 0.5, 0.06);
  }));
  const neck = new THREE.Group(); neck.position.set(0, 2.6, 1.15); body.add(neck); R.neck = neck;
  neck.add(kbPart('neck', (m) => {
    m.beam(YV.horse, [0, 0, 0], [0, 1.0, 0.55], 0.36).sph(YV.horse, 0, 0.1, 0.05, 0.42, 0.5, 0.42);
    for (let k = 0; k < 7; k++) m.glow(G.cone8, k & 1 ? YV.mane : YV.star, 0, 0.15 + k * 0.15, -0.18 + k * 0.08, 0.1, 0.5, 0.06, -0.9, 0, 0);
    m.cyl(8, YV.iron, 0, 0.45, 0.25, 0.4, 0.12, -0.5, 0, 0);
  }));
  const head = new THREE.Group(); head.position.set(0, 1.0, 0.6); neck.add(head); R.head = head;
  head.add(kbPart('head', (m) => {
    m.sph(YV.horse, 0, 0.1, 0.1, 0.3, 0.32, 0.38).box(YV.horse, 0, -0.08, 0.55, 0.32, 0.34, 0.7, 0.35, 0, 0, 0.1).box(YV.horse3, 0, -0.18, 0.86, 0.3, 0.26, 0.2, 0.35, 0, 0);
    for (const s of [-1, 1]) { m.gsph(YV.eye, s * 0.17, 0.1, 0.32, 0.06); m.cone(5, YV.horse2, s * 0.12, 0.42, 0.0, 0.07, 0.24, 0, 0, -s * 0.15); m.box(0x14121c, s * 0.09, -0.24, 0.97, 0.05, 0.05, 0.02); }
    m.box(YV.ochre, 0, 0.0, 0.5, 0.36, 0.05, 0.05).box(YV.ochre, 0, -0.2, 0.7, 0.36, 0.05, 0.05).gsph(YV.star2, 0, 0.18, 0.4, 0.05);
    for (let k = 0; k < 3; k++) m.glow(G.cone8, YV.mane, 0, 0.3, 0.1 - k * 0.12, 0.08, 0.35, 0.05, -0.4, 0, 0);
  }));
  const leg = (x, z, key, hind) => {
    const hip = new THREE.Group(); hip.position.set(x, 1.85, z); body.add(hip);
    hip.add(kbPart(key + 'U', (m) => { m.beam(hind ? YV.horse2 : YV.horse, [0, 0.15, 0], [0, -0.75, hind ? -0.12 : 0.05], 0.2).sph(hind ? YV.horse2 : YV.horse, 0, 0.05, 0, 0.3, 0.35, 0.35); }));
    const knee = new THREE.Group(); knee.position.set(0, -0.78, hind ? -0.12 : 0.05); hip.add(knee);
    knee.add(kbPart(key + 'L', (m) => { m.beam(YV.horse2, [0, 0, 0], [0, -0.85, 0], 0.11).cyl(8, YV.horse3, 0, -0.72, 0, 0.13, 0.18).cyl(8, YV.hoof, 0, -0.93, 0.02, 0.15, 0.14).gbox(YV.star, 0, -0.98, 0.1, 0.22, 0.03, 0.06); }));
    return { hip, knee };
  };
  R.legs = [leg(-0.34, 0.95, 'fl', false), leg(0.34, 0.95, 'fr', false), leg(-0.34, -0.95, 'bl', true), leg(0.34, -0.95, 'br', true)];
  const tail = new THREE.Group(); tail.position.set(0, 2.55, -1.4); body.add(tail); R.tail = tail;
  tail.add(kbPart('tail', (m) => { for (let k = 0; k < 6; k++) m.glow(G.cone8, k & 1 ? YV.mane : YV.star, (k - 2.5) * 0.04, -0.3 - k * 0.18, -0.25 - k * 0.1, 0.12 - k * 0.01, 0.6, 0.08, 2.4 - k * 0.1, 0, 0); m.sph(YV.horse2, 0, 0, 0, 0.16, 0.16, 0.2); }, false));
  // the broken tether chain, hanging from the collar (swung at head height in the slide attack)
  const chain = new THREE.Group(); chain.position.set(0, 0.45, 0.25); neck.add(chain); R.chain = chain;
  chain.add(kbPart('chain', (m) => { for (let k = 0; k < 9; k++) m.geo(G.torus || G.ring, YV.iron2, 0, -0.12 - k * 0.15, 0.05, 0.08, 0.08, 0.08, k & 1 ? PI / 2 : 0, PI / 2, 0, 0, true); m.oct(YV.iron, 0, -1.5, 0.05, 0.14, 0.2, 0.14, 0, 0, 0); }));
  R.rock = litObj('kb:rock', (m) => { m.oct(YV.iron, 0, -0.4, 0, 0.6, 0.8, 0.55, 0.3, 0.4, 0.1); m.glow(G.box, YV.star, 0, -0.4, 0.3, 0.06, 0.9, 0.06); }); R.rock.visible = false; root.add(R.rock);
  return R;
}
function kbWaveMB() { const m = new MB(); for (let i = 0; i < 18; i++) { const x = -6 + i * 0.72; m.glow(G.sph, i & 1 ? YV.star : YV.star2, x, 0.32, 0, 0.42, 0.55, 0.42).sph(YV.soil, x + 0.2, 0.08, -0.3, 0.45, 0.15, 0.35); } m.box(YV.soil, 0, 0.02, 0, 13, 0.04, 1.0); return m.done(); }
function kbLashMB() { const m = new MB(); for (let i = 0; i < 26; i++) { const x = -0.3 - i * 0.42; m.geo(G.torus || G.ring, YV.iron2, x, 0, 0, 0.16, 0.16, 0.16, i & 1 ? PI / 2 : 0, PI / 2, 0, 0, true); } m.glow(G.box, YV.star, -5.6, 0, 0, 11, 0.06, 0.06); return m.done(); }
Object.assign(OBK, {
  kb_rock: { t: 'wall', h1: 9, d: 1.6, hw: 1.05, nofit: true }, kb_wave: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, kb_lash: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  kb_wavevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, kb_lashvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['kb_wave', 'kb_lash'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { kb_rock: '↔ YILDIZ DEMİRİNDEN KAÇ', kb_wave: '↑ IŞIK HALKASINDAN ATLA', kb_lash: '↓ ZİNCİRİN ALTINDAN KAY' });
TRAP_OBJ.kb_rock = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('kb:rockL', (m) => { m.oct(YV.iron, 0, 0.6, 0, 0.9, 1.2, 0.85, 0.2, 0.3, 0.1).oct(YV.iron2, 0.5, 0.3, 0.4, 0.4, 0.5, 0.4, 0.4, 0, 0); m.sph(YV.soil, 0, 0.05, 0, 1.1, 0.12, 1.0); })); b.add(glowObj('kb:rockG', (m) => { m.glow(G.box, YV.star, 0, 0.7, 0.45, 0.06, 1.3, 0.06).glow(G.box, YV.star, -0.4, 0.6, 0.3, 0.05, 0.8, 0.05); })); g.userData.b = b; return g; };
TRAP_AN.kb_rock = (o, a) => k8FallAn(o, a, { fall: 16, dx: 9, y0: 12, dz: 6, trail: [YV.star, YV.star2, YV.dew], burst: [YV.star, YV.soil, YV.grass2, YV.iron2], snd: 'boulder', glowTrail: true });
TRAP_OBJ.kb_wavevis = () => { const g = new THREE.Group(), w = makeModel(cached('kb:wave', kbWaveMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.kb_wavevis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)) * (0.95 + 0.05 * Math.sin(time * 8)), 1);
  if (e > 0.05 && e < 1 && Math.random() < 0.8 * FR) addPart(s * (1 - e) * 10 - s * 6 + rnd(-1, 1), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), -s * rnd(0.5, 2), rnd(0.2, 1), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([YV.star, YV.star2, YV.dew]), rnd(0.08, 0.16), -2, true);
  if (!t.up && e > 0.3) { t.up = true; sfx('twinkle'); sfx('rumble'); addShake(1.5); }
};
TRAP_OBJ.kb_lashvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('kb:lash', kbLashMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.kb_lashvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 9) * 0.05);
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('neigh'); }
};
CRS.kokboz = {
  intro: 'KÖK BOZ AT KOŞUYOR!', outro: 'AT GÖĞE DÖNDÜ!',
  cry() { sfx('neigh'); sfx('gallop'); },
  sched(second) { return [['wall', 8], ['low', 11], ['high', 14], ['wall', 17], ['low', 20], ['high', 23]]; },
  build: kbBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('kb_rock', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'kb_wavevis' : 'kb_lashvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'kb_wave' : 'kb_lash', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = Math.min(crRel(d, U), 16), t = time;
    R.root.position.set(s * (ROAD_HALF + 3.6), 0, zOf(dist + rel));
    R.root.rotation.y = PI + s * 0.22;
    // the gallop: a four-beat cycle, the body rocking, the neck pumping
    const w = 9.5, ph = t * w;
    let rear = 0, stamp = 0, swing = 0;
    const thr = crAct(['kb_rock'], 26, 3), sw = crAct(['kb_lashvis'], 22, 6), wv = crAct(['kb_wavevis'], 22, 4);
    R.rock.visible = false;
    if (thr) {
      const a = (thr.z1 + thr.z2) / 2 - dist, k = clamp((thr.tr.aI + 26 - a) / 10, 0, 1); rear = smooth(k);
      if (a > thr.tr.aI + 16) { R.rock.visible = true; R.rock.position.set(-s * 0.6, lerp(4.5, 9.5, smooth(k)), lerp(-2.0, -2.6, k)); R.rock.rotation.set(t * 2, t * 1.5, 0); }
      if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('neigh'); }
    }
    if (wv) { const a = (wv.z1 + wv.z2) / 2 - dist; stamp = clamp((wv.tr.aS + 22 - a) / 8, 0, 1); }
    if (sw) { const a = (sw.z1 + sw.z2) / 2 - dist; swing = smooth(clamp((sw.tr.aS + 22 - a) / 12, 0, 1)); }
    const run = 1 - Math.max(rear, stamp * 0.6);
    R.body.position.y = Math.abs(Math.sin(ph)) * 0.18 * run + rear * 0.6;
    R.body.rotation.set(-0.55 * rear + 0.05 * Math.sin(ph * 2) * run + 0.2 * stamp * (1 - rear), 0, 0.04 * Math.sin(ph) * s);
    const P = [0, 0.5, 2.2, 2.7];
    R.legs.forEach((L, i) => {
      const g = Math.sin(ph + P[i]), front = i < 2;
      let hx = g * 0.75 * run, kx = (front ? -1 : 1) * Math.max(0, -Math.cos(ph + P[i])) * 0.9 * run;
      if (front) { hx += -1.2 * rear - 0.6 * stamp * (1 - stamp); kx += 1.3 * rear; }
      L.hip.rotation.x = hx; L.knee.rotation.x = kx;
    });
    R.neck.rotation.set(0.25 * Math.sin(ph * 2) * run - 0.4 * rear + 0.35 * stamp, s * 0.25 * swing, 0);
    R.head.rotation.set(0.2 - 0.3 * rear + 0.1 * Math.sin(ph * 2), s * (0.35 + 0.6 * swing), 0);
    R.tail.rotation.set(0.3 + 0.25 * Math.sin(ph * 1.5), 0.3 * Math.sin(ph), 0);
    R.chain.rotation.set(0.4 * Math.sin(ph * 2) * run, 0, s * 1.4 * swing);
    if (stamp > 0.6 && !wv.tr.st) { wv.tr.st = true; addShake(2); sfx('gallop'); }
    if (Math.random() < 0.6 * FR) addPart(R.root.position.x + rnd(-1, 1), rnd(0.1, 0.5), dist - R.root.position.z + rnd(-2, 2), rnd(-0.5, 0.5), rnd(0.3, 1.2), rnd(1, 3), rnd(0.4, 0.8), pick([YV.soil, YV.grass2, YV.grass]), rnd(0.08, 0.16), -3);
    if (Math.random() < 0.5 * FR) addPart(R.root.position.x + rnd(-0.5, 0.5), rnd(3, 5.5), dist - R.root.position.z + rnd(-3, 1), rnd(-0.3, 0.3), rnd(0.2, 0.8), rnd(0.5, 2), rnd(0.5, 1.0), pick([YV.star, YV.mane, YV.star2]), rnd(0.05, 0.1), 0, true);
    if (Math.random() < 0.025 * FR * 60 * dt && run > 0.8) sfx('gallop');
  }
};
FIN_HIT.kokboz = 'KÖK BOZ AT DİZ ÇÖKTÜ!';

// ---- the land's register
k8Reg(8, {
  name: 'YILDIZ VADİSİ', sign: 'wood', post: 'signpost', rune: '#ffe2a0',
  signs: ['YILDIZA BAKARAK YÜRÜ', 'DEMİR KAZIK KUZEYİ GÖSTERİR', 'ATLARI ÜRKÜTME', 'DÜŞEN YILDIZA DOKUNMA', 'KAF DAĞI ARKANDA', 'GECE UZUN, YOL KISA'],
  sec: { rhythm: 'BALBAL YOLU', yard: 'OTAĞ YERİ', trap: 'YILDIZ ÇUKURU', rest: 'ÇOBAN ATEŞİ' },
  theme: { sky: [[0x5a6aa8, 0xe8c8a8], [0x3a3070, 0xe89a80], [0x080a24, 0x1c1e48]], glow: 0xffc890, hemi: [[0xd8dcf0, 0x6a7860], [0x4a4c8a, 0x1a1e2c]], sun: [0xfff0d0, 0xffa070, 0xb0b8e8], far: [[0x8a92b0, 0x6a7290], [0x262a4a, 0x30345a]], neb: [0, 0.12], clouds: [0xe8e4f4, 0x3a3c64] },
  light: (N, elev, p) => ({ sunI: p < 0.5 ? (0.3 + 0.5 * elev) * 0.72 : Math.max(0.4 * elev, 0.2 + 0.22 * N), hemiI: lerp(0.6, 0.56, N), fogN: lerp(18, 15, N), fogF: lerp(150, 125, N), roadE: 0.2 + 0.6 * N }),
  grade: [0.86, 0.88, 1.1, 1.06, 1.0, 0.94], tun: [0x6e6a60, 0x56524a, 0xffe2a0, 0x5e6e52], wcard: ['#f4f0ff', '#ffe2a0', '#8a94a8'], cloud: [0xe8e4f4, 0.8], dust: [0xa4b090, 0x7a8a6a],
  amb: [0x7a8a6a, 0x5e6e52, 0xd8e4f0, 0xffe2a0], nose: [0.05, 0.6],
  low: ['yv_slab', 'yv_sled', 'yv_crater', 'yv_shards', 'yv_slab', 'yv_sled'], high: ['yv_gate', 'yv_rope'], small: ['yv_bowl', 'yv_tuft'], roofLow: ['yv_shards', 'yv_sled'], roofHigh: ['yv_gate', 'yv_rope'],
  colt: { wall: YV.slate2, floor: YV.iron, film: YV.soil, glow: YV.star, beam: YV.wood2, rim: YV.slate, chunk: [YV.slate, YV.slate2, YV.stone], nail: YV.iron2, spot: YV.slate3,
    dust: [YV.grass, YV.grass2, YV.stone], chips: [YV.slate, YV.stone2, YV.iron2], splash: [YV.dew, YV.grass3, YV.star], snd: 'sand', y: -1.4 },
  slots: [[300, 'kokboz']], minion: ['mn_wisp', 24], trap: { G: 'yv_spring', Y: 'yv_swlamp', O: 'yv_roll' }, row: ['yv_slab', 'yv_rope'],
  patterns: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'], [0, 'c..', 'c..', '...', '.O.', '...', '...'], [0, '...', 'X.c', 'X.c', 'X..', '...', '...'], [0, '...', '.E.', '...', '...', 'c.c', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'], [1, '...', 'G.G', '...', '...', '.c.', '.c.'], [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'], [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'], [1, '...', 'W..', '...', '...', '.c.', '...'], [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'], [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'], [2, '...', 'YYY', '...', '...', 'O..', '...', '...'], [2, '...', 'w..', '...', '...', 'G.G', '...', '...'], [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'], [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'], [3, '...', 'W..', '...', '...', 'w..', '...', '...', '.G.', '...'], [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
  ],
  // a slow steppe song in a minor mode, the lead like an open-throated fiddle over a drone
  song: { bpm: 104, style: 'desert', lead: ['A4 - - . C5 . D5 . E5 - - . D5 . C5 .', 'D5 . E5 . G5 - - . E5 . D5 . C5 . A4 .', 'C5 - - . D5 . E5 . A5 - - . G5 . E5 .', 'G5 . E5 . D5 - - . C5 . D5 . E5 . . .', 'E5 - - . G5 . A5 . C6 - - . A5 . G5 .', 'A5 . G5 . E5 . D5 . E5 - - . . . . .', 'D5 . C5 . A4 . C5 . D5 - - . E5 . D5 .', 'C5 - - . A4 - - . A4 . . . . . . .'],
    bass: ['A1', 'A1', 'F2', 'G2', 'C2', 'A1', 'D2', 'A1'], chords: ['A3 C4 E4', 'A3 D4 E4', 'F3 A3 C4', 'G3 B3 D4', 'C3 E3 G3', 'A3 C4 E4', 'D3 F3 A3', 'A3 C4 E4'] },
  event: null, under: false,
  roadTex: () => yvRoadPair()[0], roadEmit: () => yvRoadPair()[1], groundTex: yvGround, far: yvFar, farBands: [[300, 55, -20], [440, 170, -48]],
  tile: yvTile, prop: yvProp, back: yvBack, farProp: yvFarProp, props: YV_PROPS, block: yvBlock, ramp: yvRamp, step: yvStep
});
// sky life over the valley: cranes by day, bats and a slow owl at night
EV_LIST.push({ w: 4, c: () => !NIGHT && curTheme === 8, f: EV_LIST[0].f }, { w: 3, c: () => NIGHT && curTheme === 8, f: EV_LIST[1].f });

/* ---- the ninth land in the loop and the story ----
   Every loop of nine lands: the first eight in their shuffled order, Yıldız Vadisi always last (it lies behind the desert, at the foot of
   Kaf Dağı, which rises over it). The story's ninth chapter opens; the endings come after it. */
function loopOrder(L) { const a = loopOrder__v15d(L); return a.length === 9 ? a : (RUN8.orders[L] = [...a, 8]); }
function worldTheme(w) { w = Math.max(0, Math.floor(w)); return loopOrder(Math.floor(w / NTH))[w % NTH]; }
function stLore(ch) { if (stTheme(ch) === 8) { const p = BOOK_STORY.find((b) => b.bit === 10); return p ? p.s.toLocaleUpperCase('tr-TR') : ''; } return stLore__v15d(ch); }
BOOK_STORY.splice(BOOK_STORY.findIndex((b) => b.bit === 8), 0, { t: 'Yıldız Vadisi', bit: 10, s: 'Kumun bittiği yerde yol bir geçitten aşağı iner ve Kaf Dağı\'nın eteğinde gizli bir vadi açılır. Eskiler buraya Yıldız Vadisi der, çünkü çok önce gökten bir yıldız buraya düşmüş. Düştüğü yerde hâlâ sıcak bir çukur var ve otların arasından yıldız demiri parlar. Taş balballar ellerinde kaplarla yolu bekler, keçe otağlardan duman yükselir, çobanlar ateş başında Demir Kazık\'ın hikâyesini anlatır. Göğün ortasındaki o çakılı yıldıza iki at bağlıymış, biri ak boz, biri kök boz. Kök Boz At bir gece ipini koparıp yeryüzüne inmiş ve o günden beri vadide koşuyor. Onu durduran, Kaf Dağı\'nın yolunu bulur.' });
ENC_BOSS.push('kokboz');   // at the end: the saved bits of the others keep their meaning
BOSS_BIT.kokboz = 9;   // KÖK BOZ AT counts toward DEV AVCISI and DESTAN (any nine of the ten)
ENC_BOSS_TX.kokboz = "DEMİR KAZIK'A BAĞLI İKİ ATTAN BİRİ, İPİNİ KOPARIP YERE İNMİŞ. YELESİ YILDIZ IŞIĞI, NALLARI YILDIZ DEMİRİ. YAN YANA KOŞAR, ŞAHLANIP DEMİR FIRLATIR, KOPUK ZİNCİRİNİ SAVURUR.";
ST_BOSS_NAME.kokboz = 'KÖK BOZ AT';
// its cave, its rope road and its chaser
CAVE_EXTRA[8] = 'sand';
ROPE_NAME[8] = 'YILDIZ İPİ';
ROPE_LOOK[8] = { c: 0x6a7488, c2: 0x4a5266, dec: 'glow', dc: 0xffe2a0, dc2: 0xfff6dc };
CHASE[8] = { name: 'GECE TİNİ', cols: [[0.05, 0.05, 0.14], [0.1, 0.1, 0.24], [0.2, 0.2, 0.38]], spark: [1, 0.9, 0.6], sr: 0.08, eye: 0xffd070, spin: 0.7, sq: [1.5, 0.75, 0.6] };

// the loop's last land belongs to the shadow twin: no phoenix flight and no turning cave there in endless runs until it has come
function ankaPlan(z0, nb) { const w = Math.floor(z0 / WORLD_LEN); if (!stOn() && glLoopEnd(w) && !GLP.done.has(w)) return false; return ankaPlan__v15d(z0, nb); }
function realmPlan(z0, nb, w, free) { if (!stOn() && glLoopEnd(w) && !GLP.done.has(w)) return false; return realmPlan__v15d(z0, nb, w, free); }
