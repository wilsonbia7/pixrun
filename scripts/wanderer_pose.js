function setGhost(on) {
  for (const me of RIG.meshes) { const m = on ? MAT.ghost : me.userData.base || MAT.vcRig; if (me.material !== m) me.material = m; }
}
const LAN = { x: 0, vx: 0, z: 0, vz: 0 };                       // lantern swing
const SPRING = { lastY: 0, lastX: 0 };
// the ground roll: a real forward somersault. ang is the body's turn, always ending on a whole turn (end); k is how far the body is
// tucked; py is the pivot height (the tucked ball's centre comes down to the ground while rolling)
const ROLLV = { ang: 0, end: 0, k: 0, py: FLIP_PIV, ox: FLIP_PIV, last: 0 };
const ROLL_C = 0.86, ROLL_Z = -0.2, ROLL_R = 0.44;   // the tucked ball's centre (body space) and its radius: the ball rolls on the ground
function jellyKick(k) { ROBE.kick += k * 0.9; LAN.vx += k * 1.2; }   // landings, lane changes and stumbles shake the cloth
// flips are planned from the airtime left, so the wanderer always lands on its feet: one turn, two on a long flight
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
  if (PL.flip < tgt - 0.3 && Math.random() < 0.6) {   // a few embers shaken off the cloak as it turns
    const piv = PL.y + FLIP_PIV, a2 = PL.flip, r = 0.55;
    addPart(PL.x + rnd(-0.15, 0.15), piv + Math.cos(a2) * r, dist + Math.sin(a2) * r, rnd(-0.4, 0.4), rnd(-0.2, 0.6), rnd(0.5, 1.5), 0.35, pick([HERO.lamp, HERO.scarf2, 0xfff0c0]), rnd(0.035, 0.055), 0, true);
  }
}
// dust kicked up by landings (the old splat hook): a low ring of puffs
let LANPOOL = null;   // the lantern's warm pool of light on the ground (shares the additive light-pool material)
function initSplats() { initScarf(); LANPOOL = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6).rotateX(-PI / 2), MAT.pool); LANPOOL.frustumCulled = false; scene.add(LANPOOL); }
function splat(x, y, wz, s) {
  const n = Math.round(6 + s * 10);
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + rnd(-0.2, 0.2), v = rnd(1.4, 2.6) * (0.6 + s); addPart(x + Math.cos(a) * 0.25, y + 0.05, wz + Math.sin(a) * 0.25, Math.cos(a) * v, rnd(0.3, 0.9), Math.sin(a) * v, rnd(0.35, 0.55), pick([JELLY.blue, JELLY.green]), rnd(0.06, 0.1), -2); }
}
const _sa = new THREE.Vector3(), _sb = new THREE.Vector3();
function scarfStep(dt) {
  if (!SCARF.tails.length) return;
  RIG.knot.getWorldPosition(_sa); RIG.knot.getWorldDirection(_sb);
  const menu = STATE === 'menu' || STATE === 'boot', run = STATE === 'run' && !PL.dead;
  const az = run ? (speed || 14) : menu ? 1.2 : PL.dead ? 0.3 : 2;
  const ax = menu ? 1.6 + Math.sin(time * 0.6) * 0.9 : run ? -az * (0.42 + Math.sin(time * 0.9) * 0.16) : 0;
  const sf = run ? clamp((speed || 14) / 26, 0.45, 1.15) : menu ? 0.4 : 0.15, lift = run ? 5.2 : menu ? 1.2 : 0;
  const steps = 3, h = Math.min(dt, 1 / 30) / steps, flipping = PL.flip > 0 || PL.sideT >= 0;
  for (let ti = 0; ti < SCARF.tails.length; ti++) {
    const T = SCARF.tails[ti], n = T.n, p = T.p, o = T.o, seg = T.seg, ox = ti ? 0.035 : -0.035;
    if (!T.ok) { for (let i = 0; i < n; i++) { const k = i * 3; p[k] = o[k] = _sa.x + ox; p[k + 1] = o[k + 1] = _sa.y - i * 0.05; p[k + 2] = o[k + 2] = _sa.z + i * seg * 0.6; } T.ok = true; T.lx = _sa.x; T.ly = _sa.y; }
    {   // carry most of the hero's own lane/jump motion over to the cloth, so it doesn't trail as a rigid bar
      const mx = (_sa.x - T.lx) * (flipping ? 0.85 : 0.72), my = (_sa.y - T.ly) * (flipping ? 0.85 : 0.6); T.lx = _sa.x; T.ly = _sa.y;
      if (Math.abs(mx) + Math.abs(my) < 2) for (let i = 1; i < n; i++) { const k = i * 3; p[k] += mx; o[k] += mx; p[k + 1] += my; o[k + 1] += my; }
    }
    for (let s = 0; s < steps; s++) {
      for (let i = 1; i < n; i++) {
        const k = i * 3, fl = i / (n - 1), vx = (p[k] - o[k]) / h, vy = (p[k + 1] - o[k + 1]) / h, vz = (p[k + 2] - o[k + 2]) / h;
        const fx = (Math.sin(time * 11 - i * 0.75 + ti * 2.1) * 0.75 + Math.sin(time * 23 + i * 1.7 + ti) * 0.25) * sf * 8 * fl;
        const fy = (Math.sin(time * 9 - i * 0.6 + ti * 1.3) * 0.75 + Math.sin(time * 19 + i * 1.3) * 0.25) * sf * 7 * fl;
        const aX = (ax - vx) * 5 + fx, aY = -5.5 + lift * fl - vy * 1.6 + fy, aZ = (az - vz) * 5;
        o[k] = p[k]; o[k + 1] = p[k + 1]; o[k + 2] = p[k + 2];
        p[k] += vx * h * 0.995 + aX * h * h; p[k + 1] += vy * h * 0.995 + aY * h * h; p[k + 2] += vz * h * 0.995 + aZ * h * h;
      }
      p[0] = _sa.x + ox; p[1] = _sa.y; p[2] = _sa.z;
      for (let it = 0; it < 3; it++) {
        // the first link leaves the knot backwards, then plain distance links
        p[3] = lerp(p[3], p[0] + _sb.x * seg, 0.5); p[4] = lerp(p[4], p[1] + _sb.y * seg - 0.02, 0.5); p[5] = lerp(p[5], p[2] + _sb.z * seg, 0.5);
        for (let i = 1; i < n; i++) {
          const a = (i - 1) * 3, b = i * 3, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-4, e = (d - seg) / d;
          if (i === 1) { p[b] -= dx * e; p[b + 1] -= dy * e; p[b + 2] -= dz * e; }
          else { p[a] += dx * e * 0.5; p[a + 1] += dy * e * 0.5; p[a + 2] += dz * e * 0.5; p[b] -= dx * e * 0.5; p[b + 1] -= dy * e * 0.5; p[b + 2] -= dz * e * 0.5; }
        }
        for (let i = 2; i < n; i++) {
          const b = i * 3;
          if (p[b + 1] < PL.ground + 0.03) p[b + 1] = PL.ground + 0.03;
          if (!flipping && PL.roll <= 0) {   // keep the cloth off the body (a column around the hero)
            const dx = p[b] - PL.x, dz = p[b + 2] + 0.02, r = Math.sqrt(dx * dx + dz * dz), yy = p[b + 1] - PL.y;
            const rr = yy < 0.8 ? 0.27 : 0.21; if (yy > 0.15 && yy < 1.35 && r < rr) { if (r < 1e-3) p[b + 2] = rr - 0.02; else { const f = rr / r; p[b] = PL.x + dx * f; p[b + 2] = dz * f - 0.02; } }
          }
        }
      }
    }
    // ribbon: width across the cloth, twisting along it
    const pos = T.g.attributes.position.array, nor = T.g.attributes.normal.array;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, Math.max(1, i)) * 3;
      let dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2]; const dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= dl; dy /= dl; dz /= dl;
      let wx = -dz, wz = dx; const wl = Math.sqrt(wx * wx + wz * wz); if (wl < 0.05) { wx = 1; wz = 0; } else { wx /= wl; wz /= wl; }
      // w = (wx, 0, wz) is horizontal and across d; twist it around d
      const tw = Math.sin(time * 7 + i * 0.45 + ti * 1.7) * 0.55 * sf * (i / n), ct = Math.cos(tw), st = Math.sin(tw);
      const cx = dy * wz, cy = dz * wx - dx * wz, cz = -dy * wx;   // d × w
      const Wx = wx * ct + cx * st, Wy = cy * st, Wz = wz * ct + cz * st, hw = T.w * 0.5 * (1 - 0.4 * i / (n - 1));
      const k = i * 3, q = i * 6;
      pos[q] = p[k] - Wx * hw; pos[q + 1] = p[k + 1] - Wy * hw; pos[q + 2] = p[k + 2] - Wz * hw;
      pos[q + 3] = p[k] + Wx * hw; pos[q + 4] = p[k + 1] + Wy * hw; pos[q + 5] = p[k + 2] + Wz * hw;
      const nx = Wy * dz - Wz * dy, ny = Wz * dx - Wx * dz, nz = Wx * dy - Wy * dx;
      nor[q] = nor[q + 3] = nx; nor[q + 1] = nor[q + 4] = ny; nor[q + 2] = nor[q + 5] = nz;
    }
    T.g.attributes.position.needsUpdate = true; T.g.attributes.normal.needsUpdate = true;
    T.me.visible = RIG.root.visible;
  }
}
// robe: target swing per column = wind + gravity, with floors so the thighs never come through (front columns ride the forward thigh,
// back columns the backward one); flare opens with speed and falls; a little sideways sway on lane changes
function robeStep(dt, o) {
  if (!ROBE.g) return;
  const C = ROBE.C, R = ROBE.R, L = ROBE.L * (1 - 0.3 * o.tuck), TT = ROBE.T, pos = ROBE.g.attributes.position.array, A = ROBE.a, V = ROBE.v, F = ROBE.f;
  const h = Math.min(dt, 1 / 30) * 0.5, kick = ROBE.kick; ROBE.kick = 0;
  const need = (hh) => { const sh = Math.sin(hh), ch = Math.cos(hh); return Math.atan2(0.33 * sh - 0.06, 0.09 + 0.33 * ch); };
  ROBE.lv += ((clamp(o.lat, -0.45, 0.45) - ROBE.lx) * 90 - ROBE.lv * 9) * h * 2; ROBE.lx += ROBE.lv * h * 2;
  const cl = Math.cos(ROBE.lx), sl = Math.sin(ROBE.lx);
  for (let j = 0; j <= C; j++) {
    const jj = j % C, th = PI / 2 + (jj / C) * PI * 2, cs = Math.cos(th), sn = Math.sin(th), ff = Math.max(0, -sn), bf = Math.max(0, sn);
    if (j < C) {
      const wL = clamp(0.5 - cs * 1.2, 0, 1), hS = lerp(o.hR, o.hL, wL);
      const fl = Math.sin(time * 12.5 + jj * 2.3) * 0.6 + Math.sin(time * 21 + jj * 1.1) * 0.4;
      const tgt = lerp(o.wind * (0.65 + 0.45 * bf) + fl * o.flut - o.comp, 0.9 + 0.5 * ff, o.tuck);   // tucked: the robe wraps the ball
      const flo = hS > 0.12 ? ff * need(hS) * (1 - 0.4 * o.tuck) : -9, cei = hS < -0.12 ? -bf * need(-hS) : 9;
      V[jj] += kick * (0.6 + 0.4 * bf);
      for (let k = 0; k < 2; k++) {
        V[jj] += ((tgt - A[jj]) * 300 - V[jj] * 24) * h; A[jj] += V[jj] * h;
        F[jj] += (o.flare + fl * o.flut * 0.5 - F[jj]) * 120 * h;
      }
      if (A[jj] < flo) { A[jj] = flo; if (V[jj] < 0) V[jj] = 0; }
      if (A[jj] > cei) { A[jj] = cei; if (V[jj] > 0) V[jj] = 0; }
      A[jj] = clamp(A[jj], -1.6, 2.2); F[jj] = clamp(F[jj], -0.05, 1.3);
    }
    const a = A[jj], f = F[jj];
    let x = 0.165 * cs, y = 0.06, z = 0.13 * sn;
    const b0 = j * R * 3; pos[b0] = x; pos[b0 + 1] = y; pos[b0 + 2] = z;
    for (let r = 1; r < R; r++) {
      const t = TT[r], ds = (t - TT[r - 1]) * L, ak = a * (1 - 0.3 * Math.max(0, t - 0.6) / 0.4) + Math.sin(time * 15 + jj * 1.7 + r) * o.flut * 0.6 * t * t, fk = f * (0.7 + 0.5 * t);
      const dx = Math.sin(fk) * cs, dy0 = -Math.cos(fk), dz0 = Math.sin(fk) * sn;
      const ca = Math.cos(ak), sa = Math.sin(ak), dy = dy0 * ca - dz0 * sa, dz = dy0 * sa + dz0 * ca;
      x += (dx * cl - dy * sl) * ds; y += (dx * sl + dy * cl) * ds; z += dz * ds;
      const b = b0 + r * 3; pos[b] = x; pos[b + 1] = y; pos[b + 2] = z;
    }
  }
  ROBE.g.attributes.position.needsUpdate = true; ROBE.g.computeVertexNormals();
}
function slimeFx(dt) {
  if (STATE !== 'run' || PL.dead || PL.air || PL.roll > 0) return;
  const step = Math.floor(PL.anim / PI);
  if (step !== PL.step) {   // each foot strike kicks a little dust
    PL.step = step; const fx = PL.x + (step % 2 ? 0.1 : -0.1);
    if (Math.random() < 0.7) addPart(fx + rnd(-0.05, 0.05), PL.ground + 0.05, dist - 0.05, rnd(-0.5, 0.5), rnd(0.3, 0.9), rnd(1.5, 3.5), rnd(0.3, 0.45), pick([JELLY.blue, JELLY.green]), rnd(0.05, 0.08), -1);
  }
}
function poseRig(dt) {
  const Rg = RIG, a = PL.anim, gh = hasPU('ghost');
  setGhost(gh);
  const menu = STATE === 'menu' || STATE === 'boot';
  Rg.root.position.set(PL.x, PL.y + (PL.fallY || 0), 0);
  const HB = SL_HB, sp = speed || 14, sf = clamp((sp - 12) / 18, 0, 1);
  const vy = (PL.y - SPRING.lastY) / Math.max(dt, 1e-3), vx = (PL.x - SPRING.lastX) / Math.max(dt, 1e-3);
  SPRING.lastY = PL.y; SPRING.lastX = PL.x;
  let hipsY = HB, torsoX = 0, torsoY = 0, torsoZ = 0, bodyX = 0, bodyY = 0;
  let hL = 0, hR = 0, kL = -0.06, kR = -0.06, sL = 0, sR = 0, eL = 0.2, eR = 0.2, sLz = 0.1, sRz = -0.1, neckX = 0, neckY = 0;
  let wind = 0, flare = 0.1, flut = 0.015, lanT = 0;
  if (menu) {
    const br = Math.sin(time * 1.9);
    hipsY = HB - 0.01 + br * 0.006; torsoX = 0.02 * br; torsoZ = 0.03; neckY = Math.sin(time * 0.45) * 0.45; neckX = 0.06 + Math.sin(time * 0.31) * 0.05;
    hL = 0.05; kL = -0.04; hR = -0.08; kR = -0.28;          // weight on the left leg
    sL = 0.04; sLz = 0.1; eL = 0.25; sR = 0.1; sRz = -0.16; eR = 0.6;   // right hand near the lantern
    bodyY = -0.42; wind = -0.05 - Math.max(0, Math.sin(time * 0.7)) * 0.08; flare = 0.1 + Math.sin(time * 1.1) * 0.02; flut = 0.03; lanT = Math.sin(time * 1.3) * 0.08;
  } else if (PL.dead && deathReason === 'crash') {
    const t = clamp(PL.deadT / 0.25, 0, 1);
    bodyX = 0.55 * t; hipsY = HB - 0.22 * t; sL = 2.1 * t; sR = 1.7 * t; sLz = 1.0 * t; sRz = -1.1 * t; eL = 0.3; eR = 0.4; hL = 0.7 * t; hR = 0.25 * t; kL = -0.5 * t; kR = -0.9 * t; neckX = -0.5 * t;
    flare = 0.25; flut = 0.03;
  } else if (PL.dead && deathReason === 'fall') {
    const f = Math.sin(time * 20) * 0.35;
    sL = 2.8 + f; sR = 2.8 - f; sLz = 0.5; sRz = -0.5; eL = 0.25; eR = 0.25; hL = 0.6; hR = 0.2; kL = -1.0; kR = -0.6; neckX = 0.35; flare = 1.1; flut = 0.08;
  } else if (PL.dead) {
    const j = Math.sin(time * 60) * 0.15;
    torsoZ = j; sL = 1.5; sR = 1.5; sLz = 0.6; sRz = -0.6; hL = 0.4; kL = -0.6; Rg.root.position.x += Math.sin(time * 47) * 0.06; flare = 0.2 + j;
  } else if (hasPU('jetpack')) {
    const f = Math.sin(time * 3);
    hL = -0.25 + f * 0.06; hR = -0.15 - f * 0.06; kL = -0.8; kR = -0.55; sL = 0.4; sR = 0.4; eL = 1.0; eR = 1.0; sLz = 0.45; sRz = -0.45; torsoX = -0.4; bodyX = -0.1;
    wind = -0.7; flare = 0.3; flut = 0.07;
  } else if (PL.air) {
    const up = PL.vy > 0;
    if (up) { hL = 1.05; kL = -1.55; hR = -0.3; kR = -0.65; sL = 1.1; sR = -0.5; eL = 0.7; eR = 0.85; sLz = 0.3; sRz = -0.3; torsoX = -0.18; neckX = 0.12; }
    else { hL = 0.5; kL = -0.7; hR = 0.1; kR = -0.45; sL = 0.45; sR = 0.35; eL = 0.45; eR = 0.5; sLz = 0.85; sRz = -0.85; torsoX = -0.22; neckX = 0.1; }
    wind = -(0.3 + sf * 0.2); flare = up ? 0.05 : 0.14 + clamp(-vy * 0.03, 0, 0.45); flut = 0.05; lanT = up ? -0.4 : 0.6;
    if (PL.glideT > 0 && !up) {   // gliding: arms spread wide, the robe opens into a bell and the scarf streams
      const f = Math.sin(time * 7);
      sL = 0.2 + f * 0.05; sR = 0.2 - f * 0.05; sLz = 1.35 + f * 0.06; sRz = -1.35 + f * 0.06; eL = 0.12; eR = 0.12;
      hL = -0.1; kL = -0.5; hR = -0.3; kR = -0.4; torsoX = -0.45; neckX = 0.4; wind = -0.55; flare = 0.75 + f * 0.04; flut = 0.08;
    }
  } else {
    const s = Math.sin(a), c = Math.cos(a);
    hL = s * 0.9; hR = -s * 0.9;
    kL = -(0.14 + 1.35 * Math.max(0, Math.sin(a + 1.9))); kR = -(0.14 + 1.35 * Math.max(0, Math.sin(a + 1.9 + PI)));
    sL = -s * 0.45; sR = s * 0.45; eL = 0.75 + Math.max(0, -s) * 0.3; eR = 0.75 + Math.max(0, s) * 0.3; sLz = 0.16; sRz = -0.16;
    hipsY = HB - 0.03 + Math.abs(c) * 0.05; torsoX = -0.26; torsoY = s * 0.16; torsoZ = c * 0.04; neckX = 0.22; neckY = -s * 0.07;
    wind = -(0.18 + sf * 0.22); flare = 0.13 + sf * 0.06; flut = 0.03 + 0.04 * sf; lanT = 0.35 * sf + 0.15 + Math.sin(a * 2) * 0.18;
    if (PL.stumbleT > 0) { const w = Math.sin(time * 30); torsoX = -0.6 + w * 0.2; sL = 2.1 + w; sR = 1.9 - w; sLz = 0.8; sRz = -0.8; neckX = 0.35; flut = 0.08; }
  }
  if (!menu && !PL.dead) { PL.turn = lerp(PL.turn, clamp(PL.lean * 0.03, -0.35, 0.35), damp(12, dt)); bodyY = -PL.turn * 0.8; }
  // ---- the ground roll: a forward somersault on the ground, one whole turn, the tucked ball rolling under the obstacle ----
  const rolling = PL.roll > 0 && !PL.dead && !menu;
  if (rolling && PL.roll > ROLLV.last + 1e-4) ROLLV.end = -PI * 2 * Math.ceil((1.3 * PI - ROLLV.ang) / (PI * 2));   // a new roll: the next whole turn at least 1.3π ahead
  ROLLV.last = rolling ? PL.roll : 0;
  const unfold = 0.2 * ROLL_T;
  if (rolling && PL.roll > unfold) ROLLV.ang += (ROLLV.end - ROLLV.ang) * Math.min(1, dt / Math.max(dt, PL.roll - unfold));
  else if (ROLLV.ang !== ROLLV.end) { ROLLV.ang = Math.max(ROLLV.end, ROLLV.ang - dt * 26); }
  if (!rolling && ROLLV.ang === ROLLV.end) ROLLV.ang = ROLLV.end = 0;
  const turning = ROLLV.ang !== ROLLV.end;
  ROLLV.k = lerp(ROLLV.k, (rolling && PL.roll > unfold) || turning ? 1 : 0, damp(rolling && PL.roll > unfold ? 45 : 13, dt));
  if (PL.dead || menu) { ROLLV.ang = ROLLV.end = 0; ROLLV.k = 0; }
  const onBall = rolling && !PL.air && PL.roll > unfold;
  ROLLV.py = lerp(ROLLV.py, onBall ? ROLL_R : FLIP_PIV, damp(onBall ? 30 : 16, dt)); ROLLV.ox = lerp(ROLLV.ox, onBall ? ROLL_C : FLIP_PIV, damp(onBall ? 30 : 16, dt));
  const fu = PL.flipDur > 0 ? PL.flipT / PL.flipDur : 1;
  const flipping = !rolling && !menu && !PL.dead && PL.air && PL.flip > 0 && PL.flip < PI * 2 * PL.flipN;
  if (flipping) { ROLLV.ang = ROLLV.end = 0; }
  const fTuck = flipping ? Math.min(1, PL.flipT / 0.09) * (fu > 0.72 ? 1 - smooth((fu - 0.72) / 0.28) : 1) : 0;
  const tuck = Math.max(fTuck, ROLLV.k);
  if (tuck > 0.001) {   // tuck: knees to the chest, arms hugging the shins, head down (shared by flips and the ground roll)
    const T = (x, y) => lerp(x, y, tuck);
    hL = T(hL, 1.95); hR = T(hR, 1.95); kL = T(kL, -2.35); kR = T(kR, -2.35); sL = T(sL, 1.25); sR = T(sR, 1.25); sLz = T(sLz, 0.3); sRz = T(sRz, -0.3);
    eL = T(eL, 1.75); eR = T(eR, 1.75); neckX = T(neckX, 0.85); torsoX = T(torsoX, -0.8); hipsY = T(hipsY, HB - 0.06); torsoY = T(torsoY, 0); torsoZ = T(torsoZ, 0);
    wind = T(wind, 0); flare = T(flare, 0.2); flut = T(flut, 0.02);
  }
  const side = PL.sideT >= 0 && !PL.dead && !menu ? PL.sideDir * PI * 2 * smooth(Math.min(1, PL.sideT / SIDE_T)) : 0;
  Rg.spin.position.y = ROLLV.py; Rg.off.position.set(0, -ROLLV.ox, -ROLL_Z * clamp((FLIP_PIV - ROLLV.py) / (FLIP_PIV - ROLL_R), 0, 1));
  Rg.spin.rotation.set(flipping ? -PL.flip : ROLLV.ang, 0, -side);
  Rg.body.rotation.set(bodyX, bodyY, !menu && !PL.dead ? -PL.turn * 0.55 : 0);
  PL.slideK = lerp(PL.slideK || 0, rolling && !PL.air ? 1 : 0, damp(rolling ? 24 : 15, dt));
  const sq = PL.squash || 0, st = Math.min(1, PL.stretch || 0);
  PL.glideK = lerp(PL.glideK || 0, PL.air && PL.glideT > 0 && PL.vy < 0 && !PL.dead && !menu ? 1 : 0, damp(10, dt));
  Rg.body.scale.set(1 + sq * 0.08 - st * 0.04, 1 - sq * 0.14 + st * 0.08, 1 + sq * 0.08 - st * 0.04);
  Rg.hips.position.set(0, hipsY, 0);
  Rg.torso.rotation.set(torsoX, torsoY, torsoZ);
  Rg.neck.rotation.set(neckX, neckY, 0);
  Rg.hpL.rotation.set(hL, 0, 0.04); Rg.hpR.rotation.set(hR, 0, -0.04);
  Rg.knL.rotation.x = kL; Rg.knR.rotation.x = kR;
  Rg.shL.rotation.set(sL, 0, sLz); Rg.shR.rotation.set(sR, 0, sRz);
  Rg.elL.rotation.x = eL; Rg.elR.rotation.x = eR;
  // cloth: the robe hangs in world terms (the body's own pitch is taken back out unless the body is spinning)
  const spinning = flipping || turning || ROLLV.k > 0.3 || side !== 0;
  robeStep(dt, { hL, hR, wind: menu ? wind : wind + (PL.air && !spinning ? clamp(vy * 0.012, -0.15, 0.15) : 0), flare, flut, comp: spinning ? 0 : bodyX, tuck, lat: clamp(-vx * 0.022, -0.45, 0.45) });
  LAN.vx += ((lanT - LAN.x) * 60 - LAN.vx * 5 - clamp(vy * 0.02, -0.5, 0.5)) * dt; LAN.x += LAN.vx * dt;
  LAN.vz += ((clamp(-vx * 0.03, -0.6, 0.6) - LAN.z) * 60 - LAN.vz * 5) * dt; LAN.z += LAN.vz * dt;
  Rg.lantern.rotation.set(clamp(LAN.x, -1.2, 1.4), 0, clamp(LAN.z, -0.8, 0.8));
  Rg.core.scale.setScalar(PL.dead ? 0.5 : 1 + Math.sin(time * 9) * 0.06 + Math.sin(time * 23) * 0.04);
  const jet = hasPU('jetpack') && !PL.dead && !menu;
  Rg.pack.visible = jet; Rg.flames.visible = jet; if (jet) Rg.flames.scale.set(1, 0.7 + Math.random() * 0.6, 1);
  Rg.shield.visible = hasPU('shield') && !PL.dead && !menu; if (Rg.shield.visible) { Rg.shield.rotation.y = time * 0.8; Rg.shield.rotation.x = time * 0.3; Rg.shield.scale.setScalar(1 + Math.sin(time * 6) * 0.03); }
  Rg.magnet.visible = hasPU('magnet') && !PL.dead && !menu; if (Rg.magnet.visible) { Rg.magnet.rotation.y = time * 3; Rg.magnet.position.y = 1.85 + Math.sin(time * 5) * 0.06; }
  Rg.root.visible = !(PL.inv > 0 && DASH.t <= 0 && !PL.dead && Math.floor(time * 14) % 2 === 0);
  headL.intensity = nightF * 24 * (menu ? 0 : 1);
  headL.position.set(PL.x, PL.y + 1.5, -0.25);
  headL.target.position.set(PL.x * 0.9, PL.ground, -17);
  Rg.root.updateMatrixWorld(true);
  scarfStep(dt);
  slimeFx(dt);
  if (LANPOOL) { LANPOOL.visible = Rg.root.visible && !PL.dead && (nightF > 0.05 || curTheme === 0); LANPOOL.position.set(PL.x + 0.22, (PL.ground || 0) + 0.05, 0.05); }
}
