/* ===== V29 · the run, the lane change, the jump and the landing, rebuilt from the animator's key poses =====
   The run is no longer one sine wave per joint. Each leg follows the key poses of a run cycle
   (contact, down, push-off, heel recovery, knee drive, reach) sampled with a periodic Catmull-Rom curve, so the push is quick and
   the recovery is slow and high; the hips are lowest just after contact and highest in the flight phase; the arms pump at the
   elbow, opposite the legs and a touch behind them; the pelvis and the shoulders turn against each other; the head is held level.
   The left foot touches down at a = 1.22 (and the right a half stride later), exactly where stepTick plays the footstep.
   On top of every pose (moveLayer): a lean into each lane change on an underdamped spring (it overshoots a little and settles),
   the head turning into the move first, a kick of dust from the pushing foot; a push-off and a reach for the ground in the air;
   a landing that the knees absorb; a puff of dust at each footfall. The pivot (a full turn on every fifth lane change) is gone:
   a banked side step takes its place. */
const V29_CONTACT = 1.22;
function crLoop(K, u) {   // K = [[u, v], ...] over [0, 1), periodic Catmull-Rom
  const n = K.length; u -= Math.floor(u);
  let i = n - 1; for (let j = 0; j < n; j++) if (K[j][0] <= u) i = j;
  const P0 = K[(i - 1 + n) % n], P1 = K[i], P2 = K[(i + 1) % n], P3 = K[(i + 2) % n];
  const u1 = P1[0], u2 = P2[0] + (i + 1 >= n ? 1 : 0), t = (u - u1) / Math.max(1e-6, u2 - u1), t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * P1[1] + (-P0[1] + P2[1]) * t + (2 * P0[1] - 5 * P1[1] + 4 * P2[1] - P3[1]) * t2 + (-P0[1] + 3 * P1[1] - 3 * P2[1] + P3[1]) * t3);
}
//            contact  down   mid    toe-off  heel up  heel high  knee drive  reach
const RUN_TH = [[0, 0.55], [0.1, 0.3], [0.25, -0.2], [0.38, -0.66], [0.5, -0.56], [0.62, -0.06], [0.76, 0.98], [0.88, 0.86]];
const RUN_KN = [[0, -0.22], [0.1, -0.62], [0.25, -0.36], [0.38, -0.3], [0.5, -1.45], [0.62, -2.05], [0.76, -1.62], [0.88, -0.55]];
//            the left arm: back while the left foot lands, forward while the right one does
const RUN_SH = [[0, -0.62], [0.22, -0.05], [0.5, 0.88], [0.74, 0.08]];
const RUN_BOB = [[0, -0.012], [0.12, -0.062], [0.3, -0.012], [0.46, 0.046], [0.72, 0.022]];   // per step: lowest just after contact, highest in flight
function runPose__v29(a, sf) {
  const amp = 0.84 + 0.24 * sf, uL = (a - V29_CONTACT) / (PI * 2), uR = uL + 0.5, o = {};
  const leg = (u) => [crLoop(RUN_TH, u) * amp + 0.04, Math.min(-0.08, crLoop(RUN_KN, u) * (0.82 + 0.26 * sf))];
  [o.hL, o.kL] = leg(uL); [o.hR, o.kR] = leg(uR);
  const lag = 0.035, armL = crLoop(RUN_SH, uL - lag), armR = crLoop(RUN_SH, uR - lag);
  o.sL = armL * (0.86 + 0.3 * sf); o.sR = armR * (0.86 + 0.3 * sf);
  o.eL = 1.28 + 0.32 * clamp(armL / 0.88, -1, 1); o.eR = 1.28 + 0.32 * clamp(armR / 0.88, -1, 1);   // the hand comes up to the chin on the forward swing
  o.sLz = 0.16 - 0.07 * clamp(armL, 0, 1); o.sRz = -0.16 + 0.07 * clamp(armR, 0, 1);
  const v = (uL * 2) - Math.floor(uL * 2), bob = crLoop(RUN_BOB, v) * (0.9 + 0.35 * sf), down = Math.exp(-Math.pow((v - 0.12) / 0.09, 2));
  o.hipsY = SL_HB - 0.035 + bob;
  const L = clamp((o.hL - o.hR) / 1.4, -1, 1), stL = Math.exp(-Math.pow(((uL - Math.floor(uL)) - 0.15) / 0.14, 2)), stR = Math.exp(-Math.pow(((uR - Math.floor(uR)) - 0.15) / 0.14, 2));
  o.hipRY = -0.16 * L; o.hipRZ = 0.05 * (stL - stR);
  o.torsoX = -0.27 - sf * 0.11 - 0.05 * down; o.torsoY = 0.3 * L; o.torsoZ = -0.035 * (stL - stR);
  o.neckX = -o.torsoX * 0.72 + 0.03 + 0.03 * down; o.neckY = -(o.torsoY + o.hipRY) * 0.88;
  o.wind = -(0.18 + sf * 0.22); o.flare = 0.13 + sf * 0.06 + 0.04 * down; o.flut = 0.03 + 0.04 * sf; o.lanT = 0.35 * sf + 0.15 + (bob * 3.5);
  return o;
}
function runPose__v20a(a, sf) { return runPose__v29(a, sf); }

/* ---- the layers on top of every pose ---- */
const V29 = { bx: 0, bv: 0, lastX: null, vx: 0, airT: 0, wasAir: false, landT: 9, landK: 0, stepN: -1, laneT0: 9, dustN: 0 };
function v29Dust(x, z, n, side, up) {
  for (let i = 0; i < n; i++) addPart(x + rnd(-0.08, 0.08), (PL.ground || 0) + 0.05, z + rnd(-0.15, 0.1), side * rnd(0.6, 1.6) + rnd(-0.4, 0.4), rnd(0.25, 0.8) * (up || 1), rnd(-0.3, 0.6), rnd(0.28, 0.42), rnd(0.62, 0.82), rnd(0.05, 0.08), -2.5);
}
function moveLayer(dt, P, menu) {
  P = moveLayer__v40(dt, P, menu);
  if (menu || PL.dead || STATE !== 'run' && STATE !== 'arena') { V29.lastX = null; V29.bx = V29.bv = 0; V29.landT = 9; return P; }
  const ride = typeof RIDE === 'object' && RIDE.on, jet = hasPU('jetpack'), flipping = PL.flip > 0, rolling = PL.roll > 0;
  dt = Math.min(dt, 0.05);
  // the bank: lean into the lateral speed on an underdamped spring (overshoots ~15 % as the move ends, then settles)
  const x = PL.x; if (V29.lastX == null) V29.lastX = x;
  const vx = (x - V29.lastX) / Math.max(dt, 1e-3); V29.lastX = x; V29.vx = lerp(V29.vx, vx, Math.min(1, dt * 30));
  const tgt = ride || jet ? 0 : clamp(-V29.vx * 0.042, -0.42, 0.42);
  V29.bv += ((tgt - V29.bx) * 210 - V29.bv * 15) * dt; V29.bx += V29.bv * dt;
  if (!flipping && !rolling && !ride) { P.torsoZ += V29.bx * 0.75; P.hipRZ -= V29.bx * 0.25; P.neckY -= V29.bx * 0.35; }   // the head looks where the body goes
  // the push-off: dust from the pushing foot when a lane change starts on the ground
  if (MV.laneT < V29.laneT0 && !PL.air && !rolling && !ride && STATE === 'run') { const d = MV.laneDir || 0; if (d) v29Dust(PL.x - d * 0.22, dist - 0.1, 4, -d, 0.8); }
  V29.laneT0 = MV.laneT;
  // in the air: a push-off out of the takeoff, a reach for the ground before the landing (the jump forms stay in between)
  if (PL.air) { V29.airT = V29.wasAir ? V29.airT + dt : 0; V29.wasAir = true; } else V29.wasAir = false;
  const plainAir = PL.air && !flipping && !jet && !ride && !sjOn() && PL.sideT < 0 && !(PL.glideT > 0) && !PL.springAir;
  if (plainAir) {
    const T = (n, v, w) => { P[n] = lerp(P[n], v, w); };
    const wT = 0.85 * (1 - smooth(clamp(V29.airT / 0.17, 0, 1)));
    if (wT > 0.002) { T('hL', 1.2, wT); T('kL', -1.75, wT); T('hR', -0.45, wT); T('kR', -0.3, wT); T('sL', -0.55, wT); T('sR', 1.35, wT); T('eL', 0.9, wT); T('eR', 1.4, wT); T('torsoX', -0.28, wT); }
    if (PL.vy < 0 && !PL.rollQ) {
      const h = PL.y - (PL.ground || 0), wL = 0.75 * smooth(clamp((1.0 - h) / 0.75, 0, 1));
      if (wL > 0.002) { T('hL', 0.5, wL); T('kL', -0.55, wL); T('hR', 0.2, wL); T('kR', -0.4, wL); T('sLz', 0.75, wL); T('sRz', -0.75, wL); T('sL', 0.4, wL); T('sR', 0.4, wL); T('eL', 0.5, wL); T('eR', 0.5, wL); T('torsoX', -0.2, wL); T('neckX', 0.12, wL); }
    }
  }
  // the landing: the knees and the hips take the weight, the arms go out, then the run comes back
  if (V29.landT < 0.26) {
    V29.landT += dt;
    const t = V29.landT, w = (t < 0.045 ? smooth(t / 0.045) : 1 - smooth(clamp((t - 0.045) / 0.2, 0, 1))) * V29.landK;
    if (!PL.air && !rolling && !ride && w > 0.001) {
      P.hipsY -= 0.11 * w; P.hL += 0.5 * w; P.hR += 0.5 * w; P.kL -= 1.0 * w; P.kR -= 1.0 * w;
      P.torsoX -= 0.24 * w; P.neckX += 0.18 * w; P.sLz += 0.4 * w; P.sRz -= 0.4 * w; P.eL -= 0.3 * w; P.eR -= 0.3 * w; P.flare += 0.15 * w;
    }
  }
  // a slide on the ground leaves a low trail of dust
  if (PL.roll > 0 && !PL.air && (PL.slideK || 0) > 0.5 && STATE === 'run') { V29.dustN += dt * 26; while (V29.dustN >= 1) { V29.dustN--; v29Dust(PL.x + rnd(-0.2, 0.2), dist - 0.2, 1, rnd(-0.5, 0.5), 0.5); } } else V29.dustN = 0;
  // a puff of dust at each footfall, behind the foot that lands
  if (typeof STEP === 'object' && STEP.n !== V29.stepN) {
    if (V29.stepN >= 0 && !PL.air && !rolling && !ride && STATE === 'run' && speed > 0) { const s = STEP.n % 2 ? 1 : -1; v29Dust(PL.x + s * 0.12, dist - 0.05, 2, s * 0.3, 0.6); }
    V29.stepN = STEP.n;
  }
  return P;
}
function onLand(fs) {
  onLand__v40(fs);
  if (PL.dead) return;
  V29.landT = 0; V29.landK = clamp((fs - 2) / 11, 0.3, 1);   // (the dust ring is onLand__v5's)
}
