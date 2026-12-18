/* ===== V18-A · İNSAN YOLDAŞLAR VE YOLDAŞ TAKILARI
   Five people join the companions (PETS kind 'human'): built with the hero builder itself (buildMe through a passing CHARS entry,
   humanModel), they run beside the hero in his stride (ghPose copies the rig) and each does one job of his own: ALP ERTEN shoots
   the nearest breakable piece, KAM ANA mends, KALKANCI TOYGAR takes a crash on his shield, ÇERİ BAŞI KAYA spears the lane ahead,
   İZCİ AYBİKE stuns the chaser's attacks.
   Companion trinkets: three slots of their own (PSLOTS, SAVE.peq) worn on the YOLDAŞLAR page, twelve items (three families, four
   rarities) from the TILSIM SANDIĞI and the gold chests: KUT BAĞI makes the companion's power stronger or more often (petK),
   NAZARLIK armour, ÇINGIRAK gold and XP. They work only while a companion runs beside the hero. ===== */
const PSLOTS = [{ k: 'ybag', n: 'KUT BAĞI' }, { k: 'ynazar', n: 'NAZARLIK' }, { k: 'ycin', n: 'ÇINGIRAK' }];
// the item tables answer for these slots too (names in the chest, the detail lines)
SLOTS.find = function (f) { return Array.prototype.find.call(this, f) || Array.prototype.find.call(PSLOTS, f); };
const PITEM_DEF = {
  ybag: ['YÜN BAĞ', 'KIL BAĞ', 'KURT BAĞI', 'TENGRİ BAĞI'],
  ynazar: ['MAVİ BONCUK', 'GÖZ BONCUĞU', 'KARA NAZARLIK', 'UMAY NAZARI'],
  ycin: ['BAKIR ÇINGIRAK', 'TUNÇ ÇINGIRAK', 'GÜMÜŞ ÇAN', 'ALTIN ÇAN']
};
for (const fk in PITEM_DEF) for (let r = 0; r < 4; r++) { const it = { id: fk + r, fam: fk, slot: fk, r, n: PITEM_DEF[fk][r], ef: [] }; ITEMS.push(it); ITEM[it.id] = it; }
CHEST.find((C) => C.k === 'tilsim').fams.push('ybag', 'ynazar', 'ycin');
Object.assign(SAVE, { peq: {} });
function peqFix() {
  if (!SAVE.peq || typeof SAVE.peq !== 'object' || Array.isArray(SAVE.peq)) SAVE.peq = {};
  for (const s in SAVE.peq) { const it = ITEM[SAVE.peq[s]]; if (!it || it.slot !== s || !invHas(it.id)) delete SAVE.peq[s]; }
}
function peqItem(k) { const id = SAVE.peq && SAVE.peq[k]; return id && invHas(id) ? ITEM[id] : null; }
const peqS = (k) => { const it = peqItem(k); return it && SAVE.pet ? RAR[it.r].s * lvK(it.id) : 0; };
// the companion's power: ×1 to ×~1.5 with a KUT BAĞI
function petK() { return 1 + 0.08 * peqS('ybag'); }

/* ---- the five ---- */
const HU = {
  erten: { cfg: { skin: 3, eye: 0, hair: 5, hairC: 0, beard: 6, mous: 2, h: 3, w: 1, pal: 5, paint: 0, acc: 3 }, gear: { migfer: -1, zirh: 0, pelerin: -1, eldiven: 0, bot: 0 }, sword: false,
    torso: (m) => { m.box(0x5a3418, 0.07, 0.22, 0.13, 0.07, 0.3, 0.07, 0, 0, -0.35); for (let i = 0; i < 4; i++) m.box(0xe8e2d0, 0.04 + i * 0.022, 0.39 + i * 0.008, 0.13, 0.012, 0.08, 0.012, 0, 0, -0.35); for (let i = 0; i < 9; i++) m.box(0x6a4426, -0.12 + Math.sin(i / 8 * PI) * 0.05, 0.05 + i * 0.05, 0.15 + Math.sin(i / 8 * PI) * 0.04, 0.02, 0.06, 0.02); } },
  kamana: { cfg: { skin: 2, eye: 2, hair: 2, hairC: 6, beard: 0, mous: 0, h: 1, w: 1, pal: 4, paint: 3, acc: 5 }, gear: { migfer: -1, zirh: -1, pelerin: -1, eldiven: -1, bot: -1 }, sword: false,
    face: { blush: 0xd8806a, lip: 0x8a3a34, brow: 0xc8c4bc },
    head: (m) => { m.geo(G.sphHi, 0x6a4a30, 0, 0.25, 0.01, 0.15, 0.08, 0.15, 0, 0, 0, 0, true); m.geo(G.torus, 0xe8dcc0, 0, 0.21, 0, 0.15, 0.16, 0.04, PI / 2, 0, 0, 0.2); for (let k = 0; k < 5; k++) m.box(k % 2 ? 0xc8242c : 0x2e5a7a, -0.08 + k * 0.04, 0.12, -0.15, 0.012, 0.1, 0.006); },   // a fur cap, a felt band, the ribbons of a kam
    torso: (m) => { for (let k = 0; k < 10; k++) m.box(k % 3 ? 0xd8b04a : 0xc8c4bc, -0.13 + k * 0.03, 0.06, -0.14 + Math.abs(k - 4.5) * 0.004, 0.008, 0.08, 0.006); m.cyl(12, 0xd8c8a0, 0.02, 0.24, 0.16, 0.13, 0.04, PI / 2, 0, 0); m.cyl(12, 0x6a4426, 0.02, 0.24, 0.18, 0.135, 0.01, PI / 2, 0, 0); } },   // the iron pendants, the drum on her back
  toygar: { cfg: { skin: 4, eye: 1, hair: 1, hairC: 2, beard: 3, mous: 4, h: 4, w: 4, pal: 1, paint: 0, acc: 0 }, gear: { migfer: 1, zirh: 2, pelerin: -1, eldiven: 1, bot: 1 }, sword: true,
    torso: (m) => { m.cyl(16, 0x6a4426, 0, 0.26, 0.17, 0.24, 0.04, PI / 2, 0, 0); m.cyl(16, 0xb8902a, 0, 0.26, 0.195, 0.07, 0.03, PI / 2, 0, 0); m.geo(G.torus, 0x8a8f96, 0, 0.26, 0.19, 0.24, 0.24, 0.05, 0, 0, 0, 0.12); } },   // the round shield on his back
  ceri: { cfg: { skin: 5, eye: 0, hair: 4, hairC: 1, beard: 1, mous: 3, h: 3, w: 3, pal: 2, paint: 1, acc: 0 }, gear: { migfer: 0, zirh: 1, pelerin: 0, eldiven: -1, bot: 0 }, sword: true,
    torso: (m) => { m.cyl(6, 0x5a3a22, 0.1, 0.35, 0.15, 0.018, 1.5, 0, 0, 0.12); m.cone(6, 0xc8d0da, 0.01, 1.12, 0.15, 0.035, 0.14, 0, 0, 0.12); m.box(0xc8242c, 0.02, 1.0, 0.15, 0.04, 0.08, 0.01, 0, 0, 0.12); } },   // the spear slung on his back with a red pennant
  aybike: { cfg: { skin: 1, eye: 3, hair: 3, hairC: 3, beard: 0, mous: 0, h: 2, w: 1, pal: 6, paint: 2, acc: 4 }, gear: { migfer: -1, zirh: 0, pelerin: 1, eldiven: 0, bot: 0 }, sword: false,
    face: { blush: 0xd8806a, lip: 0xa83a34 },
    torso: (m) => { m.box(0x3a2418, -0.11, 0.0, -0.1, 0.06, 0.07, 0.03); for (let i = 0; i < 3; i++) m.sph(0x8a8070, -0.11 + (i - 1) * 0.02, -0.04, -0.12, 0.012, 0.012, 0.012); } }   // a pouch of sling stones
};
PETS.push(
  { id: 'erten', n: 'ALP ERTEN', k: 'OKÇU', kind: 'human', cost: 6000, pw: 'HER 6 SN 25 M İÇİNDEKİ EN YAKIN KIRILABİLİR PARÇAYI OKLA VURUR',
    st: 'SÖĞÜT YAYIYLA KUŞU UÇARKEN VURAN GENÇ OKÇU. ÜÇ ŞERİDİ DE GÖZÜYLE TUTAR, SEN BAKMADAN YOLU AÇAR.',
    m: { body: ME_PAL[5].cloak, belly: ME_PAL[5].trim } },
  { id: 'kamana', n: 'KAM ANA', k: 'KAM', kind: 'human', cost: 6000, pw: 'HER 15 SN +12 CAN, CAN TAMSA ŞERİDE ALTIN SAÇAR',
    st: 'DAVULUNU SIRTINDA TAŞIYAN YAŞLI KAM. YARANIN DİLİNİ BİLİR, BİR ŞARKIYLA KAPATIR.',
    m: { body: ME_PAL[4].cloak, belly: ME_PAL[4].trim } },
  { id: 'toygar', n: 'KALKANCI TOYGAR', k: 'KALKANCI', kind: 'human', cost: 8000, pw: '30 SN DE BİR ÇARPMAYI KALKANIYLA KARŞILAR: HASAR YOK',
    st: 'HANIN KAPISINI YİRMİ YIL TUTAN İRİ KALKANCI. ÖNÜNE NE GELİRSE GELSİN, ÖNCE KALKANINA ÇARPAR.',
    m: { body: ME_PAL[1].cloak, belly: 0xb8902a } },
  { id: 'ceri', n: 'ÇERİ BAŞI KAYA', k: 'MIZRAKÇI', kind: 'human', cost: 0, need: 'bestDist', needN: 15000, needD: 'TEK KOŞUDA 15 KM',
    pw: 'HER 8 SN ÖNÜNDEKİ 12 M DE KIRILABİLİR NE VARSA MIZRAĞIYLA DELER',
    st: 'ÇERİNİN BAŞI, SAVAŞLARIN İÇİNDEN SAĞ ÇIKAN MIZRAKÇI. UZUN YOLU KOŞANA SAYGI DUYAR, ONUNLA YÜRÜR.',
    m: { body: ME_PAL[2].cloak, belly: ME_PAL[2].trim } },
  { id: 'aybike', n: 'İZCİ AYBİKE', k: 'İZCİ', kind: 'human', cost: 0, need: 'boss', needN: 25, needD: '25 PATRONU VUR',
    pw: 'KOVALAYANIN SALDIRILARI %35 SERSEMLER, ALTIN +%10',
    st: 'SAPANIYLA KARTALIN GÖZÜNÜ ŞAŞIRTAN İZCİ KIZ. CANAVARLARIN İZİNİ SÜRER, ONLAR SALDIRMADAN ÖNCE TAŞINI ATAR.',
    m: { body: ME_PAL[6].cloak, belly: ME_PAL[6].trim } }
);
PETS.forEach((p, i) => { p.i = i; PET[p.id] = p; });
// a passing CHARS entry: the hero builder makes the person, then the palette goes back to the hero's
function humanModel(p) {
  const H = HU[p.id], keep = Object.assign({}, HERO), ci = CHARS.length;
  CHARS.push({ id: 'yol_' + p.id, name: p.n, sub: p.k, armour: false, skirt: 0.4, pal: mePal(H.cfg),
    dress(R) { buildMe(R, H.cfg, H.gear, { noSword: !H.sword, face: H.face, head: H.head, torso: H.torso }); } });
  let R; MB_LOD = false;
  try { R = buildHero__v12a(ci); } finally { CHARS.pop(); MB_LOD = true; Object.assign(HERO, keep); }
  for (const k of ['shield', 'magnet', 'pack', 'flames']) if (R[k]) R[k].visible = false;
  R.root.scale.setScalar(RIG_S * 0.95); noCull(R.root);
  const g = new THREE.Group(); g.add(R.root);
  return { g, R, kind: 'human' };
}
function petBuild() {
  const id = SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '';
  if (!id || PET[id].kind !== 'human') { petBuild__v18a(); return; }
  if (PETV.M) { scene.remove(PETV.M.g); PETV.M.g.traverse((c) => { if (c.isMesh && c.geometry) c.geometry.dispose(); }); PETV.M = null; }
  PETV.id = id; PETV.M = humanModel(PET[id]); scene.add(PETV.M.g);
  PETV.x = PL.x + 1.1; PETV.y = 0; PETV.z = 0.4;
}
function petView(dt) {
  if (PETV.id !== (SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '')) petBuild();
  const M = PETV.M;
  if (!M || M.kind !== 'human') { petView__v18a(dt); return; }
  const vis = STATE !== 'boot' && !(PL.dead && STATE === 'over') && !!RIG;
  M.g.visible = vis; if (!vis) return;
  PETV.t += dt;
  const run = STATE === 'run' || STATE === 'count', menu = STATE === 'menu';
  const want = PL.lane >= 1 ? -1 : PL.lane <= -1 ? 1 : PETV.side; PETV.side = want;
  const tx = menu ? PL.x - 1.0 : PL.x + want * 1.25, tz = run ? 0.35 : 0.3, ty = PL.y > 2.5 ? PL.y : Math.max(0, PL.y || 0);
  PETV.x += (tx - PETV.x) * Math.min(1, dt * 6); PETV.z += (tz - PETV.z) * Math.min(1, dt * 6); PETV.y += (ty - PETV.y) * Math.min(1, dt * 10);
  ghPose(M.R, PL.air);
  M.g.position.set(PETV.x, PETV.y, PETV.z);
}
function petIcon(p, x, y, sc) {
  if (p.kind !== 'human') { petIcon__v18a(p, x, y, sc); return; }
  const H = HU[p.id], sk = ME_SKIN[H.cfg.skin][0], hc = ME_HAIRC[H.cfg.hairC][1];
  ctx.fillStyle = hexCss(sk); ctx.fillRect(x + 6 * sc, y + 1 * sc, 4 * sc, 4 * sc);
  ctx.fillStyle = hexCss(hc); ctx.fillRect(x + 6 * sc, y + 0 * sc, 4 * sc, 1 * sc);
  ctx.fillStyle = hexCss(p.m.body); ctx.fillRect(x + 5 * sc, y + 5 * sc, 6 * sc, 5 * sc); ctx.fillRect(x + 4 * sc, y + 5 * sc, 1 * sc, 4 * sc); ctx.fillRect(x + 11 * sc, y + 5 * sc, 1 * sc, 4 * sc);
  ctx.fillStyle = hexCss(p.m.belly); ctx.fillRect(x + 5 * sc, y + 8 * sc, 6 * sc, 1 * sc);
  ctx.fillStyle = hexCss(ME_PAL[H.cfg.pal].pants); ctx.fillRect(x + 5 * sc, y + 10 * sc, 2 * sc, 4 * sc); ctx.fillRect(x + 9 * sc, y + 10 * sc, 2 * sc, 4 * sc);
}

/* ---- their jobs, and the trinkets' numbers ---- */
Object.assign(PETR, { huT: 3, shT: 0 });
function resetRun() { resetRun__v18a(); PETR.huT = 3; PETR.shT = 0; }
function huShot(o, col) {   // a line of light from the companion to the piece, then the break
  const x0 = PETV.x, y0 = (PETV.y || 0) + 1.3, z0 = dist - PETV.z, tx = laneX(o.lane), tz = (o.z1 + o.z2) / 2;
  for (let i = 0; i < 10; i++) { const k = i / 10; addPart(lerp(x0, tx, k), lerp(y0, 1.0, k), lerp(z0, tz, k), 0, 0, 0, 0.16 + k * 0.08, col[i % col.length], 0.05, 0, true, k * 0.08); }
  STK.pend.push({ o, t: 0.1 + Math.max(0, o.z1 - dist) / 80, perf: false, side: o.lane !== PL.lane });
}
function petTick(dt) {
  petTick__v18a(dt);
  if (STATE !== 'run' || PL.dead || !SAVE.pet) return;
  const k = petK();
  // a KUT BAĞI hurries the beasts too
  if (k > 1) {
    if (petOn('geyik') && HP.v > 0 && HP.v < HP.max) HP.v = Math.min(HP.max, HP.v + dt * 1.2 * (k - 1));
    if (petOn('bori') && !PETR.wolf) PETR.wolfT -= dt * (k - 1);
  }
  if (PETR.shT > 0) PETR.shT -= dt;
  if (FIN.ph === 'win' || FIN.ph === 'strike') return;
  if (petOn('erten') && (PETR.huT -= dt * k) <= 0) {
    let best = null; for (const o of OBS) { if (o.gone || !stkCan(o) || STK.pend.some((p) => p.o === o)) continue; const a = o.z1 - dist; if (a > 3 && a < 25 && (!best || o.z1 < best.z1)) best = o; }
    if (best) { PETR.huT = 6; huShot(best, [0xe8e2d0, 0xfff0c0, 0xd8b04a]); sfx('whoosh'); floatText('ERTEN!', W / 2, H * 0.32, 0.8, 0.7); } else PETR.huT = 0.3;
  }
  if (petOn('kamana') && (PETR.huT -= dt * k) <= 0) {
    PETR.huT = 15;
    if (HP.v < HP.max) { HP.v = Math.min(HP.max, HP.v + 12); HPFX.g = Math.max(HPFX.g, 0.4); floatText('KAM ANA +12', W / 2, H * 0.32, 0.8, 0.9); sfx('kut'); }
    else { for (let i = 0; i < 6; i++) addCoin(PL.lane, dist + 18 + i * 2, 0.7); floatText('KAM ANA: ALTIN YOLU', W / 2, H * 0.32, 0.8, 0.9); }
    sparks(PETV.x, 1.4, dist - PETV.z, 14, [0xffe08a, 0xfff6d0, 0xd8b04a], 3, 0.6, 0.08, -0.3);
  }
  if (petOn('ceri') && (PETR.huT -= dt * k) <= 0) {
    PETR.huT = 8;
    const n = pwBreak([PL.lane], -0.3, 12, '', [0xc8d0da, 0xffffff, 0xc8242c]);
    if (n) { floatText('KAYA!', W / 2, H * 0.32, 0.8, 0.7); sfx('swing'); } else PETR.huT = 0.4;
  }
}
function hpCrash(hit, o) {
  if (petOn('toygar') && STATE === 'run' && hit !== 'fall' && PETR.shT <= 0) {
    PETR.shT = 30 / petK(); PL.inv = Math.max(PL.inv, 1.3); PL.slow = 0.4;
    if (o && (o.type === 'low' || o.type === 'high' || o.type === 'small')) { o.gone = true; if (o.obj) burst(o); }
    sparks(PL.x, PL.y + 1.0, dist - 0.3, 18, [0xb8902a, 0xd8c8a8, 0xffffff], 5, 0.5, 0.09, 1); sfx('boulder'); addShake(4);
    floatText('TOYGAR KALKANI!', W / 2, H * 0.38, 1, 0.9);
    return true;
  }
  return hpCrash__v18a(hit, o);
}
function chPlace(level) {
  if (petOn('aybike') && Math.random() < Math.min(0.7, 0.35 * petK())) { floatText(chaserName() + ' SERSEMLEDİ · AYBİKE', W / 2, H * 0.3, 0.9, 1.2); return true; }
  return chPlace__v18a(level);
}
function eqCalc() {
  eqCalc__v18a();
  const S = EQS, k = petK() - 1;
  if (SAVE.pet) {
    if (k > 0) {   // the beasts' own numbers grow with the KUT BAĞI
      if (petOn('ayi')) S.def += 20 * k;
      if (petOn('bars')) S.cd += 20 * k;
      if (petOn('tay')) S.pu += 25 * k;
      if (petOn('kuzgun')) S.gold += 15 * k;
      if (petOn('kugu')) S.hp += Math.round(30 * k);
    }
    if (petOn('aybike')) S.gold += 10 * petK();
    S.def += 2 * peqS('ynazar');
    S.gold += 3 * peqS('ycin');
  }
  S.def = Math.min(60, S.def); S.cd = Math.min(45, S.cd); S.hp = Math.round(S.hp);
  HP.max = 100 + S.hp; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') HP.v = HP.max; else HP.v = Math.min(HP.v, HP.max);
  applyUpgrades();
  return S;
}
function xpGain(n) { const k = n > 0 ? 1 + (4 * peqS('ycin') + (petOn('tilki') ? 25 * (petK() - 1) : 0)) / 100 : 1; xpGain__v18a(k > 1 ? Math.round(n * k) : n); }
function stkHit(o, perf) {
  const g = o.gone; stkHit__v18a(o, perf);
  if (!g && o.gone && STATE === 'run' && petOn('baykus') && petK() > 1 && Math.random() < 2 / 80 * (petK() - 1)) keyDrop('BAYKUŞ');
}
function loadSave() { loadSave__v18a(); peqFix(); eqCalc(); }
// the trinkets' lines and icons
function itemLines(it) {
  if (!PITEM_DEF[it.fam]) return itemLines__v18a(it);
  const s = RAR[it.r].s * lvK(it.id), L = [];
  if (it.fam === 'ybag') L.push('YOLDAŞIN GÜCÜ +%' + Math.round(8 * s) + ' (DAHA SIK, DAHA GÜÇLÜ)');
  if (it.fam === 'ynazar') L.push('ZIRH +%' + Math.round(2 * s));
  if (it.fam === 'ycin') L.push('ALTIN +%' + Math.round(3 * s) + '  XP +%' + Math.round(4 * s));
  L.push('YOLDAŞ TAKISI: YALNIZ YANINDA BİR YOLDAŞ VARKEN İŞLER');
  return L;
}
function itemIcon(it, x, y, sc) {
  if (!PITEM_DEF[it.fam]) { itemIcon__v18a(it, x, y, sc); return; }
  sc = sc || 1; const Q = RAR[it.r], P = (px, py, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + px * sc, y + py * sc, w * sc, h * sc); };
  const tr = '#' + Q.trim.toString(16).padStart(6, '0'), st = '#' + Q.steel.toString(16).padStart(6, '0');
  if (it.fam === 'ybag') { for (let i = 0; i < 12; i++) P(2 + i, 7 + Math.round(Math.sin(i / 1.8) * 2), 1, 2, i % 3 ? '#c8242c' : '#e8dcc0'); P(6, 5, 4, 6, tr); P(7, 6, 2, 4, it.r >= 2 ? '#ffe08a' : st); }
  else if (it.fam === 'ynazar') { P(4, 4, 8, 8, '#2a4a9a'); P(5, 3, 6, 10, '#2a4a9a'); P(3, 5, 10, 6, '#2a4a9a'); P(5, 5, 6, 6, '#f2ece0'); P(6, 6, 4, 4, '#5a9ad8'); P(7, 7, 2, 2, '#14121a'); P(7, 1, 2, 2, tr); }
  else { P(7, 1, 2, 3, '#5a3418'); P(5, 4, 6, 2, tr); P(4, 6, 8, 5, st); P(3, 11, 10, 2, tr); P(7, 13, 2, 2, '#5a3418'); }
}

/* ---- YOLDAŞLAR: the trinket slots under the companion's card; a tap puts on the next one owned (and then none) ---- */
function drawPetPage() {
  drawPetPage__v18a();
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 540), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  const ty = y + h - 88, bw = Math.floor((w - 20 - 8) / 3);
  drawText('YOLDAŞ TAKILARI', x + 12, ty, 15, 1, 'left');
  drawText(SAVE.pet ? 'DOKUN: DEĞİŞTİR' : 'BİR YOLDAŞ AL, SONRA TAK', x + w - 12, ty, 4, 1, 'right');
  PSLOTS.forEach((s, i) => {
    const bx = x + 10 + i * (bw + 4), by = ty + 11, it = peqItem(s.k), n = ITEMS.filter((q) => q.slot === s.k && invHas(q.id)).length;
    if (it) rarFrame(bx, by, bw, 34, it.r, false); else { R(ctx, bx, by, bw, 34, 8); R(ctx, bx + 1, by + 1, bw - 2, 32, 18); }
    if (it) itemIcon(it, bx + 4, by + 9, 1); else { ctx.globalAlpha = 0.3; itemIcon({ fam: s.k, r: 0 }, bx + 4, by + 9, 1); ctx.globalAlpha = 1; }
    drawText(it ? it.n.split(' ').slice(-2).join(' ').slice(0, Math.floor((bw - 26) / 6)) : s.n, bx + 23, by + 7, it ? RAR[it.r].tone : 4, 1, 'left');
    const ln = it ? itemLines(it)[0] : (n ? n + ' TANE SENDE' : 'SANDIKTAN ÇIKAR');
    drawText(ln.replace('YOLDAŞIN GÜCÜ', 'GÜÇ').replace(' (DAHA SIK, DAHA GÜÇLÜ)', '').slice(0, Math.floor((bw - 26) / 6)), bx + 23, by + 19, it ? 15 : 4, 1, 'left');
    BTNS.push({ x: bx, y: by, w: bw, h: 34, id: 'peq' + i });
  });
}
function peqNext(i) {
  const s = PSLOTS[i], L = ITEMS.filter((q) => q.slot === s.k && invHas(q.id)).sort((a, b) => b.r - a.r);
  if (!L.length) { ptMsg('TILSIM SANDIĞINDAN ÇIKAR'); sfx('deny'); return; }
  const cur = L.findIndex((q) => q.id === SAVE.peq[s.k]), nx = cur + 1 < L.length ? L[cur + 1] : null;
  if (nx) { SAVE.peq[s.k] = nx.id; ptMsg(nx.n + ' TAKILDI'); sfx('equip'); } else { delete SAVE.peq[s.k]; ptMsg(s.n + ' ÇIKARILDI'); sfx('click'); }
  writeSave(); eqCalc();
}
function onButton(id) {
  if (/^peq\d$/.test(id)) { peqNext(+id.slice(3)); return; }
  onButton__v18a(id);
}
