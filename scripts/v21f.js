/* v21f · GİZLİ MAĞARA: in some lands (not in the story; in a race too, so the ghost runs the same road) a cracked stone door stands at the roadside and a gold rune is
   cut into the road beside it. Most runners pass it by. Jump right over the rune and the door's crack bursts open: a short cave
   opens on the road ahead (the border caves' own walls and torches, dimmed light), a river of gold runs through it and at its end a
   hidden chest pays gold, a chest key, a new Yol Defteri page (three secret pages) and a chance at a rare item. The stretch is
   kept quiet in every run, so whether the door opens or not the road stays fair.
   ASSET SLOT (secret): gzRuneObj (the rune slab), gzDoor(th) (roadside door), gzChestObj (the hidden chest) */
const GZ_L = 96, GZ_SEG = 24;
const GZ = { on: false, open: false, zR: 0, lane: 0, zC0: 0, zC1: 0, th: 0, done: new Set(), paid: false, chest: null };
OBK.gz_rune = { t: 'small', h0: 0, h1: 0.05, d: 1.6, hw: 0.8, nofit: true };
OBK.gz_chest = { t: 'small', h0: 0, h1: 0.05, d: 1.2, hw: 0.8, nofit: true };
TRAP_OBJ.gz_rune = () => makeModel(cached('ob:gz_rune', () => {
  const m = new MB();
  m.box(0x4a4038, 0, 0.03, 0, 1.6, 0.06, 1.6);
  m.glow(G.ring, 0xffc860, 0, 0.08, 0, 0.62, 0.62, 0.62, -PI / 2, 0, 0);
  m.gbox(0xffe0a0, 0, 0.08, 0, 0.1, 0.02, 0.9).gbox(0xffe0a0, 0, 0.08, 0.1, 0.6, 0.02, 0.08, 0, 0.6, 0).gbox(0xffe0a0, 0, 0.08, -0.15, 0.5, 0.02, 0.08, 0, -0.6, 0);
  return m.done();
}), false, MAT.vcOb);
TRAP_OBJ.gz_chest = () => makeModel(cached('ob:gz_chest', () => {
  const m = new MB();
  m.box(0x6a4426, 0, 0.45, 0, 1.4, 0.9, 0.9).box(0x7a5230, 0, 1.05, 0, 1.44, 0.32, 0.94);
  for (const x of [-0.5, 0, 0.5]) m.box(0xc8902a, x, 0.7, 0.47, 0.12, 1.1, 0.04);
  m.box(0xc8902a, 0, 0.88, 0.49, 0.28, 0.3, 0.06).gsph(0xffe0a0, 0, 0.88, 0.53, 0.07);
  m.gsph(0xffcf3a, 0, 1.4, 0, 0.18).gsph(0xfff0c0, 0.4, 1.3, 0.2, 0.08).gsph(0xfff0c0, -0.4, 1.32, -0.2, 0.07);
  return m.done();
}), true, MAT.vcOb);
// the door: a slab of rock in a rough frame, a crack of gold light down its middle
function gzDoor(th) {
  const [st, st2] = TUN_STYLE[th] || TUN_STYLE[0];
  return makeModel(cached('gzDoor:' + th, () => {
    const m = new MB();
    m.rock(8100 + th, st, 0, 1.6, 0, 1.4, 1.8, 0.9, true, 0.35);
    m.rock(8120 + th, st2, -0.9, 1.4, 0.2, 0.7, 1.6, 0.8, true, 0.3).rock(8140 + th, st2, 0.9, 1.5, 0.2, 0.7, 1.7, 0.8, true, 0.3);
    m.box(st2, 0, 1.4, 0.75, 1.2, 2.6, 0.16).box(st, 0, 2.85, 0.8, 1.6, 0.3, 0.3);
    m.gbox(0xffd070, 0.02, 1.6, 0.85, 0.06, 0.9, 0.02, 0, 0, 0.12).gbox(0xffd070, -0.04, 0.9, 0.85, 0.05, 0.6, 0.02, 0, 0, -0.2).gbox(0xffe0a0, 0.06, 2.15, 0.85, 0.05, 0.4, 0.02, 0, 0, 0.3);
    m.gbox(0xffc860, 0, 2.85, 0.96, 0.5, 0.1, 0.02);
    return m.done();
  }));
}
function makeProp(name) { if (name.startsWith('gz:')) return gzDoor(+name.split(':')[1]); return makeProp__v26(name); }
for (let th = 0; th < NTH; th++) PROP_NAMES.push('gz:' + th);

// three new Yol Defteri pages, one found in each hidden cave until all three are read
const GZ_BITS = [11, 12, 13];
BOOK_STORY.push(
  { t: trUp('Gizli Mağaralar'), bit: 11, s: trUp('Kıtanın yolları taşın altında da sürer. Eski ustalar kayaya kapı oyup üstüne altın bir işaret kazırmış: kapı yalnız işaretin üstünden atlayanı içeri alır. Duran, eğilen, korkan dışarıda kalır. İçeride yolcuların bıraktığı altınlar birikmiş, çünkü buraya gelen her yolcu bir sonrakine bir şey bırakmayı borç bilir.') },
  { t: trUp('Taştaki Yazılar'), bit: 12, s: trUp('Mağaraların duvarlarında yüzlerce yolcunun adı kazılı. Bazıları yalnızca bir çizgi, bazıları bir ok, bir at, bir yıldız bırakmış. En eski yazı en derindedir ve hep aynı şeyi söyler: yol seni sınar ama yalnız bırakmaz. Önünden geçenin izi senin feneridir.') },
  { t: trUp('Bekçinin Sandığı'), bit: 13, s: trUp('Her gizli mağaranın sonunda bir sandık durur. Kimin koyduğunu kimse bilmez. Açanı yarı yolda bırakmaz: içinde altın, bir anahtar ve bazen eski bir ustanın elinden çıkmış bir silah bulunur. Söylenene göre sandığı ilk koyan bir bekçiymiş. Kaf Dağı\'na varamamış ama ardından gelenler varsın diye ömrünü yolda geçirmiş.') }
);
function bookUnread() { return (SAVE.bk & ~SAVE.bkRead) & 16383; }

// where: about half the lands, from a seeded spot 1.4 to 2.3 km in, after the split
function gzPlan(z0, nb) {
  if (stOn()) return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (w < 0 || GZ.done.has(w) || GZ.on || AYR.on) return false;
  if (hash(w * 4241 + 7) > 0.55) return false;
  const tgt = 1400 + hash(w * 6151 + 3) * 900;
  if (off < tgt || off > 2650) return false;
  const len = 30 + 30 + GZ_L + 12;
  if (rbZone(z0) || evCrossRb(z0, len)) return false;   // a race keeps its boss's stretch
  if (z0 + len > nb - 200 || inCave(z0 + len, 10) || CR.on || TG.on || REALM.ph !== 'off' || HORSE.ph !== 'off' || ANKA.ph !== 'off' || ARN.on) return false;
  if (nebWarpAt(z0, len + 20)) return false;
  if (![-1, 0, 1].every((l) => laneFree(l, z0))) return false;
  evClearAhead(z0);   // a chaser's attack laid past the cursor is taken away (deciding on it would make the road depend on the frame rate)
  GZ.done.add(w);
  gzLay(z0);
  return true;
}
function gzLay(z0) {
  const th = themeAt(z0 + 40), lane = pick([-1, 1]), zR = z0 + 30, zC0 = zR + 30, zC1 = zC0 + GZ_L;
  Object.assign(GZ, { on: true, open: false, zR, lane, zC0, zC1, th, paid: false, chest: null });
  // the door on the bank beside the rune, the rune cut into the road
  const side = lane, x = side * (ROAD_HALF + 0.9);
  clearProps(side, zR - 5, zR + 5, 9);
  addProp({ n: 'gz:' + th, x, ry: -side * 0.5 }, zR, side, 1.2);
  addObs('gz_rune', lane, zR, th);
  // a quiet run-up: a thin line of gold leading to the rune, nothing in the way
  for (let z = z0 + 6; z < zR - 3; z += 2) addCoin(lane, z, 0.7);
  // the quiet stretch where the cave may open: a few gold lines, a hurdle or two (stay true for those who don't find it)
  for (let k = 0; k < 3; k++) { const zc = zC0 + 14 + k * 28, l = [-1, 0, 1][(k + (lane > 0 ? 1 : 0)) % 3]; addObs(pick(OB_KINDS.low[th] || OB_KINDS.low[0]), l, zc, th); coinArc(l, zc, 1); }
  SP.busy = [zC1 + 6, zC1 + 6, zC1 + 6];
  SP.cursor = zC1 + 10; SP.minNext = Math.max(SP.minNext || 0, zC1 + 10);
}
function tgPlan(z0, nb) {
  if (Math.random === GEN.f) { const r0 = GEN.r, s0 = speed; GEN.r = genSeed(Math.round(z0 * 8) + 91); speed = speedFor(Math.max(0, z0 - 150)); if (gzPlan(z0, nb)) return true; GEN.r = r0; speed = s0; return tgPlan__v26(z0, nb); }   // (the stream is put back when nothing is laid: a chaser's attacks draw from it)
  if (gzPlan(z0, nb)) return true;
  return tgPlan__v26(z0, nb);
}
function resetSpawner(z0) { resetSpawner__v26(z0); Object.assign(GZ, { on: false, open: false, done: new Set(), chest: null }); }

// the opening: the cave is built on the road ahead, the hurdles in it crumble, gold fills every lane
function gzOpen() {
  GZ.open = true;
  const th = GZ.th;
  flash = Math.max(flash, 0.45); addShake(4); buzz([30, 40, 30]); sfx('portal');
  bigText('GİZLİ MAĞARA', 1.6); floatText('KAPI AÇILDI', W / 2, H * 0.36, 0.9, 1.6);
  sparks(GZ.lane * 2.2, 1.0, GZ.zR + 1, 26, [0xffcf3a, 0xfff0c0, 0xb8902a], 4, 0.8, 0.09, 1.2);
  for (const s of [-1, 1]) clearProps(s, GZ.zC0 - 3, GZ.zC1 + 3, 18);
  GATES.push({ z: GZ.zC0, cave: true, gz: true, obj: poolGet('cavem:' + th, () => makeModel(cached('cavem:' + th, () => buildCaveMouth(th)))) });
  for (let i = 0; i < GZ_L / GZ_SEG; i++) { const v = i % 3; GATES.push({ z: GZ.zC0 + GZ_SEG / 2 + i * GZ_SEG, cave: true, gz: true, obj: poolGet('cave:' + th + ':' + v, () => makeModel(cached('cave:' + th + ':' + v, () => buildCave(th, v)))) }); }
  for (let i = OBS.length - 1; i >= 0; i--) { const o = OBS[i]; const oz = (o.z1 + o.z2) / 2; if (oz > GZ.zC0 && oz < GZ.zC1 && o.kind !== 'gz_chest') { if (o.obj) poolPut(o.obj); OBS.splice(i, 1); } }
  for (let z = GZ.zC0 + 6; z < GZ.zC1 - 14; z += 1.6) for (const l of [-1, 0, 1]) addCoin(l, z, l === 0 ? 0.7 + Math.sin(z * 0.4) * 0.3 : 0.7);
  addObs('gz_chest', 0, GZ.zC1 - 8, th);
  GZ.chest = OBS.find((o) => o.kind === 'gz_chest' && Math.abs((o.z1 + o.z2) / 2 - (GZ.zC1 - 8)) < 0.5) || null;
  if (YQ.r) YQ.r.secret = (YQ.r.secret || 0) + 1;
}
// the hidden chest: gold, a key, a page, maybe a rare item
function gzPay() {
  GZ.paid = true;
  const g = 400 + Math.round(hash(GZ.zR | 0) * 400);
  coinsRun += g; keyDrop('GİZLİ MAĞARA');
  flash = Math.max(flash, 0.25); sfx('kut'); buzz([20, 30, 20, 30]);
  sparks(0, 1.2, GZ.zC1 - 7, 30, [0xffcf3a, 0xfff0c0, 0xb8902a], 4, 0.9, 0.1, 1.0);
  if (GZ.chest && GZ.chest.obj) GZ.chest.obj.visible = false;
  bigText('BEKÇİNİN SANDIĞI', 1.4);
  const lines = ['+' + g + ' ALTIN · ANAHTAR'];
  const bit = GZ_BITS.find((b) => !(SAVE.bk & (1 << b)));
  if (bit != null && bookUnlock(bit)) { BOOK.noteT = 2.6; lines.push('YOL DEFTERİ: YENİ SAYFA'); }
  if (Math.random() < 0.3) {
    const C = CHEST[Math.floor(Math.random() * 5)], it = chestRoll__v17c({ odds: [0, 75, 22, 3], fams: C.fams }), res = chestGive(it);
    lines.push(RAR[it.r].n + ' · ' + it.n + (res.kind === 'up' ? ' +' + res.lv : ''));
  }
  pgToast('GİZLİ MAĞARA', lines[0], lines.slice(1).join(' · '), 6);
  writeSave();
}
function gzTick() {
  if (!GZ.on || STATE !== 'run' || PL.dead) return;
  if (!GZ.open && Math.abs(dist - GZ.zR) < 1.3 && PL.lane === GZ.lane && PL.air && PL.y > 0.5) gzOpen();
  if (GZ.open && !GZ.paid && dist > GZ.zC1 - 8.5) gzPay();
  if (dist > GZ.zC1 + 4) GZ.on = false;
  else if (!GZ.open && dist > GZ.zR + 3) GZ.on = false;
}
function update(dt) { update__v26(dt); gzTick(); }
// the light dims inside the hidden cave as in the border ones
function tunnelK() {
  const k = tunnelK__v26();
  if (!GZ.open || STATE === 'menu') return k;
  return Math.max(k, smooth(clamp((dist - GZ.zC0 + 3) / 10, 0, 1)) * (1 - smooth(clamp((dist - GZ.zC1 + 2) / 6, 0, 1))));
}
// the hidden cave keeps the roadside props out while it stands
function addProp(p, z, side, sc) { if (GZ.open && Math.abs(p.x) < 18 && z > GZ.zC0 - 4 && z < GZ.zC1 + 4) return; addProp__v26(p, z, side, sc); }
YQ_POOL.push({ id: 'secret', tx: 'GİZLİ BİR MAĞARA BUL', n: [1, 1, 1] });
