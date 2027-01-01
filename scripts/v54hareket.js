/* ===================== V54 · THE STRONG WARRIOR =====================
   Seen from behind his coat and his cape hid the leading leg, so the run read as hopping on one leg. Now the legs stand apart, the coat is
   gathered while he runs, the cape is split and blown to one side, and the arms work beside the body. In the air he draws himself together and
   reaches for the ground; he lands heavily; in the slide one leg goes out ahead. Only pictures: times, heights and hit boxes are as before.
   ASSET SLOT (moves of a hero): GAIT41 the gaits, JP the leaps, slide54 the slide ===================== */
const W54 = { hem: 0, run: 0, sl: 0, zL: 0, zR: 0, yL: 0, yR: 0, zT: -9, sd: 1, sx: 0.2, sT: 3, wd: 0 };
// ---- gaits: [stride, bob, knee lift, lean, arms]: long steps
const GAIT41 = [[0.98, 1.35, 0.98, 0.10, 0.96], [1.14, 1.50, 1.12, 0, 1.12], [1.26, 1.30, 1.22, -0.13, 1.30]], G41K = { v: GAIT41[1].slice(), g: 1 };
// the step flows: quick out of the contact, a breath longer in the air
function key41(a) {
  const s = (a - V29_CONTACT) / PI, n = Math.floor(s), f = s - n; let i = 0; while (i < 3 && f >= KEY41[i + 1][0]) i++;
  const A = KEY41[i], B = KEY41[i + 1], u = (f - A[0]) / (B[0] - A[0]), k = lerp(u, smooth(u), 0.35);
  return V29_CONTACT + (n + A[1] + (B[1] - A[1]) * k) * PI;
}
{ const f = runPose; runPose = function (a, sf) {
  const o = f(a, sf); if (FG.on || arnStill() || RIDE.on) return o;
  const uL = R36.u, C = (p) => Math.cos(PI * 2 * p), aL = C(uL - 0.53), ld = C(uL - 0.14);
  o.legZ = 0.24 + 0.03 * sf; W54.zT = time; for (const q of ['L', 'R']) W54['y' + q] = 0.85 * smooth(clamp((-o['k' + q] - 0.75) / 1.1, 0, 1)) * (1 - 0.6 * smooth(clamp((o['h' + q] - 0.6) / 0.9, 0, 1))); W54.zL = 0.22 * smooth(clamp((o.hL + 0.1) / 0.8, 0, 1)); W54.zR = 0.22 * smooth(clamp((o.hR + 0.1) / 0.8, 0, 1)); o.flare *= 0.35; o.hipRZ *= 0.7; o.sLz = 0.58 - 0.20 * aL; o.sRz = -(0.58 + 0.20 * aL);   // elbows clear of the trunk, legs side by side
  o.hipRZ += 0.03 * ld; o.torsoZ -= 0.055 * ld; o.torsoY *= 1.15; o.hipRY *= 1.2; return o;
}; }
// the leg that reaches ahead goes a little out to its side, past the edge of the coat
// and the heel that comes back swings out as well: the standing and the returning leg are seen in one picture
const y54 = (s) => (time - W54.zT < 0.02 && !PL.air && !(PL.roll > 0) ? W54['y' + s] : 0);
const z54 = (s) => (time - W54.zT < 0.02 && !PL.air && !(PL.roll > 0) ? W54['z' + s] : 0);
// ---- leaps: [drawn together, reaching for the ground]
const JP = [
  [{ hL: 1.45, kL: -2.50, hR: 0.95, kR: -2.35, sL: 0.55, sR: 0.35, eL: 1.05, eR: 0.95, sLz: 0.95, sRz: -0.95, torsoX: -0.50, neckX: 0.36, legZ: 0.24 },
    { hL: 0.62, kL: -0.50, hR: 0.12, kR: -0.28, sL: 0.75, sR: 0.55, eL: 0.45, eR: 0.45, sLz: 1.15, sRz: -1.15, torsoX: -0.26, neckX: 0.16, legZ: 0.20 }],
  [{ hL: 0.95, kL: -2.35, hR: 1.45, kR: -2.50, sL: 0.20, sR: 2.15, eL: 1.10, eR: 1.15, sLz: 0.90, sRz: -0.55, torsoX: -0.46, neckX: 0.30, torsoY: -0.18, legZ: 0.24 },   // the sword arm raised
    { hL: 0.12, kL: -0.28, hR: 0.62, kR: -0.50, sL: 0.60, sR: 1.05, eL: 0.45, eR: 0.60, sLz: 1.15, sRz: -0.95, torsoX: -0.30, neckX: 0.18, legZ: 0.20 }],
  [{ hL: 1.65, kL: -2.40, hR: 0.95, kR: -2.45, sL: -0.45, sR: 1.45, eL: 1.05, eR: 1.15, sLz: 0.70, sRz: -0.55, torsoX: -0.40, neckX: 0.30, torsoY: 0.20, legZ: 0.22 },   // a fist ahead, a fist behind
    { hL: 0.55, kL: -0.40, hR: 0.00, kR: -0.35, sL: 0.45, sR: 0.75, eL: 0.45, eR: 0.45, sLz: 1.10, sRz: -1.15, torsoX: -0.26, neckX: 0.16, legZ: 0.20 }],
  [{ hL: 0.95, kL: -2.45, hR: 1.65, kR: -2.40, sL: 1.45, sR: -0.45, eL: 1.15, eR: 1.05, sLz: 0.55, sRz: -0.70, torsoX: -0.40, neckX: 0.30, torsoY: -0.20, legZ: 0.22 },
    { hL: 0.00, kL: -0.35, hR: 0.55, kR: -0.40, sL: 0.75, sR: 0.45, eL: 0.45, eR: 0.45, sLz: 1.15, sRz: -1.10, torsoX: -0.26, neckX: 0.16, legZ: 0.20 }],
  [{ hL: 1.20, kL: -2.45, hR: 1.20, kR: -2.45, sL: 1.00, sR: 1.00, eL: 1.45, eR: 1.45, sLz: 0.80, sRz: -0.80, torsoX: -0.58, neckX: 0.42, legZ: 0.30 },   // both knees to the chest
    { hL: 0.45, kL: -0.42, hR: 0.38, kR: -0.38, sL: 0.65, sR: 0.65, eL: 0.40, eR: 0.40, sLz: 1.25, sRz: -1.25, torsoX: -0.28, neckX: 0.18, legZ: 0.26 }]
];
function airPose(P) {
  if (sjOn()) return sjPose(P, sjU());
  const u = clamp((JUMP_V - PL.vy) / (2 * JUMP_V), 0, 1), k = smooth(clamp((u - 0.52) / 0.33, 0, 1)), [A, B] = JP[MV.jump] || JP[0];
  for (const n in A) P[n] = lerp(A[n], B[n] === undefined ? 0 : B[n], k); return P;
}
// ---- the slide: on the hip, turned a little to one side, one leg out ahead, the other folded, a hand on the road, the other arm for balance
function slide54(P, w, d) {
  const T = (n, x) => { P[n] = lerp(P[n] || 0, x, w); }, a = d > 0 ? 'L' : 'R', b = d > 0 ? 'R' : 'L', sg = (s) => (s === 'L' ? 1 : -1);   // a: the leg that leads
  T('bodyX', 0.95); T('bodyY', d * 0.80); T('torsoX', -0.44); T('torsoY', -d * 0.25); T('torsoZ', d * 0.10); T('neckX', 0.10); T('neckY', -d * 0.50); T('hipRY', 0); T('hipRZ', 0); T('legZ', 0.20);
  T('h' + a, 0.72 + 0.03 * Math.sin(time * 31)); T('k' + a, -0.06); T('h' + b, 1.30); T('k' + b, -2.15);
  T('s' + b, -0.85); T('s' + b + 'z', sg(b) * 0.80); T('e' + b, 0.15); T('s' + a, 1.20); T('s' + a + 'z', sg(a) * 0.95); T('e' + a, 0.40); T('flare', 0.10); T('wind', -0.1);
}
{ const f = postLayer__v7c; postLayer__v7c = function (P, fTuck, flipping, slideK, rolling) { const on = MV.roll === 3; P = f(P, fTuck, flipping, on ? 0 : slideK, rolling); W54.sl = on ? slideK : 0; if (on && slideK > 0.001) slide54(P, slideK, MV.rollDir); RIG.body.rotation.order = W54.sl > 0.001 ? 'YXZ' : 'XYZ'; return P; }; }
// ---- the cape: split in two below, blown out to one side; the side changes with the wind and the turns
function cape3Step(dt, o) {
  const C = CAPE3, me = C.me; if (!me || !C.a || me.parent !== RIG.torso) return; const W = C.W, H = C.H, P = me.geometry.attributes.position.array, h = Math.min(dt, 1 / 30), lean = RIG.torso.rotation.x + RIG.hips.rotation.x + RIG.body.rotation.x, D = W54;
  const go = STATE === 'run' && !FG.on && !PL.dead && !RIDE.on, run = go && Math.abs(time - R36.at) < 0.1 && !PL.air && !(PL.roll > 0); C.r = lerp(C.r || 0, run ? 1 : 0, Math.min(1, h * 7)); D.wd = lerp(D.wd, go ? 1 : 0, Math.min(1, h * 5));
  if ((D.sT -= dt) < 0) { D.sT = rnd(2.6, 4.6); D.sd = -D.sd; } if (Math.abs(o.lat) > 0.12) { D.sd = Math.sign(o.lat); D.sT = Math.max(D.sT, 1.6); }
  if (D.sl > 0.3) D.sd = -MV.rollDir; D.sx = lerp(D.sx, D.sd * (0.30 + 0.25 * D.sl + 0.05 * Math.sin(time * 1.9)), Math.min(1, h * 2.6));
  const sf = R36.sf || 0, st = Math.cos(PI * 4 * R36.u - 0.9), tw = RIG.torso.rotation.y;   // st: one beat a step, tw: the shoulders' turn
  const calm = clamp(0.16 + o.wind * 0.85 + o.flare * 0.5, 0.1, 1.45), fly = 1.06 + 0.26 * sf + 0.13 * st + 0.09 * Math.sin(time * 2.3) + 0.06 * Math.sin(time * 5.1);
  const base = lerp(calm, fly, C.r) * (1 - o.tuck) + 0.1 * o.tuck - lean * lerp(0.75, 0.95, C.r), s = C.L / H * (1 - 0.30 * D.sl), wv = lerp(0.35 + o.flut, 1.9 + sf, C.r), Y = C.py || (C.py = new Float32Array(32)), Z = C.pz || (C.pz = new Float32Array(32)), X = C.px || (C.px = new Float32Array(32));
  let y = 0.375, z = 0.135;
  for (let r = 0; r <= H; r++) {
    const t = r / H, up = r ? C.a[r - 1] : base, tg = Math.max(0.04 - Math.max(0, -lean) * 0.2, lerp(base, up, 0.62)) + (Math.sin(time * 11 - r * 0.95) * 0.16 + Math.sin(time * 17.3 - r * 1.3) * 0.06) * t * wv;
    C.v[r] += ((tg - C.a[r]) * (260 - 120 * t) - C.v[r] * (20 - 6 * t)) * h; C.a[r] = clamp(C.a[r] + C.v[r] * h, -0.2, 2.3);
    C.x[r] += ((o.lat * t * t * 0.62 - tw * 0.30 * t * C.r + (D.sx + 0.05 * Math.sin(time * 3.7 - r * 0.5) + 0.045 * Math.cos(PI * 2 * R36.u) * C.r) * Math.pow(t, 1.15) * D.wd) - C.x[r]) * Math.min(1, h * (14 - 7 * t));
    if (r) { y -= Math.cos(C.a[r]) * s; z += Math.sin(C.a[r]) * s; } Y[r] = y; Z[r] = z; X[r] = C.x[r];
  }
  const nt = 0.26 * D.wd;   // how deep the split goes
  for (let r = 0; r <= H; r++) for (let j = 0; j <= W; j++) {
    const u = j / W * 2 - 1, au = Math.abs(u), t0 = r / H, t = t0 * (1 - nt * (1 - smooth(clamp(au / 0.55, 0, 1))) * t0), q = t * H, a = Math.min(H - 1, Math.floor(q)), k = q - a, yy = lerp(Y[a], Y[a + 1], k), zz = lerp(Z[a], Z[a + 1], k), xx = lerp(X[a], X[a + 1], k), A = lerp(C.a[a], C.a[a + 1], k), i = (r * (W + 1) + j) * 3;
    const w = lerp(0.165, 0.128, C.r) + lerp(0.085, 0.115, C.r) * t + 0.05 * D.wd * t * t * (u * D.sd > 0 ? 1 : 0), f = Math.sin(u * 5.2 + r * 0.30 + time * lerp(3.1, 9, C.r)) * lerp(0.022, 0.046, C.r) * t, c = u * u * 0.055 * (1 - 0.5 * t), lift = D.wd * 0.10 * t * (u * D.sd > 0 ? au : -0.4 * au);
    P[i] = xx + u * w; P[i + 1] = yy - 0.02 * u * u * (1 - t) + ((f - c) * C.r + lift) * Math.sin(A); P[i + 2] = zz - c * (1 - 0.6 * C.r) + f * (1 - 0.6 * C.r);
  }
  me.geometry.attributes.position.needsUpdate = true; me.geometry.computeVertexNormals();
}
