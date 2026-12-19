/* ===== v25a · PATRONLAR ÇEŞİTLENİR, KAHRAMAN DAHA ÇOK HAREKET EDER, ÜÇ HATA
   1. Every boss fought with the same three: a rock to the lane, a wave to jump, a log to slide under. Now each has its own set
      (the shared rock stays in the first two stages: it is the one you hurl back). New patterns, built on the strike:
      ŞOK DALGASI (a ring spreads from him: jump), ÇİFT DALGA (two rings close together: jump twice, the second jump can be in
      the air), ALÇAK SAVURMA (a low bar sweeps the road: slide), ALDATMACA (the mark flips to other lanes late: watch it),
      ZEMİN (one lane goes bad for a while and the strikes dance on the other two: the arena shrinks), PEŞİNDE (blows fall where
      you stand, one beat after another: keep moving), ÇENELER, ÜÇ BAŞ, TÜY YAĞMURU. Each boss names them his own way.
   2. The hero moves more in the arena: a jump can be jumped again in the air (ÇİFT ZIPLAMA), two quick swipes the same way (or a
      swipe while sliding) is an ATILMA (straight to the lane, untouchable for a moment, a dodge that counts as perfect), and lane
      changes are quicker while he fights.
   3. Three bugs: the roadside duel's mark showed over bosses that fight in the arena (the duel refused them but drew its mark
      anyway); damage numbers came out as 3.5000000001 (the difficulty and the items scale the blow): every blow is whole now;
      and the coin sound at chase speed stuttered (coins came two in a frame, then 70-80 ms apart, either side of the merge gate,
      with the pitch stuck at the top): the coins now play on a steady grid with a little arpeggio and a softer long stream. ===== */

/* ---- 3. the bugs ---- */
function hpDamage(n) { return hpDamage__v35(n > 0 ? Math.max(1, Math.round(n)) : n); }
// a safety net: no long decimals ever reach the floating texts
function floatText(str, x, y, scale, life) {
  if (typeof str === 'number') str = String(Math.round(str));
  else if (typeof str === 'string' && /\d\.\d{2,}/.test(str)) str = str.replace(/\d+\.\d{2,}/g, (m) => String(Math.round(+m)));
  return floatText__v35(str, x, y, scale, life);
}
Object.assign(SFXQ, { next: 0, run: 0 });
SFX.coin = function () {
  const ac = AU.ac, now = ac.currentTime, gap = 0.085;
  const at = Math.max(now + 0.005, SFXQ.next || 0);
  if (at - now > 0.12) return;   // the grid is full: this coin rings with the ones before it
  const stream = now - SFXQ.coinT < 0.35; SFXQ.coinT = now;
  SFXQ.step = stream ? (SFXQ.step + 1) % 6 : 0; SFXQ.run = stream ? SFXQ.run + 1 : 0;
  const s = ac.createBufferSource(); s.buffer = coinBuf(ac); s.playbackRate.value = Math.pow(2, [0, 4, 7, 12, 7, 4][SFXQ.step] / 12 * 0.5);
  const g = ac.createGain(); g.gain.value = SFXQ.run > 6 ? 0.7 : 1; s.connect(g); g.connect(AU.sfx);
  s.start(at); SFXQ.next = at + gap;
};

/* ---- 1. the bosses' own attacks ---- */
// what each boss calls them: [the shout when it hurts, the hint the first time]
const ARN_TH = {
  tg: { shock: ['YER SARSINTISI!', 'TEPEGÖZ YERİ DÖVÜYOR: ZIPLA!'], quake: ['ÇİFT DEPREM!', 'İKİ SARSINTI: İKİ KEZ ZIPLA! HAVADA DA ZIPLAYABİLİRSİN'], flip: ['HİLELİ KAYA!', 'KAYA YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], beam: ['SOPA!', 'SOPA ALÇAKTAN GELİYOR: KAY!'] },
  evren: { beam: ['KUYRUK!', 'KUYRUK SAVRULUYOR: KAY!'], jaws: ['ISIRIK!', 'ÇENELER: ÖNCE ORTADA KAL, SONRA KENARA KAÇ!'], floor: ['BATAK!', 'BATAK ŞERİDİ: ORAYA BASMA!'], hunt: ['ZEHİR TÜKÜRÜĞÜ!', 'TÜKÜRÜK PEŞİNDE: DURMA!'], flip: ['SAHTE ISIRIK!', 'EVREN ALDATIR: İŞARETİ İZLE!'] },
  albasti: { shock: ['ÇIĞLIK!', 'ÇIĞLIK DALGASI: ZIPLA!'], quake: ['ÇİFT ÇIĞLIK!', 'İKİ ÇIĞLIK: İKİ KEZ ZIPLA!'], flip: ['ALDATMACA!', 'ALBASTI ALDATIR: İŞARET DEĞİŞİR!'], hunt: ['KARABASAN!', 'KARABASAN PEŞİNDE: DURMA!'], beam: ['SAÇ KAMÇISI!', 'SAÇLAR ALÇAKTAN: KAY!'] },
  karakus: { beam: ['KANAT!', 'KANAT ALÇAKTAN GEÇİYOR: KAY!'], feathers: ['TÜY YAĞMURU!', 'TÜYLER İKİ DALGA: BOŞ ŞERİDİ İZLE!'], flip: ['SAHTE DALIŞ!', 'DALIŞ YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], hunt: ['PENÇE AVI!', 'PENÇE PEŞİNDE: DURMA!'] },
  yelbegen: { triple: ['ÜÇ BAŞ!', 'ÜÇ BAŞ SIRAYLA: KAÇ, KAY, ZIPLA!'], beam: ['ALEV SOLUĞU!', 'ALÇAK ALEV: KAY!'], flip: ['İKİ BAŞLI HİLE!', 'BAŞLAR YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], quake: ['ÇİFT KÜKREME!', 'İKİ DALGA: İKİ KEZ ZIPLA!'] },
  atesdevi: { shock: ['LAV DALGASI!', 'LAV DALGASI: ZIPLA!'], quake: ['ÇİFT YUMRUK!', 'İKİ DALGA: İKİ KEZ ZIPLA! HAVADA DA ZIPLAYABİLİRSİN'], floor: ['LAV GÖLÜ!', 'LAV ŞERİDİ: ORAYA BASMA!'], beam: ['KOR SAVURMA!', 'KOR ALÇAKTAN: KAY!'], flip: ['SAHTE YUMRUK!', 'YUMRUK YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], hunt: ['KOR TOPU!', 'KORLAR PEŞİNDE: DURMA!'] },
  elci: { beam: ['KARA ZİNCİR!', 'KARA ZİNCİR: KAY!'], hunt: ['LANET!', 'LANET PEŞİNDE: DURMA!'], flip: ['ERLİK HİLESİ!', 'İŞARET DEĞİŞİR: İZLE!'], quake: ['ÖLÜ ÇANI!', 'İKİ ÇAN DALGASI: İKİ KEZ ZIPLA!'] },
  buzcan: { shock: ['AYAZ DALGASI!', 'AYAZ DALGASI: ZIPLA!'], quake: ['ÇİFT AYAZ!', 'İKİ DALGA: İKİ KEZ ZIPLA!'], floor: ['BUZ DİKENİ!', 'DİKENLİ BUZ: O ŞERİDE BASMA!'], flip: ['SAHTE SARKIT!', 'SARKIT YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], hunt: ['BUZ OKU!', 'BUZ OKLARI PEŞİNDE: DURMA!'] },
  kumcin: { beam: ['KUM SAVURMASI!', 'KUM ALÇAKTAN: KAY!'], floor: ['BATAN KUM!', 'BATAN KUM: O ŞERİDE BASMA!'], hunt: ['KUM DİKENİ!', 'DİKENLER PEŞİNDE: DURMA!'], flip: ['SERAP!', 'SERAP: İŞARET DEĞİŞİR!'], quake: ['ÇİFT FIRTINA!', 'İKİ DALGA: İKİ KEZ ZIPLA!'] },
  golge: { flip: ['GÖLGE OYUNU!', 'GÖLGE ALDATIR: İŞARET DEĞİŞİR!'], beam: ['GÖLGE ORAĞI!', 'ORAK ALÇAKTAN: KAY!'], hunt: ['KARA İZ!', 'İZİN PEŞİNDE: DURMA!'], quake: ['ÇİFT YANKI!', 'İKİ YANKI: İKİ KEZ ZIPLA!'] },
  kokboz: { shock: ['TOYNAK!', 'TOYNAK DALGASI: ZIPLA!'], quake: ['ŞAHLANMA!', 'İKİ TOYNAK: İKİ KEZ ZIPLA! HAVADA DA ZIPLAYABİLİRSİN'], flip: ['SAHTE HÜCUM!', 'HÜCUM YÖN DEĞİŞTİRİR: İŞARETİ İZLE!'], beam: ['YELE!', 'YELE ALÇAKTAN: KAY!'] }
};
const ARN_TH0 = { shock: ['ŞOK DALGASI!', 'ŞOK DALGASI: ZIPLA!'], quake: ['ÇİFT DALGA!', 'İKİ DALGA: İKİ KEZ ZIPLA!'], beam: ['SAVURMA!', 'ALÇAK SAVURMA: KAY!'], flip: ['ALDATMACA!', 'İŞARET DEĞİŞİR: İZLE!'],
  floor: ['BOZUK ZEMİN!', 'O ŞERİDE BASMA!'], hunt: ['PEŞİNDE!', 'PEŞİNDE: DURMA!'], jaws: ['ÇENE!', 'ÖNCE ORTA, SONRA KENAR!'], triple: ['ÜÇ VURUŞ!', 'KAÇ, KAY, ZIPLA!'], feathers: ['YAĞMUR!', 'BOŞ ŞERİDİ İZLE!'] };
function arnTh(k) { const T = ARN_TH[ARN.kind]; return (T && T[k]) || ARN_TH0[k]; }
// the sets: three stages, the fourth is the third and one more
const ARN_V25 = {
  tg: [['rock', 'wave', 'log', 'grab', 'shock'], ['rock', 'double', 'quake', 'log', 'charge', 'flip', 'grab'], ['double', 'rain', 'quake', 'beam', 'combo', 'charge', 'flip'], 'grab'],
  evren: [['venom', 'rock', 'beam', 'jaws'], ['venom', 'jaws', 'beam', 'floor', 'double'], ['floor', 'jaws', 'beam', 'venom', 'hunt'], 'flip'],
  albasti: [['grab2', 'rock', 'shock', 'flip'], ['grab2', 'flip', 'shock', 'hunt', 'double'], ['flip', 'hunt', 'quake', 'grab2', 'beam'], 'shock'],
  karakus: [['gust', 'charge', 'rock', 'feathers'], ['gust', 'charge', 'beam', 'feathers', 'flip'], ['gust', 'beam', 'feathers', 'charge', 'hunt'], 'flip'],
  yelbegen: [['sweep', 'rock', 'beam', 'triple'], ['sweep', 'triple', 'beam', 'flip', 'double'], ['sweep', 'triple', 'beam', 'flip', 'charge'], 'quake'],
  atesdevi: [['dance', 'rock', 'shock', 'floor'], ['dance', 'meteor', 'floor', 'quake', 'beam'], ['meteor', 'dance', 'floor', 'quake', 'flip'], 'hunt'],
  elci: [['souls', 'rock', 'beam', 'hunt'], ['souls', 'beam', 'hunt', 'flip', 'double'], ['souls', 'hunt', 'flip', 'beam', 'quake'], 'grab'],
  buzcan: [['icewall', 'rock', 'shock', 'icicles'], ['icewall', 'icicles', 'floor', 'quake', 'charge'], ['floor', 'icewall', 'icicles', 'quake', 'flip'], 'hunt'],
  kumcin: [['tornado', 'rock', 'beam', 'floor'], ['tornado', 'floor', 'beam', 'hunt', 'double'], ['tornado', 'floor', 'hunt', 'beam', 'flip'], 'quake'],
  golge: [['parry', 'rock', 'flip', 'mirror'], ['mirror', 'parry', 'flip', 'beam', 'double'], ['mirror', 'parry', 'flip', 'beam', 'hunt'], 'quake'],
  kokboz: [['stampede', 'rock', 'leap', 'shock'], ['stampede', 'leap', 'quake', 'charge', 'double'], ['stampede', 'leap', 'quake', 'flip', 'charge'], 'beam']
};
for (const k in ARN_V25) {
  const D = ARN_DEF[k], P = ARN_V25[k]; if (!D) continue;
  for (let i = 0; i < D.st.length; i++) D.st[i] = Object.assign({}, D.st[i], { pool: i < 3 ? P[i].slice() : P[2].concat(P[3]) });
}
const ARN_NEW = ['shock', 'quake', 'beam', 'flip', 'floor', 'hunt', 'jaws', 'triple', 'feathers'];
function arnPlan(k) {
  if (!ARN_NEW.includes(k)) return arnPlan__v35(k);
  const b = arnBeatLen(), L = arnShuf([-1, 0, 1]), S = arnStage(), T = arnTh(k), all = [-1, 0, 1], other = (l) => all.filter((x) => x !== l);
  ARN_HINT[k] = T[1];   // the hint the first time is his own
  const st = (o) => Object.assign({ k: 'strike', d: 0, tw: S.tw, tf: 0.25, dmg: 24, txt: T[0] }, o);
  const fallV = ARN.kind === 'buzcan' || ARN.kind === 'karakus' || ARN.kind === 'atesdevi' ? 'fall' : 'pillar';
  switch (k) {
    case 'shock': return [st({ v: 'shock', lanes: all, ok: 'jump', tf: 0.7, noCr: true })];
    case 'quake': return [st({ v: 'shock', lanes: all, ok: 'jump', tf: 0.7, noCr: true }), st({ v: 'shock', lanes: all, ok: 'jump', tf: 0.7, noCr: true, d: Math.max(0.8, 2 * b), dmg: 20 })];
    case 'beam': return [st({ v: 'beam', lanes: all, ok: 'roll', tf: 0.55, noCr: true, dmg: 22 })];
    case 'flip': {   // two lanes marked, then late it turns: one of them is the safe one
      const a = [L[0], L[1]], to = [L[2], L[0]];
      return [st({ v: fallV, lanes: a, flip: to, flipL: 0.85, tw: Math.max(S.tw, 2 * b) + 0.5, tf: fallV === 'fall' ? 0.6 : 0.25, dmg: 26 })];
    }
    case 'floor': {   // one lane goes bad; the blows dance on the other two
      const A = L[0], [B, C] = [L[1], L[2]], t0 = S.tw + S.tr, pt = Math.max(S.tw, 2 * b), n = ARN.st >= 3 ? 4 : 3, out = [st({ v: 'pool', lanes: [A], tf: S.tr, linger: (n + 3) * b + 1, dmg: 18 })];
      for (let i = 0; i < n; i++) out.push(st({ v: 'pillar', lanes: [i & 1 ? C : B], d: Math.max(0, t0 - pt + (i + 1) * b), tw: pt, dmg: 22 }));
      return out;
    }
    case 'hunt': { const n = ARN.st >= 3 ? 4 : 3; return Array.from({ length: n }, (_, i) => st({ v: 'fall', mirror: true, lanes: null, d: i * b, tw: Math.max(S.tw, 2 * b), tf: 0.5 })); }
    case 'jaws': { const tw = Math.max(S.tw, 1.5 * b); return [st({ v: 'pillar', lanes: [-1, 1], tw, dmg: 24 }), st({ v: 'pillar', lanes: [0], tw, d: Math.max(0.6, b), dmg: 24 })]; }
    case 'triple': return [st({ v: 'pillar', lanes: [PL.lane], tw: Math.max(S.tw, 1.5 * b) }), st({ v: 'beam', lanes: all, ok: 'roll', tf: 0.55, noCr: true, d: Math.max(0.9, 2 * b), dmg: 22 }), st({ v: 'shock', lanes: all, ok: 'jump', tf: 0.7, noCr: true, d: Math.max(2.0, 4 * b), dmg: 22 })];
    case 'feathers': { const tw = Math.max(S.tw, 1.5 * b), L2 = pick(other(L[0])); return [st({ v: 'fall', lanes: other(L[0]), tw, tf: 0.6, dmg: 20 }), st({ v: 'fall', lanes: other(L2), tw, tf: 0.6, d: Math.max(0.8, 1.5 * b), dmg: 20 })]; }
  }
  return arnPlan__v35(k);
}
// the new shapes: a ring that spreads from him, a bar that sweeps the road low
function arnStrikeObj(v) {
  if (v !== 'shock' && v !== 'beam') return arnStrikeObj__v35(v);
  const P = AP(), key = 'a25:' + v + ':' + ARN.kind;
  return arnPooled(key, () => v === 'shock'
    ? glowObj(key, (m) => { m.glow(G.ring, 0xff3a2a, 0, 0, 0, 1, 1, 1.4, PI / 2, 0, 0); m.glow(G.ring, P.g, 0, 0.05, 0, 0.93, 0.93, 0.8, PI / 2, 0, 0); })
    : glowObj(key, (m) => { const w = 2 * ROAD_HALF + 1.4; m.gbox(0xff3a2a, 0, 0, 0, w, 0.24, 0.34); m.gbox(P.g, 0, 0.2, 0, w - 0.4, 0.1, 0.22); m.gbox(P.g2, 0, -0.18, 0, w - 0.6, 0.08, 0.18); for (const s of [-1, 1]) m.gbox(P.g2, s * w / 2, 0, 0, 0.3, 0.5, 0.5); }));
}
function arnStrikeTick(h, dt) {
  // the feint: late, the marks move to other lanes
  if (h.flip && !h.flipped && h.lanes && h.t >= 0 && h.tw + h.tf - h.t <= h.flipL) {
    h.flipped = true; h.lanes = h.flip;
    if (h.marks) for (const m of h.marks) if (m) m.visible = false;
    if (h.objs) for (const o of h.objs) if (o) o.visible = false;
    h.marks = null; h.objs = null;
    sfx('hiss'); arnDrum('T', 0.9); dangerPulse(0.6); flash = Math.max(flash, 0.04);
    if (!ARN.auto) { const s = toScreen(PL.x, PL.y + 2.6, 0); floatText('HİLE!', s[0], s[1], 0.9, 0.6); }
  }
  const r = arnStrikeTick__v35(h, dt);
  if (h.v === 'shock' || h.v === 'beam') arnWaveFx(h);
  return r;
}
function arnWaveFx(h) {
  if (h.t < h.tw || !h.lanes) return;
  const P = AP(), u = clamp((h.t - h.tw) / h.tf, 0, 1), e = h.done ? h.t - h.t0 : 0;
  if (!h.fx) {
    h.fx = arnStrikeObj(h.v); h.bz0 = arnBz(); h.bx0 = ARN.bx || 0;
    if (h.v === 'shock') { sfx('thud'); sfx('rumble'); addShake(5); arnDust(h.bx0, 0.2, h.bz0 + 1, 18, 5, pick(P.p)); }
    else { sfx('whoosh'); sfx('swing'); }
  }
  const o = h.fx;
  if (h.v === 'shock') {
    const R = Math.max(0.3, Math.hypot(h.bz0, h.bx0) * u + e * 14);
    o.position.set(h.bx0, 0.1, h.bz0); o.scale.set(R, 1, R);
    for (const x of [-2.6, 0, 2.6]) { const dz = R * R - (x - h.bx0) * (x - h.bx0); if (dz > 0 && Math.random() < 0.5) { const z = h.bz0 + Math.sqrt(dz); addPart(x + rnd(-0.8, 0.8), 0.2, dist - z, rnd(-1, 1), rnd(1.5, 3.5), rnd(0, 2), 0.45, pick([0xff3a2a, P.g, P.g2]), 0.09, 4, true); } }
  } else {
    const z = lerp(h.bz0 + 2, 0, u) + e * 18;
    o.position.set(0, 1.05 + 0.06 * Math.sin(time * 24), z); o.rotation.z = 0.04 * Math.sin(time * 9);
    if (Math.random() < 0.7) addPart(rnd(-ROAD_HALF, ROAD_HALF), 1.05 + rnd(-0.2, 0.2), dist - z, 0, rnd(-0.5, 0.5), rnd(1, 3), 0.35, pick([0xff3a2a, P.g, P.g2]), 0.08, 0, true);
  }
}
// where the danger is: the slide-under bar wants a slide, not another lane
function arnDanger() {
  const land = { '-1': 1e9, '0': 1e9, '1': 1e9 }, ln = (x) => clamp(Math.round(x / 2.6), -1, 1); let jump = 1e9, roll = 1e9;
  for (const h of ARN_HAZ) {
    const left = h.tw + h.tf - h.t;
    if (h.k === 'rock' && !h.done && h.t > -0.5) land[h.lane] = Math.min(land[h.lane], left);
    if (h.k === 'charge' && !h.done) land[h.lane] = Math.min(land[h.lane], left);
    if (h.k === 'grab' && !h.done && h.t >= 0) land[ln(h.mx)] = Math.min(land[ln(h.mx)], h.lk ? left : left + 0.4);
    if (h.k === 'wave' && !h.done && h.obj) jump = Math.min(jump, (0.3 - h.z) / h.v);
    if (h.k === 'log' && !h.done && h.t > 0) roll = Math.min(roll, left);
    if (h.k === 'strike') {
      if (h.done && h.v === 'pool' && h.t - h.t0 < h.linger) for (const l of h.lanes) land[l] = Math.min(land[l], 0.05);
      if (h.done || h.t < -0.6 || !h.lanes) continue;
      if (h.ok === 'jump') { if (h.t >= 0) for (const l of h.lanes) if (ln(PL.x) === l) jump = Math.min(jump, left); continue; }
      if (h.ok === 'roll') { if (h.t >= 0) roll = Math.min(roll, left); continue; }
      for (const l of h.lanes) land[l] = Math.min(land[l], left);
    }
  }
  return { land, jump, roll, parry: !!arnParryWin() };
}
function arnNearCheck(pre, taken0) {
  if (ARN.auto || PL.dead || ARN.taken !== taken0) return;
  const W0 = 0.42;
  for (const h of pre) {
    if (!h.done || h.parried) continue;
    let Ls = null;
    if (h.k === 'rock' || h.k === 'charge') Ls = [h.lane];
    else if (h.k === 'grab') Ls = [clamp(Math.round(h.mx / 2.6), -1, 1)];
    else if (h.k === 'strike' && h.lanes && h.v !== 'pool') {
      if (h.ok === 'jump') { if (ARN.clk - ARN.jT < W0 + 0.05) { arnNear(h); return; } continue; }
      if (h.ok === 'roll') { if (ARN.clk - ARN.rT < W0 + 0.1) { arnNear(h); return; } continue; }
      Ls = h.lanes;
    }
    if (Ls) { for (const L of Ls) if (PL.lane !== L && ARN.leftT[L] !== undefined && ARN.clk - ARN.leftT[L] < W0 && !Ls.includes(PL.lane)) { arnNear(h); return; } continue; }
    if (h.k === 'wave' && ARN.clk - ARN.jT < W0 + 0.05) { arnNear(h); return; }
    if (h.k === 'log' && ARN.clk - ARN.rT < W0 + 0.1) { arnNear(h); return; }
  }
}

/* ---- 2. the hero moves more ---- */
Object.assign(ARN, { dj: false, djN: 0, dashCd: 0, dashN: 0, swT: -9, swD: 0 });
function arnFightIn() { return ARN.on && ARN.ph === 'fight' && STATE === 'run' && !PL.dead; }
function doAction(a) {
  if (arnFightIn()) {
    // ÇİFT ZIPLAMA: once in the air
    if (a === 'up' && PL.air && !ARN.dj && PL.vy < JUMP_V * 0.75 && !hasPU('jetpack')) {
      ARN.dj = true; ARN.djN++; PL.vy = JUMP_V * 0.92; PL.roll = 0; PL.stretch = 1.15; sfx('jump'); jellyKick(0.5);
      for (let i = 0; i < 12; i++) { const q = (i / 12) * PI * 2; addPart(PL.x + Math.cos(q) * 0.5, PL.y + 0.1, dist + Math.sin(q) * 0.5, Math.cos(q) * 2.4, -0.4, Math.sin(q) * 2.4, 0.4, pick([0xffffff, 0xfff0c0, 0xffd890]), 0.08, 0, true); }
      return;
    }
    // ATILMA: two quick swipes the same way, or a swipe while sliding
    if (a === 'left' || a === 'right') {
      const dir = a === 'left' ? -1 : 1, quick = time - ARN.swT < 0.32 && ARN.swD === dir, nl = PL.lane + dir;
      ARN.swT = time; ARN.swD = dir;
      if ((quick || (PL.roll || 0) > 0) && nl >= -1 && nl <= 1 && ARN.dashCd <= 0) {
        PL.prevLane = PL.lane; PL.lane = nl; PL.fromX = PL.x; PL.toX = laneX(nl); PL.laneT = 0.3; PL.buf = null;
        ARN.dashCd = 0.9; ARN.dashN++; ARN.iT = Math.max(ARN.iT, 0.25); ARN.iUsed = false;
        arnGhost(0xfff0c0, 0.3); sfx('whoosh'); sfx('lane'); buzz(10);
        for (let i = 0; i < 10; i++) addPart(PL.x + rnd(-0.3, 0.3), rnd(0.3, 1.6), dist + rnd(-0.3, 0.3), -dir * rnd(3, 6), rnd(0, 1), 0, 0.3, pick([0xffffff, 0xfff0c0]), 0.08, 0, true);
        if (!ARN.hint.dash && !ARN.auto) { ARN.hint.dash = true; const s = toScreen(PL.x, PL.y + 2.4, 0); floatText('ATILMA!', s[0], s[1], 0.9, 0.7); }
        return;
      }
    }
  }
  doAction__v35(a);
}
function arnV25Tick() {
  if (!ARN.on) return;
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  ARN.dashCd = Math.max(0, ARN.dashCd - rdt);
  if (!PL.air) ARN.dj = false;
  if (ARN.ph === 'fight' && !ARN.hint.v25 && !ARN.auto && ARN.fT > 3.4) {
    ARN.hint.v25 = true;
    if ((SAVE.v25h || 0) < 3) { SAVE.v25h = (SAVE.v25h || 0) + 1; floatText('HAVADA TEKRAR ZIPLA: ÇİFT ZIPLAMA', W / 2, H * 0.62, 0.9, 2.4); floatText('HIZLA İKİ KEZ YANA KAYDIR: ATILMA', W / 2, H * 0.66, 0.9, 2.4); }
  }
}
function update(dt) { update__v35(dt); arnV25Tick(); }
