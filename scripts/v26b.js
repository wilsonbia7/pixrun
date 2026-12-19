
/* ===== v26b · HİKÂYE KISIMLARA AYRILIR
   Every chapter (a land) is three parts now, and a part is a short road with an end, not a run from the start of the land:
     I.   from the land's gate to 700 m (on the coast of the swamp, Evren waits in it; in the other lands an enemy camp),
     II.  700 m to 1350 m (an enemy camp again where the land has warriors),
     III. 1350 m to the boss (the chapter's old end: the boss at 1900 m, the road choice, the endings). On the dark road of the last
          chapter, where two bosses come early, part III is the whole land as before.
   The road of a part is the same every time (the seed is fixed per chapter and part: V16-A builds every road from a seed), so a
   part can be learnt. Halfway along stands a KAYIT TAŞI (a balbal stone whose eyes kindle when you pass): after a fall the part
   can go on from the stone, the road the same as before.
   Three golden TAMGAs lie on every part's road, each on a quiet stretch with a line of gold leading to it.
   Three stars a part: BİTİR (finish it), TAMGA (all three), HASARSIZ (not one hurt, the boss fight included). Every star is
   +50 gold the first time; the map shows the stars of each part and of the whole story (81).
   A part opens when the one before it in the same chapter is won (chapters stay open as before; a chapter already finished in
   the old way counts all three of its parts as won). The opening scene of each part tells its own piece of the story, and
   part III adds what the boss says to you.
   The old chapter flow (storyBegin with no part) is untouched: the tests and the bots use it. ===== */

const STP_R = [[40, 700], [700, 1350], [1350, 0]];
const STP_CP = [300, 960, 1650];
const STP_TG = [[130, 270, 600], [790, 940, 1240], [1420, 1560, 1780]];
const STP_CAMP = [320, 990];
const STP = { next: null, seed: 0, laid: [true, true, true], tz: [0, 0, 0], campZ: 0, zs: 0, ze: 0, cpZ: 0, cp: false, cpUsed: false, cpSave: null, T: [], got: [false, false, false], hurt: false, camp: false, obj: [], bal: null, endT: 0, newStars: 0, starsNow: 0, starGold: 0 };
const ROMAN = ['I', 'II', 'III'];

/* ---- the words of every part: [I, II, III] for each land ---- */
const ST_PT = [
  ['SİSLER KITASININ KIYISINA ÇIKTIN. HARABE ORMANI\'NIN KAPISI AÇIK, AĞAÇLAR ESKİ BİR KENTİN TAŞLARINA SARILMIŞ. YOL SENİ İÇERİ ÇAĞIRIYOR.',
   'YIKIK SÜTUNLARIN ARASINDA AYAK İZLERİ VAR, ÇOK BÜYÜK, TEK BİR AYAĞIN İZLERİ. ORMAN SUSTU. BİRİ SENİ İZLİYOR.',
   'İZLER BİR MEYDANDA BİTİYOR. TOPRAK TİTRİYOR, DALLAR KIRILIYOR. ORMANIN BEKÇİSİ UYANDI.'],
  ['ORMANIN ARDINDA TOPRAK YUMUŞADI, HAVA AĞIRLAŞTI. ZEHİRLİ BATAKLIK\'TA ÇAMUR KABARIYOR, ALTINDA KOCA BİR ŞEY KIMILDIYOR.',
   'SİS ÇÖKTÜ. UZAKTA BİR KADIN SESİ ŞARKI SÖYLÜYOR. SESİN GELDİĞİ YERE GİDEN YOLCULAR GERİ DÖNMEMİŞ.',
   'ŞARKI KESİLDİ. SİSİN İÇİNDEN SOLUK BİR YÜZ ÇIKTI, KOLLARI DAL GİBİ UZUN. NEFESİNİ TUT.'],
  ['BATAKLIK BİTTİ, ÖNÜNDE DURMUŞ SAATLERİN KENTİ VAR. SAAT KULESİ\'NİN ÇANLARI YÜZ YILDIR ÇALMIYOR.',
   'KULELERİN TEPESİNDEN TAŞLAR DÜŞÜYOR. DÜŞMÜYOR, BIRAKILIYOR. GÖKYÜZÜNDE KOCA BİR GÖLGE DÖNÜYOR.',
   'ÇANLAR BİRDEN ÇALDI. KANATLAR RÜZGÂRI YARDI. KARAKUŞ YUVASINI KORUYOR.'],
  ['YOL KRİSTALLERİN İÇİNE GİRİYOR. KRİSTAL ÇEKİRDEK\'TE HER ADIMIN YANKISI SANA GERİ DÖNÜYOR.',
   'KRİSTALLERİN İÇİNDE DONMUŞ YÜZLER VAR. BİRİ GÖZLERİNİ AÇTI MI, YOKSA IŞIK MI OYNADI?',
   'ÇEKİRDEK ÇATLADI. YEDİ BAŞIN YEDİSİ DE SANA DÖNDÜ. YELBEGEN AÇ.'],
  ['KRİSTALLER KARARDI, YERİNİ KÜL ALDI. KÜL DAĞI\'NIN ETEKLERİNDE TOPRAK SICAK, GÖK KIZIL.',
   'LAV IRMAKLARI YOLU KESİYOR. DAĞIN İÇİNDEN BİR YÜREK GİBİ VURAN BİR SES GELİYOR.',
   'DAĞIN KALBİ AÇILDI. ATEŞ DEVİ AYAĞA KALKTI, ALEVLERİ SENİ ARIYOR.'],
  ['DAĞIN ALTINA İNDİN. ERLİK\'İN YERALTI\'NDA IŞIK YOK, YALNIZ ZİNCİR SESLERİ VE ESKİ DUALAR.',
   'GÖLGELER ADINI FISILDIYOR. ERLİK BİR ELÇİ GÖNDERMİŞ, YOLUNU KESSİN DİYE.',
   'KEMİK MIZRAKLAR PARLADI. ELÇİ KARŞINDA: ERLİK\'İN SÖZÜNÜ GETİRDİ.'],
  ['YERALTINDAN ÇIKTIN, GÖZLERİN KAMAŞTI. AK BUZUL BEMBEYAZ, SOĞUK NEFESİNİ DONDURUYOR.',
   'BUZUN ALTINDA BİR ŞEY YÜRÜYOR. ÇATLAKLAR SENİNLE AYNI YÖNE İLERLİYOR.',
   'BUZ PATLADI. DONMUŞ CANAVAR UYANDI, SOĞUĞU SANA DOĞRU YÜRÜYOR.'],
  ['BUZ ERİDİ, KUM BAŞLADI. TAKLAMAKAN\'DA SU YOK, YOL YOK, YALNIZ SERAPLAR VAR.',
   'UFUKTA BİR KENT BELİRDİ, SONRA KAYBOLDU. KUMLAR KENDİ KENDİNE DÖNÜYOR.',
   'HORTUM AYAĞA KALKTI. KUM CİNİ SERABINI BOZDUĞUN İÇİN ÖFKELİ.'],
  ['KUMLARIN SONUNDA GÖKTEN DÜŞEN YILDIZIN VADİSİ. YILDIZ VADİSİ\'NDE GECE HİÇ BİTMİYOR.',
   'YILDIZ TAŞLARI YOLU AYDINLATIYOR. KAF DAĞI ARTIK ÇOK YAKIN, ARDINDA KITANIN SONU.',
   'VADİNİN BEKÇİSİ SENİ BEKLİYORDU. BU SON KAPI.']
];
// what the boss says before part III
const ST_THREAT = {
  tg: 'TEPEGÖZ: "TEK GÖZÜM VAR AMA SENİ GÖRMEYE YETER."',
  albasti: 'ALBASTI: "NEFESİN NE GÜZEL. BANA VER."',
  karakus: 'KARAKUŞ: "GÖKTEN BAKINCA HERKES KÜÇÜKTÜR, YOLCU."',
  yelbegen: 'YELBEGEN: "YEDİ BAŞ, YEDİ AÇLIK. SEN TEK LOKMASIN."',
  atesdevi: 'ATEŞ DEVİ: "KÜL OLAN HER ŞEY BENİMDİR."',
  elci: 'ELÇİ: "ERLİK SENİ ÇAĞIRIYOR. GELMEZSEN ZİNCİR GELİR."',
  buzcan: 'BUZ CANAVARI: "SICAK KANIN DONSUN."',
  kumcin: 'KUM CİNİ: "BURADA YOL YOK. YALNIZ BEN VARIM."',
  kokboz: 'KÖK BOZ AT: "VADİYİ GEÇEN OLMADI. SEN DE GEÇEMEZSİN."',
  golge: 'GÖLGEN: "BEN SENİN GİTMEDİĞİN YOLUM."'
};
function stpText(ch, p) {
  const t = (ST_PT[ch] && ST_PT[ch][p]) || '';
  if (p < 2) return t;
  const k = stBoss(ch); return t + ' ' + (ST_THREAT[k] || '');
}

/* ---- the save: won parts (a bit each), stars (three bits a part) ---- */
function stpFix() {
  if (typeof SAVE.stW !== 'number') SAVE.stW = 0;
  if (!Array.isArray(SAVE.stS) || SAVE.stS.length !== 27) SAVE.stS = Array.from({ length: 27 }, (_, i) => (Array.isArray(SAVE.stS) && SAVE.stS[i] | 0) & 7);
  if (!SAVE.stMig) { for (let c = 0; c < ST_PLAY; c++) if (stDone(c)) SAVE.stW |= 7 << (c * 3); SAVE.stMig = 1; }
}
function stpWon(ch, p) { stpFix(); return !!(SAVE.stW & (1 << (ch * 3 + p))); }
function stpOpen(ch, p) { return p === 0 || allOpen() || stpWon(ch, p - 1); }
function stpStars(ch, p) { stpFix(); return SAVE.stS[ch * 3 + p] | 0; }
function stpStarN(m) { return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1); }
function stpTotal() { stpFix(); let n = 0; for (const m of SAVE.stS) n += stpStarN(m); return n; }
function stpChStars(ch) { let n = 0; for (let p = 0; p < 3; p++) n += stpStarN(stpStars(ch, p)); return n; }
function stpOn() { return stOn() && STORY.part >= 0; }
function stpLand(ch) { return stTheme(ch) * WORLD_LEN; }
function stpWhole(ch) { return ch === ST_LAST() && stKara(); }   // the dark road's last chapter: part III is the whole land
STORY.part = -1;

/* ---- the start of a part ---- */
function stPartBegin(ch, p, fromCp) { STP.next = { ch, p, cp: !!fromCp }; storyBegin(ch); }
function storyBegin(ch) {
  let N = STP.next; STP.next = null;
  if (!N && STORY.part >= 0) N = { ch, p: ch === STORY.ch ? STORY.part : 0, cp: false };   // a retry keeps the part, the next chapter starts at I
  if (!N) { STORY.part = -1; V26.seed = 0; storyBegin__v36(ch); return; }
  ch = clamp(ch | 0, 0, ST_PLAY - 1);
  const p = clamp(N.p | 0, 0, 2);
  STORY.part = p;
  STP.seed = (0x5eed00 + ch * 977 + p * 131) >>> 0;
  const L = stpLand(ch), whole = p === 2 && stpWhole(ch);
  STP.zs = L + (whole ? 40 : STP_R[p][0]); STP.ze = p < 2 ? L + STP_R[p][1] : 0;
  STP.cpZ = L + (whole ? 1000 : STP_CP[p]);
  STP.tz = (whole ? [200, 1050, 1300] : STP_TG[p]).map((o) => L + o);
  STP.campZ = p < 2 && kmpHas(stTheme(ch)) ? L + STP_CAMP[p] : 0;
  STP.endT = 0; STP.newStars = 0; STP.starGold = 0;
  if (N.cp && STP.cpSave && STP.cpSave.ch === ch && STP.cpSave.p === p) {
    STP.got = STP.cpSave.got.slice(); STP.hurt = STP.cpSave.hurt; STP.cp = true; STP.cpUsed = true;
  } else { STP.got = [false, false, false]; STP.hurt = false; STP.cp = false; STP.cpUsed = false; STP.cpSave = null; }
  STP.laid = [true, true, true]; STP.camp = true;   // nothing of the part is laid while the chapter's own start builds its road
  V26.seed = STP.seed;
  try { storyBegin__v36(ch); } finally { V26.seed = 0; }
  STP.T = []; for (const o of STP.obj) if (o) o.visible = false;
  STP.laid = STP.got.slice(); STP.camp = false;
  KMP.on = false;
  const z = STP.cp ? STP.cpZ + 2 : STP.zs;
  dist = z; resetSpawner(z + 30); resetProps(z - 12); spawnProps(175); lastKm = Math.floor(z / 1000); updateDayNight();
  curTheme = themeAt(z); spawnAll(); PG.lastD = dist;
  STORY.km = Math.floor((z - STORY.z0) / 1000);
  if (STP.cp) { STORY.typed = 1e9; storyGo(); bigText('KAYIT TAŞI', 1.2); }
}
// the fixed seed of a part goes in before the spawner is built
const V26 = { seed: 0 };
function resetRun() {
  resetRun__v36();
  if (V26.seed) { RUN8.seed = V26.seed >>> 0; RUN8.orders = {}; resetSpawner(40); }
}

/* ---- the words ---- */
function stLore(ch) {
  if (STORY.on && STORY.part >= 0 && ch === STORY.ch && STATE === 'story') return stpText(ch, STORY.part);
  return stLore__v36(ch);
}
function drawStoryIntro() {
  drawStoryIntro__v36();
  if (STORY.part < 0) return;
  const a = clamp((STORY.it - 0.3) / 0.6, 0, 1);
  fxText(ROMAN[STORY.part] + '. KISIM  ·  ' + ['YOLA ÇIKIŞ', 'DERİNLERE', 'PATRONUN EŞİĞİ'][STORY.part], W / 2, H * 0.17 + 22, 10, a, ['#fff0c0', '#ffd23a', '#c08a2a'], 0);
  const m = stpStars(STORY.ch, STORY.part);
  for (let i = 0; i < 3; i++) v26Star(W / 2 - 22 + i * 16, H * 0.17 + 34, m & (1 << i), a);
}
function v26Star(x, y, on, a) {
  x = Math.round(x); y = Math.round(y);
  ctx.globalAlpha = a == null ? 1 : a;
  const c = on ? 9 : 18, e = on ? 7 : 4;
  R(ctx, x + 4, y, 3, 2, e); R(ctx, x + 3, y + 2, 5, 2, c); R(ctx, x, y + 4, 11, 2, c); R(ctx, x + 2, y + 6, 7, 2, c); R(ctx, x + 1, y + 8, 3, 2, c); R(ctx, x + 7, y + 8, 3, 2, c);
  ctx.globalAlpha = 1;
}

/* ---- the road of a part: where the boss may come, the camps, the tamgas ---- */
function storySlots(th) {
  const L = storySlots__v36(th);
  if (!L || !stpOn() || STORY.part === 2) return L;
  const bk = stBoss(STORY.ch);
  return L.filter((s) => s[1] !== bk && s[1] !== 'golge' && s[1] !== stBoss__v15c(STORY.ch));
}
function stpQuiet(z0, len) {
  if (KMP.on && z0 + len > KMP.zA - 50 && z0 < KMP.zE + 10) return false;   // (the camp is laid ahead of the hero: only its stretch is closed)
  if (CR.on || TG.on || ARN.on || (BIO.on && z0 < BIO.zB + 10) || REALM.ph !== 'off' || HORSE.ph !== 'off' || ANKA.ph !== 'off') return false;
  if (inCave(z0 + len, 10) || inCave(z0, 10)) return false;
  if (typeof nebWarpAt === 'function' && nebWarpAt(z0, len + 20)) return false;
  return true;
}
function tgPlan(z0, nb) {
  if (stpOn() && STATE !== 'menu' && stpPlan(z0, nb)) return true;
  return tgPlan__v36(z0, nb);
}
function stpPlan(z0, nb) {
  const end = STP.ze ? STP.ze - 40 : STP.zs + 2000;
  // the camp of the part (I and II)
  if (STP.campZ && !STP.camp && z0 >= STP.campZ && z0 < end - 260 && z0 + 200 < nb - 200 && stpQuiet(z0, 200) && [-1, 0, 1].every((l) => laneFree(l, z0))) {
    if (Math.random === GEN.f) GEN.r = genSeed(Math.round(z0 * 8) + 227);
    STP.camp = true; KMP.done.add(Math.floor(z0 / WORLD_LEN)); kmpLay(z0, themeAt(z0));
    return true;
  }
  // the tamgas
  for (let i = 0; i < 3; i++) {
    if (STP.laid[i] || z0 < STP.tz[i] || z0 > end - 30) continue;
    if (!stpQuiet(z0, 24)) return false;
    const free = [-1, 0, 1].filter((l) => laneFree(l, z0) && laneFree(l, z0 + 0.1));
    if (!free.length) return false;
    const lane = free[Math.floor(hash(STP.seed + i * 131 + Math.round(z0)) * free.length)], zc = z0 + 14;
    for (let d = 3; d <= 10; d += 2.4) addCoin(lane, z0 + d, 0.7);
    STP.laid[i] = true; STP.T.push({ i, z: zc, lane, y: 1.15, got: false, gone: false });
    for (let k = 0; k < 3; k++) SP.busy[k] = Math.max(SP.busy[k], zc + 6);
    SP.cursor = Math.max(SP.cursor, zc + 8); SP.minNext = Math.max(SP.minNext || 0, zc + 8);
    return true;
  }
  return false;
}

/* ---- the things on the road: the tamgas and the stone ---- */
function stpTamgaObj(i) {
  if (!STP.obj[i]) {
    const g = makeModel(cached('v26:tamga', () => {
      const m = new MB();
      m.box(0x6a4a2a, 0, 0, 0, 0.86, 0.86, 0.1, 0, 0, PI / 4); m.box(0x8a6a3a, 0, 0, 0.02, 0.7, 0.7, 0.1, 0, 0, PI / 4);
      m.gbox(0xffd23a, 0, 0.02, 0.09, 0.1, 0.62, 0.05); m.gbox(0xffd23a, -0.14, 0.2, 0.09, 0.08, 0.3, 0.05, 0, 0, 0.7); m.gbox(0xffd23a, 0.14, 0.2, 0.09, 0.08, 0.3, 0.05, 0, 0, -0.7);
      m.gbox(0xfff0a0, 0, -0.2, 0.09, 0.26, 0.08, 0.05); m.gsph(0xfff0c0, 0, 0.42, 0.09, 0.07);
      return m.done();
    }), false);
    scene.add(g); STP.obj[i] = g;
  }
  return STP.obj[i];
}
function stpBal() {
  if (!STP.bal) {
    const g = makeModel(cached('ev:balbal', () => evModel('balbal')));
    const e = makeModel(cached('ev:beyes', () => evModel('beyes'))); e.position.set(0, 1.74, 0.2); g.add(e); g.userData.eyes = e;
    shadowAll(g, true); g.scale.setScalar(EV_SCALE.balbal || 2.2); scene.add(g); STP.bal = g;
  }
  return STP.bal;
}
function stpHide() { for (const o of STP.obj) if (o) o.visible = false; if (STP.bal) STP.bal.visible = false; }
function stpTick() {
  if (!stpOn() || (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause' && STATE !== 'dying' && STATE !== 'story')) { if (STATE === 'menu') stpHide(); return; }
  // the stone
  const B = stpBal(), bz = STP.cpZ - dist;
  B.visible = bz > -8 && bz < 170;
  if (B.visible) { B.position.set(ROAD_HALF + 1.9, 0, zOf(STP.cpZ)); B.rotation.y = -PI / 2 + 0.35; B.userData.eyes.visible = STP.cp && Math.sin(time * 5) > -0.7; }
  if (!STP.cp && STATE === 'run' && dist >= STP.cpZ) {
    STP.cp = true; STP.cpSave = { ch: STORY.ch, p: STORY.part, got: STP.got.slice(), hurt: STP.hurt };
    bigText('KAYIT TAŞI', 1.2); floatText('DÜŞERSEN BURADAN SÜRERSİN', W / 2, H * 0.36, 0.85, 1.6); sfx('kut'); buzz([20, 30, 20]);
    sparks(ROAD_HALF + 1.9, 3.4, STP.cpZ, 24, [0xffd23a, 0xfff0c0, 0xff9a3a], 4, 0.8, 0.09, 1);
  }
  // the tamgas
  for (const T of STP.T) {
    const o = stpTamgaObj(T.i), a = T.z - dist;
    if (T.got || T.gone || a < -6 || a > 170) { o.visible = false; if (!T.got && a < -6) T.gone = true; continue; }
    o.visible = true; o.position.set(laneX(T.lane), T.y + 0.12 * Math.sin(time * 3 + T.i), zOf(T.z)); o.rotation.y = time * 2.2;
    if (Math.random() < 0.25) addPart(laneX(T.lane) + rnd(-0.4, 0.4), T.y + rnd(-0.4, 0.4), T.z + rnd(-0.3, 0.3), 0, rnd(0.4, 1.0), 0, 0.5, pick([0xffd23a, 0xfff0c0]), 0.06, -1, true);
    if (STATE === 'run' && !PL.dead && Math.abs(a) < 1.3 && Math.abs(laneX(T.lane) - PL.x) < 1.25 && Math.abs(PL.y + 1.0 - T.y) < 1.9) {
      T.got = true; STP.got[T.i] = true; o.visible = false;
      const n = STP.got.filter(Boolean).length;
      sfx('kut'); buzz([15, 20, 15]); flash = Math.max(flash, 0.05); score += 1000 * mult();
      sparks(laneX(T.lane), T.y, T.z, 30, [0xffd23a, 0xfff0c0, 0xffffff], 5, 0.7, 0.09, 1);
      floatText('TAMGA ' + n + '/3', W / 2, H * 0.32, 1.1, 1.1);
      if (n === 3) bigText('ÜÇ TAMGA!', 1.2);
    }
  }
  // the end of parts I and II: past the line, with no fight still going
  if (STORY.part < 2 && STATE === 'run' && STORY.ph === 'run' && dist >= STP.ze && !CR.on && !TG.on && !ARN.on && !KMP.on && FIN.ph === 'off' && !PL.dead) {
    STORY.ph = 'end'; STORY.beat = false; STORY.endT = 0.6; bigText(ROMAN[STORY.part] + '. KISIM TAMAM', 1.2);
  }
}

/* ---- the end of a part ---- */
function stpScore(won) {
  STP.newStars = 0; STP.starGold = 0; STP.starsNow = 0;
  if (!won) return;
  stpFix();
  const i = STORY.ch * 3 + STORY.part, m = 1 | (STP.got.every(Boolean) ? 2 : 0) | (STP.hurt ? 0 : 4), old = SAVE.stS[i] | 0, add = m & ~old;
  STP.starsNow = m; STP.newStars = stpStarN(add); STP.starGold = 50 * STP.newStars;
  SAVE.stS[i] = old | m; SAVE.stW |= 1 << i;
  if (STP.starGold) SAVE.coins = Math.floor(SAVE.coins) + STP.starGold;
}
function storyFinish(won) {
  if (STATE === 'over') return;
  if (!stpOn()) { storyFinish__v36(won); return; }
  if (STORY.part === 2) { storyFinish__v36(won); stpScore(won); writeSave(); return; }
  if (won) pgEnd();
  STATE = 'over'; overT = 0; STORY.won = won; STORY.key = false; STORY.endNew = false;
  STORY.pay = won ? 100 + 50 * STORY.part : 0; coinsRun += STORY.pay;
  SAVE.coins += coinsRun; SAVE.shards += NEB.shardsRun;
  stpScore(won);
  if (won) fireworks(4);
  writeSave();
  sfx(won ? 'record' : 'over');
  staticLevel(0.015);
}
function stpOverOwn() { return stpOn() && (STORY.part < 2 || !STORY.won) && !ENDP.open; }
function stpOverAfter() { if (stpOn() && STORY.won && !ENDP.open) stpStarStrip(Math.round(H * 0.035)); }
function stpStarStrip(y) {
  const w = Math.min(W - 24, 236), x = Math.round(W / 2 - w / 2), m = STP.starsNow;
  panel(x, y, w, 34);
  const lab = ['BİTİR', 'TAMGA', 'HASARSIZ'];
  for (let i = 0; i < 3; i++) { const cx = x + 14 + i * Math.round((w - 28) / 3); v26Star(cx, y + 8, m & (1 << i)); drawText(lab[i], cx + 15, y + 10, m & (1 << i) ? 9 : 4, 1, 'left'); }
  if (STP.starGold) drawText('+' + STP.starGold, x + w - 8, y + 22, 9, 1, 'right');
}
function drawStpOver() {
  dim();
  const ch = STORY.ch, p = STORY.part, won = STORY.won, cpOk = !won && STP.cp;
  const w = Math.min(W - 24, 236), h = (won ? 250 : cpOk ? 262 : 230), x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.15);
  panel(x, y, w, h);
  drawText(won ? ROMAN[p] + '. KISIM TAMAM' : ROMAN[p] + '. KISIM BİTTİ', W / 2, y + 12, won ? 9 : 12, 2, 'center', 8);
  drawText('BÖLÜM ' + (ch + 1) + '  ' + ST_SHORT[ch], W / 2, y + 32, 15, 1, 'center', 8);
  if (!won) drawText(deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN!' : 'ÇARPIŞMA!', W / 2, y + 45, 4, 1, 'center', 8);
  // the stars (or the tamgas found so far)
  const sy = y + 60, lab = ['BİTİR', 'TAMGA', 'HASARSIZ'], m = won ? STP.starsNow : (STP.got.every(Boolean) ? 2 : 0) | (STP.hurt ? 0 : 4);
  for (let i = 0; i < 3; i++) { const cx = x + 14 + i * Math.round((w - 28) / 3); v26Star(cx, sy, m & (1 << i), won || i ? 1 : 0.4); drawText(lab[i], cx + 15, sy + 2, m & (1 << i) ? 9 : 4, 1, 'left'); }
  const rows = [['YOL', fmtKm(Math.max(0, dist - (STP.cpUsed ? STP.cpZ : STP.zs))), 11], ['TAMGA', STP.got.filter(Boolean).length + '/3', 9], ['ALTIN', '+' + fmtInt(coinsRun) + (STP.starGold ? ' +' + STP.starGold : ''), 9], ['PUAN', fmtInt(score), 7]];
  const r0 = sy + 22;
  rows.forEach(([k, v, t], i) => { const ry = r0 + i * 20; drawText(k, x + 14, ry, 15, 1); drawText(v, x + w - 14, ry - 3, t, v.length > 9 ? 1 : 2, 'right', 8); R(ctx, x + 12, ry + 13, w - 24, 1, 18); });
  let by = r0 + rows.length * 20 + 8;
  if (won) {
    if (STP.newStars) drawText('YENİ YILDIZ ' + STP.newStars + '  +' + STP.starGold + ' ALTIN', W / 2, by - 2, 9, 1, 'center', 8);
    button(ROMAN[p + 1] + '. KISIMA GEÇ', x + 14, by + 10, w - 28, 34, 'stNextP', true);
    button('HARİTA', x + 14, by + 50, (w - 34) / 2, 26, 'stMap', false);
    button('MENÜ', x + 20 + (w - 34) / 2, by + 50, (w - 34) / 2, 26, 'menu', false);
  } else {
    if (cpOk) { button('TAŞTAN DEVAM', x + 14, by, w - 28, 34, 'stCp', true); by += 40; }
    button(cpOk ? 'BAŞTAN' : 'TEKRAR', x + 14, by, w - 28, cpOk ? 26 : 34, 'retry', !cpOk);
    by += cpOk ? 32 : 40;
    button('HARİTA', x + 14, by, (w - 34) / 2, 26, 'stMap', false);
    button('MENÜ', x + 20 + (w - 34) / 2, by, (w - 34) / 2, 26, 'menu', false);
  }
}

/* ---- the map: three parts under every stop ---- */
STMAP.part = 0;
function drawStoryMap() {
  drawStoryMap__v36();
  const s = STMAP.sel; if (s >= ST_PLAY) return;
  stpFix();
  const x0 = 8, y0 = Math.round(H * 0.04), w = W - 16, h = H - y0 - 12, cy = y0 + h - 108, cx = x0 + 10, cw = w - 20;
  if (!stpOpen(s, STMAP.part)) STMAP.part = 0;
  BTNS.push({ x: cx, y: cy, w: cw, h: 96, id: 'stNone' });
  R(ctx, cx, cy, cw, 96, 8); R(ctx, cx + 1, cy + 1, cw - 2, 94, 18); R(ctx, cx + 3, cy + 3, cw - 6, 90, 14);
  const bk = stBoss(s);
  drawText('BÖLÜM ' + (s + 1) + '  ' + ST_SHORT[s], cx + 10, cy + 9, 9, 1, 'left', 8);
  drawText('PATRON: ' + (ST_BOSS_NAME[bk] || ''), cx + 10, cy + 23, 12, 1, 'left', 8);
  v26Star(cx + cw - 64, cy + 7, true); drawText(stpChStars(s) + '/9', cx + cw - 48, cy + 9, 9, 1, 'left');
  if (s > 0) { const d = stDarkCh(s); button(d ? 'KARA YOL' : 'AK YOL', cx + cw - 84, cy + 21, 74, 18, 'stPath', false); }
  const tw = Math.floor((cw - 20 - 8) / 3);
  for (let p = 0; p < 3; p++) {
    const bx = cx + 10 + p * (tw + 4), by = cy + 44, op = stpOpen(s, p), sel = STMAP.part === p, won = stpWon(s, p), m = stpStars(s, p);
    R(ctx, bx, by, tw, 22, sel ? 9 : 8); R(ctx, bx + 1, by + 1, tw - 2, 20, sel ? 17 : op ? 14 : 18);
    drawText(ROMAN[p], bx + 6, by + 7, op ? (sel ? 9 : 15) : 4, 1, 'left');
    if (op) for (let i = 0; i < 3; i++) v26Star(bx + tw - 40 + i * 12, by + 6, m & (1 << i), won ? 1 : 0.5);
    else drawText('KİLİTLİ', bx + tw - 6, by + 7, 4, 1, 'right');
    BTNS.push({ x: bx, y: by, w: tw, h: 22, id: 'stPrt' + p });
  }
  const bw = Math.round((cw - 26) * 0.62), op = stpOpen(s, STMAP.part);
  button(op ? ROMAN[STMAP.part] + '. KISIMI BAŞLAT' : 'ÖNCE ' + ROMAN[STMAP.part - 1] + '. KISIM', cx + 10, cy + 70, bw, 22, 'stGo', op);
  button('GERİ', cx + 16 + bw, cy + 70, cw - 26 - bw, 22, 'stClose', false);
  drawText('HİKÂYE YILDIZLARI ' + stpTotal() + '/81', x0 + 14, y0 + 48, 9, 1, 'left', 8);
}
function stpButton(id) {
  if (/^stPrt\d$/.test(id)) { const p = +id.slice(5); if (stpOpen(STMAP.sel, p)) { if (STMAP.part !== p) { STMAP.part = p; sfx('tab'); } } else sfx('click'); return true; }
  if (id === 'stGo') { if (STATE === 'menu' && STMAP.sel < ST_PLAY && stpOpen(STMAP.sel, STMAP.part)) { sfx('click'); stPartBegin(STMAP.sel, STMAP.part, false); } return true; }
  if (id === 'stNextP') { sfx('click'); stPartBegin(STORY.ch, Math.min(2, STORY.part + 1), false); return true; }
  if (id === 'stCp') { sfx('click'); stPartBegin(STORY.ch, STORY.part, true); return true; }
  return false;
}
// the part a stop opens on: the furthest one open, or the first when all three are won
function stpPickPart(i) { let q = 0; if (i < ST_PLAY) { for (let p = 0; p < 3; p++) if (stpOpen(i, p)) q = p; if (stpWon(i, 2)) q = 0; } STMAP.part = q; }
function stpHud() {
  if (stpOn() && (STATE === 'run' || STATE === 'count' || STATE === 'pause')) {
    drawText(ROMAN[STORY.part] + '. KISIM  ·  TAMGA ' + STP.got.filter(Boolean).length + '/3', W - 6, 50, 9, 1, 'right', 8);
    if (STORY.part < 2) {   // how far to the part's end
      const k = clamp((dist - STP.zs) / (STP.ze - STP.zs), 0, 1), bw = 70, bx = W - 6 - bw;
      R(ctx, bx, 62, bw, 4, 8); R(ctx, bx + 1, 63, Math.round((bw - 2) * k), 2, 9);
      const c = Math.round((bw - 2) * clamp((STP.cpZ - STP.zs) / (STP.ze - STP.zs), 0, 1)); R(ctx, bx + 1 + c, 61, 1, 6, STP.cp ? 9 : 15);
    }
  }
}
