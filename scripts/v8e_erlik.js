/* ===== V8-E · Erlik'in Yeraltı. Under the continent lies Erlik Han's country: no sun, moon or sky, a roof of rock hung with stalactites,
   a road of dark slate slabs carved with runes that glow like embers, bones and rune stelae beside it, pale cave fungi, iron chains and
   cages, braziers that are the only warm light, and sulfur-yellow acid dripping from the roof into foaming pools. Floor rule: yellow is
   acid (a dripping roof, a foaming pool, a flood); bone and stone are safe. Boss: Erlik'in Elçisi, a towering masked shade with an iron
   mask and a skull-lantern staff, gliding beside the road: it hurls acid into a red-marked lane (change lanes), raises a row of grasping
   spirit hands across the road (jump) and sweeps its chain at head height (slide). Big event: the cave roof gives way (MAĞARA ÇÖKÜYOR!):
   stalactites fall into marked lanes and acid floods the road, each flood leaving one lane of bone stepping stones. Small enemy: a Kormos
   spirit rises out of the floor in a lane (E, change lanes). Turkic mythology only: Erlik is the lord of the underworld in the old Altai
   and Siberian Turkic tales; the Kormos are his spirits.
   ASSET SLOT (Erlik'in Yeraltı): ERK colours, erkRoadPair / erkGround / erkFar canvases, erkTile, K8_PROP k8_e*, NEW_OB er_*, erkBlock, CRS.elci ===== */
const ERK = { st: 0x1e1a26, st2: 0x2a2434, st3: 0x3a3248, st4: 0x4c4258, bone: 0xd8d0b8, bone2: 0xb0a890, bone3: 0x8a8270, acid: 0xe8d030, acid2: 0xfff070,
  acidD: 0x8a7a10, ember: 0xd03a20, ember2: 0xff6a30, iron: 0x3a3640, iron2: 0x24222a, ghost: 0xb8c4d0, ghost2: 0x8a98a8, rust: 0x6a4a3a, root: 0x2a1e1a, robe: 0x241c30 };
Object.assign(SFX, {
  drip() { tone(1400, 0.06, { type: 'sine', vol: 0.08, slide: 700 }); tone(900, 0.08, { type: 'sine', vol: 0.06, slide: 500, when: AU.ac.currentTime + 0.05 }); noise(0.25, { type: 'bandpass', freq: 1800, q: 4, vol: 0.06 }); },
  wail() { tone(330, 1.1, { type: 'sine', vol: 0.12, slide: 220 }); tone(494, 1.0, { type: 'triangle', vol: 0.05, slide: 330 }); noise(0.9, { type: 'bandpass', freq: 700, freq2: 400, q: 3, vol: 0.1 }); }
});

// ---- textures: slate slabs with ember runes (colour and glow in one pass), bone kerbs between the lanes, dark rock with sulfur crusts
let ERK_RD = null;
function erkRoadPair() {
  if (ERK_RD) return ERK_RD;
  const [c, g] = makeCanvas(RW, RH), [ce, e] = makeCanvas(RW, RH), r = mulberry32(3501), spans = laneSpans();
  g.fillStyle = '#1a1620'; g.fillRect(0, 0, RW, RH); e.fillStyle = '#000'; e.fillRect(0, 0, RW, RH);
  blotches(g, RW, RH, r, 40, [[34, 30, 42], [24, 20, 30], [44, 38, 54]], 20, 70, 0.5);
  // the shoulders: rubble, bone chips, sulfur crust that glows faintly
  for (const [a, b] of [[0, spans[0][0] - 4], [spans[2][1] + 4, RW]]) {
    g.fillStyle = '#221c2a'; g.fillRect(a, 0, b - a, RH);
    g.save(); g.translate(a, 0); blotches(g, b - a, RH, r, 16, [[40, 34, 48], [30, 26, 36], [52, 46, 60]], 8, 26, 0.6); g.restore();
    for (let i = 0; i < 40; i++) { const x = a + r() * (b - a), y = r() * RH; g.fillStyle = i % 3 ? '#9a927e' : '#c8c0a8'; g.fillRect(x, y, 2 + r() * 3, 1 + r() * 2); }
    for (let i = 0; i < 6; i++) { const x = a + r() * (b - a), y = r() * RH, rr = 3 + r() * 5; g.fillStyle = '#7a6a1a'; g.beginPath(); g.ellipse(x, y, rr, rr * 1.6, 0, 0, PI * 2); g.fill(); e.fillStyle = 'rgba(230,200,40,0.55)'; e.beginPath(); e.ellipse(x, y, rr * 0.7, rr * 1.1, 0, 0, PI * 2); e.fill(); }
  }
  // between the lanes: a kerb of bone-white cobbles set in black mortar
  for (const [a, b] of [[spans[0][1], spans[1][0]], [spans[1][1], spans[2][0]]]) {
    g.fillStyle = '#0e0c12'; g.fillRect(a - 2, 0, b - a + 4, RH);
    for (let y = 0; y < RH; y += 7 + r() * 4) { const w = b - a - 2, h = 5 + r() * 3; g.fillStyle = r() < 0.5 ? '#6e675a' : '#7e7766'; g.fillRect(a + 1 + r() * 1.5, y, w - r() * 2, h); g.fillStyle = 'rgba(30,26,24,0.4)'; g.fillRect(a + 1, y + h - 1.5, w, 1.5); }
  }
  // each lane: irregular slate slabs (a jittered grid), dark seams, some carved with a rune that glows like an ember
  spans.forEach(([a, b], li) => {
    g.save(); g.beginPath(); g.rect(a, 0, b - a, RH); g.clip(); e.save(); e.beginPath(); e.rect(a, 0, b - a, RH); e.clip();
    const cols = 2, rows = 14, cw = (b - a) / cols, rh = RH / rows, J = (i, j) => [a + i * cw + (i > 0 && i < cols ? (hash(i * 31 + j * 7 + li * 97 + 3500) - 0.5) * cw * 0.35 : 0), j * rh + (hash(i * 13 + j * 29 + li * 53 + 3510) - 0.5) * rh * 0.3 * (j % rows ? 1 : 0)];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const P = [J(i, j), J(i + 1, j), J(i + 1, j + 1), J(i, j + 1)], h = hash(i * 7 + j * 11 + li * 41 + 3520), base = [46 + h * 18, 40 + h * 14, 56 + h * 18];
      g.beginPath(); P.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = rgbS(base); g.fill();
      g.strokeStyle = '#0a080e'; g.lineWidth = 3; g.stroke();
      const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2;
      g.fillStyle = rgbS(shadeC(base, 1.12)); g.fillRect(cx - cw * 0.3, cy - rh * 0.3, cw * 0.5, rh * 0.2);
      if (h > 0.8) crack(g, r, cx, cy, 16, 'rgba(10,8,14,0.85)');
      if (h < 0.15) {   // a rune: a tall stave and one or two branches, cut into the slab and glowing faintly amber (the road holds twice the
        // texels per metre along its length, so the rune is drawn twice as tall to stand upright on the road; dim and thin, so it never reads as a red danger cross)
        const k = hash(j * 5 + i + li * 3 + 3530), s = Math.min(cw, rh) * 0.2, V = 2, line = (G2, w, col) => { G2.strokeStyle = col; G2.lineWidth = w; G2.beginPath(); G2.moveTo(cx, cy - s * V); G2.lineTo(cx, cy + s * V);
          G2.moveTo(cx, cy - s * V * (k > 0.5 ? 0.2 : 0.6)); G2.lineTo(cx + s * 0.6, cy - s * V * (k > 0.5 ? 0.8 : 0.1)); if (k > 0.45) { G2.moveTo(cx, cy + s * V * 0.2); G2.lineTo(cx + s * 0.6, cy + s * V * (k > 0.7 ? 0.7 : 0.5)); } G2.stroke(); };
        line(g, 4, '#120e0a'); line(g, 2, '#5a2e18'); line(e, 2, 'rgba(220,130,50,0.5)');
      }
    }
    g.restore(); e.restore();
  });
  grain(g, RW, RH, 3503, 0.2);
  return (ERK_RD = [c, ce]);
}
function erkGround() {
  const [c, g] = makeCanvas(GS, GS), r = mulberry32(3504);
  g.fillStyle = '#1e1a26'; g.fillRect(0, 0, GS, GS);
  blotches(g, GS, GS, r, 44, [[40, 34, 50], [26, 22, 32], [52, 46, 62], [30, 24, 30]], 30, 110, 0.55);
  pebbles(g, GS, GS, r, 260, [[16, 14, 20], [60, 54, 66], [150, 142, 124]], 1.5, 5, true);
  for (let i = 0; i < 22; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 10, (X, Y) => { g.strokeStyle = 'rgba(200,192,168,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 6, Y - 2); g.lineTo(X + 6, Y + 2); g.stroke(); g.fillStyle = 'rgba(200,192,168,0.7)'; g.fillRect(X - 8, Y - 4, 3, 3); g.fillRect(X + 5, Y + 1, 3, 3); }); }
  for (let i = 0; i < 14; i++) { const x = r() * GS, y = r() * GS, rr = 6 + r() * 12; wrapDraw(GS, GS, x, y, rr + 2, (X, Y) => { g.fillStyle = 'rgba(150,130,30,0.55)'; g.beginPath(); g.ellipse(X, Y, rr, rr * 0.7, r() * 3, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(230,210,70,0.45)'; g.beginPath(); g.ellipse(X, Y, rr * 0.5, rr * 0.35, 0, 0, PI * 2); g.fill(); }); }
  for (let i = 0; i < 30; i++) { const x = r() * GS, y = r() * GS; wrapDraw(GS, GS, x, y, 4, (X, Y) => { g.fillStyle = '#9aa4b0'; g.fillRect(X, Y, 2, 2); }); }
  grain(g, GS, GS, 3505, 0.22);
  return c;
}
function erkFar() {
  // a ridge of stalagmites low on the horizon, and the cave roof: rock that hangs down in stalactites, joined to the floor by great columns
  const ridge = (() => {
    const w = 1024, h = 100, n = vnoise(3506), r = mulberry32(3506), top = new Float32Array(w);
    for (let i = 0; i < w; i++) top[i] = h * (0.14 + 0.18 * n(i / 50, 2) + 0.06 * n(i / 9, 5));
    for (let k = 0; k < 70; k++) { const cx = r() * w, H0 = h * (0.3 + r() * 0.6), wd = 3 + r() * 9; for (let i = -wd; i <= wd; i++) { const xi = ((Math.round(cx + i)) % w + w) % w; top[xi] = Math.max(top[xi], H0 * (1 - Math.abs(i) / wd)); } }
    return rgbCanvas(w, h, (x, y) => (h - y <= top[Math.floor(x)] ? [255, 255, 255] : null));
  })();
  const roof = (() => {
    const w = 1024, h = 260, n = vnoise(3507), r = mulberry32(3507), hang = new Float32Array(w), col = new Uint8Array(w);
    for (let i = 0; i < w; i++) hang[i] = h * (0.3 + 0.1 * n(i / 40, 1) + 0.05 * n(i / 7, 3));
    for (let k = 0; k < 120; k++) { const cx = r() * w, L = h * (0.06 + r() * 0.3), wd = 2 + r() * 7; for (let i = -wd; i <= wd; i++) { const xi = ((Math.round(cx + i)) % w + w) % w; hang[xi] = Math.max(hang[xi], h * 0.3 + L * (1 - Math.abs(i) / wd)); } }
    for (let k = 0; k < 9; k++) { const cx = Math.floor(r() * w), wd = 5 + Math.floor(r() * 12); for (let i = -wd; i <= wd; i++) col[((cx + i) % w + w) % w] = 1; }
    return rgbCanvas(w, h, (x, y) => { const xi = Math.floor(x); return y <= hang[xi] || col[xi] ? [255, 255, 255] : null; });
  })();
  return [ridge, roof];
}

// ---- the 25 m tile: bone kerbs, stalagmites, rubble, rune stones, cave fungi, bones, acid pools, roots hanging from the dark
function erkTile(v) {
  const r = mulberry32(3600 + v * 17), m = new MB(), mf = new MB(), B = dualMB(m, mf), out = {};
  mf.lo = true;
  out.road = planeXZ(8.8, TILE, 1, 10, 0, [8.8, 12.5], null, null, 0.5);
  out.ground = planeXZ(170, TILE, 34, 10, 0, [8.33, 8.33], v6hill(v, 2.2, 9, 0.05), (x) => (Math.abs(x) < 6 ? 0.8 : 1));
  for (const s of [-1, 1]) {
    for (let z = -0.4; z > -TILE; z -= 0.75) { const h = 0.12 + r() * 0.12; B.box(r() < 0.5 ? ERK.bone2 : ERK.bone3, s * (4.62 + r() * 0.05), h / 2 - 0.02, z, 0.36, h, 0.6, 0, (r() - 0.5) * 0.3, 0, 0.06); }
    for (let i = 0; i < 6; i++) { const x = s * (5.6 + r() * 10), z = -r() * TILE, h = 0.8 + r() * 2.8; B.cone(6, i & 1 ? ERK.st3 : ERK.st2, x, h / 2, z, 0.28 + h * 0.12, h); m.cone(5, ERK.bone3, x, h + 0.06, z, 0.06, 0.18); }
    for (let i = 0; i < 9; i++) m.rock(3650 + v * 40 + i + (s > 0 ? 20 : 0), i & 1 ? ERK.st2 : ERK.st3, s * (5.2 + r() * 11), -0.02, -r() * TILE, 0.2 + r() * 0.4, 0.15 + r() * 0.3, 0.2 + r() * 0.4, false, 0.45);
    for (let i = 0; i < 4; i++) { const x = s * (5.4 + r() * 6), z = -r() * TILE; for (let k = 0; k < 3; k++) { const px = x + (r() - 0.5) * 0.5, pz = z + (r() - 0.5) * 0.5, h = 0.12 + r() * 0.25; m.cyl(5, ERK.bone2, px, h / 2, pz, 0.025, h); m.sph(ERK.bone, px, h, pz, 0.09, 0.04, 0.09); m.gsph(ERK.ghost, px, h + 0.03, pz, 0.025); } }
    for (let i = 0; i < 5; i++) { const x = s * (5.4 + r() * 9), z = -r() * TILE, a = r() * 3; m.box(ERK.bone, x, 0.04, z, 0.5, 0.05, 0.06, 0, a, 0).box(ERK.bone, x + 0.1, 0.04, z + 0.12, 0.35, 0.05, 0.05, 0, a + 1, 0).sph(ERK.bone2, x - 0.2, 0.08, z - 0.1, 0.1, 0.08, 0.1); }
    if (r() < 0.6) { const x = s * (6.5 + r() * 8), z = -r() * TILE, rr = 0.7 + r() * 0.8; m.cyl(16, ERK.acidD, x, 0.0, z, rr + 0.25, 0.05).glow(G.cyl16, ERK.acid, x, 0.03, z, rr, 0.02, rr * 0.75); for (let k = 0; k < 4; k++) m.gsph(ERK.acid2, x + (r() - 0.5) * rr, 0.06, z + (r() - 0.5) * rr * 0.6, 0.05 + r() * 0.05); }
    if (r() < 0.5) { const x = s * (7 + r() * 6), z = -r() * TILE; m.box(ERK.st3, x, 0.9, z, 0.5, 1.8, 0.22, 0, r() * 0.6 - 0.3, (r() - 0.5) * 0.15, 0.06); for (let k = 0; k < 3; k++) m.gbox(ERK.ember, x + s * 0.0, 1.35 - k * 0.38, z + 0.12, 0.16, 0.03, 0.01, 0, 0, k * 0.6 - 0.6); }
    for (let i = 0; i < 3; i++) { const x = s * (8 + r() * 12), z = -r() * TILE, top = 14 + r() * 4; for (let k = 0; k < 5; k++) mf.beam(ERK.root, [x + (r() - 0.5) * 0.6, top, z + (r() - 0.5) * 0.6], [x + (r() - 0.5) * 1.6, top - 5 - r() * 5, z + (r() - 0.5) * 1.6], 0.06); }
    for (let i = 0; i < 4; i++) { const x = s * (14 + r() * 14), z = -r() * TILE, k = 1 + r() * 1.4; B.cone(6, i & 1 ? ERK.st2 : ERK.st, x, k * 1.5, z, k * 1.2, k * 3); }
  }
  const d = m.done(); out.deco = d.lit; out.decoGlow = d.glow;
  const df = mf.done(); out.decoFar = df.lit; out.decoGlowFar = df.glow;
  return out;
}

// ---- props
const ERK_PROPS = {
  k8_ebrazier: kpB((m) => {
    for (let k = 0; k < 3; k++) { const a = k * 2.1; m.beam(ERK.iron2, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 0.16, 1.2, Math.sin(a) * 0.16], 0.05); }
    m.cyl(12, ERK.iron, 0, 1.28, 0, 0.36, 0.2).cyl(12, ERK.iron2, 0, 1.38, 0, 0.32, 0.04);
    for (let k = 0; k < 6; k++) { const a = k * 1.05; m.cone(5, ERK.iron, Math.cos(a) * 0.36, 1.48, Math.sin(a) * 0.36, 0.04, 0.2); }
    m.glow(G.cone6, ERK.ember, 0, 1.62, 0, 0.3, 0.6, 0.3).glow(G.cone6, ERK.ember2, 0.04, 1.6, 0.02, 0.2, 0.46, 0.2, 0, 0.5, 0).glow(G.cone5, 0xffd090, -0.02, 1.52, 0, 0.1, 0.26, 0.1, 0, 1.1, 0);
    m.sph(ERK.bone, 0.2, 1.42, 0.18, 0.09, 0.08, 0.1).gsph(ERK.ember2, 0.24, 1.43, 0.26, 0.02);
  }),
  k8_estele: kpB((m) => {
    m.box(ERK.st3, 0, 1.1, 0, 0.62, 2.2, 0.26, 0, 0, 0.03, 0.06).box(ERK.st4, 0, 2.25, 0, 0.56, 0.12, 0.24, 0, 0, 0.03);
    m.box(ERK.st2, 0, 0.1, 0, 0.9, 0.2, 0.5);
    for (let k = 0; k < 5; k++) { const y = 1.8 - k * 0.32, x = (k & 1 ? 0.1 : -0.08); m.gbox(ERK.ember, x, y, 0.135, 0.03, 0.18, 0.01); m.gbox(ERK.ember, x + 0.07, y + 0.04, 0.135, 0.12, 0.025, 0.01, 0, 0, 0.6 * (k & 1 ? 1 : -1)); }
    m.sph(ERK.bone, 0.32, 0.25, 0.25, 0.12, 0.1, 0.12);
  }),
  k8_ebones: kpB((m) => {
    m.sph(ERK.bone, 0, 0.32, 0, 0.42, 0.3, 0.5).box(ERK.bone2, 0, 0.26, 0.46, 0.34, 0.2, 0.3).gsph(ERK.ember, -0.14, 0.38, 0.42, 0.05).gsph(ERK.ember, 0.14, 0.38, 0.42, 0.05);
    for (const s of [-1, 1]) { m.beam(ERK.bone2, [s * 0.35, 0.5, 0], [s * 0.85, 0.75, 0.1], 0.08).beam(ERK.bone, [s * 0.85, 0.75, 0.1], [s * 1.0, 1.15, 0.3], 0.05); }
    for (let k = 0; k < 9; k++) { const a = k * 0.7, d = 0.6 + hash(k + 3700) * 0.6; m.box(k % 3 ? ERK.bone2 : ERK.bone, Math.cos(a) * d, 0.05 + (k % 2) * 0.06, Math.sin(a) * d, 0.7, 0.07, 0.07, 0, a + 0.6, (k & 1) * 0.2); }
    for (let k = 0; k < 4; k++) m.sph(ERK.bone, Math.cos(k * 1.6) * 0.9, 0.08, Math.sin(k * 1.6) * 0.9, 0.12, 0.09, 0.12);
  }),
  k8_estalag: kpB((m) => { for (let j = 0; j < 7; j++) { const h = 1.4 + hash(j + 3710) * 3.8, x = (hash(j + 3711) - 0.5) * 2.2, z = (hash(j + 3712) - 0.5) * 2.2; m.cone(6, [ERK.st2, ERK.st3, ERK.st4][j % 3], x, h / 2, z, 0.3 + h * 0.08, h).cone(5, ERK.bone3, x, h - 0.08, z, 0.08, 0.25); } m.rock(3713, ERK.st2, 0, 0, 0, 1.2, 0.35, 1.2, false, 0.4); }),
  k8_eshroom: kpB((m) => { for (let j = 0; j < 6; j++) { const h = 0.3 + hash(j + 3720) * 1.0, x = (hash(j + 3721) - 0.5) * 1.2, z = (hash(j + 3722) - 0.5) * 1.2, rr = 0.12 + h * 0.25; m.cyl(6, ERK.bone2, x, h / 2, z, 0.04 + h * 0.03, h).sph(ERK.bone, x, h, z, rr, rr * 0.45, rr).glow(G.cyl16, ERK.ghost, x, h - rr * 0.18, z, rr * 0.82, 0.02, rr * 0.82); } }),
  k8_echain: kpB((m) => {
    for (const s of [-1, 1]) m.cyl(8, ERK.iron2, s * 0.9, 1.5, 0, 0.1, 3.0).sph(ERK.bone, s * 0.9, 3.1, 0, 0.16, 0.14, 0.18);
    m.cylX(8, ERK.iron, 0, 2.95, 0, 0.07, 1.9);
    for (let c = 0; c < 3; c++) { const x = -0.6 + c * 0.6, n = 4 + c; for (let i = 0; i < n; i++) m.box(ERK.iron2, x, 2.8 - i * 0.18, 0, i & 1 ? 0.03 : 0.08, 0.16, i & 1 ? 0.08 : 0.03); m.box(ERK.iron, x, 2.8 - n * 0.18 - 0.1, 0, 0.18, 0.08, 0.08); }
  }),
  k8_eacid: kpB((m) => {
    m.cyl(16, ERK.acidD, 0, 0.02, 0, 1.4, 0.06).cyl(16, ERK.st2, 0, 0.0, 0, 1.6, 0.04); m.glow(G.cyl16, ERK.acid, 0, 0.06, 0, 1.15, 0.02, 1.15);
    for (let k = 0; k < 7; k++) m.gsph(k & 1 ? ERK.acid2 : 0xfff8c0, Math.cos(k * 0.9) * 0.7, 0.1, Math.sin(k * 0.9) * 0.6, 0.06 + hash(k + 3730) * 0.08);
    for (let k = 0; k < 8; k++) { const a = k * 0.8; m.rock(3731 + k, ERK.st3, Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45, 0.25, 0.18, 0.25); }
  }),
  k8_ecage: kpB((m) => {
    m.cyl(8, ERK.iron2, -0.9, 1.8, 0, 0.09, 3.6).box(ERK.iron2, -0.35, 3.55, 0, 1.2, 0.1, 0.1).beam(ERK.iron2, [-0.9, 3.0, 0], [-0.5, 3.55, 0], 0.05);
    m.beam(ERK.iron, [0.2, 3.5, 0], [0.2, 2.6, 0], 0.025);
    for (let k = 0; k < 8; k++) { const a = k * PI / 4; m.box(ERK.iron, 0.2 + Math.cos(a) * 0.32, 2.05, Math.sin(a) * 0.32, 0.03, 1.1, 0.03); }
    m.cyl(8, ERK.iron2, 0.2, 2.6, 0, 0.36, 0.06).cyl(8, ERK.iron2, 0.2, 1.5, 0, 0.36, 0.06);
    m.gsph(ERK.ember2, 0.2, 1.75, 0, 0.1).sph(ERK.bone, 0.15, 1.6, 0.1, 0.1, 0.09, 0.1);
  }),
  k8_eroots: kpB((m) => { for (let k = 0; k < 9; k++) { const x = (hash(k + 3740) - 0.5) * 2, z = (hash(k + 3741) - 0.5) * 2, top = 16, y1 = 6 + hash(k + 3742) * 6; m.beam(ERK.root, [x * 0.3, top, z * 0.3], [x, y1, z], 0.09 - k * 0.004).beam(ERK.root, [x, y1, z], [x * 1.2 + 0.2, y1 - 1.5, z * 1.2], 0.04); } m.rock(3743, ERK.st, 0, 15.6, 0, 1.6, 0.8, 1.6, false, 0.4); }),
  k8_ecliff: kpB((m) => { for (let j = 0; j < 7; j++) m.rock(3750 + j, j & 1 ? ERK.st : ERK.st2, (j - 3) * 1.4, 0, (hash(j + 3757) - 0.5) * 1.6, 1.0 + hash(j + 3758) * 0.6, 3 + hash(j + 3759) * 6, 1.0, false, 0.4); m.gbox(ERK.ember, -0.8, 2.2, 0.9, 0.03, 0.5, 0.02); }),
  k8_ecolumn: kpB((m) => { m.cone(8, ERK.st2, 0, 5, 0, 2.6, 10).cone(8, ERK.st, 0, 15, 0, 2.6, 10, PI, 0, 0).cyl(8, ERK.st3, 0, 10, 0, 0.7, 2.4); for (let k = 0; k < 4; k++) m.cone(6, ERK.st3, Math.cos(k * 1.6) * 2, 1.2, Math.sin(k * 1.6) * 2, 0.5, 2.4); }),
  k8_epalace: kpB((m) => {   // Erlik Han's palace far away in the dark: black iron towers, a few ember windows
    for (let k = 0; k < 5; k++) { const x = (k - 2) * 6, h = 18 + (k === 2 ? 12 : hash(k + 3760) * 8); m.box(ERK.iron2, x, h / 2, 0, 4, h, 4).cone(6, ERK.iron, x, h + 3, 0, 2.6, 6); for (let w = 0; w < 3; w++) m.gbox(ERK.ember, x + (w - 1) * 1.1, h * (0.5 + w * 0.12), 2.02, 0.4, 0.8, 0.02); }
    m.box(ERK.iron2, 0, 5, 0, 30, 10, 3);
  })
};
ERK_PROPS.k8_ebrazier.pool = 0;
ERK_PROPS.k8_ecolumn.noShadow = ERK_PROPS.k8_epalace.noShadow = ERK_PROPS.k8_eroots.noShadow = true;
function erkProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.17) return { n: 'k8_ebrazier', x: s * (H0 + 1.3), gap: rnd(9, 13) };
  if (r < 0.28) return { n: 'k8_estele', x: s * (H0 + rnd(1.6, 3.5)), gap: rnd(9, 15), ry: rnd(-0.5, 0.5) + (s > 0 ? -PI / 2 : PI / 2) };
  if (r < 0.4) return { n: 'k8_ebones', x: s * (H0 + rnd(2, 5)), gap: rnd(7, 12), ry: rnd(0, 6.28) };
  if (r < 0.53) return { n: 'k8_estalag', x: s * (H0 + rnd(3, 9)), gap: rnd(6, 10), ry: rnd(0, 6.28) };
  if (r < 0.64) return { n: 'k8_eshroom', x: s * (H0 + rnd(1.8, 5)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  if (r < 0.72) return { n: 'k8_echain', x: s * (H0 + rnd(2.6, 4)), gap: rnd(12, 18), ry: rnd(-0.4, 0.4) };
  if (r < 0.8) return { n: 'k8_eacid', x: s * (H0 + rnd(3, 6)), gap: rnd(10, 16) };
  if (r < 0.87) return { n: 'k8_ecage', x: s * (H0 + rnd(1.8, 3)), gap: rnd(12, 18), ry: s > 0 ? PI : 0 };
  if (r < 0.93) return { n: 'k8_eroots', x: s * (H0 + rnd(5, 10)), gap: rnd(10, 18) };
  return { n: 'sign:5:' + rndi(0, 5), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function erkBack(z, side) { const q = Math.random(); if (q < 0.55) addProp({ n: 'k8_ecliff', x: side * rnd(14, 22), ry: rnd(0, 6.28) }, z, side, rnd(1.1, 1.6)); else if (q < 0.85) addProp({ n: 'k8_ecolumn', x: side * rnd(16, 26), ry: rnd(0, 6.28) }, z, side, rnd(0.8, 1.2)); else addProp({ n: 'k8_eroots', x: side * rnd(12, 18) }, z, side, rnd(1, 1.4)); return rnd(8, 14); }
function erkFarProp(z, side) { addProp({ n: chance(0.12) ? 'k8_epalace' : 'k8_ecolumn', x: side * rnd(36, 70), ry: rnd(0, 6.28) }, z, side, rnd(1.0, 1.6)); return rnd(24, 46); }

// ---- obstacles (fitted): a heap of bones with an ox skull, a fallen rune stele, an overturned cage (jump); a giant rib arch, a chain beam
// (slide); a skull with a candle, cave fungi (small); the acid pit
Object.assign(NEW_OB, {
  er_bones() { const m = new MB(); m.sph(ERK.bone, 0.1, 0.35, 0, 0.45, 0.32, 0.45).box(ERK.bone2, 0.1, 0.3, 0.42, 0.32, 0.22, 0.3).gsph(ERK.ember, -0.05, 0.42, 0.4, 0.05).gsph(ERK.ember, 0.25, 0.42, 0.4, 0.05); for (const s of [-1, 1]) m.beam(ERK.bone2, [0.1 + s * 0.35, 0.55, 0], [0.1 + s * 0.8, 0.85, 0.1], 0.08); for (let k = 0; k < 10; k++) { const a = k * 0.63; m.box(k % 3 ? ERK.bone2 : ERK.bone, Math.cos(a) * 0.7, 0.1 + (k % 3) * 0.12, Math.sin(a) * 0.35, 0.8, 0.08, 0.08, 0, a, (k & 1) * 0.3); } return m.done(); },
  er_stele() { const m = new MB(); m.box(ERK.st3, 0, 0.34, 0, 2.2, 0.62, 0.7, 0.05, 0, 0.03, 0.06); m.box(ERK.st4, 1.05, 0.36, 0, 0.14, 0.66, 0.72, 0.05, 0, 0.03); for (let k = 0; k < 5; k++) { m.gbox(ERK.ember, -0.8 + k * 0.38, 0.66, 0.0, 0.03, 0.01, 0.34); m.gbox(ERK.ember, -0.74 + k * 0.38, 0.66, 0.06, 0.12, 0.01, 0.025, 0, 0.6, 0); } for (let k = 0; k < 3; k++) m.rock(3800 + k, ERK.st2, -0.9 + k * 0.9, 0, 0.5, 0.18, 0.12, 0.18); return m.done(); },
  er_cage() { const m = new MB(); m.box(ERK.iron2, 0, 0.05, 0, 2.1, 0.1, 0.9).box(ERK.iron2, 0, 0.95, 0, 2.1, 0.1, 0.9); for (let k = 0; k < 9; k++) for (const s of [-1, 1]) m.box(ERK.iron, -0.95 + k * 0.24, 0.5, s * 0.42, 0.04, 0.9, 0.04); for (const s of [-1, 1]) m.box(ERK.iron, s * 1.02, 0.5, 0, 0.06, 0.9, 0.9); m.gsph(ERK.ember2, 0.3, 0.3, 0, 0.12).sph(ERK.bone, -0.4, 0.22, 0, 0.16, 0.12, 0.14); return m.done(); },
  er_rib() { const m = new MB(); for (const s of [-1, 1]) { m.beam(ERK.bone2, [s * 1.12, 0, 0], [s * 1.12, 1.2, 0], 0.13).beam(ERK.bone, [s * 1.12, 1.2, 0], [s * 0.7, 1.75, 0], 0.12).beam(ERK.bone, [s * 0.7, 1.75, 0], [0, 1.95, 0], 0.11); m.rock(3810 + (s > 0 ? 1 : 0), ERK.st2, s * 1.12, 0, 0, 0.3, 0.18, 0.3); } m.box(ERK.bone2, 0, 1.55, 0, 2.2, 0.16, 0.22, 0, 0, 0, 0.05); for (let k = 0; k < 4; k++) m.cone(5, ERK.bone, -0.75 + k * 0.5, 1.4, 0, 0.05, 0.2, PI, 0, 0); return m.done(); },
  er_chainbar() { const m = new MB(); for (const s of [-1, 1]) { m.cyl(8, ERK.iron2, s * 1.12, 1.2, 0, 0.09, 2.4).sph(ERK.bone, s * 1.12, 2.45, 0, 0.14, 0.12, 0.16); } m.cylX(8, ERK.iron, 0, 1.62, 0, 0.12, 2.24); for (let i = 0; i < 12; i++) m.box(ERK.iron2, -1.0 + i * 0.18, 1.42, 0, 0.16, i & 1 ? 0.03 : 0.08, i & 1 ? 0.08 : 0.03); for (let k = 0; k < 3; k++) m.sph(ERK.bone, -0.6 + k * 0.6, 1.28, 0, 0.1, 0.09, 0.1); m.gbox(ERK.ember, 0, 1.74, 0, 1.8, 0.02, 0.04); return m.done(); },
  er_skull() { const m = new MB(); m.sph(ERK.bone, 0, 0.18, 0, 0.2, 0.17, 0.22).box(ERK.bone2, 0, 0.08, 0.14, 0.16, 0.1, 0.12).gsph(ERK.ember, -0.07, 0.2, 0.18, 0.035).gsph(ERK.ember, 0.07, 0.2, 0.18, 0.035); m.cyl(6, ERK.bone, 0, 0.4, 0, 0.04, 0.12).glow(G.cone5, ERK.ember2, 0, 0.52, 0, 0.04, 0.12, 0.04); return m.done(); },
  er_shroom() { const m = new MB(); for (let j = 0; j < 4; j++) { const h = 0.2 + j * 0.08, x = (j - 1.5) * 0.18; m.cyl(6, ERK.bone2, x, h / 2, (j & 1) * 0.12, 0.03, h).sph(ERK.bone, x, h, (j & 1) * 0.12, 0.13, 0.06, 0.13).glow(G.cyl16, ERK.ghost, x, h - 0.02, (j & 1) * 0.12, 0.1, 0.01, 0.1); } return m.done(); }
});
for (const k of ['er_bones', 'er_stele', 'er_cage', 'er_rib', 'er_chainbar', 'er_skull', 'er_shroom']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  er_bones: { t: 'low', h1: 1.0, d: 1.2, hw: 1.15 }, er_stele: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 }, er_cage: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15 },
  er_acidpit: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, er_rib: { t: 'high', h0: 1.15, h1: 2.1, d: 0.6, hw: 1.15 }, er_chainbar: { t: 'high', h0: 1.15, h1: 2.1, d: 0.7, hw: 1.15 },
  er_skull: { t: 'small', h1: 0.45, d: 0.6, hw: 0.45 }, er_shroom: { t: 'small', h1: 0.45, d: 0.6, hw: 0.5 }
});
K8_PIT.er_acidpit = k8PitB(ERK.st2, ERK.acid, true, (rim, w, len) => {
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) rim.box(i & 1 ? ERK.bone2 : ERK.bone3, -0.92 + i * 0.37, 0.03, s * (len / 2 + 0.14), 0.3, 0.07, 0.22, 0, (i - 2.5) * 0.1, 0);
  for (const s of [-1, 1]) rim.box(ERK.acidD, s * 1.12, 0.01, 0, 0.1, 0.05, len + 0.3);
}, (inn, w, len, dep) => { for (let i = 0; i < 9; i++) inn.gsph(i % 3 ? ERK.acid2 : 0xfff8c0, -0.85 + (i % 5) * 0.42, -dep + 0.5, -0.8 + Math.floor(i / 5) * 1.3, 0.06 + hash(i + 3820) * 0.07); for (let i = 0; i < 3; i++) inn.sph(ERK.bone, -0.6 + i * 0.6, -dep + 0.48, (i & 1 ? 0.5 : -0.4), 0.14, 0.06, 0.14); });
Object.assign(TRAP_HINT, { er_acidpit: '↑ ASİT ÇUKURUNDAN ATLA' });

// ---- blocks: a black stone burial chamber with an ember-lit rune band and an iron door (parked); an iron cage wagon (oncoming)
function erkBlock(mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (!mover) {
    segs(L - 0.1, 3.0, (zc, l, i, n) => {
      const z = zc - 0.05;
      m.box(i & 1 ? ERK.st3 : shade(ERK.st3, 0.9), 0, H / 2, z, 2.3, H, l + 0.01);
      for (const s of [-1, 1]) {
        for (let y = 0.55; y < H; y += 0.55) m.box(ERK.st, s * 1.155, y, z, 0.02, 0.04, l);
        m.box(ERK.st4, s * 1.16, 2.25, z, 0.03, 0.34, l); for (let k = 0; k < Math.floor(l / 0.5); k++) m.gbox(ERK.ember, s * 1.175, 2.25, z - l / 2 + 0.25 + k * 0.5, 0.01, 0.2, 0.04, k * 0.4, 0, 0);
        if (i % 2 === 0) m.sph(ERK.bone, s * 1.18, 1.2, z, 0.12, 0.1, 0.14).gsph(ERK.ember, s * 1.25, 1.22, z, 0.025);
      }
      m.box(ERK.st2, 0, H + 0.02, z, 2.2, 0.04, l - 0.05).box(ERK.st4, 0, H - 0.08, z - l / 2 + 0.04, 2.34, 0.16, 0.08);
      for (let k = 0; k < 3; k++) m.box(ERK.bone3, (hash(i * 7 + k + 3830) - 0.5) * 1.6, H + 0.05, z + (hash(i * 11 + k + 3831) - 0.5) * l * 0.8, 0.3, 0.03, 0.06, 0, k, 0);
    });
    m.box(ERK.st4, 0, H / 2, 0.03, 2.36, H + 0.04, 0.08);
    m.box(ERK.iron2, 0, 1.05, 0.08, 1.3, 2.1, 0.06); for (let k = 0; k < 5; k++) m.box(ERK.iron, -0.5 + k * 0.25, 1.05, 0.12, 0.05, 2.0, 0.04);
    m.gbox(ERK.ember, 0, 1.6, 0.13, 0.9, 0.06, 0.01).gbox(ERK.ember2, 0, 0.1, 0.13, 1.2, 0.05, 0.01);
    m.sph(ERK.bone, 0, 2.5, 0.15, 0.26, 0.22, 0.2).gsph(ERK.ember2, -0.09, 2.52, 0.3, 0.04).gsph(ERK.ember2, 0.09, 2.52, 0.3, 0.04);
    for (const s of [-1, 1]) m.beam(ERK.bone2, [s * 0.2, 2.6, 0.15], [s * 0.6, 2.95, 0.2], 0.06);
  } else {
    segs(L - 0.6, 4.5, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      m.box(ERK.iron2, 0, 0.55, z, 2.0, 0.5, cl).box(ERK.iron2, 0, H - 0.1, z, 2.24, 0.2, cl);
      for (const s of [-1, 1]) {
        for (let k = 0; k <= Math.floor(cl / 0.35); k++) m.box(ERK.iron, s * 1.1, 1.85, z - cl / 2 + k * 0.35, 0.05, 2.4, 0.05);
        m.box(ERK.iron2, s * 1.1, 1.0, z, 0.06, 0.12, cl).box(ERK.iron2, s * 1.1, 2.6, z, 0.06, 0.12, cl);
        for (const dz of [-cl * 0.3, cl * 0.3]) { m.geo(G.cyl16, ERK.iron2, s * 1.0, 0.45, z + dz, 0.45, 0.14, 0.45, 0, 0, PI / 2, 0, true); m.cyl(8, ERK.bone2, s * 1.08, 0.45, z + dz, 0.1, 0.06, 0, 0, PI / 2); }
      }
      m.box(ERK.st, 0, 0.82, z, 1.9, 0.04, cl - 0.1); m.box(ERK.iron2, 0, H + 0.01, z, 2.0, 0.04, cl - 0.1);
      for (let k = 0; k < 3; k++) m.sph(ERK.bone, (k - 1) * 0.5, 0.95, z + (hash(i * 5 + k + 3840) - 0.5) * cl * 0.6, 0.14, 0.12, 0.15);
      m.gsph(ERK.ember2, 0, 2.2, z, 0.12);
      if (i < n - 1) m.box(ERK.iron2, 0, 1.8, z - cl / 2 - 0.15, 1.6, 2.0, 0.34);
    });
    m.box(ERK.iron2, 0, 1.75, -0.2, 2.24, 2.6, 0.6).box(ERK.iron, 0, 0.55, 0.15, 2.1, 0.5, 0.5);
    m.sph(ERK.bone, 0, 2.2, 0.15, 0.5, 0.42, 0.3).box(ERK.bone2, 0, 1.85, 0.25, 0.42, 0.26, 0.2).gsph(ERK.ember2, -0.18, 2.28, 0.4, 0.08).gsph(ERK.ember2, 0.18, 2.28, 0.4, 0.08);
    for (const s of [-1, 1]) m.beam(ERK.bone2, [s * 0.4, 2.4, 0.1], [s * 1.0, 3.1, 0.2], 0.08).gsph(ERK.ember, s * 0.8, 0.9, 0.42, 0.12);
  }
  return m.done();
}
const erkRamp = k8RampB(ERK.st3, ERK.st4, ERK.st2, ERK.iron2, (m, along) => { for (let k = 0; k < 3; k++) { const [z, y] = along((k + 0.5) / 3, 0.06); m.gbox(ERK.ember, 0, y, z, 0.5, 0.01, 0.05); } });
const erkStep = k8StepB(ERK.st3, ERK.st4, ERK.ember, true, (m, zc, l, i, H) => { if (hash(i * 9 + 3850) < 0.5) m.sph(ERK.bone, (hash(i * 3 + 3851) - 0.5) * 1.6, H + 0.08, zc, 0.12, 0.1, 0.13); });

// ---- biome traps: acid dripping from the roof into a lane (G, change lanes), a swinging iron cage (Y, slide), a rolling skull (O)
Object.assign(OBK, {
  er_drip: { t: 'wall', h1: 9, d: 1.4, hw: 1.0, nofit: true }, er_swcage: { t: 'high', h0: 1.15, h1: 2.6, d: 0.9, hw: 1.15, nofit: true },
  er_skullroll: { t: 'low', h1: 1.0, d: 1.0, hw: 1.15, nofit: true }
});
Object.assign(TRAP_HINT, { er_drip: '↔ ERLİK DAMLASINDAN KAÇ', er_swcage: '↓ KAFESİN ALTINDAN KAY', er_skullroll: '↑ KAFATASINDAN ATLA · YA DA KAÇ' });
TRAP_OBJ.er_drip = k8VentObj('er_drip', (m) => {
  m.cyl(16, ERK.acidD, 0, 0.02, 0, 0.8, 0.05).glow(G.cyl16, ERK.acid, 0, 0.05, 0, 0.62, 0.02, 0.62);
  for (let k = 0; k < 6; k++) { const a = k * 1.05; m.rock(3860 + k, ERK.st3, Math.cos(a) * 0.82, 0, Math.sin(a) * 0.82, 0.2, 0.14, 0.2); }
  m.cone(6, ERK.st2, 0, 9.6, 0, 0.5, 1.6, PI, 0, 0).gsph(ERK.acid2, 0, 8.75, 0, 0.12);   // the dripping stalactite overhead
}, (m) => { m.glow(G.cyl16, ERK.acid, 0, 4.5, 0, 0.42, 9, 0.42); m.glow(G.cyl16, ERK.acid2, 0, 4.5, 0, 0.24, 9, 0.24); m.glow(G.cyl16, ERK.acid, 0, 0.1, 0, 1.0, 0.16, 1.0); }, ERK.acid);
function buildSwCage() {   // pivot at the origin, hanging down
  const m = new MB();
  for (let i = 0; i < 5; i++) m.box(ERK.iron2, 0, -0.1 - i * 0.16, 0, i & 1 ? 0.03 : 0.07, 0.14, i & 1 ? 0.07 : 0.03);
  m.cone(8, ERK.iron2, 0, -0.98, 0, 0.6, 0.36).cyl(8, ERK.iron2, 0, -1.2, 0, 0.62, 0.06).cyl(8, ERK.iron2, 0, -2.15, 0, 0.62, 0.08);
  for (let k = 0; k < 10; k++) { const a = k * PI / 5; m.box(ERK.iron, Math.cos(a) * 0.6, -1.68, Math.sin(a) * 0.6, 0.04, 0.95, 0.04); }
  m.gsph(ERK.ember2, 0, -1.7, 0, 0.16).sph(ERK.bone, 0.15, -1.95, 0.1, 0.16, 0.13, 0.15);
  return m.done();
}
TRAP_OBJ.er_swcage = () => {
  const g = new THREE.Group();
  g.add(litObj('er_swcageF', (m) => {
    for (const s of [-1, 1]) { m.cyl(6, ERK.st3, s * 1.45, 1.75, 0, 0.2, 3.6).rock(3870 + (s > 0 ? 1 : 0), ERK.st2, s * 1.45, 0, 0, 0.32, 0.25, 0.32); m.sph(ERK.bone, s * 1.45, 3.62, 0, 0.2, 0.17, 0.2); }
    m.cylX(8, ERK.iron, 0, 3.5, 0, 0.14, 3.2).box(ERK.iron2, 0, 3.36, 0, 0.16, 0.12, 0.16);
  }));
  return g;
};
TRAP_OBJ.er_skullroll = k8RollObj('er_skullM', () => {
  const m = new MB(); m.ico(ERK.bone, 0, 0.04, 0, 0.55, 0.52, 0.55); m.box(ERK.bone2, 0, -0.3, 0.32, 0.4, 0.22, 0.3);
  for (const s of [-1, 1]) { m.sph(0x0c0a10, s * 0.2, 0.08, 0.46, 0.13, 0.13, 0.1).gsph(ERK.ember, s * 0.2, 0.08, 0.5, 0.05); }
  m.box(0x0c0a10, 0, -0.08, 0.53, 0.08, 0.12, 0.02); for (let k = 0; k < 4; k++) m.box(ERK.bone, -0.12 + k * 0.08, -0.36, 0.47, 0.05, 0.08, 0.04);
  return m.done();
});
Object.assign(TRAP_AN, {
  er_drip: k8VentAn([ERK.acid, ERK.acid2, 0xfff8c0, ERK.acidD], 'splash', 'drip', 9),
  er_swcage(o, a) {
    const r = swingBob(o, 'er_swcageB', buildSwCage), t = o.tr;
    if (a > 1 && a < 55 && Math.abs(r) < 0.12 && time - (t.lw || 0) > 0.4) { t.lw = time; sfx('creak'); }
  },
  er_skullroll(o, a) { rollAcross(o, a, 0.55, [ERK.st3, ERK.bone3, ERK.ghost2], 'rumble'); }
});
cached('er_swcageB', buildSwCage);

// ---- the small enemy: a Kormos spirit rises out of the floor in a lane (E, change lanes); pale, hooded, red-eyed, its hem in tatters
function mnKormosMB() {
  const m = new MB();
  m.cone(12, ERK.ghost2, 0, 1.05, 0, 0.62, 2.0).sph(ERK.ghost, 0, 1.95, 0, 0.36, 0.42, 0.36).sph(0x0c0a12, 0, 1.92, 0.14, 0.26, 0.3, 0.24);
  m.gsph(0xff3a1a, -0.1, 1.98, 0.32, 0.05).gsph(0xff3a1a, 0.1, 1.98, 0.32, 0.05);
  for (let k = 0; k < 9; k++) { const a = k * 0.7; m.cone(5, k & 1 ? ERK.ghost2 : ERK.ghost, Math.cos(a) * 0.52, 0.12, Math.sin(a) * 0.52, 0.12, 0.42, PI, 0, 0); }
  for (const s of [-1, 1]) { m.beam(ERK.ghost2, [s * 0.3, 1.6, 0.05], [s * 0.85, 1.15, 0.45], 0.1).beam(ERK.ghost, [s * 0.85, 1.15, 0.45], [s * 0.75, 1.5, 0.85], 0.06); for (let f = 0; f < 3; f++) m.beam(ERK.bone, [s * 0.75, 1.5, 0.85], [s * (0.7 + f * 0.08), 1.75, 0.95], 0.025); }
  m.glow(G.cone6, ERK.ghost, 0, 1.0, 0, 0.5, 1.6, 0.5);
  return m.done();
}
Object.assign(OBK, { mn_kormos: { t: 'wall', h1: 2.3, d: 0.9, hw: 0.75, nofit: true } });
Object.assign(TRAP_HINT, { mn_kormos: '↔ KORMOSTAN KAÇ' });
TRAP_OBJ.mn_kormos = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(makeModel(cached('mn:kormos', mnKormosMB), false, MAT.vcOb)); g.userData.b = b; return g; };
TRAP_AN.mn_kormos = (o, a) => {
  const U = o.obj.userData, t = o.tr, u = clamp((t.aI + 12 - a) / 12, 0, 1), x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (u <= 0) { U.b.visible = false; return; }
  U.b.visible = true; U.b.position.set(Math.sin(time * 2 + o.z1) * 0.08, lerp(-2.4, 0.1 + 0.1 * Math.sin(time * 3), smooth(u)), 0); U.b.rotation.set(0, Math.sin(time * 1.3) * 0.2, Math.sin(time * 2.1) * 0.05);
  if (!t.up) { t.up = true; sfx('wail'); }
  if (Math.random() < (u < 1 ? 0.8 : 0.25) * FR) addPart(x + rnd(-0.5, 0.5), rnd(0.1, 2.2) * u, zc + rnd(-0.4, 0.4), rnd(-0.2, 0.2), rnd(0.4, 1.2), rnd(-0.2, 0.2), rnd(0.6, 1.1), pick([ERK.ghost, ERK.ghost2, 0xe8eef4]), rnd(0.06, 0.12), 0.5, true);
};

// ---- the boss: Erlik'in Elçisi. A towering shade in a black robe with a mantle of bone plates and an iron horned mask; red eyes; a staff
// crowned with a skull lantern in one hand; chains hang from its shoulders. It glides beside the road and never touches the ground
const ELC = { s: 1.5 };
function elcPart(key, fn) { return makeModel(cached('elc:' + key, () => { const m = new MB(); fn(m); return m.done(); }), true, MAT.vcOb); }
function elcBuild() {
  const root = new THREE.Group(), R = { root };
  const body = new THREE.Group(); body.scale.setScalar(ELC.s); root.add(body); R.body = body;
  body.add(elcPart('robe', (m) => {
    m.cone(12, ERK.robe, 0, 2.3, 0, 1.45, 4.6).sph(ERK.robe, 0, 3.6, 0, 0.95, 0.7, 0.7);
    for (let k = 0; k < 12; k++) { const a = k * PI / 6; m.cone(5, k & 1 ? ERK.robe : 0x1e1828, Math.cos(a) * 1.3, 0.25, Math.sin(a) * 1.3, 0.22, 0.8, PI, 0, 0); }
    for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; m.box(k & 1 ? ERK.bone : ERK.bone2, Math.sin(a) * 0.95, 3.75 - Math.abs(a) * 0.25, Math.cos(a) * 0.62, 0.3, 0.5, 0.06, -0.2, a, 0); }
    for (const s of [-1, 1]) { m.sph(ERK.bone2, s * 0.95, 3.95, 0, 0.38, 0.22, 0.38); for (let i = 0; i < 9; i++) m.box(ERK.iron2, s * 0.85, 3.6 - i * 0.2, 0.45 - i * 0.04, i & 1 ? 0.04 : 0.1, 0.18, i & 1 ? 0.1 : 0.04); }
    m.box(ERK.iron, 0, 2.6, 0.72, 0.9, 0.12, 0.1).gsph(ERK.ember, 0, 2.6, 0.78, 0.06);
    // ember runes down the robe's front and a pale hem that glows, so the shade reads against the dark of the cave
    for (let k = 0; k < 5; k++) { const y = 2.2 - k * 0.38, r0 = 0.78 + k * 0.12; m.gbox(ERK.ember, 0, y, r0, 0.05, 0.24, 0.02, -0.3, 0, 0); m.gbox(ERK.ember, 0.08, y + 0.06, r0, 0.14, 0.04, 0.02, -0.3, 0, 0.7); }
    for (let k = 0; k < 12; k++) { const a = k * PI / 6 + 0.26; m.glow(G.cone5, ERK.ghost2, Math.cos(a) * 1.32, 0.12, Math.sin(a) * 1.32, 0.1, 0.36, 0.1, PI, 0, 0); }
  }));
  const head = new THREE.Group(); head.position.set(0, 4.35, 0.1); body.add(head); R.head = head;
  head.add(elcPart('head', (m) => {
    m.sph(ERK.robe, 0, 0.3, -0.1, 0.62, 0.66, 0.62).box(ERK.iron, 0, 0.32, 0.4, 0.62, 0.72, 0.14, -0.08, 0, 0, 0.05).box(ERK.iron2, 0, 0.05, 0.46, 0.36, 0.12, 0.06);
    for (const s of [-1, 1]) { m.gsph(0xff3a1a, s * 0.15, 0.42, 0.5, 0.07); m.box(0x0c0a10, s * 0.15, 0.42, 0.47, 0.18, 0.08, 0.02); m.beam(ERK.iron2, [s * 0.3, 0.6, 0.3], [s * 0.75, 1.0, 0.2], 0.08).beam(ERK.iron2, [s * 0.75, 1.0, 0.2], [s * 0.7, 1.45, 0.05], 0.05); }
    m.box(ERK.ember, 0, 0.72, 0.48, 0.05, 0.2, 0.01);
  }));
  const arm = (side, key, hand) => {
    const sh = new THREE.Group(); sh.position.set(side * 1.15, 3.75, 0.1); body.add(sh);
    sh.add(elcPart(key, (m) => { m.cone(8, ERK.robe, side * 0.05, -0.8, 0, 0.42, 1.8, PI, 0, 0).sph(ERK.bone, side * 0.05, -1.8, 0.1, 0.18, 0.2, 0.16); for (let f = 0; f < 4; f++) m.beam(ERK.bone, [side * 0.05, -1.9, 0.15], [side * (0.0 + f * 0.06), -2.25, 0.25], 0.03); hand(m); }));
    return sh;
  };
  R.armR = arm(1, 'armR', (m) => { m.cyl(6, ERK.root, 0.05, -1.4, 0.2, 0.06, 5.0, 0, 0, 0.05).sph(ERK.bone, 0.18, 1.2, 0.2, 0.3, 0.26, 0.3).gsph(ERK.ember2, 0.18, 1.2, 0.42, 0.12); for (let k = 0; k < 3; k++) m.beam(ERK.iron2, [0.18, 1.45, 0.2], [0.18 + (k - 1) * 0.3, 1.9, 0.2], 0.03); });
  R.armL = arm(-1, 'armL', () => {});
  R.glob = glowObj('elc:glob', (m) => { m.gsph(ERK.acid, 0, 0, 0, 0.55); m.gsph(ERK.acid2, 0.1, 0.1, 0.15, 0.32); }); R.glob.visible = false; root.add(R.glob);
  return R;
}
function elcHandsMB() {
  const m = new MB();
  for (let i = 0; i < 20; i++) { const x = -6.2 + i * 0.65, h = 0.55 + hash(i + 3880) * 0.35, lean = (hash(i + 3881) - 0.5) * 0.5; m.cyl(6, i & 1 ? ERK.ghost2 : ERK.ghost, x, h / 2, 0, 0.09, h, 0, 0, lean); const tx = x - Math.sin(lean) * h, ty = Math.cos(lean) * h; m.box(ERK.ghost, tx, ty + 0.06, 0, 0.2, 0.16, 0.08); for (let f = 0; f < 4; f++) m.beam(ERK.bone, [tx - 0.08 + f * 0.055, ty + 0.12, 0], [tx - 0.1 + f * 0.07, ty + 0.32, 0.04], 0.022); m.glow(G.cone6, ERK.ghost, x, 0.2, 0, 0.2, 0.4, 0.2); }
  m.glow(G.box, 0x8a98a8, 0, 0.02, 0, 13, 0.03, 0.9);
  return m.done();
}
function elcChainMB() { const m = new MB(); for (let i = 0; i < 44; i++) { const x = -0.2 - i * 0.24; m.box(i & 1 ? ERK.iron2 : ERK.iron, x, 0, 0, 0.22, i & 1 ? 0.06 : 0.16, i & 1 ? 0.16 : 0.06); if (i % 4 === 0) m.gsph(ERK.ghost, x, 0, 0, 0.1); } m.sph(ERK.bone, -10.8, 0, 0, 0.4, 0.36, 0.4).gsph(ERK.ember, -10.8, 0.02, 0.32, 0.08); return m.done(); }
Object.assign(OBK, {
  el_acid: { t: 'wall', h1: 9, d: 1.6, hw: 1.05, nofit: true }, el_hands: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, el_chain: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  el_handsvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, el_chainvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['el_hands', 'el_chain'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { el_acid: '↔ ASİTTEN KAÇ', el_hands: '↑ ELLERİN ÜSTÜNDEN ATLA', el_chain: '↓ ZİNCİRİN ALTINDAN KAY' });
function erkAcidObj(key) {   // a foaming mound of acid in a lane, fumes rising from it
  return () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj(key + 'L', (m) => { m.cyl(16, ERK.acidD, 0, 0.03, 0, 1.15, 0.06); for (let k = 0; k < 6; k++) m.rock(3890 + k, ERK.st3, Math.cos(k * 1.05) * 1.1, 0, Math.sin(k * 1.05) * 1.1, 0.2, 0.15, 0.2); }));
    b.add(glowObj(key + 'G', (m) => { m.gsph(ERK.acid, 0, 0.35, 0, 0.85); m.gsph(ERK.acid2, 0.15, 0.6, 0.2, 0.45); for (let k = 0; k < 7; k++) m.gsph(k & 1 ? ERK.acid2 : 0xfff8c0, Math.cos(k * 0.9) * 0.7, 0.75 + hash(k + 3897) * 0.5, Math.sin(k * 0.9) * 0.5, 0.12 + hash(k + 3898) * 0.1); m.glow(G.cyl16, ERK.acid, 0, 0.05, 0, 1.0, 0.04, 1.0); })); g.userData.b = b; return g; };
}
const ERK_FUME = (o2, U, x, zc) => { if (Math.random() < 0.35 * FR) addPart(x + rnd(-0.6, 0.6), 1.0, zc + rnd(-0.5, 0.5), rnd(-0.2, 0.2), rnd(0.8, 1.8), rnd(-0.2, 0.2), rnd(0.8, 1.3), pick([0xc8b840, 0x8a8040, 0x6a6448]), rnd(0.15, 0.3), 0.4); };
TRAP_OBJ.el_acid = erkAcidObj('el:acid');
TRAP_AN.el_acid = (o, a) => k8FallAn(o, a, { fall: 16, dx: 9, y0: 12, dz: 6, trail: [ERK.acid, ERK.acid2, 0xc8b840], burst: [ERK.acid, ERK.acid2, 0xfff8c0, ERK.st3], snd: 'splash', glowTrail: true, idle: ERK_FUME });
TRAP_OBJ.el_handsvis = () => { const g = new THREE.Group(), w = makeModel(cached('el:hands', elcHandsMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.el_handsvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)) * (0.94 + 0.06 * Math.sin(time * 9)), 1);
  if (e > 0.05 && out < 1 && Math.random() < 0.6 * FR) addPart(rnd(-6, 6) + U.w.position.x, rnd(0.1, 0.9), (o.z1 + o.z2) / 2, rnd(-0.3, 0.3), rnd(0.5, 1.5), rnd(-0.2, 0.2), rnd(0.5, 0.9), pick([ERK.ghost, ERK.ghost2, 0xe8eef4]), rnd(0.06, 0.12), 0.4, true);
  if (!t.up && e > 0.3) { t.up = true; sfx('wail'); addShake(1.5); }
};
TRAP_OBJ.el_chainvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('el:chain', elcChainMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.el_chainvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 9) * 0.04);
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('whoosh'); }
};
CRS.elci = {
  intro: "ERLİK'İN ELÇİSİ GELDİ!", outro: 'ELÇİ KARANLIĞA DÖNDÜ!',
  cry() { sfx('wail'); sfx('roar'); },
  sched(second) { return [['low', 8], ['wall', 11], ['high', 14], ['wall', 17], ['low', 20]]; },
  build: elcBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('el_acid', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'el_handsvis' : 'el_chainvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'el_hands' : 'el_chain', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = crRel(d, U), t = time;
    R.root.position.set(s * (ROAD_HALF + 3.0), 0.5 + 0.3 * Math.sin(t * 1.4), zOf(dist + rel));
    R.root.rotation.y = -s * 0.4;
    R.body.rotation.set(0.04 * Math.sin(t * 0.9), 0, 0.06 * Math.sin(t * 1.4) * s);
    R.head.rotation.set(-0.12 + 0.05 * Math.sin(t * 1.3), -s * 0.25, 0.08 * Math.sin(t * 0.7));
    let rR = -0.2 + 0.08 * Math.sin(t * 1.5), rL = 0.1 + 0.1 * Math.sin(t * 1.7 + 1), lean = 0;
    const thr = crAct(['el_acid'], 26, 3), sw = crAct(['el_chainvis'], 22, 6), hv = crAct(['el_handsvis'], 22, 4);
    R.glob.visible = false;
    if (thr) {
      const a = (thr.z1 + thr.z2) / 2 - dist, k = clamp((thr.tr.aI + 26 - a) / 10, 0, 1);
      rL = lerp(rL, -2.7, smooth(k)); lean = -0.15 * k;
      if (a > thr.tr.aI + 16) { R.glob.visible = true; R.glob.position.set(-1.8, lerp(4.4, 9.4, smooth(k)), lerp(0.8, 1.4, k)); }
      if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('wail'); }
    }
    if (hv) { const a = (hv.z1 + hv.z2) / 2 - dist, k = clamp((hv.tr.aS + 22 - a) / 8, 0, 1); rL = lerp(rL, -1.2, k); rR = lerp(rR, -0.9, k); lean = 0.2 * k; }
    if (sw) { const a = (sw.z1 + sw.z2) / 2 - dist, k = clamp((sw.tr.aS + 22 - a) / 12, 0, 1); rL = lerp(rL, -1.5, smooth(k)); }
    R.armR.rotation.set(rR, 0, s * 0.08); R.armL.rotation.set(rL, 0, -s * 0.15); R.body.rotation.x += lean;
    if (Math.random() < 0.6 * FR) addPart(R.root.position.x + rnd(-1.6, 1.6), rnd(0.3, 2), dist - R.root.position.z + rnd(-1.5, 1.5), rnd(-0.2, 0.2), rnd(0.2, 0.8), rnd(-0.2, 0.2), rnd(0.8, 1.4), pick([0x2a2234, 0x3a3048, 0x8a98a8]), rnd(0.2, 0.45), 0.2);
  }
};
FIN_HIT.elci = 'ELÇİNİN MASKESİ KIRILDI!';

// ---- the big event: MAĞARA ÇÖKÜYOR! Stalactites fall into red-marked lanes; acid floods the road, each flood leaving one lane of bone
// stepping stones; dust and pebbles rain from the roof
Object.assign(OBK, {
  er_stal: { t: 'wall', h1: 9, d: 1.5, hw: 1.0, nofit: true }, er_flood: { t: 'low', h1: 0.5, d: 2.2, hw: 1.3, nofit: true },
  er_floodvis: { t: 'deco', h1: 0, d: 2.2, hw: 0, nofit: true }
});
TRAP_NONE.add('er_flood');
Object.assign(TRAP_HINT, { er_stal: '↔ KIZIL İŞARETTEN ÇEKİL', er_flood: '↔ KEMİK TAŞTAN GEÇ · YA DA ATLA' });
TRAP_OBJ.er_stal = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(litObj('er:stal', (m) => { m.cone(8, ERK.st3, 0, 1.6, 0, 0.75, 3.4, PI, 0, 0).cone(6, ERK.st2, 0.25, 3.5, 0.1, 0.55, 1.0); m.cone(5, ERK.bone3, 0, 0.12, 0, 0.12, 0.3, PI, 0, 0); for (let k = 0; k < 6; k++) m.rock(3900 + k, k & 1 ? ERK.st2 : ERK.st3, Math.cos(k * 1.05) * 0.95, 0, Math.sin(k * 1.05) * 0.95, 0.22, 0.16, 0.22); })); g.userData.b = b; return g; };
TRAP_AN.er_stal = (o, a) => k8FallAn(o, a, { fall: 12, dx: 0.6, y0: 24, dz: 2, trail: [ERK.st3, ERK.st4, 0x6a6070], burst: [ERK.st3, ERK.st4, ERK.bone3, 0x8a8090], snd: 'crack' });
function erkFloodMB(cool) {
  const m = new MB();
  if (cool) { m.box(ERK.acidD, 0, 0.02, 0, 2.3, 0.04, 2.1); for (let k = 0; k < 6; k++) m.box(k & 1 ? ERK.bone : ERK.bone2, (k & 1 ? 0.3 : -0.3), 0.08, -0.85 + k * 0.34, 0.6, 0.14, 0.28, 0, (k - 2.5) * 0.1, 0); return m.done(); }
  m.box(ERK.acidD, 0, 0.05, -1.05, 2.4, 0.1, 0.1).box(ERK.acidD, 0, 0.05, 1.05, 2.4, 0.1, 0.1);
  m.glow(G.box, ERK.acid, 0, 0.08, 0, 2.3, 0.12, 2.0).glow(G.box, ERK.acid2, 0, 0.13, 0, 1.4, 0.04, 1.3);
  for (let k = 0; k < 6; k++) m.gsph(k & 1 ? 0xfff8c0 : ERK.acid2, -0.8 + (k % 3) * 0.8, 0.16, (k > 2 ? -0.5 : 0.5), 0.1);
  return m.done();
}
TRAP_OBJ.er_floodvis = () => {
  const g = new THREE.Group(), L = [];
  for (let i = 0; i < 3; i++) { const p = new THREE.Group(); p.position.x = laneX(i - 1); g.add(p); L.push(p); }
  for (const p of L) { const hot = makeModel(cached('er:floodH', () => erkFloodMB(false)), false, MAT.vcOb), cool = makeModel(cached('er:floodC', () => erkFloodMB(true)), false, MAT.vcOb); p.add(hot, cool); p.userData.hot = hot; p.userData.cool = cool; }
  for (const s of [-1, 1]) { const side = makeModel(cached('er:floodS', () => { const m = new MB(); m.glow(G.box, ERK.acid, 0, 0.05, 0, 6, 0.06, 1.8); m.box(ERK.acidD, 0, 0.02, 0, 6.4, 0.04, 2.2); return m.done(); }), false, MAT.vcOb); side.position.x = s * (ROAD_HALF + 3); g.add(side); }
  g.userData.L = L; return g;
};
TRAP_AN.er_floodvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 20 - a) / 20, 0, 1));
  U.L.forEach((p, i) => { const cool = i - 1 === t.cool; p.userData.hot.visible = !cool; p.userData.cool.visible = cool; p.scale.set(1, cool ? 1 : Math.max(0.05, e), cool || e > 0.02 ? 1 : 0.01); });
  if (e > 0.1 && e < 1 && Math.random() < 0.7 * FR) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-0.5, 0.5), rnd(0.6, 1.6), rnd(-0.3, 0.3), rnd(0.4, 0.7), pick([ERK.acid, ERK.acid2, 0xfff8c0]), rnd(0.06, 0.12), -3, true);
  if (!t.up && e > 0.4) { t.up = true; sfx('splash'); sfx('bubble'); }
};
const ERK_EVENT = {
  intro: 'MAĞARA ÇÖKÜYOR!', outro: 'TOZ DİNDİ',
  cry() { sfx('rumble'); sfx('crack'); },
  sched() { return [['wall', 6], ['low', 9.5], ['wall', 13], ['wall', 16], ['low', 19.5], ['wall', 23]]; },
  place(k, lane, zt, th, U, side) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(22, U * 0.95) }; const o = trapAdd('er_stal', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: chance(0.5) ? 1 : -1 }; return null; }
    const cool = rndi(-1, 1), v = trapAdd('er_floodvis', 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), cool };
    for (const l of [-1, 0, 1]) if (l !== cool) trapAdd('er_flood', l, zt, th, { vis: v });
    return cool;
  },
  step(k, dt) {
    if (Math.random() < 2.5 * k * FR) addPart(PL.x + rnd(-9, 9), rnd(7, 12), dist + rnd(-4, 40), rnd(-0.2, 0.2), rnd(-3, -1.5), rnd(-0.2, 0.2), rnd(1.5, 2.5), pick([0x6a6070, 0x8a8090, 0x4a4250]), rnd(0.05, 0.12), -2);
    if (Math.random() < 0.6 * k * FR) addPart(PL.x + rnd(-8, 8), 11, dist + rnd(5, 45), 0, -6, 0, 1.6, pick([ERK.acid, ERK.acid2]), rnd(0.05, 0.08), -9, true);
    if (Math.random() < 0.015 * k * FR) { addShake(2.4); sfx('rumble'); }
  },
  light(k) { const u = postMat.uniforms; SKYT.lerp(_c3.setHex(0x1a1408), 0.6 * k); SKYH.lerp(_c3.setHex(0x5a4a14), 0.6 * k); u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH); scene.fog.near = lerp(scene.fog.near, 7, k); scene.fog.far = lerp(scene.fog.far, 72, k); u.glow.value = Math.max(u.glow.value, 0.35 * k); u.glowCol.value.lerp(_c3.setHex(0xe8c030), k); }
};

// ---- the land's register
k8Reg(5, {
  name: "ERLİK'İN YERALTI", sign: 'metal', post: 'signpostm', rune: '#ff6a30',
  signs: ['KARANLIKTA SES ÇIKARMA', 'SARI DAMLAYA DOKUNMA', 'KEMİK TAŞ SAĞLAMDIR', 'ERLİK HER ŞEYİ DUYAR', 'KORMOS ARKANDAN GELİR', 'IŞIĞI KAYBETME'],
  sec: { rhythm: 'KEMİK YOLU', yard: 'DEMİR ZİNDAN', trap: 'ERLİK DAMLASI', rest: 'SESSİZ MAĞARA' },
  theme: { sky: [[0x0e0b14, 0x261e30], [0x0e0b14, 0x2a1e2a], [0x0a080e, 0x1e1824]], glow: 0xd8b040, hemi: [[0x7a7090, 0x2a2018], [0x5a5070, 0x1a1410]], sun: [0x9a90b0, 0x9a90b0, 0x7a7090], far: [[0x1a1622, 0x16121e], [0x141018, 0x120e16]], neb: [0, 0], clouds: [0x2a2430, 0x2a2430] },
  light: () => ({ sunI: 0.42, hemiI: 0.78, fogN: 9, fogF: 96, roadE: 0.95 }),
  under: true,
  grade: [0.86, 0.86, 1.06, 1.06, 1.0, 0.9], tun: [0x2a2434, 0x1e1a26, 0xe8d030, 0x3a3248], wcard: ['#efe6ff', '#c8b0ff', '#e8d030'], cloud: [0x2a2430, 0.9], dust: [0x3a3248, 0x6a6080],
  amb: [0xe8d030, 0xff6a30, 0xb8c4d0, 0xfff070], nose: [0.05, 0.6],
  low: ['er_bones', 'er_stele', 'er_acidpit', 'er_cage', 'er_bones', 'er_stele'], high: ['er_rib', 'er_chainbar'], small: ['er_skull', 'er_shroom'], roofLow: ['er_bones', 'er_cage'], roofHigh: ['er_rib', 'er_chainbar'],
  colt: { wall: ERK.st2, floor: 0x0a0810, film: ERK.acidD, glow: ERK.acid, beam: ERK.iron2, rim: ERK.st3, chunk: [0x2a2434, 0x3a3248, 0x1e1a26], nail: ERK.iron, spot: ERK.st,
    dust: [0x4a4258, 0x6a6080, ERK.bone3], chips: [ERK.st2, ERK.st3, ERK.bone3], splash: [ERK.acid, ERK.acid2, 0xfff8c0], snd: 'splash', y: -1.4 },
  slots: [[300, 'elci']], minion: ['mn_kormos', 24], trap: { G: 'er_drip', Y: 'er_swcage', O: 'er_skullroll' }, row: ['er_bones', 'er_chainbar'],
  patterns: [
    [0, '...', '.G.', '...', '...', 'c.c', '...'], [0, 'c..', 'c..', '...', '.O.', '...', '...'], [0, '...', 'X.c', 'X.c', 'X..', '...', '...'], [0, '...', '.E.', '...', '...', 'c.c', '...'],
    [0, '..c', '..c', '...', 'Y..', '...', '...', '.c.'], [1, '...', 'G.G', '...', '...', '.c.', '.c.'], [1, '...', '.Y.', '...', '...', 'Y..', '...', '...'], [1, 'c..', 'XG.', 'X..', 'X..', '...', '...'],
    [1, '...', 'O.O', '...', '...', '...'], [1, '...', 'W..', '...', '...', '.c.', '...'], [1, '...', 'E.E', '...', '...', '.c.', '.E.', '...'], [2, '...', 'G.G', '...', '...', '.G.', '...', '...', 'G.G', '...'],
    [2, '...', 'XXc', 'XXc', 'XXc', '...', '.Y.', '...', '...'], [2, '...', 'YYY', '...', '...', 'O..', '...', '...'], [2, '...', 'w..', '...', '...', 'G.G', '...', '...'], [2, 'c.c', '.E.', '...', 'EE.', '...', '...'],
    [3, '...', 'G.G', '...', 'X.X', 'X.X', '...', '.Y.', '...', '...'], [3, '...', 'OO.', '...', '...', 'GG.', '...', '..Y', '...', '...'], [3, '...', 'W..', '...', '...', 'w..', '...', '...', '.G.', '...'], [3, '...', '.E.', 'E..', '...', '..E', 'E.E', '...', '...']
  ],
  song: { bpm: 104, style: 'nebula', lead: ['E4 . . . G4 . F4 . E4 - - . B3 . . .', 'C4 . E4 . F4 . E4 . D4 - - . B3 . . .', 'E4 . G4 . Bb4 . A4 . G4 . F4 . E4 . . .', 'F4 - - . E4 - - . D4 . E4 . F4 - - .', 'B4 . . . A4 . G4 . F4 . G4 . A4 . . .', 'G4 . F4 . E4 . F4 . G4 - - . E4 . . .', 'C5 - - . B4 - - . Bb4 . A4 . G4 . F4 .', 'E4 - - . . . F4 . E4 - - . . . . .'],
    bass: ['E2', 'C2', 'E2', 'D2', 'G1', 'C2', 'A1', 'E2'], chords: ['E3 G3 B3', 'C3 E3 G3', 'E3 G3 Bb3', 'D3 F3 A3', 'G3 B3 D4', 'C3 E3 G3', 'A3 C4 E4', 'E3 G3 B3'] },
  event: ERK_EVENT,
  roadTex: () => erkRoadPair()[0], roadEmit: () => erkRoadPair()[1], groundTex: erkGround, far: erkFar, farBands: [[300, 80, -26], [440, 300, -60]],
  tile: erkTile, prop: erkProp, back: erkBack, farProp: erkFarProp, props: ERK_PROPS, block: erkBlock, ramp: erkRamp, step: erkStep
});
// cave bats are the only life in the air down here
EV_LIST.push({ w: 4, c: () => curTheme === 5, f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'bats', t: 0, dur: 10, dir, x: -dir * 28, y: rnd(4.5, 6.5), z: rnd(-18, -12) }, Array(9).fill('bat')); } });
