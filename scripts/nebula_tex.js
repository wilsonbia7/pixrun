/* ---------- v0.12 · Nebula Relic World textures: star-stone road (31) with lane-light strips (33) and mossy borders (32), moss ground, far spires ---------- */
// ASSET_SLOT: neb_star_tile (31) · neb_lane_light (33) · neb_moss_border (32): painted into the road canvas (8.8 m x 25 m), emissive twin for the glow
function nebulaRoadCanvas(emissive) {
  const [c, g] = makeCanvas(RW, RH), r = mulberry32(707);
  g.fillStyle = emissive ? '#000' : '#1e1a36'; g.fillRect(0, 0, RW, RH);
  const spans = laneSpans();
  // mossy borders outside the outer lanes: teal and violet moss over dark stone, with glowing spores
  for (const [a, b] of [[0, spans[0][0]], [spans[2][1], RW]]) {
    if (!emissive) {
      const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, '#24506a'); gr.addColorStop(0.5, '#2f7a78'); gr.addColorStop(1, '#24506a');
      g.fillStyle = gr; g.fillRect(a - 4, 0, b - a + 8, RH);
    }
    for (let i = 0; i < 70; i++) { const x = a + r() * (b - a), y = r() * RH, rad = 2 + r() * 4; g.fillStyle = emissive ? 'rgba(111,255,214,' + (0.35 + r() * 0.5) + ')' : (r() < 0.5 ? '#6fffd6' : '#d6a8ff'); g.beginPath(); g.arc(x, y, emissive ? rad * 0.55 : rad * 0.45, 0, PI * 2); g.fill(); }
  }
  if (!emissive) {
    blades(g, spans[0][0] + 4, RH, r, 700, [[52, 150, 140], [70, 196, 170], [120, 90, 200], [40, 110, 120]], 9, false);
    g.save(); g.translate(spans[2][1] - 4, 0); blades(g, RW - spans[2][1] + 4, RH, r, 700, [[52, 150, 140], [70, 196, 170], [120, 90, 200], [40, 110, 120]], 9, false); g.restore();
    // grout between the lanes
    for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) { g.fillStyle = '#15122a'; g.fillRect(a, 0, b - a, RH); }
  }
  // star-stone slabs: rows of two or three bevelled slabs, star specks, faint glyphs, the odd moss-filled crack
  for (const [a, b] of spans) {
    let y = 0;
    while (y < RH - 10) {
      let rh = Math.round((0.85 + r() * 0.45) * PXM); if (RH - y - rh < 30) rh = RH - y;
      let x = a; const n = 2 + (r() < 0.35 ? 1 : 0);
      for (let k = 0; k < n; k++) {
        const w = k === n - 1 ? b - x : (b - a) / n * (0.8 + r() * 0.4);
        if (!emissive) {
          const sc = bevelRect(g, x + 3, y + 3, w - 6, rh - 6, 6, [[86, 80, 132], [74, 70, 118], [98, 92, 146], [68, 64, 110], [106, 98, 152]][Math.floor(r() * 5)], r, 12);
          for (let s = 0; s < 10; s++) { g.fillStyle = rgbS(shadeC(sc, r() < 0.5 ? 0.82 : 1.18), 0.55); g.fillRect(x + 6 + r() * (w - 12), y + 6 + r() * (rh - 12), 1.5 + r() * 2, 1.5 + r() * 2); }
        } else { r(); r(); r(); r(); }
        for (let s = 0; s < 5; s++) { const sx = x + 8 + r() * (w - 16), sy = y + 8 + r() * (rh - 16), big = r() < 0.25; g.fillStyle = emissive ? (big ? 'rgba(220,240,255,0.85)' : 'rgba(150,200,255,0.45)') : (big ? '#e8f4ff' : '#b8c8ff'); g.fillRect(sx, sy, big ? 2 : 1.4, big ? 2 : 1.4); if (big) { g.fillRect(sx - 1.5, sy + 0.5, 5, 1); g.fillRect(sx + 0.5, sy - 1.5, 1, 5); } }
        if (r() < 0.22) {   // engraved glyph
          const gx = x + w * (0.3 + r() * 0.4), gy = y + rh * (0.3 + r() * 0.4), s = 5 + r() * 4;
          g.strokeStyle = emissive ? 'rgba(63,230,255,0.35)' : 'rgba(120,220,255,0.35)'; g.lineWidth = 1.4; g.beginPath();
          g.arc(gx, gy, s, 0, PI * 2); g.moveTo(gx - s, gy); g.lineTo(gx + s, gy); g.moveTo(gx, gy - s * 1.3); g.lineTo(gx, gy + s * 1.3); g.stroke();
        }
        if (!emissive && r() < 0.18) { crack(g, r, x + w * (0.2 + r() * 0.6), y + rh * (0.2 + r() * 0.6), 16 + r() * 22, 'rgba(20,14,40,0.6)'); g.fillStyle = 'rgba(70,200,170,0.5)'; for (let s = 0; s < 4; s++) { g.beginPath(); g.ellipse(x + 5 + r() * (w - 10), y + (r() < 0.5 ? 6 : rh - 6), 3 + r() * 5, 1.5 + r() * 2, 0, 0, PI * 2); g.fill(); } }
        x += w;
      }
      y += rh;
    }
  }
  // lane-light strips: dashed light bars on both lane lines (dim in the colour map, bright in the emissive map)
  for (const xb of [(spans[0][1] + spans[1][0]) / 2, (spans[1][1] + spans[2][0]) / 2]) for (let y = 0; y < RH; y += 91) {
    if (emissive) { g.fillStyle = 'rgba(63,230,255,0.22)'; g.beginPath(); g.roundRect(xb - 8, y + 6, 16, 76, 8); g.fill(); }
    g.fillStyle = emissive ? '#5ff0ff' : '#2a9ec0'; g.beginPath(); g.roundRect(xb - 3, y + 12, 6, 64, 3); g.fill();
  }
  // edge lights where the slabs meet the moss
  for (const xb of [spans[0][0] + 2, spans[2][1] - 2]) for (let y = 30; y < RH; y += 182) { g.fillStyle = emissive ? '#ff9ae8' : '#b86bc8'; g.beginPath(); g.arc(xb, y, 3, 0, PI * 2); g.fill(); }
  if (!emissive) grain(g, RW, RH, 19, 0.18);
  return c;
}
function nebulaGroundCanvas() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(808);
  g.fillStyle = '#2c3a6a'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 46, [[46, 120, 130], [70, 54, 130], [36, 90, 120], [90, 70, 160]], 40, 120, 0.55);
  blotches(g, GS, GS, r, 10, [[180, 160, 230]], 14, 34, 0.3);   // crystal sand
  blades(g, GS, GS, r, 6500, [[50, 150, 150], [70, 196, 176], [110, 86, 196], [40, 110, 130], [150, 120, 230]], 8, true);
  for (let i = 0; i < 220; i++) { const x = r() * GS, y = r() * GS, col = [[111, 255, 214], [255, 154, 232], [159, 246, 255], [255, 210, 122]][i & 3]; wrapDraw(GS, GS, x, y, 3, (X, Y) => { g.fillStyle = rgbS(col); g.beginPath(); g.arc(X, Y, 1.3 + (i % 3) * 0.5, 0, PI * 2); g.fill(); }); }
  grain(g, GS, GS, 21, 0.2);
  return c;
}
// far silhouettes: tapering spires and broken relic towers over low hills
function farSpireCanvas(seed, w, h) {
  const r = mulberry32(seed), n = vnoise(seed), top = new Float32Array(w);
  for (let i = 0; i < w; i++) top[i] = h * (0.14 + 0.16 * n(i / 50, 2) + 0.05 * n(i / 9, 5));
  for (let k = 0; k < 34; k++) {
    const cx = r() * w, hw = 3 + r() * 9, hh = h * (0.4 + r() * 0.55), flat = r() < 0.3;
    for (let i = Math.floor(cx - hw * 2.2); i < cx + hw * 2.2; i++) { const xi = ((i % w) + w) % w, d = Math.abs(i - cx); const v = flat ? (d < hw ? hh : hh - (d - hw) * 6) : hh - Math.pow(d / hw, 1.6) * hh * 0.45; top[xi] = Math.max(top[xi], v); }
  }
  return rgbCanvas(w, h, (x, y) => (h - y <= top[x] ? [255, 255, 255] : null));
}
