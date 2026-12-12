/* ===== V8-D · Kül Dağı. A land of basalt and ash under a smoking mountain: the road is a causeway of hexagonal basalt columns with lava
   running in the seams between the lanes; ash fields, cooled lava, obsidian, steaming vents, charred trees and the forges of Temir Han's
   smiths beside it. Floor rule: red is hot, black is cold (lava streams, fire vents and molten boulders glow; the cooled stone is safe).
   Boss: Temir Han's Ateş Devi, a giant of basalt and fire wading in a lava river beside the road; he hurls red-hot iron into a lane
   (change lanes), strikes the ground so a wall of fire runs across the road (jump) and swings his burning chain at head height (slide).
   Big event: the mountain erupts (YANARDAĞ PATLIYOR!): the sky reddens, ash falls, fire bombs come down on red-marked lanes and lava flows
   across the road, each flow leaving one lane of black, cooled crust to run through. Small enemy: the Kor Kertenkelesi (E, jump).
   ASSET SLOT (Kül Dağı): KUL colours, kulRoadPair / kulGround / kulFar canvases, kulTile, K8_PROP k8_k*, NEW_OB kd_*, kulBlock, CRS.atesdevi ===== */
const KUL = { bas: 0x2c2826, bas2: 0x3a3532, bas3: 0x4e4743, ash: 0x8c8682, ash2: 0x6c6662, ash3: 0xb4aea8, lava: 0xff5a14, lava2: 0xffa22a, lava3: 0xffe07a,
  ember: 0xc02a14, crust: 0x1a1614, obs: 0x14121a, iron: 0x4a4e58, iron2: 0x2e3138, steel: 0x8c92a2, sulf: 0xd8b84a, char: 0x221a16, leather: 0x6a3e26, rust: 0x8a4a2a };
Object.assign(SFX, {
  lava() { noise(0.7, { type: 'lowpass', freq: 500, freq2: 160, vol: 0.28 }); noise(0.35, { type: 'highpass', freq: 3000, freq2: 1500, vol: 0.1 }); tone(60, 0.6, { type: 'sine', vol: 0.18, slide: 38 }); },
  boom() { noise(1.3, { type: 'lowpass', freq: 220, freq2: 60, vol: 0.4 }); tone(42, 1.2, { type: 'sine', vol: 0.3, slide: 28 }); }
});

// ---- textures: the basalt causeway (colour and its glow drawn in one pass, so the lava sits in the same seams), ash ground, far ridges
let KUL_RD = null;
function kulRoadPair() {
  if (KUL_RD) return KUL_RD;
  const [c, g] = makeCanvas(RW, RH), [ce, e] = makeCanvas(RW, RH), r = mulberry32(2501), spans = laneSpans();
  g.fillStyle = '#26201e'; g.fillRect(0, 0, RW, RH); e.fillStyle = '#000'; e.fillRect(0, 0, RW, RH);
  blotches(g, RW, RH, r, 50, [[48, 42, 40], [34, 30, 28], [62, 54, 50]], 20, 70, 0.5);
  // the shoulders outside the road: ash over ropes of cooled lava
  for (const [a, b] of [[0, spans[0][0] - 4], [spans[2][1] + 4, RW]]) {
    g.fillStyle = '#4a4440'; g.fillRect(a, 0, b - a, RH);
    blotches(g, b - a, RH, r, 20, [[96, 90, 86], [70, 64, 60], [120, 112, 106]], 8, 30, 0.6);
    g.strokeStyle = 'rgba(30,24,22,0.6)'; g.lineWidth = 2;
    for (let y = 0; y < RH; y += 14 + r() * 10) { g.beginPath(); g.moveTo(a, y); for (let x = a; x <= b; x += 4) g.lineTo(x, y + Math.sin((x - a) * 0.3) * 3); g.stroke(); }
  }
  // the seams between the lanes: black crust with a lava rill (glowing)
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
    g.fillStyle = '#141010'; g.fillRect(a - 2, 0, b - a + 4, RH);
    for (let y = 0; y < RH; y += 2) {
      const mid = (a + b) / 2 + Math.sin(y * 0.021 + a) * (b - a) * 0.16 + Math.sin(y * 0.09) * 1.5, wv = 2.5 + 1.6 * Math.sin(y * 0.05 + a);
      g.fillStyle = '#8a2a10'; g.fillRect(mid - wv, y, wv * 2, 2);
      e.fillStyle = 'rgba(255,110,30,0.95)'; e.fillRect(mid - wv, y, wv * 2, 2);
      e.fillStyle = 'rgba(255,220,120,0.9)'; e.fillRect(mid - wv * 0.4, y, wv * 0.8, 2);
    }
  }
  // each lane: flat-topped basalt hexes, 20 rows to the 12.5 m repeat (0.72 m across), seams dark, some cracked, some ash-dusted
  const R = 12.5 / (20 * Math.sqrt(3)), rx = R * PXM, ry = R * PZ, colW = 1.5 * rx, rowH = RH / 20;
  const hexPath = (G2, x, y, k) => { G2.beginPath(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; G2.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } G2.closePath(); };
  spans.forEach(([a, b], li) => {
    const cx = (a + b) / 2;
    g.save(); g.beginPath(); g.rect(a, 0, b - a, RH); g.clip(); e.save(); e.beginPath(); e.rect(a, 0, b - a, RH); e.clip();
    for (let j = -3; j <= 3; j++) for (let i = -1; i <= 20; i++) {
      const x = cx + j * colW, y = i * rowH + ((j & 1) ? rowH / 2 : 0), key = ((i % 20) + 20) % 20 * 7 + j + li * 131, h = hash(key + 2510);
      const base = [58 + h * 24, 52 + h * 20, 50 + h * 18];
      hexPath(g, x, y, 0.97); g.fillStyle = rgbS(base); g.fill();
      hexPath(g, x - rx * 0.06, y - ry * 0.08, 0.78); g.fillStyle = rgbS(shadeC(base, 1.12)); g.fill();
      hexPath(g, x, y, 0.97); g.strokeStyle = '#120e0c'; g.lineWidth = 2.2; g.stroke();
      if (h > 0.82) { g.fillStyle = 'rgba(150,140,130,0.45)'; g.beginPath(); g.ellipse(x + (hash(key + 5) - 0.5) * rx, y, rx * 0.5, ry * 0.3, 0, 0, PI * 2); g.fill(); }
      if (h < 0.12) { crack(g, r, x, y, 18, 'rgba(14,10,8,0.8)'); hexPath(e, x, y, 0.97); e.strokeStyle = 'rgba(255,80,20,0.45)'; e.lineWidth = 1.5; e.stroke(); }
    }
    g.restore(); e.restore();
  });
  grain(g, RW, RH, 2503, 0.22);
  return (KUL_RD = [c, ce]);
}
function kulGround() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(2504);
  g.fillStyle = '#3c3634'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 46, [[82, 76, 72], [52, 46, 44], [110, 102, 96], [40, 34, 32]], 30, 110, 0.55);
  for (let i = 0; i < 30; i++) { const x = r() * GS, y = r() * GS, rr = 14 + r() * 30; wrapDraw(GS, GS, x, y, rr + 4, (X, Y) => { g.strokeStyle = i & 1 ? 'rgba(26,20,18,0.55)' : 'rgba(120,112,106,0.4)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(X, Y + k * 5, rr - k * 3, PI * 1.1, PI * 1.9); g.stroke(); } }); }
  pebbles(g, GS, GS, r, 320, [[30, 26, 26], [20, 18, 20], [60, 54, 50]], 1.5, 5, true);
  for (let i = 0; i < 26; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 18, (X, Y) => crack(g, r, X, Y, 16, 'rgba(150,40,16,0.7)')); }
  for (let i = 0; i < 60; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 4, (X, Y) => { g.fillStyle = i % 3 ? '#ff7a2a' : '#ffd060'; g.fillRect(X, Y, 2, 2); g.fillStyle = 'rgba(255,120,40,0.25)'; g.fillRect(X - 2, Y - 2, 6, 6); }); }
  grain(g, GS, GS, 2505, 0.22);
  return c;
}
function kulFar() {
  const mk = (seed, w, h, back) => {
    const n = vnoise(seed), r = mulberry32(seed), top = new Float32Array(w);
    for (let i = 0; i < w; i++) top[i] = h * (0.16 + 0.3 * n(i / 60, 2) + 0.12 * n(i / 17, 5) + 0.04 * n(i / 5, 9));
    const cones = back ? 3 : 6;
    for (let k = 0; k < cones; k++) {   // volcanoes: steep cones, a notch of crater at the top
      const cx = (k + r() * 0.6) * w / cones, H0 = h * (back ? 0.78 + r() * 0.2 : 0.42 + r() * 0.2), sl = back ? 1.5 + r() * 0.8 : 1.2 + r() * 0.6, cr = back ? 10 + r() * 8 : 4 + r() * 3;
      for (let i = -Math.round(H0 * sl); i <= Math.round(H0 * sl); i++) {
        const xi = ((Math.round(cx) + i) % w + w) % w, d = Math.abs(i), y = d < cr ? H0 - (cr - d) * 0.35 : H0 - (d - cr) / sl;
        top[xi] = Math.max(top[xi], y + 2 * n(i / 3, k));
      }
    }
    return rgbCanvas(w, h, (x, y) => (h - y <= top[Math.floor(x)] ? [255, 255, 255] : null));
  };
  return [mk(2506, 1024, 100, false), mk(2507, 1024, 150, true)];
}

// ---- the 25 m tile: kerb of basalt prisms, glowing cracks, column clusters, obsidian, vents, charred shrubs, lava pools
function kulTile(v) {
  const r = mulberry32(2600 + v * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(v, 1.8, 9, 0.04), (x) => (Math.abs(x) < 6 ? 0.8 : 1));
  for (const s of [-1, 1]) {
    for (let z = -0.35; z > -TILE; z -= 0.62) { const h = 0.1 + r() * 0.18; B.cyl(6, r() < 0.5 ? KUL.bas2 : KUL.bas3, s * (4.62 + r() * 0.06), h / 2 - 0.03, z, 0.32, h, 0, r(), 0); }
    for (let i = 0; i < 7; i++) { const x = s * (5.3 + r() * 3.4), z = -r() * TILE; m.gbox(i & 1 ? KUL.lava : KUL.lava2, x, 0.025, z, 0.05, 0.02, 0.6 + r() * 1.4, 0, r() * PI, 0); }
    for (let i = 0; i < 4; i++) {
      const x = s * (6.2 + r() * 10), z = -r() * TILE;
      for (let j = 0; j < 6; j++) { const h = 0.5 + r() * 2.4, px = x + (r() - 0.5) * 1.6, pz = z + (r() - 0.5) * 1.6, ry = r(); B.cyl(6, [KUL.bas, KUL.bas2, KUL.bas3][j % 3], px, h / 2, pz, 0.28 + r() * 0.1, h, 0, ry, 0); m.cyl(6, KUL.ash, px, h + 0.02, pz, 0.27, 0.04, 0, ry, 0); }
    }
    for (let i = 0; i < 7; i++) m.oct(KUL.obs, s * (5.2 + r() * 9), 0.22, -r() * TILE, 0.1 + r() * 0.06, 0.3 + r() * 0.3, 0.09, (r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7);
    for (let i = 0; i < 9; i++) m.rock(2650 + v * 40 + i + (s > 0 ? 20 : 0), i & 1 ? KUL.bas : KUL.bas2, s * (5.2 + r() * 11), -0.02, -r() * TILE, 0.2 + r() * 0.35, 0.15 + r() * 0.25, 0.2 + r() * 0.35, false, 0.45, KUL.ash);
    for (let i = 0; i < 2; i++) { const x = s * (7.5 + r() * 8), z = -r() * TILE; B.cone(8, KUL.ash2, x, 0.3, z, 0.65, 0.6); m.gsph(KUL.lava2, x, 0.6, z, 0.12).sph(KUL.sulf, x + 0.25, 0.3, z, 0.16, 0.05, 0.13); }
    for (let i = 0; i < 5; i++) { const x = s * (6 + r() * 11), z = -r() * TILE; for (let k = 0; k < 4; k++) m.beam(KUL.char, [x, 0, z], [x + (r() - 0.5) * 0.9, 0.4 + r() * 0.6, z + (r() - 0.5) * 0.9], 0.035); }
    for (let i = 0; i < 4; i++) { const x = s * (13 + r() * 14), z = -r() * TILE, k = 1 + r() * 1.2; B.cone(6, i & 1 ? KUL.bas2 : KUL.bas, x, k * 1.2, z, k * 1.5, k * 2.4); m.cone(6, KUL.ash, x, k * 2.45, z, k * 0.45, k * 0.25); }
    if (r() < 0.55) { const x = s * (9 + r() * 7), z = -r() * TILE, rr = 1 + r() * 0.9; m.cyl(16, KUL.crust, x, 0.0, z, rr + 0.35, 0.05).glow(G.cyl16, KUL.lava, x, 0.03, z, rr, 0.02, rr * 0.7); m.gsph(KUL.lava3, x + 0.3, 0.06, z, 0.12); }
  }
  for (const lx of [-1.3, 1.3]) for (let z = -3.125; z > -TILE; z -= 6.25) m.gsph(KUL.lava2, lx, 0.02, z, 0.06);
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

// ---- props: braziers (a pool of light), the smiths' anvils, basalt columns, charred trees, vents, obsidian, chains; back cliffs and
// cinder cones; far volcanoes
function kpB(fn) { return () => { const m = new MB(); fn(m); return m.done(); }; }
const KUL_PROPS = {
  k8_kbrazier: kpB((m) => {
    for (let k = 0; k < 3; k++) { const a = k * 2.1; m.beam(KUL.iron2, [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [Math.cos(a) * 0.18, 1.3, Math.sin(a) * 0.18], 0.06); }
    m.cyl(12, KUL.iron, 0, 1.38, 0, 0.42, 0.22).cyl(12, KUL.crust, 0, 1.47, 0, 0.36, 0.04);
    for (let k = 0; k < 8; k++) { const a = k * 0.8; m.box(KUL.iron2, Math.cos(a) * 0.43, 1.52, Math.sin(a) * 0.43, 0.05, 0.12, 0.05); }
    m.gsph(KUL.lava, 0, 1.62, 0, 0.3).gsph(KUL.lava2, 0.05, 1.8, 0.03, 0.2).gsph(KUL.lava3, 0, 1.96, 0, 0.1);
    for (let k = 0; k < 5; k++) m.box(KUL.char, (hash(k + 2700) - 0.5) * 0.5, 1.52, (hash(k + 2701) - 0.5) * 0.5, 0.08, 0.06, 0.3, 0, k, 0.3);
  }),
  k8_kanvil: kpB((m) => {
    m.cyl(12, KUL.char, 0, 0.35, 0, 0.42, 0.7).cyl(12, 0x3a2a22, 0, 0.71, 0, 0.4, 0.03);
    m.box(KUL.iron, 0, 0.92, 0, 0.4, 0.34, 0.24).box(KUL.iron, 0, 1.14, 0, 0.62, 0.12, 0.3).cone(6, KUL.iron, 0.46, 1.12, 0, 0.1, 0.34, 0, 0, -PI / 2);
    m.box(KUL.steel, 0, 1.21, 0, 0.5, 0.02, 0.24).gbox(KUL.lava2, -0.1, 1.24, 0, 0.3, 0.05, 0.08);
    m.cyl(6, KUL.leather, 0.55, 0.62, 0.3, 0.035, 1.1, 0.5, 0, 0.2).box(KUL.iron2, 0.72, 1.05, 0.52, 0.22, 0.16, 0.16, 0.5, 0, 0.2);   // the hammer leaning on it
    m.beam(KUL.iron2, [-0.5, 0.75, 0.2], [-0.2, 1.25, 0.05], 0.03).beam(KUL.iron2, [-0.48, 0.75, 0.28], [-0.18, 1.25, 0.1], 0.03);   // tongs
    m.rock(2710, KUL.bas2, -0.7, 0, -0.4, 0.3, 0.25, 0.3, false, 0.4, KUL.ash);
  }),
  k8_kcols: kpB((m) => { for (let j = 0; j < 9; j++) { const h = 1.2 + hash(j + 2720) * 3.6, x = (hash(j + 2721) - 0.5) * 2.4, z = (hash(j + 2722) - 0.5) * 2.4; m.cyl(6, [KUL.bas, KUL.bas2, KUL.bas3][j % 3], x, h / 2, z, 0.36, h, 0, j, 0); m.cyl(6, KUL.ash, x, h + 0.02, z, 0.35, 0.05, 0, j, 0); if (j % 3 === 0) m.gbox(KUL.lava, x + 0.33, h * 0.4, z, 0.02, h * 0.5, 0.04); } }),
  k8_ktree: kpB((m) => {
    m.cone(6, KUL.char, 0, 0.3, 0, 0.45, 0.6).tcyl(8, KUL.char, 0, 1.7, 0, 0.2, 3.4).cone(5, KUL.char, 0, 3.55, 0, 0.1, 0.5);
    for (let j = 0; j < 5; j++) { const a = j * 1.3, y = 1.6 + j * 0.38, L = 0.9 + hash(j + 2730) * 0.7, e = [Math.cos(a) * L, y + L * 0.5, Math.sin(a) * L]; m.beam(KUL.char, [0, y, 0], e, 0.07).beam(KUL.char, e, [e[0] * 1.3, e[1] + 0.35, e[2] * 1.3], 0.035); }
    for (let j = 0; j < 5; j++) m.gbox(j & 1 ? KUL.lava : KUL.lava2, 0.19 * Math.cos(j * 2), 0.6 + j * 0.5, 0.19 * Math.sin(j * 2), 0.025, 0.3, 0.025, 0, 0, (j - 2) * 0.2);
  }),
  k8_kvent: kpB((m) => {
    m.cone(12, KUL.ash2, 0, 0.45, 0, 1.0, 0.9).cyl(12, KUL.crust, 0, 0.88, 0, 0.36, 0.06).gsph(KUL.lava, 0, 0.9, 0, 0.26).gsph(KUL.lava3, 0, 0.98, 0, 0.1);
    for (let k = 0; k < 6; k++) { const a = k * 1.05; m.sph(k & 1 ? KUL.sulf : 0xe8d070, Math.cos(a) * 0.55, 0.42, Math.sin(a) * 0.55, 0.16, 0.06, 0.12); }
  }),
  k8_kobsid: kpB((m) => { for (let k = 0; k < 7; k++) { const a = k * 0.9, d = 0.2 + hash(k + 2740) * 0.5, h = 0.5 + hash(k + 2741) * 1.3; m.oct(k & 1 ? KUL.obs : 0x2a2436, Math.cos(a) * d, h * 0.45, Math.sin(a) * d, 0.16, h * 0.5, 0.12, Math.cos(a) * 0.35, a, Math.sin(a) * 0.35); } m.gsph(0x9a4ad8, 0.1, 0.3, 0.1, 0.05); }),
  k8_kchain: kpB((m) => {
    for (const s of [-1, 1]) m.cyl(8, KUL.iron2, s * 0.9, 1.5, 0, 0.1, 3.0).box(KUL.iron, s * 0.9, 3.05, 0, 0.3, 0.12, 0.3);
    m.cylX(8, KUL.iron, 0, 2.95, 0, 0.07, 1.9);
    for (let c = 0; c < 3; c++) { const x = -0.6 + c * 0.6, n = 4 + c; for (let i = 0; i < n; i++) m.box(KUL.iron2, x, 2.8 - i * 0.18, 0, i & 1 ? 0.03 : 0.08, 0.16, i & 1 ? 0.08 : 0.03); m.cone(5, KUL.steel, x, 2.8 - n * 0.18 - 0.08, 0.06, 0.04, 0.22, 0.6, 0, 0); }
  }),
  k8_kstatue: kpB((m) => {   // a half-buried stone head of one of the smith-giants, ash in its brows, embers in its eyes
    m.sph(KUL.bas3, 0, 1.2, 0, 1.4, 1.6, 1.3).box(KUL.bas2, 0, 2.6, 0.1, 2.3, 0.4, 1.8).box(KUL.bas2, 0, 1.0, 1.1, 0.5, 0.8, 0.5);
    for (const s of [-1, 1]) m.box(KUL.bas, s * 0.5, 1.9, 1.15, 0.5, 0.18, 0.3).gsph(KUL.lava2, s * 0.5, 1.7, 1.2, 0.13);
    m.box(KUL.bas, 0, 0.55, 1.15, 0.9, 0.14, 0.3);
    for (let k = 0; k < 6; k++) m.cone(5, KUL.bas2, -0.8 + k * 0.32, 0.25, 1.1, 0.12, 0.6, 0.3, 0, 0);
    m.sph(KUL.ash, 0, 2.85, 0, 1.0, 0.18, 0.8);
  }),
  k8_kcliff: kpB((m) => { for (let j = 0; j < 16; j++) { const h = 4 + hash(j + 2750) * 7, x = (j - 8) * 0.62, z = (hash(j + 2751) - 0.5) * 1.4; m.cyl(6, [KUL.bas, KUL.bas2, KUL.bas3][j % 3], x, h / 2, z, 0.38, h, 0, j * 0.3, 0); m.cyl(6, KUL.ash, x, h + 0.03, z, 0.37, 0.06, 0, j * 0.3, 0); } m.gbox(KUL.lava, -1.2, 2.0, 0.6, 0.05, 3.5, 0.05); }),
  k8_kcone: kpB((m) => { m.cone(12, KUL.bas2, 0, 3, 0, 6, 6).cone(12, KUL.ash2, 0, 5.4, 0, 2.6, 1.3).cyl(12, KUL.crust, 0, 6.02, 0, 1.6, 0.1); m.glow(G.cyl16, KUL.lava, 0, 6.06, 0, 1.3, 0.04, 1.3); for (let k = 0; k < 5; k++) m.gbox(KUL.lava, Math.cos(k * 1.3) * 3, 2.5, Math.sin(k * 1.3) * 3, 0.1, 3.5, 0.1, Math.sin(k * 1.3) * 0.7, 0, -Math.cos(k * 1.3) * 0.7); }),
  k8_kvolc: kpB((m) => { m.cone(16, KUL.bas, 0, 14, 0, 26, 28).cone(16, KUL.bas2, 0, 25, 0, 9, 6).cyl(16, KUL.crust, 0, 28.05, 0, 5.5, 0.2); m.glow(G.cyl16, KUL.lava, 0, 28.2, 0, 4.8, 0.1, 4.8); for (let k = 0; k < 4; k++) m.gbox(KUL.lava2, Math.cos(k * 1.7) * 8, 18, Math.sin(k * 1.7) * 8, 0.6, 18, 0.6, Math.sin(k * 1.7) * 0.6, 0, -Math.cos(k * 1.7) * 0.6); })
};
KUL_PROPS.k8_kbrazier.pool = 0;
KUL_PROPS.k8_kvolc.noShadow = KUL_PROPS.k8_kcone.noShadow = true;
function kulProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.16) return { n: 'k8_kbrazier', x: s * (H0 + 1.3), gap: rnd(10, 14) };
  if (r < 0.28) return { n: 'k8_kanvil', x: s * (H0 + rnd(1.6, 3.2)), gap: rnd(10, 16), ry: rnd(0, 6.28) };
  if (r < 0.42) return { n: 'k8_kcols', x: s * (H0 + rnd(3.5, 9)), gap: rnd(7, 12), ry: rnd(0, 6.28) };
  if (r < 0.55) return { n: 'k8_ktree', x: s * (H0 + rnd(3, 9)), gap: rnd(6, 11), ry: rnd(0, 6.28) };
  if (r < 0.65) return { n: 'k8_kvent', x: s * (H0 + rnd(2.4, 6)), gap: rnd(8, 13), ry: rnd(0, 6.28) };
  if (r < 0.76) return { n: 'k8_kobsid', x: s * (H0 + rnd(1.8, 5)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  if (r < 0.84) return { n: 'k8_kchain', x: s * (H0 + rnd(2.6, 4)), gap: rnd(12, 18), ry: rnd(-0.4, 0.4) };
  if (r < 0.9) return { n: 'k8_kstatue', x: s * (H0 + rnd(6, 10)), gap: rnd(16, 24), ry: s > 0 ? -1.2 : 1.2 };
  return { n: 'sign:4:' + rndi(0, 5), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function kulBack(z, side) { if (Math.random() < 0.6) addProp({ n: chance(0.6) ? 'k8_kcliff' : 'k8_kcols', x: side * rnd(15, 24), ry: rnd(0, 6.28) }, z, side, rnd(1.1, 1.6)); else addProp({ n: 'k8_kcone', x: side * rnd(18, 26), ry: rnd(0, 6.28) }, z, side, rnd(0.6, 0.9)); return rnd(9, 15); }
function kulFarProp(z, side) { addProp({ n: chance(0.3) ? 'k8_kvolc' : 'k8_kcone', x: side * rnd(34, 70), ry: rnd(0, 6.28) }, z, side, rnd(0.8, 1.4)); return rnd(26, 50); }

// ---- obstacles (fitted): fallen basalt columns, a giant's anvil, a slag heap (jump); a chain beam, a basalt lintel (slide); embers,
// a small crucible (small); the lava crack (pit)
Object.assign(NEW_OB, {
  kd_basalt() { const m = new MB(); for (const [z, y, rz] of [[0.25, 0.32, 0.08], [-0.3, 0.32, -0.06]]) { m.cyl(6, KUL.bas2, 0, y, z, 0.34, 2.3, 0, 0, PI / 2 + rz); m.cyl(6, KUL.ash, 1.16, y + rz * 1.2, z, 0.33, 0.04, 0, 0, PI / 2 + rz); } m.cyl(6, KUL.bas3, 0.2, 0.78, 0, 0.3, 1.6, 0, 0.3, PI / 2 - 0.04).gbox(KUL.lava, 0, 0.02, 0, 2.0, 0.02, 0.05); for (let k = 0; k < 4; k++) m.rock(2760 + k, KUL.bas, -1 + k * 0.7, 0, 0.6, 0.16, 0.12, 0.16); return m.done(); },
  kd_anvil() { const m = new MB(); m.box(KUL.bas2, 0, 0.18, 0, 2.2, 0.36, 1.0, 0, 0, 0, 0.06); m.box(KUL.iron, 0, 0.5, 0, 1.0, 0.3, 0.6).box(KUL.iron, 0, 0.78, 0, 1.7, 0.24, 0.7).cone(6, KUL.iron, 1.0, 0.78, 0, 0.12, 0.4, 0, 0, -PI / 2); m.box(KUL.steel, 0, 0.91, 0, 1.4, 0.03, 0.6).gbox(KUL.lava2, -0.3, 0.95, 0, 0.6, 0.05, 0.2); for (const s of [-1, 1]) m.cyl(6, KUL.iron2, s * 0.9, 0.5, 0.42, 0.05, 0.6, 0.3, 0, 0); return m.done(); },
  kd_slag() { const m = new MB(); for (let k = 0; k < 9; k++) m.rock(2770 + k, k & 1 ? KUL.crust : KUL.bas2, -0.9 + (k % 5) * 0.45, 0, (k > 4 ? -0.25 : 0.2), 0.32, 0.36 + hash(k + 2771) * 0.4, 0.34, false, 0.5); for (let k = 0; k < 6; k++) m.gsph(k & 1 ? KUL.lava : KUL.lava2, -0.8 + k * 0.32, 0.25 + hash(k + 2772) * 0.4, 0.3, 0.07); return m.done(); },
  kd_chain() { const m = new MB(); for (const s of [-1, 1]) { m.cyl(8, KUL.iron2, s * 1.12, 1.2, 0, 0.09, 2.4).box(KUL.iron, s * 1.12, 0.06, 0, 0.3, 0.12, 0.3); } m.cylX(8, KUL.iron, 0, 1.62, 0, 0.12, 2.24); for (let i = 0; i < 12; i++) m.box(KUL.iron2, -1.0 + i * 0.18, 1.42, 0, 0.16, i & 1 ? 0.03 : 0.08, i & 1 ? 0.08 : 0.03); for (let k = 0; k < 4; k++) m.cone(5, KUL.steel, -0.75 + k * 0.5, 1.28, 0.05, 0.04, 0.2, PI, 0, 0); m.gbox(KUL.lava, 0, 1.75, 0, 2.0, 0.03, 0.05); return m.done(); },
  kd_arch() { const m = new MB(); for (const s of [-1, 1]) { m.cyl(6, KUL.bas2, s * 1.08, 1.0, 0, 0.18, 2.0); m.cyl(6, KUL.bas3, s * 1.08, 2.05, 0, 0.22, 0.12); } m.box(KUL.bas2, 0, 1.55, 0, 2.5, 0.6, 0.6, 0, 0, 0, 0.06).box(KUL.ash, 0, 1.87, 0, 2.4, 0.05, 0.5); for (let k = 0; k < 5; k++) m.gbox(KUL.lava2, -0.8 + k * 0.4, 1.55, 0.31, 0.12, 0.2, 0.02); return m.done(); },
  kd_ember() { const m = new MB(); m.rock(2780, KUL.crust, 0, 0, 0, 0.3, 0.28, 0.3, false, 0.5); m.gsph(KUL.lava, 0.08, 0.2, 0.12, 0.09).gsph(KUL.lava2, -0.1, 0.24, 0.05, 0.06); return m.done(); },
  kd_cruc() { const m = new MB(); m.cyl(12, KUL.iron, 0, 0.18, 0, 0.24, 0.36).cyl(12, KUL.iron2, 0, 0.37, 0, 0.26, 0.04); m.glow(G.cyl16, KUL.lava2, 0, 0.36, 0, 0.2, 0.02, 0.2); m.beam(KUL.iron2, [0.2, 0.3, 0], [0.42, 0.5, 0], 0.04); return m.done(); }
});
for (const k of ['kd_basalt', 'kd_anvil', 'kd_slag', 'kd_chain', 'kd_arch', 'kd_ember', 'kd_cruc']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  kd_basalt: { t: 'low', h1: 1.0, d: 1.2, hw: 1.15 }, kd_anvil: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 }, kd_slag: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 },
  kd_lavapit: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, kd_chain: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15 }, kd_arch: { t: 'high', h0: 1.15, h1: 2.0, d: 0.7, hw: 1.15 },
  kd_ember: { t: 'small', h1: 0.45, d: 0.7, hw: 0.5 }, kd_cruc: { t: 'small', h1: 0.45, d: 0.7, hw: 0.5 }
});
K8_PIT.kd_lavapit = k8PitB(KUL.bas, KUL.lava, true, (rim, w, len) => {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rim.cyl(6, i & 1 ? KUL.bas2 : KUL.bas3, -0.88 + i * 0.44, 0.03 - (i & 1) * 0.02, s * (len / 2 + 0.16), 0.22, 0.1, 0, i, 0);
  for (const s of [-1, 1]) rim.box(KUL.crust, s * 1.12, 0.01, 0, 0.1, 0.05, len + 0.3);
}, (inn, w, len, dep) => { for (let i = 0; i < 7; i++) inn.gsph(KUL.lava3, -0.8 + (i % 4) * 0.55, -dep + 0.5, -0.7 + Math.floor(i / 4) * 1.2, 0.06 + hash(i + 2790) * 0.06); for (let i = 0; i < 4; i++) inn.rock(2791 + i, KUL.crust, -0.7 + i * 0.5, -dep + 0.45, (i & 1 ? 0.6 : -0.5), 0.25, 0.08, 0.3); });
Object.assign(TRAP_HINT, { kd_lavapit: '↑ LAV YARIĞINDAN ATLA' });

// ---- blocks: a basalt smithy with its furnace glowing at the front (parked); an iron ore train with glowing ore (oncoming)
function kulBlock(mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (!mover) {
    segs(L - 0.1, 3.0, (zc, l, i, n) => {
      const z = zc - 0.05;
      m.box(i & 1 ? KUL.bas2 : shade(KUL.bas2, 0.9), 0, H / 2, z, 2.3, H, l + 0.01);
      for (let y = 0.5; y < H; y += 0.5) for (const s of [-1, 1]) m.box(KUL.crust, s * 1.155, y, z, 0.02, 0.04, l);
      for (const s of [-1, 1]) { for (let k = 0; k < Math.floor(l / 0.6); k++) m.box(KUL.crust, s * 1.155, (k & 1 ? 0.25 : 0.75) + Math.floor(k / 2) % 3 * 1.0, z - l / 2 + 0.3 + k * 0.6, 0.02, 0.5, 0.03);
        if (i % 2 === 0) { m.box(KUL.iron2, s * 1.16, 1.5, z, 0.03, 0.9, 0.9).gbox(KUL.lava2, s * 1.175, 1.5, z, 0.01, 0.6, 0.6); for (let k = 0; k < 3; k++) m.box(KUL.iron, s * 1.18, 1.5, z - 0.3 + k * 0.3, 0.02, 0.9, 0.05); }
        if (hash(i * 5 + (s > 0 ? 2 : 0)) < 0.5) m.gbox(KUL.lava, s * 1.165, 0.4 + hash(i) * 1.5, z + 0.4, 0.01, 0.9, 0.04);
      }
      m.box(KUL.ash, 0, H + 0.02, z, 2.2, 0.04, l - 0.05).box(KUL.iron, 0, H - 0.08, z - l / 2 + 0.04, 2.34, 0.16, 0.08);
      for (let k = 0; k < 3; k++) m.box(KUL.ash3, (hash(i * 7 + k) - 0.5) * 1.6, H + 0.05, z + (hash(i * 11 + k) - 0.5) * l * 0.8, 0.3, 0.02, 0.2, 0, k, 0);
    });
    m.box(KUL.bas3, 0, H / 2, 0.03, 2.36, H + 0.04, 0.08);
    m.cyl(16, KUL.crust, 0, 1.0, 0.08, 0.8, 0.06, PI / 2, 0, 0).box(KUL.crust, 0, 0.5, 0.08, 1.6, 1.0, 0.06);
    m.glow(G.cyl16, KUL.lava, 0, 1.0, 0.11, 0.66, 0.02, 0.66, PI / 2, 0, 0).gbox(KUL.lava2, 0, 0.5, 0.12, 1.3, 0.8, 0.02).gbox(KUL.lava3, 0, 0.3, 0.13, 0.9, 0.3, 0.02);
    for (let k = 0; k < 7; k++) m.box(KUL.iron, -0.75 + k * 0.25, 0.75, 0.15, 0.05, 1.5, 0.05);
    m.box(KUL.iron, 0, 2.45, 0.1, 1.9, 0.14, 0.1).box(KUL.leather, 0.6, 2.0, 0.12, 0.5, 0.6, 0.04).cyl(6, KUL.steel, -0.6, 2.1, 0.14, 0.05, 0.5, 0, 0, 0.6);
  } else {
    segs(L - 0.6, 4.5, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      m.box(KUL.iron2, 0, 0.55, z, 2.0, 0.5, cl).box(KUL.iron, 0, 1.85, z, 2.24, 2.1, cl, 0, 0, 0, 0.03).box(KUL.rust, 0, H - 0.1, z, 2.2, 0.2, cl);
      for (const s of [-1, 1]) {
        for (let k = 0; k < Math.floor(cl / 0.5); k++) m.box(KUL.iron2, s * 1.13, 1.85, z - cl / 2 + 0.25 + k * 0.5, 0.03, 2.0, 0.05);
        m.box(KUL.iron2, s * 1.13, 1.0, z, 0.04, 0.12, cl).box(KUL.iron2, s * 1.13, 2.7, z, 0.04, 0.12, cl);
        for (const dz of [-cl * 0.3, cl * 0.3]) { m.geo(G.cyl16, KUL.iron2, s * 1.0, 0.45, z + dz, 0.45, 0.14, 0.45, 0, 0, PI / 2, 0, true); m.cyl(8, KUL.steel, s * 1.08, 0.45, z + dz, 0.1, 0.06, 0, 0, PI / 2); }
        m.gbox(KUL.lava2, s * 1.14, 2.3, z, 0.01, 0.12, cl * 0.8);
      }
      m.box(KUL.crust, 0, H + 0.01, z, 2.0, 0.04, cl - 0.1); for (let k = 0; k < Math.floor(cl / 0.7); k++) m.gbox(KUL.lava, 0, H + 0.03, z - cl / 2 + 0.35 + k * 0.7, 1.7, 0.01, 0.05);
      if (i < n - 1) m.box(KUL.crust, 0, 1.8, z - cl / 2 - 0.15, 1.6, 2.0, 0.34);
    });
    m.box(KUL.iron, 0, 1.75, -0.2, 2.24, 2.6, 0.6).box(KUL.iron2, 0, 0.55, 0.15, 2.1, 0.5, 0.5);
    for (let k = 0; k < 6; k++) m.beam(KUL.iron2, [-0.9 + k * 0.36, 0.1, 0.5], [-0.75 + k * 0.3, 0.8, 0.12], 0.05);   // the cow-catcher
    m.cyl(16, KUL.crust, 0, 1.7, 0.12, 0.62, 0.06, PI / 2, 0, 0).glow(G.cyl16, KUL.lava, 0, 1.7, 0.16, 0.5, 0.02, 0.5, PI / 2, 0, 0);
    for (const s of [-1, 1]) m.gbox(KUL.lava3, s * 0.78, 2.55, 0.12, 0.2, 0.14, 0.04).cone(6, KUL.bas3, s * 0.85, 3.1, -0.1, 0.12, 0.5, -0.4, 0, -s * 0.5);
    m.cyl(12, KUL.iron2, 0.55, H + 0.3, -0.7, 0.18, 0.6).cyl(12, KUL.iron, 0.55, H + 0.62, -0.7, 0.22, 0.08).gsph(KUL.lava2, 0.55, H + 0.7, -0.7, 0.12);
  }
  return m.done();
}
const kulRamp = k8RampB(KUL.bas2, KUL.bas3, KUL.bas, KUL.iron, (m, along) => { for (let k = 0; k < 4; k++) { const [z, y] = along((k + 0.5) / 4, 0.06); m.gbox(KUL.lava, (k & 1 ? 0.5 : -0.5), y, z, 0.05, 0.01, 0.5); } });
const kulStep = k8StepB(KUL.bas2, KUL.bas3, KUL.lava, true, (m, zc, l, i, H) => { if (hash(i * 9) < 0.5) m.cyl(6, KUL.bas, (hash(i * 3) - 0.5) * 1.6, H + 0.06, zc, 0.22, 0.12, 0, i, 0); });

// ---- biome traps: a fire vent (G, change lanes), a swinging crucible of molten iron (Y, slide), a molten boulder rolling across (O)
Object.assign(OBK, {
  kd_vent: { t: 'wall', h1: 9, d: 1.4, hw: 1.0, nofit: true }, kd_crucible: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  kd_boulder: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true }
});
Object.assign(TRAP_HINT, { kd_vent: '↔ ATEŞ BACASINDAN KAÇ', kd_crucible: '↓ POTANIN ALTINDAN KAY', kd_boulder: '↑ KIZGIN KAYADAN ATLA · YA DA KAÇ' });
TRAP_OBJ.kd_vent = k8VentObj('kd_vent', (m) => {
  m.cyl(12, KUL.crust, 0, 0.04, 0, 0.75, 0.08).cyl(12, KUL.bas3, 0, 0.12, 0, 0.55, 0.12);
  for (let k = 0; k < 7; k++) { const a = k * 0.9; m.rock(2800 + k, k & 1 ? KUL.bas2 : KUL.crust, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72, 0.2, 0.18, 0.2); }
  m.glow(G.cyl16, KUL.lava, 0, 0.19, 0, 0.42, 0.02, 0.42);
}, (m) => { m.glow(G.cyl16, KUL.lava, 0, 2.2, 0, 0.55, 4.4, 0.55); m.glow(G.cyl16, KUL.lava2, 0, 2.4, 0, 0.36, 4.8, 0.36); m.glow(G.cyl16, KUL.lava3, 0, 2.6, 0, 0.18, 5.2, 0.18); m.gsph(KUL.lava2, 0, 4.9, 0, 0.7); }, KUL.lava2);
function buildCrucible() {   // pivot at the origin, hanging down
  const m = new MB();
  for (let i = 0; i < 7; i++) m.box(KUL.iron2, 0, -0.1 - i * 0.16, 0, i & 1 ? 0.03 : 0.07, 0.14, i & 1 ? 0.07 : 0.03);
  m.geo(G.ring, KUL.iron, 0, -1.28, 0, 0.52, 0.32, 0.52, 0, 0, 0);
  m.geo(G.hemi, KUL.iron2, 0, -1.5, 0, 0.58, 0.6, 0.58, PI, 0, 0).geo(G.torus, KUL.iron, 0, -1.5, 0, 0.58, 0.58, 0.3, PI / 2, 0, 0).cone(6, KUL.iron, 0.6, -1.5, 0, 0.12, 0.3, 0, 0, -PI / 2);
  m.glow(G.cyl16, KUL.lava2, 0, -1.46, 0, 0.5, 0.02, 0.5).gsph(KUL.lava3, 0.1, -1.42, 0.1, 0.08);
  for (let k = 0; k < 4; k++) m.gbox(KUL.lava, 0.66 + k * 0.01, -1.6 - k * 0.12, 0, 0.05, 0.14, 0.05);
  return m.done();
}
TRAP_OBJ.kd_crucible = () => {
  const g = new THREE.Group();
  g.add(litObj('kd_crucF', (m) => {
    for (const s of [-1, 1]) { m.cyl(6, KUL.bas2, s * 1.45, 1.75, 0, 0.18, 3.6, 0, 0, s * 0.04).cyl(6, KUL.bas3, s * 1.45, 0.12, 0, 0.28, 0.24); m.cyl(6, KUL.iron2, s * 1.18, 3.05, 0, 0.06, 0.8, 0, 0, s * 0.75); }
    m.cylX(8, KUL.iron, 0, 3.5, 0, 0.16, 3.4).box(KUL.iron2, 0, 3.36, 0, 0.16, 0.12, 0.16);
    for (const s of [-1, 1]) m.gsph(KUL.lava2, s * 1.45, 3.62, 0, 0.12);
  }));
  return g;
};
TRAP_OBJ.kd_boulder = k8RollObj('kd_boulderM', () => {   // plates of black crust over a molten core: the lava shows in every seam
  const m = new MB(); m.gsph(KUL.lava2, 0, 0, 0, 0.47); m.gsph(KUL.lava3, 0.1, 0.12, 0.2, 0.3);
  for (let k = 0; k < 12; k++) { const a = k * 2.4, b = Math.acos(1 - 2 * (k + 0.5) / 12), x = Math.sin(b) * Math.cos(a), y = Math.cos(b), z = Math.sin(b) * Math.sin(a); m.rock(2811 + k, k % 3 ? KUL.crust : KUL.bas, x * 0.33, y * 0.33 - 0.05, z * 0.33, 0.27, 0.27, 0.27, false, 0.35); }
  return m.done();
});
Object.assign(TRAP_AN, {
  kd_vent: k8VentAn([KUL.lava, KUL.lava2, KUL.lava3, KUL.ember], 'lava', 'bubble'),
  kd_crucible(o, a) {
    const r = swingBob(o, 'kd_crucB', buildCrucible), t = o.tr;
    if (a > 0 && a < 70 && Math.random() < 0.4 * FR) addPart(laneX(o.lane) + Math.sin(r) * 1.5, SWING_Y - Math.cos(r) * 1.5, (o.z1 + o.z2) / 2, rnd(-0.2, 0.2), -0.6, 0, rnd(0.4, 0.7), pick([KUL.lava, KUL.lava2]), rnd(0.05, 0.08), -9, true);
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('swing'); }
  },
  kd_boulder(o, a) {
    rollAcross(o, a, 0.55, [KUL.ash, KUL.ash2, KUL.lava2], 'rumble');
    if (o.obj.userData.roll.visible && Math.random() < 0.5 * FR) addPart(laneX(o.lane) + o.obj.userData.roll.position.x, 0.3, (o.z1 + o.z2) / 2, rnd(-0.5, 0.5), rnd(0.5, 1.5), rnd(-0.3, 0.3), rnd(0.3, 0.6), pick([KUL.lava, KUL.lava2]), rnd(0.05, 0.09), -5, true);
  }
});
cached('kd_crucB', buildCrucible);

// ---- the small enemy: the Kor Kertenkelesi leaps out of a crack beside the road into a lane (E, jump it); embers drip from its back
function mnSalaMB() {
  const m = new MB();
  m.sph(KUL.crust, 0, 0.32, 0, 0.36, 0.26, 0.62).sph(KUL.bas2, 0, 0.44, -0.05, 0.28, 0.14, 0.5);
  m.sph(KUL.crust, 0, 0.4, 0.62, 0.24, 0.18, 0.3).box(KUL.crust, 0, 0.34, 0.86, 0.3, 0.1, 0.24);
  for (let k = 0; k < 6; k++) m.gbox(k & 1 ? KUL.lava : KUL.lava2, (k & 1 ? 0.08 : -0.08), 0.56, -0.4 + k * 0.16, 0.06, 0.04, 0.1);
  for (let k = 0; k < 5; k++) m.cone(5, KUL.obs, 0, 0.6, -0.35 + k * 0.17, 0.05, 0.16);
  for (const s of [-1, 1]) {
    m.gsph(0xff3a1a, s * 0.13, 0.5, 0.78, 0.055);
    for (const dz of [0.35, -0.35]) { m.beam(KUL.crust, [s * 0.28, 0.3, dz], [s * 0.55, 0.12, dz + 0.1], 0.07).beam(KUL.crust, [s * 0.55, 0.12, dz + 0.1], [s * 0.6, 0.0, dz + 0.25], 0.06); }
  }
  for (let k = 0; k < 6; k++) m.sph(k & 1 ? KUL.crust : KUL.bas2, Math.sin(k * 0.6) * 0.15, 0.3 - k * 0.03, -0.62 - k * 0.2, 0.15 - k * 0.018, 0.12 - k * 0.015, 0.14);
  m.gsph(KUL.lava, 0, 0.26, -1.8, 0.05);
  return m.done();
}
Object.assign(OBK, { mn_sala: { t: 'low', h1: 0.8, d: 1.3, hw: 0.75, nofit: true } });
Object.assign(TRAP_HINT, { mn_sala: '↑ KOR KERTENKELESİNDEN ATLA' });
TRAP_OBJ.mn_sala = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const md = makeModel(cached('mn:sala', mnSalaMB), true, MAT.vcOb); md.scale.setScalar(1.35); b.add(md); g.userData.b = b; return g; };
TRAP_AN.mn_sala = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, u = clamp((t.aI + 14 - a) / 14, 0, 1), side = s * (ROAD_HALF + 2.2 - laneX(o.lane) * s);
  if (u <= 0) { U.b.position.set(side, -0.4, 0); U.b.rotation.set(0, -s * PI / 2, 0); return; }
  if (u < 1) { U.b.position.set(lerp(side, 0, u), Math.sin(u * PI) * 1.4 - 0.4 * (1 - u), 0); U.b.rotation.set(-Math.sin(u * PI) * 0.3, lerp(-s * PI / 2, 0, smooth(u)), 0); if (Math.random() < 0.6 * FR) addPart(laneX(o.lane) + U.b.position.x, U.b.position.y + 0.4, (o.z1 + o.z2) / 2, rnd(-0.3, 0.3), rnd(0, 0.8), rnd(-0.3, 0.3), 0.5, pick([KUL.lava, KUL.lava2]), 0.06, -4, true); return; }
  if (!t.land) { t.land = true; sfx('lava'); for (let i = 0; i < 14; i++) addPart(laneX(o.lane) + rnd(-0.6, 0.6), 0.1, (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-2, 2), rnd(1.5, 3.5), rnd(-1, 1), rnd(0.4, 0.7), pick([KUL.lava, KUL.lava2, KUL.ash]), rnd(0.06, 0.12), -9, true); }
  U.b.position.set(Math.sin(time * 7 + o.z1) * 0.06, 0, 0); U.b.rotation.set(0, Math.sin(time * 3 + o.z1) * 0.25, 0);
};

// ---- the boss: Temir Han's Ateş Devi. Waist-deep in a lava river beside the road; basalt skin split by glowing seams, a leather apron,
// iron bands, a beard of smoke and embers, red eyes; a hammer in his right hand, a burning chain in his left
const ADV = { s: 1.6 };
function advPart(key, fn) { return makeModel(cached('adv:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function advBuild() {
  const root = new THREE.Group(), R = { root };
  const pool = glowObj('adv:pool', (m) => { m.glow(G.cyl16, KUL.lava, 0, 0.02, 0, 3.4, 0.02, 2.6); m.glow(G.ring, KUL.lava2, 0, 0.05, 0, 3.0, 2.3, 1.0, PI / 2, 0, 0); }); pool.position.y = 1.25; root.add(pool); R.pool = pool;   // the lava he wades in, at ground level (the root sits 1.2 m down)
  const body = new THREE.Group(); body.scale.setScalar(ADV.s); root.add(body); R.body = body;
  body.add(advPart('torso', (m) => {
    m.sph(KUL.bas2, 0, 1.0, 0, 1.25, 1.0, 0.9).sph(KUL.bas3, 0, 2.4, 0, 1.55, 1.2, 1.05).sph(KUL.bas2, 0, 2.6, -0.25, 1.4, 1.0, 0.9);
    for (const s of [-1, 1]) m.sph(KUL.bas3, s * 1.45, 3.1, 0, 0.75, 0.6, 0.7);
    for (let k = 0; k < 9; k++) { const a = k * 0.7, y = 0.8 + (k % 5) * 0.45; m.gbox(k & 1 ? KUL.lava : KUL.lava2, Math.sin(a) * 1.1, y, Math.cos(a) * 0.85, 0.06, 0.5, 0.06, 0, a, (k - 4) * 0.15); }
    m.box(KUL.leather, 0, 1.0, 0.82, 1.9, 1.6, 0.12, 0.08, 0, 0).box(0x4a2a18, 0, 1.75, 0.85, 1.9, 0.12, 0.1);   // apron
    m.box(KUL.iron, 0, 1.75, 0, 2.6, 0.18, 1.85).box(KUL.iron, 0, 3.3, 0, 0.2, 0.2, 2.0, 0.3, 0, 0);
    for (let k = 0; k < 6; k++) m.cyl(6, KUL.steel, -1.1 + k * 0.44, 1.75, 0.9, 0.05, 0.06, PI / 2, 0, 0);
  }));
  const head = new THREE.Group(); head.position.set(0, 3.9, 0.1); body.add(head); R.head = head;
  head.add(advPart('head', (m) => {
    m.sph(KUL.bas3, 0, 0.45, 0, 0.62, 0.7, 0.6).box(KUL.bas2, 0, 0.7, 0.45, 1.0, 0.22, 0.25);
    for (const s of [-1, 1]) { m.gsph(0xff3a1a, s * 0.26, 0.56, 0.55, 0.11); m.gsph(0xffb080, s * 0.26, 0.57, 0.6, 0.05); m.cone(6, KUL.obs, s * 0.5, 1.05, 0, 0.12, 0.6, 0, 0, -s * 0.5); }
    m.box(KUL.crust, 0, 0.24, 0.56, 0.5, 0.1, 0.1).gbox(KUL.lava2, 0, 0.24, 0.6, 0.35, 0.04, 0.02);
    for (let k = 0; k < 9; k++) m.cone(5, k & 1 ? 0x3a3434 : KUL.char, -0.4 + k * 0.1, -0.1, 0.45, 0.09, 0.7, PI - 0.25, 0, (k - 4) * 0.08);   // a beard of smoke
    for (let k = 0; k < 5; k++) m.gsph(k & 1 ? KUL.lava : KUL.lava2, -0.3 + k * 0.15, -0.3 - (k & 1) * 0.2, 0.55, 0.05);
  }));
  const arm = (side, key, hand) => {
    const sh = new THREE.Group(); sh.position.set(side * 1.65, 3.25, 0); body.add(sh);
    sh.add(advPart(key, (m) => { m.sph(KUL.bas3, side * 0.15, -0.3, 0, 0.5, 0.55, 0.5).cyl(8, KUL.bas2, side * 0.2, -1.1, 0, 0.38, 1.4).sph(KUL.bas2, side * 0.2, -1.85, 0.05, 0.45, 0.45, 0.45).cyl(8, KUL.bas3, side * 0.2, -2.5, 0.2, 0.34, 1.2, 0.3, 0, 0).box(KUL.iron, side * 0.2, -2.3, 0.15, 0.8, 0.2, 0.8, 0.3, 0, 0); m.gbox(KUL.lava, side * 0.55, -1.2, 0.2, 0.05, 0.9, 0.05); hand(m); }));
    return sh;
  };
  R.armR = arm(1, 'armR', (m) => { m.sph(KUL.bas3, 0.2, -3.15, 0.4, 0.38, 0.32, 0.38).cyl(8, KUL.leather, 0.2, -3.2, 1.6, 0.09, 2.8, PI / 2, 0, 0).box(KUL.iron2, 0.2, -3.2, 3.1, 0.9, 0.8, 1.0).box(KUL.iron, 0.2, -3.2, 3.62, 0.8, 0.7, 0.1).gbox(KUL.lava2, 0.2, -3.2, 3.68, 0.5, 0.4, 0.02); });
  R.armL = arm(-1, 'armL', (m) => { m.sph(KUL.bas3, -0.2, -3.15, 0.4, 0.38, 0.32, 0.38); });
  R.ball = glowObj('adv:ball', (m) => { m.gsph(KUL.lava2, 0, 0, 0, 0.75); m.gsph(KUL.lava3, 0, 0, 0, 0.45); }); R.ball.visible = false; root.add(R.ball);
  R.ballC = litObj('adv:ballC', (m) => m.ico(KUL.crust, 0, 0, 0, 0.62, 0.62, 0.62)); R.ballC.visible = false; root.add(R.ballC);
  return R;
}
// the giant's attacks: hurled iron (wall, red ring), a running wall of fire (low row), a burning chain swung at head height (high row)
function advChainMB() { const m = new MB(); for (let i = 0; i < 44; i++) { const x = -0.2 - i * 0.24; m.box(i & 1 ? KUL.iron2 : KUL.iron, x, 0, 0, 0.22, i & 1 ? 0.06 : 0.16, i & 1 ? 0.16 : 0.06); if (i % 3 === 0) m.gsph(i % 2 ? KUL.lava : KUL.lava2, x, 0, 0, 0.13); } m.box(KUL.iron2, -10.8, 0, 0, 0.6, 0.6, 0.6).gsph(KUL.lava3, -10.8, 0, 0, 0.36); return m.done(); }
function advWaveMB() { const m = new MB(); for (let i = 0; i < 26; i++) { const x = -6.5 + i * 0.52, h = 0.6 + hash(i + 2830) * 0.5; m.gsph(i & 1 ? KUL.lava : KUL.lava2, x, h * 0.45, 0, 0.36); m.glow(G.cone6, i % 3 ? KUL.lava2 : KUL.lava3, x + 0.1, h * 0.7, 0, 0.22, h, 0.22); } m.box(KUL.crust, 0, 0.02, 0, 13, 0.04, 0.9); return m.done(); }
Object.assign(OBK, {
  ad_throw: { t: 'wall', h1: 9, d: 1.6, hw: 1.05, nofit: true }, ad_wave: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, ad_chain: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  ad_wavevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, ad_chainvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['ad_wave', 'ad_chain'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { ad_throw: '↔ KIZGIN DEMİRDEN KAÇ', ad_wave: '↑ ATEŞ DUVARINDAN ATLA', ad_chain: '↓ ZİNCİRİN ALTINDAN KAY' });
TRAP_OBJ.ad_throw = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('ad:iron', (m) => { m.box(KUL.iron2, 0, 0.7, 0, 1.4, 1.4, 1.2, 0.2, 0.5, 0.1); m.box(KUL.iron, 0, 1.3, 0.1, 1.0, 0.4, 1.0, 0.2, 0.5, 0.1); for (let k = 0; k < 4; k++) m.rock(2840 + k, KUL.crust, -0.7 + k * 0.45, 0, 0.6, 0.2, 0.15, 0.2); })); b.add(glowObj('ad:ironG', (m) => { m.gbox(KUL.lava2, 0, 0.75, 0, 1.2, 1.2, 1.25, 0.2, 0.5, 0.1); m.gsph(KUL.lava3, 0, 1.0, 0.3, 0.3); })); g.userData.b = b; return g; };
TRAP_AN.ad_throw = (o, a) => k8FallAn(o, a, { fall: 16, dx: 9, y0: 14, dz: 10, trail: [KUL.lava, KUL.lava2, 0x6a6460], burst: [KUL.lava, KUL.lava2, KUL.lava3, KUL.ash], snd: 'lava', glowTrail: true,
  idle: (o2, U, x, zc) => { if (Math.random() < 0.3 * FR) addPart(x + rnd(-0.5, 0.5), 1.6, zc + rnd(-0.4, 0.4), rnd(-0.2, 0.2), rnd(1, 2), rnd(-0.2, 0.2), rnd(0.6, 1), pick([0x5a5250, 0x7a7270]), rnd(0.15, 0.28), 0.5); } });
TRAP_OBJ.ad_wavevis = () => { const g = new THREE.Group(), w = makeModel(cached('ad:wave', advWaveMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.ad_wavevis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)) * (0.9 + 0.1 * Math.sin(time * 14)), 1);
  if (e > 0.05 && out < 1 && Math.random() < 0.8 * FR) addPart(rnd(-6, 6) + U.w.position.x, rnd(0.2, 1.1), (o.z1 + o.z2) / 2, rnd(-0.5, 0.5), rnd(1, 3), rnd(-0.3, 0.3), rnd(0.3, 0.6), pick([KUL.lava, KUL.lava2, KUL.lava3]), rnd(0.06, 0.12), -2, true);
  if (!t.up && e > 0.3) { t.up = true; sfx('lava'); addShake(2.5); }
};
TRAP_OBJ.ad_chainvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('ad:chain', advChainMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.ad_chainvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 9) * 0.04);   // from pointing up the road, across it, then on past
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('whoosh'); }
};
CRS.atesdevi = {
  intro: 'ATEŞ DEVİ UYANDI!', outro: 'ATEŞ DEVİ GERİDE KALDI!',
  cry() { sfx('roar'); sfx('boom'); },
  sched(second) { return [['low', 8], ['wall', 11], ['high', 14], ['wall', 17], ['low', 20]]; },
  build: advBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('ad_throw', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'ad_wavevis' : 'ad_chainvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'ad_wave' : 'ad_chain', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = crRel(d, U), t = time;
    R.root.position.set(s * (ROAD_HALF + 4.0), -1.2 + 0.12 * Math.sin(t * 2.2), zOf(dist + rel));
    R.root.rotation.y = -s * 0.35;
    R.body.rotation.set(0.06 * Math.sin(t * 1.1), 0, 0.05 * Math.sin(t * 2.2) * s);
    R.head.rotation.set(-0.1 + 0.05 * Math.sin(t * 1.7), -s * 0.3, 0);
    let rR = -0.3 + 0.1 * Math.sin(t * 2), rL = 0.3 + 0.1 * Math.sin(t * 2 + 1), lean = 0;
    const thr = crAct(['ad_throw'], 26, 3), sw = crAct(['ad_chainvis'], 22, 6), wv = crAct(['ad_wavevis'], 22, 4);
    R.ball.visible = R.ballC.visible = false;
    if (thr) {
      const a = (thr.z1 + thr.z2) / 2 - dist, aI = thr.tr.aI, k = clamp((aI + 26 - a) / 10, 0, 1);
      rR = lerp(rR, -2.8, smooth(k)); lean = -0.2 * k;
      if (a > aI + 16) { R.ball.visible = R.ballC.visible = true; R.ball.position.set(2.7, lerp(4.6, 10.2, smooth(k)), lerp(2.1, 1.7, k)); R.ballC.position.copy(R.ball.position); }   // the red-hot iron in his raised right hand
      if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('roar'); }
    }
    if (wv) { const a = (wv.z1 + wv.z2) / 2 - dist, k = clamp((wv.tr.aS + 22 - a) / 8, 0, 1); rR = lerp(rR, -2.6, k < 0.6 ? smooth(k / 0.6) : 1 - smooth((k - 0.6) / 0.4) * 1.3); lean = 0.25 * k; if (!wv.tr.st && k > 0.9) { wv.tr.st = true; addShake(5); sfx('boom'); } }
    if (sw) { const a = (sw.z1 + sw.z2) / 2 - dist, k = clamp((sw.tr.aS + 22 - a) / 12, 0, 1); rL = lerp(rL, -1.6, smooth(k)); }
    R.armR.rotation.set(rR, 0, s * 0.1); R.armL.rotation.set(rL, 0, -s * 0.2); R.body.rotation.x += lean;
    if (Math.random() < 0.5 * FR) addPart(R.root.position.x + rnd(-3, 3), 0.2, dist - R.root.position.z + rnd(-2, 2), rnd(-0.3, 0.3), rnd(1, 3), rnd(-0.3, 0.3), rnd(0.4, 0.8), pick([KUL.lava, KUL.lava2, KUL.lava3]), rnd(0.06, 0.12), -3, true);
    if (Math.random() < 0.25 * FR) addPart(R.root.position.x + rnd(-1, 1), 7 + rnd(0, 2), dist - R.root.position.z, rnd(-0.3, 0.3), rnd(0.5, 1.4), rnd(-0.3, 0.3), rnd(1, 1.6), pick([0x4a4444, 0x5a5250]), rnd(0.2, 0.4), 0.3);
  }
};
FIN_HIT.atesdevi = 'ATEŞ DEVİ LAVA DEVRİLDİ!';

// ---- the big event: YANARDAĞ PATLIYOR! Fire bombs on red-marked lanes; lava flows across the road, each with one lane of cooled crust
Object.assign(OBK, {
  kd_bomb: { t: 'wall', h1: 9, d: 1.5, hw: 1.0, nofit: true }, kd_flow: { t: 'low', h1: 0.5, d: 2.2, hw: 1.3, nofit: true },
  kd_flowvis: { t: 'deco', h1: 0, d: 2.2, hw: 0, nofit: true }
});
TRAP_NONE.add('kd_flow');
Object.assign(TRAP_HINT, { kd_bomb: '↔ KIZIL İŞARETE BASMA', kd_flow: '↔ KARA TAŞTAN GEÇ · YA DA ATLA' });
TRAP_OBJ.kd_bomb = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('kd:bomb', (m) => { m.rock(2850, KUL.crust, 0, 0, 0, 0.8, 0.85, 0.8, true, 0.4); for (let k = 0; k < 5; k++) m.rock(2851 + k, KUL.bas2, Math.cos(k * 1.3) * 0.9, 0, Math.sin(k * 1.3) * 0.9, 0.2, 0.14, 0.2); })); b.add(glowObj('kd:bombG', (m) => { for (let k = 0; k < 7; k++) m.gbox(k & 1 ? KUL.lava : KUL.lava2, Math.cos(k * 0.9) * 0.55, 0.5 + Math.sin(k * 1.7) * 0.3, Math.sin(k * 0.9) * 0.55, 0.08, 0.6, 0.08, k, k * 0.5, 0); m.gsph(KUL.lava2, 0, 0.6, 0, 0.5); })); g.userData.b = b; return g; };
TRAP_AN.kd_bomb = (o, a) => k8FallAn(o, a, { fall: 18, dx: 6, y0: 30, dz: 24, trail: [KUL.lava, KUL.lava2, 0x5a5250, 0x3a3434], burst: [KUL.lava, KUL.lava2, KUL.lava3, KUL.ash], snd: 'boom', glowTrail: true,
  idle: (o2, U, x, zc) => { if (Math.random() < 0.35 * FR) addPart(x + rnd(-0.5, 0.5), 1.2, zc + rnd(-0.4, 0.4), rnd(-0.2, 0.2), rnd(1, 2.2), rnd(-0.2, 0.2), rnd(0.6, 1), pick([0x5a5250, 0x7a7270, KUL.lava2]), rnd(0.12, 0.25), 0.4); } });
function kulFlowMB(cool) {   // one lane of the flow: glowing lava under a skin of crust, or the black cooled stone
  const m = new MB();
  if (cool) { m.box(KUL.crust, 0, 0.04, 0, 2.3, 0.08, 2.1, 0, 0, 0, 0.05); for (let k = 0; k < 7; k++) m.rock(2860 + k, k & 1 ? KUL.crust : KUL.bas, -0.9 + (k % 4) * 0.6, 0.02, (k > 3 ? -0.5 : 0.5), 0.3, 0.06, 0.3); return m.done(); }
  m.box(KUL.crust, 0, 0.06, -1.05, 2.4, 0.16, 0.12).box(KUL.crust, 0, 0.06, 1.05, 2.4, 0.16, 0.12);
  m.glow(G.box, KUL.lava, 0, 0.08, 0, 2.3, 0.12, 2.0).glow(G.box, KUL.lava2, 0, 0.13, 0, 1.6, 0.04, 1.4);
  for (let k = 0; k < 6; k++) m.box(KUL.crust, -0.8 + (k % 3) * 0.8, 0.17, (k > 2 ? -0.45 : 0.45), 0.5, 0.03, 0.35, 0, k, 0);
  m.gsph(KUL.lava3, 0.3, 0.16, 0.2, 0.12).gsph(KUL.lava3, -0.5, 0.16, -0.4, 0.1);
  return m.done();
}
TRAP_OBJ.kd_flowvis = () => {
  const g = new THREE.Group(), L = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.x = laneX(i - 1); g.add(p); L.push(p); }
  for (const p of L) { const hot = makeModel(cached('kd:flowH', () => kulFlowMB(false)), false, MAT.vcOb), cool = makeModel(cached('kd:flowC', () => kulFlowMB(true)), false, MAT.vcOb); p.add(hot, cool); p.userData.hot = hot; p.userData.cool = cool; }
  for (const s of [-1, 1]) { const side = makeModel(cached('kd:flowS', () => { const m = new MB(); m.glow(G.box, KUL.lava, 0, 0.05, 0, 6, 0.06, 1.8); m.box(KUL.crust, 0, 0.02, 0, 6.4, 0.04, 2.2); return m.done(); }), false, MAT.vcOb); side.position.x = s * (ROAD_HALF + 3); g.add(side); }
  g.userData.L = L; return g;
};
TRAP_AN.kd_flowvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 20 - a) / 20, 0, 1));
  U.L.forEach((p, i) => { const cool = i - 1 === t.cool; p.userData.hot.visible = !cool; p.userData.cool.visible = cool; p.scale.set(1, Math.max(0.05, e), e > 0.02 ? 1 : 0.01); });
  if (e > 0.1 && e < 1 && Math.random() < 0.7 * FR) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-0.5, 0.5), rnd(1, 2.5), rnd(-0.3, 0.3), rnd(0.4, 0.7), pick([KUL.lava, KUL.lava2]), rnd(0.06, 0.12), -4, true);
  if (!t.up && e > 0.4) { t.up = true; sfx('lava'); }
};
const KUL_EVENT = {
  intro: 'YANARDAĞ PATLIYOR!', outro: 'KÜL DİNDİ',
  cry() { sfx('boom'); sfx('rumble'); },
  sched() { return [['wall', 6], ['low', 9.5], ['wall', 13], ['wall', 16], ['low', 19.5], ['wall', 23]]; },
  place(k, lane, zt, th, U, side) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(22, U * 0.95) }; const o = trapAdd('kd_bomb', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: chance(0.5) ? 1 : -1 }; return null; }
    const cool = rndi(-1, 1), v = trapAdd('kd_flowvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), cool };
    for (const l of [-1, 0, 1]) if (l !== cool) trapAdd('kd_flow', l, zt, th, { vis: v });
    return cool;
  },
  step(k, dt) {
    if (Math.random() < 3 * k * FR) addPart(PL.x + rnd(-9, 9), rnd(6, 12), dist + rnd(-4, 40), rnd(-0.4, 0.4), rnd(-1.6, -0.6), rnd(-0.3, 0.3), rnd(2, 3.5), pick([0x6a6460, 0x8a8480, 0x4a4442]), rnd(0.05, 0.1), 0.2);
    if (Math.random() < 0.5 * k * FR) addPart(rnd(-60, 60), rnd(40, 70), dist + rnd(80, 200), rnd(-3, 3), rnd(-12, -6), rnd(-3, 3), rnd(1.5, 2.5), pick([KUL.lava, KUL.lava2, KUL.lava3]), rnd(0.5, 1.0), -4, true);
    if (Math.random() < 0.012 * k * FR) { addShake(2.2); sfx('rumble'); }
  },
  light(k) { const u = postMat.uniforms; SKYT.lerp(_c3.setHex(0x5a1408), 0.7 * k); SKYH.lerp(_c3.setHex(0xd8401a), 0.6 * k); u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH); scene.fog.near = lerp(scene.fog.near, 10, k); scene.fog.far = lerp(scene.fog.far, 95, k); u.glow.value = Math.max(u.glow.value, 0.5 * k); u.glowCol.value.lerp(_c3.setHex(0xff4a1a), k); }
};

// ---- the land's register
k8Reg(4, {
  name: 'KÜL DAĞI', sign: 'metal', post: 'signpostm', rune: '#ff7a2a',
  signs: ['ÖRSÜN SESİNİ DİNLE', 'KIZIL İŞARETE BASMA', 'KARA TAŞ SOĞUKTUR', 'TEMİR HAN UYUMAZ', 'DAĞ NEFES ALIYOR', 'KÜL YAĞARSA KOŞ'],
  sec: { rhythm: 'KÜL YOLU', yard: 'DEMİRCİ HATTI', trap: 'LAV GEÇİDİ', rest: 'SOĞUK TAŞLAR' },
  theme: { sky: [[0x4a3a3e, 0xc88a5a], [0x3a2030, 0xff6a3a], [0x0c0808, 0x3a1410]], glow: 0xff5a2a, hemi: [[0xd0c0b0, 0x4a3430], [0x5a5262, 0x2a1a16]], sun: [0xffd0a0, 0xff7a40, 0xff8a5a], far: [[0x3a3034, 0x5a4a4a], [0x1a1010, 0x2a1414]], neb: [0, 0.08], clouds: [0x9a8a8a, 0x3a2020] },
  light: (N, elev, p) => ({ sunI: p < 0.5 ? (0.3 + 0.6 * elev) * 0.72 : Math.max(0.4 * elev, 0.16 + 0.22 * N), hemiI: lerp(0.5, 0.5, N), fogN: lerp(16, 12, N), fogF: lerp(140, 110, N), roadE: 0.5 + 0.5 * N }),
  grade: [0.94, 0.9, 0.96, 1.08, 1.0, 0.9], tun: [0x3a3430, 0x2a2624, 0xff6a1a, 0x4a3a34], wcard: ['#fff0e0', '#ffb070', '#c8501a'], cloud: [0x9a8a86, 0.8], dust: [0x6a6460, 0x9a8a80],
  amb: [0xff7a2a, 0xffc060, 0xff4a1a, 0xffe0a0], nose: [0.05, 0.6],
  low: ['kd_basalt', 'kd_anvil', 'kd_lavapit', 'kd_slag', 'kd_basalt', 'kd_anvil'], high: ['kd_chain', 'kd_arch'], small: ['kd_ember', 'kd_cruc'], roofLow: ['kd_slag', 'kd_anvil'], roofHigh: ['kd_chain', 'kd_arch'],
  colt: { wall: KUL.bas2, floor: 0x1a0a06, film: KUL.crust, glow: KUL.lava, beam: KUL.iron2, rim: KUL.bas3, chunk: [0x4a4440, 0x3e3834, 0x56504a], nail: KUL.iron, spot: KUL.crust,
    dust: [0x8a8480, 0x6a6460, KUL.lava2], chips: [KUL.bas2, KUL.bas3, KUL.crust], splash: [KUL.lava, KUL.lava2, KUL.lava3], snd: 'lava', y: -1.4 },
  slots: [[300, 'atesdevi']], minion: ['mn_sala', 22], trap: { G: 'kd_vent', Y: 'kd_crucible', O: 'kd_boulder' }, row: ['kd_basalt', 'kd_chain'],
  patterns: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'], [0, 'c..', 'c..', '...', '.O.', '...', '...'], [0, '...', 'X.c', 'X.c', 'X..', '...', '...'], [0, '...', '.E.', '...', '...', 'c.c', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'], [1, '...', 'G.G', '...', '...', '.c.', '.c.'], [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'], [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'], [1, '...', 'W..', '...', '...', '.c.', '...'], [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'], [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'], [2, '...', 'YYY', '...', '...', 'O..', '...', '...'], [2, '...', 'w..', '...', '...', 'G.G', '...', '...'], [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'], [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'], [3, '...', 'W..', '...', '...', 'w..', '...', '...', '.G.', '...'], [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
  ],
  song: { bpm: 136, style: 'city', lead: ['D5 . F5 . Eb5 . D5 . C5 . D5 - - . A4 .', 'Bb4 . D5 . F5 . Eb5 . D5 - - . C5 . Bb4 .', 'A4 . C5 . D5 . Eb5 . F5 . G5 . F5 . Eb5 .', 'D5 - - . A4 . D5 . Eb5 - - . D5 . C5 .', 'G5 . F5 . Eb5 . D5 . F5 - - . Eb5 . D5 .', 'C5 . Eb5 . G5 . F5 . Eb5 . D5 . C5 . A4 .', 'Bb4 - - . D5 - - . F5 . G5 . A5 . G5 .', 'F5 . Eb5 . D5 - - . A4 - - . D5 - - .'],
    bass: ['D2', 'Bb1', 'C2', 'D2', 'G1', 'C2', 'Bb1', 'A1'], chords: ['D4 F4 A4', 'Bb3 D4 F4', 'C4 Eb4 G4', 'D4 F4 A4', 'G3 Bb3 D4', 'C4 Eb4 G4', 'Bb3 D4 F4', 'A3 C#4 E4'] },
  event: KUL_EVENT, under: false,
  roadTex: () => kulRoadPair()[0], roadEmit: () => kulRoadPair()[1], groundTex: kulGround, far: kulFar, farBands: [[300, 70, -24], [440, 150, -48]],
  tile: kulTile, prop: kulProp, back: kulBack, farProp: kulFarProp, props: KUL_PROPS, block: kulBlock, ramp: kulRamp, step: kulStep
});
// sky life over the ash: ravens by day, bats at night, a comet now and then
EV_LIST.push({ w: 4, c: () => !NIGHT && curTheme === 4, f: EV_LIST[0].f }, { w: 3, c: () => NIGHT && curTheme === 4, f: EV_LIST[1].f });
