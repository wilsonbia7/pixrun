/* v21g · DÜŞMAN KAMPI: in some lands (not in the story; in a race too, so the ghost runs the same road) a raiders' camp stands in a clearing at the roadside: felt
   tents, a fire, a rack of spears, a red pennant. As the runner passes, its warriors (the land's own small enemy) come out one
   after another into the lanes, 3 to 5 of them, each alone in its row so two lanes stay open. Strike every one of them (a tap)
   and the camp is broken: the loot chest at its end bursts open with gold, a key and a chance at a rare item. Miss some and it
   pays a little for each one struck; dodge them all and the road simply goes on. Like a mini arena, shorter and gentler than a boss.
   ASSET SLOT (camp): kmpTent(th), kmpFire(), kmpRack(), kmpSign(th) */
const KMP = { on: false, zA: 0, zE: 0, side: 1, n: 0, k: 0, objs: [], done: new Set(), paid: false, th: 0, intro: false, chest: null };
const KMP_FELT = [0x8a6a4a, 0x6a5a3a, 0x7a6248, 0x5a5a4a, 0x7a4a3a, 0x4a4248, 0xb8b0a0, 0xa88a5a, 0x6a5a7a];
function kmpTent(th) {
  return makeModel(cached('kmpTent:' + th, () => {
    const m = new MB(), f = KMP_FELT[th] || KMP_FELT[0];
    m.cyl(12, f, 0, 0.8, 0, 1.6, 1.6).cone(12, 0xd8c8a8, 0, 2.15, 0, 1.75, 1.1);
    m.box(0x2a1e16, 0, 0.6, 1.58, 0.7, 1.2, 0.06).box(0xa83a2a, 0, 1.35, 1.6, 0.9, 0.12, 0.04);
    m.box(0x3a2a1e, 0, 2.9, 0, 0.08, 0.5, 0.08);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; m.box(0x5a3a22, Math.cos(a) * 1.62, 1.55, Math.sin(a) * 1.62, 0.05, 0.05, 0.4, 0, -a, 0); }
    return m.done();
  }));
}
function kmpFire() {
  return makeModel(cached('kmpFire', () => {
    const m = new MB();
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; m.box(0x5a5650, Math.cos(a) * 0.6, 0.1, Math.sin(a) * 0.6, 0.3, 0.2, 0.26, 0, -a, 0); }
    m.box(0x4a3222, 0, 0.2, 0, 0.9, 0.14, 0.14, 0, 0.6, 0).box(0x4a3222, 0, 0.22, 0, 0.9, 0.14, 0.14, 0, -0.7, 0);
    m.glow(G.cone8, 0xff8a3a, 0, 0.55, 0, 0.32, 0.8, 0.32).glow(G.cone8, 0xffd070, 0, 0.45, 0, 0.18, 0.5, 0.18);
    for (const s of [-1, 1]) m.box(0x3a2a1e, s * 0.9, 0.7, 0, 0.08, 1.4, 0.08);
    m.box(0x3a2a1e, 0, 1.38, 0, 1.9, 0.06, 0.06).cyl(8, 0x2a2a2a, 0, 1.0, 0, 0.3, 0.4);
    return m.done();
  }));
}
function kmpRack() {
  return makeModel(cached('kmpRack', () => {
    const m = new MB();
    for (const s of [-1, 1]) m.box(0x5a3a22, s * 0.8, 0.8, 0, 0.1, 1.6, 0.1);
    m.box(0x5a3a22, 0, 1.4, 0, 1.8, 0.08, 0.08).box(0x5a3a22, 0, 0.5, 0, 1.8, 0.08, 0.08);
    for (let i = 0; i < 4; i++) { const x = -0.55 + i * 0.37; m.box(0x6a4a2a, x, 1.0, 0.06, 0.05, 2.0, 0.05, 0.12, 0, 0).box(0x9aa0a8, x, 2.05, 0.18, 0.08, 0.26, 0.03, 0.12, 0, 0); }
    m.box(0x3a2a1e, 1.3, 1.6, 0, 0.08, 3.2, 0.08).box(0xa83a2a, 1.62, 2.85, 0, 0.6, 0.5, 0.03);
    return m.done();
  }));
}
const KMP_MATS = {};
function kmpSign(th) {
  const grp = makeModel(cached('prop:' + signPost(th), () => buildProp(signPost(th))));
  if (!KMP_MATS[th]) { const c = boardCanvas(['DÜŞMAN KAMPI', 'HEPSİNİ VUR'], signStyle(th)); KMP_MATS[th] = { mat: toon({ map: tex(c) }, { NO_AO: '' }), w: c.width, h: c.height }; }
  const sb = KMP_MATS[th], sc = 0.034;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(sb.w * sc, sb.h * sc), sb.mat);
  board.position.set(0, 2.32, 0.07); board.castShadow = true; grp.add(board);
  return grp;
}
function makeProp(name) {
  if (name.startsWith('kmp:')) { const [, ths, k] = name.split(':'), th = +ths; return k === 'tent' ? kmpTent(th) : k === 'fire' ? kmpFire() : k === 'rack' ? kmpRack() : kmpSign(th); }
  return makeProp__v27(name);
}
for (let th = 0; th < NTH; th++) for (const k of ['tent', 'fire', 'rack', 'sign']) PROP_NAMES.push('kmp:' + th + ':' + k);

// which lands have warriors to send: every land with a small enemy of its own
function kmpHas(th) { return th === 1 || th === 2 || th === 3 || !!(th >= 4 && K8[th] && K8[th].minion); }
// where: about six lands in ten, 1.0 to 2.3 km in
function kmpPlan(z0, nb) {
  if (stOn()) return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (w < 0 || KMP.done.has(w) || KMP.on || GZ.on || AYR.on) return false;
  if (hash(w * 3301 + 29) > 0.62) return false;
  const tgt = 1000 + hash(w * 5711 + 17) * 1300;
  if (off < tgt || off > 2600) return false;
  const th = themeAt(z0 + 60); if (!kmpHas(th) || th !== themeAt(z0)) return false;
  const len = 200;
  if (rbZone(z0) || evCrossRb(z0, len)) return false;   // a race keeps its boss's stretch
  if (z0 + len > nb - 200 || inCave(z0 + len, 10) || CR.on || TG.on || REALM.ph !== 'off' || HORSE.ph !== 'off' || ANKA.ph !== 'off' || ARN.on) return false;
  if (nebWarpAt(z0, len + 20)) return false;
  if (![-1, 0, 1].every((l) => laneFree(l, z0))) return false;
  evClearAhead(z0);   // a chaser's attack laid past the cursor is taken away (deciding on it would make the road depend on the frame rate)
  KMP.done.add(w);
  kmpLay(z0, th);
  return true;
}
function kmpLay(z0, th) {
  const side = pick([-1, 1]), n = 3 + Math.floor(Math.random() * 3), zA = z0 + 40, sp = Math.max(14, speedFor(zA)), gap = sp * 1.25 + 4;
  const zE = zA + 20 + n * gap + 14;
  Object.assign(KMP, { on: true, zA, zE, side, n, k: 0, objs: [], paid: false, th, intro: false, chest: null });
  // the clearing: a sign before it, two tents and a fire, the spear rack with its pennant
  clearProps(side, zA - 30, zE + 6, 16);
  addProp({ n: 'kmp:' + th + ':sign', x: side * (ROAD_HALF + 0.7), ry: -side * 0.3 }, zA - 22, side, 1.4);
  addProp({ n: 'kmp:' + th + ':tent', x: side * (ROAD_HALF + 3.3), ry: side * 0.4 }, zA + 4, side, 1.15);
  addProp({ n: 'kmp:' + th + ':fire', x: side * (ROAD_HALF + 2.6), ry: 0 }, zA + 16, side);
  addProp({ n: 'kmp:' + th + ':tent', x: side * (ROAD_HALF + 3.9), ry: -side * 0.3 }, zA + 30, side, 1.3);
  addProp({ n: 'kmp:' + th + ':rack', x: side * (ROAD_HALF + 2.2), ry: side * PI / 2 }, zA + 44, side);
  // the warriors, one to a row, each from the camp's side or the far one in turn
  const lanes = [side, 0, -side, 0, side];
  for (let i = 0; i < n; i++) {
    const zc = zA + 20 + i * gap, l = lanes[i];
    mnAdd(l, zc, th, i % 2 ? -side : side);
    const o = OBS[OBS.length - 1]; if (o && /^mn_/.test(o.kind)) { o.kmp = true; KMP.objs.push(o); }
    for (let d = 5; d < gap - 5; d += 1.6) addCoin(-l || side, zc + d, 0.7);
  }
  addObs('gz_chest', 0, zE - 4, th);
  KMP.chest = OBS[OBS.length - 1];
  SP.busy = [zE + 4, zE + 4, zE + 4];
  SP.cursor = zE + 8; SP.minNext = Math.max(SP.minNext || 0, zE + 8);
}
function tgPlan(z0, nb) {
  if (Math.random === GEN.f) { const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + 113); speed = speedFor(Math.max(0, z0 - 150)); if (kmpPlan(z0, nb)) return true; GEN.r = r0; speed = s0; return tgPlan__v27(z0, nb); }   // (the stream is put back when nothing is laid: a chaser's attacks draw from it)
  if (kmpPlan(z0, nb)) return true;
  return tgPlan__v27(z0, nb);
}
function resetSpawner(z0) { resetSpawner__v27(z0); Object.assign(KMP, { on: false, done: new Set(), objs: [], chest: null }); }
// each warrior struck counts
function stkHit(o, perf) {
  const g = o.gone; stkHit__v27(o, perf);
  if (!g && o.gone && o.kmp && KMP.on) {
    KMP.k++;
    floatText('KAMP ' + KMP.k + '/' + KMP.n, W / 2, H * 0.27, 0.9, 1.0);
    if (KMP.k === KMP.n) { bigText('KAMP DAĞITILDI!', 1.3); sfx('kut'); }
  }
}
function kmpPay() {
  KMP.paid = true;
  if (KMP.k >= KMP.n) {
    const g = 250 + 100 * KMP.n;
    coinsRun += g; keyDrop('DÜŞMAN KAMPI');
    flash = Math.max(flash, 0.2); buzz([20, 30, 20]);
    sparks(0, 1.2, KMP.zE - 3, 26, [0xffcf3a, 0xfff0c0, 0xb8902a], 4, 0.9, 0.1, 1.0);
    if (KMP.chest && KMP.chest.obj) KMP.chest.obj.visible = false;
    const lines = ['+' + g + ' ALTIN · ANAHTAR'];
    if (Math.random() < 0.35) {
      const C = CHEST[Math.floor(Math.random() * 5)], it = chestRoll__v17c({ odds: [0, 80, 18, 2], fams: C.fams }), res = chestGive(it);
      lines.push(RAR[it.r].n + ' · ' + it.n + (res.kind === 'up' ? ' +' + res.lv : ''));
    }
    pgToast('GANİMET SANDIĞI', lines[0], lines[1] || '', 6);
    if (YQ.r) YQ.r.camp = (YQ.r.camp || 0) + 1;
    writeSave();
  } else if (KMP.k > 0) {
    const g = 60 * KMP.k; coinsRun += g;
    floatText('+' + g + ' ALTIN · SANDIK KAPALI KALDI', W / 2, H * 0.3, 0.85, 1.5);
  } else floatText('KAMP GERİDE KALDI', W / 2, H * 0.3, 0.8, 1.2);
}
function kmpTick() {
  if (!KMP.on || STATE !== 'run' || PL.dead) return;
  if (!KMP.intro && dist > KMP.zA - 14) {
    KMP.intro = true; bigText('DÜŞMAN KAMPI!', 1.3); floatText('HEPSİNİ VUR · GANİMET SANDIĞI', W / 2, H * 0.36, 0.85, 1.8); sfx('roar'); addShake(2);
  }
  if (!KMP.paid && dist > KMP.zE - 4.5) kmpPay();
  if (dist > KMP.zE + 4) KMP.on = false;
}
// the doves lift the hero and take the controls away: the half second of the rise is untouchable, so an attack laid just ahead cannot catch him on the way up
let JET0 = false;
function update(dt) { update__v27(dt); kmpTick(); const j = hasPU('jetpack'); if (j && !JET0 && STATE === 'run' && !PL.dead) PL.inv = Math.max(PL.inv || 0, 0.5); JET0 = j; }
YQ_POOL.push({ id: 'camp', tx: 'BİR DÜŞMAN KAMPINI DAĞIT', n: [1, 1, 2] });
