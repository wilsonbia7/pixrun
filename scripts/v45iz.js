/* ===================== V45 · TRAILS, PICKUPS AND OUTFITS IN THE SAME HAND =====================
   Every trail leaves things of its own shape (IZ45: 13 rows, three small pictures of 24 and one of 48 each, art/v45/iz45.py); the power-ups on the
   road are solid pieces built like the gear (pu:<type>, art/v45/kosu45.py), their pictures stand on the run screen (KO45); on the pages the painted
   hero wears hat, mantle, cuffs and boots of the outfit (MG45, art/v45/menugiy45.py). ASSET SLOT (trails, pickups) ===== */
const IZ = { im: null, me: null, n: 0, MAX: 150, K: ['kivilcim', 'yaprak', 'kum', 'kar', 'kul', 'atesbocegi', 'gul', 'kristal', 'golge', 'anka', 'altin', 'kut', 'kaf'], glow: { kivilcim: 1, atesbocegi: 1, altin: 1, kut: 1, kristal: 1, kul: 1, kar: 1 } };
IZ.im = new Image(); IZ.im.src = 'data:image/webp;base64,' + IZ45;
const KO = { im: new Image() }; KO.im.src = 'data:image/webp;base64,' + KO45.i;
function izDraw(k, v, cx, cy, a) {   // v 0..2 small, 3 the big one
  const i = IZ.K.indexOf(k); if (i < 0 || !IZ.im.complete || !IZ.im.naturalWidth) return; const s = v > 2 ? 48 : 24, z = s * artU(), K = uK(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; if (a !== undefined) ctx.globalAlpha = a;
  ctx.drawImage(IZ.im, v > 2 ? 72 : 24 * v, 48 * i, s, s, Math.round((cx - z / 2) * K) / K, Math.round((cy - z / 2) * K) / K, z, z); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
function koDraw(k, cx, cy, big) {
  const i = KO45.k.indexOf(k); if (i < 0 || !KO.im.complete || !KO.im.naturalWidth) return false; const s = big ? 72 : 40, z = s * artU(), K = uK(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(KO.im, 72 * i, big ? 0 : 72, s, s, Math.round((cx - z / 2) * K) / K, Math.round((cy - z / 2) * K) / K, z, z); ctx.imageSmoothingEnabled = sm; return true;
}
function izInit() {
  if (IZ.me || !IZ.im.complete || !IZ.im.naturalWidth) return; const T = new THREE.Texture(IZ.im); T.minFilter = T.magFilter = THREE.NearestFilter; T.generateMipmaps = false; T.flipY = false; T.colorSpace = THREE.SRGBColorSpace; T.needsUpdate = true;
  const g = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshBasicMaterial({ map: T, alphaTest: 0.5, side: THREE.DoubleSide }); g.setAttribute('aC', (IZ.c = new THREE.InstancedBufferAttribute(new Float32Array(IZ.MAX * 2), 2))); IZ.c.setUsage(THREE.DynamicDrawUsage);
  m.onBeforeCompile = (sh) => { bendPatch(sh); sh.vertexShader = 'attribute vec2 aC;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (vec2(uv.x, 1.0 - uv.y) * 24.0 + aC) / vec2(120.0, 624.0);'); }; m.customProgramCacheKey = () => 'iz45';
  const o = (IZ.me = new THREE.InstancedMesh(g, m, IZ.MAX)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, _pc.setScalar(1)); o.count = 0; scene.add(o); FG_KEEP.add && FG.on && FG_KEEP.add(o);
}
function izSync() {
  izInit(); const o = IZ.me; if (!o) return; let n = 0;
  for (const p of PARTS) {
    if (p.iz === undefined || p.delay > 0 || n >= IZ.MAX) continue; const k = p.life / p.max, s = p.s * Math.min(1, k * 3.2) * Math.min(1, (1 - k) * 9 + 0.35); _pp.set(p.x, p.y, zOf(p.z)); _pq.copy(camera.quaternion).multiply(_pq32.setFromAxisAngle(_z32, p.tw)); _ps.set(s * (p.fl ? 0.35 + 0.65 * Math.abs(Math.cos(p.r + time * 5)) : 1), s, s);
    _pm.compose(_pp, _pq, _ps); o.setMatrixAt(n, _pm); o.setColorAt(n, _pc.setScalar(p.br)); IZ.c.setXY(n, 24 * p.fr, 48 * p.iz); p.tw += p.ts * (frameDt || 1 / 60); n++;
  }
  o.count = n; o.visible = n > 0; if (n) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; IZ.c.needsUpdate = true; }
}
function syncParts() { syncParts__v44(); izSync(); }
function trStep(dt) {
  const k = TR.show || SAVE.trail, T = k && trDef(k);
  if (!T || !RIG || !RIG.root) return;
  const menu = STATE === 'menu';
  if (!menu && STATE !== 'run' && STATE !== 'count') return;
  if (PL.dead || (STATE === 'run' && timeScale() < 0.5)) return;
  if (T.ground && !menu && (PL.air || PL.y > PL.ground + 0.1) && !RIDE.on) return;
  RIG.root.getWorldPosition(_trv);
  const p = { x: _trv.x, y: _trv.y - (RIDE.on ? 0 : 0.02), wz: dist - _trv.z, menu }, drift = menu ? -3.2 : 0, ix = IZ.K.indexOf(k), fall = /yaprak|gul|anka/.test(k), up = /kivilcim|kul|kum/.test(k);
  const A = (x, y, wz, vx, vy, vz, life, c, size, grav, glow) => {
    const n = PARTS.length; addPart(x, y, wz, vx, vy, vz + drift, life * 1.15, c, size, grav, glow); if (ix < 0 || PARTS.length === n) return; const q = PARTS[n];
    q.iz = ix; q.fr = Math.floor(Math.random() * 3); q.fl = fall; q.tw = up ? rnd(-0.25, 0.25) : rnd(-0.7, 0.7); q.ts = fall ? rnd(-3, 3) : k === 'kar' || k === 'kaf' ? rnd(-1.5, 1.5) : 0; q.br = IZ.glow[k] ? 1.25 : 0.94; q.s = rnd(0.19, 0.30) * (k === 'kum' ? 1.2 : 1); if (STATE === 'run') q.vz += (speed || 14) * rnd(0.45, 0.8);   // they are drawn along behind him for a while
  };
  TR.acc += dt * Math.max(16, T.rate * 1.15) * (menu ? 0.7 : 1);
  let n = 0;
  while (TR.acc > 1 && n < 6) { TR.acc -= 1; n++; T.emit(p, A); }
  if (TR.acc > 1) TR.acc = 0;
}
/* ---- the trail on the pages: the thing itself, large, and its little ones blowing away behind it ---- */
function trlBox(T, x, y, w, h, n) {
  ubx(x, y, w, h, 3, INK); pxFill(x + 1, y + 1, w - 2, h - 2, [], '#2e2238', '#15101c'); if (!T) return; const big = h > 90, u = artU(), cx = x + w * (big ? 0.52 : 0.66), cy = y + h * (big ? 0.40 : 0.5), N = big ? 9 : 5, up = /kivilcim|kul|altin|kut|golge|kristal|atesbocegi/.test(T.k) ? -1 : 1;
  ctx.save(); pxPath(ctx, x + 1, y + 1, w - 2, h - 2, 3); ctx.clip(); pxGlow(cx, cy, big ? 46 : 30, hexCss(T.cols[0]), 0.34);
  for (let i = 0; i < N; i++) { const q = ((i * 0.618 + time * 0.22) % 1 + 1) % 1, s = 12 * u, ax = big ? x + w * (0.12 + 0.78 * ((i * 0.377) % 1)) + Math.sin(q * 5 + i) * 6 : cx - 16 * u - q * w * 0.52, ay = big ? (up > 0 ? y + h * (0.55 + 0.5 * q) : y + h * (1.0 - 0.5 * q)) : cy + ((i * 0.377) % 1 - 0.5) * h * 0.5 + up * q * h * 0.22 + Math.sin(q * 6 + i) * 3; izDraw(T.k, i % 3, ax, ay, q < 0.12 ? q / 0.12 : q > 0.7 ? (1 - q) / 0.3 : 1); }
  izDraw(T.k, 3, cx, cy + Math.sin(time * 1.8 + (n || 0)) * 1.6); ctx.restore();
}
function shTrail(y, bot) {   // thirteen pictures and their names; what it is, what it costs, one button
  const L = [null, ...TRAILS]; SHOP.sel = clamp(SHOP.sel, 0, L.length - 1); const cols = 3, gp = 6, tw = (W - 16 - gp * 2) / 3, rows = Math.ceil(L.length / cols), dh = 124, th = clamp((bot - y - dh - 14) / rows - gp, 54, 88); let q = y + 2;
  L.forEach((T, i) => { const x = 8 + (i % cols) * (tw + gp), a = q + Math.floor(i / cols) * (th + gp), S = trState(T), worn = T ? SAVE.trail === T.k : !SAVE.trail, m = x + tw / 2, nm = T ? cas(T.name) : 'İz yok'; selBox(x, a, tw, th, SHOP.sel === i, 5);
    if (T) { trlBox(T, x + 3, a + 3, tw - 6, th - 24, i); if (!S.own) { ctx.fillStyle = 'rgba(12,7,16,0.45)'; ctx.fillRect(x + 4, a + 4, tw - 8, th - 26); pxBit('lock', x + 8, a + 8, '#cdb9a8'); } } else uic('ban', m, a + (th - 20) / 2, 12, '#957e6b'); if (worn) pxBit('ok', x + tw - 15, a + 8, UC.ok);
    ut(nm, m, a + th - 17, fitPx(nm, 14.5, tw - 8), worn ? UC.ok : SHOP.sel === i ? UC.hi : UC.txt, 'c'); BTNS.push({ x: x - 1, y: a - 1, w: tw + 2, h: th + 2, id: 'shSel' + i }); });
  q = bot - dh - 6; const T = L[SHOP.sel], S = trState(T), worn = T ? SAVE.trail === T.k : !SAVE.trail, bs = 108, tx = 8 + bs + 14, w2 = W - tx - 20; crd(q, dh, 'a'); if (T) trlBox(T, 14, q + 8, bs - 6, dh - 16, 0); else uic('ban', 14 + bs / 2, q + dh / 2, 22, '#775f4b'); utf(T ? cas(T.name) : 'İz yok', tx, q + 12, w2, 20, UC.hi, 'l'); const by = q + dh - 54;
  ulines(cas(S.own || S.cost ? (T ? T.d : 'KAHRAMANIN İZ BIRAKMADAN KOŞAR') : S.a ? 'Başarımla açılır: ' + S.a.d : T.d), tx, q + 35, w2, 14, UC.txt, 2);
  if (S.own) { if (worn) ut('Takılı', tx, by + 16, 17, UC.ok); else ubt(T ? 'TAK' : 'İZİ ÇIKAR', tx, by + 2, w2, 44, 'shWear', 'p', { px: 17 }); } else if (S.cost) priceB('AL', S.cost, tx, by, w2, 46, 'shBuy', SAVE.shards >= S.cost, shardIco);
}
/* ---- the power-ups on the road ---- */
const puSolid = (t) => makeModel(cached('pu:' + t), true);
function puModel__v10b(type) {
  if (type === 'kut') return kutModel();
  const grp = new THREE.Group(), spin = new THREE.Group(); spin.position.y = 0.95; grp.add(spin);
  if (type === 'jetpack') for (const k of [0, 1]) { const d = doveMesh(1.35); d.userData.k = k; spin.add(d); }
  else { const m = puSolid(type === 'shield' || type === 'sjump' ? type : 'magnet'); m.scale.setScalar(0.62); spin.add(m); }
  const beam = new THREE.Mesh(cached('v6:beam:' + type, () => puBeamGeo(PU_GLOW[type] || 0xffffff)), MAT.puBeam); beam.renderOrder = 3; grp.add(beam);
  grp.userData.spin = spin; grp.userData.type = type; return grp;
}
function kutModel() {
  const grp = new THREE.Group(), spin = new THREE.Group(); spin.position.y = 1.05; grp.add(spin); const m = puSolid('kut'); m.scale.setScalar(1.05); spin.add(m);
  const cm = new MB(); cm.glow(G.cyl8, 0x7ff0ff, 0, 2.6, 0, 0.022, 2.2, 0.022); grp.add(new THREE.Mesh(cm.done().glow, MAT.glow)); grp.userData.spin = spin; grp.userData.type = 'kut'; return grp;
}
function puAnim(dt) {   // they turn to and fro and never show the thin edge: what it is can be read all the way
  puAnim__v44(dt);
  for (const p of PUS) { if (p.taken || !p.obj || !p.obj.visible) continue; const U = p.obj.userData; if (!U.spin || U.type === 'jetpack') continue; U.spin.rotation.set(0, Math.sin(time * 1.5 + p.z) * 0.55, Math.sin(time * 2.1 + p.z) * 0.06); if (U.type === 'kut') U.spin.position.y = 1.1 + Math.sin(time * 2.2 + p.z) * 0.1; }
}
/* ---- the painted hero in the cut of an outfit ---- */
function sheetDress(t, id, fx) {
  const T = sheetDress__v44(t, id, fx), k = OUTFITS[ofShown(id) || 0].k, M = MG45[id]; if (!M || !M[k]) return T;
  const im = new Image(); im.onload = () => {
    const w = 512, h = 744, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const O = g.getImageData(0, 0, w, h).data, D = T.image.data, L = T.image.width, [hx, hy, hr] = M.p, I = []; for (let i = 0; i < w * h; i++) if (O[i * 4 + 3] > 127) I.push(i);
    for (let f = 0; f < 12; f++) { const fx0 = (f % 4) * w, fy0 = Math.floor(f / 4) * h; for (let y = 0; y < hy; y++) for (let x = hx - hr; x < hx + hr; x++) D[((fy0 + y) * L + fx0 + x) * 4 + 3] = 0; for (const i of I) { const o = ((fy0 + Math.floor(i / w)) * L + fx0 + i % w) * 4; D[o] = O[i * 4]; D[o + 1] = O[i * 4 + 1]; D[o + 2] = O[i * 4 + 2]; D[o + 3] = 254; } }
    T.needsUpdate = true; }; im.src = 'data:image/webp;base64,' + M[k]; return T;
}

/* ---- KIYAFET: four large pictures and their names under the hero ---- */
const SP45 = new Image(); SP45.src = 'data:image/webp;base64,' + SAP45;
const OFN45 = { asil: 'Doğduğu günün giysisi.', kis: 'Kürklü börk, omuzda kurt postu.', kul: 'Kukuleta, omuzda boynuzlu kafatası.', toren: 'Sivri tören börkü, altın kanatlar.' };
function hatDraw(k, cx, cy) { const i = ['kis', 'kul', 'toren'].indexOf(k), z = 72 * artU(), K = uK(); if (i < 0) { esDraw('zirh0', cx, cy, 46); return; } if (!SP45.complete || !SP45.naturalWidth) return; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(SP45, 72 * i, 0, 72, 72, Math.round((cx - z / 2) * K) / K, Math.round((cy - z / 2) * K) / K, z, z); ctx.imageSmoothingEnabled = sm; }
const WSK45 = {};
function wskDraw(S, cx, cy) {   // the hero's own blade in the colour of the look
  const im = esPic('kilic1', 72); if (!im) return; const k = S ? S.k : 'asil'; let c = WSK45[k]; if (!c) { c = document.createElement('canvas'); c.width = c.height = 72; const g = c.getContext('2d'); if (Array.isArray(im)) g.drawImage(im[0], im[1], im[2], im[3], im[4], 0, 0, 72, 72); else g.drawImage(im, 0, 0, 72, 72); if (S) { const D = g.getImageData(0, 0, 72, 72), a = D.data, h = [S.steel >> 16 & 255, S.steel >> 8 & 255, S.steel & 255], m = Math.max(...h, 1); for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 128) continue; const r = a[i], G_ = a[i + 1], b = a[i + 2]; if (r > b + 26) continue; const l = (r + G_ + b) / 765; for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, 255 * Math.pow(l, 1.05) * (h[j] / m * 0.86 + 0.14 * l) + 26 * l * l); } g.putImageData(D, 0, 0); } WSK45[k] = c; }
  const z = 72 * artU(), K = uK(), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round((cx - z / 2) * K) / K, Math.round((cy - z / 2) * K) / K, z, z); ctx.imageSmoothingEnabled = sm;
}
function shWear35(y, bot) {
  const ch = CHARS[SAVE.char || 0] || CHARS[0], id = ch.id, k = ofShown(id), me = meOn(), O = OUTFITS[k], own = ofOwned(id, k), wy = Math.round(bot - wearH()); pxFade(0, y, W, 50, '#1a0e12', 0.6, 0); pxFade(0, wy - 70, W, 70, '#1a0e12', 0, 0.92);
  { const nm = me ? SAVE.me.name || 'SENİN KAHRAMANIN' : ch.name; ut(nm, W / 2, y + 12, fitPx(nm, 21, W - 110), '#ffe9bf', 'c', true, true); } uarr(12, (y + wy) / 2 - 17, 34, -1, 'chPrev'); uarr(W - 46, (y + wy) / 2 - 17, 34, 1, 'chNext');
  hideBox(wy); kilim(wy, true); let yy = wy + 12; const cw = (W - 16 - 3 * 6) / 4, chh = H > 700 ? 98 : 84;
  if (me) { ut('Bu kahramanın giysisini sen biçersin.', W / 2, yy + 12, 15, UC.txt, 'c'); ubt('KAHRAMANI DÜZENLE', 24, yy + 40, W - 48, 48, 'creOpen', 'p', { px: 17, ic: (a, b, r) => uic('pen', a, b, r, '#3a2408') }); }
  else OUTFITS.forEach((q, i) => { const x = 8 + i * (cw + 6), mine = ofOwned(id, i), on = ofEquipped(id) === i, m = x + cw / 2, n = q.name.split(' ')[0]; selBox(x, yy, cw, chh, i === k, 6); hatDraw(q.k, m, yy + (chh - 30) / 2 + 2); utf(n, m, yy + chh - 33, cw - 6, 14.5, i === k ? UC.hi : UC.txt, 'c'); const a = yy + chh - 16; if (on) ut('Üstünde', m, a, 12.5, UC.ok, 'c'); else if (mine) ut('Senin', m, a, 12.5, UC.mut, 'c'); else if (q.cost) { const t = fmtInt(q.cost), w_ = uiW(t, 12.5) + 15; coinPic(m - w_ / 2, a - 1.6, 12.5); ut(t, m - w_ / 2 + 15, a, 12.5, SAVE.coins >= q.cost ? '#ffe2a4' : UC.bad); } BTNS.push({ x, y: yy, w: cw, h: chh, id: 'ofSel' + i }); });
  yy += chh + 8; if (!me) { const b = !own && O.cost, m = yy + 20; ulines(OFN45[O.k] || O.d || '', 14, m - (b ? 14 : 6), W - (b ? 160 : 28), 14.5, UC.txt, b ? 2 : 1); if (b) priceB('SATIN AL', O.cost, W - 138, m - 21, 130, 42, 'ofBuy', SAVE.coins >= O.cost); } yy += 46;
  usec('SİLAHIN GÖRÜNÜŞÜ', 12, yy, W - 24); yy += 16; const L = [null, ...WSKIN], bw = (W - 16 - 5 * (L.length - 1)) / L.length, wh = Math.min(74, bot - yy - 7); L.forEach((S, i) => { const x = 8 + i * (bw + 5), on = (S ? S.k : '') === SAVE.wskin, mine = wsOwn(S && S.k), m = x + bw / 2; selBox(x, yy, bw, wh, on, 5); ctx.save(); pxPath(ctx, x + 2, yy + 2, bw - 4, wh - 4, 4); ctx.clip(); wskDraw(S, m, yy + (wh - 16) / 2); ctx.restore();
    const a = yy + wh - 16; if (on) ut('Takılı', m, a, 12.5, UC.ok, 'c'); else if (mine) ut(S ? cas(S.n.split(' ').pop()) : 'Asıl', m, a, 12.5, UC.mut, 'c'); else { const w_ = uiW(String(S.cost), 12.5) + 13; shardIco(m - w_ / 2, a); ut(String(S.cost), m - w_ / 2 + 13, a, 12.5, SAVE.shards >= S.cost ? '#d8ccff' : UC.bad); } BTNS.push({ x, y: yy, w: bw, h: wh, id: 'wsk' + i }); });
}
/* ---- the red tails lie under a cape: they are put away while he wears one ---- */
function scarfStep(dt) { const off = !!(RIG && RIG.h3 && RIG.wn && RIG.wn.bez); for (const T of SCARF.tails) { if (off) T.me.visible = false; else if (SCARF.off45) { T.me.visible = true; T.ok = false; } } SCARF.off45 = off; if (off) { plumeStep(dt); return; } scarfStep__v44(dt); }

const KUTB = new Image(); KUTB.src = 'data:image/webp;base64,' + KO45.b;
function shKut35(y, bot) {   // the drop itself, large; what it does in one line
  const h = Math.min(bot - y - 10, 330), q = bot - h - 6, z = 142 * artU(), K = uK(), cy = q + 24 + z / 2 + Math.sin(time * 1.6) * 2; hideBox(q); crd(q, h, 'a'); ut('Çantanda ' + (SAVE.kut || 0), W - 22, q + 16, 15, UC.txt, 'r'); pxGlow(W / 2, cy, 84, '#7fe6ff', 0.34);
  if (KUTB.complete && KUTB.naturalWidth) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(KUTB, Math.round((W / 2 - z / 2) * K) / K, Math.round((cy - z / 2) * K) / K, z, z); ctx.imageSmoothingEnabled = sm; }
  let yy = q + 34 + z; ut('KUT TILSIMI', W / 2, yy, 24, '#ffe9bf', 'c', false, true); yy += 31; for (const l of wrp('Düştüğünde seni yolda bir kez daha ayağa kaldırır.', 16, W - 56)) { ut(l, W / 2, yy, 16, UC.txt, 'c'); yy += 20; } if (SAVE.testRev && yy + 18 < q + h - 62) ut('Geliştirme sürümü: canlanma sınırsız', W / 2, yy + 3, 13, UC.mut, 'c');
  priceB('1 KUT AL', KUT_PRICE, 18, q + h - 62, W - 36, 50, 'shKut', SAVE.coins >= KUT_PRICE);
}
