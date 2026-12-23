/* ===================== V39 · LIVING BOSSES =====================
   Rules, hitboxes and attack times stay. On top of every pose: each joint follows it on a spring (it overshoots and settles, the far ones a beat
   later), blows send a shove through the whole body away from the hero, he breathes, shifts his weight, looks at you, leans into his steps, and the
   ground answers his feet. LVB = the state of the one that is fought now. */
const LVB = { R: null, J: [], k: null, vx: 0, vz: 0, lx: 0, lz: 0, ox: 0, oz: 0, ovx: 0, ovz: 0, tx: 0, tz: 0, tvx: 0, tvz: 0, sq: 0, sqv: 0, oy: 0, st: 0, sgn: 1, br: 0, fl: 0, big: 0, sh: 0, top: 0, need: 62, pull: 0 };
const LVB_F = { golge: 30, karakus: 30, evren: 24 }, LVB_LIGHT = { albasti: 1, elci: 1, kumcin: 1, karakus: 1, golge: 1, evren: 1 };
function lvbJoint(o, n, L, seen) {
  if (!o || seen.has(o)) return; if (o.isObject3D) { seen.add(o); if (o === FB.root) return; let d = 0; for (let q = o; q && q !== FB.root; q = q.parent) d++; if (!d) return; const r = o.rotation; L.push({ o, n, d, w: 0, rx: r.x, ry: r.y, rz: r.z, x: r.x, y: r.y, z: r.z, vx: 0, vy: 0, vz: 0, t: /^(body|torso|hips)/.test(n) ? 1 : /^(head|heads|neck|n)$/.test(n) ? 2 : /^(arm|sh|el|w[LR])/.test(n) ? 3 : 0 }); return; }
  if (Array.isArray(o)) { if (o.length < 40) for (const q of o) lvbJoint(q, n, L, seen); } else if (typeof o === 'object' && o.constructor === Object) for (const k in o) if (typeof o[k] === 'object') lvbJoint(o[k], n === 'heads' && k === 'n' ? 'heads' : k, L, seen);
}
function lvbInit() { const V = LVB, B = FB; Object.assign(V, { top: 0, pull: 0, R: B.R, k: ARN.kind, vx: 0, vz: 0, lx: B.x, lz: B.z, ox: 0, oz: 0, ovx: 0, ovz: 0, tx: 0, tz: 0, tvx: 0, tvz: 0, sq: 0, sqv: 0, oy: B.oy, fl: 0 }); V.J.length = 0; const L = [], seen = new Set(); for (const k in B.R) if (B.R[k] && typeof B.R[k] === 'object') lvbJoint(B.R[k], k, L, seen); const f = LVB_F[ARN.kind] || 25; for (const j of L) { j.w = clamp(f - 2.6 * (j.d - 1), 15, 30); V.J.push(j); }
  if (ARN.kind === 'kokboz' && !B.R.dim39) { B.R.dim39 = true; B.R.root.traverse((m) => { if (m.isMesh && m.material && m.material.isMeshBasicMaterial) { m.material = m.material.clone(); m.material.color.multiplyScalar(0.5); } }); } }   // the starlight mane kept its strands instead of one white patch
function lvbBefore() { if (LVB.R !== FB.R) lvbInit(); if (LVB.k === 'kokboz' && FB.R.chain) FB.R.chain.visible = !!FB.R.chain.userData.use; for (const j of LVB.J) j.o.rotation.set(j.rx, j.ry, j.rz); }   // the poses go on from their own angles, not from the spring's
// how high his highest head stands now; the eye steps back until it fits
function lvbPull(dt) { const V = LVB; if (FG.ph === 'fight' && FB.vis) V.pull = clamp(V.pull + clamp((V.need - 69) * 0.6, -1.2, 5) * dt, 0, 6.5); return V.pull; }
const _lv = new THREE.Vector3(), LVB_HEAD = { yelbegen: 1.0, kokboz: 0.95, karakus: 0.5, albasti: 0.7, tg: 0.9, buzcan: 1.9, evren: 1.5 };
function lvbTop(dt) { const V = LVB; let y = 0; for (const j of V.J) if (j.t === 2) { j.o.getWorldPosition(_lv); y = Math.max(y, _lv.y + (LVB_HEAD[V.k] || 0.6) * FB.D.sc); if (V.k === 'yelbegen') { const hd = FB.R.heads.find((q) => q.n === j.o); if (hd) { hd.h.getWorldPosition(_lv); y = Math.max(y, _lv.y + 0.9 * FB.D.sc); } } } y = Math.min(y, 13); V.top = V.top ? lerp(V.top, y, damp(3, dt)) : y; }
function lvbKick(ux, uz, k) {   // a shove in world space
  const V = LVB, B = FB, r = B.root ? B.root.rotation.y : B.yaw, s = Math.sin(r), c = Math.cos(r), lx = ux * c - uz * s, lz = ux * s + uz * c, m = LVB_LIGHT[ARN.kind] ? 1.25 : 0.95;
  V.ovx += ux * 2.6 * k * m; V.ovz += uz * 2.6 * k * m; V.tvx += lz * 0.75 * k * m; V.tvz -= lx * 0.75 * k * m; V.sqv -= 0.55 * k;
  for (const j of V.J) { if (j.t === 1) { j.vx += lz * 1.7 * k * m; j.vz -= lx * 1.7 * k * m; j.vy += lx * 1.2 * k; } else if (j.t === 2) { j.vx -= lz * 2.6 * k * m; j.vz += lx * 2.2 * k * m; j.vy += rnd(-1, 1) * k; } else if (j.t === 3) { j.vx += rnd(-1.4, 0.2) * k; j.vz += rnd(-1, 1) * k; } }
}
function lvbAfter(dt) {
  const V = LVB, B = FB, D = B.D, r = B.root, P = B.P, big = !LVB_LIGHT[ARN.kind], idle = 1 - Math.min(1, (P.wind || 0) + (P.rel || 0) + (P.chg || 0) + (P.roar || 0) + (P.grabUp || 0) + (P.kneel || 0) + (P.jump || 0)), tired = Math.max(P.kneel || 0, P.tired || 0);
  // his eyes stay on you; between blows the weight goes from foot to foot
  const yw = clamp(angD(dirH(), B.yaw + B.spin), -0.8, 0.8) * (0.25 + 0.55 * idle) * (B.brk > 0 ? 0.3 : 1), dn = clamp((5.5 - distH()) * 0.07, 0, 0.26) * idle, sway = Math.sin(time * 0.9) * 0.6 + Math.sin(time * 1.7 + 1) * 0.4; const rear = Math.min(1, Math.max(P.roar || 0, P.wind || 0, P.cast || 0, P.grabUp || 0)); let heads = 0; for (const j of V.J) if (j.t === 2) heads++;
  for (const j of V.J) {
    const o = j.o.rotation; j.rx = o.x; j.ry = o.y; j.rz = o.z; let tx = o.x, ty = o.y, tz = o.z;
    if (ARN.kind !== 'golge') { if (j.t === 2) { const q = j.n === 'heads' ? 1 : 1 / Math.max(1, heads); if (ARN.kind === 'evren') ; else { ty += yw * q; tx += dn * q + (ARN.kind === 'kokboz' ? (j.n === 'head' ? 0.42 + 0.45 * rear : 0.2 + 0.35 * rear) : 0); } } else if (j.t === 1) { ty += yw * 0.22 + 0.05 * sway * idle; tz += 0.028 * sway * idle; tx += 0.022 * Math.sin(V.br) * (1 + tired); } }
    let n = Math.max(1, Math.ceil(dt * 130)), h = dt / n; if (Math.abs(tx - j.x) > 2.8 || Math.abs(ty - j.y) > 2.8 || Math.abs(tz - j.z) > 2.8) { j.x = tx; j.y = ty; j.z = tz; j.vx = j.vy = j.vz = 0; }
    const w2 = j.w * j.w, z2 = 2 * 0.5 * j.w; for (; n--;) { j.vx += ((tx - j.x) * w2 - j.vx * z2) * h; j.vy += ((ty - j.y) * w2 - j.vy * z2) * h; j.vz += ((tz - j.z) * w2 - j.vz * z2) * h; j.x += j.vx * h; j.y += j.vy * h; j.z += j.vz * h; }
    o.set(j.x, j.y, j.z);
  }
  // the whole body: shove, lean into the step, squash on landing, breath
  lvbTop(dt || 0.001);
  if (dt > 1e-5) { const vx = clamp((B.x - V.lx) / dt, -16, 16), vz = clamp((B.z - V.lz) / dt, -16, 16), ax = vx - V.vx, az = vz - V.vz, k = damp(7, dt); V.vx += ax * k; V.vz += az * k; V.lx = B.x; V.lz = B.z; const c = Math.cos(r.rotation.y), s = Math.sin(r.rotation.y), wx = V.vx * 0.3 + ax * 0.35, wz = V.vz * 0.3 + az * 0.35, llx = wx * c - wz * s, llz = wx * s + wz * c, gx = clamp(llz * 0.035, -0.16, 0.16) * (D.fly ? 0.6 : 1), gz = clamp(-llx * 0.035, -0.13, 0.13);
    if (V.oy > 1.2 && B.oy < 0.25 && B.vis) { V.sqv -= 2.6; if (FG.ph === 'fight') { fgShake(5); fxDust(B.x, B.z, B.r * 1.3, 16, EL[D.el].c, 2.4); } V.oy = 0; } else V.oy = Math.max(B.oy, V.oy - dt * 30);
    let n = Math.max(1, Math.ceil(dt * 130)), h = dt / n; for (; n--;) { V.ovx += (-V.ox * 170 - V.ovx * 13) * h; V.ovz += (-V.oz * 170 - V.ovz * 13) * h; V.ox += V.ovx * h; V.oz += V.ovz * h; V.tvx += ((gx - V.tx) * 130 - V.tvx * 10) * h; V.tvz += ((gz - V.tz) * 130 - V.tvz * 10) * h; V.tx += V.tvx * h; V.tz += V.tvz * h; V.sqv += (-V.sq * 260 - V.sqv * 15) * h; V.sq += V.sqv * h; } }
  V.br += dt * (B.ph === 3 ? 3.6 : 2.0) * (1 + 0.9 * tired); const br = (0.011 + 0.012 * tired + (B.ph === 3 ? 0.005 : 0)) * Math.sin(V.br), sq = clamp(V.sq, -0.16, 0.16), sc = D.sc, ho = FG.hs > 0 && V.sh > 0 ? V.sh * Math.sin(time * 95) : 0, a = FG.cam.a; if (FG.hs <= 0) V.sh = 0;
  r.position.x += V.ox + Math.cos(a) * ho; r.position.z += V.oz - Math.sin(a) * ho; r.rotation.x += V.tx; r.rotation.z += V.tz + 0.012 * sway * idle; r.scale.set(sc * (1 - sq * 0.6 - br * 0.5), sc * (1 + sq + br), sc * (1 - sq * 0.6 - br * 0.5));
  // the ground answers the heavy ones
  if (big && !D.fly && !D.float && B.oy < 0.3 && B.vis && FG.ph === 'fight' && (P.wk > 0.5 || P.chg > 0.5)) { const g = P.sw > 0 ? 1 : -1; if (g !== V.sgn) { V.sgn = g; const c = P.chg > 0.5, x = B.x + Math.cos(B.yaw) * g * B.r * 0.45, z = B.z - Math.sin(B.yaw) * g * B.r * 0.45; fxDust(x, z, 0.9, c ? 7 : 4, EL[D.el].c, 1.3); fgShake(c ? 2.4 : 1.2); sfx(c ? 'thump' : 'stomp'); } }
  if (B.ph >= 2 && B.vis && FG.ph === 'fight' && Math.random() < (B.ph === 3 ? 0.5 : 0.2)) { const E = EL[D.el], q = rnd(0, 6.28), y = rnd(0.3, 0.85) * D.h; fp(0, B.x + Math.sin(q) * B.r * 0.7, y + Math.max(0, B.oy), B.z + Math.cos(q) * B.r * 0.7, rnd(-0.4, 0.4), rnd(0.8, 2.4), rnd(-0.4, 0.4), rnd(0.7, 1.3), rnd(0.1, 0.22), 0.02, E.a, E.b, { a: 0.85 }); }
}
function fgHurtBoss(m, g, o) {
  const B = FB, h0 = B.hp, b0 = B.brk; if (B.D.h > 4 && B.vis && !(o && o.y !== undefined)) o = Object.assign({}, o, { y: Math.min(3.1, B.D.h * 0.46) + rnd(-0.25, 0.45) + Math.max(0, B.oy) });   // over the hero's head, not on him
  fgHurtBoss__v39(m, g, o); if (B.hp >= h0 || !B.vis) return; const big = !!(o && o.big), dx = B.x - FH.x, dz = B.z - FH.z, q = Math.max(0.1, Math.hypot(dx, dz)), dot = !!(o && o.dot); if (dot) { B.hitT = 0; return; }
  const k = (big ? 2.7 : 1) * (B.brk > 0 ? 1.25 : 1) * (o && o.ult ? 0.8 : 1); lvbKick(dx / q, dz / q, k); LVB.fl = big ? 0.075 : 0; LVB.sh = big ? 0.13 : 0.05; if (b0 <= 0 && B.brk > 0) lvbKick(dx / q, dz / q, 3.4);
}

// a double that steps between the lens and the hero is seen through (its marks on the ground stay)
const _bossClones__v39 = bossClones; let LVB_CL = [];
bossClones = (n) => LVB_CL = _bossClones__v39(n);
const _fgCamera__v39 = fgCamera;
fgCamera = (dt) => { _fgCamera__v39(dt); const c = camera.position, dx = FH.x - c.x, dz = FH.z - c.z, L2 = dx * dx + dz * dz || 1; for (const M of LVB_CL) { const x = M.o.position.x - c.x, z = M.o.position.z - c.z, t = (x * dx + z * dz) / L2, off = Math.abs(x * dz - z * dx) / Math.sqrt(L2), hid = M.o.visible && t > -0.35 && t < 0.8 && off < FB.D.r + 1.4; if (hid !== !!M.hid) { M.hid = hid; for (const q of M.nodes) q.layers.set(hid ? 31 : 0); } } };
