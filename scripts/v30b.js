/* ===== V30 · the action run: the V29 cycle pushed toward the cartoon/anime sprint =====
   Posture: the whole body leans far into the run (the head still held level), the hips sit lower, the stride is longer,
   the heel kicks higher and the arms pump wider. Timing: each step is warped so the foot strikes and leaves the ground fast
   and the body hangs a moment in the air (the contact points, and so the footsteps, stay where they were).
   The cape and the scarf flap harder. On top: speed lines on the screen's edges, an afterimage trailing the hero at speed,
   and a small dip of the camera at every footfall. */
const V30 = { k: 0.42, ghosts: [], gRig: null, gT: 0, gI: 0, lines: [], bump: 0, stepN: -1, sfE: 0 };
function v30Eff(sf) { return 0.5 + 0.5 * sf; }   // the posture runs as if half way to full speed from the start
function runPose__v30(a, sf) {
  const uL = (a - V29_CONTACT) / (PI * 2), s2 = uL * 2, st = Math.floor(s2), v = s2 - st;
  const vw = v + V30.k * Math.sin(PI * 2 * v) / (PI * 2);   // fast through the contact, slow through the flight
  const aw = V29_CONTACT + PI * (st + vw), S = v30Eff(sf);
  const o = runPose__v29(aw, S);
  const fly = Math.exp(-Math.pow((vw - 0.5) / 0.22, 2));
  o.hL = o.hL * 1.14 + 0.02; o.hR = o.hR * 1.14 + 0.02;
  o.kL = Math.min(-0.08, o.kL * 1.1); o.kR = Math.min(-0.08, o.kR * 1.1);
  o.sL *= 1.18; o.sR *= 1.18;
  o.hipsY += -0.03 + 0.02 * fly;
  const lean = 0.22 + 0.06 * sf;
  o.torsoX -= lean; o.neckX += lean * 0.75;
  o.torsoY *= 1.2; o.neckY = -(o.torsoY + o.hipRY) * 0.88;
  o.wind *= 1.35; o.flut = o.flut * 2 + 0.03; o.flare += 0.05 + 0.04 * fly;
  return o;
}

/* ---- the afterimage: two copies of the hero, posed where it was a moment ago, fading ---- */
function v30GhostBuild() {
  for (const g of V30.ghosts) { scene.remove(g.root); g.mat.dispose(); }
  V30.ghosts = []; V30.gRig = RIG;
  const live = []; RIG.root.traverse((o) => live.push(o));
  for (let i = 0; i < 2; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffd7a0, transparent: true, opacity: 0, depthWrite: false, depthTest: true });
    const root = RIG.root.clone(true), list = [];
    root.traverse((o) => { list.push(o); if (o.isPoints || o.isSprite || o.isLine) o.userData.v30off = 1; else if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });
    root.visible = false; scene.add(root);
    V30.ghosts.push({ root, list, live, mat, t: 9 });
  }
}
function v30Ghosts(dt, on) {
  if (!RIG || !RIG.root) return;
  if (V30.gRig !== RIG) v30GhostBuild();
  if (on) {
    V30.gT += dt;
    if (V30.gT > 0.07) {
      V30.gT = 0; let cnt = 0; RIG.root.traverse(() => cnt++);
      if (cnt !== V30.ghosts[0].live.length) v30GhostBuild();
      const g = V30.ghosts[V30.gI++ % V30.ghosts.length];
      const n = Math.min(g.list.length, g.live.length);
      for (let i = 0; i < n; i++) { const a = g.live[i], b = g.list[i]; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible && !b.userData.v30off; }
      g.root.position.z -= 0.2; g.t = 0;   // a hair behind the hero: hidden while it runs straight, seen where it has just been
    }
  }
  for (const g of V30.ghosts) {
    g.t += dt; const a = g.t < 0.22 ? 0.26 * (1 - g.t / 0.22) : 0;
    g.mat.opacity = a; g.root.visible = a > 0.01 && RIG.root.visible;
  }
}

/* ---- speed lines on the screen's edges ---- */
function v30Lines(dt, k) {
  const L = V30.lines;
  if (k > 0.05) { const want = Math.round(10 * k); while (L.length < want) L.push({ t: Math.random() * 0.3, ang: Math.random() * PI * 2, r: 0.55 + Math.random() * 0.35, n: 0.12 + Math.random() * 0.15 }); }
  for (let i = L.length - 1; i >= 0; i--) {
    const s = L[i]; s.t += dt;
    if (s.t > 0.3) { if (L.length > Math.round(10 * k)) { L.splice(i, 1); continue; } s.t = 0; s.ang = Math.random() * PI * 2; s.r = 0.55 + Math.random() * 0.35; s.n = 0.12 + Math.random() * 0.15; }
  }
}
function v30DrawLines() {
  if (!V30.lines.length || STATE !== 'run') return;
  const cx = W / 2, cy = H * 0.46, R0 = Math.hypot(W, H) * 0.5;
  ctx.save(); ctx.fillStyle = '#fff4e0';
  for (const s of V30.lines) {
    const u = s.t / 0.3, a = Math.sin(u * PI) * 0.45 * V30.sfE;
    if (a < 0.02) continue;
    ctx.globalAlpha = a;
    const r1 = R0 * (s.r + u * 0.25), r2 = r1 + R0 * s.n, ca = Math.cos(s.ang), sa = Math.sin(s.ang);
    const steps = Math.ceil((r2 - r1) / 2);
    for (let j = 0; j < steps; j++) { const r = r1 + j * 2; ctx.fillRect(Math.round(cx + ca * r), Math.round(cy + sa * r), 1, 1); }
  }
  ctx.restore();
}

/* ---- every frame: drive the three, from the pose layer ---- */
function moveLayer(dt, P, menu) {
  P = moveLayer__v41b(dt, P, menu);
  const run = !menu && STATE === 'run' && !PL.dead && menuK < 0.5;
  const ride = typeof RIDE === 'object' && RIDE.on, sf = clamp(((speed || 14) - 12) / 18, 0, 1);
  const dashing = camKick > 0.3;   // a turbo pad, a spring, a gate: the camera's kick says the run just got faster
  V30.sfE = lerp(V30.sfE, run && !ride ? clamp(0.35 + sf * 0.65 + (dashing ? 0.4 : 0), 0, 1) : 0, Math.min(1, dt * 4));
  v30Lines(Math.min(dt, 0.05), V30.sfE);
  v30Ghosts(Math.min(dt, 0.05), run && !ride && QUAL.idx <= 1 && (sf > 0.55 || dashing || Math.abs(V29.vx) > 3 || PL.air) && !(PL.roll > 0));
  if (typeof STEP === 'object' && STEP.n !== V30.stepN) { if (V30.stepN >= 0 && run && !PL.air && !ride) V30.bump = 1; V30.stepN = STEP.n; }
  return P;
}
function updateCamera(dt) {
  updateCamera__v41(dt);
  if (V30.bump > 0) {
    V30.bump = Math.max(0, V30.bump - dt * 9);
    const b = Math.sin(V30.bump * PI) * (0.6 + 0.4 * V30.sfE);
    camera.position.y -= 0.028 * b; camera.rotation.x -= 0.006 * b;
  }
}
function drawHUD() { v30DrawLines(); drawHUD__v41(); }
