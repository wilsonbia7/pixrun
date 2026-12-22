/* ===== V33 · the bosses' toolbox: warnings, blows, rings, shots, breath, pools, moves. Every attack in v33boss.js is a generator that
   yields the seconds it waits (0 = one frame) and uses these. A boss faces (sin yaw, cos yaw); yaw 0 is towards the camera side (+z).
   Damage m is a multiple of the boss's attack: 0.6 light, 1 plain, 1.5 heavy, 2+ the big ones you are told about long before ===== */
const RED = 0xe0202c, P2 = PI * 2;
FG.tl = [];   // the warnings standing now (the test bot reads them)
const dirH = (x, z) => Math.atan2(FH.x - (x === undefined ? FB.x : x), FH.z - (z === undefined ? FB.z : z));
const offX = (x, a, d) => x + Math.sin(a) * d, offZ = (z, a, d) => z + Math.cos(a) * d;
const distH = () => D2(FB.x, FB.z, FH.x, FH.z);
const inA = (x, z, R_) => { const r = Math.hypot(x, z), m = R_ === undefined ? 12.5 : R_; return r > m ? [x * m / r, z * m / r] : [x, z]; };
const wT = (t) => t * FB.sp * (FB.ph === 3 ? 0.86 : FB.ph === 2 ? 0.94 : 1);
// ---- warnings. k 0 disc or ring (r, ri), 1 sector (a, h half angle, r, ri), 2 strip (a, len, w: from x,z on) ----
function tele(k, o) {
  const E = EL[o.el || FB.D.el], d = fxGet('decal', o.c || RED, E.a), u = d.u, q = k === 2 ? o.len / 2 : o.r;
  u.uE.value = 0.16 / q; u.uS.value.set(k, o.h || 0, o.ri ? o.ri / o.r : 0, k === 2 ? o.w / o.len : 1);
  const w = k === 0 && !o.flat && o.r < 9 ? fxGet('wall', RED, E.a) : null; if (w) w.u.uS.value.set(Math.round(10 + o.r * 6), 1.1, 0, 0);
  const v = { o: d, t: 0, T: o.T, k, s: o, f(n, t) {
    const x = o.x, z = o.z, p = Math.min(1, t / 0.12); u.uP.value = n; u.uA.value = p * (o.al || 1) * (n > 0.86 ? 1.25 : 1);
    if (k === 2) { d.position.set(offX(x, o.a, q), FG.fy + 0.03, offZ(z, o.a, q)); d.rotation.y = o.a; d.scale.set(o.w / 2 * (0.5 + 0.5 * p), 1, q); }
    else { d.position.set(x, FG.fy + 0.03, z); d.rotation.y = o.a || 0; const s = o.r * (0.8 + 0.2 * p); d.scale.set(s, 1, s); }
    if (w) { w.position.set(x, 0, z); w.scale.set(o.r, 0.25 + 0.75 * n, o.r); w.u.uA.value = 0.35 + 0.5 * n; }
    if (Math.random() < 0.35 + 0.6 * n && !o.calm) {   // embers rise where it will land
      let ex, ez; if (k === 2) { const l = rnd(0, o.len), s = rnd(-0.5, 0.5) * o.w; ex = offX(x, o.a, l) + Math.cos(o.a) * s; ez = offZ(z, o.a, l) - Math.sin(o.a) * s; }
      else { const a = k === 1 ? o.a + rnd(-o.h, o.h) : rnd(0, P2), r = Math.sqrt(rnd(Math.pow((o.ri || 0) / o.r, 2), 1)) * o.r; ex = offX(x, a, r); ez = offZ(z, a, r); }
      fp(0, ex, 0.15, ez, rnd(-0.3, 0.3), rnd(0.8, 2 + 3 * n), rnd(-0.3, 0.3), rnd(0.35, 0.8), rnd(0.07, 0.15), 0.02, E.a, E.b);
    }
  }, off() { d.visible = false; if (w) w.visible = false; const i = FG.tl.indexOf(v); if (i >= 0) FG.tl.splice(i, 1); } };
  v.f(0, 0); FG.vis.push(v); FG.tl.push(v); return v;
}
const tC = (x, z, r, T, o) => tele(0, Object.assign({ x, z, r, T }, o)), tS = (a, h, r, T, o) => tele(1, Object.assign({ x: FB.x, z: FB.z, a, h, r, T }, o)), tL = (x, z, a, len, w, T, o) => tele(2, Object.assign({ x, z, a, len, w, T }, o));
// ---- blows ----
const hC = (x, z, r, m, o) => D2(FH.x, FH.z, x, z) < r + 0.1 && fgHit(m, Object.assign({ x, z }, o));
function hS(x, z, a, h, r, m, o) { const d = D2(FH.x, FH.z, x, z); return d < r + 0.1 && d > ((o && o.ri) || 0) && (d < 0.6 || Math.abs(angD(dirH(x, z), a)) < h + 0.25 / d) && fgHit(m, Object.assign({ x, z }, o)); }
function inL(x, z, a, len, w) { const dx = FH.x - x, dz = FH.z - z, l = dx * Math.sin(a) + dz * Math.cos(a), s = dx * Math.cos(a) - dz * Math.sin(a); return l > -0.2 && l < len + 0.2 && Math.abs(s) < w / 2 + 0.1; }
const hL = (x, z, a, len, w, m, o) => inL(x, z, a, len, w) && fgHit(m, Object.assign({ x, z }, o));
// warn, wait, land: the plain blow on the ground
function after(T, f) { let t = 0; return fgHaz({ tick(h, dt) { t += dt; if (t >= T) { f(); return false; } } }); }
function blast(x, z, r, T, m, o) { o = o || {}; tC(x, z, r, T, o); after(T, () => { fxBoom(x, z, r, o.el || FB.D.el, o.pw || 0.8); if (o.prop) fxRise(o.prop, x, z, o.ps || r / 1.6, o.stay || 1.0); sfx(o.s || 'boulder'); fgShake(r > 2.5 ? 6 : 3); hC(x, z, r, m, o); if (o.cb) o.cb(); }); }
// ---- a ring of flame running outwards (gaps: n of them, half width gw radians, the first at ga) ----
function ring(x, z, o) {
  const E = EL[o.el || FB.D.el], w = fxGet('wall', E.b, E.a), n = o.n || 0, gw = o.gw || 0.4; let r = o.r0 || 1, done = false; w.u.uS.value.set(60, 1.4, gw / P2, (((o.ga || 0) / P2) % 1 + 1) % 1); w.u.uP.value = n;
  const sh = n ? null : fxGet('decal', RED, E.a); if (sh) { sh.u.uS.value.set(0, 0, 0.9, 1); }
  return fgHaz({ ring: true, tick(h, dt) {
    const r0 = r; r += o.v * dt; const k = clamp((o.R - r) / 2, 0, 1); w.position.set(x, 0, z); w.scale.set(r, (o.h || 1.3) * (0.4 + 0.6 * k), r); w.u.uA.value = k; if (o.ta) { o.ga += o.ta * dt; w.u.uS.value.w = ((o.ga / P2) % 1 + 1) % 1; }
    if (sh) { sh.position.set(x, FG.fy + 0.02, z); sh.scale.set(r + 0.1, 1, r + 0.1); sh.u.uA.value = 0.5 * k; }
    for (let i = 0; i < 3; i++) { const a = rnd(0, P2); if (n) { const g = Math.abs(angD((a - o.ga) * n, 0)) / n; if (g < gw) continue; } fp(0, offX(x, a, r), 0.2, offZ(z, a, r), Math.sin(a) * o.v * 0.4, rnd(1, 3), Math.cos(a) * o.v * 0.4, 0.4, 0.18, 0.02, E.a, E.b); }
    const d = D2(FH.x, FH.z, x, z); if (!done && d < r + 0.25 && d > r0 - 0.35) { const g = n ? Math.abs(angD((dirH(x, z) - o.ga) * n, 0)) / n : 9; if (g > gw - 0.12 / Math.max(1, d) && !(o.cover && fgCover(x, z, FH.x, FH.z))) { if (fgHit(o.m, { x, z, slow: o.slow })) done = true; } }
    return r < o.R;
  }, end() { w.visible = false; if (sh) sh.visible = false; } });
}
// ---- a thing in flight. o: x y z, a heading, v, m, r, T, prop, s, el, home (turn rate), acc, curve, spin, pierce, solidK breaks cover, land(h), hit(h) ----
function shot(o) {
  const E = EL[o.el || FB.D.el], p = o.prop ? fgProp(o.prop) : fxGet('orb', E.b, E.a); if (!o.prop) p.u.uS.value.set(1.3, 1.2, 0, 0); let t = 0, a = o.a, v = o.v, x = o.x, y = o.y === undefined ? 1.1 : o.y, z = o.z, hit = false;
  const s = o.s || 1; p.scale.setScalar(o.prop ? s : (o.r || 0.4) * s); const T = o.T || 3.2;
  const h = fgHaz({ o: p, shot: true, get x() { return x; }, get z() { return z; }, get a() { return a; }, set a(q) { a = q; }, tick(h, dt) {
    t += dt; if (o.wait && t < o.wait) { p.position.set(x, y, z); if (o.prop) p.rotation.set(0, a, 0); if (o.aim) a = dirH(x, z); return true; }
    if (o.acc) v += o.acc * dt; if (o.home && t < (o.homeT || 9)) a += clamp(angD(dirH(x, z), a), -o.home * dt, o.home * dt); if (o.curve) a += o.curve * dt;
    x += Math.sin(a) * v * dt; z += Math.cos(a) * v * dt; if (o.vy) y = Math.max(o.y1 || 0.9, y + o.vy * dt); p.position.set(x, y, z); if (o.spin) p.rotation.y += o.spin * dt; else p.rotation.y = a; if (o.roll) p.rotation.x += o.roll * dt;
    if (Math.random() < 0.7) fp(0, x + rnd(-0.1, 0.1), y + rnd(-0.1, 0.1), z, 0, 0.3, 0, 0.35, (o.r || 0.4) * 0.6, 0.02, E.a, E.b);
    if (o.each) o.each(h, dt, t);
    if (!hit && D2(x, z, FH.x, FH.z) < (o.r || 0.4) + 0.32 && y < 2.4) { if (fgHit(o.m, { x: x - Math.sin(a), z: z - Math.cos(a), slow: o.slow, root: o.root, kb: o.kb })) { hit = true; if (o.hit) o.hit(h); if (!o.pierce) { fxSpark(x, y, z, 8, E.a, E.b, 6); return false; } } }
    if (!o.ghost) for (const q of FG.sol) if (!q.soft && D2(x, z, q.x, q.z) < q.r) { fxSpark(x, y, z, 10, E.a, E.b, 6); if (q.hp > 0 && o.solidK) { q.hp -= o.solidK; if (q.hp <= 0) fgSolBreak(q); } sfx('crack'); return false; }
    if (t > T || Math.hypot(x, z) > (o.out || 16.5)) { if (o.land) o.land(h); return false; }
  }, end() { p.visible = false; } }); return h;
}
// ---- a thing thrown high: a shadow and a warning where it will fall ----
function lob(x0, y0, z0, x1, z1, T, prop, s, cb, o) {
  o = o || {}; const p = fgProp(prop); p.scale.setScalar(s); let t = 0; const rx = rnd(-6, 6), rz = rnd(-6, 6); if (o.r) tC(x1, z1, o.r, T, o);
  fgHaz({ o: p, tick(h, dt) { t += dt; const u = Math.min(1, t / T); p.position.set(lerp(x0, x1, u), lerp(y0, 0.3, u) + (o.up || 5) * 4 * u * (1 - u), lerp(z0, z1, u)); if (!o.straight) { p.rotation.x += rx * dt; p.rotation.z += rz * dt; } if (Math.random() < 0.6) fp(1, p.position.x, p.position.y, p.position.z, 0, 0, 0, 0.6, 0.3 * s, 0.7 * s, EL[o.el || FB.D.el].c, EL[o.el || FB.D.el].c, { a: 0.4 }); if (u >= 1) { p.visible = false; cb(x1, z1); return false; } }, end() { p.visible = false; } });
}
// ---- ground that burns, poisons, freezes ----
function pool(x, z, r, T, el, m, o) {
  o = o || {}; const E = EL[el], d = fxGet('decal', E.b, E.a); d.u.uS.value.set(0, 0, 0, 1); d.u.uE.value = 0.12 / r; let t = 0, n = 0; d.rotation.y = rnd(0, 6);
  return fgHaz({ pool: true, x, z, r, tick(h, dt) { t += dt; const k = Math.min(1, t / 0.25, (T - t) / 0.5); d.position.set(x, FG.fy + 0.016, z); d.scale.set(r * k, 1, r * k); d.u.uP.value = 0.35 + 0.15 * Math.sin(t * 5); d.u.uA.value = 0.75 * k; if (Math.random() < 0.25 * r) { const a = rnd(0, P2), q = rnd(0, r); fp(Math.random() < 0.35 ? 1 : 0, offX(x, a, q), 0.15, offZ(z, a, q), 0, rnd(0.6, 1.8), 0, rnd(0.4, 0.9), 0.16, el === 'poison' ? 0.4 : 0.05, E.a, E.b, { a: 0.6 }); }
    n -= dt; if (n <= 0 && t > 0.25 && D2(FH.x, FH.z, x, z) < r - 0.05 && FH.st !== 'roll') { n = 0.45; if (o.slow) FH.slowT = 0.6; if (m) fgHit(m, { dot: true }); }
    return t < T; }, end() { d.visible = false; } });
}
// ---- a beam from a point; f(b, dt, t) steers b.a / b.p / b.len ----
function beam(o, f) {
  const E = EL[o.el || FB.D.el], me = fxGet('beam', E.b, E.a), co = fxGet('beam', E.a, 0xffffff); for (const q of [me, co]) { q.rotation.order = 'YXZ'; q.u.uS.value.set(o.len0 || 5, 3.5, 0, 0); } const b = Object.assign({ a: 0, p: 0, len: 16, r: 0.4, on: true }, o); let t = 0, n = 0;
  return fgHaz({ b, tick(h, dt) { t += dt; f(b, dt, t); const k = Math.min(1, t / 0.1, (o.T - t) / 0.12) * (b.on ? 1 : 0.12), L = b.cut || b.len; me.position.set(b.x, b.y, b.z); co.position.copy(me.position); me.rotation.set(b.p, b.a, 0); co.rotation.copy(me.rotation); me.scale.set(b.r * 1.5 * k + 0.01, b.r * 1.5 * k + 0.01, L); co.scale.set(b.r * 0.6 * k + 0.01, b.r * 0.6 * k + 0.01, L);
    const gx = offX(b.x, b.a, L * Math.cos(b.p)), gz = offZ(b.z, b.a, L * Math.cos(b.p)), gy = Math.max(0.1, b.y - Math.sin(b.p) * L);
    if (b.on) { for (let i = 0; i < 2; i++) fp(0, gx, gy + 0.1, gz, rnd(-3, 3), rnd(1, 5), rnd(-3, 3), 0.35, 0.3, 0.03, E.a, E.b); if (Math.random() < 0.5) fp(1, gx, gy + 0.2, gz, rnd(-1, 1), 1.5, rnd(-1, 1), 0.8, 0.4, 1.2, E.c, E.c, { a: 0.5 }); }
    n -= dt; if (b.on && n <= 0 && o.m && b.hit !== false && inL(b.x, b.z, b.a, L * Math.cos(b.p), b.r * 2 + 0.25)) { if (fgHit(o.m, { x: b.x, z: b.z, kb: o.kb })) n = 0.8; }
    return t < o.T; }, end() { me.visible = co.visible = false; } });
}
// ---- breath: a cone out of a mouth ----
function breath(o, f) {
  const E = EL[o.el || FB.D.el], me = fxGet('cone', E.b, E.a); me.rotation.order = 'YXZ'; const b = Object.assign({ a: 0, h: 0.4, len: 8, y: 2 }, o); let t = 0, n = 0; me.u.uS.value.set(1, 2.6, 0, 0);
  return fgHaz({ b, tick(h, dt) { t += dt; f(b, dt, t); const k = Math.min(1, t / 0.3), e = clamp((o.T - t) / 0.3, 0, 1), p = Math.atan2(b.y - 0.7, b.len); me.position.set(b.x, b.y, b.z); me.rotation.set(p, b.a, 0); const w = Math.tan(b.h) * b.len; me.scale.set(w, Math.min(w, 1.5), b.len); me.u.uP.value = k * 1.15; me.u.uA.value = e;
    for (let i = 0; i < 4; i++) { const a = b.a + rnd(-b.h, b.h) * 0.8, v = b.len * rnd(1.2, 1.9); fp(i ? 0 : 1, b.x, b.y, b.z, Math.sin(a) * v, -b.y * rnd(0.5, 1.3), Math.cos(a) * v, rnd(0.4, 0.65), 0.2, i ? 0.25 : 1.1, i ? E.a : E.c, E.b, { d: 0.6, a: i ? 0.9 : 0.5 }); }
    n -= dt; if (n <= 0 && t > 0.2 && t < o.T - 0.15 && hS(b.x, b.z, b.a, b.h, b.len * k, o.m, { slow: o.slow })) n = 0.75;
    if (o.each) o.each(b, dt, t); return t < o.T; }, end() { me.visible = false; } });
}
// a line of spikes bursting one after another from x,z along a
function spikes(x, z, a, len, o) {
  const st = o.st || 1.3, v = o.v || 16; let d = o.d0 || 1.5, t = 0, hit = false; tL(x, z, a, len, o.w || 1.7, o.T, { el: o.el });
  fgHaz({ tick(h, dt) { t += dt; if (t < o.T) return true; while (d < len && d < (t - o.T) * v + 1.5) { const px = offX(x, a, d), pz = offZ(z, a, d), k = o.s || 1; fxRise(o.prop, px, pz, k * rnd(0.85, 1.2), 1.0, a + rnd(-0.4, 0.4), { rx: 0.25, rz: rnd(-0.2, 0.2) }); fxDust(px, pz, 0.7, 4, EL[o.el || FB.D.el].c, 2); fxChips(px, 0.3, pz, 3, EL[o.el || FB.D.el].c, 6); if (!hit && hC(px, pz, (o.w || 1.7) / 2 + 0.35, o.m)) hit = true; if (o.each) o.each(px, pz); if (Math.random() < 0.4) sfx('crack'); d += st; } return d < len; } });
}
// ---- moves ----
function* go(x, z, T, o) { o = o || {}; const B = FB, x0 = B.x, z0 = B.z, y0 = B.oy; let t = 0; while (t < T) { t += FG.dt; const u = Math.min(1, t / T), k = o.e === 'in' ? u * u : o.e === 'lin' ? u : smooth(u); B.x = lerp(x0, x, k); B.z = lerp(z0, z, k); if (o.up !== undefined || o.y !== undefined) B.oy = lerp(y0, o.y === undefined ? 0 : o.y, u) + (o.up || 0) * 4 * u * (1 - u); if (o.each) o.each(u); yield 0; } }
function* hold(T, f) { let t = 0; while (t < T) { t += FG.dt; if (f) f(t / T, t); yield 0; } }
function* faceH(T, v) { yield* hold(T, () => { FB.yaw += clamp(angD(dirH(), FB.yaw), -(v || 4) * FG.dt, (v || 4) * FG.dt); }); }
const snapH = () => { FB.yaw = dirH(); };
const pose = (o) => { FB.T = o || {}; };
const own = (f) => { FB.bag.push(f); };
function* punish(T) { pose({ tired: 1 }); yield T; pose({}); }   // a rest after a big blow: the opening
function vanish(on) { const B = FB; B.vis = !on; B.hit = !on; if (on) { fxDust(B.x, B.z, 1.6, 14, EL[B.D.el].c, 3); fxSpark(B.x, 1.8, B.z, 14, EL[B.D.el].a, EL[B.D.el].b, 7); } }
const _bw = new THREE.Vector3(); const at3 = (o) => { o.updateWorldMatrix(true, false); return o.getWorldPosition(_bw); };

// ---------- the boss's mind ----------
function fgBoss(dt) {
  const B = FB, D = B.D; B.t += dt; B.hitT = Math.max(0, B.hitT - dt); B.lag = lerp(B.lag, B.hp, damp(2.4, dt)); B.guard = Math.max(0, B.guard - dt);
  if (B.stg > 0 && B.brk <= 0) B.stg = Math.max(0, B.stg - dt * 0.8);
  const f = B.hp / B.max, want = f < 0.33 ? 3 : f < 0.66 ? 2 : 1;
  if (B.brk > 0) { B.brk -= dt; B.stg = B.stgM * clamp(B.brk / 4.2, 0, 1); B.oy = lerp(B.oy, 0, damp(8, dt)); B.rx = lerp(B.rx, 0, damp(8, dt)); if (Math.random() < 0.2) fp(0, B.x + rnd(-1, 1), Math.min(4.5, D.h) + rnd(0, 0.6), B.z + rnd(-1, 1), rnd(-1, 1), 0.5, rnd(-1, 1), 0.6, 0.14, 0.02, 0xfff0a0, 0xffc040); if (B.brk <= 0) { B.stg = 0; B.T = {}; B.gap = 0.5; sfx('roar'); ring(B.x, B.z, { v: 13, R: 6, m: 0.4, r0: 1 }); } return; }
  if (want > B.ph && !B.run) { B.ph = want; B.run = fgPhase(); B.wait = 0; B.cur = { n: '' }; }
  if (B.run) {
    B.wait -= dt; let g = 0; while (B.run && B.wait <= 0 && g++ < 8) { const r = B.run.next(); if (r.done) { fgRunEnd(); break; } if (!r.value) { B.wait = 0; break; } B.wait += r.value; }
    return;
  }
  // between attacks: he watches, steps closer or circles
  const d = distH(), rg = D.rng || [3.2, 6]; B.yaw += angD(dirH(), B.yaw) * damp(4, dt); B.gap -= dt; let mv = 0;
  if (d > rg[1]) mv = 1; else if (d < rg[0] * 0.6) mv = -0.5; const v = (D.v || 2.6) * (B.ph === 3 ? 1.3 : 1); B.x += Math.sin(B.yaw) * v * mv * dt; B.z += Math.cos(B.yaw) * v * mv * dt; if (!mv && D.cir) { B.x += Math.cos(B.yaw) * v * 0.6 * B.side * dt; B.z -= Math.sin(B.yaw) * v * 0.6 * B.side * dt; } B.T.wk = mv || D.cir ? 1 : 0;
  const q = inA(B.x, B.z, 11.5); B.x = q[0]; B.z = q[1]; B.oy = lerp(B.oy, 0, damp(6, dt)); B.rx = lerp(B.rx, 0, damp(8, dt)); B.rz = lerp(B.rz, 0, damp(8, dt)); B.spin = lerp(B.spin, Math.round(B.spin / P2) * P2, damp(8, dt));
  if (B.gap <= 0) fgPick();
}
function fgPick(id) {   // all of the boss's attacks go round before one comes back; the distance decides among those left
  const B = FB, d = distH(); let L = B.D.atk.filter((a) => (a.ph || 1) <= B.ph && !(a.if && !a.if())); B.deck = (B.deck || []).filter((a) => L.includes(a)); if (id) L = B.D.atk.filter((a) => a.id === id); else { let c = L.filter((a) => !B.deck.includes(a)); if (!c.length) { B.deck = [L.find((a) => a.id === B.lastA)].filter(Boolean); c = L.filter((a) => !B.deck.includes(a)); } const nw = c.filter((a) => (a.ph || 1) === B.ph && B.fresh); L = nw.length ? nw : c; }
  let sum = 0; const w = L.map((a) => { const [n, f] = a.d || [0, 99], v = d < n ? 0.35 : d > f ? 0.3 : 1; sum += v; return v; }); let r = Math.random() * sum, i = 0; while (i < L.length - 1 && (r -= w[i]) > 0) i++;
  const A = L[i]; if (!A) { B.gap = 0.5; return; } B.fresh = false; if (!id) B.deck.push(A); B.lastA = A.id; B.cur = A; B.wait = 0; B.T = {}; B.side = Math.random() < 0.5 ? 1 : -1; B.run = A.f(B); FG.say = { n: A.n, t: 0 }; if (A.v) sfx(A.v);
}
function fgRunEnd() { const B = FB; for (const f of B.bag) f(); B.bag.length = 0; B.run = null; B.cur = null; B.T = {}; B.vis = B.hit = true; B.solid = true; B.noStg = false; B.gap = (B.D.gap || 0.95) * (B.ph === 3 ? 0.6 : B.ph === 2 ? 0.8 : 1) * B.sp; FG.darkT = 0; }
function fgBreak() {   // the guard breaks: he kneels, takes ×1.5
  const B = FB; fgRunEnd(); ARN.brN = (ARN.brN | 0) + 1; for (let i = FG.haz.length - 1; i >= 0; i--) { const h = FG.haz[i]; if (!h.pool && !h.mine) { if (h.o) h.o.visible = false; if (h.end) h.end(h); FG.haz.splice(i, 1); } } for (const v of FG.tl.slice()) { v.dead = true; } B.brk = 4.2 + (FH.S.brk || 0); B.T = { kneel: 1 }; B.guard = 0; B.wph = 0; FH.rage = Math.min(100, FH.rage + 10);
  FG.slowT = 0.45; FG.slowK = 0.25; fgHitStop(0.12); fgShake(9); buzz([40, 30, 80]); sfx('crack'); sfx('boulder'); sfx('gong'); fgNum(B.x, Math.min(5, B.D.h), B.z, 'SAVUNMASI KIRILDI!', '#ffd84a', 1.3); fxRing(B.x, 1.4, B.z, 1, 8, 0.5, 0xffe08a); fxSpark(B.x, 2, B.z, 30, 0xfff6d0, 0xffc030, 11, 0.22);
}
function* fgPhase() {   // at two thirds and one third: a roar that throws you back, and new attacks
  const B = FB; B.guard = 3; B.noStg = true; for (const h of FG.haz.slice()) if (h.ring || h.shot) h.dead = true; pose({ roar: 1 }); sfx('roar'); sfx('warhorn'); fgShake(8); bigText(B.ph === 3 ? 'SON EVRE!' : 'ÖFKELENDİ!', 1.1); FG.slowT = 0.35; FG.slowK = 0.4;
  yield* go(B.x * 0.35, B.z * 0.35, 0.6, { y: 0 }); fxBoom(B.x, B.z, 3.4, B.D.el, 1.3); ring(B.x, B.z, { v: 14, R: 10, m: 0.35, r0: 1.5 }); { const d = Math.max(1, distH()); FH.vx += (FH.x - B.x) / d * 13; FH.vz += (FH.z - B.z) / d * 13; } if (B.D.phase) B.D.phase(B.ph); yield 0.9; pose({}); B.guard = 0; B.fresh = true; yield 0.25;
}
function fgBossPose(dt) {
  const B = FB, D = B.D, P = B.P, T = B.T || {}, r = B.root; if (!r) return;
  for (const k of ['wind', 'rel', 'kneel', 'grabUp', 'grabK', 'stg', 'chg', 'wk', 'roar', 'open', 'tired', 'aR', 'aL', 'sweep', 'jump', 'lean', 'tail', 'bite', 'cast', 'fold']) { const w = T[k] || 0; P[k] = lerp(P[k] || 0, w, damp((B.rate && B.rate[k]) || (k === 'rel' || k === 'bite' ? 22 : k === 'kneel' ? 9 : 10), dt)); if (Math.abs(P[k]) < 0.001) P[k] = 0; }
  P.kneel0 = P.kneel; const kn = Math.max(P.kneel, 0.45 * P.tired); P.hit = B.hitT > 0 ? 1 : 0; P.stg = B.hitT > 0 ? 0.12 : 0;
  B.wphs += dt * (P.wk * 5 + P.chg * 13); ARN.wph = B.wphs; P.sw = Math.sin(B.wphs); ARN.open = B.brk > 0 ? 1 : 0; ARN.wh = null;
  const keep = P.kneel; P.kneel = kn; r.visible = B.vis; r.rotation.order = 'YXZ';
  r.position.set(B.x, (D.y || 0) + B.oy + (D.float ? 0.22 * Math.sin(time * 1.7) * (1 - kn) : 0) - (D.fly ? 2.0 * kn * 0.6 : 0), B.z); r.rotation.set(B.rx, B.yaw + (D.face || 0) + B.spin, B.rz); r.scale.setScalar(D.sc * (B.hitT > 0.06 ? 1.018 : 1));
  (D.pose || ARN_LIMB[ARN.kind])(B.R, P, B, dt); if (D.pose2) D.pose2(B.R, P, B, dt); P.kneel = keep; P.kneel0 = keep;
  fgFlashMat(B.hitT > 0.05);
  if (B.vis && FG.ph !== 'in' && Math.random() < 0.35) { const E = EL[D.el], a = rnd(0, P2), q = rnd(0.3, 1) * B.r; fp(0, offX(B.x, a, q), rnd(0.2, D.h * 0.8) + Math.max(0, B.oy), offZ(B.z, a, q), 0, rnd(0.3, 1.2), 0, rnd(0.6, 1.2), 0.1, 0.02, E.a, E.b, { a: 0.7 }); }
}
// struck: the boss's own materials with a warm flare (one twin per material)
const MAT_TW = new Map();
function fgTwin(m) { let t = MAT_TW.get(m); if (!t) { t = m.clone(); t.onBeforeCompile = m.onBeforeCompile; t.customProgramCacheKey = m.customProgramCacheKey; if (t.emissive) { t.emissive.set(0xff9a58); t.emissiveIntensity = 0.24; } else if (t.color) t.color.multiplyScalar(1.5); MAT_TW.set(m, t); } return t; }
function fgFlashMat(on) { const B = FB; if (on === !!B.flm) return; B.flm = on; B.root.traverse((o) => { if (!o.isMesh) return; if (on) { if (!o.userData.fm && !o.material.transparent && !Array.isArray(o.material)) { o.userData.fm = o.material; o.material = fgTwin(o.material); } } else if (o.userData.fm) { o.material = o.userData.fm; o.userData.fm = null; } }); }
function fgBossDraw() { fgBossPose(Math.min(0.05, FG.dt || 0)); }
