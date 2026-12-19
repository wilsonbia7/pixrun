/* ===== v28a · HALKA MEYDAN, ikinci el: the way in is a scene, and the ring asks you to run
   GİRİŞ: when a fight begins the run stops on a beat (a flash, a held frame, black bars). The ring breaks out of the ground,
   its standing stones rise one after another round it and the braziers catch in a chain; the camera climbs over the ring and
   swings round it while the boss leaps into the middle; his landing throws a ring of fire and dust out to the curb, he roars
   and his name comes up with what he is (TEK GÖZLÜ DEV, KÜL DAĞI'NIN KALBİ…). Then the camera drops back behind the hero:
   SAVAŞ! A tap or a swipe skips to the end. The fight's own clock (the Patron Meydanı times) starts only after it.
   THE RING'S OWN BLOWS (every boss, not in the bot's auto fights):
     SIÇRAYIŞ        he crouches and leaps onto the spot where you stand (a red mark follows you, then holds). Run two lanes
                     out of it, or one and jump the ring of the landing. If he misses he is stuck in the ground next to you:
                     his weak point is open, right there.
     ALÇAK SÜPÜRÜŞ   a low spoke of the boss's own stuff (fire, rime, dust, poison...) swings round the ring faster than you can run: jump it as it passes.
     KOVALAYAN DUVAR (from the second stage) a tall wall of it comes round the ring after you, slower than you: run ahead
                     of it, all the way round if you must, until it burns out.
     ŞOK DALGASI     on the ring his ground wave is a full circle running out from him (it always was: now it looks it).
   KUT KIVILCIMI: now and then a spark of Kut floats over the ring a few lanes away (on the outer or the inner track): run
   round to it (and step in or out) for rage and a breath of health.
   ASSET SLOT (ring fight): cinBars/cinTitle (the scene's HUD), rgSpoke() (the low and the tall fire), rgBand() (the ring
   waves), rgSpark() (the Kut spark). ===== */

const CIN = { T: 3.4, J0: 0.5 };
const ARN_EPI = {
  tg: 'TEK GÖZLÜ DEV', evren: 'BATAKLIĞIN DEV YILANI', albasti: 'SİSİN CADISI', karakus: 'GÖĞÜN KARA KUŞU', yelbegen: 'YEDİ BAŞLI DEV',
  atesdevi: "KÜL DAĞI'NIN KALBİ", elci: "ERLİK'İN HABERCİSİ", buzcan: "AK BUZUL'UN BEKÇİSİ", kumcin: "TAKLAMAKAN'IN RUHU",
  golge: 'SENİN KARANLIK YÜZÜN', kokboz: "YILDIZ VADİSİ'NİN ATI"
};
Object.assign(ARN_HINT, { rleap: 'SIÇRAYACAK: İKİ ŞERİT KAÇ!', rsweep: 'ALÇAK SÜPÜRÜŞ: GEÇERKEN ZIPLA!', rchase: 'KOVALAYAN DUVAR: ÖNÜNDEN KOŞ!' });
// each boss sweeps with his own stuff: the giant with dust and stone, the frost keeper with rime, the serpent with poison...
// [darkest, dark, mid, light, core], the low sweep's word, the wall's word
const RG_EL = {
  fire: [[0x8a1a10, 0xc81e14, 0xff3a1e, 0xff6a2a, 0xffc060, 0xffd890], 'ALEV!', 'ATEŞ DUVARI!'],
  earth: [[0x3a2c20, 0x55402c, 0x6e543a, 0x8a6c4a, 0xa8885e, 0xc0a070], 'TOPRAK!', 'KAYA DUVARI!'],
  poison: [[0x1a1c10, 0x2a3018, 0x3e4622, 0x545a2c, 0x6e6c3a, 0x8a8452], 'ZEHİR!', 'ZEHİR DUVARI!'],
  mist: [[0x2a2636, 0x4a4460, 0x6a6080, 0x9a90b0, 0xc8c0d8, 0xeee8f6], 'SİS!', 'SİS DUVARI!'],
  wind: [[0x3a4652, 0x5a6a78, 0x8a9aa8, 0xb8c4cc, 0xdde4e8, 0xffffff], 'RÜZGÂR!', 'FIRTINA DUVARI!'],
  ember: [[0x1a0808, 0x2a0e0e, 0x5a1a14, 0x8a2a1a, 0xc04a2a, 0xe08050], 'KARA ALEV!', 'KARA ALEV DUVARI!'],
  ice: [[0x34506a, 0x4a6a88, 0x7a9ab8, 0xa8c8e0, 0xd8ecf8, 0xffffff], 'AYAZ!', 'BUZ DUVARI!'],
  sand: [[0x6a4e2a, 0x8a6a3a, 0xb08a4a, 0xd0aa68, 0xe8cc90, 0xfff0c8], 'KUM!', 'KUM DUVARI!'],
  shadow: [[0x0c0a12, 0x14101c, 0x2a2038, 0x4a3a60, 0x7a6890, 0xb8a8d0], 'GÖLGE!', 'GÖLGE DUVARI!'],
  star: [[0x26264a, 0x3a3a6a, 0x6a6aa0, 0xa8a0d0, 0xe0d8f0, 0xfff8e0], 'YILDIZ ATEŞİ!', 'YILDIZ DUVARI!']
};
const RG_BEL = { tg: 'earth', evren: 'poison', albasti: 'mist', karakus: 'wind', yelbegen: 'fire', atesdevi: 'fire', elci: 'ember', buzcan: 'ice', kumcin: 'sand', golge: 'shadow', kokboz: 'star' };
function rgEl() { return RG_EL[RG_BEL[ARN.kind] || 'fire']; }
// the bands (landing ring, ground wave) take the boss's colours: their vertex colours are written again
function rgTint(m, c0, c1) {
  if (!m) return; const A = new THREE.Color(c0), B = new THREE.Color(c1), col = m.geometry.attributes.color;
  for (let i = 0; i < col.count; i++) { const C = i & 1 ? B : A; col.setXYZ(i, C.r, C.g, C.b); }
  col.needsUpdate = true;
}
function rgSpokeFor(tall) {
  const key = (RG_BEL[ARN.kind] || 'fire') + (tall ? 'T' : 'L');
  RG.spk = RG.spk || {};
  if (!RG.spk[key]) { const o = rgSpoke(tall, rgEl()[0]); o.visible = false; RG.g.add(o); RG.spk[key] = o; }
  return RG.spk[key];
}
function cinOn() { return ARN.on && ARN.ph === 'in' && typeof ARN.cin === 'number' && ARN.cin < CIN.T; }

/* ---- the fight begins: the scene's clock, and the words that would have covered it wait for the fight ---- */
function arnStart(who) {
  const f0 = FTXT.length;
  const ok = arnStart__v38(who); if (!ok) return ok;
  ARN.cinTxt = FTXT.splice(f0);
  // the name comes up in the scene, not as a shout over it
  // (and what was shouted before it, the chase's KAÇ! and the like, is over)
  const D = ARN_DEF[ARN.kind]; BIGQ.length = 0;
  // he comes in from beyond the far stones (the ring's far side, in the flat frame: well past its centre)
  ARN.from = { x: rnd(-3, 3), z: -RG_RO - 24 };
  ARN.cin = 0; ARN.cinSkip = false; ARN.cinLand = false; ARN.cinGo = false; ARN.cinName = D ? D.name : ''; ARN.cinEpi = ARN_EPI[ARN.kind] || '';
  ARN.lp = null; RG.pk = []; RG.pkT = 3.5;
  hitStop = Math.max(hitStop, 0.12); flash = 0.2; addShake(5); buzz([30, 40, 60]);
  sfx('rumble'); arnDrum('D', 1);
  return ok;
}
function cinStep(dt) {
  const c0 = ARN.cin; ARN.cin = Math.min(CIN.T + 0.01, ARN.cin + dt);
  const c = ARN.cin, at = (x) => c0 < x && c >= x;
  if (at(0.18)) { sfx('boulder'); addShake(6); for (let i = 0; i < 40; i++) { const a = rnd(-PI, PI); rgDust(a, RG_RO + 2.2 + rnd(-1, 1), pick([0x8a7a64, 0x6a5a48, 0x9c8c74])); } }
  if (at(0.9)) sfx('whoosh');
  if (at(CIN.J0 + 0.05)) { sfx('roar'); arnDrum('T', 0.9); }
  // the landing: a ring of fire and dust runs out to the curb
  if (!ARN.cinLand && c >= CIN.J0 + 1.2) {
    ARN.cinLand = true; RG.shk = { t: 0 }; addShake(11); flash = Math.max(flash, 0.08); hitStop = Math.max(hitStop, 0.07); buzz([60, 30, 90]);
    sfx('boulder'); sfx('thud'); ARN.roarT = 1.25;
  }
  if (at(CIN.J0 + 1.45)) { sfx('roar'); arnDrum('D', 1); }
  if (at(CIN.T - 0.35)) { bigText('SAVAŞ!', 0.9); arnDrum('T', 1); sfx('swing'); }
}
function cinGo() {
  if (ARN.cinGo) return; ARN.cinGo = true;
  for (const f of ARN.cinTxt || []) floatText(f.str, f.x, f.y, f.scale, f.max); ARN.cinTxt = null;
  if (!ARN.auto && (SAVE.v27h || 0) < 3) { SAVE.v27h = (SAVE.v27h || 0) + 1; floatText('HALKA MEYDAN: ÇEVRESİNDE DÖN', W / 2, H * 0.64, 0.95, 2.6); floatText('YUKARI: İÇ HALKA · AŞAĞI: DIŞ HALKA', W / 2, H * 0.68, 0.85, 2.6); }
}
function cinSkip() {
  if (!cinOn() || ARN.cin < 0.35 || ARN.cin >= CIN.T - 0.55) return false;
  ARN.cin = CIN.T - 0.55; ARN.cinSkip = true; return true;
}
// the fight's own tick runs the old entrance on the scene's clock (the boss's leap starts at J0), and the fight starts at its end
function arnTick(dt) {
  if (cinOn() && STATE === 'run' && !PL.dead) {
    cinStep(dt);
    const tt = ARN.cin - CIN.J0;
    ARN.t = (ARN.cin >= CIN.T ? 2.01 : Math.min(Math.max(-0.5, tt), 1.95)) - dt;
  }
  const was = ARN.ph;
  arnTick__v38(dt);
  if (was === 'in' && ARN.ph === 'fight') cinGo();
}

/* ---- the ring as a stage: points on it in the flat frame, and its dust ---- */
// the flat point that the bend draws at angle a (from the view) and radius r on the ring
function rgFlat(a, r) { const rh = RG.rh; return { x: RG.xr + a * Math.max(r, rh), z: r - rh }; }
function rgDust(a, r, col) { const p = rgFlat(a, r); addPart(p.x, 0.2, dist - p.z, rnd(-1, 1), rnd(1.5, 4), rnd(-1, 1), rnd(0.5, 1.0), col, rnd(0.1, 0.18), 4); }
function rgMatB() {
  if (!RG.mB) RG.mB = curveMat(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), { GLOW_A: '1.0', RG_SKIP: '' });
  return RG.mB;
}
// a band round the ring's centre: a vertical strip of n segments whose radius is set each frame (rgBandR)
function rgBand(n, h, c0, c1) {
  const pos = new Float32Array((n + 1) * 2 * 3), col = new Float32Array((n + 1) * 2 * 3), idx = [];
  const A = new THREE.Color(c0), B = new THREE.Color(c1);
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j < 2; j++) { const k = (i * 2 + j) * 3, C = j ? B : A; pos[k + 1] = j * h; col[k] = C.r; col[k + 1] = C.g; col[k + 2] = C.b; }
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, rgMatB()); m.frustumCulled = false; m.userData.n = n; m.userData.h = h; m.visible = false;
  return m;
}
function rgBandR(m, r, h) {
  const p = m.geometry.attributes.position, n = m.userData.n, hh = h === undefined ? m.userData.h : h;
  for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, s = Math.sin(a) * r, c = Math.cos(a) * r; for (let j = 0; j < 2; j++) { const k = (i * 2 + j) * 3; p.array[k] = s; p.array[k + 1] = j * hh * (1 + 0.25 * Math.sin(a * 9 + time * 20)); p.array[k + 2] = c; } }
  p.needsUpdate = true;
}
// a spoke of fire from the boss out across both tracks (drawn as it is, turned to its angle)
function rgSpoke(tall, P) {
  P = P || RG_EL.fire[0];
  return rgObj((m) => {
    const h = tall ? 3.2 : 0.8;
    for (let r = 3.0; r < 17.6; r += 0.7) {
      const k = Math.round(r / 0.7);
      m.gbox(k & 1 ? P[2] : P[1], 0, 0.04, r, 0.9, 0.04, 0.72);
      m.gbox(k % 3 ? P[3] : P[4], (k % 3 - 1) * 0.12, h * 0.5, r, 0.34, h * (0.8 + 0.2 * ((k * 7) % 3) / 2), 0.5);
      if (tall) m.gbox(P[5], 0, h * 0.3, r, 0.16, h * 0.55, 0.3);
    }
  });
}
function rgSpark() {
  return rgObj((m) => {
    m.gsph(0xfff0c0, 0, 0, 0, 0.32); m.gsph(0xffd23a, 0, 0, 0, 0.5);
    for (let k = 0; k < 4; k++) { const a = (k / 4) * PI * 2; m.gbox(0xffe8a0, Math.sin(a) * 0.62, 0, Math.cos(a) * 0.62, 0.1, 0.1, 0.32, 0, a, 0); }
    m.gbox(0xffd890, 0, 2.6, 0, 0.12, 5.0, 0.12);   // a thin pillar of light so it is seen from round the ring
  });
}
function rgFx() {
  if (RG.fxB) return;
  rgBuild();
  RG.fxB = rgBand(72, 0.7, 0xff3a1e, 0xffc060);   // the landing's ring
  RG.wvB = rgBand(72, 0.6, 0xff6a2a, 0xffe0a0);   // the ground wave
  RG.pkO = [rgSpark(), rgSpark()]; for (const o of RG.pkO) o.visible = false;
  for (const o of [RG.fxB, RG.wvB, ...RG.pkO]) RG.g.add(o);
}

/* ---- the ring's blows ---- */
function arnPlan(k) {
  const S = arnStage();
  if (k === 'rleap') return [{ k: 'rleap', d: 0, tw: S.tw + 0.6, tf: 0.55 + 1.25 + 0.6, air: 0.55, stay: 1.25, dmg: 30 }];
  if (k === 'rsweep') return [{ k: 'rsweep', d: 0, tw: S.tw + 0.35, tf: 2.4, v: 4.2 * LANE, dmg: 18 }];
  if (k === 'rchase') return [{ k: 'rchase', d: 0, tw: S.tw + 0.5, tf: 5.2, v: 1.75 * LANE, dmg: 24 }];
  const P = arnPlan__v38(k);
  // ZEMİN (found in the V28 audit): the bad lane was any of the three, and when it was the middle one the blows "danced" on the
  // two outer lanes, so every beat meant crossing the poison (on the ground it burns): the bad lane is now an outer one, and
  // the two that are left lie side by side.
  if (k === 'floor') {
    const pool = P.find((h) => h.v === 'pool');
    if (pool && pool.lanes.length === 1 && pool.lanes[0] === 0) {
      const e = Math.random() < 0.5 ? -1 : 1, f = (l) => (l === 0 ? e : l === e ? 0 : l);
      for (const h of P) if (h.lanes) h.lanes = h.lanes.map(f);
    }
  }
  return P;
}
function arnNext() {
  if (RG.on && !ARN.auto) {
    const r = Math.random(), L = ARN.last;
    if (r < 0.10 && L !== 'rleap') { ARN.last = 'rleap'; return 'rleap'; }
    if (r >= 0.10 && r < 0.18 && L !== 'rsweep') { ARN.last = 'rsweep'; return 'rsweep'; }
    if (ARN.st >= 2 && r >= 0.18 && r < 0.26 && L !== 'rchase') { ARN.last = 'rchase'; return 'rchase'; }
  }
  return arnNext__v38();
}
// the ring's blows have their own ticks (the old hazard loop leaves kinds it does not know alone)
function rgBlowTick(dt) {
  for (let i = ARN_HAZ.length - 1; i >= 0; i--) {
    const h = ARN_HAZ[i];
    let over = false;
    if (h.k === 'rleap') over = rgLeapTick(h, dt);
    else if (h.k === 'rsweep' || h.k === 'rchase') over = rgSpokeTick(h, dt);
    if (!over) continue;
    arnHide(h); ARN_HAZ.splice(i, 1);
    // a big move tires him: the long wall dodged, or a leap that opened nothing (the clone witch has no opening after it), counts twice
    if (!h.hit && ARN.ph === 'fight' && (h.k === 'rchase' || (h.k === 'rleap' && (ARN_DEF[ARN.kind] || {}).clones))) ARN.n++;
  }
  // his ground wave is a full circle on the ring
  let wv = null; for (const h of ARN_HAZ) if (h.k === 'wave' && h.obj && typeof h.z === 'number') wv = h;
  if (RG.wvB) {
    RG.wvB.visible = !!wv;
    if (wv) { wv.obj.visible = false; rgBandR(RG.wvB, Math.max(0.5, wv.z + RG.rh), 0.6); RG.wvB.position.set(0, 0.04, 0); }
  }
}
// SIÇRAYIŞ
function rgLeapTick(h, dt) {
  if (h.t < 0) return false;
  const lk = h.t >= h.tw * 0.65;
  if (h.t < h.tw) {   // the mark follows the hero, then holds
    if (!lk || h.mx === undefined) h.mx = PL.x;
    if (!h.mark) h.mark = arnMarkObj();
    const nr = clamp(h.t / h.tw, 0, 1), k = (0.7 + 0.75 * nr) * (lk ? 1.0 + 0.1 * Math.sin(time * 40) : 1 + 0.06 * Math.sin(time * 10));
    h.mark.position.set(h.mx, 0.13, 0); h.mark.scale.set(k, 1, k);
    if (lk && !h.lkS) { h.lkS = true; sfx('swing'); }
    return false;
  }
  if (!h.up) {   // up he goes
    h.up = true; ARN.lp = { ph: 'air', t: 0, x0: ARN.bx, z0: arnBz(), x1: h.mx, z1: -4.2, hit: false, h };
    h.bx0 = ARN.bx; sfx('whoosh'); sfx('grunt'); arnDust(ARN.bx, 0.2, arnBz(), 20, 4);
  }
  const lp = ARN.lp;
  if (!lp || lp.h !== h) return true;
  if (lp.ph === 'air' && lp.t >= h.air && !h.done) {   // down
    h.done = true; lp.ph = 'stay'; lp.t = 0;
    if (h.mark) { h.mark.visible = false; h.mark = null; }
    sfx('boulder'); sfx('thud'); sfx('stomp'); addShake(10); flash = Math.max(flash, 0.12); buzz([50, 30, 50]);
    arnCraterAt(h.mx, -0.6, 2.2); arnDust(h.mx, 0.2, -1, 34, 6); arnDebris(h.mx, 0.4, -1, 18);
    RG.lsh = { x: h.mx, t: 0, hit: false, h };
    const d = Math.abs(PL.x - h.mx);
    if (d < 1.45 && PL.y < 1.4) { lp.hit = true; h.hit = true; arnHurt(h.dmg, ARN.kind === 'karakus' ? 'PİKE!' : 'SIÇRAYIŞ!'); }
  }
  if (lp.ph === 'stay' && lp.t === 0 && h.done && !lp.opened) {
    lp.opened = true;
    if (!lp.hit && ARN.ph === 'fight' && !(ARN_DEF[ARN.kind] || {}).clones) { ARN.open = Math.max(ARN.open, h.stay); floatText('YERE ÇAKILDI: ŞİMDİ VUR!', W / 2, H * 0.3, 1.0, 1.0); }
  }
  return lp.ph === 'back' && lp.t > 0.62;
}
// the boss's body follows the leap (after his pose has been set for the frame)
function rgLeapPose(dt) {
  const lp = ARN.lp; if (!lp) return;
  lp.t += dt;
  const h = lp.h, alive = ARN_HAZ.includes(h);
  if (lp.ph === 'stay' && (lp.t >= (lp.hit ? 0.45 : h.stay) || !alive)) { lp.ph = 'back'; lp.t = 0; sfx('whoosh'); arnDust(lp.x1, 0.2, lp.z1, 16, 4); if (ARN.open > 0 && lp.t === 0) ARN.open = Math.min(ARN.open, 0.01); }
  if (lp.ph === 'air' && !alive) { lp.ph = 'back'; lp.t = 0; }
  const R = arnRig(); if (!R || !R.root) return;
  const o = R.root, bz = arnBz();
  if (lp.ph === 'air') {
    const u = clamp(lp.t / (h.air || 0.55), 0, 1), e = smooth(u);
    o.position.x = lerp(lp.x0, lp.x1, e); o.position.z = lerp(bz, lp.z1, e); o.position.y += 6.5 * Math.sin(u * PI);
  } else if (lp.ph === 'stay') {
    o.position.x = lp.x1; o.position.z = lp.z1;
  } else {
    const u = clamp(lp.t / 0.6, 0, 1), e = smooth(u);
    o.position.x = lerp(lp.x1, ARN.bx, e); o.position.z = lerp(lp.z1, bz, e); o.position.y += 5 * Math.sin(u * PI);
    if (u >= 1) { ARN.lp = null; sfx('thud'); addShake(4); arnDust(ARN.bx, 0.2, bz, 14, 3); }
  }
}
// the landing's ring of dust: one lane is not enough unless you jump it
function rgLandShock(dt) {
  const L = RG.lsh; if (!L) return;
  L.t += dt;
  const r = 1.45 + L.t * 10, d = Math.abs(PL.x - L.x);
  if (!L.hit && !(ARN.lp && ARN.lp.hit) && d >= 1.45 && d < 4.3 && r >= d && PL.y < 0.45) { L.hit = true; if (L.h) L.h.hit = true; arnHurt(14, 'TOZ HALKASI!'); }
  if (Math.random() < 0.9) for (const s of [-1, 1]) addPart(L.x + s * r, 0.25, dist + 0.5 + rnd(-0.6, 0.6), s * 2, rnd(1, 2.5), 0, 0.4, pick([0xd8c8a8, 0x9c8c74, 0xffa050]), 0.12, 4);
  if (r > 4.4) RG.lsh = null;
}
// ALÇAK SÜPÜRÜŞ and KOVALAYAN DUVAR: a spoke at flat x h.sx (on the hero's ring) going round
function rgSpokeTick(h, dt) {
  const tall = h.k === 'rchase';
  if (h.t < 0) return false;
  if (h.sx === undefined) {   // he picks the side: the spoke starts off to one side and comes round over the hero
    h.dir = PL.x > ARN.bx ? -1 : 1; if (Math.random() < 0.4) h.dir = -h.dir;
    h.sx = PL.x - h.dir * (tall ? 3.2 : 4.2) * LANE; h.end = h.sx + h.dir * (tall ? 9.2 : 9.5) * LANE;
    h.obj = rgSpokeFor(tall); h.el = rgEl(); sfx('grunt'); sfx('rumble');
  }
  const go = h.t >= h.tw, o = h.obj; if (!o) return true;
  o.visible = true;
  if (go) {
    const p0 = h.sx; h.sx += h.dir * h.v * dt;
    if (!h.on) { h.on = true; sfx('whoosh'); addShake(4); }
    // the hit: a thin low spoke is jumped, the tall wall is run from
    const lo = Math.min(p0, h.sx) - (tall ? 0.75 : 0.5), hi = Math.max(p0, h.sx) + (tall ? 0.75 : 0.5);
    if (!h.hit && PL.x >= lo && PL.x <= hi && (tall || PL.y < 0.85) && !(PL.inv > 0)) { h.hit = true; arnHurt(h.dmg, (h.el || RG_EL.fire)[tall ? 2 : 1]); }
    if (!h.passed && (h.sx - PL.x) * h.dir > 0.8) { h.passed = true; if (!h.hit && !tall) arnNearSweep(); }
    ARN.bx = lerp(ARN.bx, h.sx, Math.min(1, dt * 12)); ARN.btx = clamp(PL.x, -2.4, 2.4);   // he turns with his fire
  }
  // drawn: the spoke turns at its own angle round the centre; a dim, flickering telegraph before it moves
  const a = (h.sx - RG.xr) / RG.rh;
  o.position.set(0, 0, 0); o.rotation.y = a; o.scale.set(1, (tall ? 1 : 1) * (go ? 1 + 0.12 * Math.sin(time * 30) : 0.35), 1);
  o.traverse((c) => { if (c.isMesh) c.visible = go || Math.floor(time * 16) % 2 === 0; });
  if (go && Math.random() < 0.9) for (let j = 0; j < 3; j++) { const r = rnd(3.5, 17.5), p = rgFlat(a, r); addPart(p.x, rnd(0.2, tall ? 3 : 0.9), dist - p.z, rnd(-1, 1), rnd(1, 3), rnd(-1, 1), 0.45, pick((h.el || RG_EL.fire)[0].slice(2, 5)), 0.12, -1, true); }
  const over = (h.sx - h.end) * h.dir >= 0 || h.t > h.tw + h.tf;
  if (over) { o.visible = false; return true; }
  return false;
}
function arnNearSweep() {
  if (ARN.auto || PL.dead) return;
  if (ARN.clk - ARN.jT < 0.6) arnNear({ k: 'rsweep', done: true });
}
function arnDanger() {
  const D = arnDanger__v38(), ln = (x) => Math.round(x / LANE);
  D.chase = 0;
  for (const h of ARN_HAZ) {
    if (h.k === 'rleap' && !h.done && h.t >= 0) {
      const left = h.tw + (h.air || 0.55) - h.t, l = ln(h.mx === undefined ? PL.x : h.mx);
      D.land[l] = Math.min(D.land[l] === undefined ? 1e9 : D.land[l], left);
      const d = Math.abs(PL.x - (h.mx === undefined ? PL.x : h.mx)); if (d >= 1.45 && d < 4.3) D.jump = Math.min(D.jump, left + (d - 1.45) / 10);
    }
    if ((h.k === 'rsweep' || h.k === 'rchase') && h.sx !== undefined && !h.hit) {
      const gap = (PL.x - h.sx) * h.dir, start = Math.max(0, h.tw - h.t);
      if (h.k === 'rsweep' && gap > -0.4) D.jump = Math.min(D.jump, start + Math.max(0, gap - 0.5) / h.v);
      if (h.k === 'rchase' && gap > -0.6) D.chase = h.dir;
    }
  }
  return D;
}

/* ---- KUT KIVILCIMI ---- */
// a spark lives on one track at a lane of that track (counted with the frame's offset, so it keeps its place)
function rgPkTick(dt) {
  if (!RG.pkO) return;
  const fight = ARN.ph === 'fight' && STATE === 'run' && !PL.dead && !ARN.auto && RG.s >= 1;
  if (fight) {
    RG.pkT -= dt;
    if (RG.pkT <= 0 && RG.pk.length < 2) {
      RG.pkT = rnd(4.5, 6.5);
      const inner = Math.random() < 0.4, side = Math.random() < 0.5 ? -1 : 1, n = 3 + Math.floor(Math.random() * 3);
      const R = inner ? RG_RI : RG_RO, myR = RG.inner ? RG_RI : RG_RO;
      // the hero's place counted on that track's lanes, then a few lanes away
      const a0 = RG.xr + RG.oL * LANE, ah = (PL.x + RG.oL * LANE - a0) / myR;
      RG.pk.push({ inner, xa: a0 + (ah * R) + side * n * LANE, t: 0, life: 7 });
      if (!RG.pkHint && !ARN.auto) { RG.pkHint = true; floatText('KUT KIVILCIMI: KOŞ, AL! ÖFKE +25', W / 2, H * 0.62, 0.85, 1.6); }
    }
  }
  for (let i = RG.pk.length - 1; i >= 0; i--) {
    const P = RG.pk[i]; P.t += dt;
    if (P.t > P.life || !ARN.on || ARN.ph === 'out' || ARN.ph === 'fin') { RG.pk.splice(i, 1); continue; }
    const R = P.inner ? RG_RI : RG_RO, a0 = RG.xr + RG.oL * LANE, ang = (P.xa - a0) / R;   // its angle from the view
    if (fight && P.inner === RG.inner && Math.abs(ang * R - (PL.x - RG.xr)) < 1.0 && PL.y < 2.2) {
      RG.pk.splice(i, 1);
      arnRageAdd(25); HP.v = Math.min(HP.max, HP.v + 6); sfx('kut'); sfx('coin'); buzz(20); flash = Math.max(flash, 0.05);
      sparks(PL.x, PL.y + 1.2, dist, 26, [0xffd23a, 0xfff0c0, 0xffffff], 5, 0.6, 0.09, 1);
      const s = toScreen(PL.x, PL.y + 2.4, 0); floatText('KUT KIVILCIMI! ÖFKE +25', s[0], s[1], 1.0, 0.9);
      continue;
    }
    P.ang = ang;
  }
  RG.pkO.forEach((o, i) => {
    const P = RG.pk[i]; o.visible = !!P && (P.life - P.t > 1.5 || Math.floor(time * 10) % 2 === 0);
    if (!P) return;
    const R = P.inner ? RG_RI : RG_RO, bob = 1.0 + 0.15 * Math.sin(time * 3 + i);
    o.position.set(Math.sin(P.ang) * R, bob, Math.cos(P.ang) * R); o.rotation.y = time * 2.4;
    const k = Math.min(1, P.t / 0.3); o.scale.setScalar(k);
    if (Math.random() < 0.3) { const p = rgFlat(P.ang, R); addPart(p.x + rnd(-0.3, 0.3), bob + rnd(-0.3, 0.3), dist - p.z, 0, rnd(0.4, 1), 0, 0.5, pick([0xffd23a, 0xfff0c0]), 0.06, -1, true); }
  });
}

/* ---- the scene's look: stones rising, braziers catching, the landing's ring ---- */
function rgCinTick(dt) {
  if (!RG.on || !RG.g) return;
  rgFx();
  if (RG.tintWho !== ARN.kind) { RG.tintWho = ARN.kind; const P = rgEl()[0]; rgTint(RG.fxB, P[2], P[4]); rgTint(RG.wvB, P[3], P[5]); }
  const c = cinOn() ? ARN.cin : 99;
  // stones and braziers: from the hero's side round to the far side
  const rot = RG.gO.rotation.y;
  for (const [k, s] of (RG.stones || []).entries()) {
    const rel = Math.abs(Math.atan2(Math.sin(s.userData.a + rot), Math.cos(s.userData.a + rot))), t0 = 0.3 + 0.55 * rel / PI;
    const u = clamp((c - t0) / 0.35, 0, 1), was = s.userData.up || 0;
    s.scale.y = Math.max(0.02, u < 1 ? smooth(u) * (1 + 0.25 * Math.sin(u * PI)) : 1); s.userData.up = u;
    if (was === 0 && u > 0 && c < 99) { for (let j = 0; j < 6; j++) rgDust(s.userData.a + rot + rnd(-0.05, 0.05), 20.5 + rnd(-0.8, 0.8), pick([0x8a7a64, 0x6a5a48])); if (k % 4 === 0) sfx('thud'); }
  }
  for (const [i, f] of RG.fires.entries()) {
    const a = f.userData.a !== undefined ? f.userData.a : (f.userData.a = Math.atan2(f.position.x, f.position.z));
    const rel = Math.abs(Math.atan2(Math.sin(a + rot), Math.cos(a + rot))), t0 = 0.95 + 0.6 * rel / PI, lit = c >= t0;
    if (!lit) f.scale.setScalar(0.01);
    if (lit && !f.userData.lit && c < 99) { f.userData.lit = true; const p = rgFlat(a + rot, 18.6); sparks(p.x, 1.5, dist - p.z, 10, [0xff8a2a, 0xffd060], 3, 0.4, 0.08, 1); if (i % 3 === 0) sfx('ember'); }
    if (c >= 99) f.userData.lit = false;
  }
  if (c >= 99) for (const s of RG.stones || []) s.userData.up = 0;
  // the landing: a ring of fire and dust running out to the curb
  const S = RG.shk;
  RG.fxB.visible = !!S;
  if (S) {
    S.t += dt; const u = clamp(S.t / 0.75, 0, 1), r = 2 + 21 * smooth(u);
    rgBandR(RG.fxB, r, 0.9 * (1 - u) + 0.1); RG.fxB.position.set(0, 0.03, 0);
    if (Math.random() < 0.9) for (let j = 0; j < 4; j++) rgDust(rnd(-PI, PI), r, pick([0x8a7a64, 0xffa050, 0x9c8c74]));
    if (u >= 1) RG.shk = null;
  }
}

/* ---- the camera: the scene's crane, and a lean when the hero runs round ---- */
const CIN_KF = [   // time, angle round the ring, distance from its centre (+ the ring's radius), height, look height, weight
  [0.0, 0, 0, 0, 0, 0], [0.4, 0, 9.5, 9.5, 1.2, 1], [1.15, -0.32, 7.5, 7, 2.2, 1], [1.75, -0.72, 3.4, 3.4, 3.0, 1],
  [2.75, -0.95, -3.2, 2.8, 3.6, 1], [3.4, 0, 0, 0, 0, 0]
];
function cinCam() {
  const c = ARN.cin; let i = 0; while (i < CIN_KF.length - 2 && c > CIN_KF[i + 1][0]) i++;
  const A = CIN_KF[i], B = CIN_KF[i + 1], u = smooth(clamp((c - A[0]) / (B[0] - A[0]), 0, 1));
  const L = (j) => (A[5] === 0 && j < 5 ? B[j] : B[5] === 0 && j < 5 ? A[j] : lerp(A[j], B[j], u));
  return { a: L(1), d: L(2), h: L(3), ly: L(4), w: lerp(A[5], B[5], u) };
}
function updateCamera(dt) {
  updateCamera__v38(dt);
  if (!RG.on || !(RG.s > 0)) { RG.lean = 0; return; }
  // the lean: the view tips a little into the run round the ring
  const vx = (PL.toX - PL.x) * ((PL.laneT || 1) < 1 ? 1 : 0);
  RG.lean = lerp(RG.lean || 0, clamp(-vx * 0.018, -0.045, 0.045), Math.min(1, dt * 8));
  if (cinOn()) {
    const K = cinCam(); if (K.w > 0.001) {
      const cx = RG.xr, cz = -RG.rh, r = RG.rh + K.d;
      const px = cx + Math.sin(K.a) * r, pz = cz + Math.cos(K.a) * r, py = 1.6 + K.h;
      camera.position.set(lerp(camera.position.x, px, K.w), lerp(camera.position.y, py, K.w), lerp(camera.position.z, pz, K.w));
      const lb = ARN.cinLand ? 1 : 0.6;
      _look.set(lerp(_look.x, cx, K.w), lerp(_look.y, K.ly, K.w), lerp(_look.z, cz * lb, K.w));
      camera.lookAt(_look);
    }
  }
  // the leap: while he is in the air, stuck in the ground or going back, the view turns to frame him and the hero together
  // (he lands where the hero stood; a hero who ran two lanes is beside him and the narrow upright view would cut him off)
  const lp = ARN.lp, on = !!(lp && ARN.on && (lp.ph === 'stay' || lp.ph === 'air' || (lp.ph === 'back' && lp.t < 0.35)));
  RG.lpW = lerp(RG.lpW || 0, on ? 1 : 0, Math.min(1, dt * (on ? 5 : 3)));
  if (RG.lpW > 0.01 && typeof arnWeakPos === 'function' && arnWeakPos(_rgV)) {
    const m = rgMapPt(_rgV.x, _rgV.y, _rgV.z); if (m) _rgV.set(m[0], m[1], m[2]);   // where it is drawn on the ring
    const w = RG.lpW; camera.getWorldDirection(_rgD);
    const L0 = _rgL.copy(camera.position).addScaledVector(_rgD, 10);
    _rgV.y = Math.min(_rgV.y, camera.position.y + 1.5);
    camera.position.x += (_rgV.x - camera.position.x) * 0.35 * w; camera.position.y += 1.2 * w; camera.position.z += 1.6 * w;
    camera.lookAt(L0.lerp(_rgV, 0.55 * w));
  }
  if (RG.lean) camera.rotateZ(RG.lean);
}
const _rgV = new THREE.Vector3(), _rgD = new THREE.Vector3(), _rgL = new THREE.Vector3();

/* ---- the scene's HUD: black bars and the name ---- */
function drawHUD() {
  drawHUD__v38();
  if (!cinOn() || STATE !== 'run') return;
  const c = ARN.cin, k = smooth(clamp(c / 0.3, 0, 1)) * smooth(clamp((CIN.T - c) / 0.4, 0, 1)), bh = Math.round(H * 0.11 * k);
  ctx.fillStyle = '#0a0806'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
  // the name: after he lands, a red cut runs across and the name follows it in
  const t = c - (CIN.J0 + 1.3);
  if (t > 0 && ARN.cinName) {
    const a = clamp(Math.min(t / 0.25, (CIN.T - 0.25 - c) / 0.3), 0, 1), y = H * 0.27;
    const cut = smooth(clamp(t / 0.3, 0, 1)), cw = W * 0.8 * cut;
    ctx.globalAlpha = a * 0.9; ctx.fillStyle = '#c81e14'; ctx.fillRect(W / 2 - cw / 2, y + 22, cw, 3); ctx.fillStyle = '#ffb040'; ctx.fillRect(W / 2 - cw / 2, y + 25, cw, 1); ctx.globalAlpha = 1;
    const pop = t < 0.2 ? 1.3 - t * 1.5 : 1;
    fxText(ARN.cinName, W / 2, y, Math.min(34, W / (ARN.cinName.length * 0.62 + 2)) * pop, a, ['#fff6c8', '#ffb040', '#c81e14'], 0);
    if (ARN.cinEpi) fxText(ARN.cinEpi, W / 2, y + 40, 12, a * clamp((t - 0.25) / 0.25, 0, 1), ['#f0e0c0', '#c8b088', '#806040'], 0);
    const df = (ARN.diff | 0) > 0 && ARN_DIFF[ARN.diff | 0] ? ARN_DIFF[ARN.diff | 0].n : '';
    if (df) fxText(df, W / 2, y - 26, 10, a * 0.9, ['#ff8a6a', '#ff3a2a', '#801810'], 0);
  }
  if (c > 0.6 && c < CIN.T - 0.6 && !ARN.cinSkip) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 4); drawText('DOKUN: GEÇ', W - 8, H - bh + Math.max(4, bh / 2 - 4), 4, 1, 'right'); ctx.globalAlpha = 1; }
}

/* ---- input: the scene swallows moves (a move skips it), the fight's taps go on ---- */
function doAction(a) {
  if (cinOn() && STATE === 'run') { cinSkip(); return; }
  doAction__v38(a);
}
function tap(x, y) {
  if (cinOn() && STATE === 'run') { cinSkip(); return; }
  tap__v38(x, y);
}

/* ---- wiring ---- */
function update(dt) {
  update__v38(dt);
  hintQTick(Math.min(0.05, dt));
  const d = Math.min(0.05, dt);
  if (RG.on && STATE === 'run') {
    if (ARN.ph === 'fight' || ARN.ph === 'down' || ARN.ph === 'fin') rgBlowTick(d);
    rgLeapPose(d); rgLandShock(d); rgPkTick(d);
    if (ARN.lp && ARN.on) arnScreen();   // the weak point moved with him
  }
  if (RG.on) rgCinTick(d);
  else if (ARN.lp) ARN.lp = null;
}
function arnEnd(hard) {
  arnEnd__v38(hard);
  ARN.lp = null; RG.lsh = null; RG.shk = null; if (RG.pk) RG.pk.length = 0; ARN.cin = undefined;
  for (const o of [RG.fxB, RG.wvB, ...Object.values(RG.spk || {}), ...(RG.pkO || [])]) if (o) o.visible = false;
}

/* ---- lessons one or two at a time: the long centred hints (how to dodge this, what that bar is) used to come all at once
   at the start of a fight and stack into a tower; now at most two stand at a time and the rest wait their turn ---- */
const HINTQ = [];
function hintLike(x, life) { return x === W / 2 && (life || 1) >= 1.4; }
function floatText(str, x, y, scale, life) {
  if (hintLike(x, life) && STATE === 'run') {
    const live = FTXT.filter((f) => f.ls && f.life > 0.25).length;
    if (live >= 2 || HINTQ.length) { if (!HINTQ.some((q) => q.str === str) && HINTQ.length < 8) HINTQ.push({ str, y, scale, life, t: 0 }); return; }
    floatText__v39(str, x, y, scale, life); const f = FTXT[FTXT.length - 1]; if (f && f.str === str) f.ls = true;
    return;
  }
  floatText__v39(str, x, y, scale, life);
}
function hintQTick(dt) {
  if (STATE !== 'run') { if (STATE === 'menu' || STATE === 'over') HINTQ.length = 0; return; }
  for (let i = HINTQ.length - 1; i >= 0; i--) { HINTQ[i].t += dt; if (HINTQ[i].t > 9) HINTQ.splice(i, 1); }
  if (!HINTQ.length || FTXT.filter((f) => f.ls && f.life > 0.25).length >= 2) return;
  if (typeof ARN === 'object' && ARN.on && ARN.open > 0) return;   // not over the weak point's own line (it sits at the same height)
  const q = HINTQ.shift();
  floatText__v39(q.str, W / 2, q.y, q.scale, q.life); const f = FTXT[FTXT.length - 1]; if (f && f.str === q.str) f.ls = true;
}

/* ---- Albastı's fog copies in the ring (found in the V28 audit). The copies were set out for the straight arena: in the ring the
   boss stands farther off, so the three stood ~40 px apart on the screen, their bodies overlapped and a tap on the real one was
   taken by the copy next to it (the copy was asked first). Their marks, being sprites, were not bent with the ring and floated
   beside the bodies. Now: in the ring they stand a measured 85 px apart on the screen (the real one stays where he is, so the row never leaves it), a tap goes to the NEAREST of the three, and every
   mark (the real one's too) is put where the bent picture has the head. ---- */
const RG_FKPX = 85, _rgF = new THREE.Vector3(), _rgG = new THREE.Vector3();   // the copies stand this many pixels apart: a body is ~70 px wide
function arnOpenWatch() {
  const had = !!ARN.fake; arnOpenWatch__v38();
  if (!(RG.on && RG.s > 0)) return;
  if (!had && ARN.fake) {
    const slot = LANE * 0.9, lr = Math.round(ARN.fake.rx / slot), z = arnBz();
    for (const F of ARN.fake.list) F.k = Math.round(F.x / slot) - lr;
    ARN.fake.sn = 3; rgFakeRow(true); for (const F of ARN.fake.list) arnFog(F.x, z, 10);   // placed again on the next frames: he has just moved
  }
  if (had && !ARN.fake) ARN.btx = clamp(ARN.btx, -2.4, 2.4);   // back to where the ring lets him walk
}
// the row, measured on the screen every frame (the camera moves while he is tired, and the ring turns the row a little away
// from the view, so metres do not map evenly to pixels): each copy is walked toward its place on the screen, a fixed number of
// pixels from the real one. He is drawn in the middle wherever he stands, so a row with him at one end must still fit.
function rgFakeRow(snap) {
  const R = CR.R; if (!ARN.fake || !R || !ARN.fkM) return;
  const x0 = R.root.position.x; R.head.getWorldPosition(_rgF);
  const a0 = toScreen(_rgF.x, _rgF.y, _rgF.z)[0];   // where his head is: the tap goes there
  let px = RG_FKPX; for (const F of ARN.fake.list) if (F.k) px = Math.min(px, F.k > 0 ? (W - 48 - a0) / F.k : (a0 - 48) / -F.k);
  px = Math.max(px, 60);
  for (let it = 0; it < (snap ? 6 : 1); it++) for (const F of ARN.fake.list) {
    const hd = F.k && F.nodes[ARN.fkHead]; if (!hd) continue;
    F.obj.position.x = F.x; F.obj.updateMatrixWorld(true); hd.getWorldPosition(_rgG);   // the copy's own head, as it stands
    const s0 = toScreen(_rgG.x, _rgG.y, _rgG.z)[0], lp = (toScreen(_rgG.x + 0.5, _rgG.y, _rgG.z)[0] - s0) / 0.5; if (Math.abs(lp) < 4) continue;
    const d = clamp((a0 + F.k * px - s0) / lp, -2, 2) * (snap ? 1 : Math.min(1, frameDt * 12));
    F.x = clamp(F.x + d, x0 - LANE * 3 * Math.abs(F.k), x0 + LANE * 3 * Math.abs(F.k));
  }
}
function arnFakeTap(x, y) {
  if (ARN.fake && ARN.open > 0 && ARN.sx >= 0) {
    const dR = Math.hypot(x - ARN.sx, y - ARN.sy);
    if (!ARN.fake.list.some((F) => F.alive && F.sx !== undefined && Math.hypot(x - F.sx, y - F.sy) < dR)) return false;
  }
  return arnFakeTap__v38(x, y);
}
function rgMk(o, p) { const m = rgMapPt(p.x, p.y, p.z); if (m) o.position.set(m[0], m[1], m[2]); else o.position.copy(p); }
function arnScreen() {
  arnScreen__v38();
  if (RG.on && RG.s > 0 && ARN.mk && ARN.mk.visible && ARN.sx >= 0 && ARN.mk.position.equals(_arV)) rgMk(ARN.mk, _arV);
}
function arnFakeSync() {
  if (ARN.fake && RG.on && RG.s > 0) rgFakeRow(ARN.fake.sn-- > 0);
  arnFakeSync__v38();
  if (!ARN.fake || !(RG.on && RG.s > 0)) return;
  for (const F of ARN.fkM) {
    const hd = F.alive && F.mk && F.nodes[ARN.fkHead]; if (!hd) continue;
    hd.getWorldPosition(_rgF); rgMk(F.mk, _rgF);
  }
}
