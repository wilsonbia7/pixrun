/* ===== V8-G · Taklamakan Çölü. The last land of the loop: an old caravan road across the sand, paving stones half buried, wind ripples and
   camel tracks; dunes on both sides, mud-brick beacon towers and ruined walls, gnarled desert poplars, tamarisk, camel bones bleached
   white, wells, cairns hung with cloth; far off the eroded yardangs, a mirage lake shimmering on the horizon, and at the end of the desert
   Kaf Dağı. Floor rule: dark swirling sand is quicksand (the pit); pale packed sand holds. Boss: the Kum Cini, a giant of whirling sand
   and sandstone rising from a dune beside the road: it hurls a sandstone boulder into a red-marked lane (change lanes), sends a wave of
   sand across the road (jump) and lashes a stream of sand at head height (slide). Big event: a sandstorm (KUM FIRTINASI!): whirlwinds
   slide into marked lanes and drifts of sand pour across, each leaving one lane clear. Small enemy: a sand djinn, a wraith of whirling
   sand with ember eyes, rises in a lane (E, change lanes). Turkic folklore: the cin of the desert; nothing of any one religion.
   ASSET SLOT (Taklamakan): TK colours, tkRoadPair / tkGround / tkFar canvases, tkTile, K8_PROP k8_t*, NEW_OB tk_*, tkBlock, CRS.kumcin ===== */
const TK = { sand: 0xe8cc94, sand2: 0xd4b47a, sand3: 0xb8945c, sandD: 0x8a6a40, brick: 0xb07a4a, brick2: 0x8a5a36, brick3: 0x6a4228, wood: 0x8a6440, wood2: 0x5a3e26,
  cloth: 0xc0503a, cloth2: 0x2a8aa0, cloth3: 0xe8b848, bone: 0xece0c8, bone2: 0xc8b898, olive: 0x7a7a48, olive2: 0x5a5a34, rose: 0xc88878, rock: 0x9a7a5a, rock2: 0x7a5e44,
  djinn: 0xe0a050, djinn2: 0xb07a38, djinn3: 0x7a5228, eye: 0xffb030, quick: 0x6a4a2a, lamp: 0xffc070, tile: 0x3aa0b0 };
Object.assign(SFX, {
  sand() { noise(0.9, { type: 'bandpass', freq: 2600, freq2: 900, q: 1.5, vol: 0.12 }); tone(180, 0.5, { type: 'sine', vol: 0.05, slide: 90 }); }
});

// ---- textures: a caravan road of packed sand over old paving, wind ripples, camel tracks; dunes on the shoulders
let TK_RD = null;
function tkRoadPair() {
  if (TK_RD) return TK_RD;
  const [c, g] = makeCanvas(RW, RH), [ce, e] = makeCanvas(RW, RH), r = mulberry32(5501), spans = laneSpans();
  g.fillStyle = '#d8bc88'; g.fillRect(0, 0, RW, RH); e.fillStyle = '#000'; e.fillRect(0, 0, RW, RH);
  blotches(g, RW, RH, r, 60, [[226, 202, 150], [200, 172, 122], [236, 216, 170]], 20, 80, 0.5);
  for (const [a, b] of [[0, spans[0][0] - 4], [spans[2][1] + 4, RW]]) {
    g.save(); g.translate(a, 0);
    g.fillStyle = '#e4c890'; g.fillRect(0, 0, b - a, RH);
    for (let y = 0; y < RH; y += 9) { g.strokeStyle = 'rgba(170,136,86,0.45)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= b - a; x += 4) g.lineTo(x, y + Math.sin(x * 0.12 + y * 0.03) * 3); g.stroke(); g.strokeStyle = 'rgba(250,236,200,0.6)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= b - a; x += 4) g.lineTo(x, y - 2 + Math.sin(x * 0.12 + y * 0.03) * 3); g.stroke(); }
    for (let i = 0; i < 8; i++) { const x = r() * (b - a), y = r() * RH; g.fillStyle = '#7a5e44'; g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 3 + r() * 4, 0, 0, PI * 2); g.fill(); }
    g.restore();
  }
  // between the lanes: a line of old kerb stones, half buried, sand drifted against them
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
    g.fillStyle = '#c8a870'; g.fillRect(a - 2, 0, b - a + 4, RH);
    for (let y = 0; y < RH; y += 14 + r() * 22) { const h = 8 + r() * 14, w = b - a - 2; if (r() < 0.35) continue; g.fillStyle = r() < 0.5 ? '#a08868' : '#8e7658'; g.fillRect(a + 1, y, w, h); g.fillStyle = 'rgba(240,220,176,0.7)'; g.fillRect(a + 1, y + h - 3, w, 3); g.fillStyle = 'rgba(80,60,40,0.4)'; g.fillRect(a + 1, y, w, 1.5); }
  }
  // each lane: patches of old paving where the wind swept the sand away (small worn stones in uneven rows, sand blown back over their
  // edges), ripples across it, and a line of camel tracks
  spans.forEach(([a, b], li) => {
    const cx = (a + b) / 2;
    g.save(); g.beginPath(); g.rect(a, 0, b - a, RH); g.clip(); e.save(); e.beginPath(); e.rect(a, 0, b - a, RH); e.clip();
    for (let p = 0; p < 5; p++) {
      const py = (p + hash(li * 11 + p + 5510) * 0.5) * RH / 5, ph = RH / 5 * (0.35 + hash(p + li * 3 + 5511) * 0.3);
      for (let y = py, row = 0; y < py + ph; y += 20, row++) {
        let x = a - hash(row * 13 + p + li * 7 + 5512) * 14;
        while (x < b) { const w = 16 + hash(x * 3 + y + 5513) * 18, h = hash(x + y * 7 + 5514); g.fillStyle = rgbS([164 + h * 26, 140 + h * 20, 104 + h * 16]); g.fillRect(x + 1.5, y + 1.5, w - 3, 17); g.fillStyle = 'rgba(96,72,46,0.45)'; g.fillRect(x + 1.5, y + 16.5, w - 3, 2); g.fillStyle = 'rgba(236,216,172,0.35)'; g.fillRect(x + 2, y + 2, w - 5, 2); x += w; }
      }
      for (let k = 0; k < 9; k++) { const x = a + r() * (b - a), y = py + (k < 4 ? (k & 1 ? -0.05 : 1.05) * ph : r() * ph), rad = 18 + r() * 34, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(216,188,136,0.9)'); gr.addColorStop(1, 'rgba(216,188,136,0)'); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    }
    for (let y = 0; y < RH; y += 11) { g.strokeStyle = 'rgba(176,144,96,0.3)'; g.lineWidth = 1.5; g.beginPath(); for (let x = a; x <= b; x += 4) g.lineTo(x, y + Math.sin(x * 0.1 + y * 0.05 + li) * 2.5); g.stroke(); }
    for (let i = 0; i < 18; i++) { const x = cx + (i & 1 ? 9 : -9) + (r() - 0.5) * 4, y = i * RH / 18 + r() * 8; g.fillStyle = 'rgba(150,118,76,0.55)'; g.beginPath(); g.ellipse(x - 2, y, 3, 6, 0, 0, PI * 2); g.ellipse(x + 3, y, 3, 6, 0, 0, PI * 2); g.fill(); }
    g.restore(); e.restore();
  });
  grain(g, RW, RH, 5503, 0.16);
  return (TK_RD = [c, ce]);
}
function tkGround() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(5504);
  g.fillStyle = '#e0c48c'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 44, [[230, 206, 156], [210, 182, 130], [238, 220, 176], [200, 170, 120]], 30, 110, 0.55);
  for (let y = 0; y < GS; y += 10) { g.strokeStyle = 'rgba(176,140,90,0.35)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= GS; x += 4) g.lineTo(x, y + Math.sin((x / GS) * PI * 8 + y * 0.05) * 4); g.stroke(); g.strokeStyle = 'rgba(250,236,200,0.45)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= GS; x += 4) g.lineTo(x, y - 2 + Math.sin((x / GS) * PI * 8 + y * 0.05) * 4); g.stroke(); }
  pebbles(g, GS, GS, r, 40, [[150, 116, 80], [120, 94, 66], [180, 150, 110]], 1.5, 4, true);
  grain(g, GS, GS, 5505, 0.18);
  return c;
}
function tkFar() {
  // in front: dunes, long smooth crests, the lit face pale and the lee face shaded; behind: the hazy wall of mountains at the desert's edge
  const dunes = (() => {
    const w = 1024, h = 100, n = vnoise(5506), top = new Float32Array(w), lee = new Uint8Array(w);
    for (let i = 0; i < w; i++) { const p = (i / w) * PI * 2; top[i] = h * (0.2 + 0.14 * Math.abs(Math.sin(p * 5 + n(i / 80, 1) * 2)) + 0.1 * n(i / 40, 3) + 0.03 * n(i / 9, 5)); }
    for (let i = 0; i < w; i++) lee[i] = top[(i + 1) % w] > top[i] ? 1 : 0;
    return rgbCanvas(w, h, (x, y) => { const xi = Math.floor(x), d = h - y; if (d > top[xi]) return null; return lee[xi] && top[xi] - d < 18 ? [196, 186, 176] : [255, 255, 255]; });
  })();
  const range = (() => {
    const w = 1024, h = 150, n = vnoise(5507), top = new Float32Array(w);
    for (let i = 0; i < w; i++) top[i] = h * (0.3 + 0.3 * n(i / 90, 2) + 0.15 * n(i / 23, 5) + 0.05 * n(i / 6, 9));
    return rgbCanvas(w, h, (x, y) => { const xi = Math.floor(x), d = h - y; if (d > top[xi]) return null; return top[xi] - d < 6 && top[xi] > h * 0.6 ? [255, 255, 255] : [226, 220, 230]; });
  })();
  return [dunes, range];
}

// ---- the 25 m tile: a low bank of drifted sand, tamarisk, stones, poplar stumps, bones, broken bricks; far dunes
function tkTile(v) {
  const r = mulberry32(5600 + v * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(v, 3.2, 9, 0.06), (x) => (Math.abs(x) < 6 ? 0.85 : 1));
  for (const s of [-1, 1]) {
    for (let z = -0.6; z > -TILE; z -= 1.3) { const h = 0.14 + r() * 0.14; m.sph(r() < 0.5 ? TK.sand : TK.sand2, s * (4.75 + r() * 0.15), h * 0.3, z, 0.55 + r() * 0.2, h, 0.8); }
    for (let i = 0; i < 4; i++) { const x = s * (5.4 + r() * 9), z = -r() * TILE, k = 0.5 + r() * 0.6; for (let j = 0; j < 6; j++) m.cone(5, j & 1 ? TK.olive : TK.rose, x + (r() - 0.5) * 0.4 * k, 0.4 * k, z + (r() - 0.5) * 0.4 * k, 0.12 * k, 0.9 * k, (r() - 0.5) * 0.6, 0, (r() - 0.5) * 0.6); m.sph(TK.sand2, x, 0.05, z, 0.5 * k, 0.12, 0.5 * k); }
    for (let i = 0; i < 5; i++) m.rock(5650 + v * 40 + i + (s > 0 ? 20 : 0), i & 1 ? TK.rock : TK.rock2, s * (5.4 + r() * 11), -0.02, -r() * TILE, 0.2 + r() * 0.4, 0.15 + r() * 0.3, 0.2 + r() * 0.4, false, 0.4);
    if (r() < 0.5) { const x = s * (6 + r() * 8), z = -r() * TILE, h = 0.6 + r() * 1.2; m.cyl(6, TK.wood2, x, h / 2, z, 0.18, h, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3).beam(TK.wood2, [x, h * 0.8, z], [x + s * 0.6, h + 0.4, z + 0.2], 0.08); }
    for (let i = 0; i < 3; i++) { const x = s * (5.6 + r() * 9), z = -r() * TILE, a = r() * 3; m.box(TK.bone, x, 0.04, z, 0.6, 0.05, 0.07, 0, a, 0).box(TK.bone2, x + 0.15, 0.04, z + 0.1, 0.4, 0.05, 0.06, 0, a + 1.2, 0); }
    for (let i = 0; i < 4; i++) m.box(i & 1 ? TK.brick : TK.brick2, s * (5.2 + r() * 6), 0.06, -r() * TILE, 0.32, 0.12, 0.18, 0, r() * 3, (r() - 0.5) * 0.3);
    for (let i = 0; i < 3; i++) { const x = s * (18 + r() * 16), z = -r() * TILE, k = 2 + r() * 2.5; B.sph(i & 1 ? TK.sand : TK.sand2, x, 0, z, k * 2.2, k, k * 1.6); }
  }
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

// ---- props
const TK_PROPS = {
  k8_tlamp: kpB((m) => {   // a caravan lantern on a pole, a strip of cloth tied below it
    m.cyl(6, TK.wood2, 0, 1.25, 0, 0.08, 2.5).box(TK.wood2, 0.3, 2.35, 0, 0.7, 0.07, 0.07);
    m.cyl(8, TK.brick3, 0.55, 2.15, 0, 0.1, 0.06).cyl(8, TK.brick3, 0.55, 1.75, 0, 0.13, 0.06).cone(8, TK.brick3, 0.55, 2.25, 0, 0.14, 0.14);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2; m.box(TK.brick3, 0.55 + Math.cos(a) * 0.12, 1.95, Math.sin(a) * 0.12, 0.02, 0.38, 0.02); }
    m.glow(G.cyl8, TK.lamp, 0.55, 1.95, 0, 0.1, 0.34, 0.1).gsph(0xfff0c0, 0.55, 1.95, 0, 0.06);
    m.box(TK.cloth2, 0.02, 2.0, 0.08, 0.04, 0.5, 0.02, 0, 0, 0.1).box(TK.cloth, -0.02, 1.95, 0.09, 0.04, 0.42, 0.02, 0, 0, -0.15);
    m.sph(TK.sand2, 0, 0.06, 0, 0.4, 0.12, 0.4);
  }),
  k8_ttower: kpB((m) => {   // a mud-brick beacon tower, tapered, poplar beams sticking out of it, a platform at the top
    m.tcyl(8, TK.brick, 0, 3.2, 0, 1.3, 6.4).box(TK.brick2, 0, 6.5, 0, 2.0, 0.3, 2.0).box(TK.brick, 0, 6.9, 0, 1.8, 0.5, 1.8);
    for (let y = 1.2; y < 6; y += 1.1) for (let k = 0; k < 4; k++) { const a = k * PI / 2 + y; m.box(TK.wood2, Math.cos(a) * 1.1, y, Math.sin(a) * 1.1, 0.5, 0.08, 0.08, 0, -a, 0); }
    for (let y = 0.6; y < 6.2; y += 0.55) m.cyl(8, TK.brick2, 0, y, 0, 1.32 - y * 0.06, 0.04);
    m.box(TK.brick3, 0, 1.0, 1.0, 0.6, 1.0, 0.3).rock(5700, TK.brick2, 1.2, 0, 0.6, 0.6, 0.4, 0.6, false, 0.4).sph(TK.sand, 0.4, 0.1, 0.9, 1.4, 0.5, 1.0);
  }),
  k8_tpoplar: kpB((m) => {   // a gnarled desert poplar, half dead, a few golden leaves left
    m.cyl(6, TK.wood2, 0, 0.9, 0, 0.3, 1.8, 0, 0, 0.08).beam(TK.wood2, [0.05, 1.7, 0], [0.8, 2.8, 0.2], 0.2).beam(TK.wood2, [0.05, 1.7, 0], [-0.7, 2.6, -0.3], 0.18).beam(TK.wood, [0.8, 2.8, 0.2], [1.3, 3.3, 0], 0.1).beam(TK.wood, [-0.7, 2.6, -0.3], [-1.0, 3.2, 0.2], 0.09);
    for (const [x, y, z] of [[1.2, 3.3, 0.05], [-0.95, 3.2, 0.15], [0.3, 3.0, 0.4]]) m.sph(TK.cloth3, x, y, z, 0.5, 0.32, 0.45).sph(TK.olive, x + 0.15, y - 0.1, z - 0.1, 0.3, 0.2, 0.3);
    m.sph(TK.sand, 0, 0.1, 0, 0.8, 0.25, 0.8);
  }),
  k8_tbush: kpB((m) => { for (let j = 0; j < 9; j++) { const a = j * 0.7; m.cone(5, j % 3 ? TK.olive : TK.rose, Math.cos(a) * 0.25, 0.45, Math.sin(a) * 0.25, 0.14, 1.0, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); } m.sph(TK.sand2, 0, 0.06, 0, 0.7, 0.16, 0.7); }),
  k8_tbones: kpB((m) => {   // the bleached bones of a camel
    m.box(TK.bone2, 0, 0.2, 0, 0.18, 0.16, 1.8, 0, 0, 0.05);
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) m.beam(TK.bone, [0, 0.25, -0.6 + k * 0.2], [s * 0.45, 0.02, -0.6 + k * 0.2 + 0.05], 0.04);
    m.beam(TK.bone2, [0, 0.25, 0.9], [0.2, 0.55, 1.5], 0.08).box(TK.bone, 0.25, 0.55, 1.75, 0.2, 0.18, 0.45, 0.3, 0, 0).box(0x3a2a1a, 0.18, 0.6, 1.72, 0.05, 0.06, 0.06);
    for (let k = 0; k < 4; k++) m.box(TK.bone2, (k - 1.5) * 0.4, 0.04, -1.3 + (k & 1) * 0.3, 0.7, 0.06, 0.06, 0, k, 0);
  }),
  k8_twall: kpB((m) => {   // a ruined mud-brick wall, rows of brick showing where the plaster fell away
    const H = [2.2, 2.8, 1.8, 1.2, 2.4]; H.forEach((h, k) => { const x = (k - 2) * 1.0; m.box(k & 1 ? TK.brick : TK.brick2, x, h / 2, 0, 1.02, h, 0.6, 0, 0, (k - 2) * 0.01); m.box(TK.sand2, x, h + 0.04, 0, 0.9, 0.08, 0.5); for (let y = 0.3; y < h; y += 0.3) m.box(TK.brick3, x, y, 0.305, 0.98, 0.03, 0.01); });
    m.box(TK.wood2, 0, 1.6, 0.0, 4.6, 0.1, 0.12).sph(TK.sand, -1.6, 0.1, 0.6, 1.4, 0.5, 0.7).sph(TK.sand, 1.0, 0.1, -0.6, 1.2, 0.4, 0.6);
    for (let k = 0; k < 5; k++) m.box(k & 1 ? TK.brick : TK.brick3, -1.8 + k * 0.8, 0.08, 0.7 + (k & 1) * 0.2, 0.32, 0.14, 0.18, 0, k, 0.1);
  }),
  k8_twell: kpB((m) => {   // a well: a ring of mud brick, a wooden frame, a bucket on a rope
    m.cyl(12, TK.brick, 0, 0.35, 0, 0.8, 0.7).cyl(12, 0x2a1e14, 0, 0.71, 0, 0.62, 0.02).cyl(12, TK.brick2, 0, 0.72, 0, 0.84, 0.08);
    for (const s of [-1, 1]) m.cyl(6, TK.wood2, s * 0.85, 1.0, 0, 0.07, 2.0);
    m.cylX(6, TK.wood, 0, 1.95, 0, 0.08, 1.9).beam(TK.cloth3, [0.1, 1.9, 0], [0.1, 1.2, 0], 0.015).cyl(8, TK.wood, 0.1, 1.1, 0, 0.14, 0.22);
    m.sph(TK.sand, 0, 0.05, 0, 1.3, 0.2, 1.3);
  }),
  k8_tcamel: kpB((m) => {   // a camel kneeling in the sand with its load
    m.sph(TK.sand3, 0, 0.55, 0, 0.55, 0.45, 1.0).sph(TK.sand3, 0, 1.0, -0.1, 0.4, 0.4, 0.45).box(TK.sand3, 0, 0.25, 0, 0.9, 0.3, 1.6);
    m.beam(TK.sand3, [0, 0.8, 0.8], [0, 1.6, 1.3], 0.22).sph(TK.sand3, 0, 1.65, 1.5, 0.18, 0.18, 0.32).box(0x3a2a1a, 0.09, 1.72, 1.55, 0.03, 0.04, 0.04).box(0x3a2a1a, -0.09, 1.72, 1.55, 0.03, 0.04, 0.04);
    for (const s of [-1, 1]) { m.box(TK.cloth, s * 0.5, 0.75, 0.0, 0.2, 0.55, 0.7).box(TK.cloth3, s * 0.52, 0.75, 0.0, 0.18, 0.12, 0.66); m.box(TK.sandD, s * 0.35, 0.1, 0.7, 0.2, 0.15, 0.5); }
    m.box(TK.cloth2, 0, 1.38, -0.1, 0.7, 0.1, 0.8).box(TK.wood2, 0, 1.45, -0.1, 0.5, 0.15, 0.2);
  }),
  k8_tovoo: kpB((m) => {   // a cairn of stones with a pole hung with cloth strips, left by the caravans
    for (let j = 0; j < 6; j++) m.rock(5710 + j, j & 1 ? TK.rock : TK.rock2, (hash(j + 5716) - 0.5) * 0.6, j * 0.18, (hash(j + 5717) - 0.5) * 0.6, 0.55 - j * 0.07, 0.25, 0.55 - j * 0.07, false, 0.4);
    m.cyl(6, TK.wood2, 0, 1.6, 0, 0.05, 2.4);
    for (let k = 0; k < 5; k++) m.beam([TK.cloth, TK.cloth2, TK.cloth3, TK.bone, TK.cloth2][k], [0, 2.7 - k * 0.12, 0], [0.9 - k * 0.1, 1.9 - k * 0.25, (k - 2) * 0.3], 0.02).box([TK.cloth, TK.cloth2, TK.cloth3, TK.bone, TK.cloth2][k], 0.45, 2.25 - k * 0.15, (k - 2) * 0.15, 0.06, 0.25, 0.02, 0, 0, 0.3);
  }),
  k8_tdune: kpB((m) => { m.sph(TK.sand, 0, 0, 0, 7, 3.2, 4.5).sph(TK.sand2, 2.4, 0, 1.6, 4, 2.2, 3).sph(TK.sand, -3, 0, -1, 4.5, 2.4, 3.4); }),
  k8_tmesa: kpB((m) => {   // yardangs: long ridges of eroded clay carved by the wind, flat tops, fluted sides
    for (let j = 0; j < 4; j++) { const x = (j - 1.5) * 6, h = 5 + hash(j + 5720) * 6, l = 10 + hash(j + 5721) * 8; m.box(j & 1 ? TK.brick : TK.sand3, x, h / 2, 0, 3.5, h, l, 0, 0.15 * (j - 1.5), 0); m.box(TK.sand2, x, h + 0.2, 0, 3.2, 0.4, l * 0.9, 0, 0.15 * (j - 1.5), 0); m.cone(6, TK.brick2, x + 1.2, h * 0.3, l * 0.3, 1.0, h * 0.6); }
  }),
  k8_tmirage: kpB((m) => {   // a mirage: a narrow sheet of pale light lying far out on the sand like water (seen edge-on, a shimmering line)
    m.glow(G.box, 0x9cc8d8, 0, 0.04, 0, 22, 0.06, 5).glow(G.box, 0xc4e4ee, 0, 0.08, 0, 14, 0.04, 2.4);
  })
};
TK_PROPS.k8_tlamp.pool = 0;
TK_PROPS.k8_tdune.noShadow = TK_PROPS.k8_tmesa.noShadow = TK_PROPS.k8_tmirage.noShadow = TK_PROPS.k8_ttower.noShadow = true;
function tkProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.14) return { n: 'k8_tlamp', x: s * (H0 + 1.3), gap: rnd(9, 14), ry: s > 0 ? PI : 0 };
  if (r < 0.24) return { n: 'k8_tbush', x: s * (H0 + rnd(1.8, 6)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  if (r < 0.34) return { n: 'k8_tpoplar', x: s * (H0 + rnd(3, 7)), gap: rnd(9, 15), ry: rnd(0, 6.28) };
  if (r < 0.42) return { n: 'k8_twall', x: s * (H0 + rnd(3.5, 7)), gap: rnd(12, 18), ry: (s > 0 ? PI / 2 : -PI / 2) + rnd(-0.3, 0.3) };
  if (r < 0.5) return { n: 'k8_tbones', x: s * (H0 + rnd(2, 5)), gap: rnd(10, 16), ry: rnd(0, 6.28) };
  if (r < 0.56) return { n: 'k8_ttower', x: s * (H0 + rnd(7, 11)), gap: rnd(20, 30), ry: rnd(0, 6.28) };
  if (r < 0.63) return { n: 'k8_twell', x: s * (H0 + rnd(2.5, 4)), gap: rnd(14, 22) };
  if (r < 0.71) return { n: 'k8_tcamel', x: s * (H0 + rnd(2.8, 5)), gap: rnd(12, 20), ry: (s > 0 ? -PI / 2 : PI / 2) + rnd(-0.6, 0.6) };
  if (r < 0.79) return { n: 'k8_tovoo', x: s * (H0 + rnd(2, 3.5)), gap: rnd(12, 18), ry: rnd(0, 6.28) };
  if (r < 0.92) return { n: 'k8_tbush', x: s * (H0 + rnd(2.5, 8)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  return { n: 'sign:7:' + rndi(0, 5), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function tkBack(z, side) { const q = Math.random(); if (q < 0.55) addProp({ n: 'k8_tdune', x: side * rnd(16, 26), ry: rnd(-0.4, 0.4) }, z, side, rnd(0.8, 1.3)); else if (q < 0.8) addProp({ n: 'k8_ttower', x: side * rnd(14, 22) }, z, side, rnd(1, 1.3)); else addProp({ n: 'k8_twall', x: side * rnd(12, 18), ry: rnd(0, 6.28) }, z, side, rnd(1.1, 1.5)); return rnd(9, 15); }
function tkFarProp(z, side) {
  const q = Math.random();
  if (q < 0.15) addProp({ n: 'k8_tmirage', x: side * rnd(52, 80), ry: rnd(-0.2, 0.2) }, z, side, 1);   // never wider than 22 m: it lies 41 m or more off the road
  else addProp({ n: q < 0.55 ? 'k8_tmesa' : 'k8_tdune', x: side * rnd(40, 75), ry: rnd(-0.5, 0.5) }, z, side, rnd(1.0, 1.8));
  return rnd(24, 46);
}

// ---- obstacles (fitted): big clay jars, caravan bundles, a low ruined wall (jump); a mud-brick arch, a beam hung with cloth (slide);
// a camel skull, a tuft of tamarisk (small); quicksand (the pit)
Object.assign(NEW_OB, {
  tk_jars() { const m = new MB(); for (let k = 0; k < 3; k++) { const x = (k - 1) * 0.75, h = 0.85 + (k & 1) * 0.12; m.sph(k & 1 ? TK.brick : TK.brick2, x, h * 0.5, 0, 0.36, h * 0.5, 0.36).cyl(8, TK.brick3, x, h + 0.02, 0, 0.16, 0.12).cyl(8, TK.cloth3, x, h * 0.55, 0, 0.37, 0.05); } m.box(TK.brick2, 1.0, 0.1, 0.35, 0.25, 0.1, 0.2, 0, 0.6, 0.4).box(TK.brick, 0.85, 0.07, 0.5, 0.18, 0.08, 0.14, 0, 1.2, 0.2); m.sph(TK.sand, 0, 0.05, 0, 1.3, 0.12, 0.6); return m.done(); },
  tk_bundle() { const m = new MB(); m.box(TK.cloth, -0.5, 0.35, 0, 1.0, 0.7, 0.8).box(TK.cloth3, -0.5, 0.35, 0.41, 0.9, 0.12, 0.02).box(TK.cloth2, 0.55, 0.3, 0.05, 0.9, 0.6, 0.75).box(TK.wood2, 0.55, 0.3, 0.43, 0.92, 0.05, 0.02); m.cylX(8, TK.sandD, 0, 0.82, -0.1, 0.18, 1.8).beam(TK.wood2, [-1.0, 0.0, 0.42], [1.0, 0.0, 0.42], 0.04); for (const x of [-0.5, 0.55]) m.beam(TK.wood2, [x, 0.7, 0.42], [x, 0.0, 0.42], 0.03); return m.done(); },
  tk_wall() { const m = new MB(); for (let k = 0; k < 4; k++) { const x = -0.84 + k * 0.56, h = 0.75 + hash(k + 5800) * 0.25; m.box(k & 1 ? TK.brick : TK.brick2, x, h / 2, 0, 0.58, h, 0.55); m.box(TK.sand2, x, h + 0.03, 0, 0.5, 0.06, 0.45); for (let y = 0.25; y < h; y += 0.25) m.box(TK.brick3, x, y, 0.28, 0.56, 0.025, 0.01); } m.sph(TK.sand, -0.6, 0.1, 0.4, 0.7, 0.3, 0.35); return m.done(); },
  tk_arch() { const m = new MB(); for (const s of [-1, 1]) { m.box(TK.brick, s * 1.12, 1.05, 0, 0.42, 2.1, 0.7, 0, 0, 0); for (let y = 0.3; y < 2.0; y += 0.3) m.box(TK.brick3, s * 1.12, y, 0.355, 0.4, 0.025, 0.01); } m.box(TK.brick2, 0, 1.7, 0, 2.7, 0.42, 0.72).box(TK.tile, 0, 1.7, 0.365, 2.3, 0.12, 0.01).box(TK.cloth3, 0, 1.6, 0.365, 2.3, 0.03, 0.01).box(TK.sand2, 0, 1.94, 0, 2.6, 0.08, 0.6); return m.done(); },
  tk_beam() { const m = new MB(); for (const s of [-1, 1]) m.cyl(6, TK.wood2, s * 1.12, 1.15, 0, 0.1, 2.3).cyl(6, TK.sand2, s * 1.12, 0.1, 0, 0.2, 0.2); m.cylX(6, TK.wood, 0, 1.72, 0, 0.1, 2.5); for (let k = 0; k < 5; k++) m.box([TK.cloth, TK.cloth2, TK.cloth3, TK.cloth, TK.cloth2][k], -0.8 + k * 0.4, 1.44, 0, 0.32, 0.5, 0.02, 0, 0, (k - 2) * 0.05); m.glow(G.cyl8, TK.lamp, 0.9, 1.45, 0.1, 0.07, 0.16, 0.07); return m.done(); },
  tk_skull() { const m = new MB(); m.box(TK.bone, 0, 0.14, 0, 0.24, 0.2, 0.5, 0.2, 0.4, 0).box(TK.bone2, 0.05, 0.1, 0.26, 0.16, 0.12, 0.2, 0.3, 0.4, 0).box(0x3a2a1a, -0.06, 0.2, 0.05, 0.05, 0.05, 0.05); m.sph(TK.sand, 0, 0.03, 0, 0.35, 0.06, 0.35); return m.done(); },
  tk_bush() { const m = new MB(); for (let j = 0; j < 7; j++) { const a = j * 0.9; m.cone(5, j % 3 ? TK.olive : TK.rose, Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12, 0.08, 0.45, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); } m.sph(TK.sand2, 0, 0.03, 0, 0.35, 0.07, 0.35); return m.done(); }
});
for (const k of ['tk_jars', 'tk_bundle', 'tk_wall', 'tk_arch', 'tk_beam', 'tk_skull', 'tk_bush']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  tk_jars: { t: 'low', h1: 1.0, d: 0.8, hw: 1.15 }, tk_bundle: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 }, tk_wall: { t: 'low', h1: 1.0, d: 0.7, hw: 1.15 },
  tk_quick: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, tk_arch: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15 }, tk_beam: { t: 'high', h0: 1.15, h1: 2.1, d: 0.6, hw: 1.15 },
  tk_skull: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }, tk_bush: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }
});
K8_PIT.tk_quick = k8PitB(TK.sand3, TK.quick, false, (rim, w, len) => {
  for (const s of [-1, 1]) rim.sph(TK.sand2, 0, 0.0, s * (len / 2 + 0.1), 1.25, 0.1, 0.3);
  for (const s of [-1, 1]) rim.box(TK.sand2, s * 1.12, 0.02, 0, 0.12, 0.05, len + 0.3);
}, (inn, w, len, dep) => { for (let i = 0; i < 4; i++) inn.cyl(16, i & 1 ? TK.sandD : TK.quick, 0, -dep + 0.49 + i * 0.005, 0, 0.95 - i * 0.22, 0.01); inn.box(TK.bone, 0.5, -dep + 0.5, 0.6, 0.4, 0.05, 0.06, 0, 0.6, 0); });
Object.assign(TRAP_HINT, { tk_quick: '↑ BATAK KUMDAN ATLA' });

// ---- blocks: a ruined caravanserai wall of mud brick, poplar beams, a band of turquoise tile, a dark doorway (parked); a train of
// covered caravan carts on big wooden wheels, lantern and driver's bench at the front (oncoming)
function tkBlock(mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (!mover) {
    segs(L - 0.1, 3.0, (zc, l, i, n) => {
      const z = zc - 0.05;
      m.box(i & 1 ? TK.brick : shade(TK.brick, 0.93), 0, H / 2, z, 2.3, H, l + 0.01);
      for (const s of [-1, 1]) {
        for (let y = 0.35; y < H; y += 0.35) m.box(TK.brick3, s * 1.155, y, z, 0.01, 0.03, l);
        m.box(TK.tile, s * 1.16, 2.5, z, 0.02, 0.22, l).box(TK.cloth3, s * 1.165, 2.38, z, 0.01, 0.04, l);
        for (let k = 0; k < Math.floor(l / 1.0); k++) m.box(TK.wood2, s * 1.2, 1.5, z - l / 2 + 0.5 + k * 1.0, 0.12, 0.1, 0.1);
        if (i % 2 === 0) m.box(0x2a1e14, s * 1.16, 1.0, z, 0.02, 1.2, 0.7).box(TK.brick2, s * 1.17, 1.65, z, 0.02, 0.12, 0.9);
      }
      m.box(TK.sand2, 0, H + 0.04, z, 2.2, 0.08, l - 0.05);
      for (let k = 0; k < 2; k++) m.sph(TK.sand, (hash(i * 7 + k + 5830) - 0.5) * 1.4, H + 0.06, z + (hash(i * 11 + k + 5831) - 0.5) * l * 0.7, 0.45, 0.12, 0.5);
    });
    m.box(TK.brick2, 0, H / 2, 0.03, 2.36, H + 0.04, 0.08);
    m.box(0x2a1e14, 0, 1.0, 0.08, 1.0, 2.0, 0.02).box(TK.wood2, 0, 2.05, 0.09, 1.3, 0.14, 0.04).box(TK.tile, 0, 2.6, 0.09, 2.0, 0.3, 0.02);
    for (let k = 0; k < 5; k++) m.box(k & 1 ? TK.cloth3 : TK.tile, -0.8 + k * 0.4, 2.6, 0.1, 0.2, 0.2, 0.02, 0, 0, PI / 4);
    m.sph(TK.sand, 0.9, 0.1, 0.3, 0.7, 0.4, 0.5);
  } else {
    segs(L - 0.6, 4.5, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      m.box(TK.wood, 0, 0.95, z, 2.2, 0.2, cl).box(TK.wood2, 0, 0.78, z, 1.9, 0.14, cl - 0.2);
      for (const s of [-1, 1]) for (const dz of [-cl * 0.3, cl * 0.3]) { m.geo(G.cyl16, TK.wood2, s * 1.05, 0.62, z + dz, 0.62, 0.14, 0.62, 0, 0, PI / 2, 0, true); m.cyl(8, TK.wood, s * 1.13, 0.62, z + dz, 0.14, 0.06, 0, 0, PI / 2); for (let k = 0; k < 6; k++) m.box(TK.wood, s * 1.05, 0.62, z + dz, 0.04, 1.1, 0.06, k * PI / 6, 0, 0); }
      m.box(TK.bone, 0, 2.2, z, 2.2, 2.3, cl - 0.15).geo(G.cyl16, TK.bone2, 0, 2.8, z, 1.1, cl - 0.15, 0.5, PI / 2, 0, 0, 0, true);
      for (const s of [-1, 1]) { m.box(TK.cloth, s * 1.11, 1.9, z, 0.02, 0.3, cl - 0.3); for (let k = 0; k < 3; k++) m.box(TK.wood2, s * 1.11, 2.2, z - cl / 2 + 0.4 + k * (cl - 0.8) / 2, 0.04, 2.2, 0.06); }
      m.box(TK.sand2, 0, H - 0.05, z, 1.6, 0.1, cl - 0.4);
      if (i < n - 1) m.box(TK.wood2, 0, 0.9, z - cl / 2 - 0.15, 0.3, 0.12, 0.4);
    });
    m.box(TK.wood, 0, 1.25, 0.15, 2.2, 0.5, 0.6).box(TK.cloth, 0, 1.55, 0.15, 1.8, 0.12, 0.5).box(TK.bone, 0, 2.3, -0.1, 2.24, 2.0, 0.3).box(TK.cloth2, 0, 2.3, 0.06, 1.5, 1.4, 0.02).box(TK.cloth3, 0, 2.3, 0.07, 1.1, 0.1, 0.02);
    for (const s of [-1, 1]) m.beam(TK.wood2, [s * 0.6, 0.95, 0.4], [s * 0.4, 0.6, 1.6], 0.08);
    m.cyl(6, TK.wood2, 0.95, 2.4, 0.4, 0.05, 1.2).glow(G.cyl8, TK.lamp, 0.95, 2.9, 0.55, 0.12, 0.3, 0.12).glow(G.cyl8, TK.lamp, -0.95, 1.6, 0.5, 0.1, 0.22, 0.1);
  }
  return m.done();
}
const tkRamp = k8RampB(TK.sand2, TK.brick, TK.brick2, TK.wood2, (m, along) => { for (let k = 0; k < 3; k++) { const [z, y] = along((k + 0.5) / 3, 0.06); m.box(TK.tile, 0, y, z, 0.5, 0.02, 0.2); } });
const tkStep = k8StepB(TK.brick, TK.brick2, TK.tile, false, (m, zc, l, i, H) => { m.box(TK.sand2, 0, H + 0.03, zc, 2.0, 0.05, l - 0.3); if (hash(i * 9 + 5840) < 0.5) m.sph(TK.brick2, (hash(i * 3 + 5841) - 0.5) * 1.4, H + 0.3, zc, 0.25, 0.32, 0.25); });

// ---- biome traps: a spout of sand bursts out of a lane (G, change lanes); clay pots swing from a beam (Y, slide); a tumbleweed rolls
// across (O)
Object.assign(OBK, {
  tk_spout: { t: 'wall', h1: 5, d: 1.4, hw: 1.0, nofit: true }, tk_swpot: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  tk_tumble: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true }
});
Object.assign(TRAP_HINT, { tk_spout: '↔ KUM KAYNAĞINDAN KAÇ', tk_swpot: '↓ TESTİLERİN ALTINDAN KAY', tk_tumble: '↑ ÇALI TOPUNDAN ATLA · YA DA KAÇ' });
TRAP_OBJ.tk_spout = k8VentObj('tk_spout', (m) => {
  m.cyl(16, TK.sandD, 0, 0.01, 0, 0.95, 0.03).cyl(16, TK.quick, 0, 0.02, 0, 0.55, 0.03);
  for (let k = 0; k < 3; k++) m.cyl(16, k & 1 ? TK.sand3 : TK.sandD, 0, 0.025 + k * 0.004, 0, 0.8 - k * 0.2, 0.01);
  for (let k = 0; k < 6; k++) { const a = k * 1.05; m.sph(TK.sand2, Math.cos(a) * 1.0, 0.04, Math.sin(a) * 1.0, 0.3, 0.1, 0.22); }
}, (m) => { for (let k = 0; k < 5; k++) m.cone(8, [TK.sand, TK.sand2, TK.sand3, TK.sand, TK.sand2][k], 0, 0.5 + k * 0.9, 0, 0.55 - k * 0.04, 1.1, PI, k * 0.6, 0); m.glow(G.cyl8, TK.sand, 0, 2.5, 0, 0.18, 5, 0.18); }, TK.sand);
function buildSwPot() {   // pivot at the origin: ropes down to a net of clay pots
  const m = new MB();
  for (const s of [-1, 1]) m.beam(TK.cloth3, [0, 0, 0], [s * 0.35, -1.0, 0], 0.02);
  m.box(TK.wood2, 0, -1.02, 0, 0.9, 0.06, 0.06);
  for (let k = 0; k < 3; k++) { const x = (k - 1) * 0.32, y = -1.4 - (k & 1) * 0.15; m.beam(TK.cloth3, [x, -1.02, 0], [x, y + 0.25, 0], 0.015).sph(k & 1 ? TK.brick : TK.brick2, x, y, 0, 0.22, 0.28, 0.22).cyl(8, TK.brick3, x, y + 0.28, 0, 0.1, 0.08).cyl(8, TK.tile, x, y, 0, 0.225, 0.05); }
  return m.done();
}
TRAP_OBJ.tk_swpot = () => {
  const g = new THREE.Group();
  g.add(litObj('tk_swpotF', (m) => {
    for (const s of [-1, 1]) { m.cyl(6, TK.wood2, s * 1.45, 1.75, 0, 0.12, 3.6).sph(TK.sand, s * 1.45, 0.1, 0, 0.45, 0.2, 0.45); }
    m.cylX(6, TK.wood, 0, 3.5, 0, 0.12, 3.3);
    for (let k = 0; k < 4; k++) m.box([TK.cloth, TK.cloth2, TK.cloth3, TK.cloth][k], -1.1 + k * 0.7, 3.3, 0.02, 0.25, 0.35, 0.02, 0, 0, (k - 1.5) * 0.1);
  }));
  return g;
};
TRAP_OBJ.tk_tumble = k8RollObj('tk_tumbleM', () => {
  const m = new MB();
  for (let k = 0; k < 18; k++) { const a = k * 0.7, b = k * 1.3; m.beam(k % 3 ? TK.olive2 : TK.wood2, [Math.cos(a) * Math.cos(b) * 0.55, Math.sin(b) * 0.55, Math.sin(a) * Math.cos(b) * 0.55], [-Math.cos(a + 1) * Math.cos(b + 2) * 0.55, -Math.sin(b + 2) * 0.55, -Math.sin(a + 1) * Math.cos(b + 2) * 0.55], 0.04); }
  m.ico(TK.olive, 0, 0, 0, 0.32, 0.32, 0.32);
  return m.done();
});
Object.assign(TRAP_AN, {
  tk_spout: k8VentAn([TK.sand, TK.sand2, TK.sand3, TK.sandD], 'sand', 'hiss'),
  tk_swpot(o, a) {
    const r = swingBob(o, 'tk_swpotB', buildSwPot), t = o.tr;
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('creak'); }
  },
  tk_tumble(o, a) { rollAcross(o, a, 0.55, [TK.sand, TK.sand2, TK.sand3], 'whoosh'); }
});
cached('tk_swpotB', buildSwPot);

// ---- the small enemy: a sand djinn rises out of the road in a lane (E, change lanes): a wraith of whirling sand bands, a hood of
// sandstone, ember eyes, long arms of streaming sand
function mnDjinnMB() {
  const m = new MB();
  for (let k = 0; k < 6; k++) m.cone(12, [TK.djinn, TK.djinn2, TK.sand3][k % 3], 0, 0.2 + k * 0.32, 0, 0.18 + k * 0.08, 0.42, PI, k * 0.5, 0);
  m.sph(TK.djinn2, 0, 2.1, 0, 0.42, 0.36, 0.4).sph(TK.brick3, 0, 2.15, 0.1, 0.42, 0.42, 0.36).sph(0x2a1a0c, 0, 2.08, 0.22, 0.3, 0.3, 0.2);
  m.gsph(TK.eye, -0.11, 2.12, 0.38, 0.06).gsph(TK.eye, 0.11, 2.12, 0.38, 0.06);
  for (const s of [-1, 1]) { m.beam(TK.djinn2, [s * 0.35, 1.85, 0.05], [s * 0.95, 1.4, 0.4], 0.14).beam(TK.djinn, [s * 0.95, 1.4, 0.4], [s * 0.85, 1.7, 0.9], 0.09); for (let f = 0; f < 3; f++) m.cone(5, TK.sand3, s * (0.78 + f * 0.07), 1.78, 0.98, 0.03, 0.2, -0.6, 0, 0); m.cone(5, TK.brick2, s * 0.2, 2.5, 0.0, 0.07, 0.35, -0.3, 0, s * 0.4); }
  m.glow(G.cone8, TK.djinn, 0, 1.0, 0, 0.45, 1.8, 0.45);
  return m.done();
}
Object.assign(OBK, { mn_djinn: { t: 'wall', h1: 2.3, d: 0.9, hw: 0.75, nofit: true } });
Object.assign(TRAP_HINT, { mn_djinn: '↔ KUM CİNİNDEN KAÇ' });
TRAP_OBJ.mn_djinn = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(makeModel(cached('mn:djinn', mnDjinnMB), false, MAT.vcOb)); g.userData.b = b; return g; };
TRAP_AN.mn_djinn = (o, a) => {
  const U = o.obj.userData, t = o.tr, u = clamp((t.aI + 12 - a) / 12, 0, 1), x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (u <= 0) { U.b.visible = false; return; }
  U.b.visible = true; U.b.position.set(Math.sin(time * 2.4 + o.z1) * 0.08, lerp(-2.6, 0, smooth(u)), 0); U.b.rotation.set(0, time * 2.5, Math.sin(time * 2.1) * 0.05);
  U.b.scale.set(1, lerp(0.4, 1, smooth(u)), 1);
  if (!t.up) { t.up = true; sfx('sand'); sfx('wail'); }
  if (Math.random() < (u < 1 ? 1 : 0.4) * FR) { const a2 = rnd(0, 6.28), rr = rnd(0.3, 0.8); addPart(x + Math.cos(a2) * rr, rnd(0.1, 2.2) * u, zc + Math.sin(a2) * rr, -Math.sin(a2) * 1.5, rnd(0.3, 1), Math.cos(a2) * 1.5, rnd(0.5, 0.9), pick([TK.sand, TK.sand2, TK.djinn]), rnd(0.06, 0.12), 0.3); }
};

// ---- the boss: the Kum Cini. A giant of whirling sand rising out of a dune beside the road: its lower body a turning funnel of sand,
// a chest of sandstone plates, a horned skull-mask of carved stone with ember eyes, long arms that trail sand
const KCN = { s: 1.5 };
function kcnPart(key, fn, shadow) { return makeModel(cached('kcn:' + key, () => { const m = new MB(); fn(m); return m.done(); }), shadow !== false, MAT.vcOb); }
function kcnBuild() {
  const root = new THREE.Group(), R = { root };
  const body = new THREE.Group(); body.scale.setScalar(KCN.s); root.add(body); R.body = body;
  const funnel = new THREE.Group(); body.add(funnel); R.funnel = funnel;
  funnel.add(kcnPart('funnel', (m) => { for (let k = 0; k < 7; k++) m.cone(12, [TK.djinn, TK.djinn2, TK.sand3, TK.sand2][k % 4], (k % 2) * 0.1, 0.3 + k * 0.42, 0, 0.35 + k * 0.17, 0.55, PI, k * 0.7, 0); m.sph(TK.sand, 0, 0, 0, 2.4, 0.5, 2.0); }, false));
  body.add(kcnPart('chest', (m) => {
    m.sph(TK.djinn2, 0, 3.6, 0, 1.0, 0.8, 0.7).box(TK.brick, 0, 3.7, 0.45, 1.3, 0.9, 0.3, -0.15, 0, 0).box(TK.brick2, 0, 3.15, 0.4, 1.0, 0.3, 0.25, -0.1, 0, 0);
    for (let k = 0; k < 4; k++) m.box(k & 1 ? TK.cloth3 : TK.brick3, -0.45 + k * 0.3, 3.75, 0.62, 0.18, 0.5, 0.04, -0.15, 0, 0);
    for (const s of [-1, 1]) m.sph(TK.brick2, s * 1.0, 4.0, 0, 0.42, 0.32, 0.42).cone(6, TK.brick3, s * 1.2, 4.3, 0, 0.14, 0.5, 0, 0, -s * 0.5);
    m.glow(G.sph, TK.djinn, 0, 3.4, 0.2, 0.6, 0.5, 0.4);
  }));
  const head = new THREE.Group(); head.position.set(0, 4.55, 0.15); body.add(head); R.head = head;
  head.add(kcnPart('head', (m) => {
    m.sph(TK.djinn2, 0, 0.3, -0.1, 0.62, 0.6, 0.6).box(TK.brick, 0, 0.3, 0.38, 0.7, 0.75, 0.2, -0.06, 0, 0, 0.05).box(0x2a1a0c, 0, 0.02, 0.48, 0.34, 0.12, 0.04);
    for (const s of [-1, 1]) { m.gsph(TK.eye, s * 0.17, 0.42, 0.5, 0.08); m.box(0x2a1a0c, s * 0.17, 0.42, 0.48, 0.2, 0.1, 0.02); m.beam(TK.brick3, [s * 0.32, 0.6, 0.2], [s * 0.85, 1.0, 0.0], 0.1).beam(TK.brick3, [s * 0.85, 1.0, 0.0], [s * 0.95, 1.5, -0.2], 0.06); }
    m.box(TK.tile, 0, 0.68, 0.49, 0.4, 0.06, 0.02).box(TK.cloth3, 0, 0.75, 0.49, 0.1, 0.1, 0.02, 0, 0, PI / 4);
  }));
  const arm = (side, key) => {
    const sh = new THREE.Group(); sh.position.set(side * 1.15, 4.0, 0.1); body.add(sh);
    sh.add(kcnPart(key, (m) => { m.cone(8, TK.djinn2, side * 0.05, -0.9, 0, 0.36, 1.8, PI, 0, 0).sph(TK.brick2, side * 0.05, -1.9, 0.1, 0.28, 0.24, 0.26); for (let f = 0; f < 4; f++) m.beam(TK.brick3, [side * 0.05, -2.0, 0.15], [side * (-0.12 + f * 0.08), -2.4, 0.3], 0.05); }));
    return sh;
  };
  R.armR = arm(1, 'armR'); R.armL = arm(-1, 'armL');
  R.rock = litObj('kcn:rock', (m) => { m.rock(5900, TK.brick2, 0, -0.5, 0, 0.7, 1.0, 0.7, false, 0.4); }); R.rock.visible = false; root.add(R.rock);
  return R;
}
function kcnWaveMB() { const m = new MB(); for (let i = 0; i < 18; i++) { const x = -6 + i * 0.72; m.sph(i & 1 ? TK.sand : TK.sand2, x, 0.3, 0, 0.55, 0.62, 0.5).sph(TK.sand3, x + 0.2, 0.12, -0.3, 0.5, 0.3, 0.4); } m.box(TK.sandD, 0, 0.02, 0, 13, 0.04, 1.0); return m.done(); }
function kcnLashMB() { const m = new MB(); for (let i = 0; i < 30; i++) { const x = -0.3 - i * 0.37, r = 0.24 - i * 0.004; m.sph(i & 1 ? TK.djinn : TK.sand2, x, Math.sin(i * 0.8) * 0.08, Math.cos(i * 0.8) * 0.08, r * 1.4, r, r); } m.glow(G.box, TK.djinn, -5.6, 0, 0, 11, 0.07, 0.07); return m.done(); }
Object.assign(OBK, {
  kcn_rock: { t: 'wall', h1: 9, d: 1.6, hw: 1.05, nofit: true }, kcn_wave: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, kcn_lash: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  kcn_wavevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, kcn_lashvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['kcn_wave', 'kcn_lash'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { kcn_rock: '↔ KAYADAN KAÇ', kcn_wave: '↑ KUM DALGASINDAN ATLA', kcn_lash: '↓ KUM KAMÇISININ ALTINDAN KAY' });
TRAP_OBJ.kcn_rock = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('kcn:rockL', (m) => { m.rock(5910, TK.brick2, 0, 0.0, 0, 1.0, 1.3, 0.95, false, 0.45).rock(5911, TK.brick, 0.4, 0.0, 0.4, 0.5, 0.6, 0.5, false, 0.4); m.sph(TK.sand, 0, 0.05, 0, 1.3, 0.15, 1.2); })); g.userData.b = b; return g; };
TRAP_AN.kcn_rock = (o, a) => k8FallAn(o, a, { fall: 16, dx: 9, y0: 12, dz: 6, trail: [TK.sand, TK.sand2, TK.djinn], burst: [TK.sand, TK.sand2, TK.brick, TK.sand3], snd: 'boulder' });
TRAP_OBJ.kcn_wavevis = () => { const g = new THREE.Group(), w = makeModel(cached('kcn:wave', kcnWaveMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.kcn_wavevis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)) * (0.95 + 0.05 * Math.sin(time * 8)), 1);
  if (e > 0.05 && e < 1 && Math.random() < 0.8 * FR) addPart(s * (1 - e) * 10 - s * 6 + rnd(-1, 1), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), -s * rnd(0.5, 2), rnd(0.2, 1), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([TK.sand, TK.sand2, TK.sand3]), rnd(0.1, 0.2), -2);
  if (!t.up && e > 0.3) { t.up = true; sfx('sand'); sfx('rumble'); addShake(1.5); }
};
TRAP_OBJ.kcn_lashvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('kcn:lash', kcnLashMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.kcn_lashvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 9) * 0.05);
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('sand'); }
};
CRS.kumcin = {
  intro: 'KUM CİNİ GELDİ!', outro: 'CİN KUMA KARIŞTI!',
  cry() { sfx('wail'); sfx('sand'); },
  sched(second) { return [['wall', 8], ['high', 11], ['low', 14], ['wall', 17], ['high', 20]]; },
  build: kcnBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('kcn_rock', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'kcn_wavevis' : 'kcn_lashvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'kcn_wave' : 'kcn_lash', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = crRel(d, U), t = time;
    R.root.position.set(s * (ROAD_HALF + 3.4), -0.3, zOf(dist + rel));
    R.root.rotation.y = -s * 0.4;
    R.funnel.rotation.y += dt * 3.5;
    R.body.rotation.set(0.04 * Math.sin(t * 1.2), 0, 0.07 * Math.sin(t * 1.6) * s);
    R.head.rotation.set(-0.1 + 0.05 * Math.sin(t * 1.3), -s * 0.25, 0.06 * Math.sin(t * 0.8));
    let rR = -0.2 + 0.1 * Math.sin(t * 1.5), rL = 0.1 + 0.1 * Math.sin(t * 1.7 + 1), lean = 0;
    const thr = crAct(['kcn_rock'], 26, 3), sw = crAct(['kcn_lashvis'], 22, 6), wv = crAct(['kcn_wavevis'], 22, 4);
    R.rock.visible = false;
    if (thr) {
      const a = (thr.z1 + thr.z2) / 2 - dist, k = clamp((thr.tr.aI + 26 - a) / 10, 0, 1);
      rL = lerp(rL, -2.7, smooth(k)); lean = -0.15 * k;
      if (a > thr.tr.aI + 16) { R.rock.visible = true; R.rock.position.set(-1.8 * KCN.s * 0.7, lerp(5.5, 10.5, smooth(k)), lerp(1.0, 1.6, k)); R.rock.rotation.set(t * 2, t * 1.5, 0); }
      if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('wail'); }
    }
    if (wv) { const a = (wv.z1 + wv.z2) / 2 - dist, k = clamp((wv.tr.aS + 22 - a) / 8, 0, 1); rL = lerp(rL, -1.0, k); rR = lerp(rR, -1.0, k); lean = 0.25 * k; }
    if (sw) { const a = (sw.z1 + sw.z2) / 2 - dist, k = clamp((sw.tr.aS + 22 - a) / 12, 0, 1); rL = lerp(rL, -1.5, smooth(k)); }
    R.armR.rotation.set(rR, 0, s * 0.08); R.armL.rotation.set(rL, 0, -s * 0.15); R.body.rotation.x += lean;
    if (Math.random() < 1.0 * FR) { const a2 = rnd(0, 6.28), rr = rnd(1, 3); addPart(R.root.position.x + Math.cos(a2) * rr, rnd(0.2, 4), dist - R.root.position.z + Math.sin(a2) * rr, -Math.sin(a2) * 3, rnd(0.2, 1.2), Math.cos(a2) * 3, rnd(0.6, 1.2), pick([TK.sand, TK.sand2, TK.djinn]), rnd(0.1, 0.25), 0.3); }
  }
};
FIN_HIT.kumcin = 'KUM CİNİ DAĞILDI!';

// ---- the big event: KUM FIRTINASI! A sandstorm: whirlwinds slide in from the dunes into red-marked lanes and stand there; drifts of
// sand pour across the road, each leaving one lane clear; the air turns orange-brown and close
Object.assign(OBK, {
  tk_twister: { t: 'wall', h1: 9, d: 1.5, hw: 1.0, nofit: true }, tk_drift: { t: 'low', h1: 0.5, d: 2.2, hw: 1.3, nofit: true },
  tk_driftvis: { t: 'deco', h1: 0, d: 2.2, hw: 0, nofit: true }
});
TRAP_NONE.add('tk_drift');
Object.assign(TRAP_HINT, { tk_twister: '↔ KIZIL İŞARETTEN ÇEKİL', tk_drift: '↔ AÇIK ŞERİTTEN GEÇ · YA DA ATLA' });
TRAP_OBJ.tk_twister = () => {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  b.add(makeModel(cached('tk:twist', () => { const m = new MB(); for (let k = 0; k < 8; k++) m.cone(12, [TK.sand2, TK.sand3, TK.djinn2, TK.sand][k % 4], (k % 2) * 0.12, 0.3 + k * 0.55, 0, 0.3 + k * 0.16, 0.7, PI, k * 0.8, 0); m.sph(TK.sandD, 0, 0.02, 0, 1.0, 0.1, 1.0); return m.done(); }), false, MAT.vcOb));
  g.userData.b = b; return g;
};
TRAP_AN.tk_twister = (o, a) => {   // it slides in along the ground from the side and stands spinning in its lane
  const U = o.obj.userData, t = o.tr, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2, aI = t.aI || 22, F = 14, u = clamp((aI + F - a) / F, 0, 1), s = t.s || 1;
  if (u <= 0) { U.b.visible = false; return; }
  U.b.visible = true; U.b.rotation.y = time * 6;
  const k = smooth(u); U.b.position.set(s * 12 * (1 - k), 0, -6 * (1 - k)); U.b.scale.set(0.8 + 0.2 * k, 0.7 + 0.3 * k, 0.8 + 0.2 * k);
  if (u >= 1 && !t.land) { t.land = true; sfx('sand'); addShake(1.6); }
  if (Math.random() < 0.9 * FR) { const a2 = rnd(0, 6.28), rr = rnd(0.4, 1.4); addPart(x + U.b.position.x + Math.cos(a2) * rr, rnd(0.2, 4.5), zc - U.b.position.z + Math.sin(a2) * rr, -Math.sin(a2) * 2.5, rnd(0.5, 1.5), Math.cos(a2) * 2.5, rnd(0.5, 0.9), pick([TK.sand, TK.sand2, TK.sand3]), rnd(0.08, 0.18), 0.2); }
};
function tkDriftMB(cool) {
  const m = new MB();
  if (cool) { m.box(TK.sand3, 0, 0.02, 0, 2.2, 0.04, 2.0); for (const s of [-1, 1]) m.box(TK.brick, s * 0.95, 0.25, 0.9, 0.3, 0.5, 0.3); return m.done(); }
  m.sph(TK.sandD, 0, 0.05, 0.1, 1.3, 0.2, 1.15).sph(TK.sand3, 0, 0.18, 0, 1.2, 0.45, 1.05).sph(TK.sand2, -0.5, 0.28, 0.4, 0.6, 0.4, 0.5).sph(TK.sand, 0.45, 0.36, -0.35, 0.55, 0.4, 0.5);
  return m.done();
}
TRAP_OBJ.tk_driftvis = () => {
  const g = new THREE.Group(), L = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.x = laneX(i - 1); g.add(p); L.push(p); }
  for (const p of L) { const hot = makeModel(cached('tk:driftH', () => tkDriftMB(false)), false, MAT.vcOb), cool = makeModel(cached('tk:driftC', () => tkDriftMB(true)), false, MAT.vcOb); p.add(hot, cool); p.userData.hot = hot; p.userData.cool = cool; }
  for (const s of [-1, 1]) { const side = makeModel(cached('tk:driftS', () => { const m = new MB(); m.sph(TK.sand, 0, 0.2, 0, 3.2, 0.8, 1.3); m.sph(TK.sand2, 1, 0.3, 0.3, 1.4, 0.6, 0.8); return m.done(); }), false, MAT.vcOb); side.position.x = s * (ROAD_HALF + 3); g.add(side); }
  g.userData.L = L; return g;
};
TRAP_AN.tk_driftvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 20 - a) / 20, 0, 1));
  U.L.forEach((p, i) => { const cool = i - 1 === t.cool; p.userData.hot.visible = !cool; p.userData.cool.visible = cool; p.scale.set(1, cool ? 1 : Math.max(0.05, e), cool || e > 0.02 ? 1 : 0.01); });
  if (e > 0.1 && e < 1 && Math.random() < 0.9 * FR) addPart(rnd(-ROAD_HALF, ROAD_HALF), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-2, -0.5), rnd(0.4, 1.2), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([TK.sand, TK.sand2, TK.sand3]), rnd(0.1, 0.2), -2);
  if (!t.up && e > 0.4) { t.up = true; sfx('sand'); addShake(1.4); }
};
const TK_EVENT = {
  intro: 'KUM FIRTINASI!', outro: 'RÜZGÂR DURDU',
  cry() { sfx('sand'); sfx('rumble'); },
  sched() { return [['wall', 6], ['low', 9.5], ['wall', 13], ['wall', 16], ['low', 19.5], ['wall', 23]]; },
  place(k, lane, zt, th, U, side) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(22, U * 0.95) }; const o = trapAdd('tk_twister', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: chance(0.5) ? 1 : -1 }; return null; }
    const cool = rndi(-1, 1), v = trapAdd('tk_driftvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), cool };
    for (const l of [-1, 0, 1]) if (l !== cool) trapAdd('tk_drift', l, zt, th, { vis: v });
    return cool;
  },
  step(k, dt) {   // sand driven sideways past the runner, a gust now and then
    for (let i = 0; i < 2; i++) if (Math.random() < 2.4 * k * FR) addPart(PL.x + rnd(-4, 14), rnd(0.2, 5), dist + rnd(-2, 30), rnd(-10, -6), rnd(-0.5, 0.5), rnd(-1, 1), rnd(0.8, 1.3), pick([TK.sand, TK.sand2, TK.sand3, TK.djinn2]), rnd(0.04, 0.09), 0);
    if (Math.random() < 0.012 * k * FR) { addShake(1.2); sfx('sand'); }
  },
  light(k) { const u = postMat.uniforms; SKYT.lerp(_c3.setHex(0x8a5a30), 0.7 * k); SKYH.lerp(_c3.setHex(0xd09a58), 0.7 * k); u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH); scene.fog.near = lerp(scene.fog.near, 7, k); scene.fog.far = lerp(scene.fog.far, 66, k); u.glow.value = Math.max(u.glow.value, 0.25 * k); u.glowCol.value.lerp(_c3.setHex(0xe09040), k); }
};

// ---- the land's register
k8Reg(7, {
  name: 'TAKLAMAKAN ÇÖLÜ', sign: 'wood', post: 'signpost', rune: '#e8b848',
  signs: ['KOYU KUM YUTAR', 'KERVAN YOLUNDAN AYRILMA', 'SERABA KOŞMA', 'CİN RÜZGÂRDA GELİR', 'KAF DAĞI UZAKTA', 'SUYUNU PAYLAŞ'],
  sec: { rhythm: 'KERVAN YOLU', yard: 'KERPİÇ HAN', trap: 'BATAK KUM', rest: 'SERAP' },
  theme: { sky: [[0x3a9ad8, 0xf0e0b8], [0x5a4a7a, 0xf8a060], [0x0e1430, 0x2a2a48]], glow: 0xffa060, hemi: [[0xf8f0e0, 0xb89a6a], [0x6a6aa8, 0x2a2238]], sun: [0xfff0c8, 0xff9a50, 0xa8b0d8], far: [[0xd8b880, 0xb8a49a], [0x3a3448, 0x4a4058]], neb: [0, 0.05], clouds: [0xf8f0e0, 0x4a4060] },
  light: (N, elev, p) => ({ sunI: p < 0.5 ? (0.36 + 0.6 * elev) * 0.78 : Math.max(0.4 * elev, 0.18 + 0.2 * N), hemiI: lerp(0.58, 0.52, N), fogN: lerp(18, 14, N), fogF: lerp(150, 120, N), roadE: 0.1 + 0.3 * N }),
  grade: [0.92, 0.9, 1.02, 1.06, 1.02, 0.92], tun: [0xb07a4a, 0x8a5a36, 0x3aa0b0, 0xd4b47a], wcard: ['#fff4dc', '#ffd890', '#3aa0b0'], cloud: [0xf8f0e0, 0.85], dust: [0xd4b47a, 0xb8945c],
  amb: [0xe8cc94, 0xd4b47a, 0xfff0c8, 0xe8b848], nose: [0.05, 0.6],
  low: ['tk_jars', 'tk_bundle', 'tk_quick', 'tk_wall', 'tk_jars', 'tk_bundle'], high: ['tk_arch', 'tk_beam'], small: ['tk_skull', 'tk_bush'], roofLow: ['tk_jars', 'tk_bundle'], roofHigh: ['tk_arch', 'tk_beam'],
  colt: { wall: TK.sand3, floor: TK.quick, film: TK.sandD, glow: TK.sand, beam: TK.wood2, rim: TK.sand2, chunk: [TK.sand, TK.sand2, TK.sand3], nail: TK.wood2, spot: TK.sand3,
    dust: [TK.sand, TK.sand2, TK.sand3], chips: [TK.brick, TK.brick2, TK.sand3], splash: [TK.sand, TK.sand2, TK.sand3], snd: 'sand', y: -1.4 },
  slots: [[300, 'kumcin']], minion: ['mn_djinn', 24], trap: { G: 'tk_spout', Y: 'tk_swpot', O: 'tk_tumble' }, row: ['tk_wall', 'tk_beam'],
  patterns: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'], [0, 'c..', 'c..', '...', '.O.', '...', '...'], [0, '...', 'X.c', 'X.c', 'X..', '...', '...'], [0, '...', '.E.', '...', '...', 'c.c', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'], [1, '...', 'G.G', '...', '...', '.c.', '.c.'], [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'], [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'], [1, '...', 'W..', '...', '...', '.c.', '...'], [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'], [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'], [2, '...', 'YYY', '...', '...', 'O..', '...', '...'], [2, '...', 'w..', '...', '...', 'G.G', '...', '...'], [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'], [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'], [3, '...', 'W..', '...', '...', 'w..', '...', '...', '.G.', '...'], [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
  ],
  song: { bpm: 126, style: 'desert', lead: ['E5 . F5 . G#5 - - . F5 . E5 . D5 . E5 .', 'C5 . D5 . E5 - - . F5 . E5 . D5 . C5 .', 'B4 . C5 . D5 . E5 . F5 . G#5 . A5 - - .', 'G#5 . F5 . E5 - - . D5 . C5 . B4 . . .', 'A4 . C5 . E5 - - . D5 . C5 . B4 . A4 .', 'G#4 . A4 . B4 . C5 . D5 - - . E5 . . .', 'F5 - - . E5 . D5 . E5 . F5 . G#5 . A5 .', 'G#5 - - . F5 . E5 - - . . . . . . .'],
    bass: ['E2', 'C2', 'D2', 'E2', 'A1', 'E2', 'D2', 'E2'], chords: ['E3 G#3 B3', 'C3 E3 G3', 'D3 F3 A3', 'E3 G#3 B3', 'A3 C4 E4', 'E3 G#3 B3', 'D3 F3 A3', 'E3 G#3 B3'] },
  event: TK_EVENT, under: false, tweak: () => { MAT.pool.opacity *= 0.55; },
  roadTex: () => tkRoadPair()[0], roadEmit: () => tkRoadPair()[1], groundTex: tkGround, far: tkFar, farBands: [[300, 60, -22], [440, 150, -46]],
  tile: tkTile, prop: tkProp, back: tkBack, farProp: tkFarProp, props: TK_PROPS, block: tkBlock, ramp: tkRamp, step: tkStep
});
// sky life over the sand: vultures and crows by day, bats at night
EV_LIST.push({ w: 4, c: () => !NIGHT && curTheme === 7, f: EV_LIST[0].f }, { w: 3, c: () => NIGHT && curTheme === 7, f: EV_LIST[1].f });
