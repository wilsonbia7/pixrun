/* ===================== V39 · YOLDA HAYAT =====================
   The road is not empty any more. Three big events join each land's list, each with its own moves: SÜRÜ (the land's own animals cross
   it: deer, buffalo, wild rams, camels), DEV (a giant steps over the road: a shadow grows, a foot comes down; his club sweeps at head
   height) and AKINCI (riders gallop beside the runner, plant javelins in his lane, charge him head on: they can be struck down).
   ÇOR, the sack thief, is a small event: he runs ahead dropping gold, whoever catches him takes the sack. Ravens sit on the road and
   burst up before the runner. Every blow is locked to the runner's arrival like the older traps; lanes come from the land's stream.
   ASSET SLOT (yolda hayat): art/life.py lf_* models. */
const lvp = (k, sh) => makeModel(cached('lf_' + k), sh !== false, MAT.vcOb);
const lvJ = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const LV_KIND = ['g', 'm', 'k', 'g', 'm', 'k', 'g', 'd', 'k'];   // the animal of each land
const LV_BEAST = {   // scale, neck and head pivots, tail, hip half-width
  g: { sc: 1.2, n: [1.12, -0.6], h: [0.56, -0.34], t: [1.12, 0.92], w: 0.12, z: 0.56, cry: 'GEYİKLER GEÇİYOR!', hint: 'GEYİK' },
  m: { sc: 1.22, n: [1.16, -0.7], h: [0.06, -0.34], t: [1.16, 0.98], w: 0.2, z: 0.6, cry: 'MANDALAR GELİYOR!', hint: 'MANDA' },
  k: { sc: 1.12, n: [1.12, -0.54], h: [0.34, -0.26], t: [1.12, 0.84], w: 0.14, z: 0.5, cry: 'YABAN KOÇLARI GEÇİYOR!', hint: 'KOÇ' },
  d: { sc: 1.42, n: [1.1, -0.62], h: [0.72, -0.66], t: [1.14, 0.94], w: 0.15, z: 0.58, cry: 'DEVELER GEÇİYOR!', hint: 'DEVE' } };
function lvBeast(s) {
  const B = LV_BEAST[s], root = new THREE.Group(), R = { root, s }, flip = lvJ(root, 0, 0, 0); flip.rotation.y = PI;
  R.sc = lvJ(flip, 0, 0, 0); R.sc.scale.setScalar(B.sc); R.body = lvJ(R.sc, 0, 0, 0); R.body.add(lvp(s + 'b'));
  R.neck = lvJ(R.body, 0, B.n[0], B.n[1]); R.neck.add(lvp(s + 'n')); R.head = lvJ(R.neck, 0, B.h[0], B.h[1]); R.head.add(lvp(s + 'h')); R.tail = lvJ(R.body, 0, B.t[0], B.t[1]); R.tail.add(lvp(s + 't')); R.legs = [];
  for (const [n, x, z, front] of [['lf', -1, -1, 1], ['rf', 1, -1, 1], ['lh', -1, 1, 0], ['rh', 1, 1, 0]]) {
    const u = lvJ(R.body, x * B.w, 0.95, z * B.z); u.add(lvp(s + (front ? 'f' : 'r'))); const l = lvJ(u, 0, front ? -0.42 : -0.44, front ? 0 : 0.04); l.add(lvp(s + 'l')); R[n] = u; u.userData.low = l; u.userData.front = front; R.legs.push(u);
  }
  return R;
}
function lvPose(R, ph, air) {   // each one runs its own way: the deer bounds, the buffalo pounds with a low head, the camel rocks
  const s = R.s; horsePose(R, ph / (PI * 2), air, 0); const g = 1 - air, sw = Math.sin(ph);
  R.body.position.y = Math.abs(sw) * (s === 'g' ? 0.16 : s === 'm' ? 0.05 : 0.1) * g; R.body.rotation.x = sw * (s === 'm' ? 0.04 : 0.07) * g; R.body.rotation.z = s === 'd' ? Math.sin(ph * 0.5) * 0.06 : 0;
  R.neck.rotation.x = (s === 'm' ? -0.18 : 0.04) + Math.sin(ph + 0.6) * (s === 'd' ? 0.16 : 0.1) * g - air * 0.2; R.head.rotation.x = (s === 'm' ? -0.25 : 0) + Math.sin(ph + 1.2) * 0.08 * g; R.tail.rotation.x = s === 'm' || s === 'd' ? -0.4 + Math.sin(ph * 2) * 0.2 : 0.5 + sw * 0.2;
}
Object.assign(OBK, {
  lf_herd: { t: 'wall', h1: 2.2, d: 1.6, hw: 1.0, nofit: true }, lf_leap: { t: 'high', h0: 1.15, h1: 2.6, d: 1.4, hw: 1.3, nofit: true }, lf_foot: { t: 'wall', h1: 6, d: 2.6, hw: 1.0, nofit: true }, lf_club: { t: 'high', h0: 1.15, h1: 2.9, d: 1.2, hw: 1.3, nofit: true },
  lf_jav: { t: 'low', h1: 0.95, d: 0.7, hw: 1.0, nofit: true }, mn_rider: { t: 'wall', h1: 2.6, d: 2.2, hw: 0.85, nofit: true },
  lf_herdvis: { t: 'deco', h1: 0, d: 1.6, hw: 0, nofit: true }, lf_leapvis: { t: 'deco', h1: 0, d: 1.4, hw: 0, nofit: true }, lf_footvis: { t: 'deco', h1: 0, d: 2.6, hw: 0, nofit: true }, lf_clubvis: { t: 'deco', h1: 0, d: 1.2, hw: 0, nofit: true } });
['lf_herd', 'lf_leap', 'lf_foot', 'lf_club'].forEach((k) => TRAP_NONE.add(k));
Object.assign(TRAP_HINT, { lf_herd: '↔ SÜRÜYE YOL VER', lf_leap: '↓ ALTLARINDAN KAY', lf_foot: '↔ GÖLGEDEN ÇIK', lf_club: '↓ TOKMAĞIN ALTINDAN KAY', lf_jav: '↑ CİRİTLERDEN ATLA', mn_rider: '↔ AKINCIDAN KAÇ · YA DA VUR' });

/* ---- the herd: each animal over its lane at the moment of arrival */
const lvHerd = (n) => () => { const g = new THREE.Group(); g.userData.sets = {}; g.userData.n = n; return g; };
TRAP_OBJ.lf_herdvis = lvHerd(2); TRAP_OBJ.lf_leapvis = lvHerd(3);
function lvSet(o) { const U = o.obj.userData, s = LV_KIND[o.theme] || 'g'; if (U.sets[s] === undefined) { U.sets[s] = []; for (let i = 0; i < U.n; i++) { const R = lvBeast(s); U.sets[s].push(R); o.obj.add(R.root); } } for (const k in U.sets) if (k !== s) for (const R of U.sets[k]) R.root.visible = false; return U.sets[s]; }
TRAP_AN.lf_herdvis = (o, a) => {
  const t = o.tr, s = t.s, zc = (o.z1 + o.z2) / 2, show = a < 60 && a > -30, H = lvSet(o);
  H.forEach((R, i) => {
    const on = show && i < t.L.length; R.root.visible = on; if (!on) return; const x = laneX(t.L[i]) + s * a * (R.s === 'm' ? 0.36 : 0.44);
    R.root.position.set(x - laneX(o.lane), 0, i ? 0.6 : -0.4); R.root.rotation.y = -s * PI / 2; lvPose(R, time * (R.s === 'm' ? 10 : R.s === 'd' ? 8.5 : 12) + i * 1.9 + o.z1, 0); if (Math.abs(x) < ROAD_HALF + 8) yhDust(x, zc, s);
  });
  if (!t.cry && a < 40) { t.cry = true; sfx('gallop'); }
};
TRAP_AN.lf_leapvis = (o, a) => {
  const t = o.tr, s = t.s, zc = (o.z1 + o.z2) / 2, show = a < 60 && a > -30, H = lvSet(o);
  H.forEach((R, i) => {
    R.root.visible = show; if (!show) return; const x = laneX(i - 1) + s * a * 0.42 + (i - 1) * s * 0.5, d = (Math.abs(x) - (ROAD_HALF + 1.5)) / 3, air = clamp(1 - d, 0, 1), e = smooth(air);
    R.root.position.set(x - laneX(o.lane), e * 0.72, (i - 1) * 0.35); R.root.rotation.set(0, -s * PI / 2, 0); lvPose(R, time * 12 + i * 1.3, e); R.body.rotation.x = (x * s > 0 ? 1 : -1) * 0.24 * e * (air < 1 ? 1 : 0.4); if (air < 0.05) yhDust(x, zc, s);
  });
  if (!t.cry && a < 34) { t.cry = true; sfx('gallop'); }
};
function lvMark(l, zt, th, aI) { const m = trapAdd('cr_markvis', l, zt, th); m.tr = { aI }; return m; }
const LV_HERD = {
  id: 'suru', intro: '', outro: 'SÜRÜ DAĞILDI', cry() { sfx('gallop'); sfx('rumble'); },
  sched(th) { const heavy = 'md'.includes(LV_KIND[th]); return heavy ? [['one', 3.2], ['one', 4.6], ['herd', 6.4], ['one', 8.2], ['herd', 10]] : [['herd', 3.2], ['leap', 5.2], ['one', 7.0], ['leap', 8.7], ['herd', 10.5]]; },
  place(k, zt, th) {
    const s = chance(0.5) ? 1 : -1; if (k === 'leap') { const v = trapAdd('lf_leapvis', 0, zt, th); v.tr = { s }; for (const l of [-1, 0, 1]) trapAdd('lf_leap', l, zt, th, { vis: v }); return rndi(-1, 1); }
    const L = k === 'one' ? [rndi(-1, 1)] : [s, 0], v = trapAdd('lf_herdvis', 0, zt, th); v.tr = { s, L }; for (const l of L) { lvMark(l, zt, th, 2); trapAdd('lf_herd', l, zt, th, { vis: v }); } return pick([-1, 0, 1].filter((l) => !L.includes(l)));
  },
  step(k) { if (Math.random() < 2 * k * FR) { const s = chance(0.5) ? 1 : -1; addPart(s * rnd(ROAD_HALF + 2, ROAD_HALF + 14), rnd(0.3, 2), dist + rnd(10, 60), -s * rnd(0.5, 2), rnd(0.2, 1), 0, rnd(1.2, 2.2), pick([0xa49a84, 0x8a8270, 0xc0b49a]), rnd(0.25, 0.5), 0.15); } if (Math.random() < 0.01 * k * FR) { addShake(1); sfx('gallop'); } } };

/* ---- the giant: his feet come down where the shadow grows, his club sweeps over the road */
const LV_GI = ['a', 'a', 'a', 'c', 'b', 'b', 'c', 'a', 'c'];
const lvGi = () => { const g = new THREE.Group(); g.userData.v = {}; return g; };
TRAP_OBJ.lf_footvis = lvGi; TRAP_OBJ.lf_clubvis = lvGi;
function lvVar(o, mk) { const U = o.obj.userData, k = LV_GI[o.theme] || 'a'; if (!U.v[k]) { U.v[k] = mk(k); o.obj.add(U.v[k].g); } for (const q in U.v) U.v[q].g.visible = q === k; return U.v[k]; }
function lvStomp(x, wz, big) {
  addShake(big ? 6 : 4); kickCam(0.6); sfx('boulder'); sfx('thump'); buzz(30); const C = RFX_E.dust;
  rfx('burst', x, 0, wz + 0.9, 5.2, 3.6, 0.5, 'dust', { up: 1 }); rfx('burst', x - 1.7, 0, wz + 0.6, 3, 2.2, 0.55, 'dust', { up: 1, back: 0.05 }); rfx('burst', x + 1.7, 0, wz + 0.6, 3, 2.2, 0.55, 'dust', { up: 1, back: 0.05 });
  for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28; addPart(x + Math.cos(a) * 1.2, 0.2, wz + Math.sin(a) * 1.3, Math.cos(a) * rnd(3, 7), rnd(2, 6), Math.sin(a) * rnd(3, 6), rnd(0.5, 1), pick(C), rnd(0.14, 0.32), -14); }
}
TRAP_AN.lf_footvis = (o, a) => {
  const t = o.tr, V = lvVar(o, (k) => { const g = new THREE.Group(); g.add(lvp('v' + k)); return { g }; }), g = V.g, up = a - t.aI, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2; g.visible = up < 20 && a > -9; if (!g.visible) return;
  const n = clamp(up / 15, 0, 1), y = a < -0.4 ? Math.min(16, Math.pow(-a - 0.4, 1.35) * 2.4) : 14 * n * n * (3 - 2 * n); g.position.set((t.f || 1) * 0.12 * y, y, -0.35 * y); g.rotation.set(0.05 * Math.min(4, y), 0, (t.f || 1) * -0.02 * Math.min(6, y)); g.scale.setScalar(1.06);
  if (!t.hit && up <= 0) { t.hit = 1; lvStomp(x, zc, true); }
};
TRAP_AN.lf_clubvis = (o, a) => {
  const t = o.tr, V = lvVar(o, (k) => { const g = new THREE.Group(), piv = lvJ(g, 0, 2.18, 0), c = lvJ(piv, 0, 0, 0), m = lvp('vk'); m.position.x = -4.6; c.add(m); c.add(lvp('h' + k)); return { g, piv }; }), s = t.s, g = V.g; g.visible = a < t.aS + 26 && a > -5; if (!g.visible) return;
  const e = smooth(clamp((t.aS + 15 - a) / 15, 0, 1)); g.position.x = s * 6.0; g.scale.x = s; V.piv.rotation.y = -(PI / 2) * (1 - e) * 0.94; V.piv.position.y = 2.18 + (1 - e) * 1.6 + (a < -0.8 ? (-a - 0.8) * 2.2 : 0) + (e >= 1 ? 0.05 * Math.sin(time * 9) : 0);
  if (!t.hit && e >= 1) { t.hit = 1; addShake(3); sfx('whoosh'); sfx('thump'); for (let i = 0; i < 12; i++) addPart(rnd(-4, 4), rnd(1.6, 2.6), (o.z1 + o.z2) / 2, -s * rnd(3, 8), rnd(-1, 2), rnd(-1, 1), 0.6, pick([0x6a8a38, 0x8a6a44, 0xc8b090]), 0.16, -5); }
};
const LV_GIANT = {
  id: 'dev', intro: 'DEV GEÇİYOR!', outro: 'DEV UZAKLAŞTI', cry() { sfx('rumble'); sfx('boulder'); }, foot: 1,
  sched() { return [['foot', 3.4], ['foot', 4.9], ['club', 6.7], ['two', 8.6], ['foot', 10.1], ['club', 11.8]]; },
  place(k, zt, th, U) {
    if (k === 'club') { const s = chance(0.5) ? 1 : -1, v = trapAdd('lf_clubvis', 0, zt, th); v.tr = { s, aS: Math.max(16, U * 0.7) }; for (const l of [-1, 0, 1]) trapAdd('lf_club', l, zt, th, { vis: v }); return rndi(-1, 1); }
    const op = k === 'two' ? rndi(-1, 1) : null, L = k === 'two' ? [-1, 0, 1].filter((l) => l !== op) : [pick([-1, 0, 1].filter((l) => l !== this.last))], aI = Math.max(15, U * 0.7); this.last = L[0];
    L.forEach((l, i) => { lvMark(l, zt, th, aI); const v = trapAdd('lf_footvis', l, zt, th); v.tr = { aI: aI + i * 4, f: l || (i ? 1 : -1) }; trapAdd('lf_foot', l, zt, th, { vis: v }); }); return op != null ? op : pick([-1, 0, 1].filter((l) => !L.includes(l)));
  },
  step(k, dt) { this.t = (this.t || 0) - dt; if (this.t < 0 && k > 0.5) { this.t = 1.15; addShake(1.6); sfx('thump'); } } };

/* ---- the riders: two of them beside the road, javelins planted in the lane, a third comes head on */
const LVR = { L: [], sp: null };
function lvRider(v) {
  const R = yvWildHorse(v); R.root.userData.R = R; R.body.add(lvp('at')); R.man = lvJ(R.body, 0, 1.47, 0.02); R.man.add(lvp('ab')); R.mh = lvJ(R.man, 0, 0.72, -0.02); R.mh.add(lvp('ah')); R.arm = lvJ(R.man, 0.25, 0.6, 0); R.arm.add(lvp('aa')); return R;
}
function lvRidePose(R, ph, lean, arm) { yhPose(R, ph, 0); const b = Math.sin(ph + 0.5); R.man.position.y = 1.47 + Math.max(0, b) * 0.07; R.man.rotation.set(-0.16 - lean * 0.3 + b * 0.05, 0, 0); R.mh.rotation.set(0.14 - b * 0.04, 0, 0); R.arm.rotation.set(arm, 0, 0); }
TRAP_OBJ.mn_rider = () => { const g = new THREE.Group(), R = lvRider(2); g.add(R.root); g.userData.R = R; return g; };
TRAP_AN.mn_rider = (o, a) => {
  if (!o.obj) return; const R = o.obj.userData.R, t = o.tr, sh = a < 62 && a > -12; R.root.visible = sh; if (!sh) return; const ah = Math.max(0, a - 7) * 0.8 + (a < 0 ? a * 0.8 : 0);
  R.root.position.set(Math.sin(time * 5) * 0.06, 0, -ah); R.root.rotation.y = 0; lvRidePose(R, time * 12 + o.z1, smooth(clamp((26 - a) / 16, 0, 1)), -0.12 + 0.05 * Math.sin(time * 12)); yhDust(laneX(o.lane), (o.z1 + o.z2) / 2 + ah, 0);
  if (!t.cry && a < 34) { t.cry = 1; sfx('neigh'); sfx('gallop'); }
};
TRAP_OBJ.lf_jav = () => { const g = new THREE.Group(), m = lvp('as'), f = new THREE.Group(); g.add(m, f); g.userData.m = m; g.userData.f = f; for (let i = 0; i < 3; i++) { const q = litObj('lf:spear', (b) => b.cyl(6, 0x7a5030, 0, 0, 0, 0.03, 1.5, PI / 2, 0, 0).cone(6, 0xc8ccd8, 0, 0, -0.86, 0.06, 0.3, -PI / 2, 0, 0).sph(0xc4202c, 0, 0, -0.68, 0.06, 0.06, 0.09), false); f.add(q); } return g; };
TRAP_AN.lf_jav = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, t = o.tr, aI = t.aI || 14, n = clamp(1 - (a - aI) / (t.fl || 12), 0, 1), land = a <= aI, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2; U.m.visible = land; U.f.visible = !land && n > 0;
  if (U.f.visible) { if (!t.p) { const R = LVR.L[t.r || 0], on = R && R.R.root.visible; t.p = [on ? R.x : (t.r ? 1 : -1) * 5.6, 2.4, on ? R.z : dist + 9]; if (R) R.arm = 1; sfx('whoosh'); } U.f.children.forEach((q, i) => { const X = lerp(t.p[0], x + (i - 1) * 0.62, n), Y = lerp(t.p[1], 0.4, n) + Math.sin(n * PI) * 2.4, Z = lerp(t.p[2], zc, n), n2 = Math.min(1, n + 0.04), Y2 = lerp(t.p[1], 0.4, n2) + Math.sin(n2 * PI) * 2.4; q.position.set(X - x, Y, zOf(Z) - o.obj.position.z); q.lookAt(q.getWorldPosition(_lv1).add(_lv2.set((t.p[0] - x) * 0.04, -(Y2 - Y), (Z < zc ? 1 : -1) * Math.abs(t.p[2] - zc) * 0.04))); }); }
  if (land && !t.hit) { t.hit = 1; t.k = 1; addShake(2); sfx('split'); rfx('burst', x, 0, zc, 2.4, 1.7, 0.36, 'dust', { up: 1 }); }
  if (land) { t.k = Math.max(0, (t.k || 0) - 0.06 * FR); U.m.rotation.x = Math.sin(time * 40) * 0.07 * t.k; }
};
const _lv1 = new THREE.Vector3(), _lv2 = new THREE.Vector3();
const LV_RAID = {
  id: 'akin', intro: 'AKINCILAR!', outro: 'AKINCILAR ÇEKİLDİ', cry() { sfx('horn'); sfx('gallop'); sfx('neigh'); },
  sched() { return [['jav', 3.6], ['jav', 4.9], ['ride', 6.5], ['two', 8.2], ['ride', 9.8], ['jav', 11.0], ['ride', 12.4]]; },
  place(k, zt, th, U) {
    if (k === 'ride') { const l = pick([-1, 0, 1].filter((q) => q !== this.last)); this.last = l; lvMark(l, zt, th, 3); const o = trapAdd('mn_rider', l, zt, th); o.tr = { aI: 3, s: l || 1 }; return pick([-1, 0, 1].filter((q) => q !== l)); }
    const op = k === 'two' ? rndi(-1, 1) : null, L = k === 'two' ? [-1, 0, 1].filter((l) => l !== op) : [rndi(-1, 1)], aI = Math.max(14, U * 0.8); L.forEach((l) => { lvMark(l, zt, th, aI); const o = trapAdd('lf_jav', l, zt, th); o.tr = { aI, fl: U * 0.55, r: l > 0 || (!l && chance(0.5)) ? 1 : 0 }; });
    return op != null ? op : L[0];
  },
  step(k, dt) {
    if (!LVR.L.length) for (let i = 0; i < 2; i++) { const R = lvRider(i); R.root.scale.setScalar(1.12); scene.add(R.root); LVR.L.push({ R, x: 0, z: 0, t: 0, a: 0, arm: 0 }); }
    const live = BIO.on && BIO.E === LV_RAID, u = clamp((dist - BIO.zA) / 30, 0, 1), out = live ? smooth(clamp((dist - (BIO.zB - 46)) / 46, 0, 1)) : 1;
    LVR.L.forEach((r, i) => {
      const s = i ? 1 : -1, R = r.R; r.t += dt; if (r.arm) { r.a = 1; r.arm = 0; } r.a = Math.max(0, r.a - dt * 1.7); r.x = s * (5.0 + 0.35 * Math.sin(r.t * 0.9 + i) + out * 9); r.z = dist + lerp(-14, 6.8 + i * 1.6 + 1.5 * Math.sin(r.t * 0.7 + i * 2), smooth(u)) + out * 14; R.root.visible = out < 1 && k > 0.02; if (!R.root.visible) return;
      R.root.position.set(r.x, 0, zOf(r.z)); R.root.rotation.y = PI + s * (-0.06 - out * 0.7); const th = r.a > 0 ? (r.a > 0.72 ? lerp(-0.3, 1.5, (1 - r.a) / 0.28) : lerp(-1.0, -0.3, 1 - r.a / 0.72)) : -0.1; lvRidePose(R, time * 12.5 + i * 2.4, 0.3, th); R.man.rotation.y = s * -0.35 * (r.a > 0 ? 1 : 0.3); yhDust(r.x, r.z - 0.8, 0);
    });
    if (Math.random() < 0.012 * k * FR) sfx('gallop');
  },
  off() { for (const r of LVR.L) r.R.root.visible = false; } };

/* ---- laying an event: the older lands' own set piece laid the same way (bioPlan) */
function lvPlan(E, z0, zE) {
  if (BIO.on) return false; const w = Math.floor(z0 / WORLD_LEN), th = themeAt(z0 + 20), U = Math.max(15, speed || 14), tier = tierFor(z0); let sched = E.sched(th); const over = (S) => (S[S.length - 1][1] + 2.4) * U + 14;
  while (sched.length > 3 && z0 + over(sched) > zE) sched = sched.slice(0, -1); if (z0 + over(sched) > zE || themeAt(z0 + over(sched)) !== th) return false;
  const last = sched[sched.length - 1][1], info = []; Object.assign(BIO, { on: true, w, th, E, zA: z0 + 4, zB: z0 + 4 + over(sched), st: 0, U }); E.last = 9; if (E === LV_HERD) E.intro = LV_BEAST[LV_KIND[th]].cry;
  for (const [k, u] of sched) { const zt = BIO.zA + u * U, cl = E.place(k, zt, th, U); for (let j = 0; j < 6; j++) addCoin(cl, zt - 2.2 * U + j * 1.5, 0.7); info.push({ u, lane: null, cl }); }
  if (E !== LV_GIANT) crGapFill(BIO.zA, U, info.filter((q, i) => i < info.length - 1 ? true : true).filter((q, i, A) => !i || A[i].u - A[i - 1].u > 1.7 || i === A.length - 1), th, Math.min(tier, 1));
  crFill(BIO.zA + 0.8 * U, BIO.zA + (sched[0][1] - 2.4) * U, tier, th, null, 'mixed'); if (E === LV_RAID) for (const s of [-1, 1]) clearProps(s, BIO.zA - 20, BIO.zB + 30, 7.8);
  SP.cursor = BIO.zB + 8; for (let k = 0; k < 3; k++) SP.busy[k] = Math.max(SP.busy[k], BIO.zB); return true;
}
const LV_E = { suru: LV_HERD, dev: LV_GIANT, akin: LV_RAID };


/* ---- ÇOR: a thief with a sack; he drops gold where he runs, and he tires */
const COR = { on: false, P: [], R: null, st: 0, x: 0, cd: 0 };
function corPlan(z0, zE) {
  if (COR.on) return false; const U = Math.max(15, speed || 14), th = themeAt(z0 + 10), n = 7, L = 1.25 * U, len = n * L + 8; if (z0 + len > zE) return false;
  const lows = OB_KINDS.low[th].filter((k) => OBK[k].t === 'low' && k !== 'meteor' && k !== 'rollog'); let l = rndi(-1, 1); COR.P = [];
  for (let i = 0; i < n; i++) { const z = z0 + 6 + i * L; COR.P.push([z, l]); for (let d = 2; d < L - 3; d += 1.7) addCoin(l, z + d + 2, 0.7); if (i > 0 && i < n - 1) for (const q of [-1, 0, 1]) if (q !== l && chance(0.62)) addObs(pick(lows), q, z + L * 0.55, th); l = pick(l === 0 ? [-1, 1] : [0]); }
  Object.assign(COR, { on: true, zA: z0 + 6, zB: z0 + 6 + n * L, st: 0, t: 0, j: 0, U, x: laneX(COR.P[0][1]) }); SP.cursor = z0 + len + 6; for (let k = 0; k < 3; k++) SP.busy[k] = Math.max(SP.busy[k], z0 + len); return true;
}
function corRig() { const g = new THREE.Group(), R = { g }, f = lvJ(g, 0, 0, 0); f.scale.setScalar(1.85); R.f = f; R.b = lvJ(f, 0, 0, 0); R.b.add(lvp('cb')); R.h = lvJ(R.b, 0, 0.66, -0.12); R.h.add(lvp('ch')); R.L = [-1, 1].map((s) => { const q = lvJ(f, s * 0.09, 0.32, 0); q.add(lvp('cl')); return q; }); R.A = [-1, 1].map((s) => { const q = lvJ(R.b, s * 0.15, 0.6, -0.02); q.add(lvp('ca')); return q; }); scene.add(g); return R; }
function corEnd(won) {
  COR.st = won ? 3 : 4; COR.t = 0; const x = COR.x, wz = dist + COR.g;
  if (!won) { sfx('boing'); floatText('ÇOR KAÇTI!', W / 2, H * 0.36, 1, 1.0); return; }
  const g = 40 + 15 * Math.min(8, Math.floor(dist / 1500)); coinsRun += g; matAdd(0, 3); if (chance(0.35)) matAdd(1, 1); score += 200 * mult(); SAVE.corN = (SAVE.corN || 0) + 1; hitStop = Math.max(hitStop, 0.09); kickCam(1); buzz([18, 20, 34]); sfx('smack'); sfx('streak'); sfx('kut'); FLR.cheer = 0.001; if (typeof meta39 === 'function') meta39('cor', 1);
  rfx('star', x, 1, wz, 3, 3, 0.24, 'gold', { vz: speed }); rfx('burst', x, 0, wz, 3, 3, 0.45, 'gold', { up: 1, vz: speed * 0.7 }); bigText('ÇOR YAKALANDI!', 1.2); floatText('+' + g + ' ALTIN', W / 2, H * 0.4, 1.1, 1.2);
  for (let i = 0; i < 14; i++) COINS.push({ lane: PL.lane, z: wz, y: 0.6, taken: false, mag: 0.001 + i * 0.03, mx: x + rnd(-1.4, 1.4), my: rnd(1, 3), mz: wz + rnd(0.2, 2.5), x, yy: 0.8 }); sparks(x, 1, wz, 24, [0xffd23a, 0xffe98a, 0xffffff], 6, 0.6, 0.1, 2);
}
function corTick(dt) {
  if (!COR.on) return; const C = COR, R = C.R || (C.R = corRig()); C.t += dt; if (STATE === 'menu' || dist > C.zB + 60 || C.zA - dist > 260) { if (dist > C.zB + 60 || STATE === 'menu') C.on = false; R.g.visible = false; return; }
  let g = 0, run = 1; const u = (dist - (C.zA - 18)) / (C.zB - C.zA + 18);
  if (C.st === 0) { g = C.zA - dist; run = 0; if (g > 90) { R.g.visible = false; return; } if (g < 18) { C.st = 1; C.t = 0; bigText('HIRSIZI YAKALA!', 1.6); sfx('boing'); } }
  if (C.st === 1) {
    g = u < 0.35 ? lerp(17, 7, smooth(u / 0.35)) : lerp(7, 1.0, clamp((u - 0.35) / 0.63, 0, 1)); g += Math.sin(C.t * 1.9) * 0.9 * clamp((g - 1.5) / 4, 0, 1); let l = C.P[0][1]; for (const p of C.P) if (dist + g + 1 > p[0]) l = p[1]; C.x += (laneX(l) - C.x) * Math.min(1, dt * 7.5); const hit = STK.cd > C.cd + 0.05, same = Math.abs(PL.x - C.x) < 1.25;
    if (!PL.dead && same && (g < 1.7 || (hit && g < 7) || (DASH.t > 0 && g < 5))) corEnd(true); else if (u >= 1.02) corEnd(false);
  }
  C.cd = STK.cd; if (C.st >= 3) { g = C.g + (C.st === 3 ? dt * 14 : -dt * 2); if (C.t > 0.9) { R.g.visible = false; if (C.t > 1.2) C.on = false; return; } }
  C.g = g; const ph = time * 17, hop = run && C.st === 1 ? Math.abs(Math.sin(ph * 0.5)) * 0.16 : 0; let y = hop; if (C.st === 1) for (const o of OBS) if (o.type === 'low' && !o.gone && Math.abs(laneX(o.lane) - C.x) < 1.2) { const d = Math.abs((o.z1 + o.z2) / 2 - dist - g); if (d < 3) y = Math.max(y, 1.3 * (1 - d * d / 9)); }
  R.g.visible = true; if (C.st === 3) y = Math.sin(clamp(C.t / 0.9, 0, 1) * PI) * 3.4; const sx = C.st === 4 ? Math.sign(C.x || 1) * C.t * 9 : C.st === 3 ? STK.side * C.t * 7 : 0;
  R.g.position.set(C.x + sx, y, zOf(dist + g)); R.g.rotation.set(C.st === 3 ? C.t * -11 : 0, C.st === 0 ? PI * 0.85 + Math.sin(time * 2) * 0.3 : C.st === 4 ? -sx * 0.3 : clamp((C.x - PL.x) * 0.03, -0.3, 0.3), C.st === 3 ? C.t * 7 : 0); const k = run ? 1 : 0;
  R.L.forEach((q, i) => { q.rotation.x = Math.sin(ph + i * PI) * 1.05 * k; }); R.b.rotation.set(-0.14 * k + Math.sin(ph * 2) * 0.03 * k, 0, Math.sin(ph) * 0.1 * k); R.b.scale.y = 1 + Math.sin(ph * 2) * 0.05 * k + (k ? 0 : Math.sin(time * 5) * 0.03); R.A.forEach((q, i) => { q.rotation.set(Math.sin(ph + 1) * 0.12 * k, 0, 0); q.scale.x = i ? 1 : -1; }); const back = C.st === 1 && Math.sin(C.t * 1.7) > 0.55; R.h.rotation.y += ((back ? 2.5 : 0) - R.h.rotation.y) * Math.min(1, dt * 10); R.h.rotation.x = Math.sin(ph) * 0.06;
  if (C.st === 1 && Math.random() < 0.4 * FR) addPart(C.x + rnd(-0.2, 0.2), 1.6 + y, dist + g, rnd(-0.6, 0.6), rnd(1, 3), speed * 0.5, 0.6, 0xffd23a, 0.09, -12, true);
}

/* ---- ravens: they sit where the road is free and burst up before the runner */
const RVN = { L: [], next: 60, G: [] };
function rvnBird() { const g = new THREE.Group(), b = lvp('rb', false), W2 = [1, -1].map((s) => { const q = lvJ(g, s * 0.05, 0.25, -0.04), m = lvp('rw', false); q.add(m); q.scale.x = s; return q; }); g.add(b); g.scale.setScalar(1.45); g.visible = false; scene.add(g); return { g, W: W2, on: false }; }
function rvnTick(dt) {
  const V = RVN; if (STATE !== 'run' && STATE !== 'dying') { if (STATE === 'menu') { for (const b of V.L) { b.on = false; b.g.visible = false; } V.next = 60; } return; }
  if (dist < V.next - 400) V.next = dist + 60;
  if (dist > V.next && QUAL.idx < 4 && !(CR.on || TG.on || BIO.on || REALM.ph !== 'off')) {
    V.next = dist + rnd(90, 210); const z = dist + 74, L = [-1, 0, 1].filter((l) => !OBS.some((o) => !o.gone && o.lane === l && o.type !== 'deco' && o.z1 < z + 5 && o.z2 > z - 5));
    if (L.length) { const l = pick(L), n = rndi(3, 5); while (V.L.length < 5) V.L.push(rvnBird()); if (!V.L.some((b) => b.on)) for (let i = 0; i < n; i++) Object.assign(V.L[i], { on: true, x: laneX(l) + rnd(-0.95, 0.95), y: 0, z: z + rnd(-1.8, 1.8), t: 0, up: 0, ry: rnd(0, 6.3), ph: rnd(0, 6), d: rnd(0, 0.16), vx: rnd(4.5, 9) * (Math.random() < 0.5 ? -1 : 1), vy: rnd(4.5, 7), hop: rnd(0.4, 2) }); }
  }
  for (const b of V.L) {
    if (!b.on) continue; const a = b.z - dist; b.t += dt; if (a < -6 || b.up > 2.2) { b.on = false; b.g.visible = false; continue; } b.g.visible = true;
    if (!b.up && a < speed * (0.8 - b.d) + 2) { b.up = 0.001; if (!V.sq || time - V.sq > 1.5) { V.sq = time; sfx('caw'); } for (let i = 0; i < 3; i++) addPart(b.x, 0.4, b.z, rnd(-1, 1), rnd(1, 3), rnd(0, 3), rnd(0.8, 1.4), 0x2a2834, 0.12, -2); }
    if (b.up) { b.up += dt; b.x += b.vx * dt; b.y += b.vy * dt * Math.min(1, b.up * 5); b.z += (speed * 1.12 + 3) * dt; const f = Math.sin(b.up * 34 + b.ph); b.W.forEach((w) => { w.rotation.set(0, 0, 0.25 + f * 0.95); }); b.g.rotation.set(0.35, Math.atan2(-b.vx, -(-speed * 0.1 - 4)), 0); b.g.rotation.y = -b.vx * 0.12; }
    else { b.W.forEach((w) => { w.rotation.set(0.1, -1.15, -0.12); }); const h = Math.sin(b.t * 6 + b.ph); b.g.rotation.set(h > 0.6 ? -0.5 * (h - 0.6) * 2.5 : 0, b.ry, 0); b.y = Math.max(0, Math.sin(b.t * b.hop * 2 + b.ph) - 0.86) * 1.1; }
    b.g.position.set(b.x, b.y, zOf(b.z));
    if (b.up && camera.position.distanceToSquared(b.g.position) < 42) b.g.visible = false;   // no wing across the view
  }
}
SFX.caw = function () { for (let i = 0; i < 3; i++) tone(640 - i * 50 + rnd(-40, 40), 0.13, { when: AU.ac.currentTime + i * 0.13, type: 'sawtooth', vol: 0.035, slide: 390, attack: 0.01 }); noise(0.35, { type: 'bandpass', freq: 1500, freq2: 500, q: 0.8, vol: 0.06 }); };
let lvE = null;
function lifeTick(dt) { if (lvE && lvE !== BIO.E && lvE.off) lvE.off(); if (LVR.L.length && (STATE === 'menu' || BIO.E !== LV_RAID || (BIO.k <= 0.001))) LV_RAID.off(); lvE = BIO.E; corTick(dt); rvnTick(dt); }
