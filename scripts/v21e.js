/* v21e · YOL AYRIMI: once in each land (not in the story) the road is cut in two by a stone ridge for about 150 m. Signs on
   both banks name the halves: TEHLİKELİ YOL (a corridor of jumps and slides, thick with gold and crates; through it without a
   scratch it pays a chest key) and GÜVENLİ YOL (a few hurdles, a breather and +30 health). The middle lane runs into the ridge's
   carved head; once inside, the ridge cannot be crossed (a swipe toward it only bumps). Both halves are laid out ahead of time
   from the road's own seed, like everything else, so nothing pops in after the choice.
   ASSET SLOT (split): ayrDivObj (ridge segment), ayrHeadObj (carved head), ayrSign(name) (bank signs) */
const AYR_LEN = 150, AYR_SEG = 10;
const AYR = { on: false, zS: 0, zE: 0, ds: 1, choice: null, hp0: 0, hpMin: 0, done: new Set(), bumpT: 0 };
Object.assign(OBK, {
  ayr_head: { t: 'wall', h1: 9, d: 3, hw: 1.0, nofit: true },
  ayr_div: { t: 'wall', h1: 9, d: AYR_SEG, hw: 1.0, nofit: true }
});
TRAP_HINT.ayr_head = '← YOL AYRIMI · BİR YAN SEÇ →';
function ayrRidge(m, L) {
  // a dry-stone ridge: a long base, a row of capstones, a torch at each end
  m.box(0x7a6a58, 0, 0.9, 0, 1.6, 1.8, L);
  m.box(0x948470, 0, 1.95, 0, 1.36, 0.3, L * 0.98);
  for (let i = 0; i < Math.floor(L / 1.6); i++) {
    const z = -L / 2 + 0.8 + i * 1.6, j = (i * 37) % 5;
    m.box(i % 2 ? 0xa89880 : 0x8a7862, (j - 2) * 0.04, 2.2 + (i % 3) * 0.05, z, 1.15, 0.26, 1.3, 0, (j - 2) * 0.05, 0);
    // the joints on both faces and a tuft of moss here and there
    for (const sx of [-1, 1]) m.box(0x5a4c3e, sx * 0.81, 0.5 + (i % 2) * 0.8, z + 0.4, 0.02, 0.06, 1.2);
    if (j === 1) m.box(0x5a7a3a, (i % 2 ? 0.55 : -0.55), 2.36, z, 0.3, 0.1, 0.5);
  }
  for (const z of [-L / 2 + 1, L / 2 - 1]) { m.box(0x3a2a20, 0, 2.6, z, 0.12, 1.0, 0.12); m.box(0x2a2420, 0, 3.1, z, 0.3, 0.12, 0.3); m.gsph(0xffb040, 0, 3.32, z, 0.18); m.gsph(0xffe080, 0, 3.4, z, 0.1); }
}
TRAP_OBJ.ayr_div = () => makeModel(cached('ob:ayr_div', () => { const m = new MB(); ayrRidge(m, AYR_SEG); return m.done(); }), true, MAT.vcOb);
TRAP_OBJ.ayr_head = () => makeModel(cached('ob:ayr_head', () => {
  const m = new MB();
  ayrRidge(m, 3);
  // a carved standing stone at the head: a split arrow cut into it, a red band on the danger side is added by the sign
  m.box(0x7a7064, 0, 2.2, 1.2, 1.1, 4.4, 0.6).box(0x8a8074, 0, 4.5, 1.2, 0.8, 0.3, 0.5);
  m.box(0xd8c8a8, -0.22, 3.0, 1.52, 0.36, 0.08, 0.04, 0, 0, 0.6).box(0xd8c8a8, 0.22, 3.0, 1.52, 0.36, 0.08, 0.04, 0, 0, -0.6).box(0xd8c8a8, 0, 2.6, 1.52, 0.08, 0.6, 0.04);
  m.gsph(0xffb040, -0.42, 4.0, 1.5, 0.14).gsph(0xffb040, 0.42, 4.0, 1.5, 0.14);
  return m.done();
}), true, MAT.vcOb);
// the bank signs: TEHLİKELİ YOL with a red lamp, GÜVENLİ YOL with a warm one
const AYR_MATS = {};
function ayrSign(name) {
  const [, ths, k] = name.split(':'), th = +ths, red = k === 'D';
  const grp = makeModel(cached('prop:' + signPost(th), () => buildProp(signPost(th))));
  if (!AYR_MATS[name]) { const c = boardCanvas(red ? ['TEHLİKELİ YOL', 'HAZİNE · SANDIK'] : ['GÜVENLİ YOL', 'SOLUK AL'], signStyle(th)); AYR_MATS[name] = { mat: toon({ map: tex(c) }, { NO_AO: '' }), w: c.width, h: c.height }; }
  const sb = AYR_MATS[name], sc = 0.034;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(sb.w * sc, sb.h * sc), sb.mat);
  board.position.set(0, 2.32, 0.07); board.castShadow = true; grp.add(board);
  grp.add(makeModel(cached('ayrLamp:' + k, () => { const m = new MB(); m.box(0x2a2420, 0, 3.05, 0, 0.05, 0.4, 0.05).box(0x2a2420, 0, 2.86, 0, 0.24, 0.04, 0.24); m.gsph(red ? 0xff4a3a : 0xffc060, 0, 3.0, 0, 0.12); return m.done(); })));
  return grp;
}
function makeProp(name) { return name.startsWith('ayr:') ? ayrSign(name) : makeProp__v25(name); }
for (let th = 0; th < NTH; th++) for (const k of ['D', 'S']) PROP_NAMES.push('ayr:' + th + ':' + k);

// where: once a land, from a seeded spot 0.35 to 1.25 km in, at the first quiet cursor after it
function ayrPlan(z0, nb) {
  if (stOn()) return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (AYR.done.has(w) || w < 0) return false;
  const tgt = 350 + hash(w * 7919 + 13) * 900;
  if (off < tgt || off > 2850) return false;
  const len = AYR_LEN + 60;
  if (rbZone(z0) || evCrossRb(z0, len)) return false;   // a race keeps its boss's stretch
  if (z0 + len > nb - 90 || CR.on || TG.on || REALM.ph !== 'off' || HORSE.ph !== 'off' || ANKA.ph !== 'off' || ARN.on) return false;
  if (nebWarpAt(z0, len + 20)) return false;
  if (![-1, 0, 1].every((l) => laneFree(l, z0))) return false;
  evClearAhead(z0);   // a chaser's attack laid past the cursor is taken away (deciding on it would make the road depend on the frame rate)
  AYR.done.add(w);
  ayrLay(z0);
  return true;
}
function ayrLay(z0) {
  const th = themeAt(z0 + 60), ds = Math.random() < 0.5 ? -1 : 1, zS = z0 + 34, zE = zS + AYR_LEN, sp = Math.max(14, speedFor(zS));
  Object.assign(AYR, { on: true, zS, zE, ds, choice: null, hp0: 0, hpMin: 0, th });
  // the approach: coins draw both outer lanes, the signs stand on the banks
  for (let z = z0 + 4; z < zS - 4; z += 1.5) { addCoin(-1, z, 0.7); addCoin(1, z, 0.7); }
  for (const side of [-1, 1]) {
    const x = side * (ROAD_HALF + 0.7), zz = zS - 3;
    clearProps(side, zz - 5, zz + 5, 7.5);
    addProp({ n: 'ayr:' + th + ':' + (side === ds ? 'D' : 'S'), x, ry: -side * 0.3 }, zz, side, 1.55);
  }
  // the ridge
  addObs('ayr_head', 0, zS + 1.5, th);
  for (let z = zS + 4 + AYR_SEG / 2; z < zE; z += AYR_SEG) addObs('ayr_div', 0, z, th);
  // the danger corridor: jumps and slides one after the other, gold over every one, two crates on the way
  const low = OB_KINDS.low[th] || OB_KINDS.low[0], high = OB_KINDS.high[th] || OB_KINDS.high[0];
  let z = zS + 16, i = 0, lastHigh = false; const crateAt = [zS + AYR_LEN * 0.35, zS + AYR_LEN * 0.7];
  while (z < zE - 14) {
    const hi = !lastHigh && Math.random() < 0.45;
    addObs(pick(hi ? high : low), ds, z, th);
    if (hi) for (let k = -2; k <= 2; k++) addCoin(ds, z + k * 1.3, 0.55); else coinArc(ds, z, 1);
    const gap = sp * 0.62 + 5 + Math.random() * 4;
    for (let d = 4; d < gap - 4; d += 1.5) addCoin(ds, z + d, 0.7);
    for (const c of crateAt) if (c > z + 4 && c < z + gap - 4) addObs('crate', ds, z + gap / 2, th);
    lastHigh = hi; z += gap; i++;
  }
  // the safe one: three low hurdles far apart, a thin line of gold
  for (let k = 0; k < 3; k++) { const zc = zS + 30 + k * (AYR_LEN - 50) / 2; addObs(pick(low), -ds, zc, th); coinArc(-ds, zc, 1); }
  for (let d = zS + 8; d < zE - 6; d += 4.5) addCoin(-ds, d, 0.7);
  SP.busy = [zE + 4, zE + 4, zE + 4];
  SP.cursor = zE + 8; SP.minNext = Math.max(SP.minNext || 0, zE + 8);
}
// the split goes first once its spot is reached, so the next chase or event waits behind it instead of the other way round
function tgPlan(z0, nb) {
  if (Math.random === GEN.f) { const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + 77); speed = speedFor(Math.max(0, z0 - 150)); if (ayrPlan(z0, nb)) return true; GEN.r = r0; speed = s0; return tgPlan__v25(z0, nb); }   // (the stream is put back when nothing is laid: a chaser's attacks draw from it)
  if (ayrPlan(z0, nb)) return true;
  return tgPlan__v25(z0, nb);
}
function resetSpawner(z0) { resetSpawner__v25(z0); AYR.on = false; AYR.choice = null; AYR.done = new Set(); }

// the choice, the wall that cannot be crossed, the reward
function ayrTick() {
  if (!AYR.on || STATE !== 'run' || PL.dead) return;
  if (!AYR.choice && dist >= AYR.zS + 0.3) {
    if (PL.lane === 0) { PL.lane = -AYR.ds; floatText('DUVARA ÇARPTIN · GÜVENLİ YOLA SAVRULDUN', W / 2, H * 0.3, 0.9, 1.4); }
    AYR.choice = PL.lane === AYR.ds ? 'D' : 'S'; AYR.hp0 = HP.v; AYR.hpMin = HP.v;
    if (AYR.choice === 'D') { bigText('TEHLİKELİ YOL', 1.2); floatText('HASARSIZ ÇIKARSAN SANDIK ANAHTARI', W / 2, H * 0.3, 0.85, 1.8); }
    else { HP.v = Math.min(HP.max, HP.v + 30); HPFX.g = Math.max(HPFX.g || 0, 0.35); bigText('GÜVENLİ YOL', 1.0); floatText('SOLUK AL · +30 CAN', W / 2, H * 0.3, 0.85, 1.4); }
  }
  if (AYR.choice) AYR.hpMin = Math.min(AYR.hpMin, HP.v);
  if (dist > AYR.zE + 2) {
    if (AYR.choice === 'D') {
      if (AYR.hpMin >= AYR.hp0 - 0.5) { keyDrop('TEHLİKELİ YOL'); bigText('YOLU AŞTIN!', 1.2); if (YQ.r) YQ.r.dsplit = (YQ.r.dsplit || 0) + 1; }
      else floatText('YOL SENİ HIRPALADI · ANAHTAR YOK', W / 2, H * 0.3, 0.85, 1.4);
    }
    floatText('YOLLAR BİRLEŞİYOR', W / 2, H * 0.22, 0.8, 1.2);
    AYR.on = false;
  }
}
function ayrInside() { return AYR.on && dist > AYR.zS - 1 && dist < AYR.zE + 1; }
function doAction(a) {
  if ((a === 'left' || a === 'right') && STATE === 'run' && ayrInside() && AYR.choice) {
    const to = PL.lane + (a === 'left' ? -1 : 1);
    if (to === 0 || Math.abs(to) > 1) { if (AYR.bumpT <= 0) { sfx('thud'); addShake(2); PL.squash = Math.max(PL.squash || 0, 0.3); sparks(PL.x - Math.sign(PL.x) * 0.9, 1.0, dist + 0.5, 8, [0xd8c8a8, 0x8a7a64], 3, 0.3, 0.07, 1); AYR.bumpT = 0.3; } return; }
  }
  doAction__v25(a);
}
function update(dt) {
  update__v25(dt);
  AYR.bumpT = Math.max(0, AYR.bumpT - Math.min(0.05, frameDt || 1 / 60));
  ayrTick();
}
YQ_POOL.push({ id: 'dsplit', tx: 'TEHLİKELİ YOLU HASARSIZ GEÇ', n: [1, 1, 2] });

function evClearAhead(z0) { for (const o of OBS) if (!o.gone && o.z1 > z0 - 1) { o.gone = true; o.used = true; if (o.obj) o.obj.visible = false; } }
// an event that would run into a race boss's stretch is skipped in every run, so a race and the run it races keep the same road up to that stretch
function evCrossRb(z0, len) { return RBOSS_KM.some((k) => z0 < k + RBOSS_ZONE[0] && z0 + len > k + RBOSS_ZONE[0]); }
