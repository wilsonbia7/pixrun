/* ===================== V39 · KÜÇÜK DÜŞMANLAR =====================
   The eight small enemies of the lands, sculpted and jointed (art/foes.py). Kinds, places, warnings and hitboxes are the old ones; the
   bodies and the way they move are new: each comes in its own way, breathes, watches the runner, raises its weapon as he nears and
   strikes as he passes. ASSET SLOT (küçük düşmanlar): fo_* and lf_w* models. */
const foP = (k, sh) => makeModel(cached('fo_' + k), sh !== false, MAT.vcOb);
LV_BEAST.w = { sc: 1.42, n: [1.04, -0.5], h: [0.18, -0.28], t: [1.08, 0.58], w: 0.12, z: 0.48 };
function foBase(o, build) { const g = new THREE.Group(), b = lvJ(g, 0, 0, 0), U = g.userData; U.b = b; build(U, b); return g; }
function foArms(U, b, k, x, y, z) { U.A = [-1, 1].map((s) => { const q = lvJ(b, s * x, y, z || 0), m = foP(k); m.scale.x = s; q.add(m); return q; }); }
const foW = (a) => smooth(clamp((17 - a) / 8, 0, 1)), foK = (a) => clamp((6.5 - a) / 3.2, 0, 1);   // the arm goes up, the blow falls
const foHit = (k) => k <= 0 ? 0 : k < 1 ? k * k * (3 - 2 * k) : 1;
function foLook(o, a) { return a < 6 && a > -9 ? clamp((PL.x - laneX(o.lane)) * 0.35, -0.9, 0.9) * clamp((8 - a) / 6, 0, 1) : 0; }
const foPart = (o, n, vy, cols, sz, g, gl) => { for (let i = 0; i < n; i++) addPart(laneX(o.lane) + rnd(-0.6, 0.6), 0.12, (o.z1 + o.z2) / 2 + rnd(-0.6, 0.6), rnd(-2.6, 2.6), rnd(vy * 0.5, vy), rnd(-1.5, 1.5), rnd(0.4, 0.8), pick(cols), rnd(sz * 0.6, sz * 1.3), g, gl); };

/* toad: leaps in from the bog, lands heavy, its throat swells; as he nears it rears and gapes */
TRAP_OBJ.mn_toad = () => foBase(0, (U, b) => { b.scale.setScalar(1.12); U.t = lvJ(b, 0, 0, 0); U.t.add(foP('tb')); U.s = lvJ(U.t, 0, 0.26, 0.42); U.s.add(foP('ts', false)); U.L = [-1, 1].map((s) => { const q = lvJ(b, s * 0.4, 0.34, -0.34), m = foP('tl'); m.scale.x = s; q.add(m); return q; }); U.F = [-1, 1].map((s) => { const q = lvJ(U.t, s * 0.36, 0.32, 0.26), m = foP('tf'); m.scale.x = s; q.add(m); return q; }); });
TRAP_AN.mn_toad = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, t = o.tr, s = t.s || 1, u = clamp((t.aI + 16 - a) / 16, 0, 1), side = s * (ROAD_HALF + 2.4 - laneX(o.lane) * s), ph = time * 4.5 + o.z1; let str = 0, sac = 0.75 + 0.35 * Math.max(0, Math.sin(ph));
  if (u <= 0) { U.b.position.set(side, -0.1, 0); U.b.rotation.set(0, -s * PI / 2, 0); }
  else if (u < 1) { str = Math.sin(u * PI); U.b.position.set(lerp(side, 0, u), str * 2.3 - 0.1 * (1 - u), 0); U.b.rotation.set(lerp(-0.7, 0.45, u) * str, lerp(-s * PI / 2, 0, smooth(u)), 0); sac = 0.5; }
  else {
    if (!t.land) { t.land = time; sfx('splash'); sfx('squish'); foPart(o, 16, 4, [SW.water2, SW.mud, 0x8ab0a0], 0.1, -9); rfx('burst', laneX(o.lane), 0, (o.z1 + o.z2) / 2, 2.4, 1.6, 0.36, [0xc8d8b0, 0x7a8a5a, 0x3a4424], { up: 1 }); }
    const l = time - t.land, sq = Math.exp(-l * 7) * Math.cos(l * 22) * 0.32, w = foW(a), k = foHit(foK(a)); U.b.position.set(0, 0, 0.35 * k); U.b.rotation.set(-0.3 * w + 0.3 * k, foLook(o, a), 0); U.t.scale.set(1 + sq * 0.7, 1 - sq + 0.03 * Math.sin(ph * 0.5), 1 + sq * 0.5); sac = Math.max(sac, 0.7 + w * 0.8 * (1 - k)); str = 0.15 * w; if (w > 0.6 && !t.cr) { t.cr = 1; sfx('squish'); }
  }
  U.s.scale.set(0.8 + sac * 0.5, 0.8 + sac * 0.45, 0.7 + sac * 0.6); U.L.forEach((q, i) => { q.rotation.set(str * 1.9, (i ? -1 : 1) * str * 0.5, 0); }); U.F.forEach((q, i) => { q.rotation.set(-str * 1.2, 0, (i ? 1 : -1) * str * 0.4); });
};
/* the clock guard: marches in with a rattle, plants himself, the halberd goes up and comes down */
TRAP_OBJ.mn_sentinel = () => foBase(0, (U, b) => { U.t = lvJ(b, 0, 0, 0); U.t.add(foP('sb')); U.h = lvJ(U.t, 0, 1.78, 0); U.h.add(foP('sh')); foArms(U, U.t, 'sa', 0.45, 1.6); U.w = lvJ(U.A[1], 0.02, -0.76, 0.1); U.w.add(foP('sw')); U.L = [-1, 1].map((s) => { const q = lvJ(b, s * 0.15, 0.86, 0); q.add(foP('sl')); return q; }); });
TRAP_AN.mn_sentinel = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, t = o.tr, s = t.s || 1, u = mnEnter(o, a, 13), side = s * (ROAD_HALF + 1.5 - laneX(o.lane) * s), st = u > 0 && u < 1 ? Math.sin(u * PI * 7) : 0, w = foW(a), k = foHit(foK(a));
  U.b.position.set(lerp(side, 0, u), Math.abs(st) * 0.07, 0.25 * k); U.b.rotation.set(0, lerp(-s * PI / 2, 0, smooth(u)) + foLook(o, a) * 0.5, st * 0.05); U.L.forEach((q, i) => { q.rotation.x = st * (i ? 0.75 : -0.75) + (i ? -0.18 : 0.12) * (w + k * 0.6) * (u >= 1 ? 1 : 0); });
  U.t.rotation.set(-0.12 * w + 0.42 * k, 0.35 * w - 0.6 * k, 0); U.t.position.y = Math.sin(time * 3 + o.z1) * 0.012; U.h.rotation.set(0.1 * k, -0.2 * w + (u >= 1 ? foLook(o, a) : 0) + Math.sin(time * 1.4 + o.z1) * 0.25 * (1 - w), 0);
  U.A[1].rotation.set(-0.35 - 2.35 * w + 2.0 * k, 0, 0.12 + 0.2 * w); U.w.rotation.set(0.35 + 0.75 * w + 0.75 * k, 0, 0); U.A[0].rotation.set(-0.2 - 0.9 * w + st * 0.4, 0, -0.25 * w);
  if (u > 0 && u < 1 && !t.st) { t.st = 1; sfx('clang'); } if (k > 0.8 && !t.k) { t.k = 1; if (a > -2) { sfx('whoosh'); foPart(o, 6, 3, [0xffd06a, 0xffa03a], 0.06, -10, true); } } if (u >= 1 && Math.random() < 0.05 * FR) addPart(laneX(o.lane), 1.42, (o.z1 + o.z2) / 2 + 0.35, rnd(-1, 1), rnd(0.5, 2), 0.6, 0.4, 0xffc060, 0.05, -8, true);
};
/* the spider: drops on its thread, legs open, sways, snaps its forelegs over his head */
TRAP_OBJ.mn_spider = () => foBase(0, (U, b) => { b.add(foP('pb')); U.L = []; for (let i = 0; i < 8; i++) { const s = i < 4 ? 1 : -1, k = i % 4, y = lvJ(b, s * 0.17, 0.02, 0.24 - k * 0.15); y.rotation.y = (s > 0 ? 0 : PI) - s * (0.75 - k * 0.5); const q = lvJ(y, 0, 0, 0); q.add(foP('pl', false)); const m = lvJ(q, 0.52, 0.34, 0); m.add(foP('pm', false)); U.L.push({ q, m, k, s }); } const th = glowObj('mn:thread', (m) => m.gbox(0xe8e0ff, 0, 0.5, 0, 0.025, 1, 0.025)); b.add(th); U.thread = th; });
TRAP_AN.mn_spider = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, t = o.tr, u = mnEnter(o, a, 18), land = u >= 1, l = land ? time - (t.land || (t.land = time)) : 0, y = lerp(11, 1.92, u) + (land ? Math.exp(-l * 4) * Math.cos(l * 13) * 0.32 + Math.sin(time * 2 + o.z1) * 0.05 : 0), w = foW(a), k = foHit(foK(a));
  U.b.position.set(Math.sin(time * 1.5 + o.z1) * 0.12 * u, y, 0); U.b.rotation.set(0.12 - 0.35 * w + 0.5 * k, foLook(o, a) * 0.6 + Math.sin(time * 0.9 + o.z1) * 0.12, Math.sin(time * 1.5 + o.z1) * 0.07); U.b.visible = a < t.aI + 40; U.thread.scale.set(1, Math.max(0.01, 13 - y), 1); U.thread.position.y = 0.2;
  U.L.forEach((L, i) => { const f = Math.sin(time * 7 + i * 1.7) * 0.09, op = land ? 1 : u * 0.5, fr = L.k === 0 ? 1 : 0; L.q.rotation.z = lerp(0.65, 0.05, op) + f + fr * (0.75 * w - 0.5 * k); L.m.rotation.z = lerp(-0.75, 0.1, op) - f * 1.4 + fr * (0.5 * w - 0.2 * k); }); if (land && !t.cr) { t.cr = 1; sfx('creak'); }
};
/* the ember lizard: bursts from a crack, wriggles, spits sparks and snaps */
TRAP_OBJ.mn_sala = () => foBase(0, (U, b) => { b.scale.setScalar(1.22); U.t = lvJ(b, 0, 0, 0); U.t.add(foP('ab')); U.h = lvJ(U.t, 0, 0.42, 0.5); U.h.add(foP('ah')); U.c = lvJ(b, 0, 0, -0.12); U.c.add(foP('ac')); U.ta = lvJ(U.c, 0, 0.22, -0.68); U.ta.add(foP('at')); U.L = [[1, 0.24, 1, 1], [-1, 0.24, 1, 0], [1, -0.16, 0, 0], [-1, -0.16, 0, 1]].map(([s, z, f, p]) => { const q = lvJ(f ? U.t : U.c, s * 0.24, 0.34, z), m = foP('al', false); m.scale.x = s; q.add(m); return { q, s, p }; }); });
TRAP_AN.mn_sala = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, t = o.tr, s = t.s || 1, u = clamp((t.aI + 14 - a) / 14, 0, 1), side = s * (ROAD_HALF + 2.2 - laneX(o.lane) * s), ph = time * 9 + o.z1, w = foW(a), k = foHit(foK(a)); let wr = 0.16;
  if (u <= 0) { U.b.position.set(side, -0.4, 0); U.b.rotation.set(0, -s * PI / 2, 0); return; }
  if (u < 1) { const e = Math.sin(u * PI); U.b.position.set(lerp(side, 0, u), e * 1.6 - 0.4 * (1 - u), 0); U.b.rotation.set(lerp(-0.6, 0.4, u) * e, lerp(-s * PI / 2, 0, smooth(u)), 0); wr = 0.4; if (Math.random() < 0.6 * FR) addPart(laneX(o.lane) + U.b.position.x, U.b.position.y + 0.4, (o.z1 + o.z2) / 2, rnd(-0.3, 0.3), rnd(0, 0.8), rnd(-0.3, 0.3), 0.5, pick([KUL.lava, KUL.lava2]), 0.08, -4, true); }
  else { if (!t.land) { t.land = 1; sfx('lava'); foPart(o, 16, 4, [KUL.lava, KUL.lava2, KUL.ash], 0.1, -9, true); rfx('burst', laneX(o.lane), 0, (o.z1 + o.z2) / 2, 2.4, 1.7, 0.36, [0xffe0a0, 0xff7a2a, 0x5a1a10], { up: 1 }); } U.b.position.set(Math.sin(ph * 0.8) * 0.07 * (1 - w), 0, 0.4 * k); U.b.rotation.set(0, Math.sin(ph * 0.35) * 0.2 * (1 - w) + foLook(o, a), 0); }
  U.t.rotation.set(-0.32 * w + 0.32 * k, Math.sin(ph) * wr, 0); U.c.rotation.y = -Math.sin(ph) * wr; U.ta.rotation.set(0.35 * w - 0.2 * k, -Math.sin(ph - 1) * (wr * 1.8 + 0.2), 0); U.h.rotation.set(-0.35 * w + 0.6 * k, -Math.sin(ph) * wr * 1.2, 0); U.L.forEach((L) => { L.q.rotation.set(Math.sin(ph + L.p * PI) * 0.5 * (1 - w * 0.7), Math.sin(ph + L.p * PI) * 0.4 * (1 - w * 0.7), 0); });
  if (u >= 1 && Math.random() < (0.12 + 0.5 * w) * FR) addPart(laneX(o.lane) + rnd(-0.2, 0.2), 0.8, (o.z1 + o.z2) / 2 - 0.5, rnd(-0.6, 0.6), rnd(0.6, 2), -rnd(0, 2) * w, rnd(0.4, 0.8), pick([KUL.lava, KUL.lava2]), 0.07, -2, true);
};
/* kormos, djinn, star spirit: they rise out of the ground, the cloak streams, both arms go up and claw down */
function foRise(o, a, p) {
  if (!o.obj) return null; const U = o.obj.userData, t = o.tr, u = clamp((t.aI + 12 - a) / 12, 0, 1); U.b.visible = u > 0; if (u <= 0) return null; const e = smooth(u), w = foW(a), k = foHit(foK(a)), T = time * p.sp + o.z1;
  U.b.position.set(Math.sin(T) * p.sway * (1 - w), lerp(-2.5, p.y + 0.09 * Math.sin(T * 1.3), e), 0.35 * k); U.b.rotation.set(-0.16 * w + 0.4 * k, foLook(o, a) * 0.8 + Math.sin(T * 0.6) * 0.14 * (1 - w), Math.sin(T * 0.9) * 0.06); if (!t.up) { t.up = 1; p.snd.forEach((q) => sfx(q)); foPart(o, 14, 4, p.cols, 0.12, -7, p.gl); }
  if (k > 0.7 && !t.k) { t.k = 1; if (a > -2) sfx('whoosh'); } if (Math.random() < (u < 1 ? 1 : 0.35) * FR) addPart(laneX(o.lane) + rnd(-0.5, 0.5), rnd(0.1, 2) * u, (o.z1 + o.z2) / 2 + rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(0.4, 1.3), rnd(-0.2, 0.2), rnd(0.5, 1), pick(p.cols), rnd(0.07, 0.14), 0.4, p.gl);
  return { U, e, w, k, T };
}
function foRags(q, T, w) { q.rotation.set(0.1 * Math.sin(T * 1.7) - 0.18 * w, Math.sin(T * 0.7) * 0.25, 0.1 * Math.sin(T * 1.3)); q.scale.set(1 + 0.07 * Math.sin(T * 2.1), 1 + 0.05 * Math.sin(T * 1.9), 1 + 0.07 * Math.cos(T * 2.3)); }
TRAP_OBJ.mn_kormos = () => foBase(0, (U, b) => { b.add(foP('ob')); U.r = lvJ(b, 0, 1.02, 0); U.r.add(foP('or')); foArms(U, b, 'oa', 0.36, 1.5, 0.02); });
const FO_KOR = { sp: 2.1, sway: 0.1, y: 0.06, snd: ['wail'], cols: [0x6a4a8a, 0x3a2a4a, 0xff6a4a], gl: false };
TRAP_AN.mn_kormos = (o, a) => { const R = foRise(o, a, FO_KOR); if (!R) return; const { U, w, k, T } = R; foRags(U.r, T, w); U.A.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.set(-0.7 - 1.9 * w + 1.8 * k + Math.sin(T * 1.1 + i * 2) * 0.12, 0, s * (0.3 + 0.35 * w - 0.4 * k)); }); };
TRAP_OBJ.mn_djinn = () => foBase(0, (U, b) => { U.t = lvJ(b, 0, 0, 0); U.t.add(foP('ib')); U.h = lvJ(U.t, 0, 1.7, 0.02); U.h.add(foP('ih')); foArms(U, U.t, 'ia', 0.4, 1.5); for (const q of U.A) { const h = lvJ(q, 0, -0.74, 0.18); h.add(foP('ik')); q.userData.k = h; } U.w = lvJ(b, 0, 0, 0); U.w.add(foP('iw')); });
const FO_DJ = { sp: 2.4, sway: 0.12, y: 0, snd: ['sand', 'wail'], cols: [0xe0b070, 0xc89050, 0x9a6a38], gl: false };
TRAP_AN.mn_djinn = (o, a) => { const R = foRise(o, a, FO_DJ); if (!R) return; const { U, w, k, T } = R; U.w.rotation.y = -time * 9; U.w.scale.set(1 + 0.08 * Math.sin(T * 3), 1, 1 + 0.08 * Math.cos(T * 3)); U.t.rotation.set(0, 0.5 * Math.sin(T * 0.8) * (1 - w) - 0.5 * w + 0.9 * k, 0); U.h.rotation.set(0.1 * k, -U.t.rotation.y * 0.7, 0); U.A.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.set(-0.95 - 1.7 * w + 1.9 * k, 0, s * (0.55 - 0.1 * w)); q.userData.k.rotation.set(-0.5 * w + 0.6 * k, 0, s * -0.4); }); };
TRAP_OBJ.mn_wisp = () => foBase(0, (U, b) => { b.add(foP('xb')); U.h = lvJ(b, 0, 1.66, 0.02); U.h.add(foP('xh')); U.r = lvJ(b, 0, 0.98, 0); U.r.add(foP('xr')); foArms(U, b, 'xa', 0.33, 1.52); });
const FO_WI = { sp: 1.9, sway: 0.14, y: 0.14, snd: ['twinkle', 'wail'], cols: [0xffe9a8, 0xb0a0ff, 0xffffff], gl: true };
TRAP_AN.mn_wisp = (o, a) => { const R = foRise(o, a, FO_WI); if (!R) return; const { U, w, k, T } = R; foRags(U.r, T, w); U.h.rotation.set(-0.15 * w + 0.35 * k, foLook(o, a) * 0.6, Math.sin(T) * 0.12 * (1 - w)); U.A.forEach((q, i) => { const s = i ? 1 : -1; q.rotation.set(-0.5 - 2.1 * w + 1.7 * k + Math.sin(T + i) * 0.12, 0, s * (0.45 + 0.4 * w - 0.3 * k)); }); };
/* the ice wolf: springs over the snow bank, circles low, lunges */
TRAP_OBJ.mn_icewolf = () => foBase(0, (U, b) => { const R = lvBeast('w'); b.add(R.root); U.R = R; });
TRAP_AN.mn_icewolf = (o, a) => {
  if (!o.obj) return; const U = o.obj.userData, R = U.R, t = o.tr, s = t.s || 1, u = clamp((t.aI + 14 - a) / 14, 0, 1), side = s * (ROAD_HALF + 2.4 - laneX(o.lane) * s), x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
  if (u <= 0) { U.b.position.set(side, -0.6, 0); U.b.rotation.set(0, -s * PI / 2, 0); lvPose(R, 0, 0); return; }
  if (u < 1) { const e = Math.sin(u * PI); U.b.position.set(lerp(side, 0, u), e * 1.9 - 0.6 * (1 - u), 0); U.b.rotation.set(lerp(-0.6, 0.5, u) * e, lerp(-s * PI / 2, -s * 0.5, smooth(u)), 0); lvPose(R, 1, smooth(e)); if (Math.random() < 0.7 * FR) addPart(x + U.b.position.x, U.b.position.y + 0.8, zc, rnd(-0.3, 0.3), rnd(0, 0.6), rnd(-0.3, 0.3), rnd(0.4, 0.8), pick([BZ.snow, BZ.ice, BZ.glint]), 0.1, -2, true); if (!t.howl) { t.howl = 1; sfx('howl'); } return; }
  if (!t.land) { t.land = 1; sfx('shard'); foPart(o, 18, 4, [BZ.snow, BZ.snow2, BZ.ice], 0.11, -9, true); rfx('burst', x, 0, zc, 2.6, 1.9, 0.36, [0xffffff, 0xa8d8f8, 0x3a6a9a], { up: 1 }); }
  const w = foW(a), k = foHit(foK(a)), T = time * 3.2 + o.z1; U.b.position.set(Math.sin(T * 0.8) * 0.1 * (1 - w), 0.22 * Math.sin(k * PI), -0.25 * w + 0.7 * k); U.b.rotation.set(0.14 * w - 0.3 * Math.sin(k * PI), lerp(-s * 0.5, 0, w) + foLook(o, a), 0); horsePose(R, 0.02, 0, 0);
  const cr = 0.35 * w * (1 - k); R.legs.forEach((L, i) => { const f = L.userData.front, st = Math.sin(T + i * 1.6) * 0.16 * (1 - w); L.rotation.x = (f ? 0.5 : -0.6) * cr + (f ? 0.9 : -0.8) * Math.sin(k * PI) + st; L.userData.low.rotation.x = (f ? -0.9 : 0.8) * cr - Math.max(0, st); }); R.body.position.y = -0.2 * cr; R.body.rotation.set(-0.2 * cr, 0, 0); R.neck.rotation.set(-0.35 * w + 0.5 * k + 0.05 * Math.sin(T), 0, 0); R.head.rotation.set(0.2 * w - 0.3 * k, Math.sin(T * 0.5) * 0.3 * (1 - w), 0); R.tail.rotation.set(0.5 * w, Math.sin(T * 1.6) * 0.35, 0);
  if (Math.random() < 0.25 * FR) addPart(x, 1.3, zc - 0.7, rnd(-0.2, 0.2), rnd(0.2, 0.6), -rnd(0.5, 1.2), 0.6, 0xe8f8ff, 0.1, 0.3);
};
/* the aim: a worn bronze ring of four hooks, no neon */
function aim39() { return glowObj('v39:aim', (m) => { for (let k = 0; k < 4; k++) { const a = k * PI / 2; for (let i = -3; i <= 3; i++) { const b = a + i * 0.13, r = 0.62; m.gbox(i % 3 ? 0xc8842a : 0xe8b04a, Math.cos(b) * r, Math.sin(b) * r, 0, 0.034, 0.09, 0.01, 0, 0, b); } m.gbox(0xd89838, Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0, 0.13, 0.034, 0.01, 0, 0, a); } }); }
