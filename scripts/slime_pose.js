function setGhost(on) {
  U.uJelly.value.x = on ? 0.4 : 1;
  const m = on ? MAT.ghost : MAT.vcRig; for (const me of RIG.meshes) if (me.material !== m) me.material = m;
}
const SPRING = { ax: 0, az: 0, vx: 0, vz: 0, lastY: 0, lastX: 0 };
const WOB = { x: 0, v: 0 };   // jelly wobble: a damped spring kicked by landings, lane changes and stumbles
function jellyKick(k) { WOB.v += k; }
// flips are planned from the airtime left, so the slime always lands upright: one turn, two on a long flight
function airTimeLeft() { const h = Math.max(0, PL.y - PL.ground), v = PL.vy; return (v + Math.sqrt(v * v + 2 * GRAV * h)) / GRAV; }
function startFlip(T) {
  const t = T != null ? T : airTimeLeft();
  PL.flipQ = false; PL.flipW = 0; PL.flipT = 0;
  if (t < 0.42 || hasPU('jetpack')) { PL.flip = 0; return; }
  PL.flipN = t > 1.15 ? 2 : 1; PL.flipDur = t * (PL.flipN > 1 ? 0.84 : 0.8); PL.flip = 0.001;
}
function updateFlip(dt) {
  if (PL.sideT >= 0) { PL.sideT += dt; if (PL.sideT >= SIDE_T) PL.sideT = -1; }
  if (!(PL.flip > 0 && PL.air)) return;
  const tgt = PI * 2 * PL.flipN;
  PL.flipT += dt;
  if (!PL.flipQ && PL.vy < 0 && airTimeLeft() < (tgt - PL.flip) / 22) PL.flipQ = true;   // the ground came up early (a roof): finish the turn fast
  if (PL.flipQ) { PL.flip = Math.min(tgt, PL.flip + dt * 30); PL.flipT = Math.max(PL.flipT, PL.flipDur * PL.flip / tgt); }
  else { const u = Math.min(1, PL.flipT / PL.flipDur); PL.flip = Math.max(0.001, tgt * (1 - Math.pow(1 - u, 2.3))); }   // snaps into the spin, settles upright
  const turns = Math.floor(PL.flip / (PI * 2) + 0.85);
  if (turns > PL.flipW && PL.flip < tgt) { PL.flipW = turns; sfx('whoosh'); }
  if (PL.flip < tgt - 0.3) {   // a ring of jelly sparks traced by the spinning slime
    const piv = PL.y + FLIP_PIV;
    for (let i = 0; i < 2; i++) {
      const a2 = PL.flip - i * 0.3, r = 0.58;
      addPart(PL.x + rnd(-0.12, 0.12), piv + Math.cos(a2) * r, dist + Math.sin(a2) * r, 0, 0, 0, 0.24, [JELLY.red, JELLY.blue, JELLY.green][(PL.trailI = (PL.trailI + 1) % 3)], rnd(0.05, 0.075), 0, true);
    }
  }
}
const SPLATS = [];
function initSplats() {
  for (let i = 0; i < 4; i++) {
    const m = new MB(); m.geo(G.blob, 0, 0, 0, 0, 1, 0.045, 1, 0, 0, 0, 0, true);
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.3, r = 1.15 + (k % 2) * 0.25; m.geo(G.blob, 0, Math.cos(a) * r, 0, Math.sin(a) * r, 0.17, 0.04, 0.17, 0, 0, 0, 0, true); }
    const me = new THREE.Mesh(m.done().lit, RIG.jelly[0].material); me.renderOrder = 1; me.visible = false;
    const c = me.geometry.attributes.color; for (let k = 0; k < c.count; k++) { const col = jellyRGB(0.33 + 0.12 * Math.sin(k * 0.21)); c.setXYZ(k, col[0], col[1], col[2]); }
    scene.add(me); SPLATS.push({ me, t: 1, life: 1, wz: 0, s: 0.5 });
  }
}
function splat(x, y, wz, s) {
  let q = SPLATS[0]; for (const o of SPLATS) if (o.t / o.life > q.t / q.life) q = o;
  Object.assign(q, { t: 0, life: 0.6, wz, s }); q.me.position.set(x, y + 0.012, 0); q.me.rotation.y = rnd(0, PI); q.me.visible = true;
}
function slimeFx(dt) {
  for (const q of SPLATS) {
    if (q.t >= q.life) { q.me.visible = false; continue; }
    q.t += dt; const u = q.t / q.life, k = u < 0.15 ? smooth(u / 0.15) * 1.12 : 1.12 * (1 - smooth((u - 0.15) / 0.85));
    q.me.scale.set(q.s * k, 1, q.s * k); q.me.position.z = zOf(q.wz);
  }
  if (STATE !== 'run' || PL.dead || PL.air || PL.roll > 0) return;
  const step = Math.floor(PL.anim / PI);
  if (step !== PL.step) {   // each foot strike flicks a couple of jelly drops and leaves a dot on the ground
    PL.step = step; const fx = PL.x + (step % 2 ? 0.13 : -0.13);
    for (let i = 0; i < 2; i++) addPart(fx + rnd(-0.05, 0.05), PL.ground + 0.06, dist - 0.05, rnd(-0.7, 0.7), rnd(0.9, 2.0), rnd(-0.4, 1.2), rnd(0.28, 0.42), pick([JELLY.green, 0x6dffa8, 0x3fd0e8]), rnd(0.035, 0.055), -16);
    if (Math.random() < 0.5) addPart(fx, PL.ground + 0.015, dist - 0.08, 0, 0, 0, 0.8, pick([JELLY.green, 0x4fe0b0]), 0.05, 0);
  }
}
function poseRig(dt) {
  const Rg = RIG, a = PL.anim, gh = hasPU('ghost');
  setGhost(gh);
  const menu = STATE === 'menu' || STATE === 'boot';
  Rg.root.position.set(PL.x, PL.y + (PL.fallY || 0), 0);
  const HB = SL_HB;
  let tk = 0, pop = 0, hipsY = HB, torsoX = 0, torsoY = 0, torsoZ = 0, bodyX = 0, bodyY = 0, jig = 0, headJ = 0, blink = 1, splatK = 0;
  let hL = 0, hR = 0, kL = -0.08, kR = -0.08, sL = 0, sR = 0, eL = 0.25, eR = 0.25, sLz = 0.2, sRz = -0.2, neckX = 0, neckY = 0;
  if (menu) {
    const br = Math.sin(time * 2.6);
    hipsY = HB + br * 0.01; jig = br * 0.035; headJ = Math.sin(time * 2.6 - 0.8) * 0.03; torsoX = 0.03 * br; neckY = Math.sin(time * 0.7) * 0.35; neckX = -0.06;
    const wave = (time % 5) > 3.2;
    sL = 0.1; eL = 0.25; sLz = 0.25;
    if (wave) { sR = 0.1; sRz = -2.5; eR = 0.6 + Math.sin(time * 14) * 0.5; } else { sR = 0.1; eR = 0.25; sRz = -0.25; }
    hL = 0.06; hR = -0.06;
    bodyY = -0.42;
  } else if (PL.dead && deathReason === 'crash') {
    const t = clamp(PL.deadT / 0.22, 0, 1);
    splatK = t; bodyX = t * 0.45; hipsY = HB - t * 0.08;   // flattens like jelly thrown at a wall
    sL = 1.6 * t; sR = 1.7 * t; sLz = 1.3 * t; sRz = -1.3 * t; eL = 0.3; eR = 0.3; hL = 0.5 * t; hR = 0.3 * t; kL = -0.5 * t; kR = -0.3 * t; neckX = -0.3 * t;
    blink = 0.15;
  } else if (PL.dead && deathReason === 'fall') {
    const f = Math.sin(time * 22) * 0.35;
    sL = 2.8 + f; sR = 2.8 - f; sLz = 0.5; sRz = -0.5; eL = 0.2; eR = 0.2; hL = 0.5; hR = 0.3; kL = -0.9; kR = -0.6; neckX = 0.3; jig = Math.sin(time * 30) * 0.06;
  } else if (PL.dead) {
    const j = Math.sin(time * 60) * 0.15;
    torsoZ = j; sL = 1.5; sR = 1.5; sLz = 0.6; sRz = -0.6; hL = 0.4; kL = -0.6; jig = Math.sin(time * 47) * 0.08; Rg.root.position.x += Math.sin(time * 47) * 0.06;
  } else if (hasPU('jetpack')) {
    const f = Math.sin(time * 3);
    hL = -0.3 + f * 0.06; hR = -0.2 - f * 0.06; kL = -0.7; kR = -0.5; sL = 0.4; sR = 0.4; eL = 0.9; eR = 0.9; sLz = 0.5; sRz = -0.5; torsoX = -0.35; bodyX = -0.12; jig = Math.sin(time * 9) * 0.03;
  } else if (PL.roll > 0) {   // melts into a puddle: legs folded, arms spread flat, head sunk into the body
    hL = 1.5; hR = 1.5; kL = -2.3; kR = -2.3; sL = 0.3; sR = 0.3; eL = 0.2; eR = 0.2; sLz = 1.25; sRz = -1.25; torsoX = -0.35; neckX = 0.25; hipsY = HB - 0.26;
    jig = Math.sin(time * 26) * 0.025;
  } else if (PL.air) {
    const up = PL.vy > 0;
    hL = up ? 0.9 : 0.4; kL = up ? -1.4 : -0.45; hR = up ? -0.2 : 0.1; kR = up ? -0.5 : -0.3;
    sL = up ? 2.6 : 1.2; sR = sL; eL = up ? 0.35 : 0.5; eR = eL; sLz = up ? 0.45 : 0.95; sRz = -sLz; torsoX = up ? -0.08 : -0.18; neckX = up ? -0.15 : 0.1;
    if (PL.glideT > 0 && !up) { const f = Math.sin(time * 9); sL = 0.15 + f * 0.08; sR = 0.15 - f * 0.08; sLz = 1.5 + f * 0.1; sRz = -1.5 + f * 0.1; eL = 0.12; eR = 0.12; hL = 0.3; hR = -0.05; kL = -0.5; kR = -0.35; torsoX = -0.3; neckX = -0.25; }   // jelly glider: arms out like wings
  } else {
    const s = Math.sin(a), c = Math.cos(a);
    hL = s * 1.05; hR = -s * 1.05;
    kL = -(0.2 + 1.25 * Math.max(0, Math.sin(a + 1.9))); kR = -(0.2 + 1.25 * Math.max(0, Math.sin(a + 1.9 + PI)));
    sL = -s * 1.25; sR = s * 1.25; eL = 0.9 + Math.max(0, -s) * 0.6; eR = 0.9 + Math.max(0, s) * 0.6; sLz = 0.3; sRz = -0.3;
    hipsY = HB - 0.035 + Math.abs(c) * 0.075; torsoX = -0.22; torsoY = s * 0.22; torsoZ = c * 0.06; neckX = 0.12; neckY = -s * 0.1;
    jig = 0.055 * s * s - 0.02; headJ = 0.05 * Math.pow(Math.sin(a + 0.7), 2) - 0.022;   // squash on each foot strike, the head lags behind
    if (PL.stumbleT > 0) { const w = Math.sin(time * 30); torsoX = -0.5 + w * 0.2; sL = 2.2 + w; sR = 2.0 - w; sLz = 0.8; sRz = -0.8; neckX = 0.3; jig = w * 0.1; }
  }
  if (blink === 1 && (time % 3.3) < 0.11) blink = 0.12;
  if (!menu && !PL.dead) { PL.turn = lerp(PL.turn, clamp(PL.lean * 0.03, -0.35, 0.35), damp(12, dt)); bodyY = -PL.turn * 0.8; }
  const rolling = PL.roll > 0 && !PL.dead && !menu;
  const fu = PL.flipDur > 0 ? PL.flipT / PL.flipDur : 1;
  const flipping = !rolling && !menu && !PL.dead && PL.air && PL.flip > 0 && PL.flip < PI * 2 * PL.flipN;
  if (flipping) {   // curl into a ball at once, open out (arms wide) just before the landing
    const tuck = Math.min(1, PL.flipT / 0.09) * (fu > 0.7 ? 1 - smooth((fu - 0.7) / 0.3) : 1), T = (x, y) => lerp(x, y, tuck);
    hL = T(hL, 1.95); hR = T(hR, 1.95); kL = T(kL, -2.4); kR = T(kR, -2.4); sL = T(sL, 1.55); sR = T(sR, 1.55); sLz = T(sLz, 0.4); sRz = T(sRz, -0.4);
    eL = T(eL, 1.95); eR = T(eR, 1.95); neckX = T(neckX, 0.55); torsoX = T(torsoX, -0.5); jig = T(jig, -0.06);
    tk = tuck; pop = fu > 0.7 ? Math.sin(PI * clamp((fu - 0.7) / 0.3, 0, 1)) * 0.2 : 0;   // a round jelly ball while spinning, a springy pop as it opens
  }
  const side = PL.sideT >= 0 && !PL.dead && !menu ? PL.sideDir * PI * 2 * smooth(Math.min(1, PL.sideT / SIDE_T)) : 0;
  Rg.spin.rotation.set(flipping ? -PL.flip : 0, 0, -side);
  Rg.body.rotation.set(bodyX, bodyY, !menu && !PL.dead ? -PL.turn * 0.55 : 0);
  PL.slideK = lerp(PL.slideK || 0, rolling ? 1 : 0, damp(rolling ? 24 : 15, dt));
  const sk = flipping || menu || PL.dead ? 0 : PL.slideK;
  // jelly: game squash/stretch, the slide puddle, the death splat and the wobble spring, all about the feet
  WOB.v += (-WOB.x * 320 - WOB.v * 11) * dt; WOB.x = clamp(WOB.x + WOB.v * dt, -0.3, 0.3);
  const sq = PL.squash || 0, st = Math.min(1, PL.stretch || 0), w = WOB.x + jig;
  PL.glideK = lerp(PL.glideK || 0, PL.air && PL.glideT > 0 && PL.vy < 0 && !PL.dead && !menu ? 1 : 0, damp(10, dt)); const gk = PL.glideK;   // glide: the jelly spreads flat like a canopy
  const bxz = (1 + sq * 0.2 - st * 0.1 + w * 0.6) * (1 + 0.36 * sk) * (1 + 0.5 * splatK) * (1 + 0.16 * tk - 0.3 * pop) * (1 + 0.3 * gk), by = (1 - sq * 0.3 + st * 0.2 - w) * (1 - 0.56 * sk) * (1 - 0.6 * splatK) * (1 - 0.24 * tk + pop) * (1 - 0.22 * gk);
  Rg.body.scale.set(bxz, by, bxz);
  Rg.hips.position.set(0, hipsY, 0);
  const az = clamp(SPRING.az, -0.6, 0.6);
  Rg.torso.rotation.set(torsoX, torsoY, torsoZ + az * 0.25);
  Rg.neck.rotation.set(neckX, neckY, az * 0.35); Rg.neck.position.y = 0.42 - 0.12 * tk;   // the head sinks into the ball
  const hj = headJ - w * 0.5;
  Rg.head.scale.set(1 - hj * 0.6, 1 + hj, 1 - hj * 0.6);
  Rg.eyes.scale.set(1, blink, 1);
  Rg.hpL.rotation.set(hL, 0, 0.05); Rg.hpR.rotation.set(hR, 0, -0.05);
  Rg.knL.rotation.x = kL; Rg.knR.rotation.x = kR;
  Rg.shL.rotation.set(sL, 0, sLz); Rg.shR.rotation.set(sR, 0, sRz);
  Rg.elL.rotation.x = eL; Rg.elR.rotation.x = eR;
  Rg.skirt.scale.setScalar(Math.max(0.001, sk));
  Rg.core.scale.setScalar(PL.dead ? 0.6 : 1 + Math.sin(time * 5) * 0.12);
  const vy = (PL.y - SPRING.lastY) / Math.max(dt, 1e-3), vx = (PL.x - SPRING.lastX) / Math.max(dt, 1e-3);
  SPRING.lastY = PL.y; SPRING.lastX = PL.x;
  const tx = clamp(-vy * 0.04, -0.7, 0.7) + (menu ? 0.05 : 0.3 + Math.sin(a * 2) * 0.1) + sk * 1.2, tz = clamp(vx * 0.03, -0.6, 0.6);
  SPRING.vx += ((tx - SPRING.ax) * 140 - SPRING.vx * 9) * dt; SPRING.ax += SPRING.vx * dt;
  SPRING.vz += ((tz - SPRING.az) * 140 - SPRING.vz * 9) * dt; SPRING.az += SPRING.vz * dt;
  Rg.ant.rotation.set(clamp(SPRING.ax, -1.2, 1.4), 0, clamp(SPRING.az, -1.2, 1.2));
  const jet = hasPU('jetpack') && !PL.dead && !menu;
  Rg.pack.visible = jet; Rg.flames.visible = jet; if (jet) Rg.flames.scale.set(1, 0.7 + Math.random() * 0.6, 1);
  Rg.shield.visible = hasPU('shield') && !PL.dead && !menu; if (Rg.shield.visible) { Rg.shield.rotation.y = time * 0.8; Rg.shield.rotation.x = time * 0.3; Rg.shield.scale.setScalar(1 + Math.sin(time * 6) * 0.03); }
  Rg.magnet.visible = hasPU('magnet') && !PL.dead && !menu; if (Rg.magnet.visible) { Rg.magnet.rotation.y = time * 3; Rg.magnet.position.y = 1.8 + Math.sin(time * 5) * 0.06; }
  Rg.root.visible = !(PL.inv > 0 && DASH.t <= 0 && !PL.dead && Math.floor(time * 14) % 2 === 0);
  headL.intensity = nightF * 24 * (menu ? 0 : 1);
  headL.position.set(PL.x, PL.y + 1.5, -0.25);
  headL.target.position.set(PL.x * 0.9, PL.ground, -17);
  slimeFx(dt);
}

