// ---- placement ----
TRAP_OBJ.treevis = () => new THREE.Group();   // trees are pooled per crown configuration (treeObj); this only serves prewarm
function trapNone() { return poolGet('ob:none', () => new THREE.Group()); }
function trapAdd(kind, lane, zc, th, extra, obj) {
  const d = OBK[kind];
  const o = Object.assign({ type: d.t, kind, lane, z1: zc - d.d / 2, z2: zc + d.d / 2, hw: d.hw, h0: d.h0 || 0, h1: d.h1, theme: th, base: 0, tr: {} }, extra || {});
  o.obj = obj || (TRAP_NONE.has(kind) ? trapNone() : poolGet('ob:' + kind, TRAP_OBJ[kind]));
  o.obj.position.set(laneX(lane), 0, zOf(zc)); o.obj.rotation.set(0, 0, 0); o.obj.scale.set(1, 1, 1);
  OBS.push(o); return o;
}
function clearProps(side, z0, z1, xmax) {   // make room on one roadside for a set piece (and keep later props out of it)
  for (let i = PROPS.length - 1; i >= 0; i--) { const q = PROPS[i]; if (q.side === side && q.z > z0 && q.z < z1 && Math.abs(q.x) < xmax && q.n !== 'cliff') { poolPut(q.obj); PROPS.splice(i, 1); } }
  EV_CLEAR.push({ side, z0, z1 });
}
function trapAxeGate(zc, th, open) {
  const g = trapAdd('axegate', 0, zc, th);
  g.tr.open = open; g.tr.lockA = Math.max(30, (speed || 14) * 1.35); g.tr.w = [rnd(0.5, 0.62), rnd(0.64, 0.76), rnd(0.54, 0.68)];
  for (const l of [-1, 0, 1]) if (!open.includes(l)) trapAdd('axeblade', l, zc, th, { gate: g, li: l + 1 });
  for (const s of [-1, 1]) clearProps(s, zc - 3, zc + 3, 7.5);
}
function trapTree(zc, th, ch) {   // ch: the row's chars for lanes −1, 0, 1. The crown side and length decide the collision, so it always matches the tree
  let c = ch.indexOf('f'); c = c >= 0 ? c - 1 : 9;
  const tr = [-1, 0, 1].filter((l) => ch[l + 1] === 'F');
  const s = c === 9 ? (Math.random() < 0.5 ? -1 : 1) : tr.length ? (tr[0] < c ? 1 : -1) : (c <= 0 ? 1 : -1);
  const cl = c === 9 ? 9 : c * s;
  const v = trapAdd('treevis', 0, zc, th, null, treeObj(cl));
  v.obj.scale.x = s; v.tr.s = s; v.tr.fallA = Math.max(48, (speed || 14) * 2.25);
  for (const l of [-1, 0, 1]) {
    if (c !== 9 && l === c) trapAdd('fellcrown', l, zc, th, { vis: v });
    else if (c === 9 || s * laneX(l) < s * laneX(c)) trapAdd('felltree', l, zc, th, { vis: v });
  }
  clearProps(-s, zc - 8, zc + 8, 12);
}
function trapVolley(zc, th, lanes) {
  const v = trapAdd('volleyvis', 0, zc, th), U = v.obj.userData, side = Math.random() < 0.5 ? -1 : 1;
  v.tr = { lanes, side, F: Math.max(14, (speed || 14) * 0.85), arr: [] };
  U.archers.forEach((a, i) => { a.position.set(side * (ROAD_HALF + 2.0 + i * 1.3), 0, -(6 + i * 4.5)); a.rotation.set(0, side > 0 ? -PI / 2 + 0.55 : PI / 2 - 0.55, 0); });
  for (const l of lanes) for (let k = 0; k < VOL_N; k++) v.tr.arr.push({ l, k, ai: k & 1, x: laneX(l) + (k / (VOL_N - 1) - 0.5) * 1.5 + rnd(-0.12, 0.12), z: rnd(-1.0, 1.0), dj: hash(k * 13 + l * 7 + Math.round(zc)) * 3.2, hit: false });
  for (const l of lanes) trapAdd('volley', l, zc, th, { vis: v });
  clearProps(side, zc + 2, zc + 16, 10);
}
function trapBoar(lane, zc, th, to) {
  const o = trapAdd('boar', lane, zc, th);
  if (to != null && to !== lane) o.sh = { a: lane, b: to, at: Math.max(46, (speed || 14) * 2.1), len: 12 };
}
function trapLog(lane, zc, th, side) { const o = trapAdd('rolllog', lane, zc, th); o.tr.s = side; }
function trapRows(rows, z0, mirror, th, RR) {   // set pieces that take a whole row; returns the side each row's rolling logs come from
  const side = [], tier = tierFor(z0);
  for (let r = 0; r < rows.length; r++) {
    side.push(Math.random() < 0.5 ? -1 : 1);
    if (th !== 0) continue;
    const row = rows[r], ch = [0, 1, 2].map((i) => row[mirror ? 2 - i : i]), zc = z0 + r * RR + RR / 2;
    if (ch.includes('A')) { const c = rndi(-1, 1); trapAxeGate(zc, th, tier >= 2 || chance(0.5) ? [c] : [-1, 0, 1].filter((l) => l !== c)); }
    if (ch.includes('F') || ch.includes('f')) trapTree(zc, th, ch);
    if (ch.includes('V')) trapVolley(zc, th, [-1, 0, 1].filter((l) => ch[l + 1] === 'V'));
  }
  return side;
}
function boarSwerve(rows, r, mirror, lane, z0) {   // a free neighbouring lane the boar may cut into (never onto coins, never into another trap)
  if (tierFor(z0) < 1 || !chance(0.55)) return null;
  const at = (rr, L) => (rr < 0 || rr >= rows.length ? '.' : rows[rr][mirror ? 1 - L : L + 1]);
  const ok = [lane - 1, lane + 1].filter((L) => L >= -1 && L <= 1 && [-4, -3, -2, -1, 0, 1, 2].every((d) => { const c = at(r + d, L); return c === '.' || (c === 'c' && Math.abs(d) > 1); }));
  return ok.length ? pick(ok) : null;
}
// Patterns for the forest only. A = axe gate (open lane chosen when placed), F/f = falling tree (trunk/crown), O = rolling log,
// V = arrow volley target, D = charging boar (may swerve); the usual L H S J K c letters still work (L/H/S/J pick forest kinds by zone)
const FOREST_PATS = [
  [0, '.c.', '.c.', '...', 'FFF', '...', '...', '.c.'],
  [0, 'c..', 'c..', '...', 'FFf', '...', '...'],
  [0, '..c', '..c', '...', 'fFF', '...', '...'],
  [0, '...', '.c.', '..O', '...', '...', '.c.'],
  [0, 'c..', 'c..', '...', '.S.', '...', '..J', '...', '...'],
  [0, '.c.', '.c.', '.L.', '...', '...', 'S.S', '...'],
  [1, '...', '...', '...', 'AAA', '...', '...', '.c.'],
  [1, '.c.', '.c.', '...', 'V.V', '...', '...', '...'],
  [1, '...', '...', 'VV.', '...', '...', '...'],
  [1, '...', '...', '.D.', '...', '...', '...'],
  [1, 'c..', 'c..', '...', 'O.O', '...', '...', '...'],
  [1, '...', 'FFf', '...', '...', '...', '..S', '...'],
  [1, '...', '...', 'D..', '...', '...', '..D', '...', '...'],
  [1, '...', 'Ff.', '...', '...', '.c.', '.c.'],
  [1, '...', '.S.', '...', 'OO.', '...', '...', '...'],
  [2, '...', 'FFf', '...', '...', '...', '...', 'AAA', '...', '...'],
  [2, '...', 'V.V', '...', '...', '...', '.D.', '...', '...', '...'],
  [2, '...', 'OO.', '...', '...', '...', '..J', '...'],
  [2, '...', 'AAA', '...', '...', '...', '...', 'fFF', '...', '...'],
  [2, '...', 'D.D', '...', '...', '...', '...'],
  [2, '...', '.VV', '...', '...', '...', 'S..', '...', 'FFF', '...'],
  [2, '...', 'L.L', '...', '...', 'AAA', '...', '...'],
  [3, '...', 'AAA', '...', '...', '...', 'V.V', '...', '...', '...', 'FFF', '...'],
  [3, '...', 'OOO', '...', '...', '...', '.D.', '...', '...'],
  [3, '...', 'D..', '...', '..D', '...', '...', '...', 'AAA', '...', '...'],
  [3, '...', 'fFF', '...', '...', '...', 'VV.', '...', '...', '...'],
  [3, '...', 'AAA', '...', '...', '...', '...', 'AAA', '...', '...']
];
const FOREST_BY_TIER = [[], [], [], []];
for (const p of FOREST_PATS) FOREST_BY_TIER[p[0]].push(p.slice(1));
function pickForest(tier) { let t = tier; if (tier > 0 && Math.random() < 0.35) t = rndi(0, tier - 1); const l = FOREST_BY_TIER[t]; return l.length ? pick(l) : null; }
// ---- per-frame animation: everything a player sees is a function of the distance still to run ----
const _tq = new THREE.Quaternion(), _tv = new THREE.Vector3(), _tu = new THREE.Vector3(0, 1, 0);
function aimArrow(ar, px, py, pz, dx, dy, dz) { _tv.set(dx, dy, dz).normalize(); _tq.setFromUnitVectors(_tu, _tv); ar.quaternion.copy(_tq); ar.position.set(px, py, pz); }
const TRAP_AN = {
  axegate(o, a) {
    const U = o.obj.userData, t = o.tr;
    if (!t.init) { t.init = true; t.locked = false; t.lw = 0; U.piv.forEach((p) => { p.visible = true; p.rotation.set(0, 0, 0); }); U.tam.forEach((m) => (m.visible = false)); }
    for (let i = 0; i < 3; i++) {
      const p = U.piv[i]; if (!p.visible) continue;
      let th = 0.36 * Math.sin(a * t.w[i]), hx = 0;   // an armed blade passes the bottom of its swing exactly as the runner arrives
      if (t.open.includes(i - 1)) {
        const e = smooth(clamp((t.lockA - a) / 6, 0, 1)); th *= 1 - e; hx = -1.52 * e; U.tam[i].visible = e > 0.4;
        if (e > 0 && !t.locked) { t.locked = true; sfx('chain'); const x = laneX(i - 1); sparks(x, AXE_PIV, o.z1 + 0.6, 10, [0xffd23a, 0xffffff], 3, 0.5, 0.06, 1); }
      }
      p.rotation.set(hx, 0, th);
    }
    if (a > 1 && a < 60 && Math.abs(Math.sin(a * t.w[1])) < 0.1 && time - t.lw > 0.32) { t.lw = time; sfx('swing'); }
  },
  axeblade(o) { if (o.gone && !o.tr.br) { o.tr.br = true; const p = o.gate.obj.userData.piv[o.li]; if (p) p.visible = false; sparks(laneX(o.lane), 1.2, (o.z1 + o.z2) / 2, 20, [0xd8a84a, 0xffffff, 0xe8dcc0], 6, 0.6, 0.09, 1); } },
  treevis(o, a, dt) {
    const U = o.obj.userData, t = o.tr, A0 = t.fallA, up = PI / 2 - 0.07;
    if (!t.init) { t.init = true; t.st = 0; t.bt = 0; U.hole.visible = false; }
    let r = up;
    if (a > A0 && a < A0 + 18) {
      const k = smooth((A0 + 18 - a) / 18); r = up - 0.035 * k * (0.6 + 0.4 * Math.sin(time * 23));
      if (t.st < 1) { t.st = 1; sfx('creak'); }
      if (Math.random() < 0.3 * k) addPart(-t.s * TREE_X0 + rnd(-1.2, 1.2), rnd(4, 9), (o.z1 + o.z2) / 2 + rnd(-1, 1), rnd(-0.5, 0.5), rnd(-0.5, 0.2), rnd(-0.5, 0.5), rnd(1, 1.6), pick(LEAVES), rnd(0.05, 0.09), -2);
    } else if (a <= A0) {
      const e = clamp((A0 - a) / 11, 0, 1); r = up * (1 - e * e);
      if (t.st < 2) { t.st = 2; sfx('crack'); }
      if (e >= 1) {
        if (t.st < 3) {
          t.st = 3; sfx('thud'); addShake(4.5); buzz(30); U.hole.visible = true;
          const zc = (o.z1 + o.z2) / 2; for (let i = 0; i < 26; i++) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, zc + rnd(-0.8, 0.8), rnd(-1.5, 1.5), rnd(1.5, 3.5), rnd(-1.2, 1.2), rnd(0.5, 0.9), pick([0x9a8a70, 0x7a6a50, 0xb0a080]), rnd(0.08, 0.16), -8);
          for (let i = 0; i < 12; i++) addPart(rnd(-ROAD_HALF, ROAD_HALF), rnd(0.6, 2), zc + rnd(-1, 1), rnd(-1, 1), rnd(0.5, 2), rnd(-1, 1), rnd(1, 1.6), pick(LEAVES), rnd(0.05, 0.09), -3);
        }
        t.bt += dt; r = 0.06 * Math.abs(Math.sin(t.bt * 13)) * Math.exp(-t.bt * 6);
      }
    }
    U.piv.rotation.z = r;
  },
  rolllog(o, a) {
    const U = o.obj.userData, t = o.tr, off = t.s * a * 0.21, x = laneX(o.lane) + off, edge = ROAD_HALF + 5.5;
    if (Math.abs(x) > edge) { U.roll.visible = U.dust.visible = false; return; }
    U.roll.visible = true; U.dust.visible = Math.abs(x) < ROAD_HALF + 0.5;
    const y = 0.44 + Math.max(0, Math.abs(x) - ROAD_HALF - 0.3) * 0.4 + Math.abs(Math.sin(off * 1.9)) * 0.05;
    U.roll.position.set(off, y, 0); U.roll.rotation.z = -off / 0.44; U.dust.position.set(off + t.s * 0.4, 0, 0);
    if (!t.snd) { t.snd = true; sfx('rumble'); }
    if (Math.random() < 0.35 && Math.abs(x) < ROAD_HALF + 1) addPart(x + t.s * 0.4, 0.08, (o.z1 + o.z2) / 2 + rnd(-1, 1), t.s * rnd(0.3, 1), rnd(0.5, 1.4), rnd(-0.3, 0.3), rnd(0.4, 0.7), pick([0x9a8a70, 0xb0a080]), rnd(0.07, 0.13), -2);
  },
  stakepit(o, a, dt) {
    const U = o.obj.userData, t = o.tr;
    if (!t.init) { t.init = true; t.e = 0; t.snd = false; t.A = Math.max(40, (speed || 14) * 1.8); U.cov.forEach((c) => (c.rotation.z = 0)); U.stakes.position.y = -0.62; }
    if (a < t.A + 10 && a > t.A) U.cov.forEach((c) => (c.rotation.z = -0.03 * Math.random()));
    if (a <= t.A) {
      t.e = Math.min(1, t.e + dt * 2.8);
      if (!t.snd) { t.snd = true; sfx('crack'); const zc = (o.z1 + o.z2) / 2, x = laneX(o.lane); for (let i = 0; i < 16; i++) addPart(x + rnd(-1, 1), 0.1, zc + rnd(-1.2, 1.2), rnd(-0.6, 0.6), rnd(0.8, 2.2), rnd(-0.6, 0.6), rnd(0.6, 1), pick(LEAVES), rnd(0.05, 0.1), -4); }
      U.cov.forEach((c) => (c.rotation.z = -1.7 * t.e * t.e));
      U.stakes.position.y = -0.62 * (1 - smooth(clamp((t.e - 0.35) / 0.35, 0, 1)));
    }
  },
  volleyvis(o, a) {
    const U = o.obj.userData, t = o.tr, AL = 1.4 + t.F;
    if (!t.init) { t.init = true; t.horn = false; t.th = false; U.rings.forEach((r) => (r.visible = false)); U.arrows.forEach((row) => row.forEach((q) => (q.visible = false))); t.arr.forEach((q) => (q.hit = false)); }
    U.archers.forEach((ar, i) => { ar.visible = a < 95; ar.position.y = -4.2 * clamp((a - 85) / 10, 0, 1); });
    for (const l of t.lanes) { const r = U.rings[l + 1]; r.visible = a < 72 && a > -1.5; const k = 1 + 0.13 * Math.sin(time * 9); r.scale.set(k, 1, k); }
    if (!t.horn && a < 70) { t.horn = true; sfx('warhorn'); }
    U.bows.forEach((b, i) => { const e = clamp((AL + 3.5 + 12 - a) / 12, 0, 1); b.rotation.set(-0.35 * e + (a < AL + 3.5 ? 0.45 : 0), 0, 0); });
    for (const q of t.arr) {
      const ar = U.arrows[q.l + 1][q.k], aL = AL + q.dj, aE = 1.2 + q.dj * 0.2;
      if (a > aL) { ar.visible = false; continue; }
      ar.visible = true;
      const A = U.archers[q.ai].position, sx = A.x - t.side * 0.3, sy = 2.1 + ARCH_Y, sz = A.z + 0.2, h = 4.0;
      const e = clamp((aL - a) / (aL - aE), 0, 1), ex = q.x, ez = q.z;
      const dx = ex - sx, dy = 0 - sy + 4 * h * (1 - 2 * e), dz = ez - sz;
      if (e < 1) aimArrow(ar, sx + (ex - sx) * e, sy + (0 - sy) * e + 4 * h * e * (1 - e), sz + (ez - sz) * e, dx, dy, dz);
      else {
        _tv.set(dx, dy, dz).normalize(); aimArrow(ar, ex - _tv.x * 0.35, -_tv.y * 0.35, ez - _tv.z * 0.35, dx, dy, dz);
        if (!q.hit) { q.hit = true; addPart(laneX(o.lane) + ex, 0.1, (o.z1 + o.z2) / 2 - ez, rnd(-0.5, 0.5), rnd(0.8, 1.6), rnd(-0.5, 0.5), 0.4, 0x9a8a70, 0.08, -6); if (!t.th) { t.th = true; sfx('thunk'); } }
      }
    }
  },
  boar(o, a) {
    const U = o.obj.userData, t = o.tr, q = 0.34;
    if (!t.init) { t.init = true; t.gr = false; }
    U.b.position.z = -Math.max(-8, a) * q;
    let x = laneX(o.lane), yaw = 0;
    if (o.sh) {
      const ah = o.z1 - dist, k = clamp((o.sh.at - ah) / o.sh.len, 0, 1), dir = Math.sign(o.sh.b - o.sh.a);
      o.lane = k < 0.5 ? o.sh.a : o.sh.b; x = lerp(laneX(o.sh.a), laneX(o.sh.b), smooth(k));
      yaw = dir * (Math.sin(k * PI) * 0.6 + 0.25 * clamp((o.sh.at + 10 - ah) / 10, 0, 1) * (1 - k));
    }
    o.obj.position.x = x; U.b.rotation.y = yaw;
    const ph = a * 2.3;
    U.legs.forEach((l, i) => (l.rotation.x = 0.75 * Math.sin(ph + (i < 2 ? 0 : PI) + (i & 1) * 0.5)));
    U.b.position.y = Math.abs(Math.sin(ph)) * 0.07; U.b.rotation.x = Math.sin(ph) * 0.05;
    if (!t.gr && a < 60) { t.gr = true; sfx('grunt'); }
    if (a > 0 && a < 75 && Math.random() < 0.45) addPart(x + rnd(-0.3, 0.3), 0.08, (o.z1 + o.z2) / 2 + a * q + 0.8, rnd(-0.6, 0.6), rnd(0.5, 1.4), rnd(0.5, 1.5), rnd(0.4, 0.7), pick([0x9a8a70, 0xb0a080]), rnd(0.07, 0.13), -2);
  },
  guard(o, a) {
    const U = o.obj.userData, t = o.tr;
    if (!t.init) { t.init = true; t.snd = false; }
    const ek = clamp((50 - a) / 8, 0, 1);
    U.eyes.visible = ek > 0 && (ek >= 1 ? Math.sin(time * 15 + o.z1) > -0.7 : Math.random() < ek);
    const e = smooth(clamp((31 - a) / 8, 0, 1));
    U.sp[0].rotation.z = -(PI / 2 + 0.04) * e; U.sp[1].rotation.z = (PI / 2 + 0.04) * e;
    if (e > 0 && !t.snd) { t.snd = true; sfx('grind'); }
  },
  beartrap(o, a, dt) {
    const U = o.obj.userData, t = o.tr;
    if (!t.init) { t.init = true; t.snap = -1; U.ja.rotation.set(0, 0, 0); U.jb.rotation.set(0, PI, 0); }
    U.glint.visible = t.snap < 0 && Math.sin(time * 3.2 + o.z1 * 0.7) > 0.55;
    if (t.snap >= 0) { t.snap = Math.min(1, t.snap + dt * 10); const r = (PI / 2 - 0.12) * t.snap; U.ja.rotation.set(-r, 0, 0); U.jb.rotation.set(r, PI, 0); }
  }
};
function trapSnap(o) { o.tr = o.tr || {}; o.tr.snap = 0; sfx('clang'); sparks(laneX(o.lane), 0.3, (o.z1 + o.z2) / 2, 12, [0xc8c8d0, 0xffffff], 3, 0.4, 0.06, 1); }
const TRAP_HINT = { axegate: '↔ AÇIK ŞERİDE GEÇ', felltree: '↑ GÖVDEDEN ATLA', fellcrown: '↓ DALLARIN ALTINDAN KAY', rolllog: '↑ TOMRUK GELİYOR · ATLA YA DA KAÇ', volley: '↔ HEDEF HALKASINDAN ÇIK', boar: '↔ DOMUZDAN KAÇ · ↑ ATLA', guard: '↓ MIZRAKLARIN ALTINDAN KAY', beartrap: '↑ KAPANA BASMA', stakepit: '↑ ÇUKURDAN ATLA', tg_rock: '↔ KAYADAN KAÇ · ↑ ATLA', tg_wave: '↑ DALGA GELİYOR · ZIPLA', tg_fist: '↔ YUMRUKTAN KAÇ' };
function trapHints2() {
  if (PL.dead) return;
  for (const o of OBS) {
    const h = TRAP_HINT[o.kind]; if (!h || o.gone || o.hinted) continue;
    const a = o.z1 - dist, any = o.kind === 'axegate' || o.kind === 'tg_wave';
    if (!(o.kind === 'axegate' ? a < o.tr.lockA - 2 && a > 8 : a < 34 && a > 12)) continue;
    if (!any && Math.abs(laneX(o.lane) - PL.x) > 1.4) continue;
    o.hinted = true; const n = HINTS.seen[o.kind] || 0; if (n >= 2) continue; HINTS.seen[o.kind] = n + 1;
    floatText(h, W / 2, H * 0.3, 0.9, 1.2);
  }
}
function trapUpdate(dt) {
  if (STATE !== 'run') return;
  tgUpdate(dt);
  for (const o of OBS) { const f = TRAP_AN[o.kind]; if (!f || !o.obj) continue; if (!o.tr) o.tr = {}; f(o, (o.z1 + o.z2) / 2 - dist, dt); }
  trapHints2();
}
