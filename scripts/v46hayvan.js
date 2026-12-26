/* ===================== V46 · THE LIVING ROADSIDE =====================
   Beasts graze beside the road, hear him, look up and flee into the land; hares and deer cross far ahead of him; cranes take off. They never stand in
   his way and never hurt. Two of them are of use, as set pieces of their own: a fox that runs ahead on the lane that stays open and digs up a pot of
   gold (tilki), a wild herd that crosses the road and makes him wait a moment (yilki). At most five beasts are alive at once.
   ASSET SLOT (wild folk): art/v46/hayvan46.py hy:*, pt_yag_*, pt_boz_*; art/life.py lf_*; art/yoldas.py pt_tilki, pt_bori, pt_tay ===== */
const HY6 = { A: [], S: [], zN: 60, i: 0, slow: 1, pool: {} };
const HV_TH = [['g', 'tav', 'tilki', 'g', 'tur'], ['tur', 'm', 'tav', 'tur'], ['tilki', 'k', 'tav', 'g'], ['g', 'tur', 'tav', 'bori'], ['m', 'tilki', 'k'], ['bori', 'k', 'bori'], ['tav', 'g', 'bori', 'tilki'], ['d', 'tilki', 'tav', 'k'], ['tur', 'k', 'g', 'tav']];
const HV_N = { g: 2, tav: 2, tilki: 1, tur: 2, m: 1, k: 2, bori: 1, d: 1 }, HV_V = { g: 1.0, tav: 0.95, tilki: 0.9, tur: 0.8, m: 0.62, k: 0.85, bori: 1.0, d: 0.7 };
const HVQ = { tilki: [0.82, 1.25], bori: [0.92, 1.18], tay: [1.12, 1], yag: [1.5, 1.3], boz: [1.44, 1.3], doru: [1.46, 1.3] };
/* ---- the rigs: all face -z ---- */
function hvQuad(k) {
  const id = k === 'doru' ? 'tay' : k, J = QJN[id] || QJN.tay, root = new THREE.Group(), R = { root, t: 'q', legs: [] }; R.sc = lvJ(root, 0, 0, 0); R.sc.scale.setScalar(HVQ[k][0]); const s = R.body = lvJ(R.sc, 0, 0, 0); s.add(pt42(id + '_b'));
  R.neck = lvJ(s, 0, J.n[0], J.n[1]); R.neck.add(pt42(id + '_n')); R.head = lvJ(R.neck, 0, J.h[0], J.h[1]); R.head.scale.setScalar(HVQ[k][1]); R.head.add(pt42(id + '_h')); R.tail = lvJ(s, 0, J.t[0], J.t[1]); R.tail.add(pt42(id + '_t'));
  for (const [n, x, front] of [['lf', -1, 1], ['rf', 1, 1], ['lh', -1, 0], ['rh', 1, 0]]) { const u = lvJ(s, x * J.w, 0.95, front ? J.zf : J.zr), l = lvJ(u, 0, -0.42, front ? 0 : -0.05); u.add(pt42(id + (front ? '_f' : '_r'))); l.add(pt42(id + (front ? '_l' : '_k'))); u.userData.low = l; u.userData.front = front; R[n] = u; }
  R.nk = 0; if ('yag boz doru'.includes(k)) { R.nk = -0.44; R.sc.scale.set(1.62, 1.36, 1.56); R.neck.scale.set(1.35, 0.86, 1.3); R.tail.scale.set(1.5, 1.05, 1.3); } return R;   // a grown horse: deep in the chest, the neck carried forward
}
const hvp = (k) => makeModel(cached('hy:' + k), true, MAT.vcOb);
function hvHare() {
  const root = new THREE.Group(), R = { root, t: 'h' }; R.sc = lvJ(root, 0, 0, 0); R.sc.scale.setScalar(2.05); R.body = lvJ(R.sc, 0, 0.3, 0); R.body.add(hvp('hb')); R.head = lvJ(R.body, 0, 0.1, -0.2); R.head.add(hvp('hh'));
  R.f = [-1, 1].map((x) => { const g = lvJ(R.body, x * 0.055, -0.08, -0.15); g.add(hvp('hf')); return g; }); R.r = [-1, 1].map((x) => { const g = lvJ(R.body, x * 0.085, -0.1, 0.16); g.add(hvp('hr')); return g; }); return R;
}
function hvCrane() {
  const root = new THREE.Group(), R = { root, t: 'c' }; R.sc = lvJ(root, 0, 0, 0); R.sc.scale.setScalar(1.75); R.body = lvJ(R.sc, 0, 0.74, 0); R.body.add(hvp('tb')); R.neck = lvJ(R.body, 0, 0.06, -0.26); R.neck.add(hvp('tn'));
  R.legs = [-1, 1].map((x) => { const g = lvJ(R.body, x * 0.06, -0.07, 0.03); g.add(hvp('tl')); return g; });
  R.wings = [-1, 1].map((x) => { const w = lvJ(R.body, x * 0.1, 0.1, -0.08), a = lvJ(w, 0, 0, 0); a.scale.x = x; a.add(hvp('tw')); const o = lvJ(a, 0.5, 0, 0.01); o.add(hvp('to')); w.userData.o = o; w.userData.x = x; return w; }); return R;
}
const hvBig = (R) => { R.sc.scale.multiplyScalar(1.14); return R; };
function hvGet(k) { const L = HY6.pool[k] || (HY6.pool[k] = []); let R = L.pop(); if (!R) { R = k === 'tav' ? hvHare() : k === 'tur' ? hvCrane() : 'gmkd'.includes(k) ? hvBig(Object.assign(lvBeast(k), { t: 'l' })) : hvQuad(k); R.k = k; scene.add(R.root); } R.root.visible = true; R.root.rotation.set(0, 0, 0); return R; }
function hvPut(R) { R.root.visible = false; HY6.pool[R.k].push(R); }
/* ---- the poses: r running 0..1 (ph its stride), g grazing 0..1, up alarmed 0..1 ---- */
function hvLegs0(R) { for (const n of ['lf', 'rf', 'lh', 'rh']) { R[n].rotation.x = 0; R[n].userData.low.rotation.x = 0; } }
function hvPose(R, ph, r, g, up, sd) {
  const t = time + sd * 7;
  if (R.t === 'h') {   // a hare goes in leaps; at rest it sits up and listens
    const s = Math.sin(ph), c = Math.cos(ph), sit = (1 - r) * (0.35 + 0.35 * up); R.body.position.y = 0.3 + r * Math.max(0, s) * 0.34 + sit * 0.12; R.body.rotation.x = r * c * 0.42 + sit; R.head.rotation.x = -R.body.rotation.x * 0.8 - g * 0.5 * (1 - r) + (1 - r) * Math.sin(t * 9) * 0.03;
    for (const q of R.f) q.rotation.x = r * (0.9 * c + 0.2) - sit * 0.7; for (const q of R.r) q.rotation.x = r * (-1.0 * c - 0.25) - sit; return;
  }
  if (R.t === 'c') {   // r = in the air
    const f = Math.sin(ph); R.neck.rotation.x = -r * 1.05 - g * (1 - r) * 1.9 + (1 - r) * Math.sin(t * 0.9) * 0.06; R.neck.position.y = 0.06; R.legs.forEach((q, i) => { q.rotation.x = -r * 1.42 + (1 - r) * (i ? 0.05 : -0.06); }); R.body.rotation.x = r * 0.1 - g * (1 - r) * 0.18; R.body.position.y = 0.74 - r * f * 0.09;
    for (const w of R.wings) { w.visible = r > 0.02; const x = w.userData.x; w.rotation.z = x * (0.15 + f * 0.72) * r; w.userData.o.rotation.z = (Math.sin(ph - 0.9) * 0.62 - 0.05) * r; w.scale.setScalar(0.4 + 0.75 * r); } return;
  }
  if (r > 0.05) { if (R.t === 'l') lvPose(R, ph, 0); else { horsePose(R, ph / (PI * 2), 0, 0); const s = Math.sin(ph), big = HVQ[R.k][0] > 1; R.body.position.y = Math.abs(s) * 0.09; R.body.rotation.x = s * 0.08; R.neck.rotation.x = -0.1 + R.nk + Math.sin(ph + 0.6) * 0.1; R.head.rotation.x = 0.02 + Math.sin(ph + 1.2) * 0.07; R.tail.rotation.x = big ? -0.75 + Math.sin(ph) * 0.2 : -0.35 + Math.sin(ph * 0.5) * 0.12; R.tail.rotation.y = Math.sin(ph * 0.5) * 0.2; } return; }
  hvLegs0(R); const lo = R.k === 'm' ? 0.62 : R.k === 'd' ? 0.8 : 1.15; R.body.position.y = 0; R.body.rotation.set(0, 0, 0); R.neck.rotation.set(-g * lo + up * 0.12 + Math.sin(t * 1.3) * 0.03, up * 0 + (1 - g) * Math.sin(t * 0.5) * 0.25 * (1 - up), 0); R.head.rotation.set(-g * 0.35 + g * Math.sin(t * 6) * 0.05, 0, 0); R.tail.rotation.set(0.2 + Math.max(0, Math.sin(t * 2.1)) * 0.3, Math.sin(t * 3.7) * 0.3, 0); R.lf.rotation.x = 0.12; R.rh.rotation.x = -0.1;
}
/* ---- where they stand ---- */
function hvFree(z, w) { return !brg38(z) && !brg38(z + w) && !inCave(z, 12) && !gateNear(z) && themeAt(z) === themeAt(z + 20) && stpQuiet(z - 10, 40) && !DZ.L.some((s) => s.z < z + 20 && s.end > z - 20); }
function hvPlan() {
  while (HY6.zN < dist + 170) {
    const z = HY6.zN, r = hash(z * 1.37 + 5), r2 = hash(z * 2.11 + 9); if (z < dist + 105 || !hvFree(z, 10)) { HY6.zN = Math.max(HY6.zN + 14, dist + 105); continue; }
    const th = themeAt(z), L = HV_TH[th], k = L[HY6.i++ % L.length], s = r2 < 0.5 ? -1 : 1, n = Math.max(1, HV_N[k] - (r > 0.6 ? 1 : 0));
    clearProps(s, z - 4, z + 6, 7.5); HY6.S.push({ z, s, k, n, cross: 'g tav tilki'.includes(k) && r > 0.55, r }); HY6.zN = z + 48 + 46 * r2;
  }
}
function hvSpawn(q) {
  if (HY6.A.length + q.n > 5) return;
  for (let i = 0; i < q.n; i++) { const R = hvGet(q.k), r = hash(q.z + i * 3.3); HY6.A.push({ R, k: q.k, s: q.s, x: q.s * (5.5 + 0.9 * i + 0.4 * r), z: q.z + i * 2.4, y: 0, st: 0, t: r * 3, yaw: q.s * (0.6 + r * 1.6) + (i ? PI : 0), ph: r * 6, r: 0, g: 1, up: 0, sd: r + i, cross: q.cross, v: 0, turn: -q.s * (0.2 + 0.2 * r) }); }
}
const hvClearRoad = (z) => !OBS.some((o) => !o.gone && o.z1 < z + 3 && o.z2 > z - 3) && !OBS.some((o) => o.type === 'moving' && !o.gone && o.z1 < z + 14 && o.z2 > z - 3) && !brg38(z);
function hvTick(dt) {
  const U = Math.max(13, speed);
  for (let i = HY6.A.length - 1; i >= 0; i--) {
    const a = HY6.A[i], R = a.R, d = a.z - dist; a.t += dt; let want = a.yaw;
    if (a.st === 0) {   // grazing, now and then a look round
      a.g += ((Math.sin(a.t * 0.8 + a.sd * 5) > -0.35 ? 1 : 0) - a.g) * Math.min(1, dt * 4); if (d < (a.cross ? 2.35 : 1.95) * U) { a.st = 1; a.w = 0.26 + a.sd * 0.14; }
    } else if (a.st === 1) {   // it has heard him
      a.g += (0 - a.g) * Math.min(1, dt * 12); a.up += (1 - a.up) * Math.min(1, dt * 12); if ((a.w -= dt) < 0) { a.st = a.cross && d > 1.35 * U && hvClearRoad(a.z + 5) ? 3 : 2; if (a.k !== 'tur') yhDust(a.x, a.z, a.s); else if (i % 2 === 0) sfx('whoosh'); }
    } else if (a.k === 'tur') {   // up and over the trees
      a.r = Math.min(1, a.r + dt * 3.4); a.v = Math.min(9.5, a.v + 14 * dt); a.y += (1.0 + 2.6 * a.r) * dt; a.x -= a.s * a.v * 0.36 * dt; a.z += (a.v * 0.3 + speed * 0.72 * a.r) * dt; want = a.s * 0.45; a.ph += dt * (13 - 3 * a.r); if (a.y > 15) a.end = 1;
    } else {   // off: along the edge of the road ahead of him for a while, then into the land; or straight over the road, far ahead of him
      const x3 = a.st === 3, V = HV_V[a.k] * 13, along = !x3 && (a.al = (a.al === undefined ? 1.5 + 1.3 * a.sd : a.al) - dt) > 0 && a.k !== 'm'; a.r = Math.min(1, a.r + dt * 7); let vx, vz;
      if (x3) { a.v = Math.min(V, a.v + 34 * dt); vx = -a.s * a.v * 0.85; vz = a.v * 0.4 + speed * 0.55; }
      else if (along) { const hold = (0.86 + 0.15 * a.sd) * U; a.v = Math.min(1, a.v + dt * 3.4); vz = speed * a.v * HY6.slow * (1 + clamp((hold - d) / 5, -0.35, 0.45)); vx = (a.s * (4.75 + (a.k === 'tav' ? 0.35 * Math.sin(a.t * 6) : 0.12 * Math.sin(a.t * 2)) + 0.55 * (a.sd % 1)) - a.x) * 4; }
      else { a.v = Math.min(V, Math.max(6, a.v) + 34 * dt); vx = a.s * a.v * 0.62; vz = a.v * 0.5 + speed * 0.45; }
      a.x += vx * dt; a.z += vz * dt; want = -Math.atan2(vx, Math.max(1, vz)); a.ph += dt * (a.k === 'tav' ? 15 : a.k === 'tilki' ? 16 : 'md'.includes(a.k) ? 9 : 12.5); if (Math.abs(a.x) < ROAD_HALF + 1 && Math.random() < 0.22 * FR) yhDust(a.x, a.z, a.s);
    }
    let e = want - a.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); a.yaw += e * Math.min(1, dt * 9);
    if (a.end || d < -3 || a.y > 13 || Math.abs(a.x) > 26) { hvPut(R); HY6.A.splice(i, 1); continue; }
    hvPose(R, a.ph, a.r, a.g, a.up, a.sd); R.root.rotation.y = a.yaw + (R.t === 'l' ? PI : 0); R.root.position.set(a.x, a.y + Math.max(0, hill38(a.x)), zOf(a.z));
  }
}
function hvClear() { for (const a of HY6.A) hvPut(a.R); HY6.A.length = 0; HY6.S.length = 0; HY6.zN = 40; HY6.slow = 1; }
{ const f = resetSpawner; resetSpawner = function (z0) { hvClear(); f(z0); HY6.zN = z0 + 40; }; }
{ const f = updateMovers; updateMovers = function (dt) { f(dt); if (STATE !== 'run' || PL.dead) { return; } hvPlan(); while (HY6.S.length && HY6.S[0].z < dist + 92) hvSpawn(HY6.S.shift()); hvTick(dt); }; }
{ const f = syncEntities; syncEntities = function () { f(); if (!HY6.A.length) return; const no = STATE === 'menu' || REALM.on || ARN.on || FG.on; for (const a of HY6.A) { a.R.root.visible = !no; a.R.root.position.z = zOf(a.z); } }; }

/* ---- TİLKİ: the fox knows the open lane. Whoever keeps to its trail runs into the pot it digs up ---- */
DZT.tilki = 'Tilkiyi izle, gizli altına götürüyor'; DZT.yilki = 'Yılkı geçiyor, yol ver'; DZL.tilki = 8.4; DZL.yilki = 4;
DZF.tilki = function (z0, th, U, lv) {
  const n = lv ? 6 : 5, st = (lv === 0 ? 1.15 : lv === 1 ? 1.0 : 0.9) * U, zs = z0 + 1.0 * U, zE = zs + n * st + 1.0 * U, W = [[zs, 0]], LO = OB_KINDS.low[th].filter((k) => OBK[k] && OBK[k].t === 'low' && k !== 'meteor' && k !== 'rollog'), HI = OB_KINDS.high[th].filter((k) => OBK[k] && OBK[k].t === 'high' && k !== 'pendulum' && k !== 'lasergate'); let c = 0;
  for (let i = 0; i < n; i++) {
    const z = zs + (i + 0.75) * st, o = c; c = c === 0 ? pick([-1, 1]) : lv && chance(0.4) ? c : 0; W.push([z - 0.6 * st, o], [z - 0.24 * st, c], [z + 0.12 * st, c]);
    for (const l of [-1, 0, 1]) if (l !== c && (lv || l === o || chance(0.5))) addObs(pick(lv && chance(0.45) && HI.length ? HI : LO), l, z, th); for (let k = 0; k < 3; k++) addCoin(c, z + k * 1.7 - 0.6, 0.7);
  }
  W.push([zE, c]); const R = hvGet('tilki'), F = { x: 0, dug: 0, ph: 0, z: zs, px: 0, y: 0 }, pot = poolGet('hy:kz', () => makeModel(cached('hy:kz'), true)), root = poolGet('hv:0', () => new THREE.Group()); pot.scale.setScalar(1.25);
  const at = (z) => { let i = 0; while (i < W.length - 2 && W[i + 1][0] < z) i++; const [a, u] = W[i], [b, v] = W[i + 1]; return laneX(lerp(u, v, smooth(clamp((z - a) / Math.max(0.1, b - a), 0, 1)))); };
  const s = dzPut(root, zs, zE + 6, () => {
    const lead = 11.5, z = clamp(dist + lead, zs, zE - 0.5), run = z > zs + 0.05 && z < zE - 0.6, x = at(z), dx = x - F.x, dz = z - F.z, dg = z >= zE - 0.6; F.x = x; F.z = z; F.ph += dz * 0.92; const h = run && dz > 0.001 ? clamp(Math.atan2(dx, dz), -0.8, 0.8) : 0; F.yaw = lerp(F.yaw || PI, run ? -h : dg ? 0 : PI * 0.86, 0.16);
    hvPose(R, F.ph, run ? 1 : 0, dg ? 0.8 : 0, dg ? 0 : 1, 0.3); if (dg && !F.off) { R.lf.rotation.x = Math.sin(time * 22) * 0.6 + 0.4; R.rf.rotation.x = -Math.sin(time * 22) * 0.6 + 0.4; R.body.rotation.x = -0.12; if (STATE === 'run' && Math.random() < 0.8 * FR) addPart(x + rnd(-0.3, 0.3), 0.15, zE, rnd(-1.6, 1.6), rnd(2, 4.5), rnd(-3, -1), 0.6, pick([0x6a4a34, 0x8a6a48, 0x4a3024]), rnd(0.07, 0.16), -13); }
    const a = zE - dist; if (dg && a < 7 && !F.off) { F.off = 1; F.sx = x > 0.5 ? 1 : x < -0.5 ? -1 : PL.x > x ? -1 : 1; sfx('streak'); beam46(c, 0, zE, zE + 1); } if (F.off) { F.ox = (F.ox || 0) + 0.26 * FR; hvPose(R, F.ph += 0.26, 1, 0, 0, 0.3); F.yaw = -F.sx * 1.25; }   // it jumps off the road, away from him, its work is done
    R.root.visible = dist < zE + 3; R.root.position.set(x + (F.ox || 0) * (F.sx || 0), 0, zOf(z)); R.root.rotation.y = F.yaw; pot.visible = dg && !F.dug; pot.position.set(laneX(c), 0, zOf(zE + 0.4));
    if (!F.dug && a < 0.5 && STATE === 'run' && !PL.dead) {
      F.dug = 1; const got = Math.abs(PL.x - laneX(c)) < 1.5; if (!got) { F.dug = 0; if (a < -1) F.dug = 2; return; } const g = 30 + 10 * lv; coinsRun += g; score += 500 * mult(); floatText('Tilkinin hazinesi! +' + g + ' altın', W_46(), H * 0.36, 1.05, 1.5); sfx('coin'); sfx('streak'); buzz([12, 20, 24]); kickCam(0.8); rfx('star', PL.x, 1.0, dist, 2.6, 2.4, 0.26, 'gold', { vz: speed }); sparks(PL.x, 0.7, dist + 0.5, 34, PCS46, 7, 0.8, 0.12, 5);
      for (let i = 0; i < 9; i++) addCoin(c, dist + 3 + i * 1.6, 0.8 + 1.5 * Math.sin((i + 1) / 10 * PI));
    }
  });
  pot.visible = false; s.bye = () => { hvPut(R); pot.visible = false; poolPut(pot); }; return zE + 0.8 * U;
};
const W_46 = () => W / 2;
/* ---- YILKI: the herd has the right of way. He slows down by himself; all of it hangs on his distance ---- */
DZF.yilki = function (z0, th, U, lv) {
  const zc = z0 + 2.3 * U, s = chance(0.5) ? 1 : -1, K = ['boz', 'yag', 'doru', lv ? 'yag' : null, 'doru', 'tay'].filter(Boolean), H = K.map((k, i) => ({ R: hvGet(k), k, t: 0.98 - i * 0.60 / (K.length - 1) - (k === 'tay' ? 0.05 : 0), dz: (i % 2 ? 1.5 : -0.6) + (i === 2 ? 1 : 0), c: 0, sd: hash(z0 + i * 7) })), Q = { n: 0 };
  for (const q of [-1, 1]) clearProps(q, zc - 4, zc + 6, 7.5); const root = poolGet('hv:0', () => new THREE.Group());
  const p = dzPut(root, zc - 4, zc + 10, () => {
    const a = (zc - dist) / U; HY6.slow = a > 1.35 || a < 0.02 ? 1 : a > 0.95 ? lerp(0.4, 1, smooth((a - 0.95) / 0.4)) : a > 0.3 ? 0.4 : lerp(1, 0.4, smooth((a - 0.02) / 0.28));
    if (!Q.n && a < 2.0 && STATE === 'run') { Q.n = 1; sfx('gallop'); sfx('neigh'); } if (Q.n === 1 && a < 1.0) { Q.n = 2; sfx('gallop'); }
    for (const h of H) {
      const x = s * (a - h.t) * U * 1.35, x_ = -x, v = Math.abs(x) < 24 && a < 2.2; h.R.root.visible = v; if (!v) continue; hvPose(h.R, a * U * (h.k === 'tay' ? 1.15 : 0.95) * 1.35 * -0.9 + h.sd * 6, 1, 0, 0, h.sd); h.R.root.position.set(x_, Math.max(0, hill38(x)), zOf(zc + h.dz)); h.R.root.rotation.y = -s * PI / 2;
      if (STATE === 'run') { if (Math.abs(x) < ROAD_HALF + 6) { yhDust(x_, zc + h.dz, s); if (Math.random() < 0.25 * FR) dust32(x_ - s, 0.2, zc + h.dz, -s * rnd(0.4, 1.4), rnd(0.3, 0.9), rnd(-0.6, 0.6), rnd(0.6, 1), rnd(0.7, 1.2), 0.3); } if (!h.c && a < h.t) { h.c = 1; addShake(1.4); buzz(8); addCoin(H.indexOf(h) % 3 - 1, zc + 3 + H.indexOf(h) * 1.6, 0.8); addCoin((H.indexOf(h) + 1) % 3 - 1, zc + 4 + H.indexOf(h) * 1.6, 0.8); } }
    }
  });
  p.bye = () => { for (const h of H) hvPut(h.R); HY6.slow = 1; }; return zc + 0.7 * U;
};
{ const f = dashMul; dashMul = function () { return f() * (STATE === 'run' ? HY6.slow : 1); }; }
