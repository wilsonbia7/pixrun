/* ===== V33 · the road's last pieces: lanes that give way (Blender segments joined to length), what erupts from the vents, the gate of a
   land's master, soft speed lines, notes that keep clear of the panels.
   ASSET SLOT: ct/ce/cr<land> and colchunk[:land] in art/coll.py, <vent>C and lg:gate in art/fxm.py ===== */
function blCollapse(th, nr) {
  const S = cached('ct' + th), E = cached('ce' + th), M = cached('cr' + th), L = nr * ROW, at = (i) => L / 2 - 1.5 - i * 3, seq = [...Array(nr).keys()], m = new THREE.PlaneGeometry(PIT_W, L - 0.1); m.rotateX(-PI / 2); m.translate(0, 0.016, 0);
  return { inner: blJoin([...seq.map((i) => [S.lit, at(i), false]), [E.lit, -L / 2, false]]), innerGlow: S.glow ? blJoin(seq.map((i) => [S.glow, at(i), false]), 1) : null, rim: { lit: blJoin(seq.map((i) => [M.lit, at(i), false])), glow: null, win: null }, mask: m };
}
if (BLM.ct0) for (let th = 0; th < 9; th++) for (let n = 1; n <= 16; n++) V31S['colpit:' + (th ? th + ':' : '') + n] = () => blCollapse(th, n);
// ---- the gate before the boss
const LGATE = { o: null };
function lgTick() {
  let z = -1; if (!stOn() && !MEY.on && !FG.on && STATE !== 'menu' && BLM['lg:gate']) { const w = Math.floor(Math.max(0, dist) / WORLD_LEN), a = w * WORLD_LEN + lndBs(w) - 4, d = a - dist; if (d < 170 && d > -14) z = a; }
  if (z < 0) { if (LGATE.o) LGATE.o.visible = false; return; }
  if (!LGATE.o) { LGATE.o = makeModel(cached('lg:gate'), true, MAT.vcOb); scene.add(LGATE.o); }
  const o = LGATE.o; o.visible = true; o.position.set(0, 0, zOf(z)); o.scale.setScalar(1);
  if (z - dist < 60 && Math.random() < 0.5 * FR) { const s = Math.random() < 0.5 ? -1 : 1; addPart(s * 5.75 + rnd(-0.4, 0.4), 7.3, z + rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(1.4, 3), rnd(-0.4, 0.4), rnd(0.6, 1.2), pick([0xffb040, 0xff7a2a, 0xffe08a]), rnd(0.05, 0.1), -0.6, true); }
}
function lndTick() { lndTick__v33(); lgTick(); }
// ---- speed lines: thin tapering strokes, faint, only at the edges
function v30DrawLines() {
  if (!V30.lines.length || STATE !== 'run' || FG.on) return; const cx = W / 2, cy = H * 0.42, R0 = Math.hypot(W, H) * 0.5; ctx.save(); ctx.fillStyle = '#fff2d8';
  for (const s of V30.lines) {
    const u = s.t / 0.3, a = Math.sin(u * PI) * 0.17 * V30.sfE; if (a < 0.01) continue; ctx.globalAlpha = a; const r1 = R0 * (s.r + u * 0.25), r2 = r1 + R0 * s.n * 1.5, ca = Math.cos(s.ang), sa = Math.sin(s.ang), w = 0.9 + 1.1 * V30.sfE;
    ctx.beginPath(); ctx.moveTo(cx + ca * r1, cy + sa * r1); ctx.lineTo(cx + ca * r2 - sa * w, cy + sa * r2 + ca * w); ctx.lineTo(cx + ca * r2 + sa * w, cy + sa * r2 - ca * w); ctx.fill();
  }
  ctx.restore();
}
function drawSpeedLines() {}   // the hard white dashes of old
// ---- a note is never written under the how-to-play panel
function floatText(str, x, y, scale, life) { if (tutorialT > 0 && STATE === 'run' && !FG.on && y < H * 0.13 + 108) y = H * 0.13 + 108; return floatText__v33(str, x, y, scale, life); }
