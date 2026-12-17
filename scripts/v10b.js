/* ===== V10-B · BELİRGİN GÜÇLENDİRMELER: power-ups read from far away. Each one floats higher and twice as big inside its own
   halo (a soft disc of its colour behind it), under a tall column of light; the colours are told apart at a glance and stay in
   the game's warm palette (no sci-fi green or cyan): magnet crimson, shield gold, doves pearl, feather violet. Picking one up
   flashes the screen's edges in its colour, the burst is twice as big and the name comes up large. Helpers still get no arrows
   and no ring on the ground (V6-B). ASSET SLOT (power-ups): puModel(), puHaloGeo(). ===== */
Object.assign(PU_GLOW, { magnet: 0xff5a4a, shield: 0xffc040, jetpack: 0xfff2dc, sjump: 0xc8a0ff });
const PU10 = { flash: 0, col: 0xffffff };
function puHaloGeo(col) {
  const g = new THREE.CircleGeometry(1, 24), c = new THREE.Color(col), P = g.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const r = Math.hypot(P.getX(i), P.getY(i)), f = Math.pow(1 - clamp(r, 0, 1), 1.6) * 0.85; C[i * 3] = c.r * f; C[i * 3 + 1] = c.g * f; C[i * 3 + 2] = c.b * f; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
function puTallBeamGeo(col) {
  const g = new THREE.CylinderGeometry(0.12, 0.55, 7, 12, 6, true); g.translate(0, 3.5, 0);
  const c = new THREE.Color(col), P = g.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const u = clamp(P.getY(i) / 7, 0, 1), f = Math.pow(1 - u, 1.7) * 0.75; C[i * 3] = c.r * f; C[i * 3 + 1] = c.g * f; C[i * 3 + 2] = c.b * f; }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
function puModel(type) {
  const grp = puModel__v10b(type);
  if (type === 'kut') return grp;
  const U = grp.userData, sp = U.spin;
  if (sp) { sp.scale.setScalar(1.9); sp.position.y = 1.45; }
  for (const c of [...grp.children]) if (c.isMesh && c.material === MAT.puBeam) grp.remove(c);
  const col = PU_GLOW[type] || 0xffffff;
  const beam = new THREE.Mesh(cached('v10:beam:' + type, () => puTallBeamGeo(col)), MAT.puBeam); beam.renderOrder = 3; grp.add(beam);
  const halo = new THREE.Mesh(cached('v10:halo:' + type, () => puHaloGeo(col)), MAT.puBeam); halo.position.set(0, 1.45, -0.35); halo.scale.setScalar(1.25); halo.renderOrder = 2; grp.add(halo);
  U.halo = halo;
  return grp;
}
function puAnim(dt) {
  puAnim__v10b(dt);
  for (const p of PUS) {
    if (p.taken || !p.obj || !p.obj.visible) continue;
    const U = p.obj.userData; if (!U.halo) continue;
    const pulse = 1.25 + Math.sin(time * 4 + p.z) * 0.12; U.halo.scale.setScalar(pulse);
    if (U.spin) U.spin.position.y = 1.45 + Math.sin(time * 2.2 + p.z) * 0.12;
    const ah = p.z - dist;   // a few more motes far ahead: they mark it before the model is big on screen
    if (ah > 20 && ah < 90 && Math.random() < 0.35 * FR) addPart(laneX(p.lane) + rnd(-0.5, 0.5), (p.y || 0) + rnd(0.3, 2.4), p.z + rnd(-0.4, 0.4), 0, rnd(0.8, 1.6), 0, rnd(0.6, 1), PU_GLOW[U.type] || 0xffffff, rnd(0.07, 0.11), -0.5, true);
  }
  padMotes();
  if (PU10.flash > 0) PU10.flash = Math.max(0, PU10.flash - dt * 1.6);
}
function puBurst(p) {
  puBurst__v10b(p);
  const x = laneX(p.lane), y = (p.y || 0) + 1.4, col = PU_GLOW[p.type] || 0xffffff;
  sparks(x, y, p.z, 26, [col, 0xffffff, col], 6, 0.8, 0.1);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; addPart(x + Math.cos(a) * 0.3, y, p.z + Math.sin(a) * 0.3, Math.cos(a) * 5, rnd(-0.5, 1.5), Math.sin(a) * 5, rnd(0.5, 0.8), col, rnd(0.08, 0.13), 0, true); }
  PU10.flash = 1; PU10.col = col;
}
// the screen's edges flash in the power-up's colour (stepped bands, pixel look)
function puFlashHud() {
  if (PU10.flash <= 0 || (STATE !== 'run' && STATE !== 'count')) return;
  const c = new THREE.Color(PU10.col), r = Math.round(c.r * 255), g = Math.round(c.g * 255), b = Math.round(c.b * 255), k = PU10.flash;
  for (let i = 0; i < 4; i++) {
    const t = 6 + i * 6, a = (0.34 - i * 0.075) * k; if (a <= 0) continue;
    ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
    ctx.fillRect(0, i * 6, W, 6); ctx.fillRect(0, H - t, W, 6); ctx.fillRect(i * 6, 0, 6, H); ctx.fillRect(W - t, 0, 6, H);
  }
}
function drawHUD() { drawHUD__v10b(); puFlashHud(); }

/* ---- pads (bounce mushroom, spring pads, boost pad): a short warm column of rising light and motes that spring upward, so a
   helper on the ground reads from far away; still no arrows and no ring (V6-B) ---- */
const PAD_COL = 0xffd890;
function obsObj(kind) {
  const o = obsObj__v10b(kind), d = OBK[kind];
  if (d && d.t === 'pad' && !o.userData.padBeam) {
    const b = new THREE.Mesh(cached('v10:padbeam', () => { const g = puTallBeamGeo(PAD_COL); g.scale(1.6, 0.42, 1.6); return g; }), MAT.puBeam);
    b.renderOrder = 3; o.add(b); o.userData.padBeam = b;
  }
  return o;
}
function padMotes() {
  for (const o of OBS) {
    if (o.gone || o.type !== 'pad') continue;
    const ah = o.z1 - dist; if (ah < -1 || ah > 85) continue;
    if (Math.random() < 0.45 * FR) addPart(laneX(o.lane) + rnd(-0.7, 0.7), (o.base || 0) + 0.1, (o.z1 + o.z2) / 2 + rnd(-0.5, 0.5), 0, rnd(2.5, 4.5), 0, rnd(0.5, 0.8), pick([PAD_COL, 0xfff4e0, 0xffb84a]), rnd(0.07, 0.11), -2, true);
    const b = o.obj && o.obj.userData.padBeam; if (b) b.scale.y = 1 + Math.sin(time * 5 + o.z1) * 0.18;
  }
}
