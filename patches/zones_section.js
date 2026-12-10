/* ===== v0.11 · forest ground zones: ancient stone road, wooden boardwalk over the stream, shallow stone ford, ruined slabs =====
   Every 100 m block of the forest (4 tiles) is one zone; zones only change the road surface (texture), the lane-line details and the
   roadside edge geometry. The heavy roadside decoration of a tile variant is shared: zone tiles draw the same GPU buffers with a draw
   range that leaves out the stone road's lane-line stones, so zones add no geometry memory and no draw calls of their own beyond the edge.
   ASSET SLOT (zone surfaces): road textures plankDeckCanvas / fordCanvas / ruinCanvas, edge geometry buildZoneSurf(zone, part). */
const Z_STONE = 0, Z_BRIDGE = 1, Z_FORD = 2, Z_RUIN = 3, ZONE_LEN = 100;
function zoneAt(wz) {
  if (themeAt(wz) !== 0) return Z_STONE;
  const b = Math.floor(wz / ZONE_LEN), w0 = Math.floor(wz / WORLD_LEN) * WORLD_LEN, z0 = b * ZONE_LEN;
  // the plain stone road stays around the world gates and between two zones
  if (z0 < w0 + 200 || z0 + ZONE_LEN > w0 + WORLD_LEN - 100 || (b & 1) === 0) return Z_STONE;
  const h = hash(b * 13 + 7);
  return h < 0.16 ? Z_STONE : h < 0.5 ? Z_BRIDGE : h < 0.72 ? Z_FORD : Z_RUIN;
}
// 0 = first tile of a zone, 1 = middle, 2 = last
function zonePart(wz) { const k = ((Math.floor(wz / TILE) % 4) + 4) % 4; return k === 0 ? 0 : k === 3 ? 2 : 1; }

// boardwalk: planks across the road, stringers on the lane lines keep the three lanes readable at speed
function plankDeckCanvas() {
  const [c, g] = makeCanvas(RW, RH), r = mulberry32(211), spans = laneSpans();
  g.fillStyle = '#24170f'; g.fillRect(0, 0, RW, RH);
  const pw = Math.round(0.42 * PXM), gap = 3, cols = [[168, 112, 64], [154, 100, 56], [178, 122, 72], [146, 94, 52], [160, 108, 62]];
  for (let y = 0; y < RH; y += pw + gap) {
    let x = 0; const n = 2 + (r() < 0.5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const w = k === n - 1 ? RW - x : (RW / n) * (0.7 + r() * 0.6), cc = jit(cols[Math.floor(r() * cols.length)], r, 18);
      const gr = g.createLinearGradient(0, y, 0, y + pw); gr.addColorStop(0, rgbS(shadeC(cc, 1.15))); gr.addColorStop(1, rgbS(shadeC(cc, 0.8)));
      g.fillStyle = gr; g.fillRect(x + 1, y, w - 2, pw);
      g.strokeStyle = rgbS(shadeC(cc, 0.7), 0.55); g.lineWidth = 1;
      for (let s = 0; s < 3; s++) { const yy = y + 4 + r() * (pw - 8); g.beginPath(); g.moveTo(x + 2, yy); for (let xx = x + 2; xx < x + w - 2; xx += 12) g.lineTo(xx, yy + (r() - 0.5) * 2); g.stroke(); }
      if (r() < 0.25) { g.fillStyle = rgbS(shadeC(cc, 0.58)); g.beginPath(); g.ellipse(x + 10 + r() * Math.max(1, w - 20), y + pw / 2, 4, 2.5, 0, 0, PI * 2); g.fill(); }
      g.fillStyle = 'rgba(40,36,44,0.9)'; for (const nx of [x + 5, x + w - 7]) { g.fillRect(nx, y + 5, 2, 2); g.fillRect(nx, y + pw - 7, 2, 2); }
      x += w;
    }
  }
  const beam = (x0, x1, col) => { g.fillStyle = rgbS(col); g.fillRect(x0, 0, x1 - x0, RH); g.fillStyle = rgbS(shadeC(col, 1.35), 0.6); g.fillRect(x0, 0, 2, RH); g.fillStyle = 'rgba(20,12,8,0.55)'; g.fillRect(x1 - 2, 0, 2, RH); };
  const strips = [[spans[0][1] + 3, spans[1][0] - 3], [spans[1][1] + 3, spans[2][0] - 3], [0, spans[0][0] - 3], [spans[2][1] + 3, RW]];
  strips.forEach(([a, b], i) => beam(a, b, i < 2 ? [104, 66, 40] : [92, 58, 34]));
  for (let y = 40; y < RH; y += Math.round(3.125 * PXM)) for (const [a, b] of strips) { g.fillStyle = 'rgba(58,62,80,0.92)'; g.fillRect(a + 1, y, b - a - 2, 5); g.fillStyle = 'rgba(150,156,176,0.7)'; g.fillRect(a + 1, y, b - a - 2, 1); }
  grain(g, RW, RH, 11, 0.2);
  return c;
}
// shallow ford: teal water over a pebble bed, broad flat slabs under the surface mark the lanes, streaks show the flow
function fordCanvas() {
  const [c, g] = makeCanvas(RW, RH), r = mulberry32(223), spans = laneSpans();
  const gr = g.createLinearGradient(0, 0, RW, 0); gr.addColorStop(0, '#1d5a70'); gr.addColorStop(0.5, '#2a7a8c'); gr.addColorStop(1, '#1d5a70');
  g.fillStyle = gr; g.fillRect(0, 0, RW, RH);
  pebbles(g, RW, RH, r, 1100, [[96, 132, 128], [120, 150, 140], [80, 112, 116], [138, 160, 146]], 2, 7, true);
  g.fillStyle = 'rgba(28,104,134,0.45)'; g.fillRect(0, 0, RW, RH);
  for (const [a, b] of spans) { let y = 0; while (y < RH - 10) { let rh = Math.round((0.8 + r() * 0.5) * PXM); if (RH - y - rh < 30) rh = RH - y; bevelRect(g, a + 5, y + 4, b - a - 10, rh - 8, 10, [[150, 176, 170], [140, 168, 164], [160, 184, 176]][Math.floor(r() * 3)], r, 12); y += rh; } }
  g.fillStyle = 'rgba(60,168,200,0.28)'; g.fillRect(0, 0, RW, RH);
  g.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const x = r() * RW, y = r() * RH, l = 10 + r() * 28; g.strokeStyle = 'rgba(210,245,255,' + (0.25 + r() * 0.35).toFixed(2) + ')'; g.lineWidth = 1 + r() * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 3, x + l, y + (r() - 0.5) * 4); g.stroke(); }
  for (const [a, b] of spans) for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(235,252,255,0.55)'; g.beginPath(); g.ellipse(r() < 0.5 ? a + 4 + r() * 6 : b - 4 - r() * 6, r() * RH, 2 + r() * 4, 1.5 + r() * 2, 0, 0, PI * 2); g.fill(); }
  grain(g, RW, RH, 13, 0.18);
  return c;
}
// ruined slabs: big cracked stones with mossy joints; the emissive pass lights some joints and cracks in the forest's neon green.
// Layout uses its own generator so the colour and glow passes line up; no holes in the lanes (a dark hole would read as a pit).
function ruinCanvas(emissive) {
  const [c, g] = makeCanvas(RW, RH), rl = mulberry32(237), rc = mulberry32(241), spans = laneSpans();
  g.fillStyle = emissive ? '#000' : '#34362e'; g.fillRect(0, 0, RW, RH);
  if (!emissive) { blotches(g, RW, RH, rc, 40, [[64, 86, 48], [52, 54, 44]], 30, 70, 0.6); blades(g, RW, RH, rc, 700, [[70, 140, 60], [96, 176, 76], [52, 112, 52]], 7, false); pebbles(g, RW, RH, rc, 260, [[120, 116, 104], [96, 94, 86], [140, 136, 122]], 2, 6, true); }
  const line = (x0, y0, x1, y1) => { g.strokeStyle = emissive ? 'rgba(90,255,150,0.95)' : 'rgba(38,84,58,0.9)'; g.lineWidth = emissive ? 2.2 : 2.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  for (const [a, b] of spans) {
    let y = 0;
    while (y < RH - 10) {
      let rh = Math.round((1.0 + rl() * 0.6) * PXM); if (RH - y - rh < 40) rh = RH - y;
      const split = rl() < 0.45, xm = a + (b - a) * (0.4 + rl() * 0.2), cells = split ? [[a, xm], [xm, b]] : [[a, b]];
      for (const [x0, x1] of cells) {
        const lit = rl() < 0.5, cr = rl() < 0.55, cx = x0 + (x1 - x0) * (0.2 + rl() * 0.6), cy = y + rh * (0.2 + rl() * 0.6), cl = 20 + rl() * 30;
        if (!emissive) {
          bevelRect(g, x0 + 3, y + 3, x1 - x0 - 6, rh - 6, 5, [[172, 168, 150], [160, 158, 142], [182, 176, 156], [150, 150, 136]][Math.floor(rc() * 4)], rc, 14);
          for (let s = 0; s < 10; s++) { g.fillStyle = 'rgba(60,58,50,0.35)'; g.fillRect(x0 + 6 + rc() * (x1 - x0 - 12), y + 6 + rc() * (rh - 12), 1.5 + rc() * 2.5, 1.5 + rc() * 2.5); }
          if (rc() < 0.35) { g.fillStyle = 'rgba(80,150,60,0.6)'; for (let s = 0; s < 5; s++) { g.beginPath(); g.ellipse(x0 + 6 + rc() * (x1 - x0 - 12), rc() < 0.5 ? y + 6 : y + rh - 6, 3 + rc() * 6, 2 + rc() * 3, 0, 0, PI * 2); g.fill(); } }
        }
        if (cr) { const cs = Math.floor(rl() * 1e6); crack(g, mulberry32(cs), cx, cy, cl, emissive ? 'rgba(90,255,150,0.75)' : 'rgba(36,36,30,0.75)'); }
        if (lit) line(x0 + 4, y + rh - 3, x1 - 4, y + rh - 3);
      }
      y += rh;
    }
  }
  return c;
}

function buildZoneSurf(zone, part) {
  const m = new MB(), r = mulberry32(7100 + zone * 37 + part * 11), L = TILE, startCap = part === 0, endCap = part === 2;
  const seam = (col) => { if (startCap) m.box(col, 0, 0.007, -0.09, 8.8, 0.014, 0.18); if (endCap) m.box(col, 0, 0.007, -L + 0.09, 8.8, 0.014, 0.18); }; // flush, under the pit mask
  if (zone === Z_BRIDGE) {
    const postZ = []; for (let z = -1.0; z > -L; z -= 3.125) postZ.push(z);
    for (const s of [-1, 1]) {
      segs(L, 4, (zc, l) => { m.box(0x2a86c0, s * 5.95, 0.012, zc, 3.1, 0.02, l + 0.01); m.box(0x5a3a24, s * 4.36, 0.0, zc, 0.16, 0.12, l + 0.01); });
      for (let i = 0; i < 7; i++) { const x = s * (4.75 + r() * 2.4), z = -r() * L; m.cyl(12, r() < 0.5 ? 0x4fbf5a : 0x3fa84e, x, 0.03, z, 0.22 + r() * 0.16, 0.012); if (r() < 0.4) m.sph(r() < 0.5 ? 0xff9ad0 : 0xfff2a0, x + 0.05, 0.07, z, 0.06, 0.04, 0.06); }
      postZ.forEach((z, i) => {
        m.box(0x7a4a2e, s * 4.36, 0.42, z, 0.16, 1.0, 0.16).box(0x5a3a24, s * 4.36, 0.95, z, 0.22, 0.08, 0.22);
        if (i % 4 === 1) { m.cyl(6, C.ink, s * 4.36, 1.08, z, 0.08, 0.16); m.gsph(0xffd890, s * 4.36, 1.2, z, 0.09); }
      });
      // rope rails sag between posts; in all but the last tile they run on into the next tile's first post
      const n = endCap ? postZ.length - 1 : postZ.length;
      for (let i = 0; i < n; i++) {
        const z0 = postZ[i], z1 = i + 1 < postZ.length ? postZ[i + 1] : -L - 1.0, zm = (z0 + z1) / 2;
        for (const y of [0.55, 0.88]) m.beam(0xc9a86a, [s * 4.36, y, z0], [s * 4.36, y - 0.07, zm], 0.035).beam(0xc9a86a, [s * 4.36, y - 0.07, zm], [s * 4.36, y, z1], 0.035);
      }
    }
    if (startCap || endCap) for (const s of [-1, 1]) m.rock(7300 + s + (startCap ? 0 : 5), C.rock, s * 4.95, 0.05, startCap ? -0.6 : -L + 0.6, 0.55, 0.45, 0.7, false, 0.45, C.moss);
    seam(0x4a3020);
  } else if (zone === Z_FORD) {
    for (const s of [-1, 1]) {
      segs(L, 4, (zc, l) => m.box(0x2a86c0, s * 6.6, 0.012, zc, 4.4, 0.02, l + 0.01));
      for (let z = -0.5; z > -L; z -= 1.1 + r() * 0.5) m.rock(7400 + Math.floor(-z * 10) + (s > 0 ? 500 : 0), r() < 0.5 ? 0x9a948a : 0x8a857c, s * 1.3 + (r() - 0.5) * 0.06, -0.05, z, 0.2, 0.09, 0.3, false, 0.3);
      for (let i = 0; i < 9; i++) { const x = s * (4.45 + r() * 0.8), z = -r() * L; for (let j = 0; j < 4; j++) { const h = 0.6 + r() * 0.6, xx = x + (r() - 0.5) * 0.3, zz = z + (r() - 0.5) * 0.3; m.cyl(5, j & 1 ? 0x4f8a3a : 0x5f9a44, xx, h / 2, zz, 0.018, h, (r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2); if (j === 0) m.cyl(6, 0x6a4029, xx, h + 0.1, zz, 0.035, 0.2); } }
      for (let i = 0; i < 6; i++) m.cyl(12, 0x4fbf5a, s * (5.2 + r() * 3), 0.03, -r() * L, 0.2 + r() * 0.15, 0.012);
    }
    seam(0x2f5f66);
  } else if (zone === Z_RUIN) {
    for (const s of [-1, 1]) {
      for (let z = -2 - r() * 2; z > -L + 1; z -= 4.5 + r() * 3) {
        const x = s * (4.6 + r() * 0.5), h = 0.5 + r() * 1.9, broke = r() < 0.5;
        m.cyl(8, 0xb8b0a0, x, h / 2, z, 0.3, h).cyl(8, 0x9a9488, x, 0.08, z, 0.42, 0.16);
        if (!broke) m.box(0xc8c0ae, x, h + 0.08, z, 0.75, 0.16, 0.75); else m.cone(6, 0xb8b0a0, x, h + 0.08, z, 0.28, 0.2, 0.3, 0, 0.2);
        m.sph(C.moss, x, h + (broke ? 0.15 : 0.2), z, 0.3, 0.08, 0.3);
        if (r() < 0.4) m.gbox(0x5affa0, x - s * 0.31, h * 0.55, z, 0.02, 0.18, 0.18);
      }
      for (let i = 0; i < 2; i++) { const x = s * (5.6 + r() * 2), z = -2 - r() * (L - 4); m.cylZ(8, 0xa8a090, x, 0.3, z, 0.3, 1.1 + r() * 0.8); m.sph(C.moss, x, 0.55, z, 0.3, 0.07, 0.4); }
      for (let i = 0; i < 10; i++) m.rock(7600 + i + (s > 0 ? 20 : 0) + part * 50, i & 1 ? 0xa8a090 : 0x8a8478, s * (4.5 + r() * 2.5), 0.0, -r() * L, 0.12 + r() * 0.16, 0.08 + r() * 0.1, 0.12 + r() * 0.16);
    }
    if (startCap) {   // ruined gateway at the zone entrance: the lintel sits above jetpack height (6.8 m + the hero)
      for (const s of [-1, 1]) { m.box(0xb0a898, s * 5.1, 5.1, -1.2, 0.95, 10.2, 0.95).box(0x9a9488, s * 5.1, 0.25, -1.2, 1.3, 0.5, 1.3); for (let y = 1.4; y < 10; y += 2.1) m.gbox(0x5affa0, s * 4.62, y, -1.2, 0.02, 0.3, 0.3); m.sph(C.moss, s * 5.1, 10.25, -1.2, 0.55, 0.15, 0.55); }
      m.box(0xc0b8a6, 0, 10.6, -1.2, 11.4, 0.9, 1.0).box(0x9a9488, 0, 10.05, -1.2, 10.8, 0.2, 0.9);
      for (let i = 0; i < 6; i++) { const l = 0.4 + r() * 0.8; m.cyl(5, C.moss2, -4 + i * 1.6 + (r() - 0.5) * 0.4, 9.95 - l / 2, -1.2, 0.03, l); }
    }
    seam(0x5a5a50);
  }
  return m.done();
}
function zoneSurf(zone, part) { return cached('zsurf:' + zone + ':' + part, () => buildZoneSurf(zone, part)); }

