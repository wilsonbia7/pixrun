/* ===== V8-F · Ak Buzul. The white north: a road of packed snow with sled ruts and patches of blue glare ice, banks of snow on both
   sides, firs bent under snow, ice shards growing out of the drifts, frozen ponds, felt yurts with smoke holes, a wishing tree hung with
   cloth strips, balbal stones capped with snow; behind it all the glacier, tall jagged peaks. By day the light is hard and white; at night
   the sky is navy and an aurora of teal and violet hangs over the peaks. Floor rule: blue ice is thin and breaks (the ice pit); white snow
   holds. Boss: the Buz Canavarı, a giant beast made of ice that crouches beside the road: it hurls a block of ice into a red-marked lane
   (change lanes), breathes frost that raises a row of ice spikes across the road (jump) and sweeps its icicle tail at head height (slide).
   Big event: an avalanche (ÇIĞ GELİYOR!): blocks of ice tumble into marked lanes and slides of snow pour across, each leaving one lane
   clear, in a white-out blizzard. Small enemy: an ice wolf, a beast of ice shards and rime with glowing cyan eyes, leaps into a lane (E,
   change lanes). Its look is frost, not a grey wolf: faceted ice, spikes, an icicle beard.
   ASSET SLOT (Ak Buzul): BZ colours, akRoadPair / akGround / akFar canvases, akTile, K8_PROP k8_a*, NEW_OB ak_*, akBlock, CRS.buzcan ===== */
const BZ = { snow: 0xf2f6fc, snow2: 0xdce6f2, snow3: 0xb8c8e0, shad: 0x8a9ec4, ice: 0xb0e4f4, ice2: 0x78c4e4, ice3: 0x3e8cc0, iceD: 0x1a4470, glint: 0xf0feff,
  rock: 0x4a5468, rock2: 0x606c84, rock3: 0x323a4c, fir: 0x22384a, fir2: 0x2c4a5e, wood: 0x7a5638, wood2: 0x553a26, fur: 0x9a8670, fur2: 0x6a5a4a,
  felt: 0xe4dccc, felt2: 0xb8ac98, cloth: 0xc84a50, cloth2: 0x3a6ab8, cloth3: 0xe8c050, lamp: 0xffc070, eye: 0x70f4ff };
Object.assign(SFX, {
  frost() { tone(2600, 0.1, { type: 'triangle', vol: 0.06, slide: 1700 }); tone(3300, 0.07, { type: 'sine', vol: 0.05, slide: 2500, when: AU.ac.currentTime + 0.05 }); noise(0.35, { type: 'bandpass', freq: 5000, q: 2, vol: 0.12 }); },
  gust() { noise(1.4, { type: 'bandpass', freq: 500, freq2: 1400, q: 1.2, vol: 0.14 }); }
});

// ---- textures: packed snow with sled ruts, blue glare ice that catches the light, boot prints; deep snow on the shoulders
let AK_RD = null;
function akRoadPair() {
  if (AK_RD) return AK_RD;
  const [c, g] = makeCanvas(RW, RH), [ce, e] = makeCanvas(RW, RH), r = mulberry32(4501), spans = laneSpans();
  g.fillStyle = '#d6dfeb'; g.fillRect(0, 0, RW, RH); e.fillStyle = '#000'; e.fillRect(0, 0, RW, RH);
  blotches(g, RW, RH, r, 60, [[224, 231, 242], [200, 212, 230], [236, 241, 249]], 20, 80, 0.5);
  for (const [a, b] of [[0, spans[0][0] - 4], [spans[2][1] + 4, RW]]) {
    g.save(); g.translate(a, 0);
    g.fillStyle = '#eaf0f8'; g.fillRect(0, 0, b - a, RH);
    blotches(g, b - a, RH, r, 18, [[214, 224, 240], [196, 210, 232], [246, 249, 253]], 8, 30, 0.7);
    for (let i = 0; i < 10; i++) { const x = r() * (b - a), y = r() * RH; g.fillStyle = '#5a6478'; g.beginPath(); g.ellipse(x, y, 2 + r() * 3, 3 + r() * 4, 0, 0, PI * 2); g.fill(); g.fillStyle = '#f4f8fc'; g.fillRect(x - 3, y - 4, 6, 2); }
    for (let i = 0; i < 8; i++) { const x = r() * (b - a), y = r() * RH; g.strokeStyle = '#6a5440'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 10, y + 8 + r() * 10); g.stroke(); }
    g.restore();
  }
  // between the lanes: a ridge of thrown-up snow, lit on one side and blue on the other
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
    const w = b - a, gr = g.createLinearGradient(a - 3, 0, b + 3, 0);
    gr.addColorStop(0, '#b4c4dc'); gr.addColorStop(0.35, '#f6f9fd'); gr.addColorStop(0.7, '#e2eaf4'); gr.addColorStop(1, '#a4b6d2');
    g.fillStyle = gr; g.fillRect(a - 3, 0, w + 6, RH);
    for (let y = 0; y < RH; y += 10 + r() * 14) { g.fillStyle = 'rgba(150,170,205,0.45)'; g.beginPath(); g.ellipse(a + w / 2 + (r() - 0.5) * w * 0.5, y, w * 0.45, 4 + r() * 4, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(a + w * 0.2, y - 3, w * 0.4, 2); }
  }
  // each lane: two sled ruts, patches of glare ice with white scratches (they glint faintly), boot prints down the middle
  spans.forEach(([a, b], li) => {
    const cx = (a + b) / 2, hw = (b - a) / 2;
    g.save(); g.beginPath(); g.rect(a, 0, b - a, RH); g.clip(); e.save(); e.beginPath(); e.rect(a, 0, b - a, RH); e.clip();
    for (const s of [-1, 1]) { const x = cx + s * hw * 0.48; g.fillStyle = 'rgba(150,168,200,0.55)'; g.fillRect(x - 5, 0, 10, RH); g.fillStyle = 'rgba(120,140,180,0.5)'; g.fillRect(x - 2, 0, 4, RH); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x + 5, 0, 2, RH); }
    for (let i = 0; i < 7; i++) {
      const y = (i + hash(li * 13 + i + 4510) * 0.6) * RH / 7, x = cx + (hash(li * 7 + i + 4511) - 0.5) * hw * 0.9, rx = hw * (0.3 + hash(i + li * 3 + 4512) * 0.4), ry = 30 + hash(i * 5 + li + 4513) * 50;
      g.fillStyle = '#a6cde6'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, PI * 2); g.fill();
      g.fillStyle = '#c4e2f2'; g.beginPath(); g.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.6, ry * 0.55, 0, 0, PI * 2); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) { const sx = x + (r() - 0.5) * rx, sy = y + (r() - 0.5) * ry; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (r() - 0.5) * 14, sy + (r() - 0.5) * 30); g.stroke(); }
      e.fillStyle = 'rgba(120,200,240,0.22)'; e.beginPath(); e.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.5, ry * 0.45, 0, 0, PI * 2); e.fill();
    }
    for (let i = 0; i < 26; i++) { const x = cx + (i & 1 ? 1 : -1) * 7 + (r() - 0.5) * 6, y = i * RH / 26 + r() * 10; g.fillStyle = 'rgba(160,178,208,0.6)'; g.beginPath(); g.ellipse(x, y, 4, 8, 0, 0, PI * 2); g.fill(); }
    g.restore(); e.restore();
  });
  grain(g, RW, RH, 4503, 0.12);
  return (AK_RD = [c, ce]);
}
function akGround() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(4504);
  g.fillStyle = '#e6edf6'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 50, [[214, 224, 240], [198, 212, 234], [244, 247, 252], [226, 234, 246]], 30, 110, 0.6);
  for (let i = 0; i < 30; i++) { const x = r() * GS, y = r() * GS, rx = 6 + r() * 16; wrapDraw(GS, GS, x, y, rx + 4, (X, Y) => { g.fillStyle = 'rgba(160,180,214,0.5)'; g.beginPath(); g.ellipse(X + 3, Y + 2, rx, rx * 0.4, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(X, Y, rx * 0.8, rx * 0.3, 0, 0, PI * 2); g.fill(); }); }
  pebbles(g, GS, GS, r, 60, [[80, 90, 110], [100, 110, 130], [60, 68, 86]], 1.5, 4, true);
  for (let i = 0; i < 40; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 3, (X, Y) => { g.fillStyle = '#ffffff'; g.fillRect(X, Y, 2, 2); }); }
  grain(g, GS, GS, 4505, 0.12);
  return c;
}
function akFar() {
  // in front: rolling snowfields with dark firs on the ridge; behind: the glacier, tall jagged peaks, snow on the gentle slopes and
  // blue rock in the steep faces (two tones in one band: the land's far colour tints both)
  const mk = (seed, w, h, back) => {
    const n = vnoise(seed), r = mulberry32(seed), top = new Float32Array(w), fir = new Float32Array(w);
    for (let i = 0; i < w; i++) top[i] = h * (back ? 0.22 + 0.3 * n(i / 70, 2) + 0.16 * n(i / 19, 5) + 0.05 * n(i / 6, 9) : 0.16 + 0.18 * n(i / 60, 2) + 0.06 * n(i / 13, 5));
    if (back) for (let k = 0; k < 9; k++) { const cx = r() * w, H0 = h * (0.62 + r() * 0.32), sl = 0.7 + r() * 0.6; for (let i = -Math.round(H0 * sl); i <= Math.round(H0 * sl); i++) { const xi = ((Math.round(cx) + i) % w + w) % w; top[xi] = Math.max(top[xi], H0 - Math.abs(i) / sl + 3 * n(i / 3, k)); } }
    else { const base = top.slice(); for (let k = 0; k < 150; k++) { const cx = r() * w, fh = 5 + r() * 11, wd = 2 + r() * 2.5; for (let i = -Math.ceil(wd); i <= Math.ceil(wd); i++) { const xi = ((Math.round(cx) + i) % w + w) % w, y = base[xi] + fh * (1 - Math.abs(i) / wd); if (y > top[xi]) { top[xi] = y; fir[xi] = y - base[xi] + 2; } } } }
    const steep = new Float32Array(w); for (let i = 0; i < w; i++) steep[i] = Math.abs(top[(i + 2) % w] - top[(i - 2 + w) % w]);
    return rgbCanvas(w, h, (x, y) => {
      const xi = Math.floor(x), d = h - y; if (d > top[xi]) return null;
      const below = top[xi] - d;
      if (back) return steep[xi] > 3.2 && below > 3 + 4 * n(x / 4, y / 9) ? [140, 158, 192] : [255, 255, 255];
      return fir[xi] > 0 && below < fir[xi] ? [96, 110, 136] : below > 8 && n(x / 9, y / 7) > 0.64 ? [206, 216, 232] : [255, 255, 255];
    });
  };
  return [mk(4506, 1024, 100, false), mk(4507, 1024, 170, true)];
}

// ---- the 25 m tile: a bank of snow, firs under snow, snow-capped rocks, ice shards out of the drifts, a frozen pond
function akFir(m, x, z, h, i) {
  m.cyl(5, BZ.wood2, x, h * 0.1, z, 0.1 + h * 0.015, h * 0.2);
  for (let k = 0; k < 3; k++) {
    const y = h * (0.16 + k * 0.25), rr = h * (0.3 - k * 0.072), hh = h * 0.4;
    m.cone(6, k & 1 ? BZ.fir : BZ.fir2, x, y + hh / 2, z, rr, hh, 0, i * 0.7, 0);
    m.cone(6, BZ.snow, x, y + hh * 0.66, z, rr * 0.7, hh * 0.3, 0, i * 0.7 + 0.5, 0);
  }
}
function akTile(v) {
  const r = mulberry32(4600 + v * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(v, 2.4, 9, 0.06), (x) => (Math.abs(x) < 6 ? 0.85 : 1));
  for (const s of [-1, 1]) {
    for (let z = -0.6; z > -TILE; z -= 1.2) { const h = 0.18 + r() * 0.16; m.sph(r() < 0.5 ? BZ.snow : BZ.snow2, s * (4.75 + r() * 0.15), h * 0.3, z, 0.5 + r() * 0.2, h, 0.75); }
    for (let i = 0; i < 5; i++) akFir(B, s * (6 + r() * 12), -r() * TILE, 2.4 + r() * 3, i);
    for (let i = 0; i < 6; i++) m.rock(4650 + v * 40 + i + (s > 0 ? 20 : 0), i & 1 ? BZ.rock : BZ.rock2, s * (5.4 + r() * 11), -0.02, -r() * TILE, 0.25 + r() * 0.5, 0.2 + r() * 0.4, 0.25 + r() * 0.5, false, 0.45, BZ.snow);
    for (let i = 0; i < 4; i++) { const x = s * (5.5 + r() * 8), z = -r() * TILE, h = 0.5 + r() * 1.2; m.cone(5, i & 1 ? BZ.ice : BZ.ice2, x, h / 2, z, 0.12 + h * 0.1, h, (r() - 0.5) * 0.4, r() * 3, (r() - 0.5) * 0.4); }
    if (r() < 0.45) { const x = s * (8 + r() * 8), z = -r() * TILE, rr = 1.2 + r() * 1.2; m.cyl(16, BZ.ice2, x, 0.01, z, rr, 0.04).cyl(16, BZ.snow3, x, 0.0, z, rr + 0.25, 0.03); m.glow(G.cyl16, BZ.glint, x - rr * 0.3, 0.035, z, rr * 0.25, 0.005, rr * 0.08, 0, 0.6, 0); }
    for (let i = 0; i < 4; i++) akFir(B, s * (16 + r() * 16), -r() * TILE, 4 + r() * 4, i + 10);
  }
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

// ---- props
const AK_PROPS = {
  k8_alamp: kpB((m) => {   // a post with an iron lantern, the warm light of the road
    m.cyl(6, BZ.wood2, 0, 1.2, 0, 0.09, 2.4).box(BZ.wood2, 0.3, 2.3, 0, 0.7, 0.08, 0.08).cyl(6, BZ.snow, 0, 2.45, 0, 0.12, 0.08);
    m.box(BZ.rock3, 0.55, 1.95, 0, 0.26, 0.04, 0.26).box(BZ.rock3, 0.55, 1.62, 0, 0.3, 0.04, 0.3).cone(6, BZ.rock3, 0.55, 2.05, 0, 0.2, 0.16);
    for (const s of [-1, 1]) for (const t of [-1, 1]) m.box(BZ.rock3, 0.55 + s * 0.12, 1.8, t * 0.12, 0.025, 0.34, 0.025);
    m.glow(G.box, BZ.lamp, 0.55, 1.79, 0, 0.18, 0.28, 0.18).gsph(0xfff0c0, 0.55, 1.8, 0, 0.07).cone(5, BZ.snow, 0.55, 2.16, 0, 0.12, 0.08);
    m.sph(BZ.snow, 0, 0.12, 0, 0.45, 0.16, 0.45);
  }),
  k8_ayurt: kpB((m) => {   // a felt yurt half in the snow: a lattice wall, a domed roof, a smoke ring, a painted door
    m.cyl(16, BZ.felt, 0, 0.75, 0, 2.0, 1.5).cone(16, BZ.felt2, 0, 1.95, 0, 2.15, 1.0).cyl(12, BZ.snow, 0, 2.18, 0, 1.4, 0.14).cyl(8, BZ.wood2, 0, 2.5, 0, 0.32, 0.12);
    for (let k = 0; k < 8; k++) { const a = k * PI / 4; m.box(BZ.wood2, Math.cos(a) * 2.01, 0.75, Math.sin(a) * 2.01, 0.06, 1.5, 0.06, 0, -a, 0); }
    m.cyl(16, BZ.cloth, 0, 1.2, 0, 2.03, 0.12).cyl(16, BZ.cloth2, 0, 0.42, 0, 2.03, 0.08);
    m.box(BZ.cloth, 0, 0.62, 2.0, 0.8, 1.2, 0.08).box(BZ.cloth3, 0, 0.62, 2.05, 0.6, 1.0, 0.02).box(BZ.wood2, 0, 1.25, 2.02, 0.9, 0.08, 0.1);
    for (let k = 0; k < 3; k++) m.box(BZ.cloth2, 0, 0.35 + k * 0.28, 2.07, 0.4, 0.04, 0.01);
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.4; m.sph(BZ.snow, Math.cos(a) * 2.0, 0.2, Math.sin(a) * 2.0, 0.6, 0.3, 0.5); }
    m.glow(G.box, BZ.lamp, 0.9, 0.85, 1.85, 0.2, 0.2, 0.02, 0, 0.45, 0);
  }),
  k8_atree: kpB((m) => {   // a wishing tree: a bare birch hung with cloth strips, snow along its branches
    m.cyl(6, BZ.snow2, 0, 1.6, 0, 0.16, 3.2).box(BZ.rock3, 0.0, 1.2, 0.15, 0.1, 0.05, 0.02).box(BZ.rock3, 0.05, 2.2, 0.14, 0.12, 0.04, 0.02);
    const br = [[0.9, 2.6, 0.2], [-0.8, 2.9, -0.2], [0.5, 3.3, -0.5], [-0.5, 2.2, 0.5], [0.2, 3.6, 0.3]];
    br.forEach(([x, y, z], k) => { m.beam(BZ.snow2, [0, y - 0.6, 0], [x, y, z], 0.07).beam(BZ.snow, [x * 0.3, y - 0.42, z * 0.3], [x, y + 0.04, z], 0.05); for (let j = 0; j < 3; j++) { const t = 0.4 + j * 0.25, px = x * t, py = y - 0.6 + 0.6 * t, pz = z * t; m.box([BZ.cloth, BZ.cloth2, BZ.cloth3, BZ.felt][(k + j) % 4], px, py - 0.25, pz, 0.06, 0.45, 0.02, 0, k, (j - 1) * 0.15); } });
    m.sph(BZ.snow, 0, 0.1, 0, 0.7, 0.2, 0.7);
  }),
  k8_afirs: kpB((m) => { for (let j = 0; j < 4; j++) akFir(m, (hash(j + 4700) - 0.5) * 3, (hash(j + 4701) - 0.5) * 3, 3 + hash(j + 4702) * 4, j); m.sph(BZ.snow, 0, 0.1, 0, 2.2, 0.3, 2.0); }),
  k8_aice: kpB((m) => {   // a cluster of ice crystals grown out of the snow
    for (let j = 0; j < 7; j++) { const h = 0.8 + hash(j + 4710) * 2.6, x = (hash(j + 4711) - 0.5) * 1.6, z = (hash(j + 4712) - 0.5) * 1.6, tx = (hash(j + 4713) - 0.5) * 0.6, tz = (hash(j + 4714) - 0.5) * 0.6; m.cone(5, [BZ.ice, BZ.ice2, BZ.glint][j % 3], x, h / 2, z, 0.14 + h * 0.08, h, tz, j, tx); }
    m.glow(G.cone5, BZ.glint, 0, 1.3, 0, 0.12, 1.8, 0.12).sph(BZ.snow, 0, 0.08, 0, 1.2, 0.2, 1.1);
  }),
  k8_abalbal: kpB((m) => {   // a balbal stone: a standing stone carved with a face, snow on its head
    m.box(BZ.rock2, 0, 0.8, 0, 0.5, 1.6, 0.34, 0, 0, 0.04, 0.08).sph(BZ.rock2, 0, 1.62, 0, 0.27, 0.22, 0.18).sph(BZ.snow, 0, 1.78, 0, 0.26, 0.1, 0.18);
    m.box(BZ.rock3, -0.08, 1.4, 0.18, 0.08, 0.03, 0.02).box(BZ.rock3, 0.08, 1.4, 0.18, 0.08, 0.03, 0.02).box(BZ.rock3, 0, 1.25, 0.18, 0.04, 0.12, 0.02).box(BZ.rock3, 0, 1.1, 0.18, 0.14, 0.03, 0.02);
    m.box(BZ.rock3, 0, 0.85, 0.18, 0.3, 0.04, 0.02).box(BZ.rock3, 0.1, 0.65, 0.18, 0.04, 0.3, 0.02);
    m.sph(BZ.snow, 0, 0.08, 0, 0.6, 0.18, 0.5);
  }),
  k8_asled: kpB((m) => {   // a sled left by the road, furs and a bundle on it
    for (const s of [-1, 1]) { m.box(BZ.wood2, s * 0.42, 0.06, 0, 0.06, 0.06, 2.2).beam(BZ.wood2, [s * 0.42, 0.06, 1.1], [s * 0.42, 0.45, 1.35], 0.06); for (const z of [-0.7, 0, 0.7]) m.box(BZ.wood2, s * 0.42, 0.2, z, 0.05, 0.28, 0.05); }
    m.box(BZ.wood, 0, 0.36, 0, 0.95, 0.06, 1.9).box(BZ.fur, 0, 0.5, -0.2, 0.85, 0.22, 1.2).box(BZ.fur2, 0.1, 0.72, -0.4, 0.5, 0.3, 0.5).box(BZ.cloth2, -0.2, 0.62, 0.45, 0.4, 0.2, 0.4);
    m.sph(BZ.snow, 0, 0.82, -0.3, 0.5, 0.1, 0.6);
  }),
  k8_arock: kpB((m) => { for (let j = 0; j < 4; j++) m.rock(4720 + j, j & 1 ? BZ.rock : BZ.rock2, (j - 1.5) * 0.9, -0.05, (hash(j + 4724) - 0.5) * 1.2, 0.6 + hash(j + 4725) * 0.5, 0.5 + hash(j + 4726) * 0.6, 0.6, false, 0.45, BZ.snow); }),
  k8_acliff: kpB((m) => {   // a wall of glacier: blue ice in layers, snow on top, icicles at its lip
    for (let j = 0; j < 6; j++) { const x = (j - 2.5) * 1.6, h = 4 + hash(j + 4730) * 6, z = (hash(j + 4731) - 0.5) * 1.2; m.box(j & 1 ? BZ.ice2 : BZ.ice3, x, h / 2, z, 1.7, h, 1.6, 0, (hash(j + 4732) - 0.5) * 0.3, 0); m.box(BZ.snow, x, h + 0.15, z, 1.8, 0.3, 1.7); for (let k = 0; k < 3; k++) m.cone(5, BZ.ice, x - 0.5 + k * 0.5, h - 0.4, z + 0.82, 0.08, 0.6, PI, 0, 0); m.box(BZ.ice, x, h * 0.45, z + 0.81, 1.6, 0.08, 0.02); }
  }),
  k8_aspire: kpB((m) => { for (let j = 0; j < 4; j++) { const h = 10 + hash(j + 4740) * 14, x = (j - 1.5) * 5; m.cone(6, j & 1 ? BZ.ice2 : BZ.ice3, x, h / 2, 0, 2 + h * 0.08, h).cone(6, BZ.snow, x, h * 0.78, 0, (2 + h * 0.08) * 0.36, h * 0.3); } })
};
AK_PROPS.k8_alamp.pool = 0;
AK_PROPS.k8_acliff.noShadow = AK_PROPS.k8_aspire.noShadow = true;
function akProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.14) return { n: 'k8_alamp', x: s * (H0 + 1.3), gap: rnd(9, 14), ry: s > 0 ? PI : 0 };
  if (r < 0.32) return { n: 'k8_afirs', x: s * (H0 + rnd(3, 8)), gap: rnd(6, 10), ry: rnd(0, 6.28) };
  if (r < 0.42) return { n: 'k8_aice', x: s * (H0 + rnd(2, 5)), gap: rnd(7, 12), ry: rnd(0, 6.28) };
  if (r < 0.5) return { n: 'k8_ayurt', x: s * (H0 + rnd(5, 8)), gap: rnd(16, 24), ry: s > 0 ? -PI / 2 + rnd(-0.4, 0.4) : PI / 2 + rnd(-0.4, 0.4) };
  if (r < 0.57) return { n: 'k8_atree', x: s * (H0 + rnd(2.2, 4)), gap: rnd(12, 18), ry: rnd(0, 6.28) };
  if (r < 0.65) return { n: 'k8_abalbal', x: s * (H0 + rnd(1.8, 3.2)), gap: rnd(10, 16), ry: (s > 0 ? -PI / 2 : PI / 2) + rnd(-0.5, 0.5) };
  if (r < 0.72) return { n: 'k8_asled', x: s * (H0 + rnd(2, 3.5)), gap: rnd(12, 18), ry: rnd(-0.4, 0.4) };
  if (r < 0.92) return { n: 'k8_arock', x: s * (H0 + rnd(2, 7)), gap: rnd(6, 10), ry: rnd(0, 6.28) };
  return { n: 'sign:6:' + rndi(0, 5), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function akBack(z, side) { const q = Math.random(); if (q < 0.5) addProp({ n: 'k8_afirs', x: side * rnd(12, 20), ry: rnd(0, 6.28) }, z, side, rnd(1.2, 1.8)); else if (q < 0.8) addProp({ n: 'k8_acliff', x: side * rnd(16, 24), ry: rnd(-0.3, 0.3) }, z, side, rnd(1, 1.5)); else addProp({ n: 'k8_aice', x: side * rnd(12, 18) }, z, side, rnd(1.4, 2)); return rnd(8, 14); }
function akFarProp(z, side) { addProp({ n: chance(0.35) ? 'k8_aspire' : 'k8_afirs', x: side * rnd(36, 70), ry: rnd(0, 6.28) }, z, side, rnd(1.2, 2.2)); return rnd(24, 46); }

// ---- obstacles (fitted): a drift with a broken sled runner, an overturned cargo sled, a fallen log under snow (jump); an ice arch, a
// beam gate hung with icicles (slide); a cluster of ice shards, a cairn (small); thin ice broken into dark water (the pit)
Object.assign(NEW_OB, {
  ak_drift() { const m = new MB(); m.sph(BZ.snow, 0, 0.3, 0, 1.15, 0.65, 0.7).sph(BZ.snow2, 0.5, 0.25, 0.2, 0.6, 0.5, 0.5).sph(BZ.snow, -0.6, 0.22, -0.1, 0.55, 0.45, 0.5); m.beam(BZ.wood2, [-0.3, 0.4, 0.3], [0.5, 1.0, 0.25], 0.08).beam(BZ.wood2, [0.5, 1.0, 0.25], [0.75, 0.9, 0.22], 0.07); m.cone(5, BZ.ice, -0.8, 0.5, 0.25, 0.1, 0.4, 0.3, 0, 0.4); return m.done(); },
  ak_sled() { const m = new MB(); m.box(BZ.wood, 0, 0.45, 0, 2.1, 0.08, 0.9, 0, 0, 0.08).box(BZ.wood2, 0, 0.82, -0.35, 2.0, 0.08, 0.08, 0, 0, 0.08); for (const s of [-1, 1]) m.beam(BZ.wood2, [s * 0.98, 0.0, 0.38], [s * 0.98, 0.95, 0.38], 0.07); m.box(BZ.fur, -0.3, 0.3, 0.1, 0.9, 0.5, 0.7).box(BZ.cloth2, 0.55, 0.28, 0.05, 0.6, 0.45, 0.6).box(BZ.wood2, 0.55, 0.28, 0.36, 0.62, 0.06, 0.02); m.sph(BZ.snow, 0, 0.92, 0, 1.0, 0.12, 0.45); return m.done(); },
  ak_log() { const m = new MB(); m.cylX(8, BZ.wood2, 0, 0.42, 0, 0.4, 2.3).cyl(8, BZ.wood, -1.15, 0.42, 0, 0.36, 0.02, 0, 0, PI / 2).cyl(8, BZ.wood, 1.15, 0.42, 0, 0.36, 0.02, 0, 0, PI / 2); m.sph(BZ.snow, 0, 0.78, 0, 1.15, 0.16, 0.36).sph(BZ.snow, -0.6, 0.2, 0.4, 0.5, 0.25, 0.3); for (let k = 0; k < 3; k++) m.cone(5, BZ.ice, -0.8 + k * 0.8, 0.12, 0.38, 0.05, 0.22, PI, 0, 0); return m.done(); },
  ak_arch() { const m = new MB(); for (const s of [-1, 1]) { m.box(s > 0 ? BZ.ice2 : BZ.ice3, s * 1.1, 1.05, 0, 0.34, 2.1, 0.5, 0, 0, s * 0.04).cone(5, BZ.ice, s * 1.1, 0.1, 0.25, 0.25, 0.3); } m.box(BZ.ice, 0, 1.68, 0, 2.6, 0.36, 0.55).box(BZ.snow, 0, 1.92, 0, 2.6, 0.14, 0.6); for (let k = 0; k < 7; k++) m.cone(5, k & 1 ? BZ.ice : BZ.glint, -0.9 + k * 0.3, 1.36, 0.1, 0.07, 0.3 + (k % 3) * 0.08, PI, 0, 0); m.glow(G.box, BZ.glint, 0, 1.6, 0.28, 2.2, 0.03, 0.01); return m.done(); },
  ak_gate() { const m = new MB(); for (const s of [-1, 1]) { m.cyl(6, BZ.wood2, s * 1.12, 1.15, 0, 0.11, 2.3).cyl(6, BZ.snow, s * 1.12, 2.34, 0, 0.13, 0.08); } m.box(BZ.wood, 0, 1.62, 0, 2.5, 0.2, 0.2).box(BZ.snow, 0, 1.76, 0, 2.5, 0.1, 0.24); for (let k = 0; k < 9; k++) m.cone(5, BZ.ice, -1.0 + k * 0.25, 1.4, 0.06, 0.05, 0.18 + (k % 3) * 0.06, PI, 0, 0); for (let k = 0; k < 4; k++) m.box([BZ.cloth, BZ.cloth2, BZ.cloth3, BZ.felt][k], -0.75 + k * 0.5, 1.33, -0.08, 0.08, 0.34, 0.02, 0, 0, (k - 1.5) * 0.12); return m.done(); },
  ak_shard() { const m = new MB(); for (let j = 0; j < 4; j++) m.cone(5, [BZ.ice, BZ.ice2, BZ.glint, BZ.ice][j], (j - 1.5) * 0.16, 0.2 + (j & 1) * 0.04, (j & 1) * 0.1, 0.08, 0.4 + (j & 1) * 0.08, 0.2 * (j - 1.5), j, 0); m.sph(BZ.snow, 0, 0.04, 0, 0.36, 0.08, 0.3); return m.done(); },
  ak_cairn() { const m = new MB(); for (let j = 0; j < 4; j++) m.rock(4760 + j, j & 1 ? BZ.rock : BZ.rock2, 0, j * 0.1, 0, 0.3 - j * 0.05, 0.12, 0.28 - j * 0.05, false, 0.3, BZ.snow); m.sph(BZ.snow, 0, 0.42, 0, 0.1, 0.05, 0.1); return m.done(); }
});
for (const k of ['ak_drift', 'ak_sled', 'ak_log', 'ak_arch', 'ak_gate', 'ak_shard', 'ak_cairn']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  ak_drift: { t: 'low', h1: 1.0, d: 1.2, hw: 1.15 }, ak_sled: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 }, ak_log: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 },
  ak_icepit: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, ak_arch: { t: 'high', h0: 1.15, h1: 2.1, d: 0.6, hw: 1.15 }, ak_gate: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15 },
  ak_shard: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }, ak_cairn: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }
});
K8_PIT.ak_icepit = k8PitB(BZ.ice3, BZ.iceD, false, (rim, w, len) => {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rim.box(i & 1 ? BZ.ice : BZ.ice2, -0.9 + i * 0.45, 0.02, s * (len / 2 + 0.1), 0.42, 0.05, 0.2, 0, (i - 2) * 0.15, (i & 1) * 0.06);
  for (const s of [-1, 1]) rim.box(BZ.snow2, s * 1.12, 0.03, 0, 0.12, 0.06, len + 0.3);
}, (inn, w, len, dep) => { for (let i = 0; i < 5; i++) inn.box(i & 1 ? BZ.ice : BZ.glint, -0.7 + (i % 3) * 0.7, -dep + 0.5, -0.8 + Math.floor(i / 3) * 1.2 + (i & 1) * 0.3, 0.45, 0.08, 0.4, 0, i, 0.08); inn.glow(G.box, BZ.ice3, 0, -dep + 0.47, 0, w * 0.9, 0.01, len * 0.9); });
Object.assign(TRAP_HINT, { ak_icepit: '↑ İNCE BUZ · ATLA' });

// ---- blocks: a long block of glacier ice, layered and cracked, snow on top (parked); a cargo sled train, carved prow first (oncoming)
function akBlock(mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (!mover) {
    segs(L - 0.1, 3.0, (zc, l, i, n) => {
      const z = zc - 0.05;
      m.box(i & 1 ? BZ.ice2 : shade(BZ.ice2, 0.92), 0, H / 2, z, 2.3, H, l + 0.01);
      for (const s of [-1, 1]) {
        for (let y = 0.5; y < H; y += 0.6 + hash(i * 3 + y * 7 + 4770) * 0.3) m.box(y % 1.2 < 0.6 ? BZ.ice : BZ.ice3, s * 1.155, y, z, 0.02, 0.06, l);
        if (i % 2 === 0) m.box(BZ.iceD, s * 1.16, 1.2 + hash(i + 4771) * 1.2, z + (hash(i + 4772) - 0.5) * l * 0.5, 0.02, 0.5, 0.6, 0, 0, 0.3);
        for (let k = 0; k < Math.floor(l / 0.6); k++) m.cone(5, BZ.ice, s * 1.17, H - 0.2, z - l / 2 + 0.3 + k * 0.6, 0.06, 0.4, PI, 0, 0);
      }
      m.box(BZ.snow, 0, H + 0.08, z, 2.34, 0.16, l - 0.02);
      for (let k = 0; k < 2; k++) m.sph(BZ.snow2, (hash(i * 7 + k + 4773) - 0.5) * 1.4, H + 0.16, z + (hash(i * 11 + k + 4774) - 0.5) * l * 0.7, 0.4, 0.1, 0.5);
    });
    m.box(BZ.ice, 0, H / 2, 0.03, 2.36, H + 0.04, 0.08);
    m.cylX(8, BZ.snow3, -0.3, 1.4, 0.06, 0.55, 0.6).box(BZ.iceD, 0.45, 2.1, 0.08, 0.7, 0.4, 0.02, 0, 0, 0.4);   // a boulder and a dark shape frozen in the front face
    for (let k = 0; k < 5; k++) m.cone(5, BZ.glint, -0.9 + k * 0.45, H - 0.25, 0.1, 0.07, 0.5, PI, 0, 0);
    m.glow(G.box, BZ.glint, -0.5, 2.6, 0.08, 0.6, 0.03, 0.01, 0, 0, 0.5).glow(G.box, BZ.glint, 0.4, 0.8, 0.08, 0.5, 0.03, 0.01, 0, 0, -0.4);
  } else {
    segs(L - 0.6, 4.5, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      for (const s of [-1, 1]) { m.box(BZ.wood2, s * 0.95, 0.08, z, 0.12, 0.12, cl + 0.2); for (let k = 0; k <= Math.floor(cl / 1.2); k++) m.box(BZ.wood2, s * 0.95, 0.32, z - cl / 2 + 0.2 + k * 1.2, 0.08, 0.4, 0.08); }
      m.box(BZ.wood, 0, 0.58, z, 2.2, 0.16, cl);
      m.box(BZ.wood2, -0.5, 1.2, z - cl * 0.2, 1.1, 1.1, cl * 0.5).box(BZ.wood, 0.55, 1.05, z + cl * 0.2, 1.0, 0.8, cl * 0.45).box(BZ.fur, 0, 2.2, z, 2.2, 1.2, cl - 0.2).box(BZ.fur2, 0, 2.85, z, 1.9, 0.3, cl - 0.4);
      for (const s of [-1, 1]) { m.box(BZ.cloth2, s * 1.11, 2.2, z, 0.02, 0.6, cl - 0.4); m.box(BZ.wood2, s * 1.1, 1.6, z, 0.04, 0.06, cl - 0.1); for (let k = 0; k < 3; k++) m.box(BZ.wood2, s * 1.1, 2.2, z - cl / 2 + 0.4 + k * (cl - 0.8) / 2, 0.05, 1.3, 0.05); }
      m.box(BZ.snow, 0, H - 0.1, z, 2.1, 0.2, cl - 0.3);
      if (i < n - 1) m.box(BZ.wood2, 0, 0.5, z - cl / 2 - 0.15, 0.3, 0.12, 0.4);
    });
    // the prow: runners curling up in front, a carved post with a ram's horns, a lantern
    for (const s of [-1, 1]) m.beam(BZ.wood2, [s * 0.95, 0.1, 0.2], [s * 0.95, 1.1, 0.7], 0.12).beam(BZ.wood2, [s * 0.95, 1.1, 0.7], [s * 0.8, 1.5, 0.55], 0.1);
    m.box(BZ.wood, 0, 1.75, -0.05, 2.24, 2.6, 0.5).box(BZ.cloth, 0, 1.75, 0.22, 1.6, 1.8, 0.04).box(BZ.cloth3, 0, 1.75, 0.25, 1.2, 1.4, 0.02);
    for (let k = 0; k < 4; k++) m.box(BZ.cloth2, 0, 1.2 + k * 0.38, 0.26, 1.0, 0.06, 0.01);
    m.cyl(6, BZ.wood2, 0, 3.3, 0.1, 0.1, 1.0).sph(BZ.wood, 0, 3.85, 0.12, 0.2, 0.2, 0.22);
    for (const s of [-1, 1]) m.beam(BZ.felt2, [s * 0.12, 3.92, 0.1], [s * 0.45, 4.0, 0.25], 0.07).beam(BZ.felt2, [s * 0.45, 4.0, 0.25], [s * 0.4, 3.75, 0.35], 0.06);
    m.glow(G.box, BZ.lamp, 0.85, 0.85, 0.42, 0.22, 0.28, 0.22).glow(G.box, BZ.lamp, -0.85, 0.85, 0.42, 0.22, 0.28, 0.22);
  }
  return m.done();
}
const akRamp = k8RampB(BZ.snow2, BZ.snow, BZ.ice, BZ.wood2, (m, along) => { for (let k = 0; k < 4; k++) { const [z, y] = along((k + 0.5) / 4, 0.06); m.box(BZ.ice2, 0.6 * (k & 1 ? 1 : -1), y, z, 0.5, 0.02, 0.3); } });
const akStep = k8StepB(BZ.ice2, BZ.ice3, BZ.snow, false, (m, zc, l, i, H) => { m.box(BZ.snow, 0, H + 0.05, zc, 2.2, 0.08, l - 0.1); if (hash(i * 9 + 4780) < 0.5) m.cone(5, BZ.glint, (hash(i * 3 + 4781) - 0.5) * 1.6, H + 0.25, zc, 0.08, 0.4); });

// ---- biome traps: ice cracks open in a lane and a geyser of freezing spray bursts up (G, change lanes); a cluster of icicles swings
// under an ice arch (Y, slide); a giant snowball rolls across (O)
Object.assign(OBK, {
  ak_crack: { t: 'wall', h1: 5, d: 1.4, hw: 1.0, nofit: true }, ak_swice: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  ak_snowball: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true }
});
Object.assign(TRAP_HINT, { ak_crack: '↔ ÇATLAYAN BUZDAN KAÇ', ak_swice: '↓ SARKITIN ALTINDAN KAY', ak_snowball: '↑ KAR TOPUNDAN ATLA · YA DA KAÇ' });
TRAP_OBJ.ak_crack = k8VentObj('ak_crack', (m) => {
  m.cyl(16, BZ.ice2, 0, 0.015, 0, 0.95, 0.03).cyl(16, BZ.ice3, 0, 0.02, 0, 0.55, 0.03);
  for (let k = 0; k < 8; k++) { const a = k * PI / 4 + 0.2, l = 0.7 + hash(k + 4790) * 0.5; m.box(BZ.iceD, Math.cos(a) * l / 2, 0.035, Math.sin(a) * l / 2, l, 0.01, 0.05, 0, -a, 0); m.gbox(BZ.ice, Math.cos(a) * l / 2, 0.04, Math.sin(a) * l / 2, l * 0.8, 0.005, 0.02, 0, -a, 0); }
  for (let k = 0; k < 5; k++) { const a = k * 1.25; m.box(BZ.ice, Math.cos(a) * 0.95, 0.06, Math.sin(a) * 0.95, 0.35, 0.1, 0.25, 0, a, 0.2); }
}, (m) => { m.glow(G.cyl16, BZ.ice, 0, 2.5, 0, 0.45, 5, 0.45); m.glow(G.cyl16, BZ.glint, 0, 2.5, 0, 0.25, 5, 0.25); for (let k = 0; k < 6; k++) m.cone(5, BZ.ice2, Math.cos(k * 1.05) * 0.55, 0.5, Math.sin(k * 1.05) * 0.55, 0.16, 1.0, Math.sin(k * 1.05) * 0.3, 0, -Math.cos(k * 1.05) * 0.3); }, BZ.ice);
function buildSwIce() {   // pivot at the origin: a chain of ice down to a heavy cluster of icicles
  const m = new MB();
  for (let i = 0; i < 4; i++) m.box(BZ.ice3, 0, -0.1 - i * 0.2, 0, 0.12, 0.18, 0.12, 0, i * 0.8, 0);
  m.ico(BZ.ice2, 0, -1.2, 0, 0.6, 0.45, 0.6).ico(BZ.snow, 0, -0.95, 0, 0.5, 0.2, 0.5);
  for (let k = 0; k < 9; k++) { const a = k * 0.7, rr = 0.15 + (k % 3) * 0.17; m.cone(5, k & 1 ? BZ.ice : BZ.glint, Math.cos(a) * rr, -1.75 - (k % 3) * 0.1, Math.sin(a) * rr, 0.13, 0.9 - (k % 3) * 0.15, PI, 0, 0); }
  m.glow(G.cone5, BZ.glint, 0, -1.8, 0, 0.1, 0.8, 0.1, PI, 0, 0);
  return m.done();
}
TRAP_OBJ.ak_swice = () => {
  const g = new THREE.Group();
  g.add(litObj('ak_swiceF', (m) => {
    for (const s of [-1, 1]) { m.box(s > 0 ? BZ.ice2 : BZ.ice3, s * 1.45, 1.8, 0, 0.4, 3.6, 0.5).sph(BZ.snow, s * 1.45, 0.15, 0, 0.5, 0.25, 0.45); }
    m.box(BZ.ice, 0, 3.5, 0, 3.4, 0.4, 0.55).box(BZ.snow, 0, 3.76, 0, 3.4, 0.14, 0.6);
    for (let k = 0; k < 6; k++) m.cone(5, BZ.ice, -1.3 + k * 0.52, 3.2, 0.12, 0.06, 0.3, PI, 0, 0);
  }));
  return g;
};
TRAP_OBJ.ak_snowball = k8RollObj('ak_snowM', () => {
  const m = new MB(); m.ico(BZ.snow, 0, 0, 0, 0.58, 0.56, 0.58);
  for (let k = 0; k < 7; k++) { const a = k * 0.9, b = k * 1.7; m.sph(k & 1 ? BZ.snow2 : BZ.snow3, Math.cos(a) * Math.cos(b) * 0.5, Math.sin(b) * 0.45, Math.sin(a) * Math.cos(b) * 0.5, 0.18, 0.12, 0.18); }
  m.box(BZ.wood2, 0.2, 0.3, 0.45, 0.5, 0.05, 0.05, 0.3, 0.5, 0.4).rock(4795, BZ.rock2, -0.3, -0.1, 0.45, 0.14, 0.1, 0.12, false, 0.3);
  return m.done();
});
Object.assign(TRAP_AN, {
  ak_crack: k8VentAn([BZ.ice, BZ.glint, BZ.snow, BZ.ice2], 'shard', 'frost'),
  ak_swice(o, a) {
    const r = swingBob(o, 'ak_swiceB', buildSwIce), t = o.tr;
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('frost'); }
  },
  ak_snowball(o, a) { rollAcross(o, a, 0.58, [BZ.snow, BZ.snow2, BZ.glint], 'rumble'); }
});
cached('ak_swiceB', buildSwIce);

// ---- the small enemy: an ice wolf leaps out of the drifts into a lane and stands there snarling (E, change lanes). A beast of frost:
// faceted blue ice, a ridge of spikes down its back, a beard of icicles, eyes of cold cyan light, rime breath
function mnIceWolfMB() {
  const m = new MB();
  m.ico(BZ.ice2, 0, 1.0, 0, 0.42, 0.42, 0.85).ico(BZ.ice, 0, 1.15, 0.5, 0.45, 0.48, 0.45).ico(BZ.snow2, 0, 1.0, 0.72, 0.34, 0.3, 0.2);
  for (const s of [-1, 1]) for (const z of [-0.55, 0.45]) { m.box(BZ.ice2, s * 0.24, 0.48, z, 0.16, 0.95, 0.18, 0, 0, s * 0.06).box(BZ.ice, s * 0.26, 0.05, z + 0.06, 0.2, 0.1, 0.26); for (let c = 0; c < 2; c++) m.cone(5, BZ.glint, s * (0.2 + c * 0.1), 0.05, z + 0.2, 0.03, 0.12, PI / 2, 0, 0); }
  // head: a long faceted muzzle, jaw open, icicle teeth and beard, pointed shard ears, glowing eyes
  m.ico(BZ.ice, 0, 1.5, 0.9, 0.32, 0.3, 0.34).box(BZ.ice2, 0, 1.44, 1.22, 0.22, 0.16, 0.42, 0.12, 0, 0).box(BZ.ice3, 0, 1.28, 1.18, 0.18, 0.06, 0.36, -0.25, 0, 0);
  for (let k = 0; k < 4; k++) m.cone(5, BZ.glint, -0.06 + k * 0.04, 1.33, 1.3 - k * 0.04, 0.02, 0.08, PI, 0, 0);
  for (let k = 0; k < 5; k++) m.cone(5, BZ.glint, -0.12 + k * 0.06, 1.12, 0.98, 0.03, 0.28, PI, 0, 0);
  for (const s of [-1, 1]) { m.cone(5, BZ.ice2, s * 0.17, 1.86, 0.82, 0.08, 0.34, -0.2, 0, s * 0.3); m.gsph(BZ.eye, s * 0.13, 1.58, 1.15, 0.07); for (let k = 0; k < 3; k++) m.cone(5, k & 1 ? BZ.glint : BZ.ice, s * 0.42, 1.3 - k * 0.1, 0.45 - k * 0.22, 0.07, 0.45, 0, 0, -s * (1.0 + k * 0.15)); }
  // the spine: shards of ice standing up along the back, the tail a fan of icicles
  for (let k = 0; k < 6; k++) m.cone(5, k & 1 ? BZ.ice : BZ.glint, 0, 1.45 - k * 0.04, 0.55 - k * 0.24, 0.08, 0.38 - k * 0.03, -0.35, 0, 0);
  for (let k = 0; k < 3; k++) m.cone(5, BZ.ice, (k - 1) * 0.1, 1.15, -0.95, 0.07, 0.6, -1.7 + (k - 1) * 0.15, (k - 1) * 0.3, 0);
  m.glow(G.sph, BZ.ice, 0, 1.05, 0.1, 0.32, 0.3, 0.6);
  return m.done();
}
Object.assign(OBK, { mn_icewolf: { t: 'wall', h1: 2.3, d: 1.2, hw: 0.75, nofit: true } });
Object.assign(TRAP_HINT, { mn_icewolf: '↔ BUZ KURDUNDAN KAÇ' });
TRAP_OBJ.mn_icewolf = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const md = makeModel(cached('mn:icewolf', mnIceWolfMB), true, MAT.vcOb); md.scale.setScalar(1.25); b.add(md); g.userData.b = b; return g; };
TRAP_AN.mn_icewolf = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, u = clamp((t.aI + 14 - a) / 14, 0, 1), side = s * (ROAD_HALF + 2.4 - laneX(o.lane) * s), x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (u <= 0) { U.b.position.set(side, -0.6, 0); U.b.rotation.set(0, -s * PI / 2, 0); return; }
  if (u < 1) {
    U.b.position.set(lerp(side, 0, u), Math.sin(u * PI) * 1.6 - 0.6 * (1 - u), 0); U.b.rotation.set(-Math.sin(u * PI) * 0.35, lerp(-s * PI / 2, -s * 0.75, smooth(u)), 0);
    if (Math.random() < 0.7 * FR) addPart(x + U.b.position.x, U.b.position.y + 0.8, zc, rnd(-0.3, 0.3), rnd(0, 0.6), rnd(-0.3, 0.3), rnd(0.4, 0.8), pick([BZ.snow, BZ.ice, BZ.glint]), rnd(0.06, 0.12), -2, true);
    if (!t.howl) { t.howl = true; sfx('howl'); }
    return;
  }
  if (!t.land) { t.land = true; sfx('shard'); for (let i = 0; i < 16; i++) addPart(x + rnd(-0.6, 0.6), 0.1, zc + rnd(-0.6, 0.6), rnd(-2, 2), rnd(1.5, 3.5), rnd(-1, 1), rnd(0.4, 0.8), pick([BZ.snow, BZ.snow2, BZ.ice]), rnd(0.06, 0.12), -9, true); }
  U.b.position.set(Math.sin(time * 6 + o.z1) * 0.05, 0, 0); U.b.rotation.set(Math.sin(time * 4 + o.z1) * 0.04, -s * 0.75 + Math.sin(time * 2.5 + o.z1) * 0.15, 0);
  if (Math.random() < 0.3 * FR) addPart(x + rnd(-0.1, 0.1), 1.6, zc + 1.5, rnd(-0.2, 0.2), rnd(0, 0.3), rnd(0.4, 1), rnd(0.5, 0.9), pick([BZ.snow, BZ.glint]), rnd(0.08, 0.14), 0.3);
};

// ---- the boss: the Buz Canavarı. A beast of glacier ice the size of a house, crouched beside the road: a chest of faceted blue ice
// under a mane of rime, a ridge of icicle spikes down its back, front legs like pillars, a long head with an icicle beard and eyes of
// cyan light, a tail of icicles. It slams a forepaw to hurl a block of ice, breathes frost along the road, and sweeps its tail
const AKB = { s: 1.45 };
function akbPart(key, fn) { return makeModel(cached('akb:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function akbBuild() {
  const root = new THREE.Group(), R = { root };
  const body = new THREE.Group(); body.scale.setScalar(AKB.s); root.add(body); R.body = body;
  body.add(akbPart('torso', (m) => {
    m.ico(BZ.ice2, 0, 1.6, -0.9, 1.25, 1.1, 1.5).ico(BZ.ice, 0, 2.6, 0.4, 1.15, 1.25, 1.05).ico(BZ.snow2, 0, 2.3, 1.0, 0.85, 0.9, 0.55).ico(BZ.snow, 0, 3.2, 0.7, 0.9, 0.55, 0.6);
    for (let k = 0; k < 8; k++) { const z = 0.6 - k * 0.42, y = 3.55 - k * 0.22; m.cone(5, k & 1 ? BZ.ice : BZ.glint, 0, y, z, 0.2, 0.9 - k * 0.05, -0.5, 0, 0); }
    for (const s of [-1, 1]) {
      m.ico(BZ.ice3, s * 0.95, 0.9, -1.4, 0.55, 0.85, 0.95).box(BZ.ice2, s * 1.0, 0.15, -0.8, 0.5, 0.3, 0.9);
      for (let c = 0; c < 3; c++) m.cone(5, BZ.glint, s * (0.85 + c * 0.13), 0.1, -0.3, 0.05, 0.28, PI / 2, 0, 0);
      for (let k = 0; k < 3; k++) m.cone(5, BZ.ice, s * 1.1, 2.6 - k * 0.35, 0.5 - k * 0.3, 0.14, 0.6, 0, 0, s * 1.2);
    }
    for (let k = 0; k < 6; k++) m.cone(5, BZ.ice, 0, 0.6 + k * 0.08, -2.3 - k * 0.32, 0.26 - k * 0.03, 0.8, -1.25 + k * 0.18, 0, 0);
    m.glow(G.sph, BZ.ice, 0, 2.5, 0.6, 0.6, 0.8, 0.5);
  }));
  const leg = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.75, 2.5, 0.9); body.add(sh);
    sh.add(akbPart('leg' + (side > 0 ? 'R' : 'L'), (m) => {
      m.ico(BZ.ice2, 0, -0.85, 0.02, 0.36, 0.75, 0.4).ico(BZ.ice, 0, -1.75, 0.1, 0.3, 0.6, 0.34).ico(BZ.ice, 0, -0.2, 0, 0.45, 0.55, 0.5).box(BZ.ice, 0, -2.35, 0.2, 0.62, 0.3, 0.8);
      for (let c = 0; c < 4; c++) m.cone(5, BZ.glint, -0.22 + c * 0.15, -2.45, 0.62, 0.05, 0.3, PI / 2, 0, 0);
      for (let k = 0; k < 3; k++) m.cone(5, BZ.ice3, side * 0.25, -0.6 - k * 0.5, -0.1, 0.06, 0.3, 0, 0, side * 1.3);
    }));
    return sh;
  };
  R.legR = leg(1); R.legL = leg(-1);
  const head = new THREE.Group(); head.position.set(0, 3.7, 1.2); body.add(head); R.head = head;
  head.add(akbPart('head', (m) => {
    m.ico(BZ.ice, 0, 0.3, 0.1, 0.62, 0.58, 0.66).box(BZ.ice2, 0, 0.24, 0.85, 0.46, 0.36, 0.9, 0.08, 0, 0).box(BZ.ice3, 0, 0.42, 0.95, 0.34, 0.08, 0.7, 0.18, 0, 0);
    for (const s of [-1, 1]) { m.gsph(BZ.eye, s * 0.26, 0.48, 0.58, 0.08); m.box(BZ.ice3, s * 0.26, 0.6, 0.56, 0.22, 0.05, 0.08, 0, 0, s * 0.3); m.cone(5, BZ.ice2, s * 0.36, 1.0, 0.0, 0.14, 0.7, -0.25, 0, s * 0.35); m.cone(5, BZ.glint, s * 0.36, 1.0, 0.0, 0.07, 0.5, -0.25, 0, s * 0.35); }
    for (let k = 0; k < 6; k++) m.cone(5, BZ.glint, -0.18 + k * 0.07, 0.04, 1.2 - k * 0.04, 0.03, 0.14, PI, 0, 0);
    for (let k = 0; k < 9; k++) { const a = -1.1 + k * 0.275; m.cone(5, k & 1 ? BZ.ice : BZ.snow, Math.sin(a) * 0.55, -0.2, 0.35 + Math.cos(a) * 0.3, 0.07, 0.5, PI, 0, 0); }
  }));
  const jaw = new THREE.Group(); jaw.position.set(0, 0.1, 0.5); head.add(jaw); R.jaw = jaw;
  jaw.add(akbPart('jaw', (m) => { m.box(BZ.ice3, 0, -0.06, 0.4, 0.4, 0.14, 0.8).box(BZ.iceD, 0, 0.02, 0.4, 0.32, 0.04, 0.7); for (let k = 0; k < 5; k++) m.cone(5, BZ.glint, -0.14 + k * 0.07, 0.06, 0.65 - k * 0.04, 0.025, 0.12); }));
  R.block = litObj('akb:block', (m) => { m.ico(BZ.ice2, 0, 0, 0, 0.7, 0.6, 0.7); m.ico(BZ.glint, 0.15, 0.2, 0.2, 0.3, 0.25, 0.3); }); R.block.visible = false; root.add(R.block);
  return R;
}
function akbFrostMB() {   // a row of ice spikes across the road, raised by the beast's breath
  const m = new MB();
  for (let i = 0; i < 22; i++) { const x = -6.4 + i * 0.6, h = 0.55 + hash(i + 4800) * 0.4, lean = (hash(i + 4801) - 0.5) * 0.4; m.cone(5, [BZ.ice, BZ.ice2, BZ.glint][i % 3], x, h / 2, (hash(i + 4802) - 0.5) * 0.4, 0.2, h, (hash(i + 4803) - 0.5) * 0.3, i, lean); }
  m.box(BZ.snow2, 0, 0.03, 0, 13, 0.06, 0.9).glow(G.box, BZ.ice, 0, 0.07, 0, 13, 0.02, 0.5);
  return m.done();
}
function akbTailMB() { const m = new MB(); for (let i = 0; i < 26; i++) { const x = -0.3 - i * 0.42, r = 0.28 - i * 0.006; m.ico(i & 1 ? BZ.ice2 : BZ.ice, x, 0, 0, r * 1.3, r, r); m.cone(5, BZ.glint, x, r + 0.12, 0, 0.06, 0.3); m.cone(5, BZ.glint, x, -r - 0.1, 0, 0.05, 0.24, PI, 0, 0); } m.cone(6, BZ.glint, -11.3, 0, 0, 0.22, 0.8, 0, 0, PI / 2); m.glow(G.box, BZ.ice, -5.5, 0, 0, 10.5, 0.06, 0.06); return m.done(); }
Object.assign(OBK, {
  akb_ice: { t: 'wall', h1: 9, d: 1.6, hw: 1.05, nofit: true }, akb_frost: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, akb_tail: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  akb_frostvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, akb_tailvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['akb_frost', 'akb_tail'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { akb_ice: '↔ BUZ KÜTLESİNDEN KAÇ', akb_frost: '↑ BUZ DİKENLERİNDEN ATLA', akb_tail: '↓ KUYRUĞUN ALTINDAN KAY' });
TRAP_OBJ.akb_ice = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('akb:iceL', (m) => { m.ico(BZ.ice2, 0, 0.75, 0, 1.0, 0.85, 0.9).ico(BZ.ice, 0.25, 1.3, 0.2, 0.55, 0.45, 0.5).ico(BZ.ice3, -0.4, 0.4, -0.2, 0.5, 0.4, 0.5); for (let k = 0; k < 5; k++) m.cone(5, BZ.glint, Math.cos(k * 1.25) * 0.7, 1.0 + (k & 1) * 0.3, Math.sin(k * 1.25) * 0.6, 0.12, 0.7, Math.sin(k * 1.25) * 0.5, 0, -Math.cos(k * 1.25) * 0.5); m.sph(BZ.snow, 0, 0.05, 0, 1.2, 0.1, 1.1); })); b.add(glowObj('akb:iceG', (m) => { m.glow(G.sph, BZ.ice, 0, 0.8, 0, 0.6, 0.5, 0.55); })); g.userData.b = b; return g; };
TRAP_AN.akb_ice = (o, a) => k8FallAn(o, a, { fall: 16, dx: 9, y0: 12, dz: 6, trail: [BZ.snow, BZ.ice, BZ.glint], burst: [BZ.snow, BZ.ice, BZ.ice2, BZ.glint], snd: 'shard' });
TRAP_OBJ.akb_frostvis = () => { const g = new THREE.Group(), w = makeModel(cached('akb:frost', akbFrostMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.akb_frostvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)), 1);
  if (e > 0.05 && e < 1 && Math.random() < 0.8 * FR) addPart(s * (1 - e) * 10 - s * 6 + rnd(-1, 1), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(0.2, 1), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([BZ.snow, BZ.glint, BZ.ice]), rnd(0.1, 0.2), 0.3);
  if (!t.up && e > 0.3) { t.up = true; sfx('frost'); sfx('shard'); addShake(1.5); }
};
TRAP_OBJ.akb_tailvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('akb:tail', akbTailMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.akb_tailvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 7) * 0.05);
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('whoosh'); }
};
CRS.buzcan = {
  intro: 'BUZ CANAVARI UYANDI!', outro: 'CANAVAR BUZA DÖNDÜ!',
  cry() { sfx('howl'); sfx('roar'); },
  sched(second) { return [['wall', 8], ['low', 11], ['high', 14], ['wall', 17], ['low', 20]]; },
  build: akbBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('akb_ice', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'akb_frostvis' : 'akb_tailvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'akb_frost' : 'akb_tail', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = crRel(d, U), t = time;
    R.root.position.set(s * (ROAD_HALF + 3.6), 0, zOf(dist + rel));
    R.root.rotation.y = -s * 0.55;
    R.body.rotation.set(0.03 * Math.sin(t * 1.1), 0, 0);
    R.head.rotation.set(-0.05 + 0.06 * Math.sin(t * 1.4), 0.15 * Math.sin(t * 0.6), 0); R.jaw.rotation.x = 0.1 + 0.08 * Math.sin(t * 3);
    let pR = 0, pL = 0, lean = 0;
    const thr = crAct(['akb_ice'], 26, 3), br = crAct(['akb_frostvis'], 22, 4), sw = crAct(['akb_tailvis'], 22, 6);
    R.block.visible = false;
    if (thr) {
      const a = (thr.z1 + thr.z2) / 2 - dist, k = clamp((thr.tr.aI + 26 - a) / 10, 0, 1);
      pR = -1.3 * Math.sin(k * PI); lean = -0.12 * k;
      if (a > thr.tr.aI + 16) { R.block.visible = true; R.block.position.set(s > 0 ? -1.4 : 1.4, lerp(0.8, 6.5, smooth(k)), lerp(2.5, 1.5, k)); R.block.rotation.set(t * 3, t * 2, 0); }
      if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('roar'); }
    }
    if (br) {
      const a = (br.z1 + br.z2) / 2 - dist, k = clamp((br.tr.aS + 22 - a) / 8, 0, 1);
      R.head.rotation.x = lerp(R.head.rotation.x, 0.45, k); R.jaw.rotation.x = lerp(R.jaw.rotation.x, 0.55, k); lean = 0.15 * k;
      if (k > 0.3 && Math.random() < 1.2 * FR) { const hx = R.root.position.x - s * 1.6; addPart(hx + rnd(-0.6, 0.6), rnd(2.5, 4.5), dist - R.root.position.z + rnd(-1, 1), -s * rnd(3, 6), rnd(-1.5, 0), rnd(-0.5, 0.5), rnd(0.6, 1), pick([BZ.snow, BZ.glint, BZ.ice]), rnd(0.12, 0.25), -1, true); }
    }
    if (sw) { const a = (sw.z1 + sw.z2) / 2 - dist, k = clamp((sw.tr.aS + 22 - a) / 12, 0, 1); R.body.rotation.y = s * 0.35 * Math.sin(k * PI); }
    R.legR.rotation.set(pR, 0, 0); R.legL.rotation.set(pL, 0, 0); R.body.rotation.x += lean;
    if (Math.random() < 0.5 * FR) addPart(R.root.position.x + rnd(-2, 2), rnd(0.2, 5), dist - R.root.position.z + rnd(-2, 2), rnd(-0.2, 0.2), rnd(-0.4, 0.2), rnd(-0.2, 0.2), rnd(0.8, 1.4), pick([BZ.snow, BZ.glint]), rnd(0.06, 0.12), -0.5);
  }
};
FIN_HIT.buzcan = 'BUZ CANAVARI PARÇALANDI!';

// ---- the big event: ÇIĞ GELİYOR! An avalanche off the glacier: blocks of ice tumble into red-marked lanes, slides of snow pour across
// the road leaving one lane clear behind a ridge of rock, and a blizzard closes in white
Object.assign(OBK, {
  ak_avblock: { t: 'wall', h1: 9, d: 1.5, hw: 1.0, nofit: true }, ak_slide: { t: 'low', h1: 0.5, d: 2.2, hw: 1.3, nofit: true },
  ak_slidevis: { t: 'deco', h1: 0, d: 2.2, hw: 0, nofit: true }
});
TRAP_NONE.add('ak_slide');
Object.assign(TRAP_HINT, { ak_avblock: '↔ KIZIL İŞARETTEN ÇEKİL', ak_slide: '↔ AÇIK ŞERİTTEN GEÇ · YA DA ATLA' });
TRAP_OBJ.ak_avblock = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('ak:avb', (m) => { m.ico(BZ.snow2, 0, 0.8, 0, 1.0, 0.85, 0.95).ico(BZ.ice2, 0.3, 0.6, 0.35, 0.6, 0.55, 0.5).ico(BZ.ice3, -0.35, 1.2, -0.1, 0.55, 0.45, 0.5).ico(BZ.snow, 0.1, 1.5, 0.1, 0.5, 0.3, 0.5); m.rock(4810, BZ.rock2, -0.5, 0.1, 0.4, 0.35, 0.3, 0.3, false, 0.4, BZ.snow); for (let k = 0; k < 6; k++) m.sph(BZ.snow, Math.cos(k * 1.05) * 1.0, 0.08, Math.sin(k * 1.05) * 0.9, 0.35, 0.14, 0.3); })); g.userData.b = b; return g; };
TRAP_AN.ak_avblock = (o, a) => k8FallAn(o, a, { fall: 14, dx: 10, y0: 16, dz: 14, trail: [BZ.snow, BZ.snow2, BZ.glint], burst: [BZ.snow, BZ.snow2, BZ.ice, BZ.glint], snd: 'crash' });
function akSlideMB(cool) {
  const m = new MB();
  if (cool) { m.box(BZ.snow3, 0, 0.02, 0, 2.2, 0.04, 2.0); for (const s of [-1, 1]) m.rock(4820 + (s > 0 ? 1 : 0), BZ.rock, s * 0.95, 0, 0.9, 0.3, 0.35, 0.3, false, 0.4, BZ.snow); return m.done(); }
  m.sph(BZ.shad, 0, 0.06, 0.1, 1.3, 0.2, 1.15).sph(BZ.snow3, 0, 0.18, 0, 1.2, 0.45, 1.05).sph(BZ.snow2, -0.5, 0.28, 0.4, 0.6, 0.4, 0.5).sph(BZ.snow, 0.45, 0.36, -0.35, 0.55, 0.4, 0.5);
  for (let k = 0; k < 5; k++) m.ico(k & 1 ? BZ.ice3 : BZ.ice2, -0.8 + k * 0.4, 0.38, (k & 1 ? 0.5 : -0.4), 0.22, 0.18, 0.2);
  return m.done();
}
TRAP_OBJ.ak_slidevis = () => {
  const g = new THREE.Group(), L = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.x = laneX(i - 1); g.add(p); L.push(p); }
  for (const p of L) { const hot = makeModel(cached('ak:slideH', () => akSlideMB(false)), false, MAT.vcOb), cool = makeModel(cached('ak:slideC', () => akSlideMB(true)), false, MAT.vcOb); p.add(hot, cool); p.userData.hot = hot; p.userData.cool = cool; }
  for (const s of [-1, 1]) { const side = makeModel(cached('ak:slideS', () => { const m = new MB(); m.sph(BZ.snow, 0, 0.2, 0, 3.2, 0.6, 1.2); m.sph(BZ.snow2, 1, 0.3, 0.3, 1.4, 0.5, 0.8); return m.done(); }), false, MAT.vcOb); side.position.x = s * (ROAD_HALF + 3); g.add(side); }
  g.userData.L = L; return g;
};
TRAP_AN.ak_slidevis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 20 - a) / 20, 0, 1));
  U.L.forEach((p, i) => { const cool = i - 1 === t.cool; p.userData.hot.visible = !cool; p.userData.cool.visible = cool; p.scale.set(1, cool ? 1 : Math.max(0.05, e), cool || e > 0.02 ? 1 : 0.01); });
  if (e > 0.1 && e < 1 && Math.random() < 0.9 * FR) addPart(rnd(-ROAD_HALF, ROAD_HALF), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-1, 1), rnd(0.4, 1.4), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick([BZ.snow, BZ.snow2, BZ.glint]), rnd(0.1, 0.22), -2);
  if (!t.up && e > 0.4) { t.up = true; sfx('rumble'); sfx('gust'); addShake(1.6); }
};
const AK_EVENT = {
  intro: 'ÇIĞ GELİYOR!', outro: 'FIRTINA DİNDİ',
  cry() { sfx('rumble'); sfx('gust'); },
  sched() { return [['wall', 6], ['low', 9.5], ['wall', 13], ['wall', 16], ['low', 19.5], ['wall', 23]]; },
  place(k, lane, zt, th, U, side) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(22, U * 0.95) }; const o = trapAdd('ak_avblock', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: chance(0.5) ? 1 : -1 }; return null; }
    const cool = rndi(-1, 1), v = trapAdd('ak_slidevis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), cool };
    for (const l of [-1, 0, 1]) if (l !== cool) trapAdd('ak_slide', l, zt, th, { vis: v });
    return cool;
  },
  step(k, dt) {   // the blizzard: snow driven sideways past the runner, a gust now and then
    for (let i = 0; i < 2; i++) if (Math.random() < 2.2 * k * FR) addPart(PL.x + rnd(-6, 12), rnd(0.5, 7), dist + rnd(-2, 30), rnd(-9, -5), rnd(-1.5, 0), rnd(-1, 1), rnd(0.8, 1.4), pick([0xffffff, BZ.snow, BZ.snow2]), rnd(0.05, 0.1), -0.3);
    if (Math.random() < 0.012 * k * FR) { addShake(1.2); sfx('gust'); }
  },
  light(k) { const u = postMat.uniforms; SKYT.lerp(_c3.setHex(0xb8c4d8), 0.75 * k); SKYH.lerp(_c3.setHex(0xe4eaf4), 0.75 * k); u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH); scene.fog.near = lerp(scene.fog.near, 6, k); scene.fog.far = lerp(scene.fog.far, 62, k); u.aur.value *= 1 - k; }
};

// ---- the aurora: teal low, violet high, curtains that ripple; only over Ak Buzul, only at night, never in the realms or the blizzard
function fadeSky(a, b, k) {
  fadeSky__v8f(a, b, k);
  postMat.uniforms.aur.value = REALM.on ? 0 : skyAlpha(6, a, b, k) * clamp((nightF - 0.35) / 0.4, 0, 1);
}

// ---- the land's register
k8Reg(6, {
  name: 'AK BUZUL', sign: 'wood', post: 'signpost', rune: '#8ad8f0',
  signs: ['MAVİ BUZA BASMA', 'BEYAZ KAR TUTAR', 'GECE GÖK YANAR', 'KURTLAR BUZDANDIR', 'ÇIĞ SESSİZ GELİR', 'ATEŞİNİ SÖNDÜRME'],
  sec: { rhythm: 'KAR YOLU', yard: 'KIZAK HATTI', trap: 'BUZ ÇATLAĞI', rest: 'SESSİZ KAR' },
  theme: { sky: [[0x5a8ad0, 0xd8e6f4], [0x4a4a8a, 0xf0b8a0], [0x0a1028, 0x1e2a50]], glow: 0xffb898, hemi: [[0xe0ecff, 0x8a9ab8], [0x5a6a9a, 0x1a2234]], sun: [0xfff4e0, 0xffb090, 0x9ab0e0], far: [[0x9aaccc, 0xc4d4ea], [0x2a3456, 0x34426a]], neb: [0, 0], clouds: [0xf0f4ff, 0x4a5478] },
  light: (N, elev, p) => ({ sunI: p < 0.5 ? (0.32 + 0.55 * elev) * 0.74 : Math.max(0.4 * elev, 0.18 + 0.2 * N), hemiI: lerp(0.62, 0.55, N), fogN: lerp(18, 14, N), fogF: lerp(150, 120, N), roadE: 0.15 + 0.45 * N }),
  grade: [0.86, 0.95, 1.14, 0.97, 1.0, 1.03], tun: [0x8a9cc0, 0x6a7ea4, 0x8ad8f0, 0xdce6f2], wcard: ['#ffffff', '#c8ecff', '#8ad8f0'], cloud: [0xf0f4ff, 0.75], dust: [0xdce6f2, 0xb8c8e0],
  amb: [0xffffff, 0xe8f0ff, 0xd0e4f8, 0xffffff], nose: [0.05, 0.6],
  low: ['ak_drift', 'ak_sled', 'ak_icepit', 'ak_log', 'ak_drift', 'ak_sled'], high: ['ak_arch', 'ak_gate'], small: ['ak_shard', 'ak_cairn'], roofLow: ['ak_drift', 'ak_log'], roofHigh: ['ak_arch', 'ak_gate'],
  colt: { wall: BZ.ice3, floor: BZ.iceD, film: BZ.ice2, glow: BZ.ice, beam: BZ.wood2, rim: BZ.snow2, chunk: [BZ.snow, BZ.snow2, BZ.ice], nail: BZ.rock3, spot: BZ.snow3,
    dust: [BZ.snow, BZ.snow2, BZ.glint], chips: [BZ.ice, BZ.ice2, BZ.snow], splash: [BZ.snow, BZ.ice, BZ.glint], snd: 'shard', y: -1.4 },
  slots: [[300, 'buzcan']], minion: ['mn_icewolf', 24], trap: { G: 'ak_crack', Y: 'ak_swice', O: 'ak_snowball' }, row: ['ak_log', 'ak_gate'],
  patterns: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'], [0, 'c..', 'c..', '...', '.O.', '...', '...'], [0, '...', 'X.c', 'X.c', 'X..', '...', '...'], [0, '...', '.E.', '...', '...', 'c.c', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'], [1, '...', 'G.G', '...', '...', '.c.', '.c.'], [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'], [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'], [1, '...', 'W..', '...', '...', '.c.', '...'], [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'], [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'], [2, '...', 'YYY', '...', '...', 'O..', '...', '...'], [2, '...', 'w..', '...', '...', 'G.G', '...', '...'], [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'], [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'], [3, '...', 'W..', '...', '...', 'w..', '...', '...', '.G.', '...'], [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
  ],
  song: { bpm: 112, style: 'space', lead: ['B4 . D5 . F#5 - - . E5 . D5 . B4 - - .', 'A4 . B4 . D5 . E5 . F#5 - - . A5 . . .', 'G5 - - . F#5 . E5 . D5 - - . B4 . . .', 'C#5 . D5 . E5 . F#5 . E5 - - . . . . .', 'B4 . . . F#5 . . . G5 . F#5 . E5 . D5 .', 'E5 - - . D5 . C#5 . B4 - - . A4 . . .', 'D5 . F#5 . A5 - - . G5 . F#5 . E5 . D5 .', 'C#5 - - . . . D5 . B4 - - . . . . .'],
    bass: ['B1', 'G1', 'E2', 'F#1', 'B1', 'G1', 'D2', 'F#1'], chords: ['B3 D4 F#4', 'G3 B3 D4', 'E3 G3 B3', 'F#3 A#3 C#4', 'B3 D4 F#4', 'G3 B3 D4', 'D4 F#4 A4', 'F#3 A#3 C#4'] },
  event: AK_EVENT, under: false, tweak: () => { MAT.pool.opacity *= 0.4; },
  roadTex: () => akRoadPair()[0], roadEmit: () => akRoadPair()[1], groundTex: akGround, far: akFar, farBands: [[300, 70, -24], [440, 170, -52]],
  tile: akTile, prop: akProp, back: akBack, farProp: akFarProp, props: AK_PROPS, block: akBlock, ramp: akRamp, step: akStep
});
// sky life over the snow: ravens by day
EV_LIST.push({ w: 4, c: () => !NIGHT && curTheme === 6, f: EV_LIST[0].f });
