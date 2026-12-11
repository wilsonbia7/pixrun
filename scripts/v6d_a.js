/* ===== v6-D · worlds: 1 = Zehirli Bataklık (toxic swamp), 2 = Saat Kulesi Harabeleri (clock-tower ruins), 3 = Kristal Çekirdek ===== */
// world 1 replaces the crystal canyon, world 2 the moon colony (a sci-fi world did not belong to this myth-and-steppe game);
// the nebula relic world becomes the crystal core and takes over the canyon's crystals
const SW = {
  water: 0x1c3530, water2: 0x24443a, mud: 0x4a3a2a, mud2: 0x352a20, plank: 0x7a6046, plank2: 0x5c4834, plankD: 0x3a2c20, rope: 0xa68e66,
  moss: 0x5a7a3a, moss2: 0x3e5a2e, slime: 0x7ab83a, toxic: 0xb8ff4a, bone: 0xd8d0b4, bone2: 0xa89e80, dead: 0x6e665a, dead2: 0x4e4840,
  reed: 0x8a8a4a, reed2: 0x6a7038, cattail: 0x5a3a22, violet: 0x8a4ab0, violet2: 0x5e3080, lily: 0x4a7a3a, lily2: 0x3a6630, iron: 0x3a3a40,
  thatch: 0x7e6e48, thatch2: 0x5e5234, cloth: 0x6a5a48, red: 0xa83a2a
};
const CK = {
  st: 0x8e8898, st2: 0x726c7c, st3: 0x5a5466, sand: 0xc4ac86, sand2: 0xa48c6c, brass: 0xd0a650, brass2: 0x9e7834, bronze: 0x8a5a2e,
  verd: 0x5a9a88, verd2: 0x3e7a6c, red: 0x8a2a2e, iron: 0x3a3844, iron2: 0x56525e, face: 0xe8e0c8, face2: 0xc8bea4, amber: 0xffc060,
  ivy: 0x4a6a3a, ivy2: 0x3a5430, wood: 0x6a4a34, wood2: 0x4e3626, glass: 0x7ab0c8
};

/* ---------- world tables (the arrays are shared consts: change them in place) ---------- */
THEME_NAME[1] = 'ZEHİRLİ BATAKLIK'; THEME_NAME[2] = 'SAAT KULESİ HARABELERİ'; THEME_NAME[3] = 'KRİSTAL ÇEKİRDEK';
THEMES[1] = { sky: [[0x5a7a78, 0xa4b8a8], [0x3a3060, 0xd0806a], [0x0a1416, 0x1a3a30]], glow: 0xd8805a, hemi: [[0xb8c8a0, 0x3a3a24], [0x5a7e7a, 0x1c261e]], sun: [0xf0f0c0, 0xffa070, 0x9ac8b0],
  far: [[0x34483e, 0x5a6a5a], [0x0c1a16, 0x182a26]], neb: [0, 0.15], clouds: [0xa8b4a8, 0x2a3a34] };
THEMES[2] = { sky: [[0x6a74b0, 0xe2bea2], [0x40306a, 0xff8a5a], [0x0a0a20, 0x2a2450]], glow: 0xff7a4a, hemi: [[0xd0c8e0, 0x4a3a3a], [0x5a5a98, 0x1a1626]], sun: [0xfff0d8, 0xff9a5a, 0xb0b8ff],
  far: [[0x5a5470, 0x8a809a], [0x16142c, 0x24203e]], neb: [0.05, 0.45], clouds: [0xf0d8d0, 0x3a3060] };
GRADE[1] = [0.86, 0.96, 0.94, 1.04, 1.06, 0.9]; GRADE[2] = [0.9, 0.84, 1.12, 1.1, 1.0, 0.9];
TUN_STYLE[1] = [0x6a6a52, 0x524e3e, 0xb8ff4a, 0x3e5a2e]; TUN_STYLE[2] = [0x8e8898, 0x6a6476, 0xffc060, 0x4a6a3a];
PLAQUE_RUNE[1] = '#b8ff4a'; PLAQUE_RUNE[2] = '#ffc060'; PLAQUE_RUNE[3] = '#6ff2ff';
WCARD_COL[1] = ['#f4ffe0', '#c8e890', '#7aa040']; WCARD_COL[2] = ['#fff4e0', '#f0d098', '#c08a40'];
SIGN_TXT[1] = ['SİS ÇÖKÜNCE YÜRÜ', 'ALBASTI GECEYİ BEKLER', 'SUYU İÇME', 'IŞIĞI TAKİP ETME', 'KÖKLER KONUŞUR', 'EVREN UYUMAZ'];
SIGN_TXT[2] = ['ZAMAN BURADA DURDU', 'ÇANLAR SUSMADI', 'KARAKUŞ KULEDE', 'SAAT GERİ İŞLER', 'SON ÇAN GECE YARISI', 'DİŞLİLER DÖNER'];
AMB[1] = [0xb8ff4a, 0xe8ff9a, 0xc08aff, 0x8affd0]; AMB[2] = [0xffc060, 0xfff0c0, 0xc8d0ff, 0xffa060];
NOSE_B[1] = 0.32; NOSE_M[1] = 0.6; NOSE_B[2] = 0.2; NOSE_M[2] = 0.62;

/* ---------- road, ground and far textures ---------- */
const PZ = RH / 12.5;   // road canvas pixels per metre along the run (the canvas repeats every 12.5 m); PXM across
function crispAlpha(c) { const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), a = im.data; for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 110 ? 255 : 0; g.putImageData(im, 0, 0); return c; }
// swamp: three boardwalks (planks across, stringers along the edges, nail heads, moss and slime) over black water with duckweed, mud banks outside
function swampRoadCanvas() {
  const [c, g] = makeCanvas(RW, RH), r = mulberry32(1201), spans = laneSpans();
  g.fillStyle = '#16282a'; g.fillRect(0, 0, RW, RH);
  blotches(g, RW, RH, r, 70, [[30, 54, 46], [20, 38, 36], [40, 64, 44]], 20, 70, 0.55);
  for (let i = 0; i < 2600; i++) { const x = r() * RW, y = r() * RH, k = r(); g.fillStyle = k < 0.6 ? 'rgba(96,140,58,0.7)' : k < 0.85 ? 'rgba(130,168,70,0.7)' : 'rgba(60,96,50,0.8)'; g.fillRect(x, y, 2 + r() * 2, 2 + r() * 2); }
  for (const [a, b] of [[0, spans[0][0] - 6], [spans[2][1] + 6, RW]]) {   // mud banks
    g.fillStyle = '#3a3024'; g.fillRect(a, 0, b - a, RH);
    blotches(g, b - a, RH, r, 30, [[74, 60, 42], [52, 42, 30], [66, 84, 46]], 8, 30, 0.6);
    for (let y = 0; y < RH; y += 4) { g.fillStyle = 'rgba(30,24,18,0.5)'; g.fillRect(a < 1 ? b - 3 - r() * 4 : a, y, 3 + r() * 4, 4); }
  }
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) for (let i = 0; i < 12; i++) {   // lily pads in the gaps
    const x = a + 4 + r() * (b - a - 8), y = r() * RH, rr = 4 + r() * 5;
    g.fillStyle = '#3c6a30'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, rr, 0.4, PI * 2 - 0.1); g.closePath(); g.fill();
    g.fillStyle = '#5a8a3a'; g.beginPath(); g.arc(x - 1, y - 1, rr * 0.55, 0.6, PI * 2 - 0.3); g.fill();
    if (r() < 0.25) { g.fillStyle = r() < 0.5 ? '#f0d0e0' : '#fff0c0'; g.fillRect(x - 1, y - 1, 3, 3); }
  }
  const cols = [[128, 98, 66], [116, 88, 58], [138, 108, 72], [104, 80, 54], [122, 96, 60]];
  for (const [a, b] of spans) {
    const st = Math.round(0.13 * PXM);
    for (const sx of [a, b - st]) { g.fillStyle = '#2e2218'; g.fillRect(sx, 0, st, RH); g.fillStyle = '#4a3828'; g.fillRect(sx + 1, 0, st - 2, RH); for (let y = 0; y < RH; y += 9) { g.fillStyle = 'rgba(30,22,16,0.55)'; g.fillRect(sx + 2 + r() * (st - 4), y, 1, 5); } }
    let y = 0;
    while (y < RH) {
      const ph = Math.round((0.24 + r() * 0.06) * PZ), gap = 3, cc = jit(cols[Math.floor(r() * cols.length)], r, 14);
      const x0 = a + 2 + Math.round((r() - 0.5) * 6), x1 = b - 2 + Math.round((r() - 0.5) * 6);
      if (r() < 0.035) { y += ph + gap; continue; }   // a missing plank: water shows through
      g.fillStyle = rgbS(shadeC(cc, 0.62)); g.fillRect(x0, y + ph - 3, x1 - x0, 3);
      g.fillStyle = rgbS(cc); g.fillRect(x0, y, x1 - x0, ph - 3);
      g.fillStyle = rgbS(shadeC(cc, 1.18)); g.fillRect(x0, y, x1 - x0, 2);
      g.strokeStyle = rgbS(shadeC(cc, 0.72), 0.6); g.lineWidth = 1;
      for (let s = 0; s < 3; s++) { const yy = y + 4 + r() * (ph - 9); g.beginPath(); g.moveTo(x0 + 2, yy); for (let xx = x0 + 2; xx < x1 - 2; xx += 10) g.lineTo(xx, yy + (r() - 0.5) * 2.2); g.stroke(); }
      if (r() < 0.3) { g.fillStyle = rgbS(shadeC(cc, 0.55)); g.beginPath(); g.ellipse(x0 + 12 + r() * (x1 - x0 - 24), y + ph / 2, 4, 2.6, 0, 0, PI * 2); g.fill(); }
      for (const nx of [a + st / 2, b - st / 2]) { g.fillStyle = '#1e1a18'; g.fillRect(nx - 2, y + ph / 2 - 3, 4, 4); g.fillStyle = '#8a8478'; g.fillRect(nx - 1, y + ph / 2 - 2, 2, 2); }
      if (r() < 0.22) { g.fillStyle = r() < 0.6 ? 'rgba(90,128,58,0.75)' : 'rgba(150,200,70,0.6)'; const sx = r() < 0.5 ? x0 : x1 - 14 - r() * 20; g.beginPath(); g.ellipse(sx + 10, y + ph / 2, 10 + r() * 14, ph / 2, 0, 0, PI * 2); g.fill(); }
      if (r() < 0.12) crack(g, r, x0 + (x1 - x0) * (0.2 + r() * 0.6), y + ph / 2, 26, 'rgba(26,18,12,0.7)');
      y += ph + gap;
    }
  }
  grain(g, RW, RH, 1203, 0.22);
  return c;
}
function swampGroundCanvas() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(1204);
  g.fillStyle = '#2c3424'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 46, [[58, 74, 40], [40, 50, 30], [70, 60, 40], [48, 66, 44]], 30, 110, 0.55);
  for (let i = 0; i < 26; i++) { const x = r() * GS, y = r() * GS, rx = 10 + r() * 34, ry = rx * (0.4 + r() * 0.3); wrapDraw(GS, GS, x, y, rx + 4, (X, Y) => {
    g.fillStyle = 'rgba(70,90,50,0.8)'; g.beginPath(); g.ellipse(X, Y + 2, rx + 3, ry + 3, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#16282a'; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(150,190,170,0.35)'; g.beginPath(); g.ellipse(X - rx * 0.3, Y - ry * 0.35, rx * 0.4, ry * 0.18, 0, 0, PI * 2); g.fill();
    for (let k = 0; k < rx / 3; k++) { g.fillStyle = 'rgba(110,160,60,0.8)'; g.fillRect(X + (r() - 0.5) * rx * 1.6, Y + (r() - 0.5) * ry * 1.4, 2, 2); } }); }
  blades(g, GS, GS, r, 5200, [[52, 70, 38], [70, 86, 44], [90, 98, 50], [40, 56, 34], [110, 110, 60]], 9, true);
  pebbles(g, GS, GS, r, 260, [[96, 88, 70], [74, 68, 56], [120, 110, 90]], 1.5, 4, true);
  for (let i = 0; i < 40; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 4, (X, Y) => { g.fillStyle = i & 1 ? '#c8ff6a' : '#d0a0ff'; g.fillRect(X, Y, 2, 2); g.fillStyle = 'rgba(200,255,120,0.25)'; g.fillRect(X - 2, Y - 2, 6, 6); }); }
  grain(g, GS, GS, 1205, 0.2);
  return c;
}
// clock ruins: each lane a path of big worn flagstones in running bond, brass strips along its edges; dark gutters between the lanes with
// a brass cog set in every 3.125 m (its hub glows amber at night); cobbles outside the road
function clockRoadCanvas(emissive) {
  const [c, g] = makeCanvas(RW, RH), r = mulberry32(1301), spans = laneSpans(), step = Math.round(3.125 * PZ / 2);
  g.fillStyle = emissive ? '#000' : '#26222c'; g.fillRect(0, 0, RW, RH);
  const cog = (cx, cy, R, fill, hub) => { g.fillStyle = fill; g.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2, rr = k & 1 ? R : R * 0.8; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.5); } g.closePath(); g.fill(); if (hub) { g.fillStyle = hub; g.beginPath(); g.ellipse(cx, cy, R * 0.38, R * 0.19, 0, 0, PI * 2); g.fill(); } };
  if (!emissive) {
    for (const [a, b] of [[0, spans[0][0]], [spans[2][1], RW]]) for (let y = 0; y < RH; y += 14) for (let x = a; x < b; x += 14) { const o = (y / 14) & 1 ? 7 : 0; bevelRect(g, x + o + 1, y + 1, 12, 12, 3, [[92, 86, 98], [104, 96, 106], [82, 78, 90], [112, 104, 96]][Math.floor(r() * 4)], r, 14); }
    for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
      g.fillStyle = '#1a1820'; g.fillRect(a, 0, b - a, RH);
      for (let y = 0; y < RH; y += 7) { g.fillStyle = 'rgba(60,56,70,0.6)'; g.fillRect(a + 2, y, b - a - 4, 1); }
      for (let y = step / 2; y < RH; y += step) { cog((a + b) / 2, y, (b - a) * 0.44, '#7a5a2a', '#c8a050'); cog((a + b) / 2, y - 1, (b - a) * 0.36, '#b08840', '#3a2a18'); }
    }
    for (const [a, b] of spans) {
      const half = (a + b) / 2;
      let y = 0, row = 0;
      while (y < RH - 8) {
        let rh = Math.round((0.7 + r() * 0.35) * PZ / 2); if (RH - y - rh < 24) rh = RH - y;
        const xs = row & 1 ? [a, a + (b - a) * 0.36, b] : [a, a + (b - a) * 0.64, b];
        for (let k = 0; k < 2; k++) {
          const x = xs[k], w = xs[k + 1] - x, base = [[150, 138, 128], [138, 128, 132], [158, 146, 124], [128, 120, 128], [146, 132, 118]][Math.floor(r() * 5)];
          const sc = bevelRect(g, x + 3, y + 3, w - 6, rh - 6, 6, base, r, 12);
          const wear = g.createRadialGradient(half, y + rh / 2, 2, half, y + rh / 2, (b - a) * 0.6); wear.addColorStop(0, 'rgba(255,240,220,0.14)'); wear.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = wear; g.fillRect(x + 3, y + 3, w - 6, rh - 6);
          for (let s = 0; s < 10; s++) { g.fillStyle = rgbS(shadeC(sc, r() < 0.5 ? 0.82 : 1.12), 0.5); g.fillRect(x + 6 + r() * (w - 12), y + 6 + r() * (rh - 12), 1.5 + r() * 2, 1.5 + r() * 2); }
          if (r() < 0.3) crack(g, r, x + w * (0.2 + r() * 0.6), y + rh * (0.3 + r() * 0.4), 20 + r() * 24, 'rgba(30,26,34,0.65)');
          if (r() < 0.16) { g.fillStyle = 'rgba(70,100,56,0.7)'; for (let s = 0; s < 5; s++) g.fillRect(x + 4 + r() * (w - 8), y + (r() < 0.5 ? 3 : rh - 5), 3 + r() * 5, 2); }
        }
        y += rh; row++;
      }
      for (const sx of [a, b - 6]) { g.fillStyle = '#5a4020'; g.fillRect(sx, 0, 6, RH); g.fillStyle = '#c8a050'; g.fillRect(sx + 1, 0, 4, RH); g.fillStyle = '#f0d080'; g.fillRect(sx + 2, 0, 1, RH); for (let y = 10; y < RH; y += 46) { g.fillStyle = '#3a2a14'; g.fillRect(sx + 1, y, 4, 4); g.fillStyle = '#e8c070'; g.fillRect(sx + 2, y + 1, 2, 2); } }
    }
    grain(g, RW, RH, 1302, 0.2);
  } else {
    for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) for (let y = step / 2; y < RH; y += step) { g.fillStyle = 'rgba(255,170,70,0.35)'; g.beginPath(); g.ellipse((a + b) / 2, y, (b - a) * 0.3, (b - a) * 0.15, 0, 0, PI * 2); g.fill(); g.fillStyle = '#ffc060'; g.beginPath(); g.ellipse((a + b) / 2, y - 1, (b - a) * 0.13, (b - a) * 0.065, 0, 0, PI * 2); g.fill(); }
    for (const [a, b] of spans) for (const sx of [a + 2, b - 4]) for (let y = 10; y < RH; y += 46) { g.fillStyle = '#ffb050'; g.fillRect(sx, y + 1, 2, 2); }
  }
  return c;
}
function clockGroundCanvas() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(1304);
  g.fillStyle = '#4a4652'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 40, [[96, 90, 100], [70, 66, 78], [84, 92, 70], [104, 94, 86]], 30, 100, 0.5);
  for (let i = 0; i < 36; i++) { const x = r() * GS, y = r() * GS, n = 2 + Math.floor(r() * 4); wrapDraw(GS, GS, x, y, 40, (X, Y) => { for (let k = 0; k < n; k++) bevelRect(g, X + k * 17 - 20, Y + (k & 1) * 8, 15, 12, 3, [[128, 120, 128], [116, 108, 118], [140, 128, 118]][(i + k) % 3], r, 16); }); }
  blades(g, GS, GS, r, 2600, [[70, 90, 56], [86, 104, 62], [58, 74, 50], [100, 112, 70]], 7, true);
  pebbles(g, GS, GS, r, 900, [[120, 114, 124], [96, 90, 102], [146, 138, 140], [80, 74, 86]], 1.4, 4.5, true);
  grain(g, GS, GS, 1305, 0.22);
  return c;
}
// far silhouettes (white on transparent; the band material tints them): drowned cypress forest / a skyline of ruined clock towers
function swampRidge(seed, w, h, back) {
  const [c, g] = makeCanvas(w, h), r = mulberry32(seed), n = vnoise(seed);
  g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 4) g.lineTo(x, h - h * (back ? 0.3 : 0.14) - n(x / 50, 2) * h * 0.1); g.lineTo(w, h); g.fill();
  const N = back ? 46 : 34;
  for (let k = 0; k < N; k++) {
    const x = r() * w, H = h * (back ? 0.45 + r() * 0.5 : 0.35 + r() * 0.45), base = h - h * 0.12, cw = 4 + r() * 6;
    if (r() < 0.62) {   // a bald cypress: buttressed foot, tall trunk, a flat ragged crown with hanging moss
      g.beginPath(); g.moveTo(x - cw * 1.6, base); g.quadraticCurveTo(x - cw * 0.4, base - H * 0.25, x - cw * 0.3, base - H * 0.8); g.lineTo(x + cw * 0.3, base - H * 0.8); g.quadraticCurveTo(x + cw * 0.4, base - H * 0.25, x + cw * 1.6, base); g.fill();
      for (let j = 0; j < 5; j++) { const cx = x + (r() - 0.5) * cw * 6, cy = base - H * (0.72 + r() * 0.26), rr = cw * (1.2 + r() * 1.4); g.beginPath(); g.ellipse(cx, cy, rr * 1.6, rr * 0.7, 0, 0, PI * 2); g.fill(); for (let s = 0; s < 4; s++) g.fillRect(cx + (r() - 0.5) * rr * 2.6, cy, 1 + r() * 1.5, rr * (1 + r() * 2.2)); }
    } else {   // a dead tree: bare forked limbs
      g.fillRect(x - 1.5, base - H, 3, H);
      const limb = (x0, y0, a, l, d) => { if (d > 3 || l < 3) return; const x1 = x0 + Math.cos(a) * l, y1 = y0 - Math.sin(a) * l; g.lineWidth = Math.max(1, 3 - d); g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); limb(x1, y1, a + 0.3 + r() * 0.4, l * 0.65, d + 1); limb(x1, y1, a - 0.3 - r() * 0.4, l * 0.6, d + 1); };
      for (let j = 0; j < 3; j++) limb(x, base - H * (0.55 + j * 0.15), PI / 2 + (r() - 0.5) * 1.6, H * 0.3, 0);
    }
  }
  return crispAlpha(c);
}
function clockSkyline(seed, w, h, back) {
  const [c, g] = makeCanvas(w, h), r = mulberry32(seed);
  g.fillStyle = '#fff'; g.fillRect(0, h - h * 0.12, w, h * 0.12);
  let x = 0;
  while (x < w) {
    const kind = r(), bw = 18 + r() * 40, base = h - h * 0.1;
    if (kind < 0.24) {   // a clock tower: shaft, a wider clock stage with a round face cut through, a spire
      const tw = 14 + r() * 10, H = h * (back ? 0.62 + r() * 0.3 : 0.5 + r() * 0.3), cx = x + tw / 2 + 4;
      g.fillRect(cx - tw / 2, base - H, tw, H); g.fillRect(cx - tw / 2 - 2, base - H - tw * 1.1, tw + 4, tw * 1.15);
      g.beginPath(); g.moveTo(cx - tw / 2 - 3, base - H - tw * 1.1); g.lineTo(cx, base - H - tw * 1.1 - tw * (1.2 + r())); g.lineTo(cx + tw / 2 + 3, base - H - tw * 1.1); g.fill();
      g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, base - H - tw * 0.52, tw * 0.33, 0, PI * 2); g.fill(); g.restore();
      g.fillRect(cx - 0.5, base - H - tw * 0.8, 1, tw * 0.3);
      if (r() < 0.4) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(cx + tw / 2 + 4, base - H - tw * 2.4); g.lineTo(cx - tw * 0.1, base - H - tw * 0.9); g.lineTo(cx + tw / 2 + 4, base - H - tw * 0.6); g.fill(); g.restore(); }
      x += tw + 8 + r() * 10;
    } else if (kind < 0.5) {   // a domed hall
      const H = h * (0.25 + r() * 0.2); g.fillRect(x, base - H, bw, H); g.beginPath(); g.ellipse(x + bw / 2, base - H, bw * 0.38, bw * 0.34, 0, PI, 0); g.fill(); g.fillRect(x + bw / 2 - 1, base - H - bw * 0.5, 2, bw * 0.2);
      x += bw + r() * 6;
    } else if (kind < 0.78) {   // gabled houses, some roofs broken
      const H = h * (0.18 + r() * 0.18); g.fillRect(x, base - H, bw, H); g.beginPath(); g.moveTo(x - 2, base - H); g.lineTo(x + bw / 2, base - H - bw * 0.45); g.lineTo(x + bw + 2, base - H); g.fill();
      if (r() < 0.45) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x + bw * 0.5, base - H - bw * 0.5); g.lineTo(x + bw * 0.75, base - H + 2); g.lineTo(x + bw, base - H - bw * 0.2); g.fill(); g.restore(); }
      x += bw + r() * 4;
    } else {   // a broken wall with arched windows
      const H = h * (0.14 + r() * 0.14); g.fillRect(x, base - H, bw * 1.4, H);
      g.save(); g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 3; k++) { const wx = x + 5 + k * bw * 0.45; g.fillRect(wx, base - H * 0.75, 4, H * 0.45); g.beginPath(); g.arc(wx + 2, base - H * 0.75, 2, PI, 0); g.fill(); } g.restore();
      x += bw * 1.4 + r() * 8;
    }
  }
  return crispAlpha(c);
}
// (buildSprites builds these directly: mk_p23 points its canyon / colony lines at the canvases above)
