/* ===== V5-1 · revive with the Kut talisman, and two visual languages that can never be confused:
   DANGER = red crosshair on the road (an outer ring, four arrowheads closing in, a short cross) and, for anything falling, a dark shadow
   that grows as it comes down. HELP = cyan and white arrows rising above the thing, never a ring on the ground.
   ASSET SLOT (Kut talisman): kutModel() · (danger mark): dangerMark() / dangerArrows() · (helper arrows): chevGeo() / helperChev() */

// ---- danger ----
function dangerMark(m, R) {
  m.glow(G.ring, 0xff2418, 0, 0, 0, R, R, 0.34, PI / 2, 0, 0);
  m.gbox(0xff2418, 0, 0, 0, R * 0.5, 0.012, 0.07).gbox(0xff2418, 0, 0, 0, 0.07, 0.012, R * 0.5);
}
// four flat arrowheads on the diagonals, pointing at the centre (a cone laid flat: its tip turned from +y to the centre)
function dangerArrows(m, R) { for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; m.glow(G.cone8, k & 1 ? 0xff2418 : 0xff4a20, Math.cos(a) * R, 0, Math.sin(a) * R, 0.02, 0.34, 0.17, 0, -a, PI / 2); } }

// ---- help ----
function chevGeo(m, c1, c2) { for (const s of [-1, 1]) m.gbox(c1, s * 0.27, 0, 0, 0.72, 0.19, 0.1, 0, 0, -s * 0.72); m.gbox(c2, 0, 0.21, 0, 0.19, 0.19, 0.11, 0, 0, PI / 4); }
function helperChev(g, y0, n) {
  const ch = [];
  for (let i = 0; i < n; i++) { const c = glowObj('chev2', (m) => chevGeo(m, 0x5ff0ff, 0xffffff)); c.position.y = y0; g.add(c); ch.push(c); }
  g.userData.chev = ch; g.userData.chevY = y0; return g;
}
function helperAnim(o, a) {
  const U = o.obj.userData; if (!U.chev) return;
  const vis = a < 75 && a > -2 && !o.used;
  for (let i = 0; i < U.chev.length; i++) { const c = U.chev[i], ph = (time * 1.15 + i / U.chev.length) % 1, s = 1.2 - ph * 0.55; c.visible = vis; c.position.y = U.chevY + ph * 1.3; c.scale.set(s, s, s); }
}
const shroomGeo = (cap, dots) => { const m = new MB(); m.tcyl(8, C.stem, 0, 0.15, 0, 0.3, 0.3); m.geo(G.hemi, cap, 0, 0.26, 0, 0.85, 0.32, 0.75, 0, 0, 0, 0, true); for (let k = 0; k < 7; k++) { const a = k * 0.9; m.sph(dots, Math.cos(a) * 0.45, 0.48, Math.sin(a) * 0.38, 0.09, 0.04, 0.09); } return m.done(); };
TRAP_OBJ.bounceshroom = () => helperChev(makeModel(cached('v5:bshroom', () => shroomGeo(0x2fc8ff, 0xf0fcff)), true, MAT.vcOb), 1.0, 2);
TRAP_OBJ.springshroom = () => helperChev(makeModel(cached('v5:sshroom', () => shroomGeo(0xff4f9a, 0xfff0f6)), true, MAT.vcOb), 1.0, 2);
TRAP_OBJ.boostpad = () => makeModel(cached('v5:boostpad', () => { const m = new MB(); m.box(0x2a2140, 0, 0.03, 0, 1.9, 0.06, 1.5); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) m.gbox(k === 1 ? 0xffffff : 0x3ff0ff, s * 0.32, 0.075, 0.45 - k * 0.42, 0.7, 0.03, 0.12, 0, s * 0.6, 0); return m.done(); }), true, MAT.vcOb);
TRAP_AN.bounceshroom = (o, a) => helperAnim(o, a);
TRAP_AN.springshroom = (o, a) => helperAnim(o, a);

// ---- the Kut talisman: a gilded frame with a blue stone, hanging from a loop; a thin column of blue light marks it from far away ----
function kutModel() {
  const grp = new THREE.Group(), spin = new THREE.Group(); spin.position.y = 1.0; grp.add(spin);
  const m = new MB();
  m.geo(G.torus, 0xd8a84a, 0, 0, 0, 0.32, 0.32, 0.2).geo(G.ring, 0xd8a84a, 0, 0.4, 0, 0.075, 0.075, 0.3);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2; m.sph(0xf4d88a, Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0, 0.045, 0.045, 0.045); }
  m.oct(0x2fc0ff, 0, 0, 0, 0.19, 0.25, 0.09, 0, 0, 0, true).oct(0xe8ffff, 0, 0.025, -0.03, 0.08, 0.11, 0.04, 0, 0, 0, true);
  spin.add(makeModel(m.done(), true, MAT.vc));
  const cm = new MB(); cm.glow(G.cyl8, 0x7ff0ff, 0, 1.7, 0, 0.028, 3.4, 0.028);
  grp.add(new THREE.Mesh(cm.done().glow, MAT.glow));
  grp.userData.spin = spin; return grp;
}
function gainKut(p) {
  SAVE.kut = (SAVE.kut || 0) + 1; writeSave();
  sfx('kut'); buzz([20, 40, 20, 40]); bigText('KUT TILSIMI +1', 1.3);
  const x = laneX(p.lane); sparks(x, 1.0 + (p.y || 0), p.z, 26, [0x7ff6ff, 0xffd23a, 0xffffff], 5, 0.7, 0.09, 1);
}

// ---- revive ----
const REV = { t: 0, n: 0, D: 7 };
function canRevive() { return SAVE.testRev || (SAVE.kut || 0) > 0; }
function reviveOffer() { STATE = 'revive'; REV.t = 0; }
function doRevive() {
  if (STATE !== 'revive') return;
  if (!SAVE.testRev) { if (!((SAVE.kut || 0) > 0)) return; SAVE.kut--; writeSave(); }
  REV.n++;
  Object.assign(PL, { dead: false, deadT: 0, fallY: 0, vy: 0, roll: 0, rollQ: false, stumbleT: 0, slow: 0, flipT: 0, flip: 0, flipQ: false, sideT: -1, sideDir: 0, buf: null, bufT: 0, mantleT: 0, onRoof: null, hopTz: null, springAir: false, roofT: '', laneT: 1, squash: 0, stretch: 0, turn: 0, air: false, y: 0, ground: 0 });
  PL.x = PL.fromX = PL.toX = laneX(PL.lane); PL.prevLane = PL.lane;
  deathReason = ''; deathObs = null; GL.t = 0; BOOST.t = 0;
  // the Kut shockwave: everything on the road from just behind to well ahead is blown away
  const z0 = dist - 8, z1 = dist + 50;
  for (const o of OBS) {
    if (o.gone || o.z2 < z0 || o.z1 > z1) continue;
    o.gone = true; o.used = true; if (o.obj) o.obj.visible = false;
    const wz = (o.z1 + o.z2) / 2; if (wz < dist + 34 && o.type !== 'deco') sparks(laneX(o.lane), 0.9, wz, 10, [0x7ff6ff, 0xffd23a, 0xffffff], 5, 0.5, 0.09, 1);
  }
  for (let i = 0; i < 32; i++) { const a = (i / 32) * PI * 2; addPart(PL.x, 0.5, dist, Math.cos(a) * 10, rnd(0.5, 2.5), Math.sin(a) * 10, 0.75, i & 1 ? 0x7ff6ff : 0xffd23a, 0.13, 0, true); }
  PL.inv = 2.6; flash = 0.14; addShake(6); sfx('revive'); buzz([30, 40, 90]);
  bigText(SAVE.testRev ? 'DİRİLDİN!' : 'KUT İLE DİRİLDİN!', 1.4);
  musicStart(curTheme); musicMuffle(false); staticLevel(0);
  STATE = 'count'; countdown = 2.4;
}
// the talisman as a 7×9 pixel icon for the HUD and the revive panel
const KUT_ICON = ['...g...', '..ogo..', '..ogo..', '.occwo.', 'occccco', 'occcdco', '.occdo.', '..oco..', '...o...'];
const KUT_T = { o: 8, g: 9, c: 11, w: 7, d: 16 };
function drawKut(x, y, s) { for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) { const t = KUT_T[KUT_ICON[j][i]]; if (t !== undefined) R(ctx, x + i * s, y + j * s, s, s, t); } }
function drawRevive() {
  dim();
  const w = Math.min(W - 24, 220), h = 206, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.22);
  panel(x, y, w, h);
  drawText('DÜŞTÜN', W / 2, y + 12, 12, 2, 'center', 8);
  drawText(deathReason === 'caught' ? 'GÖLGE SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN' : 'ÇARPIŞMA', W / 2, y + 32, 15, 1, 'center', 8);
  const s = 3, bob = Math.round(Math.sin(time * 4) * 1.5);
  drawKut(Math.round(W / 2 - 3.5 * s), y + 46 + bob, s);
  drawText(SAVE.testRev ? 'TEST MODU - SINIRSIZ' : 'KUT TILSIMI: ' + (SAVE.kut || 0), W / 2, y + 80, 11, 1, 'center', 8);
  const k = clamp(1 - REV.t / REV.D, 0, 1);
  R(ctx, x + 14, y + 96, w - 28, 6, 8); R(ctx, x + 15, y + 97, Math.max(1, Math.round((w - 30) * k)), 4, 11);
  button(SAVE.testRev ? 'CANLAN' : 'CANLAN (1 KUT)', x + 14, y + 112, w - 28, 36, 'revive', true);
  button('BİTİR', x + 14, y + 158, w - 28, 26, 'giveup', false);
}
PU_GLOW.kut = 0x7ff6ff;
Object.assign(SFX, {
  kut() { const t = AU.ac.currentTime; [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.4, { type: 'triangle', vol: 0.07, when: t + i * 0.06 })); tone(392, 0.7, { type: 'sine', vol: 0.09, when: t }); },
  revive() { const t = AU.ac.currentTime; noise(0.6, { type: 'bandpass', freq: 400, freq2: 2400, q: 1.5, vol: 0.18 }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.55, { type: 'triangle', vol: 0.08, when: t + 0.05 + i * 0.07 })); tone(130, 0.7, { type: 'sine', vol: 0.18, slide: 260 }); }
});
