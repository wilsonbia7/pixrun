/* ===== V39 · the hero is alive. The cape no longer hangs over him like a board: it is narrow at the shoulders, the run fills it, every step
   sends a wave down it and it swings out of the turns, so the back, the arms and the legs are seen working. ===== */
function cape3Step(dt, o) {
  const C = CAPE3, me = C.me; if (!me || !C.a || me.parent !== RIG.torso) return; const W = C.W, H = C.H, P = me.geometry.attributes.position.array, h = Math.min(dt, 1 / 30), lean = RIG.torso.rotation.x + RIG.hips.rotation.x + RIG.body.rotation.x;
  const run = STATE === 'run' && !FG.on && Math.abs(time - R36.at) < 0.1 && !PL.air && !(PL.roll > 0); C.r = lerp(C.r || 0, run ? 1 : 0, Math.min(1, h * 7));
  const sf = R36.sf || 0, st = Math.cos(PI * 4 * R36.u - 0.9), tw = RIG.torso.rotation.y;   // st: one beat a step, tw: the shoulders' turn
  const calm = clamp(0.16 + o.wind * 0.85 + o.flare * 0.5, 0.1, 1.45), fly = 0.92 + 0.30 * sf + 0.17 * st + 0.10 * Math.sin(time * 2.3) + 0.07 * Math.sin(time * 5.1);
  const base = lerp(calm, fly, C.r) * (1 - o.tuck) + 0.1 * o.tuck - lean * lerp(0.75, 0.95, C.r);
  let y = 0.375, z = 0.135, x = 0; const s = C.L / H, wv = lerp(0.35 + o.flut, 1.9 + sf, C.r);
  for (let r = 0; r <= H; r++) {
    const t = r / H, up = r ? C.a[r - 1] : base, tg = Math.max(0.04 - Math.max(0, -lean) * 0.2, lerp(base, up, 0.62)) + (Math.sin(time * 11 - r * 1.05) * 0.16 + Math.sin(time * 17.3 - r * 1.5) * 0.06) * t * wv;
    C.v[r] += ((tg - C.a[r]) * (260 - 120 * t) - C.v[r] * (20 - 6 * t)) * h; C.a[r] = clamp(C.a[r] + C.v[r] * h, -0.2, 2.3); C.x[r] += ((o.lat * t * t * 0.62 - tw * 0.34 * t * C.r + Math.sin(time * 3.7 - r * 0.5) * 0.05 * t * C.r) - C.x[r]) * Math.min(1, h * (14 - 7 * t)); x = C.x[r];
    if (r) { y -= Math.cos(C.a[r]) * s; z += Math.sin(C.a[r]) * s; }
    const w0 = lerp(0.165, 0.120, C.r) + lerp(0.085, 0.105, C.r) * t * (1 - 0.35 * t * C.r);
    for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, i = (r * (W + 1) + j) * 3, f = Math.sin(u * 5.2 + r * 0.35 + time * lerp(3.1, 9, C.r)) * lerp(0.022, 0.042, C.r) * t, c = u * u * 0.055 * (1 - 0.5 * t); P[i] = x + u * w0; P[i + 1] = y - 0.02 * u * u * (1 - t) + (f - c) * Math.sin(C.a[r]) * C.r; P[i + 2] = z - c * (1 - 0.6 * C.r) + f * (1 - 0.6 * C.r); }
  }
  me.geometry.attributes.position.needsUpdate = true; me.geometry.computeVertexNormals();
}
