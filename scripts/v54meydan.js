/* ===================== V54 · THE GROUND CHANGES SIDES =====================
   When the boss loses his temper the meydan is not the same any more: the floor breaks, lava comes up, ice cracks, the marsh opens. Three places at two
   thirds of his life, two more at one third. Every place is marked before it opens, leaves room to walk, and closes over while an attack needs the whole
   floor. In the last phase one of them boils over now and then, marked like any blow. What it does to you is of its land; some can be turned against him.
   ASSET SLOT (broken ground): GR54 = kind of ground, words; gTex54 draws it ===== */
const GR54 = {
  tg: { k: 'tas', s: ['Yer çöküyor! Onu çukura koştur', 'Meydan parçalanıyor!'] }, evren: { k: 'zehir', s: ['Bataklık açılıyor!', 'Zehir taşıyor!'] }, albasti: { k: 'ruh', s: ['Topraktan eller çıkıyor!', 'Ölüler uyanıyor!'] },
  karakus: { k: 'yel', s: ['Hortumlar doğuyor, savrulma!', 'Fırtına büyüyor!'] }, yelbegen: { k: 'lav', s: ['Lav taşıyor! Onu içine çek', 'Yer eriyor!'] }, atesdevi: { k: 'lav', s: ['Lav taşıyor!', 'Meydan eriyor!'] },
  elci: { k: 'ruh', s: ['Yeraltı kapısı aralanıyor!', 'Ruhlar taşıyor!'] }, buzcan: { k: 'buz', s: ['Buz çatlıyor!', 'Buz kırılıyor, suya düşme!'] }, kumcin: { k: 'kum', s: ['Kum seni yutmak istiyor!', 'Çöl açılıyor!'] },
  golge: { k: 'kara', s: ['Gölgeler yere yayılıyor!', 'Karanlık yükseliyor!'] }, kokboz: { k: 'yildiz', s: ['Yerde gök açıldı: gir, öbüründen çık', 'Gök yere iniyor!'] }
};
const HUSH54 = new Set(['ay', 'cig', 'terazi', 'dama', 'duvar', 'isik', 'saat', 'kafes', 'takim', 'kement', 'piyano', 'girdap', 'delik', 'cekim', 'nal', 'firtina', 'cekirdek', '_fin']);   // attacks that need the whole floor
const GC54 = { tas: ['#0c0a10', '#2a2430', '#6a5f58', '#a89a88'], lav: ['#5a0e08', '#e8480e', '#3a2420', '#7a5040'], zehir: ['#0e2a14', '#3f8a2c', '#28301c', '#5a6a38'], ruh: ['#120a24', '#5a3a9a', '#2a2238', '#5a4c74'], yel: ['#2c3846', '#8aa4b8', '#4a4c56', '#8a8c96'], buz: ['#06202e', '#1c6a8c', '#8ab4cc', '#e4f4ff'], kum: ['#4a2c12', '#a8702c', '#8a6030', '#d8a860'], kara: ['#020206', '#1c1030', '#16121e', '#3a3050'], yildiz: ['#070b26', '#2c3c9a', '#3c3450', '#8a7cb0'] };
const AC = { z: [], on: false, t: 0, hush: 0, surge: 0, warp: 0, mesh: [], tex: {}, ph: 1, trip: 0, tipd: false };
function gTex54(k, v) {   // [the hole, what moves in it]: painted once per kind and shape
  const id = k + v; if (AC.tex[id]) return AC.tex[id]; const n = 320, R = mulberry32(v * 977 + k.length * 131 + 5), C = GC54[k], mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2); return [c, g]; }, [c1, g] = mk(), [c2, q] = mk(), N = 26, r0 = n * 0.335, P = [];
  for (let i = 0; i < N; i++) P.push(r0 * (0.84 + 0.24 * R() + (k === 'kum' || k === 'yel' || k === 'zehir' ? 0 : i % 2 ? 0.07 : -0.05)));
  const path = (x, s, dy) => { x.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, r = P[i % N] * s; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r + (dy || 0)); } x.closePath(); };
  { const s = g.createRadialGradient(0, 0, r0 * 0.9, 0, 0, n * 0.49); s.addColorStop(0, 'rgba(0,0,0,0.62)'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(-n / 2, -n / 2, n, n); }
  if (k !== 'yel' && k !== 'kum') { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.2832 + R() * 0.5, x = Math.cos(a) * r0 * 0.95, y = Math.sin(a) * r0 * 0.95, w = 5.5; for (let j = 0; j < 4; j++) { const l = n * (0.03 + 0.03 * R()), x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.strokeStyle = C[0]; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (k === 'lav') { g.strokeStyle = C[1]; g.lineWidth = w * 0.4; g.stroke(); } x = x1; y = y1; a += (R() - 0.5) * 1.1; w *= 0.68; } } }
  // the rim: slabs, lit from above
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, r = (P[i] + P[(i + 1) % N]) / 2 * 1.06, w = n * (0.032 + 0.028 * R()), h = n * (0.022 + 0.018 * R()); g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(a + PI / 2 + (R() - 0.5) * 0.5); g.fillStyle = '#08060a'; g.fillRect(-w - 2, -h - 1, w * 2 + 4, h * 2 + 5); g.fillStyle = C[2]; g.fillRect(-w, -h, w * 2, h * 2); g.fillStyle = C[3]; g.fillRect(-w, -h, w * 2, h * 0.7); g.fillRect(-w, -h, w * 0.25, h * 2); g.restore(); }
  path(g, 1, 0); g.save(); g.clip(); { const s = g.createRadialGradient(0, n * 0.05, 4, 0, 0, r0 * 1.1); const a = k === 'lav' ? [C[1], '#a8240a', C[0]] : k === 'buz' ? [C[1], '#0e3c54', C[0]] : k === 'kum' ? [C[0], '#6a4018', C[1]] : [C[0], C[0], C[1]]; s.addColorStop(0, a[0]); s.addColorStop(0.6, a[1]); s.addColorStop(1, a[2]); g.fillStyle = s; g.fillRect(-n / 2, -n / 2, n, n); }
  if (k === 'tas') for (let j = 0; j < 4; j++) { g.strokeStyle = ['#4a4048', '#342c36', '#221c26', '#16121a'][j]; g.lineWidth = 9; path(g, 0.94 - j * 0.13, j * 5); g.stroke(); }
  if (k === 'buz') { g.strokeStyle = 'rgba(210,240,255,0.55)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = R() * 6.28, r = R() * r0 * 0.6; g.save(); g.translate(Math.cos(a) * r, Math.sin(a) * r); g.rotate(R() * 6); g.fillStyle = i % 2 ? '#a8d4e8' : '#d8f0fc'; g.beginPath(); g.moveTo(-22, -8); g.lineTo(6, -16); g.lineTo(24, 2); g.lineTo(2, 15); g.closePath(); g.fill(); g.stroke(); g.restore(); } }
  g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 16; path(g, 1.0, -5); g.stroke(); g.restore();
  // the danger edge (a helper has a pale one)
  g.strokeStyle = k === 'yildiz' ? '#dfe6ff' : '#d8283a'; g.lineWidth = 4; path(g, 0.985, 0); g.stroke();
  // what moves
  path(q, 0.93, 0); q.save(); q.clip(); const sp = (m, col, w, tw) => { q.strokeStyle = col; q.lineWidth = w; for (let i = 0; i < m; i++) { q.beginPath(); for (let t = 0; t <= 24; t++) { const r = t / 24 * r0, a = i / m * 6.2832 + tw * t / 24; q[t ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } q.stroke(); } };
  if (k === 'lav') { for (let i = 0; i < 16; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * r0 * 0.85, w = 8 + R() * 20; q.fillStyle = i % 3 ? '#ffb028' : '#fff0a0'; q.beginPath(); q.ellipse(Math.cos(a) * r, Math.sin(a) * r, w, w * 0.5, R() * 3, 0, 7); q.fill(); } q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 10; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * r0 * 0.8, w = 7 + R() * 13; q.beginPath(); q.ellipse(Math.cos(a) * r, Math.sin(a) * r, w, w * 0.55, R() * 3, 0, 7); q.fill(); } }
  else if (k === 'zehir') for (let i = 0; i < 15; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * r0 * 0.8, w = 4 + R() * 11; q.fillStyle = '#8ade4a'; q.beginPath(); q.arc(Math.cos(a) * r, Math.sin(a) * r, w, 0, 7); q.fill(); q.fillStyle = '#1e4a1c'; q.beginPath(); q.arc(Math.cos(a) * r + 1, Math.sin(a) * r + 2, w * 0.66, 0, 7); q.fill(); q.fillStyle = '#e4ffb8'; q.fillRect(Math.cos(a) * r - w * 0.5, Math.sin(a) * r - w * 0.5, 3, 3); }
  else if (k === 'yildiz') for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * r0 * 0.9, w = R() < 0.2 ? 5 : 2.5; q.fillStyle = R() < 0.3 ? '#ffe0a0' : '#dce6ff'; q.fillRect(Math.cos(a) * r - w / 2, Math.sin(a) * r - w / 2, w, w); if (w > 4) { q.fillRect(Math.cos(a) * r - 8, Math.sin(a) * r - 1, 16, 2); q.fillRect(Math.cos(a) * r - 1, Math.sin(a) * r - 8, 2, 16); } }
  else if (k === 'kum') { sp(7, 'rgba(232,190,120,0.85)', 7, 2.6); sp(7, 'rgba(90,54,20,0.6)', 4, 2.9); } else if (k === 'yel') { sp(6, 'rgba(225,238,248,0.8)', 8, 3.4); sp(5, 'rgba(140,166,186,0.7)', 5, 3.0); } else if (k === 'ruh') { sp(5, 'rgba(176,140,255,0.75)', 7, 3.0); sp(5, 'rgba(120,230,220,0.5)', 4, 3.5); } else if (k === 'kara') { sp(6, 'rgba(110,70,170,0.55)', 9, 2.2); } else if (k === 'buz') { q.strokeStyle = 'rgba(190,232,250,0.5)'; q.lineWidth = 3; for (let i = 1; i < 4; i++) { q.beginPath(); q.ellipse(0, 0, r0 * i * 0.24, r0 * i * 0.17, 0.4, 0, 7); q.stroke(); } }
  q.restore(); const T = [c1, c2].map((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }); return AC.tex[id] = T;
}
function gMesh54() {   // a pair of sheets on the floor, kept for the next fight
  let o = AC.mesh.find((m) => !m.g.visible); if (o) { o.g.visible = true; return o; } const mat = () => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, blendAlpha: 0.10 });
  const geo = cached('gr54', () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)), g = new THREE.Group(), a = new THREE.Mesh(geo, mat()), b = new THREE.Mesh(geo, mat()); a.renderOrder = 1; b.renderOrder = 1.5; b.position.y = 0.012; g.add(a, b); FG.g.add(g); o = { g, a, b }; AC.mesh.push(o); return o;
}
function ac54Clear() { for (const m of AC.mesh) m.g.visible = false; AC.z.length = 0; AC.on = false; AC.ph = 1; AC.hush = 0; AC.surge = 6; AC.warp = 0; AC.trip = 0; }
function ac54Open(ph) {   // the roar tears the floor: cracks run out from his feet, each place is marked, then it opens
  const B = FB, G = GR54[ARN.kind]; if (!G || (typeof OGR === 'object' && OGR.on)) return; AC.on = true; AC.ph = ph; AC.surge = 5; const want = ph >= 3 ? 5 : 3, a0 = rnd(0, P2); let n = 0;
  for (let i = 0; i < 90 && AC.z.length < want; i++) {
    const a = a0 + i * 2.4, d = 4.8 + ((i * 3.3) % 5.6), x = Math.sin(a) * d, z = Math.cos(a) * d, r = rnd(1.55, 1.95); if (D2(x, z, FH.x, FH.z) < 3.4 || D2(x, z, B.x, B.z) < B.r + 2 || AC.z.some((q) => D2(q.x, q.z, x, z) < 5.3) || FG.sol.some((q) => !q.dead && D2(q.x, q.z, x, z) < q.r + r + 0.5)) continue;
    const m = gMesh54(), T = gTex54(G.k, AC.z.length % 3), w = 0.75 + 0.14 * n++, q = { x, z, r, k: 0, t: -w, m, a: rnd(0, 6), n: 0, op: false, dust: 0, in: false }; m.a.material.map = T[0]; m.b.material.map = T[1]; m.a.material.needsUpdate = m.b.material.needsUpdate = true; m.g.position.set(x, FG.fy + 0.012, z); m.g.rotation.y = 0; m.a.rotation.y = q.a; m.g.scale.set(0.01, 1, 0.01);
    AC.z.push(q); tC(x, z, r, w, { calm: 1 }); const L = D2(x, z, B.x, B.z), an = Math.atan2(x - B.x, z - B.z); for (let l = B.r; l < L; l += 1.1) { const px = offX(B.x, an, l) + rnd(-0.2, 0.2), pz = offZ(B.z, an, l) + rnd(-0.2, 0.2), dl = l / L * w; after(dl, () => { fxDust(px, pz, 0.5, 3, EL[B.D.el].c, 1.6); fp(0, px, 0.1, pz, 0, rnd(1, 3), 0, 0.5, 0.2, 0.02, EL[B.D.el].a, EL[B.D.el].b); }); }
  }
  if (n) { FG.note = { t: 0, s: G.s[ph >= 3 ? 1 : 0] }; sfx('rumble'); }
}
function gHurt54(q, G, dt) {   // what the place does to the hero
  const h = FH, k = G.k; if (FG.ph !== 'fight' || h.dead || h.y > 0.6) return; const d = D2(h.x, h.z, q.x, q.z), in_ = d < q.r * 0.86; if (!in_) { q.in = false; if (k === 'kum' && d < q.r * 1.5 && h.st !== 'roll') { const a = Math.atan2(q.x - h.x, q.z - h.z); h.vx += Math.sin(a) * 9 * dt; h.vz += Math.cos(a) * 9 * dt; } return; }
  if (k === 'yildiz') {   // the sky under the floor: in here, out there
    if (AC.warp > 0 || q.in) return; const L = AC.z.filter((o) => o !== q && o.op && D2(o.x, o.z, FB.x, FB.z) > FB.r + 1.5); if (!L.length) return; const o = L[Math.floor(Math.random() * L.length)]; fxRing(h.x, 0.6, h.z, 0.4, 3, 0.35, 0xbcd0ff); fxSpark(h.x, 1, h.z, 16, 0xffffff, 0x8aa4ff, 7); h.x = o.x; h.z = o.z; h.inv = Math.max(h.inv, 0.6); AC.warp = 1.6; for (const w of AC.z) w.in = true; fxRing(h.x, 0.6, h.z, 0.4, 3, 0.35, 0xffe0a0); fxSpark(h.x, 1, h.z, 16, 0xffffff, 0xffd890, 7); sfx('portal'); buzz(15); return;
  }
  if (h.st === 'roll') return; q.n -= dt; if (k === 'yel') { const a = Math.atan2(h.x - q.x, h.z - q.z); h.vx += Math.sin(a) * 46 * dt; h.vz += Math.cos(a) * 46 * dt; if (q.n <= 0) { q.n = 0.6; sfx('gust'); } return; }
  if (k !== 'lav' && k !== 'zehir') h.slowT = Math.max(h.slowT, 0.25); if (q.n > 0) return; q.n = 0.55; fgHit(k === 'lav' ? 0.3 : k === 'zehir' ? 0.24 : 0.18, { dot: true });
  if (k === 'lav') { fxBoom(h.x, h.z, 0.7, 'fire', 0.4); sfx('lava'); } else if (k === 'buz') { fxDust(h.x, h.z, 0.7, 8, 0xc8ecff, 3); sfx('splash'); } else if (k === 'ruh') sfx('wail');
}
function ac54Tick(dt) {
  const B = FB; if (!AC.on) return; const G = GR54[ARN.kind]; AC.t += dt; AC.warp = Math.max(0, AC.warp - dt); AC.trip = Math.max(0, AC.trip - dt); const quiet = B.cur && HUSH54.has(B.cur.id) || FG.cue; AC.hush = lerp(AC.hush, quiet ? 1 : 0, damp(quiet ? 7 : 2.5, dt)); const mv = AC.px === undefined ? 0 : Math.hypot(B.x - AC.px, B.z - AC.pz) / Math.max(dt, 0.001); AC.px = B.x; AC.pz = B.z; const E = EL[B.D.el], spin = { kum: -1.4, yel: 3.4, ruh: -0.9, kara: 0.5, yildiz: 0.14 }[G.k] || 0;
  for (const q of AC.z) {
    q.t += dt; if (!q.op && q.t >= 0) { q.op = true; fxBoom(q.x, q.z, q.r, B.D.el, 0.7); fxDust(q.x, q.z, q.r, 14, E.c, 3); fxChips(q.x, 0.4, q.z, 8, E.b, 6); sfx(G.k === 'buz' ? 'crystalspikes' : 'boulder'); fgShake(5); if (D2(FH.x, FH.z, q.x, q.z) < q.r) { const a = Math.atan2(FH.x - q.x, FH.z - q.z); FH.vx += Math.sin(a) * 9; FH.vz += Math.cos(a) * 9; } }
    q.k = lerp(q.k, q.op ? 1 : 0.16, damp(q.op ? 9 : 2, dt)); const s = q.r * 2.95 * q.k, v = q.m, lv = 1 - AC.hush; v.g.scale.set(s, 1, s); v.a.material.opacity = 1 - 0.45 * AC.hush; v.b.material.opacity = (q.op ? 1 : 0) * lv * (G.k === 'lav' ? 0.72 + 0.28 * Math.sin(AC.t * 2.6 + q.a) : 0.85); v.b.rotation.y += spin * dt;
    if (!q.op) continue; if (lv > 0.5) { if (Math.random() < 0.28) { const a = rnd(0, P2), r = Math.sqrt(Math.random()) * q.r * 0.8; fp(G.k === 'kum' || G.k === 'yel' ? 1 : 0, q.x + Math.sin(a) * r, 0.15, q.z + Math.cos(a) * r, 0, rnd(0.8, 2.4), 0, rnd(0.6, 1.2), rnd(0.1, 0.24), 0.03, G.k === 'kum' || G.k === 'yel' ? E.c : E.a, E.b, { a: 0.75 }); } gHurt54(q, G, dt); }
    // he stumbles into his own hole
    if ((ARN.kind === 'tg' || ARN.kind === 'yelbegen') && AC.trip <= 0 && mv > 5 && mv < 60 && B.brk <= 0 && B.run && B.oy < 0.3 && lv > 0.5 && B.cur && (B.cur.id === 'hucum' || B.cur.id === 'seken') && D2(B.x, B.z, q.x, q.z) < q.r + 0.5) { AC.trip = 9; fgNum(B.x, Math.min(5, B.D.h), B.z, G.k === 'lav' ? 'LAVA BASTI!' : 'ÇUKURA DÜŞTÜ!', '#ffd84a', 1.3); fxBoom(q.x, q.z, q.r + 0.6, B.D.el, 1); fgShake(10); sfx('boulder'); B.hp = Math.max(1, B.hp - B.max * 0.02); B.stg = Math.min(B.stgM, B.stg + B.stgM * 0.6); B.stn = 1.9; B.pryE = B.stg >= B.stgM ? 'b' : 's'; }
  }
  if (AC.ph >= 3 && G.k !== 'yildiz' && AC.hush < 0.1 && B.brk <= 0 && !B.lnk) { AC.surge -= dt; if (AC.surge <= 0) { AC.surge = wT(6.5); const L = AC.z.filter((q) => q.op), q = L[Math.floor(Math.random() * L.length)]; if (q) blast(q.x, q.z, q.r * 1.5, wT(1.25), 0.8, { pw: 1, kb: 9 }); } }
}
/* ---------- two blows in one breath: from the second phase on he ties an attack to the one that follows from it. The second is marked as always; what falls
   away is the rest between them, and the rest after both is longer. Stop him in the first and the second never comes.
   ASSET SLOT (linked attacks): LNK54 = [first, second] ---------- */
const LNK54 = {
  tg: [['kaya', 'hucum'], ['yarik', 'atlayis'], ['supurme', 'yarik']], evren: [['kuyruk', 'dis'], ['soluk', 'yeralti'], ['pul', 'kuyruk']], albasti: [['eller', 'cekim'], ['bebek', 'karanlik'], ['ciglik', 'eller']], karakus: [['tuy', 'dalis'], ['koni', 'pence'], ['yildirim', 'koni']],
  yelbegen: [['lav', 'seken'], ['balta', 'piyano'], ['seken', 'balta']], atesdevi: [['laviz', 'goktasi'], ['zincir', 'laviz'], ['goktasi', 'duvar']], elci: [['mizrak', 'dans'], ['kanca', 'mizrak'], ['suvari', 'kanca']], buzcan: [['sarkit', 'kartopu'], ['yildiz', 'nefes'], ['kartopu', 'yildiz']],
  kumcin: [['hilal', 'takas'], ['takas', 'eller'], ['hortum', 'hilal']], golge: [['oklar', 'kesik'], ['gecmis', 'ayna'], ['bag', 'oklar']], kokboz: [['avci', 'dortnal'], ['kapi', 'nal'], ['dortnal', 'avci']]
};
function* link54(a, b) {
  const B = FB; B.lnk = 1; own(() => { B.lnk = 0; }); yield* a.f(B); const g = B.bag.splice(0); for (const f of g) f(); own(() => { B.lnk = 0; }); B.T = {}; B.vis = B.hit = B.solid = true; B.noStg = false; B.rate = {}; B.lnk = 2; B.cur = b; B.lastA = b.id; FG.say = { n: b.n, t: 0 }; fxRing(B.x, Math.min(B.D.h, 4) * 0.7, B.z, 0.6, 5, 0.4, EL[B.D.el].b); sfx('warhorn');
  yield* go(B.x, B.z, wT(0.42), { y: 0 }); B.spin = 0; snapH(); yield* b.f(B); B.lnk = 0; yield* punish(1.1);
}
const punish__v53 = punish; punish = function* (T) { yield* punish__v53(FB.lnk === 1 ? Math.min(T, 0.12) : T); };
{ const f = fgPick; fgPick = function (id) {
  const B = FB, L = LNK54[ARN.kind]; if (!id && L && B.ph >= 2 && !(typeof OGR === 'object' && OGR.on)) { B.lkN = (B.lkN | 0) + 1; if (B.lkN % (B.ph >= 3 ? 2 : 3) === 0) {
    const A = (i) => B.D.atk.find((a) => a.id === i), ok = (a) => a && (a.ph || 1) <= B.ph && !(B.off && B.off[a.id]) && !(a.if && !a.if()), C = L.map((p) => p.map(A)).filter(([a, b]) => ok(a) && ok(b) && a.id !== B.lastA); if (C.length) { B.lkI = ((B.lkI | 0) + 1) % C.length; const [a, b] = C[B.lkI]; B.fresh = false; B.deck = (B.deck || []).concat([a, b]); B.lastA = b.id; B.cur = a; B.wait = 0; B.T = {}; B.side = Math.random() < 0.5 ? 1 : -1; B.run = link54(a, b); FG.say = { n: a.n + ' + ' + b.n, t: 0 }; if (a.v) sfx(a.v); return; } } }
  return f(id);
}; }
// ---- hooks
{ const f = arnStart; arnStart = function (who) { const r = f(who); if (r) { ac54Clear(); FB.lkN = 0; FB.lkI = Math.floor(Math.random() * 3); FB.lnk = 0; } return r; }; }
{ const f = arnEnd; arnEnd = function (h) { ac54Clear(); return f(h); }; }
{ const f = fgBoss; fgBoss = function (dt) { f(dt); ac54Tick(dt); }; }
{ const f = fgBot; fgBot = function (dt) {   // the player of the tests goes round the places too
  f(dt); if (!AC.on || AC.hush > 0.5 || GR54[ARN.kind].k === 'yildiz') return; const h = FH, a = HVec54(), d = Math.hypot(a[0], a[1]); for (const q of AC.z) { const dx = h.x - q.x, dz = h.z - q.z, r = Math.hypot(dx, dz) || 0.01; if (r < q.r + 0.15) { fgSteer(dx / r, dz / r, 1); FG.inp.atk = false; return; } if (d > 0.1 && r < q.r + 0.9 && (a[0] * dx + a[1] * dz) / (r * d) < -0.55) { const s = a[0] * dz - a[1] * dx > 0 ? 1 : -1; fgSteer(dx / r * 0.35 + s * dz / r, dz / r * 0.35 - s * dx / r, 1); return; } }
}; }
function HVec54() { return [FH.vx, FH.vz]; }
// ---- he is back on his feet: no hole under them
{ const f = fgRevived; fgRevived = function () { const r = f(); for (const q of AC.z) if (D2(q.x, q.z, FH.x, FH.z) < q.r + 0.4) { q.op = false; q.t = -2.5; q.k = 0; } return r; }; }
// ---- a piece that comes off him is worth something: it lies there, then comes to you
function ptGift54(x, z, k, ws, n) {
  if (ARN.auto) return; matAdd(2, 1); const o = fgProp('pt_' + k); o.scale.setScalar(ws); const a = rnd(0, 6); FG.vis.push({ o, t: 0, T: 2.9, f: (u, t) => { const g = smooth(clamp((t - 2.1) / 0.75, 0, 1)); o.position.set(lerp(x, FH.x, g), 0.35 + 1.1 * Math.sin(g * PI) + 0.5 * g, lerp(z, FH.z, g)); o.rotation.set(0.3, a + t * (1 + 9 * g), 0.2); o.scale.setScalar(ws * (1 - 0.75 * g)); o.visible = t > 1.45; if (Math.random() < 0.4 && o.visible) fp(0, o.position.x, o.position.y, o.position.z, 0, 1.2, 0, 0.6, 0.18, 0.02, 0xffe8a8, 0xffa830); if (!o.userData.got && t > 2.8) { o.userData.got = 1; fgNum(FH.x, 2.7, FH.z, '+1 PATRON ÖZÜ', '#ffb070', 1.1); fxRing(FH.x, 1, FH.z, 0.4, 2.4, 0.3, 0xffd890); sfx('kut'); } } }); o.userData.got = 0; void n;
}
