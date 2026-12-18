/* ===== V15-B · GÖLGE İKİZ: at the end of every loop (in the loop's last land, before its cave) the hero's own shadow wakes:
   a darkened copy of the hero being played (the custom hero too, with the armour he wears), twice his height, with red eyes. It chases
   him along the roadside, moving as he moves (its limbs copy his, a beat late), and attacks with his own weapon: it hurls a giant
   dark copy of his blade (or arrow) into a lane (change lanes), cuts a red crescent across the road at head height (slide) and sends a
   low wave of shadow along the ground (jump). Then it is pulled to the roadside and beaten in the slicing duel (V11-C).
   Beating it: a chest key, +500 gold and the count in SAVE.golge. ASSET SLOT (shadow twin): golgeBuild(), GLG colours,
   glBladeMB / glArrowMB, glSlashMB, glWaveMB ===== */
const GLG = { body: 0x2a1c34, glow: 0xff2a2a, glow2: 0xff6a4a, smoke: [0x1a1020, 0x2a1834, 0x3a2040], spark: [0xff2a2a, 0xff6a4a, 0xffb0a0] };
Object.assign(SAVE, { golge: SAVE.golge || 0 });
const GLM = { dark: toon({ vertexColors: true, color: 0x584070 }, { NO_AO: '', OB_RIM: '1.0', GLOW_A: 'obRim * 0.5 * uObK' }), red: curveMat(new THREE.MeshBasicMaterial({ color: GLG.glow }), { GLOW_A: '1.0' }) };
// the twin: the hero's own rig, built again, every surface turned to shadow, two red eyes
function golgeBuild() {
  MB_LOD = false; let R; try { R = buildHero(SAVE.char || 0); } finally { MB_LOD = true; }
  R.root.traverse((o) => {
    if (!o.isMesh) return;
    const glow = o.material && o.material.defines && o.material.defines.GLOW_A === '1.0';
    o.material = glow ? GLM.red : GLM.dark; o.castShadow = true;
  });
  const eyes = makeModel(cached('glg:eyes', () => { const m = new MB(); for (const s of [-1, 1]) m.gsph(GLG.glow, s * 0.075, 0.08, 0.16, 0.035).gbox(GLG.glow2, s * 0.075, 0.08, 0.17, 0.09, 0.012, 0.01); return m.done(); }), false);
  (R.head || R.neck || R.torso).add(eyes);
  R.root.scale.setScalar(RIG_S * 2.3);
  R.nodes = []; R.root.traverse((o) => R.nodes.push(o));
  R.char = SAVE.char || 0; R.lag = [];
  noCull(R.root);
  return R;
}
function golgeEnsure() {
  const R = CR.M.golge;
  if (R && R.char === (SAVE.char || 0) && R.gear === JSON.stringify(SAVE.eq || {})) return R;
  if (R) { scene.remove(R.root); }
  const N = golgeBuild(); N.gear = JSON.stringify(SAVE.eq || {}); N.root.visible = false; scene.add(N.root); CR.M.golge = N; return N;
}
// its limbs follow his, a beat late
function golgeMimic(R) {
  if (!RIG) return;
  const src = []; RIG.root.traverse((o) => src.push(o));
  const n = Math.min(src.length, R.nodes.length);
  const snap = []; for (let i = 1; i < n; i++) snap.push([src[i].rotation.x, src[i].rotation.y, src[i].rotation.z]);
  R.lag.push(snap); if (R.lag.length > 9) R.lag.shift();
  const old = R.lag[0];
  for (let i = 1; i < n; i++) { const r = old[i - 1]; if (r) R.nodes[i].rotation.set(r[0], r[1], r[2]); }
}
const glCls = () => FIN_CLS[(CHARS[SAVE.char || 0] || CHARS[0]).id] || 'blade';
function glBladeMB() {   // a giant dark blade point-down, a red edge, a hilt with a red stone
  const m = new MB();
  m.box(0x241a2c, 0, 2.4, 0, 0.62, 4.6, 0.14).box(0x3a2a48, 0, 2.4, 0.08, 0.2, 4.4, 0.04);
  for (const s of [-1, 1]) m.gbox(GLG.glow, s * 0.33, 2.4, 0, 0.04, 4.5, 0.1);
  m.cone(6, 0x241a2c, 0, -0.1, 0, 0.36, 0.6, PI, 0, 0);
  m.box(0x1a1020, 0, 4.85, 0, 1.7, 0.24, 0.3).box(0x2a1c34, 0, 5.5, 0, 0.2, 1.1, 0.2).sph(0x1a1020, 0, 6.15, 0, 0.22, 0.22, 0.22).gsph(GLG.glow, 0, 4.85, 0.17, 0.12);
  m.sph(0x1a1020, 0, 0.05, 0, 1.2, 0.12, 1.0);
  return m.done();
}
function glArrowMB() {   // a giant dark arrow driven into the road, red fletching
  const m = new MB();
  m.cyl(6, 0x241a2c, 0, 2.6, 0, 0.12, 5.2).cone(6, 0x3a2a48, 0, -0.05, 0, 0.38, 0.9, PI, 0, 0);
  for (let k = 0; k < 3; k++) { const a = k * PI * 2 / 3; m.box(k ? 0x8a1a22 : GLG.glow, Math.cos(a) * 0.22, 4.7, Math.sin(a) * 0.22, 0.04, 1.0, 0.4, 0, a, 0); }
  m.gbox(GLG.glow, 0, 2.6, 0, 0.26, 4.6, 0.02).sph(0x1a1020, 0, 0.05, 0, 1.1, 0.12, 0.9);
  return m.done();
}
function glSlashMB() {   // a red-black crescent sweeping across the road at head height
  const m = new MB();
  for (let i = 0; i < 24; i++) { const x = -0.3 - i * 0.48, w = 0.22 + Math.sin(i / 23 * PI) * 0.3; m.box(i & 1 ? 0x1a1020 : 0x2a1834, x, Math.sin(i / 23 * PI) * 0.25, 0, 0.52, w, 0.12); m.gbox(GLG.glow, x, Math.sin(i / 23 * PI) * 0.25 - w / 2, 0.02, 0.5, 0.05, 0.13); }
  return m.done();
}
function glWaveMB() {   // a low wave of shadow along the ground, a red crest
  const m = new MB();
  for (let i = 0; i < 18; i++) { const x = -6 + i * 0.72; m.sph(i & 1 ? 0x1a1020 : 0x2a1834, x, 0.3, 0, 0.55, 0.6, 0.5).gsph(GLG.glow, x + 0.1, 0.78, 0.05, 0.09); }
  m.box(0x140a18, 0, 0.02, 0, 13, 0.04, 1.0);
  return m.done();
}
Object.assign(OBK, {
  gl_blade: { t: 'wall', h1: 9, d: 1.4, hw: 1.0, nofit: true }, gl_wave: { t: 'low', h1: 0.9, d: 1.0, hw: 1.3, nofit: true }, gl_slash: { t: 'high', h0: 1.15, h1: 2.4, d: 0.8, hw: 1.3, nofit: true },
  gl_wavevis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }, gl_slashvis: { t: 'deco', h1: 0, d: 1.0, hw: 0, nofit: true }
});
['gl_wave', 'gl_slash'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { gl_blade: '↔ GÖLGE KILICINDAN KAÇ', gl_wave: '↑ GÖLGE DALGASINDAN ATLA', gl_slash: '↓ KIZIL KESİĞİN ALTINDAN KAY' });
TRAP_OBJ.gl_blade = () => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const bow = glCls() === 'bow'; b.add(makeModel(cached(bow ? 'glg:arrow' : 'glg:blade', bow ? glArrowMB : glBladeMB), true, MAT.vcOb)); g.userData.b = b; return g; };
TRAP_AN.gl_blade = (o, a) => {
  k8FallAn(o, a, { fall: 14, dx: 8, y0: 14, dz: 4, trail: GLG.smoke.concat([GLG.glow]), burst: GLG.smoke.concat(GLG.spark), snd: 'kut' });
  const U = o.obj.userData; if (U.b.visible && o.tr.land) U.b.rotation.z = Math.sin(time * 30) * 0.02 * Math.max(0, 1 - (time - (o.tr.lt || (o.tr.lt = time))) * 2);
  if (U.b.visible && !o.tr.land) U.b.rotation.set(0, 0, 0);
};
TRAP_OBJ.gl_wavevis = () => { const g = new THREE.Group(), w = makeModel(cached('glg:wave', glWaveMB), false, MAT.vcOb); g.add(w); g.userData.w = w; return g; };
TRAP_AN.gl_wavevis = (o, a) => {
  const U = o.obj.userData, t = o.tr, s = t.s || 1, e = smooth(clamp((t.aS + 16 - a) / 16, 0, 1)), out = a < -6 ? smooth(clamp((-6 - a) / 8, 0, 1)) : 0;
  U.w.visible = a < t.aS + 30 && out < 1;
  U.w.position.set(s * (1 - e) * 10, 0, 0); U.w.scale.set(1, Math.max(0.05, e * (1 - out)) * (0.95 + 0.05 * Math.sin(time * 8)), 1);
  if (e > 0.05 && e < 1 && Math.random() < 0.8 * FR) addPart(s * (1 - e) * 10 - s * 6 + rnd(-1, 1), rnd(0.2, 1.2), (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), -s * rnd(0.5, 2), rnd(0.2, 1), rnd(-0.3, 0.3), rnd(0.5, 0.9), pick(GLG.smoke.concat([GLG.glow])), rnd(0.1, 0.2), -2, Math.random() < 0.3);
  if (!t.up && e > 0.3) { t.up = true; sfx('whoosh'); sfx('rumble'); addShake(1.5); }
};
TRAP_OBJ.gl_slashvis = () => { const g = new THREE.Group(), piv = new THREE.Group(); piv.position.set(ROAD_HALF + 2.2, 1.75, 0); piv.add(makeModel(cached('glg:slash', glSlashMB), false, MAT.vcOb)); g.add(piv); g.userData.piv = piv; return g; };
TRAP_AN.gl_slashvis = (o, a) => {
  const U = o.obj.userData, t = o.tr, e = smooth(clamp((t.aS + 14 - a) / 14, 0, 1)), out = a < -4 ? smooth(clamp((-4 - a) / 10, 0, 1)) : 0;
  U.piv.visible = a < t.aS + 30; U.piv.rotation.set(0, -(PI / 2) * (1 - e) + out * 1.2, Math.sin(time * 9) * 0.05);
  if (!t.w && e > 0.2) { t.w = true; sfx('swing'); sfx('whoosh'); }
};
CRS.golge = {
  intro: 'GÖLGEN UYANDI!', outro: 'GÖLGEN GERİ ÇEKİLDİ!',
  cry() { sfx('wail'); sfx('whoosh'); },
  sched() { return [['wall', 8], ['high', 11], ['low', 14], ['wall', 16.5], ['high', 19], ['wall', 21.5], ['low', 24]]; },
  build: golgeBuild,
  place(k, lane, zt, th, U) {
    if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd('gl_blade', lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: CR.side }; CR.atk.push(o); }
    else { const vk = k === 'low' ? 'gl_wavevis' : 'gl_slashvis', v = trapAdd(vk, 0, zt, th); v.tr = { aS: Math.max(18, U * 0.8), s: CR.side }; if (k !== 'low') v.obj.scale.x = CR.side; CR.atk.push(v); for (const l of [-1, 0, 1]) trapAdd(k === 'low' ? 'gl_wave' : 'gl_slash', l, zt, th, { vis: v }); }
  },
  update(R, dt, d) {
    const s = CR.side, U = CR.U, rel = Math.min(crRel(d, U), 15), t = time;
    golgeMimic(R);
    const bob = Math.abs(Math.sin(t * 9)) * 0.12;
    R.root.position.set(s * (ROAD_HALF + 2.3), bob, zOf(dist + rel));
    R.root.rotation.set(0, PI - s * 0.25, 0);
    // its attacks: the arm goes up to throw, both arms sweep for the crescent, it stamps for the wave
    const thr = crAct(['gl_blade'], 26, 3), sw = crAct(['gl_slashvis'], 22, 6), wv = crAct(['gl_wavevis'], 22, 4);
    if (thr && R.shR) { const a = (thr.z1 + thr.z2) / 2 - dist, k = smooth(clamp((thr.tr.aI + 26 - a) / 10, 0, 1)); R.shR.rotation.x = lerp(R.shR.rotation.x, 2.9, k); R.shR.rotation.z = -s * 0.3 * k; if (!thr.tr.roar && k > 0.5) { thr.tr.roar = true; sfx('wail'); } }
    if (sw && R.shL && R.shR) { const a = (sw.z1 + sw.z2) / 2 - dist, k = smooth(clamp((sw.tr.aS + 22 - a) / 12, 0, 1)); R.shL.rotation.x = lerp(R.shL.rotation.x, 1.6, k); R.shR.rotation.x = lerp(R.shR.rotation.x, 1.6, k); if (R.torso) R.torso.rotation.y = lerp(R.torso.rotation.y, s * 0.9, k); }
    if (wv && R.hips) { const a = (wv.z1 + wv.z2) / 2 - dist, k = clamp((wv.tr.aS + 22 - a) / 8, 0, 1); R.root.position.y -= 0.3 * k; }
    // shadow smoke round it, red sparks
    const wz = dist - R.root.position.z;
    if (Math.random() < 0.9 * FR) addPart(R.root.position.x + rnd(-0.6, 0.6), rnd(0.2, 2.6), wz + rnd(-0.4, 0.8), rnd(-0.3, 0.3), rnd(0.3, 1.0), rnd(0.5, 2), rnd(0.6, 1.1), pick(GLG.smoke), rnd(0.12, 0.24), -0.5);
    if (Math.random() < 0.25 * FR) addPart(R.root.position.x + rnd(-0.4, 0.4), rnd(0.5, 2.4), wz, rnd(-1, 1), rnd(0.5, 2), rnd(-0.5, 0.5), rnd(0.3, 0.6), pick(GLG.spark), 0.05, -1, true);
  }
};
FIN_HIT.golge = 'GÖLGENİ YENDİN!';
// where it comes: the last land of every loop, after 1.4 km, ending before the cave; it outranks that land's second creature and the horse
const GLP = { done: new Set() };
const glLoopEnd = (w) => w % NTH === NTH - 1;
function golgePlan(z0, nb) {
  if (stOn() || CR.on || TG.on || (BIO.on && z0 < BIO.zB) || ANKA.ph !== 'off' || HORSE.ph !== 'off' || REALM.ph !== 'off' || ROPE.ph !== 'off') return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (!glLoopEnd(w) || GLP.done.has(w) || off < 1180 || off > 2450) return false;
  const D = CRS.golge, U = Math.max(15, speed || 14), tier = tierFor(z0), sched = D.sched(), last = sched[sched.length - 1][1], fin = (last + 2.5) * U, len = fin + 5 * U;
  if (z0 + len > caveZ0(nb) - 20) return false;
  GLP.done.add(w);
  const th = themeAt(z0), R = golgeEnsure();
  Object.assign(CR, { on: true, kind: 'golge', D, R, zA: z0 + 4, zF: z0 + 4 + fin, zB: z0 + 4 + len, side: chance(0.5) ? -1 : 1, atk: [], st: 0, ph: 0, end: false, U, th });
  let lastLane = 99; const info = [];
  for (const [k, u] of sched) {
    const zt = CR.zA + u * U;
    const lane = k === 'wall' ? pick([CR.side, 0].filter((l) => l !== lastLane)) : 0;
    if (k === 'wall') lastLane = lane;
    D.place(k, lane, zt, th, U);
    const cl = k === 'wall' ? pick([-1, 0, 1].filter((l) => l !== lane)) : rndi(-1, 1);
    for (let j = 0; j < 6; j++) addCoin(cl, zt - 2.2 * U + j * 1.5, 0.7);
    info.push({ u, lane: k === 'wall' ? lane : null, cl });
  }
  crGapFill(CR.zA, U, info, th, tier);
  clearProps(CR.side, CR.zA - 30, CR.zB + 40, 15);
  crFill(CR.zA + 1.2 * U, CR.zA + (sched[0][1] - 2.6) * U, tier, th, null, 'mixed');
  crFill(CR.zA + (last + 3.2) * U, CR.zB - 0.4 * U, tier, th, null, 'trains');
  SP.cursor = CR.zB + 10;
  return true;
}
// the loop's last land keeps its end for the twin
function crPlan(z0, nb) { const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN; if (!stOn() && glLoopEnd(w) && !GLP.done.has(w) && off >= 1300) return false; return crPlan__v15b(z0, nb); }
function horsePlan(z0, nb) { const w = Math.floor(z0 / WORLD_LEN); if (!stOn() && glLoopEnd(w) && !GLP.done.has(w)) return false; return horsePlan__v15b(z0, nb); }
function tgPlan(z0, nb) { if (golgePlan(z0, nb)) return true; return tgPlan__v15b(z0, nb); }
function resetSpawner(z0) { resetSpawner__v15b(z0); GLP.done.clear(); }
// the reward
function finImpact() {
  const k = FIN.who === 'cr' && FIN.kind === 'golge';
  finImpact__v15b();
  if (k) { SAVE.golge = (SAVE.golge || 0) + 1; coinsRun += 500; floatText('+500 ALTIN', W / 2, H * 0.5, 0.9, 1.6); keyDrop('GÖLGE'); writeSave(); }
}
function bioPlan(z0, nb) { const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN; if (!stOn() && glLoopEnd(w) && !GLP.done.has(w) && off <= 2450) return false; return bioPlan__v15b(z0, nb); }
