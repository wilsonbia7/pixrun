/* ===================== V46 · SET PIECES OF THE ROAD =====================
   Six things the road does to him, each on a stretch of its own: a swing over a chasm (halat), drums that throw him on the roofs (davul), a giant
   trunk that falls over the gap and becomes the way (agac), a boulder that comes from behind and breaks the dam ahead (kaya), a bridge that falls
   under his feet (kopru), a line down over a broken bridge (zip). Everything is locked to his distance, never to the clock: it looks different
   every time and it is always fair. The first time a piece comes it is easy and one line says what to do. dz46 counts how often he has passed each.
   ASSET SLOT (set pieces): art/v46/engel46.py ===== */
const DZ = { A: [], L: [], n: 0, zN: 0, last: [], x: null }, CHW = 5.6, SW6 = { on: false, o: null, u: 0, ok: 0, rel: 9 };
const DZT = { halat: 'Halata koş, kendin tutunursun', davul: 'Davula bas, seni çatıya fırlatır', agac: 'Devrilen gövdenin üstünden geç', kaya: 'Kaya arkanda: yolundan çekil, sonra peşinden git', kopru: 'Çatlayan tahtalardan kaç', zip: 'Köprü kopmuş: halata tutun' };
const DZ0 = [['tilki', 'halat', 'davul'], ['agac', 'yilki', 'halat'], ['kaya', 'davul', 'tilki'], ['kopru', 'agac', 'yilki'], ['zip', 'kaya', 'kopru']];
if (!SAVE.dz46 || typeof SAVE.dz46 !== 'object') SAVE.dz46 = {};
const dzN = (k) => SAVE.dz46[k] | 0;
Object.assign(OBK, { halat46: { t: 'pad', d: 1.6, hw: 1.3, h1: 0.4, nofit: true }, davul46: { t: 'pad', d: 2.0, hw: 1.2, h1: 0.5, nofit: true } });
for (const k of ['halat46', 'davul46']) TRAP_NONE.add(k);
const PCS46 = [0xf0c060, 0xfff0c0, 0xffd27a];

/* ---- pieces that stand still: { obj, z, end, f } ---- */
function dzPut(obj, z, end, f) { const s = { obj, z, end, f }; DZ.L.push(s); obj.position.set(0, 0, zOf(z)); return s; }
const dzDrop = (s) => { if (s.bye) s.bye(); poolPut(s.obj); };
function dzClear() { for (const s of DZ.L) dzDrop(s); DZ.L.length = 0; DZ.A.length = 0; DZ.last.length = 0; DZ.n = 0; SW6.on = false; DZ.x = null; }
function chasm46(z1, n, th) {   // n stretches of 3 m: inner walls drawn first, a mask over them keeps the road out of the hole
  const key = 'uc46:' + th + ':' + n, L = n * 3;
  const obj = poolGet(key, () => {
    const g = new THREE.Group(), M = cached('uc:m' + th), F = cached('uc:f' + th), N = cached('ur:n' + th), S = cached('ur:s' + th), E = cached('ur:f' + th);
    for (const [c, mat] of [['lit', MAT.vc], ['glow', MAT.glow]]) {
      const P = []; for (let i = 0; i < n; i++) if (M[c]) P.push([M[c], -i * 3, false]); if (F[c]) P.push([F[c], -L, false]); if (P.length) { const m = new THREE.Mesh(blJoin(P, c === 'glow' ? 1 : 0), mat); m.renderOrder = -2; m.receiveShadow = c === 'lit'; g.add(m); }
      const R = [[N[c], 0, false], [E[c], -L, false]].filter((q) => q[0]); for (let i = 0; i < n; i++) if (S[c]) R.push([S[c], -i * 3, false]); if (R.length) { const m = new THREE.Mesh(blJoin(R, c === 'glow' ? 1 : 0), mat); m.receiveShadow = c === 'lit'; m.castShadow = c === 'lit'; g.add(m); }
    }
    const p = new THREE.PlaneGeometry(CHW * 2, L, 4, n * 2); p.rotateX(-PI / 2); p.translate(0, 0.016, -L / 2); const k = new THREE.Mesh(p, MAT.mask); k.renderOrder = -1; g.add(k); return g;
  });
  dzPut(obj, z1, z1 + L + 1); for (const s of [-1, 1]) clearProps(s, z1 - 3, z1 + L + 3, 7.8); return z1 + L;
}
function pit46(l, z1, z2, th) { OBS.push({ type: 'pit', kind: 'ucurum', lane: l, z1, z2, hw: 1.5, h0: 0, h1: 0.05, theme: th, base: 0, obj: null }); }
function pad46(kind, key, l, z, th, base) { const o = { type: 'pad', kind, lane: l, z1: z - 1, z2: z + 1, hw: 1.3, h0: 0, h1: 0.5, theme: th, base: base || 0 }; o.obj = key ? poolGet('p46:' + key, () => { const g = makeModel(cached(key), true); return g; }) : null; if (o.obj) { o.obj.position.set(laneX(l), base || 0, zOf(z)); o.obj.scale.set(1, 1, 1); o.obj.rotation.set(0, 0, 0); } OBS.push(o); return o; }
function beam46(l, y, z, end) {   // the light over what helps him
  const b = poolGet('bm46', () => { const g = puTallBeamGeo(0xffd880); g.scale(1.5, 0.42, 1.5); const m = new THREE.Mesh(g, MAT.puBeam), q = new THREE.Group(); m.renderOrder = 3; q.add(m); return q; });
  dzPut(b, z, end, (s) => { s.obj.position.x = laneX(l); s.obj.position.y = y; s.obj.visible = dist < z; });
}
const dzTrail = (l, a, b, y) => { for (let z = a; z < b; z += 1.7) addCoin(l, z, y || 0.7); };

/* ---- HALAT: he runs at it, takes off, hangs on the rope and is let go on the far side ---- */
function halat46(z0, th, U, lv, from) {
  const T = 0.2 * U, a1 = Math.min(5.6, 0.29 * U), a2 = Math.min(9, 0.46 * U), fly = 0.6 * U, zP = z0 + (from ? 1.0 : 1.5) * U, n = Math.max(4, Math.floor((T + a1 + a2 + fly * 0.85 - 0.4) / 3)), z1 = zP + 0.9, z2 = chasm46(z1, n, th), tz = Math.max(z2 + 0.8, zP + T + a1 + a2 + fly * 0.7);
  const piv = zP + T + a1, R = 10.7, L = lv === 0 ? [-1, 0, 1] : lv === 1 ? [[-1, 0], [0, 1], [-1, 1]][rndi(0, 2)] : [rndi(-1, 1)];
  for (const l of [-1, 0, 1]) pit46(l, z1, z2, th);
  const fr = poolGet('hg46:' + th, () => makeModel(cached('hg:' + th), true)); dzPut(fr, piv, z2 + 4);
  for (const l of L) {
    const o = pad46('halat46', null, l, zP, th); Object.assign(o, { zc: zP + T, zr: piv + a2, piv, R, tz });
    const r = poolGet('hr46', () => { const g = new THREE.Group(), t = new THREE.CylinderGeometry(0.075, 0.075, 1, 8, 72); t.translate(0, -0.5, 0); const c = new Float32Array(t.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) { const v = i / 3, k = v < 73 * 9 ? [2.3, 2.0, 1.1, 1.6][((v % 9) + Math.floor(v / 9)) % 4] : 1; c[i] = 0.74 * k; c[i + 1] = 0.55 * k; c[i + 2] = 0.33 * k; } t.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (cached('hr:grip').lit.attributes.aSpec) t.setAttribute('aSpec', new THREE.BufferAttribute(new Float32Array(c.length / 3), 1)); const m = new THREE.Mesh(t, MAT.vc); m.castShadow = true; g.add(m); g.userData.m = m; const k = makeModel(cached('hr:grip'), true); g.add(k); g.userData.k = k; return g; });
    const th1 = Math.asin(a1 / R); r.userData.m.scale.y = R; r.userData.k.position.y = -R; o.rope = r;
    dzPut(r, piv, z2 + 4, (s) => {   // before him it swings its own way, always at the near end when he is there
      const d = o.zc - dist; let a; if (SW6.on && SW6.o === o && dist >= o.zc) a = Math.asin(clamp((dist - piv) / R, -0.95, 0.95)); else if (d > 0) a = -th1 * Math.cos(Math.min(d, 8 * U) * PI * 2 / (1.5 * U)); else { const q = (dist - o.zr) / U; a = o.used ? Math.asin(a2 / R) * Math.cos(Math.max(0, q) * 5) * Math.exp(-Math.max(0, q) * 0.8) : -th1 * Math.cos(d * PI * 2 / (1.5 * U)); }
      s.obj.position.set(laneX(l), 13.04, zOf(piv)); s.obj.rotation.x = a;
    });
    beam46(l, 0, zP + 0.4, z2); dzTrail(l, zP - (lv ? 0.5 : 1.1) * U, zP - 1); for (let i = 0; i < 5; i++) { const u = (i + 0.7) / 5.4, T1 = (tz - piv - a2) / U, y0 = 13.04 - Math.sqrt(R * R - a2 * a2) - 2.16, t = u * T1; addCoin(l, piv + a2 + u * (tz - piv - a2), Math.max(0.7, y0 + (0.5 * GRAV * T1 * T1 - y0) / T1 * t - 0.5 * GRAV * t * t + 0.9)); }
  }
  return lv >= 2 && !from ? halat46(tz + 2, th, U, lv, 1) : tz + 0.5 * U;
}
function swGo(o) {
  Object.assign(SW6, { on: true, o, z0: dist, ok: 0, u: 0, rel: 9 }); PL.air = true; PL.roll = 0; PL.rollQ = false; PL.springAir = true; PL.hopTz = o.tz; PL.vy = 6; PL.stretch = 1.2; PL.sideT = -1; const l = clamp(o.lane, -1, 1); PL.prevLane = PL.lane; PL.lane = l; PL.fromX = PL.x; PL.toX = laneX(l); PL.laneT = Math.min(PL.laneT, 0.3);
  sfx('jump'); camKick = Math.max(camKick, 0.5); sparks(PL.x, 0.3, dist + 0.3, 12, PCS46, 4, 0.5, 0.08, 2);
}
function swTick() {
  const o = SW6.o; if (PL.dead || PL.y <= PL.ground && dist > SW6.z0 + 2 && dist > o.zc + 1) { SW6.on = false; return; }
  const yh = (z) => 13.04 - Math.sqrt(Math.max(1, o.R * o.R - (z - o.piv) * (z - o.piv))) - 2.16; PL.air = true; PL.springAir = true;
  if (dist < o.zc) { const u = clamp((dist - SW6.z0) / Math.max(0.5, o.zc - SW6.z0), 0, 1); PL.y = yh(o.zc) * Math.sin(u * PI / 2); PL.vy = 1; SW6.u = -1 + u; }
  else if (dist < o.zr) { if (SW6.u < 0) { sfx('creak'); sfx('whoosh'); buzz(18); PL.stretch = 0.6; } SW6.u = clamp((dist - o.zc) / (o.zr - o.zc), 0.001, 1); PL.y = yh(dist); PL.vy = 1; if (Math.random() < 0.3 * FR) addPart(PL.x + rnd(-0.3, 0.3), PL.y + rnd(0, 1), dist, rnd(-0.4, 0.4), rnd(0.4, 1), rnd(1, 3), 0.4, 0xffe6b0, 0.045, -2, true); }
  else {   // he lets go; a swipe up near the end of the arc makes it a leap
    SW6.on = false; SW6.rel = 0; sfx(SW6.ok ? 'streak' : 'whoosh'); camKick = Math.max(camKick, 0.6); PL.stretch = 1; startFlip(Math.max(0.4, (o.tz - dist) / Math.max(8, speed)));
    if (SW6.ok) { const g = 12; coinsRun += g; score += 300 * mult(); floatText('Tam vaktinde! +' + g + ' altın', W / 2, H * 0.36, 1.05, 1.2); sparks(PL.x, PL.y + 1.2, dist, 26, PCS46, 6, 0.6, 0.1, 2); rfx('star', PL.x, PL.y + 1.1, dist, 2.6, 2.6, 0.24, 'gold', { vz: speed }); kickCam(1); }
  }
}
{ const f = updatePlayer; updatePlayer = function (dt) { f(dt); if (SW6.on) swTick(); SW6.rel += dt; }; }
{ const f = doAction; doAction = function (a) {
  if (SW6.on && STATE === 'run') { if (a === 'up' && SW6.u > 0.5 && !SW6.ok) { SW6.ok = 1; buzz(16); sfx('near'); } return; } return f(a);
}; }
{ const f = moveLayer; moveLayer = function (dt, P, menu) {   // on the rope: hands over the head, the body follows the arc
  P = f(dt, P, menu); if (!SW6.on || menu) return P; const u = SW6.u, c = u < 0 ? smooth(clamp(u + 1, 0, 1)) : 1, s = u < 0 ? -0.5 : u - 0.45, set = { sL: 3.02, sR: 2.92, sLz: 0.12, sRz: -0.12, eL: 0.1, eR: 0.22, hL: 0.35 + s * 1.5, hR: 0.05 + s * 1.2, kL: -0.7 + s * 0.5, kR: -0.95 + s * 0.7, torsoX: -0.12 + s * 0.45, torsoZ: 0, neckX: 0.12, bodyX: -s * 0.5 };
  for (const k in set) if (k in P) P[k] = lerp(P[k], set[k], c); return P;
}; }

/* ---- DAVUL: it throws him over what closes the road ---- */
function roofs46(z, n, th, L) { const B = BODY41[th].split('').filter((c) => c !== 'w'), bd = pick(B); for (const l of L) { const o = { type: 'block', lane: l, z1: z - NOSE_B[th], z2: z + n * ROW, h: BLOCK_H, hw: 1.18, theme: th, nose: NOSE_B[th] }; o.obj = blockObj(th, false, n, bd === 'p' ? '' : bd); o.obj.position.set(laneX(l), 0, zOf(z)); OBS.push(o); } }
function drum46(l, z, th, base, end) { const o = pad46('davul46', 'dv:drum', l, z, th, base); beam46(l, base || 0, z, end); return o; }
function davul46(z0, th, U, lv) {
  const zD = z0 + 1.6 * U, zB = zD + 0.34 * U + 1.2, n1 = Math.ceil(((lv ? 1.75 : 1.5) * U) / ROW), zE = zB + n1 * ROW, L = lv === 0 ? [-1, 0, 1] : lv === 1 ? [[-1, 0], [0, 1], [-1, 1]][rndi(0, 2)] : [rndi(-1, 1)];
  for (const l of L) { drum46(l, zD, th, 0, zE); dzTrail(l, zD - (lv ? 0.5 : 1.1) * U, zD - 1.4); }
  roofs46(zB, n1, th, [-1, 0, 1]); for (const s of [-1, 1]) clearProps(s, zB - 2, zE + 2, 5.4);
  if (!lv) return zE + 0.9 * U;
  const zF = zE - 0.16 * U, c = rndi(-1, 1), L2 = lv === 1 ? [c, c === 0 ? pick([-1, 1]) : 0] : [c], g = Math.max(3, Math.round(0.78 * U / 3)), z2 = chasm46(zE + 0.4, g, th), n2 = Math.ceil(1.1 * U / ROW);
  for (const l of [-1, 0, 1]) pit46(l, zE + 0.4, z2, th); for (const l of L2) drum46(l, zF, th, BLOCK_H, zF + 4); dzTrail(L2[0], zE - 0.75 * U, zF - 1.2, BLOCK_H + 0.7);
  roofs46(z2 + 0.6 + NOSE_B[th], n2, th, L2.length > 1 ? L2 : [c, c === 0 ? 1 : 0]); return z2 + 1 + n2 * ROW + 0.8 * U;
}
{ const f = padTrigger; padTrigger = function (o) {
  if (o.kind === 'halat46') { swGo(o); return; } if (o.kind !== 'davul46') { f(o); return; }
  const x = laneX(o.lane), y = o.base || 0; PL.vy = 17.5; PL.air = true; PL.roll = 0; PL.springAir = true; PL.hopTz = null; startFlip(1.0); PL.stretch = 1.4; camKick = 1; o.t46 = 0; addShake(4); buzz([14, 20, 30]); drumHit46(y ? 1.2 : 1);
  rfx('wave', x, y + 0.6, dist + 0.4, 4, 1.2, 0.45, 'gold', { vz: speed * 0.5 }); sparks(x, y + 0.6, dist + 0.4, 22, PCS46, 6, 0.6, 0.1, 3); const v = Math.max(14, speed) * dashMul(); for (let i = 1; i <= 6; i++) { const t = i * 0.13; addCoin(o.lane, dist + v * t + 1.2, y + 0.9 + 17.5 * t - 14 * t * t); }
}; }
function drumHit46(k) { if (!AU.ac || !SAVE.sfx) return; tone(118 * k, 0.34, { type: 'sine', vol: 0.34, slide: 52 }); tone(236 * k, 0.12, { type: 'triangle', vol: 0.12, slide: 120 }); noise(0.05, { type: 'bandpass', freq: 900, q: 1, vol: 0.2 }); }

/* ---- AĞAÇ: it stands cracked over the edge, falls away from him and is the only way across ---- */
function agac46(z0, th, U, lv) {
  const zR = z0 + (lv ? 2.3 : 2.7) * U, l = rndi(-1, 1), zT = zR + 4, z1 = zT + 0.9, z2 = chasm46(z1, 7, th); for (const q of [-1, 0, 1]) pit46(q, z1, z2, th);
  const rp = { type: 'ramp', kind: 'kok46', lane: l, z1: zR, z2: zT, h: 1.25, hw: 1.2, theme: th }; rp.obj = poolGet('ak46:' + th, () => makeModel(cached('ak:' + th), true)); rp.obj.position.set(laneX(l), 0, zOf(zR)); rp.obj.scale.set(1, 1, 1); OBS.push(rp);
  const bl = { type: 'block', kind: 'govde46', lane: l, z1: zT - 0.02, z2: zT + 23.8, h: 1.25, hw: 1.2, theme: th, step: true, obj: null }; OBS.push(bl);
  const ob = poolGet('ag46:' + th, () => makeModel(cached('ag:' + th), true)), tA = lv ? 1.55 : 1.8, st = { s: 0 };
  dzPut(ob, zT, zT + 25, (s) => {   // everything by distance: lean, cracks, the fall, two bounces
    const d = (zR - dist) / U, u = clamp((tA - d) / 0.55, 0, 1.6); let a = 1.06 - 0.08 * clamp((tA + 1 - d), 0, 1); if (d < tA + 0.9 && d > tA) a += Math.sin(dist * 1.7) * 0.012; if (u > 0) a = u < 1 ? a * (1 - u * u * u) : 0.055 * Math.abs(Math.sin((u - 1) * 9)) * Math.max(0, 1.5 - u) * 1.4; if (u >= 1.6) a = 0;
    s.obj.position.set(laneX(l), 0, zOf(zT)); s.obj.rotation.x = a; if (STATE !== 'run') return;
    if (st.s === 0 && d < tA + 0.9) { st.s = 1; sfx('creak'); buzz(12); } if (st.s === 1) { if (Math.random() < 0.6 * FR) addPart(laneX(l) + rnd(-1, 1), 1 + rnd(0, 6), zT + rnd(0, 3), rnd(-1, 1), rnd(-1, 1), 0, 0.9, pick(BRK_C[th % BRK_C.length]), rnd(0.08, 0.18), -12); if (u > 0) { st.s = 2; sfx('crack'); } }
    if (st.s === 2 && u >= 1) { st.s = 3; sfx('boulder'); sfx('thump'); addShake(6); buzz([40, 20, 30]); kickCam(0.6); for (let i = 0; i < 30; i++) { const z = z2 + rnd(-3, 3) * (i % 2) - (i % 2 ? 0 : z2 - z1 + 1); dust32(laneX(l) + rnd(-1.8, 1.8), rnd(0.2, 1.2), z, rnd(-2.4, 2.4), rnd(0.6, 2.2), rnd(-1, 1), rnd(0.5, 0.9), rnd(0.7, 1.3), 0.4); } }
  });
  if (!lv) dzTrail(l, zR - 1.0 * U, zR - 1); else dzTrail(l, zR - 0.35 * U, zR - 1); dzTrail(l, zT + 2, zT + 22, 1.95); beam46(l, 0, zR, zR + 2); return zT + 24 + 0.7 * U;
}

/* ---- KAYA: from behind, in his own lane. It breaks what stands in its way, the dam at the end too ---- */
const ky46r = (s) => s < 0 ? -30 : s < 2 ? -26 + 9 * s : -8 + 8 * (s - 2) + 3.4 * (s - 2) * (s - 2);
function kaya46(z0, th, U, lv) {
  const zs = z0 + 0.4 * U, D = lv >= 2 ? 2 : 1; let zW = 0; const w = { on: false };
  for (let j = 0; j < D; j++) {
    const o = { type: 'moving', kind: 'kaya46', lane: j ? 1 : 0, z1: -99, z2: -98, h: 2.5, hw: 1.0, v: 0, theme: th, horn: true, passed: true, gone: true, boy: 1 }; o.obj = poolGet('ky46:' + th, () => { const g = new THREE.Group(), m = makeModel(cached('ky:' + th), true); g.add(m); g.userData.m = m; return g; }); o.obj.visible = false; o.z2 = zs + 40 * U; o.z1 = o.z2 - 2.4;
    Object.assign(o, { ky: { zs: zs + j * 1.55 * U, U, lane: null, st: 0, zW: 0 } }); OBS.push(o); DZ.A.push({ t: kaya46Tick, o, end: 0 });
    if (j === D - 1) { let s = 2; const lead = lv ? 1.75 : 2.05; while (ky46r(s) < lead * U) s += 0.02; zW = o.ky.zs + (s + lead) * U; o.ky.zW = zW; }
  }
  for (const l of [-1, 0, 1]) { const o = { type: 'wall', kind: 'set46', lane: l, z1: zW - 0.35, z2: zW + 0.55, hw: 1.3, h0: 0, h1: 2.9, theme: th, base: 0 }; o.obj = poolGet('kb46:' + th, () => makeModel(cached('kb:' + th), true)); o.obj.position.set(laneX(l), 0, zOf(zW)); o.obj.scale.set(1, 1, 1); o.obj.rotation.set(0, 0, 0); OBS.push(o); }
  for (const s of [-1, 1]) clearProps(s, zW - 3, zW + 3, 5.4);
  if (lv) { const z = zs + 1.0 * U; addObs(pick(OB_KINDS.low[th].filter((k) => OBK[k].t === 'low' && k !== 'meteor' && k !== 'rollog')), 0, z, th); }
  return zW + 0.9 * U;
}
function kaya46Tick(a, dt) {
  const o = a.o, K = o.ky, s = (dist - K.zs) / K.U; if (dist > (K.zW || K.zs + 5 * K.U) + 60 || !OBS.includes(o)) { o.free46 = true; return false; }
  if (s < 0) return true; if (K.lane === null) { K.lane = PL.lane; o.lane = K.lane; o.gone = false; o.obj.visible = true; K.px = laneX(K.lane); DZ.x = { l: K.lane, t: 0 }; sfx('ember'); buzz([20, 60, 20, 60, 30]); }
  const r = ky46r(s), z = dist + r, vr = (ky46r(s + 0.01) - r) / 0.01 / K.U; o.z1 = z - 1.2; o.z2 = z + 1.2; o.v = -(speed * dashMul() * (1 + vr)); K.z = z; K.rot = -z / 1.24;
  if (s < 2.9) { addShake(0.7 + 1.6 * clamp(s / 2.4, 0, 1)); if (DZ.x) DZ.x.t = s; if (Math.random() < 0.7 * FR) addPart(K.px + rnd(-1.2, 1.2), rnd(0.05, 0.3), dist + rnd(-2, 8), rnd(-1, 1), rnd(1, 3.4), speed * 0.8 + rnd(0, 6), rnd(0.4, 0.7), pick([0x9a8a78, 0x6a5e58, 0xc0b0a0]), rnd(0.05, 0.12), -13); K.rn = (K.rn || 0) - dt; if (K.rn <= 0 && AU.ac && SAVE.sfx) { K.rn = 0.34; noise(0.42, { type: 'lowpass', freq: 160 + 90 * s, freq2: 80, vol: 0.10 + 0.07 * s }); } } else DZ.x = null;
  if (Math.random() < 0.8 * FR) dust32(K.px + rnd(-1.2, 1.2), 0.12, z - 1.2, rnd(-0.9, 0.9), rnd(0.4, 1.4), speed * 0.4, rnd(0.4, 0.7), rnd(0.5, 1), 0.34);
  for (const q of OBS) if (q !== o && !q.gone && q.lane === K.lane && q.type !== 'pit' && q.type !== 'pad' && q.z1 < z + 1.2 && q.z2 > z - 1.2 && !q.ky && !q.base) kayaHit46(q, K);
  return true;
}
function kayaHit46(q, K) {   // stones and boards fly; the dam opens a door for him
  q.gone = true; if (q.obj) q.obj.visible = false; const x = laneX(q.lane), big = q.kind === 'set46'; sfx(big ? 'boulder' : 'crate'); addShake(big ? 6 : 3); if (big) { buzz([50, 20, 40]); beam46(q.lane, 0, q.z1 + 0.5, q.z2 + 2); for (let d = -8; d < 10; d += 1.7) addCoin(q.lane, q.z1 + d, 0.7); }
  for (let i = 0; i < (big ? 34 : 14); i++) addPart(x + rnd(-1.2, 1.2), rnd(0.2, big ? 2.9 : 1), q.z1, rnd(-5, 5), rnd(1, 9), rnd(4, 16) + speed * 0.5, rnd(0.7, 1.3), pick(BRK_C[(q.theme || 0) % BRK_C.length]), rnd(0.14, big ? 0.42 : 0.26), -16);
  for (let i = 0; i < 12; i++) dust32(x + rnd(-1.4, 1.4), rnd(0.3, 2), q.z1, rnd(-2, 2), rnd(0.4, 1.6), rnd(2, 6), rnd(0.6, 1), rnd(0.9, 1.6), 0.4);
}

/* ---- KÖPRÜ: boards over a chasm; ahead of him whole lanes fall, behind him all of it ---- */
function kopru46(z0, th, U, lv) {
  const Lt = (lv === 0 ? 3.6 : lv === 1 ? 4.4 : 5.2) * U, n = Math.round(Lt / 3), rows = n * 2, z1 = z0 + 1.5 * U, z2 = chasm46(z1, n, th), Ls = (lv === 0 ? 1.4 : lv === 1 ? 1.05 : 0.9) * U, ov = (lv === 0 ? 0.6 : 0.42) * U, safe = []; let cur = rndi(-1, 1), old = cur, k0 = -1, two = 0;
  for (let r = 0; r < rows; r++) {
    const d = (r + 0.5) * 1.5, k = Math.floor((d - 0.5 * U) / Ls); if (k !== k0 && k >= 0) { k0 = k; old = cur; cur = cur === 0 ? pick([-1, 1]) : lv > 1 && k % 2 ? 0 : 0; two = lv === 0 ? (cur === 0 ? pick([-1, 1]) : 0) : cur; }
    const m = {}; if (d < 0.5 * U || d > n * 3 - 0.45 * U) m[-1] = m[0] = m[1] = 1; else { m[cur] = 1; if (lv === 0) m[two] = 1; if (d - 0.5 * U - k * Ls < ov) m[old] = 1; } safe.push(m); if (r % 1 === 0 && m[cur] && !(d < 0.4 * U)) addCoin(cur, z1 + d, 0.7);
  }
  for (const l of [-1, 0, 1]) { let a = -1; for (let r = 0; r <= rows; r++) { const un = r < rows && !safe[r][l]; if (un && a < 0) a = r; if (!un && a >= 0) { pit46(l, z1 + a * 1.5, z1 + r * 1.5, th); a = -1; } } }
  const ob = poolGet('kp46:' + th, () => { const g = new THREE.Group(), m = new THREE.InstancedMesh(cached('kp:' + th).lit, MAT.vc, 260); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.renderOrder = -2; g.add(m); g.userData.m = m; return g; });
  const N = rows * 3, C = []; for (let r = 0; r < rows; r++) for (const l of [-1, 0, 1]) C.push({ z: (r + 0.5) * 1.5, l, safe: !!safe[r][l], j: hash(r * 7 + l * 31 + Math.round(z0)), s: 0, y: 0, v: 0, rx: 0, rz: 0, wx: 0, wz: 0 }); ob.userData.m.count = Math.min(260, N); const st = { t: time, cr: 0 };
  dzPut(ob, z1, z2 + 30, () => {
    const dt = clamp(time - st.t, 0, 0.05), m = ob.userData.m, run = STATE === 'run'; st.t = time;
    C.forEach((c, i) => {
      if (i >= 260) return; const ah = z1 + c.z - dist, near = c.safe ? -0.9 - c.j * 0.7 : (lv ? 1.75 : 2.1) * U - c.j * 3; let sh = 0;
      if (c.s === 0) { if (run && ah < near) { c.s = 1; c.v = rnd(0, 0.8); c.wx = rnd(-3, 3); c.wz = rnd(-2, 2); if (time - st.cr > 0.12) { st.cr = time; sfx(c.safe ? 'creak' : 'crack'); if (!c.safe) addShake(1.2); } for (let q = 0; q < 2; q++) addPart(laneX(c.l) + rnd(-1, 1), 0.1, z1 + c.z, rnd(-1.5, 1.5), rnd(1, 3), rnd(-1, 1), 0.6, pick([0x9a7048, 0x5c402a, 0xc8a878]), rnd(0.06, 0.14), -14); } else if (!c.safe && ah < near + 0.7 * U) sh = 0.05; }
      if (c.s === 1) { c.v -= 24 * dt; c.y += c.v * dt; c.rx += c.wx * dt; c.rz += c.wz * dt; if (c.y < -16) c.s = 2; }
      _cp.set(laneX(c.l), c.s === 2 ? -80 : c.y + 0.085 + (sh ? Math.sin(time * 47 + i * 2.1) * sh : 0), -c.z); _cq.setFromEuler(_eu46.set(c.rx + (sh ? Math.sin(time * 39 + i) * 0.05 : 0), 0, c.rz)); m.setMatrixAt(i, _cm.compose(_cp, _cq, _one46));
    }); m.instanceMatrix.needsUpdate = true;
  });
  const rl = poolGet('kr46:' + th + ':' + n, () => { const g = new THREE.Group(), K = cached('kr:' + th); for (const [c, mat] of [['lit', MAT.vc], ['glow', MAT.glow]]) if (K[c]) { const P = []; for (let i = 0; i < n; i++) P.push([K[c], -i * 3, false]); const m = new THREE.Mesh(blJoin(P, c === 'glow' ? 1 : 0), mat); m.castShadow = c === 'lit'; g.add(m); } return g; }); dzPut(rl, z1, z2 + 1);
  return z2 + 0.8 * U;
}
const _eu46 = new THREE.Euler(), _one46 = new THREE.Vector3(1, 1, 1);

/* ---- ZİP: the bridge is gone; a line runs down over the gap (the rope road of V15, shorter, with a reason) ---- */
function zip46(z0, th, U, lv) {
  const zG = z0 + 1.7 * U, n = lv ? 3 : 2, zE = zG + 18 + n * 24, P = (z, key, mk) => GATES.push({ z, rope: true, obj: poolGet(key, () => makeModel(cached(key, mk))) }); dzTrail(0, zG - 1.2 * U, zG - 2);
  Object.assign(ROPE, { ph: 'wait', zG, z1: zE + 6, zE, U, th, t: 0, w: Math.max(ROPE.w, Math.floor(z0 / WORLD_LEN)), sw: 0 });
  P(zG - 6, 'ropeStake:' + th, () => ropeStake(th)); P(zG + 6, 'rope:' + th + ':0', () => ropeSeg(th, 0)); for (let i = 0; i < n; i++) P(zG + 30 + i * 24, 'rope:' + th + ':1', () => ropeSeg(th, 1)); P(zE + 12, 'rope:' + th + ':2', () => ropeSeg(th, 2)); P(zE + 24, 'ropeStake:' + th, () => ropeStake(th)); ropeMat46();
  for (const z of [zG + 18, zE]) dzPut(poolGet('hg46:' + th, () => makeModel(cached('hg:' + th), true)), z, z + 4); 
  const k = Math.floor((zE - zG - 4) / 3), z1 = zG + 2.5, z2 = chasm46(z1, k, th); for (const l of [-1, 0, 1]) pit46(l, z1, z2, th); return zE + 1.4 * U;
}

/* the ropes: what lies behind him is not drawn, so nothing crosses the picture between the camera and him */
let RPM46 = null; const RPD46 = { value: 6 };
function ropeMat46() {
  if (!RPM46) { const b = MAT.vc, m = b.clone(); m.onBeforeCompile = function (sh, r) { b.onBeforeCompile.call(m, sh, r); sh.uniforms.uRp46 = RPD46; sh.fragmentShader = 'uniform float uRp46;\n' + sh.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/, (q) => q + ' if (gl_FragCoord.w > 1.0 / uRp46) discard; '); }; m.customProgramCacheKey = () => 'rp46'; RPM46 = m; }
  for (const g of GATES) if (g.rope && g.obj) g.obj.traverse((o) => { if (o.isMesh && o.material === MAT.vc) o.material = RPM46; });
}
{ const f = ropePlan; ropePlan = function (z0, nb) { const r = f(z0, nb); if (r) { ropeMat46(); for (const z of [ROPE.zG + 18, ROPE.zE]) dzPut(poolGet('hg46:' + ROPE.th, () => makeModel(cached('hg:' + ROPE.th), true)), z, z + 4); } return r; }; }

/* ---- the plan: which piece, where, how hard ---- */
const DZF = { halat: halat46, davul: davul46, agac: agac46, kaya: kaya46, kopru: kopru46, zip: zip46 }, DZL = { halat: 3.6, davul: 5.2, agac: 6.2, kaya: 8, kopru: 7.6, zip: 7 };
function dzOk(z0, len, nb, th) {
  if (!BLM['uc:m' + th] || !stpQuiet(z0 - 10, len + 30) || AYR.on || GZ.on || CTW.on || (typeof COR !== 'undefined' && COR.on) || (typeof FK !== 'undefined' && FK.on && FK.z > z0 - 60 && FK.z < z0 + len + 30) || MEY.on || KMP.on || FIN.ph === 'win' || ROPE.ph !== 'off' || hasPU('jetpack') || SP.rhyEnd != null && SP.rhyEnd > z0) return false;
  return Math.max(...SP.busy) <= z0 + 4 && themeAt(z0) === th && themeAt(z0 + len + 25) === th && z0 + len < nb - 70;
}
function dzPlan(z0, nb) {
  if (STATE === 'menu' || !(speed > 0) && !stpOn()) return false; const th = themeAt(z0 + 5), U = Math.max(15, speedFor(z0) || 15), st = stpOn() && STORY.part < STP_N; let k, lv;
  if (stpOn() && !st) return false;
  if (st) {
    const o = z0 - STP.zs; if (DZ.n >= 3 || o < 120 || z0 < DZ.zN) return false; const fk = FK.done.has(STORY.ch * 6 + STORY.part);
    if (!fk && o > 255 && o < 360) return false; if (STP.campZ && !STP.camp && z0 > STP.campZ - 150 && z0 < STP.campZ + 60) return false;
    k = DZ.t || (STORY.ch === 0 ? DZ0[STORY.part][DZ.n] : dzPick()); lv = Math.min(2, (dzN(k) > 0 ? 1 : 0) + (STORY.ch > 1 && dzN(k) > 2 ? 1 : 0)); if (STORY.ch === 0) lv = Math.min(lv, 1);
    if (z0 + DZL[k] * U + 20 > STP.ze - 40) return false;
  } else { if (z0 < DZ.zN) return false; k = DZ.t || dzPick(); lv = Math.min(2, tierFor(z0)); if (!stOn() && dzN(k) === 0) lv = 0; }
  if (!dzOk(z0, DZL[k] * U + 10, nb, th)) { if (!st) DZ.zN = z0 + 20; return false; }
  dzLay(k, z0, th, U, lv, st); return true;
}
function dzPick() { const L = Object.keys(DZF).filter((k) => !DZ.last.slice(-3).includes(k)); return pick(L); }
function dzLay(k, z0, th, U, lv, st) {
  DZ.last.push(k); if (DZ.last.length > 6) DZ.last.shift(); DZ.n++; const zE = DZF[k](z0, th, U, lv); for (let i = 0; i < 3; i++) SP.busy[i] = Math.max(SP.busy[i], zE - 0.4 * U); SP.cursor = zE; SP.minNext = Math.max(SP.minNext || 0, zE); SP.rhyEnd = null; SP.rhyAt = null;
  DZ.zN = zE + (st ? 90 : 230 + Math.random() * 140); DZ.A.push({ t: dzTick, k, z0, zE, U, s: 0 }); if (st) for (let i = 0; i < 3; i++) if (!STP.laid[i] && STP.tz[i] < zE) STP.tz[i] = zE + 6 + i * 4;
  if (typeof MEM41 === 'object') MEM41.bigZ = Math.max(MEM41.bigZ, zE + 60);
}
function dzTick(a) {   // the one line of advice the first two times; afterwards the road speaks for itself
  if (a.s === 0 && dist > a.z0 - 0.2 * a.U) { a.s = 1; if (dzN(a.k) < 2) floatText(DZT[a.k], W / 2, H * 0.30, 1, 2.6); }
  if (dist > a.zE - 0.3 * a.U) { if (!PL.dead) { SAVE.dz46[a.k] = dzN(a.k) + 1; score += 400 * mult(); } return false; } return true;
}
{ const f = tgPlan; tgPlan = function (z0, nb) { return f(z0, nb) || dzPlan(z0, nb); }; }
{ const f = resetSpawner; resetSpawner = function (z0) { dzClear(); f(z0); DZ.zN = z0 + 120; }; }
{ const f = updateMovers; updateMovers = function (dt) { f(dt); DZ.A = DZ.A.filter((a) => a.t(a, dt)); dzOver(dt); }; }
{ const f = syncEntities; syncEntities = function () {
  f(); for (let i = DZ.L.length - 1; i >= 0; i--) { const s = DZ.L[i]; if (s.end < dist - 14) { dzDrop(s); DZ.L.splice(i, 1); continue; } s.obj.visible = true; s.obj.position.z = zOf(s.z); if (s.f) s.f(s); }
  for (const o of OBS) { if (o.ky && o.obj) { const v = o.ky.lane !== null && !(o.z1 < dist - 9); o.obj.visible = v; if (v) { o.obj.position.set(laneX(o.lane), 1.18 + Math.abs(Math.sin(o.ky.z * 0.9)) * 0.06, zOf(o.ky.z)); o.obj.userData.m.rotation.x = -o.ky.z / 1.24; } } else if (o.kind === 'davul46' && o.obj) { if (o.t46 !== undefined) { o.t46 += frameDt || 1 / 60; const k = Math.exp(-o.t46 * 7) * Math.sin(o.t46 * 38); o.obj.scale.set(1 + 0.12 * k, 1 - 0.34 * k, 1 + 0.12 * k); } else o.obj.scale.y = 1 + 0.03 * Math.sin(time * 6); } }
  dzMark(); if (ROPE.ph === 'carry' && RIG) RPD46.value = Math.max(2, _cp.copy(RIG.root.position).applyMatrix4(camera.matrixWorldInverse).z * -1 - 0.7); else RPD46.value = 2;
}; }
// saved from a fall (shield, talisman): he is carried to the far side, however wide it is
function dzOver(dt) {
  if (PL.dead || SW6.on || hasPU('jetpack')) return; const p = OBS.find((o) => o.kind === 'ucurum' && !o.gone && o.lane === PL.lane && dist > o.z1 - 0.2 && dist < o.z2); if (!p || !(PL.inv > 0)) return;
  if (PL.inv < 0.25) PL.inv = 0.25; if (PL.y < 0.4 && PL.vy <= 0) { PL.y = Math.max(PL.y, 0.1); PL.vy = 9; PL.air = true; sfx('whoosh'); sparks(PL.x, 0.2, dist, 10, PCS46, 3, 0.5, 0.08, 1.5); }
}
// the lane the boulder comes down: a crimson glow that runs along the ground from behind him
let MRK46 = null;
function dzMark() {
  const x = DZ.x && STATE === 'run' ? DZ.x : null; if (!x && !MRK46) return;
  if (!MRK46) { const g = new THREE.PlaneGeometry(2.3, 26, 1, 13); g.rotateX(-PI / 2); g.translate(0, 0.05, -9); const P = g.attributes.position, c = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) { const u = clamp((P.getZ(i) + 22) / 26, 0, 1); c[i * 4] = 0.80; c[i * 4 + 1] = 0.04; c[i * 4 + 2] = 0.07; c[i * 4 + 3] = u * u * 0.8; } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); MRK46 = new THREE.Mesh(g, curveMat(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }))); MRK46.renderOrder = 1; MRK46.frustumCulled = false; scene.add(MRK46); }
  MRK46.visible = !!x; if (x) { MRK46.position.set(laneX(x.l), 0, 0); MRK46.material.opacity = clamp(x.t * 1.4, 0, 1) * (0.78 + 0.22 * Math.sin(time * 14)); }
}
{ const f = HVY46w; HVY46w = (o) => !!o && (o.kind === 'kaya46' || o.kind === 'set46' || o.kind === 'govde46' || f(o)); }
