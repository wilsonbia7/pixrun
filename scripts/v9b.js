/* ===== V9-B · KIYAFETLER, İZLER and the PAZAR =====
   Outfits: every character has four: ASIL (its own colours), KIŞ and KÜL (bought with gold) and TÖREN (earned: 2 km in one run with
   that character, the achievement in V9-A). An outfit is a recolouring of the very same model: while the hero is built every part's
   colour goes through RECOL (patched into P()), which sorts it into a role by hue/saturation/lightness (cloth, dark leather, white
   cloth, metal, gold trim, near-black) and gives it the outfit's colour for that role; skin (the SK table and the faces' own skins),
   the faces themselves (faceParts is built with RECOL off) and near-black stay as they are. The kaftan skirt's vertex colours get
   the same treatment. In the menu the row over the character's name pages through the four; a locked one is shown on the hero
   (a preview) with its price or the achievement that opens it, and the run always starts in the equipped one.
   Trails: thirteen, worn by every character, emitted as the game's own particles at the hero's feet/body (they stay in the world
   and fall behind while running; in the menu they drift towards the camera). Eight are bought with star shards, five come from
   achievements. PAZAR (menu, beside GÖREVLER): two tabs, İZLER and KUT TILSIMI (a Kut for a fixed 1.000 gold, no limit).
   SAVE.outfit { charId: index }, SAVE.owned ['charId:index'], SAVE.trail (key or ''), SAVE.trails [keys].
   ASSET SLOT (outfits, trails, shop): OUTFITS, OF_FX, TRAILS (emit), trIcon(), drawShopPage() ===== */
Object.assign(SAVE, { outfit: {}, owned: [], trail: '', trails: [] });
const OUTFITS = [
  { k: 'asil', name: 'ASIL' },
  { k: 'kis', name: 'KIŞ', cost: 1000 },
  { k: 'kul', name: 'KÜL', cost: 2500 },
  { k: 'toren', name: 'TÖREN', ach: true }
];
const KUT_PRICE = 1000;
function ofFix() {
  if (!SAVE.outfit || typeof SAVE.outfit !== 'object' || Array.isArray(SAVE.outfit)) SAVE.outfit = {};
  if (!Array.isArray(SAVE.owned)) SAVE.owned = [];
  SAVE.owned = SAVE.owned.filter((s) => typeof s === 'string');
  if (!Array.isArray(SAVE.trails)) SAVE.trails = [];
  SAVE.trails = SAVE.trails.filter((k) => TRAILS.some((t) => t.k === k));
  if (typeof SAVE.trail !== 'string' || (SAVE.trail && !SAVE.trails.includes(SAVE.trail))) SAVE.trail = '';
  // an achievement earned before this version still opens its outfit / trail
  for (const id of SAVE.ach) { const a = ACH.find((x) => x.id === id), rw = a && a.rw; if (!rw) continue; if (rw.outfit) ofGive(rw.outfit[0], rw.outfit[1], true); if (rw.trail) trGive(rw.trail, true); }
}
function loadSave() { loadSave__v9b(); ofFix(); }

/* ---- the recolouring ---- */
const OF = { view: {}, msg: '', msgT: 0, flashT: 0 };
const OF_KEEP = new Set([0xf2ece0, 0x7a5440, 0x5a3c2c, 0xb88664, 0x966648, 0xc8906a, 0xa87050, 0xd8a27c, 0xb8805c]);
for (const k in SK) for (const c of SK[k]) OF_KEEP.add(c);
for (const k of ['skin', 'skinD', 'wrap', 'wrapD']) OF_KEEP.add(HERO_BASE[k]);
const _ofc = new THREE.Color(), _ofh = { h: 0, s: 0, l: 0 };
function ofRole(h, s, l) {
  if (l < 0.1) return 'dark';
  if (s < 0.16) return l > 0.8 ? 'white' : 'metal';
  if (h >= 0.083 && h <= 0.16 && s > 0.45 && l > 0.38) return 'trim';
  return l < 0.24 ? 'leather' : 'cloth';
}
const wrap1 = (h) => ((h % 1) + 1) % 1;
// per outfit, per role: (h, s, l) -> [h, s, l]; the original hue nudges the new one a little so two-colour clothes stay two colours
const OF_FX = {
  kis: {
    cloth: (h, s, l) => [0.575 + (h - 0.5) * 0.06, 0.2 + 0.22 * s, 0.46 + 0.46 * l],
    leather: (h, s, l) => [0.6, 0.16, 0.12 + l * 0.9],
    white: (h, s, l) => [0.56, 0.32, Math.min(0.9, l + 0.02)],
    metal: (h, s, l) => [0.58, 0.16, Math.min(0.88, 0.22 + l * 0.95)],
    trim: () => [0.56, 0.18, 0.8]
  },
  kul: {
    cloth: (h, s, l) => [0.06 + (h - 0.5) * 0.03, 0.06 + 0.08 * s, 0.13 + 0.34 * l],
    leather: (h, s, l) => [0.04, 0.1, l * 0.75],
    white: (h, s, l) => [0.08, 0.04, 0.44 + (l - 0.8) * 0.5],
    metal: (h, s, l) => [0.62, 0.05, 0.1 + 0.34 * l],
    trim: (h, s, l) => [0.055, 0.62, 0.36 + (l - 0.5) * 0.3]   // burnt copper: a big gold surface (a headdress, a cuirass) must not glow
  },
  toren: {
    cloth: (h, s, l) => [wrap1(0.985 + (h - 0.5) * 0.04), 0.66, 0.2 + 0.42 * l],
    leather: (h, s, l) => [0.99, 0.42, 0.1 + l * 0.6],
    white: (h, s, l) => [0.12, 0.5, Math.min(0.84, l)],
    metal: (h, s, l) => [0.115, 0.6, 0.3 + 0.42 * l],
    trim: (h, s, l) => [0.13, 0.92, 0.62]
  }
};
function ofRecol(fx) {
  const memo = new Map();
  return (c) => {
    if (OF_KEEP.has(c)) return c;
    let o = memo.get(c); if (o !== undefined) return o;
    _ofc.setHex(c); _ofc.getHSL(_ofh);
    const r = ofRole(_ofh.h, _ofh.s, _ofh.l), f = fx[r];
    if (!f) o = c; else { const [h, s, l] = f(_ofh.h, _ofh.s, _ofh.l); _ofc.setHSL(wrap1(h), clamp(s, 0, 1), clamp(l, 0, 1)); o = _ofc.getHex(); }
    memo.set(c, o); return o;
  };
}
function ofOwned(id, k) { return k === 0 || SAVE.owned.includes(id + ':' + k); }
function ofEquipped(id) { const k = SAVE.outfit[id] | 0; return k > 0 && k < OUTFITS.length && ofOwned(id, k) ? k : 0; }
function ofShown(id) { const v = OF.view[id]; return v != null && STATE === 'menu' ? v : ofEquipped(id); }
function ofGive(id, k, quiet) { const s = id + ':' + k; if (!SAVE.owned.includes(s)) { SAVE.owned.push(s); if (!quiet) writeSave(); } }
function buildHero(ci) {
  const ch = CHARS[ci] || CHARS[0], k = ofShown(ch.id), fx = k ? OF_FX[OUTFITS[k].k] : null;
  OF.fn = fx ? ofRecol(fx) : null;
  RECOL = OF.fn;
  try { return buildHero__v9b(ci); } finally { RECOL = null; }
}
function faceParts(m, o) { const r = RECOL; RECOL = null; try { faceParts__v9b(m, o); } finally { RECOL = r; } }
function robeRepaint() {
  robeRepaint__v9b();
  const f = OF.fn; if (!f || !ROBE.g) return;
  const col = ROBE.g.attributes.color, a = col.array;
  for (let i = 0; i < a.length; i += 3) { _ofc.setRGB(a[i], a[i + 1], a[i + 2]); _ofc.setHex(f(_ofc.getHex())); a[i] = _ofc.r; a[i + 1] = _ofc.g; a[i + 2] = _ofc.b; }
  col.needsUpdate = true;
}
function ofView(d) {
  const id = (CHARS[SAVE.char || 0] || CHARS[0]).id, n = OUTFITS.length, k = (ofShown(id) + d + n) % n;
  OF.view[id] = k; OF.msgT = 0;
  const own = ofOwned(id, k); if (own) { SAVE.outfit[id] = k; writeSave(); }
  rebuildHero(); sfx(own ? 'equip' : 'click');
}
function rebuildHero() {
  const c = SAVE.char || 0;
  // switchChar rebuilds the rig (and says so with sparks); the hero keeps standing where it was
  switchChar(c);
}
function ofBuy() {
  const id = (CHARS[SAVE.char || 0] || CHARS[0]).id, k = ofShown(id), O = OUTFITS[k];
  if (ofOwned(id, k) || !O.cost) return;
  if (SAVE.coins < O.cost) { OF.msg = 'ALTIN YETMİYOR: ' + fmtInt(O.cost - SAVE.coins) + ' DAHA'; OF.msgT = 1.8; sfx('deny'); buzz(30); return; }
  SAVE.coins -= O.cost; ofGive(id, k); SAVE.outfit[id] = k; SAVE.st.outfits++; writeSave();
  OF.flashT = 0.4; OF.msg = O.name + ' KIYAFETİ SENİN'; OF.msgT = 1.6;
  sfx('buy'); buzz([20, 30, 20]); achCheck();
}
// the run always starts in the equipped outfit
function startRun() {
  const id = (CHARS[SAVE.char || 0] || CHARS[0]).id, v = OF.view[id];
  OF.view = {};
  if (v != null && v !== ofEquipped(id)) rebuildHero();
  startRun__v9b();
}

/* ---- the outfit row over the character's name ---- */
function drawCharSel() {
  drawCharSel__v9b();
  const ch = CHARS[SAVE.char || 0] || CHARS[0], id = ch.id, k = ofShown(id), O = OUTFITS[k], own = ofOwned(id, k), eq = ofEquipped(id) === k;
  const w = Math.min(W - 64, 210), h = 22, x0 = Math.round(W / 2 - w / 2), y0 = Math.round(H - 96) - h - 8;
  R(ctx, x0 + 2, y0 + 2, w, h, 8); R(ctx, x0, y0, w, h, 8); R(ctx, x0 + 1, y0 + 1, w - 2, h - 2, OF.flashT > 0 ? 19 : 14);
  if (OF.flashT > 0) OF.flashT -= frameDt || 1 / 60;
  for (let i = 0; i < OUTFITS.length; i++) R(ctx, x0 + 6 + i * 6, y0 + h - 5, 4, 2, i === k ? 9 : ofOwned(id, i) ? 15 : 5);
  drawText('KIYAFET', x0 + 6, y0 + 4, 4, 1, 'left');
  drawText(O.name, x0 + 52, y0 + 8, own ? 9 : 15, 1, 'left', 8);
  BTNS.push({ x: x0, y: y0, w, h, id: 'ofNext' });
  const bw = 80, bx = x0 + w - bw - 2, by = y0 + 2, bh = h - 4;
  if (own) {
    drawText(eq ? 'TAKILI' : 'GİY', bx + bw - 6, y0 + 8, eq ? 13 : 15, 1, 'right');
  } else if (O.cost) {
    const ok = SAVE.coins >= O.cost;
    R(ctx, bx, by, bw, bh, 8); R(ctx, bx + 1, by + 1, bw - 2, bh - 2, ok ? 10 : 18); R(ctx, bx + 1, by + bh - 3, bw - 2, 2, ok ? 17 : 14);
    drawText('AL', bx + 6, by + 6, ok ? 7 : 4, 1, 'left');
    ctx.drawImage(SPR.coin[0], bx + 22, by + 5); drawText(fmtInt(O.cost), bx + 34, by + 6, ok ? 7 : 4, 1, 'left', ok ? 8 : -1);
    BTNS.push({ x: bx, y: by, w: bw, h: bh, id: 'ofBuy' });
  } else {
    lockIco(bx + 4, by + 3);
    drawText('2 KM KOŞ', bx + 16, by + 6, 15, 1, 'left');
  }
  for (const [d, xa] of [[-1, x0 - 24], [1, x0 + w + 4]]) {
    R(ctx, xa, y0, 20, h, 8); R(ctx, xa + 1, y0 + 1, 18, h - 2, 14);
    for (let i = 0; i < 5; i++) R(ctx, d < 0 ? xa + 7 + i : xa + 12 - i, y0 + 11 - i, 1, 2 * i + 1, 15);
    BTNS.push({ x: xa, y: y0, w: 20, h, id: d < 0 ? 'ofPrev' : 'ofNext' });
  }
  if (OF.msgT > 0) { OF.msgT -= frameDt || 1 / 60; drawText(OF.msg, W / 2, y0 - 12, /YETMİYOR/.test(OF.msg) ? 12 : 9, 1, 'center', 8); }
  else if (!own && !O.cost) drawText(ch.name.length > 18 ? 'BU KARAKTERLE TEK KOŞUDA 2 KM' : ch.name + ' İLE TEK KOŞUDA 2 KM', W / 2, y0 - 12, 15, 1, 'center', 8);
}
function lockIco(x, y) { R(ctx, x + 2, y, 6, 2, 15); R(ctx, x + 1, y + 1, 2, 5, 15); R(ctx, x + 7, y + 1, 2, 5, 15); R(ctx, x, y + 5, 10, 8, 15); R(ctx, x + 4, y + 7, 2, 4, 8); }

/* ---- trails ---- */
// emit(p, A): p = the feet's world point { x, y, wz, menu }, A = addPart with the menu's drift folded in
const TRAILS = [
  { k: 'kivilcim', name: 'KIVILCIM', cost: 6, d: 'AYAKLARINDAN KIVILCIM SAÇILIR', cols: [0xffb040, 0xffe070, 0xff6a20], rate: 26,
    emit: (p, A) => A(p.x + rnd(-0.2, 0.2), p.y + 0.1, p.wz + rnd(-0.2, 0.2), rnd(-0.6, 0.6), rnd(1.5, 3), rnd(-0.5, 0.5), rnd(0.35, 0.6), pick([0xffb040, 0xffe070, 0xff6a20]), rnd(0.045, 0.07), -3, true) },
  { k: 'yaprak', name: 'YAPRAK', cost: 6, d: 'OMUZLARINDAN YAPRAK DÖKÜLÜR', cols: [0x6a8a3a, 0x8aa040, 0xc08a30, 0xa05a28], rate: 10,
    emit: (p, A) => A(p.x + rnd(-0.3, 0.3), p.y + rnd(0.9, 1.3), p.wz + rnd(-0.2, 0.2), rnd(-1, 1), rnd(-0.2, 0.4), rnd(-0.5, 0.5), rnd(0.9, 1.3), pick([0x6a8a3a, 0x8aa040, 0xc08a30, 0xa05a28]), rnd(0.06, 0.08), -1.2, false) },
  { k: 'kum', name: 'KUM', cost: 6, d: 'ADIMLARINDA KUM TOZU KALKAR', cols: [0xd8b070, 0xc09858, 0xe8c888], rate: 22, ground: true,
    emit: (p, A) => A(p.x + rnd(-0.25, 0.25), p.y + 0.06, p.wz + rnd(-0.1, 0.3), rnd(-1.2, 1.2), rnd(0.3, 1), rnd(-0.4, 0.6), rnd(0.3, 0.5), pick([0xd8b070, 0xc09858, 0xe8c888]), rnd(0.08, 0.12), -2, false) },
  { k: 'kar', name: 'KAR', cost: 8, d: 'ÇEVRENDE KAR TANELERİ UÇUŞUR', cols: [0xffffff, 0xe8f4ff, 0xcfe6ff], rate: 18,
    emit: (p, A) => A(p.x + rnd(-0.5, 0.5), p.y + rnd(0.3, 1.7), p.wz + rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(-0.6, -0.1), rnd(-0.3, 0.3), rnd(0.8, 1.2), pick([0xffffff, 0xe8f4ff, 0xcfe6ff]), rnd(0.035, 0.055), -0.5, Math.random() < 0.3) },
  { k: 'kul', name: 'KÜL', cost: 8, d: 'ARDINDA KÜL VE KOR KALIR', cols: [0x6a6a6a, 0x8a8580, 0xff5a20], rate: 18,
    emit: (p, A) => { const e = Math.random() < 0.25; A(p.x + rnd(-0.3, 0.3), p.y + rnd(0.1, 1.2), p.wz + rnd(-0.2, 0.2), rnd(-0.5, 0.5), rnd(0.2, 0.9), rnd(-0.3, 0.3), rnd(0.6, 1.0), e ? pick([0xff5a20, 0xff8a30]) : pick([0x6a6a6a, 0x8a8580, 0x4a4846]), e ? rnd(0.035, 0.05) : rnd(0.05, 0.08), e ? 0.4 : -0.4, e); } },
  { k: 'atesbocegi', name: 'ATEŞ BÖCEĞİ', cost: 10, d: 'ÇEVRENDE ATEŞ BÖCEKLERİ DOLAŞIR', cols: [0xffe070, 0xfff0a0, 0xffc850], rate: 8,
    emit: (p, A) => { const a = rnd(0, PI * 2), r = rnd(0.35, 0.7); A(p.x + Math.cos(a) * r, p.y + rnd(0.3, 1.6), p.wz + Math.sin(a) * r, rnd(-0.4, 0.4), rnd(-0.1, 0.4), rnd(-0.4, 0.4), rnd(1.1, 1.6), pick([0xffe070, 0xfff0a0, 0xffc850]), rnd(0.04, 0.055), 0.2, true); } },
  { k: 'gul', name: 'GÜL', cost: 10, d: 'ARDINDAN GÜL YAPRAKLARI SAVRULUR', cols: [0xc8242c, 0xe0405a, 0x9a1a24], rate: 12,
    emit: (p, A) => A(p.x + rnd(-0.3, 0.3), p.y + rnd(0.6, 1.4), p.wz + rnd(-0.2, 0.2), rnd(-1.1, 1.1), rnd(0, 0.6), rnd(-0.4, 0.6), rnd(1.0, 1.4), pick([0xc8242c, 0xe0405a, 0x9a1a24]), rnd(0.05, 0.07), -1, false) },
  { k: 'kristal', name: 'KRİSTAL', cost: 12, d: 'KRİSTAL KIRINTILARI PARLAR', cols: [0x7ff0ff, 0xb8a0ff, 0xffffff], rate: 14,
    emit: (p, A) => A(p.x + rnd(-0.35, 0.35), p.y + rnd(0.1, 1.4), p.wz + rnd(-0.2, 0.2), rnd(-0.8, 0.8), rnd(0.2, 1.4), rnd(-0.5, 0.5), rnd(0.45, 0.7), pick([0x7ff0ff, 0xb8a0ff, 0xffffff]), rnd(0.05, 0.08), -2, true) },
  { k: 'golge', name: 'GÖLGE', ach: 'clean', d: 'ARDINDA KARA BİR DUMAN SÜZÜLÜR', cols: [0x2a1a3a, 0x1a1024, 0x4a2a5a], rate: 20,
    emit: (p, A) => A(p.x + rnd(-0.3, 0.3), p.y + rnd(0.2, 1.3), p.wz + rnd(-0.1, 0.3), rnd(-0.3, 0.3), rnd(0.2, 0.8), rnd(-0.2, 0.3), rnd(0.5, 0.8), pick([0x2a1a3a, 0x1a1024, 0x0c0810, 0x4a2a5a]), rnd(0.1, 0.15), 0.5, false) },
  { k: 'anka', name: 'ANKA TÜYÜ', ach: 'anka10', d: 'ZÜMRÜDÜANKA\'NIN TÜYLERİ SENİ İZLER', cols: [0x2e8a5a, 0xd8a83a, 0x1e6a44], rate: 10,
    emit: (p, A) => A(p.x + rnd(-0.4, 0.4), p.y + rnd(0.8, 1.6), p.wz + rnd(-0.2, 0.2), Math.sin(time * 5) * 1.2, rnd(-0.1, 0.5), rnd(-0.4, 0.5), rnd(1.1, 1.5), pick([0x2e8a5a, 0x3aa070, 0xd8a83a, 0x1e6a44]), rnd(0.07, 0.09), -0.8, Math.random() < 0.2) },
  { k: 'altin', name: 'ALTIN IŞIK', ach: 'boss9', d: 'DOKUZ DEVİ YENENİN ALTIN IŞIĞI', cols: [0xffd23a, 0xfff0a0, 0xffb02a], rate: 24,
    emit: (p, A) => A(p.x + rnd(-0.3, 0.3), p.y + rnd(0.1, 1.5), p.wz + rnd(-0.2, 0.2), rnd(-0.4, 0.4), rnd(0.6, 1.6), rnd(-0.3, 0.3), rnd(0.5, 0.8), pick([0xffd23a, 0xfff0a0, 0xffb02a]), rnd(0.04, 0.07), -1, true) },
  { k: 'kut', name: 'KUT IŞIĞI', ach: 'mis50', d: 'GÖK TANRI\'NIN KUTU ÇEVRENDE DÖNER', cols: [0x7ff6ff, 0xffffff, 0xffd23a], rate: 20,
    emit: (p, A) => { const a = time * 7 + rnd(0, 0.4); A(p.x + Math.cos(a) * 0.45, p.y + 0.15 + ((time * 1.3) % 1.5), p.wz + Math.sin(a) * 0.45, 0, 1.4, 0, rnd(0.45, 0.65), pick([0x7ff6ff, 0xffffff, 0xffd23a]), rnd(0.04, 0.06), 0, true); } },
  { k: 'kaf', name: 'KAF YILDIZLARI', ach: 'km24', d: 'KAF DAĞI\'NIN GECESİ ARDINDAN GELİR', cols: [0x1a2a6a, 0x22347a, 0xffffff], rate: 16,
    emit: (p, A) => { const st = Math.random() < 0.35; A(p.x + rnd(-0.4, 0.4), p.y + rnd(0.2, 1.6), p.wz + rnd(-0.2, 0.3), rnd(-0.3, 0.3), rnd(-0.1, 0.3), rnd(-0.2, 0.3), rnd(0.7, 1.1), st ? 0xffffff : pick([0x1a2a6a, 0x22347a, 0x2a1a5a]), st ? rnd(0.03, 0.05) : rnd(0.08, 0.12), 0, st); } }
];
const trDef = (k) => TRAILS.find((t) => t.k === k);
function trGive(k, quiet) { if (!trDef(k) || SAVE.trails.includes(k)) return; SAVE.trails.push(k); if (!quiet) writeSave(); }
const TR = { acc: 0, prev: '', show: null };
const _trv = new THREE.Vector3();
function trStep(dt) {
  const k = TR.show || SAVE.trail, T = k && trDef(k);
  if (!T || !RIG || !RIG.root) return;
  const menu = STATE === 'menu';
  if (!menu && STATE !== 'run' && STATE !== 'count') return;
  if (PL.dead || (STATE === 'run' && timeScale() < 0.5)) return;
  if (T.ground && !menu && (PL.air || PL.y > PL.ground + 0.1) && !RIDE.on) return;
  RIG.root.getWorldPosition(_trv);
  const p = { x: _trv.x, y: _trv.y - (RIDE.on ? 0 : 0.02), wz: dist - _trv.z, menu };
  const drift = menu ? -3.2 : 0;   // in the menu the hero stands still: the trail drifts back to the camera
  const A = (x, y, wz, vx, vy, vz, life, c, size, grav, glow) => addPart(x, y, wz, vx, vy, vz + drift, life, c, size, grav, glow);
  TR.acc += dt * T.rate * (menu ? 0.8 : 1);
  let n = 0;
  while (TR.acc > 1 && n < 6) { TR.acc -= 1; n++; T.emit(p, A); }
  if (TR.acc > 1) TR.acc = 0;
}
function updateParts(dt) { if (STATE !== 'pause') trStep(dt); updateParts__v9b(dt); }

/* ---- the PAZAR page ---- */
const SHOP = { open: false, tab: 0, sel: 0, msg: '', msgT: 0, flashT: 0 };
function drawShopBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 146;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  shardIco(x + 6, y + 6); ctx.drawImage(SPR.coin[0], x + 12, y + 7);
  drawText('PAZAR', x + 26, y + 8, 9, 1, 'left');
  drawText(fmtInt(SAVE.shards), x + w - 6, y + 8, 16, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'shOpen' });
}
function hexCss(c) { return '#' + c.toString(16).padStart(6, '0'); }
// a small moving picture of a trail: its colours drifting the way it moves
function trIcon(T, x, y, w, h, on) {
  R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, on ? 6 : 14);
  if (!T) { for (let i = 0; i < 5; i++) { R(ctx, x + 4 + i, y + 4 + i, 1, 1, 5); R(ctx, x + w - 5 - i, y + 4 + i, 1, 1, 5); } return; }
  const n = 7, up = /kivilcim|kul|altin|kut|golge|kristal/.test(T.k);
  for (let i = 0; i < n; i++) {
    const ph = (time * (0.6 + (i % 3) * 0.2) + i / n) % 1, px = x + 2 + ((i * 37) % (w - 6)) + Math.round(Math.sin(time * 3 + i) * 1.5), py = up ? y + h - 3 - ph * (h - 5) : y + 2 + ph * (h - 5);
    ctx.fillStyle = hexCss(T.cols[i % T.cols.length]); const s = T.k === 'golge' || T.k === 'kum' ? 3 : 2; ctx.fillRect(Math.round(px), Math.round(py), s, s);
  }
}
function trState(T) {
  if (!T) return { own: true };
  const own = SAVE.trails.includes(T.k), a = T.ach ? ACH.find((x) => x.id === T.ach) : null;
  return { own, a, cost: T.cost };
}
function drawShopPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'shNone' });
  const w = Math.min(W - 12, 300), h = Math.min(H - 16, 470), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('PAZAR', W / 2, y + 8, 9, 2, 'center', 8);
  ctx.drawImage(SPR.coin[0], x + 10, y + 10); drawText(fmtInt(SAVE.coins), x + 22, y + 11, 9, 1, 'left');
  shardIco(x + w - 12 - textW(fmtInt(SAVE.shards), 1) - 12, y + 9); drawText(fmtInt(SAVE.shards), x + w - 12, y + 11, 16, 1, 'right');
  const tw = Math.floor((w - 24) / 2);
  chip(x + 10, y + 30, tw, 20, 'shTab0', 'İZLER', '', SHOP.tab === 0, 9);
  chip(x + 14 + tw, y + 30, tw, 20, 'shTab1', 'KUT TILSIMI', '', SHOP.tab === 1, 9);
  if (SHOP.tab === 0) drawTrailTab(x, y + 58, w, y + h - 40); else drawKutTab(x, y + 58, w, y + h - 40);
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'shClose', false);
  if (SHOP.msgT > 0) { SHOP.msgT -= frameDt || 1 / 60; drawText(SHOP.msg, W / 2, y + h + 8, /YETMİYOR/.test(SHOP.msg) ? 12 : 9, 1, 'center', 8); }
}
function drawTrailTab(x, top, w, bot) {
  const L = [null, ...TRAILS], cols = 3, gap = 4, tw = Math.floor((w - 16 - gap * (cols - 1)) / cols), th = 40;
  SHOP.sel = clamp(SHOP.sel, 0, L.length - 1);
  for (let i = 0; i < L.length; i++) {
    const T = L[i], cx = x + 8 + (i % cols) * (tw + gap), cy = top + Math.floor(i / cols) * (th + gap), S = trState(T), worn = T ? SAVE.trail === T.k : !SAVE.trail, sel = SHOP.sel === i;
    R(ctx, cx, cy, tw, th, sel ? 9 : 8); R(ctx, cx + 1, cy + 1, tw - 2, th - 2, worn ? 19 : 18); R(ctx, cx + 2, cy + 2, tw - 4, th - 4, 14);
    trIcon(T, cx + 4, cy + 4, 18, 18, worn);
    const nm = T ? T.name : 'İZ YOK';
    const nl = textW(nm, 1) <= tw - 28 ? [nm] : nm.split(' ');
    nl.slice(0, 2).forEach((l, j) => drawText(l, cx + 25, cy + 5 + j * 9, S.own ? 15 : 4, 1, 'left'));
    const sy = cy + th - 12;
    if (worn) { tick(cx + 5, sy - 1, 13); drawText('TAKILI', cx + 16, sy, 13, 1, 'left'); }
    else if (S.own) drawText(T ? 'SENİN' : '', cx + 5, sy, 15, 1, 'left');
    else if (S.cost) { shardIco(cx + 5, sy - 1); drawText(String(S.cost), cx + 15, sy, SAVE.shards >= S.cost ? 16 : 4, 1, 'left'); }
    else { lockIco(cx + 4, sy - 3); drawText('BAŞARIM', cx + 17, sy, 4, 1, 'left'); }
    BTNS.push({ x: cx, y: cy, w: tw, h: th, id: 'shSel' + i });
  }
  // the chosen one: what it is, and what can be done
  const T = L[SHOP.sel], S = trState(T), dy = top + Math.ceil(L.length / cols) * (th + gap) + 4, dh = bot - dy - 4;
  if (dh < 40) return;
  R(ctx, x + 8, dy, w - 16, dh, 8); R(ctx, x + 9, dy + 1, w - 18, dh - 2, 18);
  drawText(T ? T.name : 'İZ YOK', x + 16, dy + 6, 9, 1, 'left');
  const desc = T ? T.d : 'KARAKTERİN İZ BIRAKMADAN KOŞAR';
  wrapText(desc, w - 32, 1).slice(0, 2).forEach((l, j) => drawText(l, x + 16, dy + 17 + j * 10, 15, 1, 'left'));
  const bw = 112, bh = 22, bx = x + w - 16 - bw, by = dy + dh - bh - 6;
  const worn = T ? SAVE.trail === T.k : !SAVE.trail;
  if (S.own) { if (!worn) button(T ? 'TAK' : 'ÇIKAR', bx, by, bw, bh, 'shWear', true); else drawText('TAKILI', bx + bw / 2, by + 7, 13, 1, 'center'); }
  else if (S.cost) {
    const ok = SAVE.shards >= S.cost;
    R(ctx, bx + 2, by + 2, bw, bh, 8); R(ctx, bx, by, bw, bh, 8); R(ctx, bx + 1, by + 1, bw - 2, bh - 2, ok ? 16 : 18); R(ctx, bx + 1, by + bh - 3, bw - 2, 2, ok ? 14 : 14);
    drawText('AL', bx + 10, by + 7, ok ? 7 : 4, 1, 'left'); shardIco(bx + 30, by + 6); drawText(S.cost + ' YILDIZ', bx + 42, by + 7, ok ? 7 : 4, 1, 'left');
    BTNS.push({ x: bx, y: by, w: bw, h: bh, id: 'shBuy' });
  } else if (S.a) {
    lockIco(x + 16, by + 4);
    const [hv, n] = S.a.f();
    drawText(S.a.t, x + 30, by + 1, 11, 1, 'left'); drawText(S.a.d.length > 36 ? S.a.d.slice(0, 35) + '.' : S.a.d, x + 30, by + 11, 4, 1, 'left');
  }
}
function drawKutTab(x, top, w, bot) {
  const s = 4, bob = Math.round(Math.sin(time * 4) * 2);
  drawKut(Math.round(W / 2 - 3.5 * s), top + 10 + bob, s);
  drawText('ELİNDEKİ KUT: ' + (SAVE.kut || 0), W / 2, top + 54, 11, 1, 'center', 8);
  const lines = ['HER CANLANMA BİR KUT TILSIMI İSTER.', 'KOŞUDA DA BULUNUR, BURADAN DA ALINIR.'];
  lines.forEach((l, j) => drawText(l, W / 2, top + 74 + j * 11, 15, 1, 'center'));
  const ok = SAVE.coins >= KUT_PRICE, bw = Math.min(w - 40, 200), bh = 30, bx = Math.round(W / 2 - bw / 2), by = top + 110;
  R(ctx, bx + 2, by + 2, bw, bh, 8); R(ctx, bx, by, bw, bh, 8); R(ctx, bx + 1, by + 1, bw - 2, bh - 2, ok ? 10 : 18); R(ctx, bx + 1, by + bh - 4, bw - 2, 3, ok ? 17 : 14);
  drawText('1 KUT AL', bx + 12, by + 11, ok ? 7 : 4, 1, 'left', ok ? 8 : -1);
  ctx.drawImage(SPR.coin[0], bx + bw - 14 - textW(fmtInt(KUT_PRICE), 1) - 12, by + 10); drawText(fmtInt(KUT_PRICE), bx + bw - 12, by + 11, ok ? 7 : 4, 1, 'right', ok ? 8 : -1);
  BTNS.push({ x: bx, y: by, w: bw, h: bh, id: 'shKut' });
  if (SHOP.flashT > 0) { SHOP.flashT -= frameDt || 1 / 60; ctx.globalAlpha = clamp(SHOP.flashT / 0.4, 0, 1) * 0.6; drawKut(Math.round(W / 2 - 3.5 * s), top + 10 + bob, s); ctx.globalAlpha = 1; }
  if (SAVE.testRev) drawText('GELİŞTİRME SÜRÜMÜ: CANLANMA SINIRSIZ', W / 2, by + bh + 14, 4, 1, 'center');
}
function shopSel(i) {
  const L = [null, ...TRAILS];
  if (SHOP.sel === i) { const T = L[i], S = trState(T); if (S.own) shopWear(); }   // a second tap on an owned one wears it
  SHOP.sel = i; TR.show = L[i] ? L[i].k : null; sfx('click');
}
function shopWear() {
  const L = [null, ...TRAILS], T = L[SHOP.sel], S = trState(T); if (!S.own) return;
  SAVE.trail = T ? T.k : ''; writeSave(); sfx('equip'); buzz(20);
}
function shopBuy() {
  const L = [null, ...TRAILS], T = L[SHOP.sel]; if (!T || !T.cost || SAVE.trails.includes(T.k)) return;
  if (SAVE.shards < T.cost) { SHOP.msg = 'YILDIZ YETMİYOR: ' + (T.cost - SAVE.shards) + ' DAHA'; SHOP.msgT = 1.8; sfx('deny'); buzz(30); return; }
  SAVE.shards -= T.cost; trGive(T.k); SAVE.trail = T.k; SAVE.st.trails++; writeSave();
  SHOP.msg = T.name + ' İZİ SENİN'; SHOP.msgT = 1.6; sfx('buy'); buzz([20, 30, 20]); achCheck();
}
function shopKut() {
  if (SAVE.coins < KUT_PRICE) { SHOP.msg = 'ALTIN YETMİYOR: ' + fmtInt(KUT_PRICE - SAVE.coins) + ' DAHA'; SHOP.msgT = 1.8; sfx('deny'); buzz(30); return; }
  SAVE.coins -= KUT_PRICE; SAVE.kut = (SAVE.kut || 0) + 1; writeSave();
  SHOP.flashT = 0.4; SHOP.msg = 'KUT TILSIMI +1'; SHOP.msgT = 1.4; sfx('kut'); buzz([20, 40, 20]);
}
function shopOpen() { SHOP.open = true; SHOP.msgT = 0; const i = SAVE.trail ? TRAILS.findIndex((t) => t.k === SAVE.trail) + 1 : 0; SHOP.sel = Math.max(0, i); TR.show = null; }
function shopClose() { SHOP.open = false; TR.show = null; }
function drawMenu() {
  if (SHOP.open) { drawShopPage(); return; }
  drawMenu__v9b();
  if (!UPUI.open && !BOOK.open && !PGUI.open) drawShopBtn();
}
function onButton(id) {
  if (id === 'shNone') return;
  if (id === 'shOpen') { sfx('click'); shopOpen(); return; }
  if (id === 'shClose') { sfx('click'); shopClose(); return; }
  if (id === 'shTab0' || id === 'shTab1') { const t = +id[5]; if (SHOP.tab !== t) { SHOP.tab = t; sfx('tab'); } return; }
  if (id.startsWith('shSel')) { shopSel(+id.slice(5)); return; }
  if (id === 'shWear') { shopWear(); return; }
  if (id === 'shBuy') { shopBuy(); return; }
  if (id === 'shKut') { shopKut(); return; }
  if (id === 'ofPrev' || id === 'ofNext') { if (STATE === 'menu') ofView(id === 'ofPrev' ? -1 : 1); return; }
  if (id === 'ofBuy') { if (STATE === 'menu') ofBuy(); return; }
  onButton__v9b(id);
}
const menuBack__v9b = window.__pxMenuBack;
window.__pxMenuBack = () => { if (SHOP.open) { shopClose(); return true; } return menuBack__v9b(); };
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !SHOP.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  const k = e.key, n = TRAILS.length + 1;
  if (k === 'Escape' || k === 'Backspace') shopClose();
  else if (k === 'Tab' || k === 'ArrowUp' && SHOP.tab === 1 || k === 'ArrowDown' && SHOP.tab === 1) { SHOP.tab = 1 - SHOP.tab; sfx('tab'); }
  else if (SHOP.tab === 0 && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown')) { const d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -3 : 3; shopSel(clamp(SHOP.sel + d, 0, n - 1)); }
  else if (k === 'Enter' || k === ' ') { if (SHOP.tab === 1) shopKut(); else { const T = [null, ...TRAILS][SHOP.sel]; if (trState(T).own) shopWear(); else shopBuy(); } }
}, true);
