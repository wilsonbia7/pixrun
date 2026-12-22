/* ===== V36 · the run, drawn from the feet up =====
   The path of each ankle over one stride is what is keyed (strike, load, push, heel to the seat, knee through, reach); thigh and shin
   follow from it, so a foot really stands on the road and really leaves it. The boot is its own joint now: it lands toe up, lies flat,
   rolls onto the toe, and hangs from the ankle in the air. The hips and the chest turn against each other, the shoulders ride with the
   arms, the weight moves over the standing leg, and the head stays level. One stride takes about two thirds of a second.
   u is a leg's own phase: 0 = its foot strikes. Columns: forward (m), ankle over the road (m), the boot's pitch (+ = toe up). */
const S36_FT = [
  [0.00, 0.30, 0.100, 0.30], [0.07, 0.17, 0.064, 0.03], [0.15, -0.04, 0.060, 0.00], [0.20, -0.17, 0.086, -0.18], [0.25, -0.30, 0.132, -0.52], [0.31, -0.45, 0.205, -1.05],
  [0.41, -0.52, 0.375, -1.50], [0.51, -0.37, 0.475, -1.65], [0.61, -0.09, 0.465, -1.15], [0.71, 0.21, 0.430, -0.55], [0.81, 0.43, 0.355, -0.10], [0.91, 0.46, 0.225, 0.28]];
const S36_F = S36_FT.map((k) => [k[0], k[1]]), S36_Y = S36_FT.map((k) => [k[0], k[2]]), S36_P = S36_FT.map((k) => [k[0], k[3]]);
const ANK36 = 0.29, R36 = { mx: 0, hL: 0, kL: 0, hR: 0, kR: 0, pL: 0, pR: 0, at: -9, u: 0, sf: 0, k: 0, sx: 0, cl: [0, 0], br: 0 };
function leg36(f, y) {   // the ankle (forward, up from the hip joint) → [thigh, knee]
  const A = 0.33, B = ANK36, d = clamp(Math.hypot(f, y), 0.16, (A + B) * 0.996), t = Math.atan2(f, -y);
  return [t + Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1)), Math.acos(clamp((A * A + B * B - d * d) / (2 * A * B), -1, 1)) - PI];
}
function runPose__v30(a, sf) {
  sf = clamp(sf, 0, 1);
  const uL = (a - V29_CONTACT) / (PI * 2), uR = uL + 0.5, o = {}, st = 0.90 + 0.20 * sf, v = uL * 2 - Math.floor(uL * 2), C = (p) => Math.cos(PI * 2 * p);
  // the hips: lowest as the weight comes onto the leg, a long float between the steps
  const bob = -0.036 * C(v - 0.24) + 0.009 * C(2 * (v - 0.02)), hipsY = SL_HB - 0.075 + bob * (0.92 + 0.16 * sf);
  const foot = (u) => [crLoop(S36_F, u) * st, crLoop(S36_Y, u) * (u - Math.floor(u) > 0.3 ? 0.92 + 0.16 * sf : 1), crLoop(S36_P, u)];
  const L = foot(uL), R = foot(uR), hj = hipsY - 0.03;
  [o.hL, o.kL] = leg36(L[0], L[1] - hj); [o.hR, o.kR] = leg36(R[0], R[1] - hj);
  Object.assign(R36, { hL: o.hL, kL: o.kL, hR: o.hR, kR: o.kR, pL: L[2], pR: R[2], at: time, u: uL, sf });
  // the arms: each drives forward against its own leg; the elbow opens as the hand passes the hip and closes under the chin
  const aL = C(uL - 0.53), aR = C(uR - 0.53), eL = C(uL - 0.57), eR = C(uR - 0.57), am = 0.94 + 0.14 * sf;
  o.sL = 0.26 + 0.98 * aL * am; o.sR = 0.26 + 0.98 * aR * am;
  o.eL = 1.50 + 0.44 * eL + 0.10 * C(2 * (uL - 0.53)); o.eR = 1.50 + 0.44 * eR + 0.10 * C(2 * (uR - 0.53));
  o.sLz = 0.20 - 0.17 * aL; o.sRz = -(0.20 - 0.17 * aR);
  // the trunk: the chest turns with the arms, the hips with the legs; the free side of the hips drops a little
  const tw = C(uL - 0.02), ld = C(uL - 0.14);   // +1: the left foot strikes / carries
  o.hipRY = -0.17 * tw; o.torsoY = 0.31 * tw; o.hipRZ = 0.055 * ld; o.torsoZ = -0.070 * ld;
  o.torsoX = -0.33 - 0.12 * sf - 0.035 * C(v - 0.22);
  o.neckX = -o.torsoX * 0.80 + 0.02 - 0.02 * C(v - 0.36); o.neckY = -(o.torsoY + o.hipRY) * 0.92;
  const fly = 0.5 - 0.5 * C(v - 0.22);
  o.hipsY = hipsY; o.wind = -(0.34 + sf * 0.32) - 0.07 * fly; o.flare = 0.17 + sf * 0.09 + 0.09 * fly; o.flut = 0.07 + 0.06 * sf; o.lanT = 0.32 * sf + 0.15 + bob * 4;
  return o;
}

function menuPose36() {
  const br = Math.sin(time * 1.7), w = Math.tanh(Math.sin(time * 0.36 + 0.9) * 2.6), o = {}, a = Math.abs(w);   // w: +1 the weight is on the right leg, -1 on the left
  o.hipsY = SL_HB - 0.034 + 0.016 * a + 0.003 * br; const hj = o.hipsY - 0.03, dz = 0.055 * w;
  // the leg that carries stands straight under the hips; the other rests a little ahead with a soft knee
  const fL = 0.02 + 0.075 * smooth(clamp(0.5 + w * 0.5, 0, 1)), fR = 0.02 + 0.075 * smooth(clamp(0.5 - w * 0.5, 0, 1));
  [o.hL, o.kL] = leg36(fL, 0.057 - hj - 0.0045 * w); [o.hR, o.kR] = leg36(fR, 0.057 - hj + 0.0045 * w);
  R36.mx = 0.034 * w; o.hipRZ = dz; o.hipRY = -0.07 * w; o.torsoZ = -dz * 1.5; o.torsoY = 0.10 * w; o.torsoX = 0.015 + 0.018 * br;
  o.neckY = Math.sin(time * 0.45) * 0.42; o.neckX = 0.05 + Math.sin(time * 0.31) * 0.05 - 0.012 * br;
  o.sL = 0.03 + 0.02 * br; o.sLz = 0.17 + 0.018 * br; o.eL = 0.34 + 0.03 * br; o.sR = 0.17 + 0.015 * br; o.sRz = -0.17 - 0.018 * br; o.eR = 0.50;
  o.wind = -0.05 - Math.max(0, Math.sin(time * 0.7)) * 0.08; o.flare = 0.1 + Math.sin(time * 1.1) * 0.02; o.flut = 0.03; o.lanT = Math.sin(time * 1.3) * 0.08; o.bodyY = -0.42;
  return o;
}

/* ---- the boot as a joint: the lower end of the shin's mesh is cut off below the ankle and hung from its own group ---- */
const FOOT36 = new WeakMap();
function footCut(g) {   // → [shin, boot] (null: nothing below the ankle); the two overlap a little so no gap opens
  if (FOOT36.has(g)) return FOOT36.get(g);
  const A = g.attributes, P = A.position.array, n = A.position.count, ix = g.index ? g.index.array : null, m = ix ? ix.length : n, up = [], dn = [], at = (i) => (ix ? ix[i] : i);
  for (let i = 0; i < m; i += 3) {
    const a = at(i), b = at(i + 1), c = at(i + 2), y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3;
    if (y > -ANK36 - 0.022) up.push(a, b, c); if (y < -ANK36 + 0.030) dn.push(a, b, c);
  }
  let r = [g, null];
  if (dn.length) {
    const mk = (I) => { if (!I.length) return null; const q = new THREE.BufferGeometry(); for (const k in A) q.setAttribute(k, A[k]); q.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); q.userData = g.userData; q.boundingSphere = null; return q; };
    r = [mk(up), mk(dn)];
  }
  FOOT36.set(g, r); return r;
}
function footSplit(R) {
  if (!R || !R.knL || R.ftL) return;
  for (const [kn, key] of [[R.knL, 'ftL'], [R.knR, 'ftR']]) {
    const ft = new THREE.Group(); ft.position.y = -ANK36; const in_ = new THREE.Group(); in_.position.y = ANK36; ft.add(in_); const L = [];
    kn.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.attributes.position) L.push(o); });
    for (const o of L) {
      let q = o, own = true; while (q !== kn) { if (q.position.lengthSq() || Math.abs(q.quaternion.w) < 1 || q.scale.x !== 1) own = false; q = q.parent; } if (!own) continue;   // a part with its own place stays with the shin
      const [s, b] = footCut(o.geometry); if (!b) continue;
      if (s) o.geometry = s; else o.visible = false;
      const me = new THREE.Mesh(b, o.material); me.castShadow = o.castShadow; me.receiveShadow = o.receiveShadow; me.frustumCulled = o.frustumCulled; me.renderOrder = o.renderOrder; in_.add(me); const i = R.meshes.indexOf(o); if (i >= 0) R.meshes.push(me);
    }
    kn.add(ft); R[key] = ft;
  }
}
function buildHero(ci) { const R = buildHero__v36(ci); footSplit(R); return R; }

/* ---- after the pose: ankles, shoulders, the weight over the standing leg ---- */
function footPose(R, dt) {
  if (!R.ftL) return;
  const live = STATE !== 'menu' && STATE !== 'boot', ride = typeof RIDE === 'object' && RIDE.k > 0.3, hy = R.hips.position.y - 0.03, spin = Math.abs(R.spin.rotation.x) > 0.02 || Math.abs(R.spin.rotation.z) > 0.02;
  for (const s of ['L', 'R']) {
    const h = R['hp' + s].rotation.x, k = R['kn' + s].rotation.x, ay = hy - 0.33 * Math.cos(h) - ANK36 * Math.cos(h + k), near = PL.air || spin || ride ? 0 : 1 - smooth(clamp((ay - 0.075) / 0.16, 0, 1));
    let p = lerp(h + k - (ride ? -0.15 : 0.55), 0, near);   // flat on the road, hanging toe down off it
    if (live && !ride) { const d = Math.pow(h - R36['h' + s], 2) + Math.pow(k - R36['k' + s], 2), w = Math.abs(time - R36.at) < 0.1 && !PL.air ? Math.exp(-d * 5) : 0; p = lerp(p, R36['p' + s], w); }
    const f = R['ft' + s], t = clamp(p - h - k, -0.95, 1.15); f.userData.a = f.userData.a === undefined ? t : lerp(f.userData.a, t, damp(38, dt)); f.rotation.x = f.userData.a;
  }
}
function poseRig(dt) {
  poseRig__v36(dt);
  const R = RIG; if (!R || !R.shL) return; dt = Math.min(0.05, dt || 1 / 60);
  footPose(R, dt);
  const run = STATE === 'run' && !PL.air && !PL.dead && !(PL.roll > 0) && !(typeof RIDE === 'object' && RIDE.on) && !hasPU('jetpack') && Math.abs(time - R36.at) < 0.1, fg = typeof FG === 'object' && FG.on;
  R36.k = lerp(R36.k, run ? (fg ? FH.mv : 1) : 0, damp(14, dt));
  const k = R36.k, C = (p) => Math.cos(PI * 2 * p), aL = C(R36.u - 0.53) * k, aR = -aL, cL = C(R36.u - 0.14) * k, idle = STATE === 'menu' ? Math.sin(time * 1.9) : 0;
  // a shoulder goes forward and up with its arm, back and down as the arm drives back
  R.shL.position.set(-0.19, 0.34 + 0.018 * aL + 0.004 * idle, -0.034 * aL); R.shR.position.set(0.19, 0.34 + 0.018 * aR + 0.004 * idle, -0.034 * aR);
  R.hips.position.x += STATE === 'menu' ? R36.mx || 0 : -0.020 * cL;
  // the legs stand under the hips even when these shift and tilt: the boots stay where they are
  if (STATE === 'menu') { const q = -(R36.mx || 0) / 0.62 - R.hips.rotation.z; R.hpL.rotation.z = -0.035 + q; R.hpR.rotation.z = 0.035 + q; if (R.ftL) { R.ftL.rotation.z = R.ftR.rotation.z = -q * 0.9; } } else if (R.ftL) R.ftL.rotation.z = R.ftR.rotation.z = 0;
  robeClear(R);
}

/* ---- the cloth lies over the legs: every column of the skirt is pushed out along its own direction until it is past thigh and shin.
   Everything is measured in the hips' space, so it also holds for the splayed, tilted legs of the menu, the saddle and the fight ---- */
const RC36 = { d: null, a: null, b: null, q: null };
function capsExit(px, py, pz, dx, dz, a, b, r) {   // the way from a point along (dx, 0, dz) to the far side of the capsule a-b (0: not in the way)
  const bx = b.x - a.x, by = b.y - a.y, bz = b.z - a.z, ox = px - a.x, oy = py - a.y, oz = pz - a.z, bb = bx * bx + by * by + bz * bz, bd = bx * dx + bz * dz, bo = bx * ox + by * oy + bz * oz, od = ox * dx + oz * dz, oo = ox * ox + oy * oy + oz * oz;
  const A = bb - bd * bd, B = bb * od - bo * bd, h = B * B - A * (bb * oo - bo * bo - r * r * bb);
  if (h > 0 && A > 1e-7) { const q = Math.sqrt(h), t = (q - B) / A, y = bo + t * bd; if (y > 0 && y < bb) return t * clamp(q / A / (r * 0.4), 0, 1); }
  let best = 0; for (const e of [a, b]) { const x = px - e.x, y = py - e.y, z = pz - e.z, k = x * dx + z * dz, g = k * k - (x * x + y * y + z * z - r * r); if (g > 0) { const q = Math.sqrt(g); best = Math.max(best, (q - k) * clamp(q / (r * 0.4), 0, 1)); } }
  return best;
}
function robeClear(R) {
  if (!ROBE.g || !ROBE.me || !ROBE.me.visible || ROBE.me.parent !== R.hips || PL.roll > 0 || Math.abs(R.spin.rotation.x) > 0.02) return;
  const C = ROBE.C, N = ROBE.R, P = ROBE.g.attributes.position.array, D = RC36.d || (RC36.d = new Float32Array(C * N)), q = RC36.q || (RC36.q = new THREE.Quaternion()), S = [], long = ROBE.L > 0.42;
  for (const s of ['L', 'R']) {
    const hp = R['hp' + s], kn = R['kn' + s], a = hp.position, b = new THREE.Vector3(0, -0.33, 0).applyQuaternion(hp.quaternion).add(a); S.push([a, b, 0.084]);
    if (long) {
      const e = new THREE.Vector3(0, -ANK36, 0).applyQuaternion(q.copy(hp.quaternion).multiply(kn.quaternion)).add(b); S.push([b, e, 0.078]);
      if (R['ft' + s]) { q.multiply(R['ft' + s].quaternion); S.push([new THREE.Vector3(0, -0.035, 0.045).applyQuaternion(q).add(e), new THREE.Vector3(0, -0.035, -0.12).applyQuaternion(q).add(e), 0.088]); }   // the boot
    }
  }
  let any = false;
  for (let j = 0; j < C; j++) { const th = PI / 2 + (j / C) * PI * 2, cs = Math.cos(th), sn = Math.sin(th); let up = 0;
    for (let r = 1; r < N; r++) { const i = (j * N + r) * 3; let d = 0; for (const [a, b, w] of S) { const t = capsExit(P[i], P[i + 1], P[i + 2], cs, sn, a, b, w); if (t > 0) d = Math.max(d, t + 0.012); } d = Math.min(d, long ? 0.26 : 0.17); up = Math.max(d, up * 0.85); D[j * N + r] = up; if (up > 0) any = true; } }
  if (!any) return;
  for (let j = 0; j <= C; j++) { const jj = j % C, th = PI / 2 + (jj / C) * PI * 2, cs = Math.cos(th), sn = Math.sin(th), l = ((jj + C - 1) % C) * N, n = ((jj + 1) % C) * N;
    for (let r = 1; r < N; r++) { const d = Math.max(D[jj * N + r], 0.6 * D[l + r], 0.6 * D[n + r], r < N - 1 ? 0.5 * D[jj * N + r + 1] : 0), i = (j * N + r) * 3; P[i] += cs * d; P[i + 2] += sn * d; } }
  ROBE.g.attributes.position.needsUpdate = true; ROBE.g.computeVertexNormals();
}
