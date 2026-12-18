/* ===== V14-A · YOLDAŞLAR: one companion runs or flies beside the hero, each with a single clear power of its own. Bought with gold in
   the YOLDAŞLAR page, a few earned by deeds (lifetime numbers); in the development build all are open. Models are built in code: a
   four-legged runner (legs, head and tail move), a bird (wings beat), a spirit (glowing, drifting). ===== */
const PETS = [
  { id: 'bori', n: 'BÖRİ', k: 'KURT', kind: 'quad', cost: 3000, pw: 'HER 7 SN ŞERİTTEKİ KIRILABİLİR BİR PARÇAYA ATILIP KIRAR',
    st: 'BOZKIRIN BOZ KURDU. YOLU KOKUSUNDAN BULUR, ÖNÜNE ÇIKANI BEKLEMEZ, KENDİSİ GİDER.',
    m: { body: 0x7a7468, belly: 0xc8c0b0, leg: 0x5a564e, len: 0.62, h: 0.42, head: 'wolf', ear: 1, tail: 'bush', eye: 0xe8c050 } },
  { id: 'togrul', n: 'TOĞRUL', k: 'ŞAHİN', kind: 'bird', cost: 2500, pw: 'YAN ŞERİTLERDEKİ ALTINLARI DA KAPAR',
    st: 'HANLARIN KOLUNA KONAN ŞAHİN. GÖKTEN BAKAR, YERDE PARILDAYAN HER ŞEYİ GÖRÜR.',
    m: { body: 0x7a5434, belly: 0xe0d0b0, wing: 0x5a3a22, tip: 0x2a1a12, beak: 0xe8b040, size: 1 } },
  { id: 'geyik', n: 'AK GEYİK', k: 'GEYİK', kind: 'quad', cost: 3500, pw: 'CANIN SÜREKLİ YAVAŞÇA DOLAR',
    st: 'ORMANIN AK GEYİĞİ. ONU KOVALAYAN AVCILAR YOLU KAYBEDER, ONUNLA KOŞANIN YARASI KAPANIR.',
    m: { body: 0xe8e0d0, belly: 0xf6f0e6, leg: 0xc8bca8, len: 0.6, h: 0.56, head: 'deer', antler: 0xd8c8a0, tail: 'short', eye: 0x1a120c } },
  { id: 'tay', n: 'TAY', k: 'AT YAVRUSU', kind: 'quad', cost: 2000, pw: 'GÜÇLENDİRMELER %25 UZUN SÜRER',
    st: 'KIRAT\'IN YAVRUSU. DAHA BÜYÜMEDİ AMA ANASI GİBİ RÜZGÂRI TUTMAYI BİLİYOR.',
    m: { body: 0xa8683a, belly: 0xc88a5a, leg: 0x6a4024, len: 0.62, h: 0.6, head: 'horse', mane: 0x2a1a12, tail: 'long', eye: 0x1a120c } },
  { id: 'tilki', n: 'KIZIL TİLKİ', k: 'TİLKİ', kind: 'quad', cost: 2500, pw: 'KAZANILAN XP %25 FAZLA',
    st: 'KURNAZ KIZIL TİLKİ. HER YOLDAN BİR DERS ÇIKARIR, SEN DE ONUNLA ÇABUK ÖĞRENİRSİN.',
    m: { body: 0xc8642a, belly: 0xf0e0c8, leg: 0x3a2418, len: 0.5, h: 0.34, head: 'fox', ear: 1.2, tail: 'fox', eye: 0xe8c050 } },
  { id: 'ayi', n: 'BOZ AYI', k: 'AYI', kind: 'quad', cost: 5000, pw: 'ALINAN HASAR %20 AZ',
    st: 'DAĞIN BOZ AYISI. YAVAŞ GÖRÜNÜR AMA ÖNÜNE GEÇENİ İTER, YANINDA DURANA DARBE İŞLEMEZ.',
    m: { body: 0x5a3e2a, belly: 0x7a5a40, leg: 0x3a2818, len: 0.66, h: 0.56, head: 'bear', ear: 0.8, tail: 'none', eye: 0x1a120c, fat: 1.35 } },
  { id: 'kuzgun', n: 'KUZGUN', k: 'KUZGUN', kind: 'bird', cost: 3000, pw: 'ALTIN %15 FAZLA',
    st: 'ERLİK\'İN YERALTINDAN KAÇAN KARA KUŞ. PARLAYAN ŞEYLERİ TOPLAR, BİR KISMINI SANA BIRAKIR.',
    m: { body: 0x1e1a22, belly: 0x2e2a34, wing: 0x16121a, tip: 0x3a3448, beak: 0x2a2a2a, size: 0.95 } },
  { id: 'baykus', n: 'BAYKUŞ', k: 'BAYKUŞ', kind: 'bird', cost: 0, pw: 'KIRIŞLARDA SANDIK ANAHTARI ÜÇ KAT SIK DÜŞER', need: 'chests', needN: 5, needD: '5 SANDIK AÇ',
    st: 'GECENİN BEKÇİSİ BAYKUŞ. KİLİTLİ ŞEYLERİN SIRRINI BİLİR, ANAHTARIN NEREYE DÜŞTÜĞÜNÜ GÖRÜR.',
    m: { body: 0x8a7458, belly: 0xd8c8a8, wing: 0x6a563e, tip: 0x3a2e22, beak: 0x3a3028, size: 1.05, owl: 1 } },
  { id: 'bars', n: 'BARS', k: 'KAR PARSI', kind: 'quad', cost: 0, pw: 'VURUŞ TOPARLANMASI %20 KISA', need: 'bestDist', needN: 10000, needD: 'TEK KOŞUDA 10 KM',
    st: 'AK BUZUL\'UN KAR PARSI. TEK SIÇRAYIŞTA UÇURUMU AŞAR, ONUNLA KOŞANIN ELİ HIZLANIR.',
    m: { body: 0xd8d4cc, belly: 0xf0ece6, leg: 0xc0bab0, len: 0.62, h: 0.38, head: 'cat', ear: 0.8, tail: 'cat', eye: 0x8ab0a0, spots: 0x4a4650 } },
  { id: 'kugu', n: 'UMAY KUĞUSU', k: 'KUĞU', kind: 'bird', cost: 0, pw: 'EN ÇOK CAN +30', need: 'dist', needN: 50000, needD: 'TOPLAM 50 KM KOŞ',
    st: 'UMAY ANA\'NIN AK KUĞUSU. KANATLARININ ALTINA ALDIĞINI KORUR.',
    m: { body: 0xf2eee6, belly: 0xffffff, wing: 0xe6e0d6, tip: 0xc8c0b4, beak: 0xd86a2a, size: 1.15, neck: 1 } },
  { id: 'kut', n: 'KUT RUHU', k: 'RUH', kind: 'wisp', cost: 0, pw: 'HER KOŞUDA BİR DARBEYİ TAMAMEN EMER', need: 'boss', needN: 10, needD: '10 PATRONU VUR',
    st: 'GÖKTEN İNEN KUT\'UN BİR KIVILCIMI. BİR KEZ SENİN YERİNE YANAR, SONRA YENİDEN DOĞAR.',
    m: { c: 0xffe08a, c2: 0xfff6d0 } }
];
const PET = {}; PETS.forEach((p, i) => { p.i = i; PET[p.id] = p; });
Object.assign(SAVE, { pets: [], pet: '' });
function petFix() {
  if (!Array.isArray(SAVE.pets)) SAVE.pets = [];
  SAVE.pets = [...new Set(SAVE.pets.filter((id) => PET[id]))];
  petEarn(true);
  if (typeof SAVE.pet !== 'string' || (SAVE.pet && !(PET[SAVE.pet] && petOwn(SAVE.pet)))) SAVE.pet = '';
}
function petNeedV(p) { if (!p.need) return 0; if (p.need === 'chests') return SAVE.chests || 0; if (p.need === 'bestDist') return SAVE.bestDist || 0; return (SAVE.st && SAVE.st[p.need]) || 0; }
function petOwn(id) { return allOpen() || SAVE.pets.includes(id); }
// the ones earned by deeds join when their number is reached
function petEarn(quiet) {
  for (const p of PETS) if (p.need && !SAVE.pets.includes(p.id) && petNeedV(p) >= p.needN) { SAVE.pets.push(p.id); if (!quiet) floatText('YENİ YOLDAŞ: ' + p.n, W / 2, H * 0.3, 1, 2); }
}
const petOn = (id) => SAVE.pet === id && petOwn(id);
function loadSave() { loadSave__v14a(); petFix(); eqCalc(); }

/* ---- the powers ---- */
function eqCalc() {
  eqCalc__v14a();
  const S = EQS;
  if (petOn('ayi')) S.def += 20;
  if (petOn('bars')) S.cd += 20;
  if (petOn('tay')) S.pu += 25;
  if (petOn('kuzgun')) S.gold += 15;
  if (petOn('kugu')) S.hp += 30;
  S.def = Math.min(60, S.def); S.cd = Math.min(45, S.cd);
  HP.max = 100 + S.hp; if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') HP.v = HP.max; else HP.v = Math.min(HP.v, HP.max);
  applyUpgrades();
  return S;
}
function xpGain(n) { xpGain__v14a(petOn('tilki') && n > 0 ? Math.round(n * 1.25) : n); }
function stkHit(o, perf) {
  const g = o.gone; stkHit__v14a(o, perf);
  if (!g && o.gone && STATE === 'run' && petOn('baykus') && Math.random() < 2 / 80) keyDrop('BAYKUŞ');
}
const PETR = { kut: 1, wolfT: 5, wolf: null, wolfK: 0 };
function hpDamage(n) {
  if (n > 0 && STATE === 'run' && petOn('kut') && PETR.kut > 0) {
    PETR.kut = 0; PL.inv = Math.max(PL.inv, 1.2);
    sparks(PL.x, PL.y + 1.2, dist, 26, [0xffe08a, 0xfff6d0, 0xffffff], 5, 0.7, 0.09, 1); sfx('power'); buzz([20, 30, 20]);
    floatText('KUT RUHU DARBEYİ EMDİ', W / 2, H * 0.36, 1, 1.4);
    return true;
  }
  return hpDamage__v14a(n);
}
function resetRun() { resetRun__v14a(); PETR.kut = 1; PETR.wolfT = 5; PETR.wolf = null; PETR.wolfK = 0; }
function petTick(dt) {
  if (STATE !== 'run' || PL.dead) return;
  // AK GEYİK: a slow steady mending
  if (petOn('geyik') && HP.v > 0 && HP.v < HP.max) HP.v = Math.min(HP.max, HP.v + dt * 1.2);
  // TOĞRUL: the coins one lane away
  if (petOn('togrul')) for (const c of COINS) {
    if (c.taken || c.mag > 0) continue;
    const dz = c.z - dist; if (dz < -0.6 || dz > 1.4) continue;
    const dx = Math.abs(laneX(c.lane) - PL.x); if (dx > 1.2 && dx < LANE * 1.5 && c.y < PL.y + 3.2) { c.mag = 0.001; c.mz = c.z; c.mx = laneX(c.lane); c.my = c.y; }
  }
  // BÖRİ: leaps on the nearest breakable piece in the hero's lane
  if (petOn('bori') && !PETR.wolf) {
    PETR.wolfT -= dt;
    if (PETR.wolfT <= 0 && FIN.ph !== 'win' && FIN.ph !== 'strike') {
      let best = null; for (const o of OBS) { if (o.lane !== PL.lane || !stkCan(o)) continue; const a = o.z1 - dist; if (a > 4 && a < 16 && (!best || o.z1 < best.z1)) best = o; }
      if (best) { PETR.wolf = best; PETR.wolfK = 0; PETR.wolfT = 7; sfx('whoosh'); } else PETR.wolfT = 0.25;
    }
  }
  if (PETR.wolf) {
    PETR.wolfK += dt / 0.32;
    if (PETR.wolfK >= 1) { const o = PETR.wolf; PETR.wolf = null; if (!o.gone) { stkHit(o, false); floatText('BÖRİ!', W / 2, H * 0.32, 0.9, 0.8); } }
  }
}
function milestones() { milestones__v14a(); petTick(frameDt || 1 / 60); petEarnTick(frameDt || 1 / 60); }
let petEarnAcc = 0;
function petEarnTick(dt) { petEarnAcc += dt; if (petEarnAcc > 2) { petEarnAcc = 0; const n = SAVE.pets.length; petEarn(false); if (SAVE.pets.length !== n) writeSave(); } }

/* ---- the models ---- */
function petPart(fn) { const m = new MB(); fn(m); return makeModel(m.done(), false); }
function quadModel(o) {
  const g = new THREE.Group(), body = new THREE.Group(), L = o.len, Hh = o.h, f = o.fat || 1, bw = 0.12 * f, bh = 0.14 * f;
  g.add(body);
  body.add(petPart((m) => {
    m.geo(G.sphHi, o.body, 0, Hh, 0, bw, bh, L * 0.5, 0, 0, 0, 0, true);
    m.geo(G.sphHi, o.belly, 0, Hh - bh * 0.45, -0.02, bw * 0.8, bh * 0.5, L * 0.4, 0, 0, 0, 0, true);
    m.geo(G.sphHi, o.body, 0, Hh + bh * 0.3, -L * 0.42, bw * 0.75, bh * 0.9, 0.1, -0.6, 0, 0, 0, true);   // the neck
    m.geo(G.sphHi, o.body, 0, Hh + bh * 0.1, L * 0.3, bw * 1.05, bh * 1.05, L * 0.22, 0, 0, 0, 0, true);   // the haunch
    if (o.spots) for (let i = 0; i < 9; i++) m.sph(o.spots, (i % 2 ? 1 : -1) * bw * 0.9, Hh + ((i * 37) % 7 - 3) * 0.02, -L * 0.35 + i * L * 0.08, 0.025, 0.025, 0.025);
    if (o.mane) for (let i = 0; i < 6; i++) m.box(o.mane, 0, Hh + bh * 0.9 + 0.04, -L * 0.42 + i * 0.05, 0.04, 0.1, 0.05, 0.4, 0, 0);
  }));
  // the head on a neck, at the front (−z)
  const head = new THREE.Group(); head.position.set(0, Hh + bh * 0.5, -L * 0.48); body.add(head);
  head.add(petPart((m) => {
    const h = o.head, c = o.body;
    if (h === 'horse') { m.geo(G.sphHi, c, 0, 0.1, -0.02, 0.09, 0.16, 0.09, 0.5, 0, 0, 0, true); m.geo(G.sphHi, c, 0, 0.2, -0.14, 0.08, 0.08, 0.15, 0.4, 0, 0, 0, true); m.sph(tint(c, 0.7), 0, 0.15, -0.27, 0.05, 0.05, 0.05); for (const s of [-1, 1]) m.cone(6, c, 0.05 * s, 0.31, -0.06, 0.025, 0.07); if (o.mane) for (let i = 0; i < 5; i++) m.box(o.mane, 0, 0.26 - i * 0.05, -0.02 + i * 0.03, 0.035, 0.08, 0.04, 0.6, 0, 0); }
    else if (h === 'deer') { m.geo(G.sphHi, c, 0, 0.12, -0.02, 0.07, 0.14, 0.07, 0.4, 0, 0, 0, true); m.geo(G.sphHi, c, 0, 0.23, -0.1, 0.07, 0.07, 0.12, 0.3, 0, 0, 0, true); m.sph(0x2a1a12, 0, 0.21, -0.22, 0.025, 0.02, 0.02); for (const s of [-1, 1]) { m.box(c, 0.08 * s, 0.29, -0.05, 0.06, 0.03, 0.02, 0, 0, 0.4 * s); const A = o.antler; m.cyl(6, A, 0.04 * s, 0.38, -0.06, 0.012, 0.16, 0, 0, -0.25 * s).cyl(6, A, 0.08 * s, 0.46, -0.04, 0.01, 0.1, 0.3, 0, -0.8 * s).cyl(6, A, 0.06 * s, 0.42, -0.1, 0.009, 0.08, -0.6, 0, -0.3 * s); } }
    else if (h === 'bear') { m.geo(G.sphHi, c, 0, 0.04, -0.06, 0.13, 0.12, 0.13, 0, 0, 0, 0, true); m.geo(G.sphHi, o.belly, 0, 0.0, -0.18, 0.07, 0.06, 0.07, 0, 0, 0, 0, true); m.sph(0x1a120c, 0, 0.02, -0.245, 0.025, 0.02, 0.02); for (const s of [-1, 1]) m.sph(c, 0.1 * s, 0.14, -0.04, 0.04, 0.04, 0.025); }
    else {   // wolf, fox, cat: a head and a pointed muzzle
      const mz = h === 'cat' ? 0.07 : h === 'fox' ? 0.13 : 0.12, e = o.ear || 1;
      m.geo(G.sphHi, c, 0, 0.06, -0.06, 0.1, 0.09, 0.1, 0, 0, 0, 0, true);
      m.geo(G.cone12, c, 0, 0.03, -0.1 - mz / 2, 0.06, mz, 0.05, -PI / 2, 0, 0, 0, true);
      m.geo(G.sphHi, o.belly, 0, -0.0, -0.1, 0.07, 0.05, 0.07, 0, 0, 0, 0, true);
      m.sph(0x1a120c, 0, 0.03, -0.1 - mz, 0.018, 0.015, 0.015);
      for (const s of [-1, 1]) m.cone(5, c, 0.055 * s, 0.17, -0.03, 0.035 * e, 0.09 * e, 0, 0, -0.2 * s);
    }
    for (const s of [-1, 1]) m.gsph(o.eye, (h === 'bear' ? 0.06 : h === 'horse' || h === 'deer' ? 0.06 : 0.05) * s, h === 'horse' ? 0.24 : h === 'deer' ? 0.25 : h === 'bear' ? 0.07 : 0.09, h === 'horse' ? -0.12 : h === 'deer' ? -0.1 : -0.14, 0.012);
  }));
  // four legs, pivot at the hip
  const legs = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = new THREE.Group(); leg.position.set(sx * bw * 0.6, Hh - bh * 0.3, sz * L * 0.32); body.add(leg); legs.push(leg);
    const ll = Hh - bh * 0.3;
    leg.add(petPart((m) => { m.cyl(8, o.body, 0, -ll * 0.22, 0, 0.06 * f, ll * 0.44, 0, 0, 0); m.cyl(8, o.leg, 0, -ll * 0.66, 0, 0.042 * f, ll * 0.68, 0, 0, 0); m.sph(tint(o.leg, 0.7), 0, -ll + 0.015, -0.02, 0.045 * f, 0.022, 0.055); }));
  }
  const tail = new THREE.Group(); tail.position.set(0, Hh + bh * 0.4, L * 0.48); body.add(tail);
  tail.add(petPart((m) => {
    const t = o.tail;
    if (t === 'bush' || t === 'fox') { m.geo(G.sphHi, o.body, 0, -0.06, 0.14, 0.06, 0.06, 0.16, 0.6, 0, 0, 0, true); if (t === 'fox') m.sph(0xf6f0e6, 0, -0.14, 0.27, 0.04, 0.04, 0.05); }
    else if (t === 'long') for (let i = 0; i < 4; i++) m.box(o.mane, 0, -0.04 - i * 0.06, 0.04 + i * 0.03, 0.05, 0.08, 0.04, 0.4, 0, 0);
    else if (t === 'cat') { m.cyl(8, o.body, 0, -0.02, 0.18, 0.03, 0.36, PI / 2 - 0.3, 0, 0); m.sph(o.spots || o.body, 0, 0.04, 0.36, 0.035, 0.035, 0.035); }
    else if (t === 'short') m.sph(0xffffff, 0, 0.0, 0.03, 0.04, 0.05, 0.03);
  }));
  return { g, body, head, legs, tail, kind: 'quad', h: Hh };
}
function birdModel(o) {
  const g = new THREE.Group(), body = new THREE.Group(), s = o.size; g.add(body); body.scale.setScalar(s);
  body.add(petPart((m) => {
    m.geo(G.sphHi, o.body, 0, 0, 0, 0.11, 0.1, 0.18, 0.15, 0, 0, 0, true);
    m.geo(G.sphHi, o.belly, 0, -0.03, -0.04, 0.08, 0.07, 0.12, 0.15, 0, 0, 0, true);
    const ny = o.neck ? 0.2 : 0.06, nz = o.neck ? -0.2 : -0.16;
    if (o.neck) for (let i = 0; i < 5; i++) m.sph(o.body, 0, 0.03 + i * 0.04, -0.12 - i * 0.02 + (i > 2 ? (i - 2) * -0.01 : 0), 0.04, 0.045, 0.04);
    m.geo(G.sphHi, o.body, 0, ny, nz, o.owl ? 0.1 : 0.065, o.owl ? 0.09 : 0.06, o.owl ? 0.08 : 0.07, 0, 0, 0, 0, true);
    m.geo(G.cone8, o.beak, 0, ny - 0.01, nz - (o.owl ? 0.07 : 0.09), 0.02, o.neck ? 0.09 : 0.06, 0.02, -PI / 2 - 0.3, 0, 0, 0, true);
    for (const q of [-1, 1]) m.gsph(o.owl ? 0xe8b040 : 0x1a120c, (o.owl ? 0.04 : 0.045) * q, ny + 0.015, nz - (o.owl ? 0.065 : 0.04), o.owl ? 0.02 : 0.01);
    if (o.owl) for (const q of [-1, 1]) m.cone(5, o.body, 0.06 * q, ny + 0.09, nz, 0.02, 0.06, 0, 0, -0.3 * q);
    for (let i = 0; i < 3; i++) m.box(i === 1 ? o.tip : o.wing, (i - 1) * 0.035, 0.0, 0.2 + i % 2 * 0.02, 0.04, 0.012, 0.14, 0.1, (i - 1) * 0.3, 0);   // the tail fan
  }));
  const wings = [];
  for (const q of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(0.08 * q, 0.03, -0.02); body.add(w); wings.push(w);
    w.add(petPart((m) => { m.box(o.wing, 0.13 * q, 0, 0, 0.26, 0.02, 0.15); m.box(o.tip, 0.3 * q, -0.005, 0.03, 0.12, 0.016, 0.12, 0, 0.3 * q, 0); for (let i = 0; i < 3; i++) m.box(o.tip, (0.32 + i * 0.03) * q, -0.006, 0.08 + i * 0.01, 0.03, 0.01, 0.1, 0, 0.2 * q * i, 0); }));
  }
  return { g, body, wings, kind: 'bird' };
}
function wispModel(o) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  body.add(petPart((m) => { m.gsph(o.c, 0, 0, 0, 0.12); m.gsph(o.c2, 0, 0, 0, 0.07); for (let i = 0; i < 4; i++) m.gsph(o.c, 0, -0.05 - i * 0.05, 0.08 + i * 0.06, 0.06 - i * 0.012); }));
  const orbit = []; for (let i = 0; i < 3; i++) { const e = petPart((m) => m.gsph(o.c2, 0, 0, 0, 0.025)); body.add(e); orbit.push(e); }
  return { g, body, orbit, kind: 'wisp' };
}
const PETV = { id: '', M: null, x: 0, y: 0, z: 1.2, t: 0, side: 1 };
function petBuild() {
  if (PETV.M) { scene.remove(PETV.M.g); PETV.M.g.traverse((c) => { if (c.isMesh && c.geometry) c.geometry.dispose(); }); PETV.M = null; }
  PETV.id = SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '';
  if (!PETV.id) return;
  const p = PET[PETV.id];
  MB_LOD = false;
  PETV.M = p.kind === 'quad' ? quadModel(p.m) : p.kind === 'bird' ? birdModel(p.m) : wispModel(p.m);
  MB_LOD = true;
  scene.add(PETV.M.g);
  PETV.x = PL.x + 1.1; PETV.y = 0; PETV.z = 1.2;
}
function petView(dt) {
  if (PETV.id !== (SAVE.pet && petOwn(SAVE.pet) ? SAVE.pet : '')) petBuild();
  const M = PETV.M; if (!M) return;
  const vis = STATE !== 'boot' && !(PL.dead && STATE === 'over');
  M.g.visible = vis; if (!vis) return;
  M.g.scale.setScalar(1.2);
  PETV.t += dt;
  const run = STATE === 'run' || STATE === 'count', sp = run ? Math.max(6, speed || 12) : 0, t = PETV.t;
  // the side toward the middle of the road, so it never runs off the edge
  const want = PL.lane >= 1 ? -1 : PL.lane <= -1 ? 1 : PETV.side;   // lanes are −1, 0, 1 PETV.side = want;
  const menu = STATE === 'menu', tx = menu ? PL.x - 0.95 : PL.x + want * 1.15;   // in the menu the camera stands in front, to the hero's left: the companion waits on the other side
  PETV.x += (tx - PETV.x) * Math.min(1, dt * 6);
  if (M.kind === 'quad') {
    let tz = run ? -0.4 : 0.3, ty = PL.y > 2.5 ? PL.y : (PL.y || 0) * 0.9;
    if (PETR.wolf && PETV.id === 'bori') { const o = PETR.wolf, k = PETR.wolfK; tz = lerp(-0.4, zOf(o.z1) + 0.6, Math.sin(Math.min(1, k) * PI / 2)); PETV.x = lerp(PETV.x, laneX(o.lane), 0.3); ty = Math.sin(k * PI) * 0.8; }
    PETV.z += (tz - PETV.z) * Math.min(1, dt * 8); PETV.y += (ty - PETV.y) * Math.min(1, dt * 10);
    const ph = t * (run ? sp * 0.75 : 2), gait = run ? 0.75 : 0.06;
    M.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i < 2 ? 0 : PI) + (i % 2) * 0.6) * gait; });
    M.body.position.y = run ? Math.abs(Math.sin(ph)) * 0.05 : Math.sin(t * 2) * 0.006;
    M.body.rotation.x = run ? Math.sin(ph) * 0.06 : 0;
    M.head.rotation.x = run ? Math.sin(ph + 1) * 0.1 : Math.sin(t * 0.7) * 0.08;
    M.head.rotation.y = run ? 0 : Math.sin(t * 0.4) * 0.35;
    M.tail.rotation.y = Math.sin(t * (run ? 9 : 3)) * 0.35;
    M.g.position.set(PETV.x, PETV.y, PETV.z);
    M.g.rotation.y = run ? 0 : 1.45;   // in the menu: in profile, the head toward the camera's side
  } else {
    const tz = run ? -0.2 : 0.2, ty = (PL.y || 0) + (STATE === 'menu' ? 1.25 : M.kind === 'bird' ? 2.1 : 1.8) + Math.sin(t * 1.6) * 0.12;
    PETV.z += (tz - PETV.z) * Math.min(1, dt * 4); PETV.y += (ty - PETV.y) * Math.min(1, dt * 5);
    M.g.position.set(PETV.x + Math.sin(t * 0.9) * 0.15, PETV.y, PETV.z); M.g.rotation.y = run ? 0 : 1.45;
    if (M.kind === 'bird') {
      const glide = (Math.sin(t * 0.5) > 0.4), a = glide ? 0.15 : Math.sin(t * 13) * 0.9;
      M.wings[0].rotation.z = -a; M.wings[1].rotation.z = a;
      M.body.rotation.x = glide ? 0.05 : Math.sin(t * 13) * 0.05; M.body.rotation.z = Math.sin(t * 0.9) * 0.15;
    } else {
      M.body.rotation.y = t * 0.7;
      M.orbit.forEach((e, i) => { const a = t * 2.4 + i * 2.1; e.position.set(Math.cos(a) * 0.2, Math.sin(t * 3 + i) * 0.08, Math.sin(a) * 0.2); });
      const k = PETV.id === 'kut' && run && PETR.kut <= 0 ? 0.45 : 1; M.body.scale.setScalar(k * (1 + Math.sin(t * 5) * 0.06));
      if (Math.random() < dt * 6) addPart(M.g.position.x, M.g.position.y, dist - M.g.position.z, rnd(-0.3, 0.3), rnd(0.2, 0.6), rnd(-0.3, 0.3), 0.6, 0xffe08a, 0.04, 0, true);
    }
  }
}
function ambientFx(dt) { ambientFx__v14a(dt); petView(dt); }

/* ---- YOLDAŞLAR page ---- */
const PTUI = { open: false, sel: 0, msg: '', msgT: 0 };
function petIcon(p, x, y, sc) {
  const c = p.kind === 'wisp' ? p.m.c : p.m.body, d = p.kind === 'wisp' ? p.m.c2 : (p.m.belly || p.m.body);
  ctx.fillStyle = hexCss(c);
  if (p.kind === 'quad') { ctx.fillRect(x + 2 * sc, y + 6 * sc, 9 * sc, 4 * sc); ctx.fillRect(x + 10 * sc, y + 3 * sc, 4 * sc, 4 * sc); for (const lx of [3, 9]) ctx.fillRect(x + lx * sc, y + 10 * sc, 1 * sc, 3 * sc); ctx.fillStyle = hexCss(d); ctx.fillRect(x + 3 * sc, y + 9 * sc, 7 * sc, 1 * sc); }
  else if (p.kind === 'bird') { ctx.fillRect(x + 5 * sc, y + 6 * sc, 6 * sc, 4 * sc); ctx.fillRect(x + 1 * sc, y + 4 * sc, 5 * sc, 2 * sc); ctx.fillRect(x + 10 * sc, y + 4 * sc, 5 * sc, 2 * sc); ctx.fillStyle = hexCss(p.m.beak); ctx.fillRect(x + 7 * sc, y + 10 * sc, 2 * sc, 2 * sc); }
  else { ctx.fillRect(x + 5 * sc, y + 4 * sc, 6 * sc, 6 * sc); ctx.fillStyle = hexCss(d); ctx.fillRect(x + 7 * sc, y + 6 * sc, 2 * sc, 2 * sc); ctx.fillRect(x + 10 * sc, y + 11 * sc, 2 * sc, 2 * sc); }
}
function drawPetPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'ptNone' });
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 540), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('YOLDAŞLAR', W / 2, y + 8, 9, 2, 'center', 8);
  drawText('YANINDA BİR YOLDAŞ KOŞAR, HER BİRİNİN KENDİ GÜCÜ VAR', W / 2, y + 26, 4, 1, 'center');
  const cols = 4, cw = Math.floor((w - 20) / cols), ch = 46, top = y + 40;
  PETS.forEach((p, i) => {
    const cx = x + 10 + (i % cols) * cw, cy = top + Math.floor(i / cols) * (ch + 4), own = petOwn(p.id), on = SAVE.pet === p.id, sel = PTUI.sel === i;
    R(ctx, cx + 2, cy, cw - 4, ch, sel ? 9 : on ? 13 : 8); R(ctx, cx + 3, cy + 1, cw - 6, ch - 2, own ? 19 : 18);
    petIcon(p, cx + cw / 2 - 16, cy + 4, 2);
    drawText(p.n.length > 9 ? p.n.split(' ').pop() : p.n, cx + cw / 2, cy + ch - 11, own ? (on ? 13 : 9) : 4, 1, 'center');
    if (!own) lockIco(cx + cw - 14, cy + 4);
    BTNS.push({ x: cx + 2, y: cy, w: cw - 4, h: ch, id: 'ptSel' + i });
  });
  const p = PETS[PTUI.sel], own = petOwn(p.id), on = SAVE.pet === p.id, dy = top + Math.ceil(PETS.length / cols) * (ch + 4) + 6, dh = y + h - 40 - dy;
  R(ctx, x + 10, dy, w - 20, dh, 8); R(ctx, x + 11, dy + 1, w - 22, dh - 2, 18);
  drawText(p.n, x + 18, dy + 8, 9, 2, 'left', 8);
  drawText(p.k, x + w - 18, dy + 12, 4, 1, 'right');
  let ly = dy + 30;
  drawText('GÜCÜ', x + 18, ly, 13, 1, 'left'); ly += 11;
  for (const l of wrapText(p.pw, w - 40, 1)) { drawText(l, x + 18, ly, 15, 1, 'left'); ly += 10; }
  ly += 6;
  for (const l of wrapText(p.st, w - 40, 1).slice(0, 5)) { drawText(l, x + 18, ly, 2, 1, 'left'); ly += 10; }
  const by = dy + dh - 30;
  if (own) button(on ? 'BIRAK' : 'YANINA AL', x + w - 128, by, 110, 22, 'ptUse', !on);
  else if (p.need) { drawText('KAZANMAK İÇİN: ' + p.needD, x + 18, by + 4, 9, 1, 'left'); drawText(fmtInt(Math.min(petNeedV(p), p.needN)) + ' / ' + fmtInt(p.needN), x + 18, by + 15, 4, 1, 'left'); }
  else { button(fmtInt(p.cost) + ' ALTIN', x + w - 128, by, 110, 22, 'ptBuy', SAVE.coins >= p.cost); drawText('SENDE ' + fmtInt(SAVE.coins), x + 18, by + 8, 4, 1, 'left'); }
  button('GERİ', x + 10, y + h - 32, w - 20, 24, 'ptBack', true);
  if (PTUI.msgT > 0) { PTUI.msgT -= frameDt || 1 / 60; drawText(PTUI.msg, W / 2, dy - 10, 9, 1, 'center', 8); }
}
function ptMsg(s) { PTUI.msg = s; PTUI.msgT = 1.6; }
function petBuy(i) {
  const p = PETS[i]; if (petOwn(p.id) || p.need) return false;
  if (SAVE.coins < p.cost) { ptMsg('ALTIN YETMİYOR: ' + fmtInt(p.cost - SAVE.coins) + ' DAHA'); sfx('deny'); buzz(30); return false; }
  SAVE.coins -= p.cost; SAVE.pets.push(p.id); SAVE.pet = p.id; writeSave(); eqCalc(); ptMsg(p.n + ' YANINDA'); sfx('record'); buzz([20, 40, 20]); return true;
}
function petUse(i) { const p = PETS[i]; if (!petOwn(p.id)) return false; SAVE.pet = SAVE.pet === p.id ? '' : p.id; writeSave(); eqCalc(); ptMsg(SAVE.pet ? p.n + ' YANINDA' : 'YOLDAŞ BIRAKILDI'); sfx('equip'); return true; }
function drawPetBtn() {
  const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 258, p = SAVE.pet && PET[SAVE.pet];
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  petIcon(p || PETS[0], x + 4, y + 3, 1);
  drawText('YOLDAŞLAR', x + 24, y + 8, 9, 1, 'left');
  drawText(p ? p.n : 'YOK', x + w - 6, y + 8, p ? 13 : 4, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'ptOpen' });
}
function drawMenu() {
  if (PTUI.open) { drawPetPage(); return; }
  drawMenu__v14a();
  if (!CRE.open && !CHO.on && !TRUI.open && !PRUI.open && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open) drawPetBtn();
}
function onButton(id) {
  if (id === 'ptNone') return;
  if (id === 'ptOpen') { sfx('click'); PTUI.open = true; PTUI.sel = Math.max(0, PETS.findIndex((p) => p.id === SAVE.pet)); return; }
  if (id === 'ptBack') { sfx('click'); PTUI.open = false; return; }
  if (/^ptSel\d+$/.test(id)) { PTUI.sel = +id.slice(5); sfx('tab'); return; }
  if (id === 'ptBuy') { petBuy(PTUI.sel); return; }
  if (id === 'ptUse') { petUse(PTUI.sel); return; }
  onButton__v14a(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (PTUI.open) { PTUI.open = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !PTUI.open) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  const k = e.key, n = PETS.length;
  if (k === 'Escape' || k === 'Backspace') PTUI.open = false;
  else if (k === 'ArrowLeft') PTUI.sel = (PTUI.sel + n - 1) % n;
  else if (k === 'ArrowRight') PTUI.sel = (PTUI.sel + 1) % n;
  else if (k === 'ArrowUp') PTUI.sel = (PTUI.sel + n - 4) % n;
  else if (k === 'ArrowDown') PTUI.sel = (PTUI.sel + 4) % n;
  else if (k === 'Enter' || k === ' ') { if (petOwn(PETS[PTUI.sel].id)) petUse(PTUI.sel); else petBuy(PTUI.sel); }
}, true);
