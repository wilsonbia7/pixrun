/* ===== V13-A · SENİN KAHRAMANIN: a hero made in the menu (skin, eyes, hair and its colour, beard, moustache, height, build,
   clothing colours, face paint or tattoo, an ornament, a name), the 17th character. Only on this hero the worn armour shows on the
   model: the helmet, the body armour, the cloak (örtü), the bracers (kolçak) and the boots, each in its rarity's look. The same
   builder makes two new ready characters: BÖRÜ ALP and UMAY KAMI. ===== */
const ME_SKIN = [[0xf0c8a8, 0xd4a488], [0xe8bc98, 0xc89a78], [0xd8a27c, 0xb8805c], [0xc8946a, 0xa47250], [0xb88664, 0x966648], [0x9a6a48, 0x7a5034], [0x7a5038, 0x5c3a28], [0x5e3c2a, 0x42281c]];
const ME_EYE = [['KARA', 0x1a120c], ['KAHVE', 0x3a2414], ['ELA', 0x6a5a2a], ['YEŞİL', 0x4a6a3a], ['MAVİ', 0x3a6aa8], ['GRİ', 0x6a7480]];
const ME_HAIR = [['KEL', null], ['KISA', 'short'], ['UZUN', 'long'], ['TOPUZ', 'topknot'], ['YATIK', 'slick'], ['ÖRGÜ', 'mongol']];
const ME_HAIRC = [['KARA', 0x161212], ['KOYU', 0x2e2018], ['KAHVE', 0x5a3a22], ['KIZIL', 0x8a3a1a], ['SARI', 0xd8b050], ['KIR', 0x8a8680], ['AK', 0xe0dcd4]];
const ME_BEARD = [['YOK', null], ['KISA', 'short'], ['DOLU', 'full'], ['GÜR', 'big'], ['ÖRGÜLÜ', 'braids'], ['SİVRİ', 'wispy'], ['KEÇİ', 'goatee']];
const ME_MOUS = [['YOK', null], ['SARKIK', 'droop'], ['İNCE', 'thin'], ['KIVRIK', 'curl'], ['GÜR', 'full']];
const ME_H = [0.92, 0.96, 1, 1.04, 1.08], ME_W = [0.9, 0.95, 1, 1.06, 1.12];
const ME_HN = ['ÇOK KISA', 'KISA', 'ORTA', 'UZUN', 'ÇOK UZUN'], ME_WN = ['ÇOK İNCE', 'İNCE', 'ORTA', 'İRİ', 'ÇOK İRİ'];
const ME_PAL = [
  { n: 'BOZKIR', cloak: 0x8a5a34, cloak2: 0x7a4e2c, cloakD: 0x5e3a20, pants: 0x3a2e26, trim: 0xd4a548, belt: 0x3a2418, boot: 0x2a1e18 },
  { n: 'KIZIL', cloak: 0x9a2a26, cloak2: 0x8a2420, cloakD: 0x6a1a18, pants: 0x2e2622, trim: 0xd8b04a, belt: 0x2a1a12, boot: 0x241a14 },
  { n: 'GÖK', cloak: 0x2e5a7a, cloak2: 0x264c68, cloakD: 0x1c3a52, pants: 0x2e2a2a, trim: 0xd8c08a, belt: 0x2a1e18, boot: 0x221814 },
  { n: 'KARA', cloak: 0x2a2630, cloak2: 0x24202a, cloakD: 0x18141e, pants: 0x1e1a20, trim: 0xb8902a, belt: 0x141012, boot: 0x141012 },
  { n: 'AK', cloak: 0xe8e0cc, cloak2: 0xd8cfb8, cloakD: 0xbfb498, pants: 0x5a4a3a, trim: 0xc8242c, belt: 0x5a3a22, boot: 0x3a2a20 },
  { n: 'ORMAN', cloak: 0x3e5a34, cloak2: 0x34502c, cloakD: 0x263c20, pants: 0x3a3026, trim: 0xc8a050, belt: 0x3a2418, boot: 0x2a1e18 },
  { n: 'TOPRAK', cloak: 0xa8804e, cloak2: 0x987244, cloakD: 0x785834, pants: 0x4a3a2e, trim: 0x8a2a2a, belt: 0x3a2418, boot: 0x2e2018 },
  { n: 'MOR', cloak: 0x5a3a6a, cloak2: 0x4e325c, cloakD: 0x3a2444, pants: 0x2a2230, trim: 0xd8b04a, belt: 0x2a1a22, boot: 0x1e1620 }
];
const ME_PAINT = ['YOK', 'SAVAŞ BOYASI', 'KARA SÜRME', 'MAVİ DÖVME', 'ALTIN İŞARET', 'KÜL BOYASI'];
const ME_ACC = ['YOK', 'ALTIN KÜPE', 'GÜMÜŞ KÜPE', 'KARTAL TÜYÜ', 'ALIN BAĞI', 'BONCUK KOLYE'];
const ME_KEYS = { skin: ME_SKIN.length, eye: ME_EYE.length, hair: ME_HAIR.length, hairC: ME_HAIRC.length, beard: ME_BEARD.length, mous: ME_MOUS.length, h: 5, w: 5, pal: ME_PAL.length, paint: ME_PAINT.length, acc: ME_ACC.length };
const ME_DEF = { name: '', skin: 3, eye: 1, hair: 2, hairC: 0, beard: 2, mous: 1, h: 2, w: 2, pal: 0, paint: 0, acc: 0 };
Object.assign(SAVE, { me: Object.assign({}, ME_DEF) });
function meFix() {
  if (!SAVE.me || typeof SAVE.me !== 'object' || Array.isArray(SAVE.me)) SAVE.me = Object.assign({}, ME_DEF);
  for (const k in ME_KEYS) { const v = SAVE.me[k]; SAVE.me[k] = Number.isInteger(v) && v >= 0 && v < ME_KEYS[k] ? v : ME_DEF[k]; }
  SAVE.me.name = typeof SAVE.me.name === 'string' ? meName(SAVE.me.name) : '';
}
function meName(s) { return String(s).toLocaleUpperCase('tr-TR').replace(/Â/g, 'A').replace(/[^A-ZÇĞİÖŞÜ0-9 .\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); }
function loadSave() { loadSave__v13a(); meFix(); }
// the gear seen on the model: rarity per slot (−1 = none), from what is worn on SENİN KAHRAMANIN, fixed for the ready ones
function meGear() { const g = {}; for (const s of ['migfer', 'zirh', 'pelerin', 'eldiven', 'bot']) { const it = eqItem(s); g[s] = it ? it.r : -1; } return g; }
const HELM = [
  { st: 0x8a6a4a, sd: 0x5a3a22, tr: 0x3a2418 },   // keçe börk
  { st: 0xb4bcc6, sd: 0x6a727c, tr: 0xb07a3a },   // demir miğfer
  { st: 0x7a7088, sd: 0x3a3446, tr: 0xb02a3a },   // kartal tolgası
  { st: 0xe8c050, sd: 0xb8902a, tr: 0xfff0c0 }    // tengri tolgası
];
function meHelmet(m, r) {
  const H = HELM[r];
  if (r === 0) { m.geo(G.cyl12, H.sd, 0, 0.215, 0, 0.152, 0.05, 0.158); m.geo(G.cone12, H.st, 0, 0.33, 0.01, 0.14, 0.22, 0.146, -0.12, 0, 0, 0, true); m.sph(H.tr, 0, 0.44, 0.05, 0.02, 0.02, 0.02); return; }
  m.geo(G.cyl12, H.tr, 0, 0.205, 0, 0.146, 0.045, 0.152);
  m.geo(G.tcyl12, H.st, 0, 0.26, 0, 0.143, 0.07, 0.149, 0, 0, 0, 0, true);
  m.geo(G.cone12, H.st, 0, 0.35, 0, 0.1, 0.11, 0.105, 0, 0, 0, 0, true);
  m.geo(G.cyl12, H.sd, 0, 0.297, 0, 0.101, 0.008, 0.106);
  m.cyl(8, H.st, 0, 0.43, 0, 0.012, 0.06).sph(H.tr, 0, 0.41, 0, 0.02, 0.02, 0.02, true);
  m.box(H.sd, 0, 0.19, -0.152, 0.018, 0.09, 0.01);                                                            // the nasal
  if (r >= 2) for (const s of [-1, 1]) m.box(H.sd, 0.13 * s, 0.1, -0.06, 0.012, 0.12, 0.1, 0, 0.3 * s, 0.1 * s);   // cheek guards
  if (r >= 2) for (let i = 0; i < 6; i++) m.box(r === 3 ? 0xf6f0e2 : 0xb02a3a, 0, 0.46 - i * 0.02, 0.03 + i * 0.035, 0.03, 0.03, 0.04, 0.5, 0, 0);   // the plume
  if (r === 3) for (const s of [-1, 1]) { m.box(0xfff0c0, 0.16 * s, 0.3, 0.02, 0.012, 0.16, 0.05, 0, 0, -0.5 * s); m.box(0xe8c050, 0.2 * s, 0.36, 0.02, 0.012, 0.1, 0.04, 0, 0, -0.7 * s); }   // wings
}
const ARM_C = [[0x6a4426, 0x4a2e18, 0xb07a3a], [0xb4bcc6, 0x7a828c, 0xb07a3a], [0x5a5468, 0x2e2a38, 0xb02a3a], [0xe8c050, 0xb8902a, 0xfff0c0]];
function meArmour(m, r) {
  const [a, b, t] = ARM_C[r];
  clothTorso(m, a, b, { noFolds: true });
  if (r === 0) { strapT(m, b, -0.1, 0.42, 0.12, 0.08, 0.03, 0.008); for (const y of [0.16, 0.26]) torsoRing(m, b, y, 0.012); return; }
  for (let row = 0; row < 7; row++) {
    const y = 0.08 + row * 0.045;
    for (let k = -4; k <= 4; k++) { const x = k * 0.034 + (row & 1 ? 0.017 : 0); if (Math.abs(x) > 0.15) continue; onT(m, (k + row) % 3 ? a : b, x, y, 0.03, 0.04, 0.008); onT(m, (k + row) % 3 ? a : b, x, y, 0.03, 0.04, 0.008, { back: true }); }
  }
  torsoRing(m, t, 0.4, 0.02); torsoRing(m, t, 0.06, 0.016);
  for (const s of [-1, 1]) m.sph(a, 0.17 * s, 0.37, 0, 0.09, 0.06, 0.1).sph(t, 0.17 * s, 0.34, -0.06, 0.02, 0.02, 0.02);   // pauldrons
}
const CAPE_C = [[0x7a5a3a, 0x5a3e26], [0x8a8070, 0x5a5448], [0x2a1a2a, 0x9a2028], [0xc8442a, 0xe8c050]];
function meCape(m, r) {
  const [c, e] = CAPE_C[r];
  for (let i = 0; i < 6; i++) { const y = 0.36 - i * 0.11, k = 1 + i * 0.06; m.box(i % 2 ? tint(c, 0.9) : c, 0, y, 0.17 + i * 0.012, 0.36 * k, 0.115, 0.026, -0.1, 0, 0); }
  m.box(e, 0, -0.3, 0.24, 0.48, 0.02, 0.03, -0.1, 0, 0);
  if (r === 1) m.geo(G.torus, 0x9a9080, 0, 0.405, 0, 0.12, 0.12, 0.13, PI / 2, 0, 0, 0.22);   // the wolf's fur at the neck
  else m.geo(G.torus, e, 0, 0.405, 0, 0.11, 0.11, 0.125, PI / 2, 0, 0, 0.14);
  for (const s of [-1, 1]) m.sph(e, 0.11 * s, 0.38, -0.1, 0.02, 0.02, 0.012);   // the clasps
}
// cfg: the look (ME_DEF keys); gear: rarity per worn slot; o: extra for the ready characters
function buildMe(R, cfg, gear, o) {
  o = o || {};
  const P = ME_PAL[cfg.pal], [sk, skD] = ME_SKIN[cfg.skin], hc = ME_HAIRC[cfg.hairC][1];
  const face = { skin: sk, skinD: skD, hairC: hc, hairK: gear.migfer >= 0 && ME_HAIR[cfg.hair][1] === 'topknot' ? 'short' : ME_HAIR[cfg.hair][1], beardC: hc, beardK: ME_BEARD[cfg.beard][1], mouK: ME_MOUS[cfg.mous][1], eye: ME_EYE[cfg.eye][1], browA: 0.2 };
  if (cfg.paint === 1) face.paint = 0x8a2a2a; if (cfg.paint === 2) face.kohl = 0x1a1210; if (cfg.paint === 5) face.paint = 0xc8c4bc;
  if (cfg.acc === 1) face.ear = 0xe8c060; if (cfg.acc === 2) face.ear = 0xc8ccd2;
  if (o.face) Object.assign(face, o.face);
  restyle(R, {
    head: (m) => {
      faceParts(m, face);
      if (cfg.paint === 3) for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) m.box(0x2a4a7a, 0.07 * s, 0.1 - k * 0.02, -0.112, 0.006, 0.014, 0.004, 0, 0.6 * s, 0.4 * s); m.box(0x2a4a7a, 0.03 * s, 0.205, -0.13, 0.03, 0.006, 0.004, 0, 0.2 * s, 0.3 * s); }
      if (cfg.paint === 4) m.sph(0xe8c050, 0, 0.2, -0.138, 0.012, 0.012, 0.006);
      if (gear.migfer >= 0) meHelmet(m, gear.migfer);
      else {
        if (cfg.acc === 4) m.geo(G.torus, P.trim, 0, 0.2, 0, 0.142, 0.15, 0.04, PI / 2, 0, 0, 0.2);
        if (cfg.acc === 3) { m.box(0xf2ece0, 0.11, 0.3, 0.08, 0.016, 0.16, 0.006, 0.3, 0, -0.35); m.box(0x3a2418, 0.115, 0.36, 0.1, 0.018, 0.05, 0.007, 0.3, 0, -0.35); }
      }
      if (o.head) o.head(m);
    },
    torso: (m) => {
      if (gear.zirh >= 0) meArmour(m, gear.zirh);
      else { clothTorso(m, P.cloak, P.cloakD); strapT(m, P.trim, -0.04, 0.4, 0.11, 0.12, 0.026, 0.008); m.geo(G.torus, P.cloakD, 0, 0.405, 0, 0.11, 0.1, 0.12, PI / 2, 0, 0, 0.16); }
      if (cfg.acc === 5) for (let k = 0; k < 9; k++) { const t = (k - 4) / 4, y = 0.37 - (1 - t * t) * 0.06; m.sph(k % 2 ? 0xc8242c : 0xe8c050, t * 0.1, y, -trZ(y) - 0.012 + Math.abs(t) * 0.02, 0.014, 0.014, 0.014); }
      if (gear.pelerin >= 0) meCape(m, gear.pelerin);
      if (o.torso) o.torso(m);
    },
    belt: (m) => waist(m, P.belt, { under: P.cloak, buckle: P.trim, h: 0.05 }),
    sleeve: (m, s) => plainArm(m, P.cloak2, s, P.cloakD),
    fore: (m, s) => {
      plainFore(m, P.cloak2, sk, s, { cuff: P.cloakD });
      if (gear.eldiven >= 0) { const [a, , t] = ARM_C[gear.eldiven]; m.cyl(8, a, 0, -0.092, 0, 0.05, 0.13).cyl(8, t, 0, -0.028, 0, 0.052, 0.012).cyl(8, t, 0, -0.156, 0, 0.052, 0.012); }
      if (s > 0 && !o.noSword) heldSword(m, { len: 0.6, w: 0.05, bend: 0.3, a: 2.2, trim: P.trim, grip: 0x2a1a12 });
    },
    thigh: (m) => plainThigh(m, P.pants),
    shin: (m) => gear.bot >= 0 ? plainShin(m, 'boot', { c: [0x5a3a22, 0x3a2a20, 0x2a1a22, 0x6a1a22][gear.bot], trim: ARM_C[gear.bot][2] }) : plainShin(m, 'wrap', { c: P.boot, leg: P.pants, wrap: P.cloakD }),
    plume: false
  });
  const hk = ME_H[cfg.h], wk = ME_W[cfg.w];
  R.body.scale.set(wk, hk, wk);
}
function mePal(cfg) { const P = ME_PAL[cfg.pal]; return { cloak: P.cloak, cloak2: P.cloak2, cloakD: P.cloakD, trim: P.trim, pants: P.pants, boot: P.boot, belt: P.belt, glove: ME_SKIN[cfg.skin][0], lace: P.belt }; }
const ME_BORU = { name: '', skin: 4, eye: 0, hair: 2, hairC: 0, beard: 4, mous: 1, h: 3, w: 3, pal: 3, paint: 1, acc: 0 };
const ME_UMAY = { name: '', skin: 2, eye: 2, hair: 2, hairC: 6, beard: 0, mous: 0, h: 2, w: 1, pal: 7, paint: 3, acc: 1 };
CHARS.push(
  {
    id: 'boru', name: 'BÖRÜ ALP', sub: 'KURT POSTLU - KILIÇ VE ÖFKE', armour: false, skirt: 0.4,
    pal: mePal(ME_BORU),
    robe(col, C, R) { robeCols(col, C, R, { a: ME_PAL[3].cloak, b: ME_PAL[3].cloak2, hem: 0x5a5448, hemR: 1 }); },
    dress(R) {
      buildMe(R, ME_BORU, { migfer: -1, zirh: 0, pelerin: 1, eldiven: 1, bot: 1 }, {
        head: (m) => { m.geo(G.sphHi, 0x8a8070, 0, 0.27, 0.03, 0.15, 0.1, 0.16, 0, 0, 0, 0, true); for (const s of [-1, 1]) m.cone(8, 0x6a6458, 0.09 * s, 0.36, 0.0, 0.035, 0.08, 0, 0, -0.3 * s); m.box(0x5a5448, 0, 0.27, -0.13, 0.12, 0.05, 0.06); }   // the wolf's head worn as a hood
      });
    }
  },
  {
    id: 'umay', name: 'UMAY KAMI', sub: 'GÖĞÜN KIZI - DAVUL VE TÜY', armour: false, skirt: 0.62,
    pal: mePal(ME_UMAY),
    robe(col, C, R) { robeCols(col, C, R, { a: ME_PAL[7].cloak, b: ME_PAL[7].cloak2, hem: 0xd8b04a, hemR: 1, stripe: { n: 6, c: 0xe8dcc0 } }); },
    dress(R) {
      buildMe(R, ME_UMAY, { migfer: -1, zirh: -1, pelerin: -1, eldiven: -1, bot: -1 }, {
        noSword: true, face: { blush: 0xd8806a, lip: 0xa83a34, brow: 0x8a8680 },
        head: (m) => { for (let k = 0; k < 7; k++) { const a = PI * 0.15 + (k / 6) * PI * 0.7; m.box(k % 2 ? 0xf2ece0 : 0x3a2418, Math.cos(a) * 0.12, 0.33 + Math.sin(a) * 0.06, 0.04, 0.016, 0.14, 0.006, 0, 0, (a - PI / 2) * 0.9); } m.geo(G.torus, 0xd8b04a, 0, 0.22, 0, 0.14, 0.15, 0.04, PI / 2, 0, 0, 0.2); },   // the feather crown of a kam
        torso: (m) => { for (let k = 0; k < 10; k++) m.box(k % 3 ? 0xd8b04a : 0xc8c4bc, -0.13 + k * 0.03, 0.06, -0.14 + Math.abs(k - 4.5) * 0.004, 0.008, 0.08, 0.006); }   // the iron pendants on her robe
      });
    }
  },
  {
    id: 'sen', armour: false, skirt: 0.4,
    get name() { return SAVE.me.name || 'SENİN KAHRAMANIN'; },
    get sub() { return 'KENDİ YOLUNU ÇİZEN'; },
    get pal() { return mePal(SAVE.me); },
    robe(col, C, R) { const P = ME_PAL[SAVE.me.pal]; robeCols(col, C, R, { a: P.cloak, b: P.cloak2, hem: P.trim, hemR: 1 }); },
    dress(R) { buildMe(R, SAVE.me, meGear()); }
  }
);
FIN_CLS.umay = 'drum';
Object.assign(CHAR_STORY, {
  boru: 'BÖRÜ ALP, KURTLARLA BÜYÜYEN BİR YETİMDİ. KURDUN POSTUNU OMZUNA ATTIĞI GÜN KAÇMAYI BIRAKIP KOVALAMAYA BAŞLADI. KITANIN KARANLIĞINDA BİLE YOLUNU KOKUSUNDAN BULUR.',
  umay: 'UMAY KAMI, DAVULUYLA GÖĞE YÜKSELEN SON KAMDI. RUHLARIN DİLİNİ BİLİR; KITAYI YAPAN ESKİ BÜYÜNÜN NEREDE ÇÖZÜLECEĞİNİ ARIYOR.',
  sen: 'BU YOL SENİN. ADINI, YÜZÜNÜ, YÜKÜNÜ SEN SEÇTİN. KITA SENİ DAHA ÖNCE GÖRMEDİ; KİM OLDUĞUNU KOŞARAK ÖĞRENECEK.'
});
function meIdx() { return CHARS.findIndex((c) => c.id === 'sen'); }
function meOn() { return (CHARS[SAVE.char || 0] || {}).id === 'sen'; }
// worn armour changes the model of SENİN KAHRAMANIN only: eqRebuild (V12-A) already rebuilds the shown hero

/* ---- the creator page: rows of choices over the bottom of the screen, the hero stays in view above ---- */
const CRE = { open: false, msg: '', msgT: 0 };
const CRE_ROWS = [
  ['TEN', 'skin', (v) => String(v + 1)], ['GÖZ', 'eye', (v) => ME_EYE[v][0]], ['SAÇ', 'hair', (v) => ME_HAIR[v][0]], ['SAÇ RENGİ', 'hairC', (v) => ME_HAIRC[v][0]],
  ['SAKAL', 'beard', (v) => ME_BEARD[v][0]], ['BIYIK', 'mous', (v) => ME_MOUS[v][0]], ['BOY', 'h', (v) => ME_HN[v]], ['YAPI', 'w', (v) => ME_WN[v]],
  ['GİYSİ', 'pal', (v) => ME_PAL[v].n], ['BOYA', 'paint', (v) => ME_PAINT[v]], ['TAKI', 'acc', (v) => ME_ACC[v]]
];
function creOpen() { const i = meIdx(); if ((SAVE.char || 0) !== i) switchChar(i); CRE.open = true; CRE.msgT = 0; EQUI.open = false; }
function creSet(k, d) { const n = ME_KEYS[k]; SAVE.me[k] = (SAVE.me[k] + d + n) % n; writeSave(); switchChar(meIdx()); sfx('tab'); }
function creRandom() { for (const k in ME_KEYS) SAVE.me[k] = Math.floor(Math.random() * ME_KEYS[k]); writeSave(); switchChar(meIdx()); sfx('equip'); }
const ME_NAMES = ['ALPAGU', 'TOMRİS', 'BUMİN', 'AYBARS', 'ERDENE', 'KÜLTEGİN', 'ALTAN', 'BÖRTE', 'SÜBEDEY', 'AYTOLUN', 'ÇAĞRI', 'TUĞRUL', 'ARSLAN', 'ULUÇ'];
function creName() {
  let s = null;
  try { s = window.prompt('KAHRAMANININ ADI (EN ÇOK 14 HARF)', SAVE.me.name || ''); } catch (e) { s = null; }
  if (s == null) s = pick(ME_NAMES);
  SAVE.me.name = meName(s); writeSave(); CRE.msg = SAVE.me.name ? 'ADIN: ' + SAVE.me.name : 'AD SİLİNDİ'; CRE.msgT = 1.4; sfx('equip');
}
function drawCrePage() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'creNone' });
  const w = Math.min(W - 12, 320), rh = 19, h = 64 + CRE_ROWS.length * rh + 36, x = Math.round(W / 2 - w / 2), y = H - h - 6;
  panel(x, y, w, h);
  drawText('KAHRAMANINI YAP', W / 2, y + 7, 9, 1, 'center', 8);
  // the name
  R(ctx, x + 10, y + 20, w - 20, 22, 8); R(ctx, x + 11, y + 21, w - 22, 20, 18);
  drawText('AD', x + 16, y + 28, 4, 1, 'left');
  drawText(SAVE.me.name || 'SENİN KAHRAMANIN', x + 36, y + 25, SAVE.me.name ? 9 : 4, SAVE.me.name && textW(SAVE.me.name, 2) < w - 110 ? 2 : 1, 'left');
  drawText('DEĞİŞTİR', x + w - 16, y + 28, 15, 1, 'right');
  BTNS.push({ x: x + 10, y: y + 20, w: w - 20, h: 22, id: 'creName' });
  const vx = x + Math.round(w * 0.62);
  CRE_ROWS.forEach(([lab, k, f], i) => {
    const ry = y + 48 + i * rh;
    if (i % 2) R(ctx, x + 6, ry - 3, w - 12, rh, 18);
    drawText(lab, x + 14, ry + 3, 15, 1, 'left');
    const v = SAVE.me[k];
    if (k === 'skin') { const [a, b] = ME_SKIN[v]; ctx.fillStyle = hexCss(a); ctx.fillRect(vx - 12, ry, 18, 10); ctx.fillStyle = hexCss(b); ctx.fillRect(vx - 12, ry + 7, 18, 3); }
    else if (k === 'hairC' || k === 'eye') { ctx.fillStyle = hexCss(k === 'eye' ? ME_EYE[v][1] : ME_HAIRC[v][1]); ctx.fillRect(vx - 30, ry + 1, 8, 8); drawText(f(v), vx - 18, ry + 3, 9, 1, 'left'); }
    else if (k === 'pal') { const P = ME_PAL[v]; for (const [j, c] of [[0, P.cloak], [1, P.trim], [2, P.pants]]) { ctx.fillStyle = hexCss(c); ctx.fillRect(vx - 34 + j * 7, ry + 1, 6, 8); } drawText(f(v), vx - 10, ry + 3, 9, 1, 'left'); }
    else drawText(f(v), vx - 30, ry + 3, 9, 1, 'left');
    for (const [d, bx] of [[-1, vx - 60], [1, x + w - 32]]) {
      R(ctx, bx, ry - 2, 24, 16, 8); R(ctx, bx + 1, ry - 1, 22, 14, 14);
      for (let q = 0; q < 5; q++) R(ctx, d < 0 ? bx + 9 + q : bx + 14 - q, ry + 6 - q, 1, 2 * q + 1, 9);
      BTNS.push({ x: bx - 4, y: ry - 3, w: 32, h: rh, id: 'cre' + (d < 0 ? 'P' : 'N') + i });
    }
  });
  const by = y + h - 30, bw = Math.floor((w - 30) / 2);
  button('RASTGELE', x + 10, by, bw, 24, 'creRnd', false);
  button('TAMAM', x + 20 + bw, by, bw, 24, 'creDone', true);
  if (CRE.msgT > 0) { CRE.msgT -= frameDt || 1 / 60; drawText(CRE.msg, W / 2, y - 14, 9, 1, 'center', 8); }
}
// in the menu: a DÜZENLE button over the character's name when SENİN KAHRAMANIN is shown
function drawCreBtn() {
  const w = 96, h = 20, x = Math.round(W / 2 - w / 2), y = Math.round(H - 96) - 54;
  button('DÜZENLE', x, y, w, h, 'creOpen', true);
}
function drawMenu() {
  if (CRE.open) { drawCrePage(); return; }
  drawMenu__v13a();
  if (meOn() && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawCreBtn();
}
function onButton(id) {
  if (id === 'creNone') return;
  if (id === 'creOpen') { sfx('click'); creOpen(); return; }
  if (id === 'creDone') { sfx('click'); CRE.open = false; return; }
  if (id === 'creRnd') { creRandom(); return; }
  if (id === 'creName') { creName(); return; }
  if (/^cre[PN]\d+$/.test(id)) { const i = +id.slice(4), k = CRE_ROWS[i][1]; creSet(k, id[3] === 'P' ? -1 : 1); return; }
  onButton__v13a(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (CRE.open) { CRE.open = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !CRE.open) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'Enter') CRE.open = false;
  else if (e.key === 'r' || e.key === 'R') creRandom();
}, true);
