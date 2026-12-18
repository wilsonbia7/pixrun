/* ===== V20-A · ARENA. A boss fight is no longer something you run past. At the end of the chase the boss leaps in front of the hero,
   the run stops and a ring of standing stones rises around the road: an arena. The boss attacks in the three lanes and the hero
   answers with the ordinary controls (change lane, jump, slide). After each run of attacks the boss tires and kneels: its weak point
   glows and a tap on it (only on it) wounds it. Three stages (rage at 66 % and 33 %, faster and in combinations), and at the end the
   slicing duel of V11-C is the final blow; then the stones sink and the run goes on.
   Each boss has its own fight in ARN_DEF (V20-A: Tepegöz; the others keep the V19 running duel until V20-B gives them theirs).
   Tests drive the game with PIXRUN.god(true) and cannot fight: then the arena plays itself (GOD without the cheat = ARN.auto).
   Hazards live in scene coordinates: the distance is frozen while the arena stands. ===== */
const ARN = { on: false, who: '', kind: '', ph: 'off', t: 0, hp: 100, max: 100, st: 1, z0: 0, cz: 0, auto: false, key: null, done: null,
  q: [], cur: null, n: 0, open: 0, rec: 0, hitT: 0, hint: {}, sx: -1, sy: -1, ramp: 1, g: null, from: null, hits: 0, taken: 0, gap: 0, bag: [] };
const ARN_DMG = 17, ARN_BZ = -15;   // a tap on the weak point; the boss stands 15 m in front of the hero
const ARN_HAZ = [];   // live hazards: { k, lane, t, tw, tf, ..., obj, mark, done }
const ARN_DEF = {
  tg: {
    name: 'TEPEGÖZ', intro: 'TEPEGÖZ YOLU KESTİ!', weak: 'GÖZÜNE VUR!', hit: 'GÖZÜNE İSABET!',
    // per stage: the attacks he picks from, how many before he tires, wind-up, rock flight, wave speed, log flight, pause, open window
    st: [
      { pool: ['rock', 'wave', 'log'], n: 2, tw: 0.8, tr: 0.85, wv: 12, tl: 1.15, gap: 0.85, open: 2.3 },
      { pool: ['rock', 'double', 'wave', 'log', 'combo'], n: 3, tw: 0.65, tr: 0.7, wv: 15, tl: 1.0, gap: 0.6, open: 2.0 },
      { pool: ['double', 'rain', 'wave', 'log', 'combo'], n: 3, tw: 0.55, tr: 0.6, wv: 18, tl: 0.85, gap: 0.45, open: 1.7 }
    ]
  }
};
const ARN_HINT = { rock: 'ŞERİT DEĞİŞTİR!', double: 'BOŞ ŞERİDE GEÇ!', rain: 'KAYALARIN ARASINDAN GEÇ!', wave: 'ZIPLA!', log: 'KAY!', combo: 'ÖNCE KAÇ, SONRA ZIPLA!' };
function arnShuf(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function arnKind(who) { return who === 'tg' ? 'tg' : CR.kind; }
function arnFor(who) { if (typeof RACE !== 'undefined' && RACE.on) return null; return ARN_DEF[arnKind(who)] || null; }
function arnKey(who) { return who === 'tg' ? 'tg@' + TG.zA : 'cr@' + CR.zA; }
function arnRig() { return ARN.who === 'tg' ? TG.R : CR.R; }
function arnRoot() { return ARN.who === 'tg' ? TG.obj : CR.R && CR.R.root; }
function arnWeak() { return ARN.who === 'tg' ? TG.R && TG.R.eye : finWeak(); }
function arnWeakPos(v) {   // the centre of the weak point's own geometry (its origin can sit off it)
  const w = arnWeak(); if (!w) return null;
  if (w.geometry) { if (!w.geometry.boundingSphere) w.geometry.computeBoundingSphere(); v.copy(w.geometry.boundingSphere.center); w.localToWorld(v); } else w.getWorldPosition(v);
  return v;
}
function arnStage() { return ARN_DEF[ARN.kind].st[ARN.st - 1]; }

/* ---- the ring of standing stones ---- */
function arnDecor() {
  if (ARN.g) return ARN.g;
  const g = new THREE.Group();
  g.add(litObj('a20:disc', (m) => {
    m.cyl(24, 0x3e3630, 0, 0.015, 0, 9.6, 0.03);
    m.cyl(24, 0x4c4238, 0, 0.03, 0, 8.4, 0.03);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; m.box(0x2e2824, Math.cos(a) * 9, 0.05, Math.sin(a) * 9, 0.9, 0.03, 0.22, 0, -a, 0); }
  }, false));
  g.add(glowObj('a20:runes', (m) => { for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2; m.gbox(i & 1 ? 0xc8742a : 0xe8a050, Math.cos(a) * 8.9, 0.06, Math.sin(a) * 8.9, 0.42, 0.02, 0.1, 0, -a, 0); } }));
  const stones = litObj('a20:stones', (m) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2 + 0.11, x = Math.cos(a) * 8.2, z = Math.sin(a) * 9.5;
      if (z > -3 && Math.abs(x) < 7.9) continue;
      if (Math.abs(x) < ROAD_HALF + 0.4 && z > -8) continue;   // nothing between the camera and the hero
      const h = 2.6 + (i % 3) * 0.7;
      m.box(0x5a5048, x, h / 2, z, 1.0, h, 0.7, 0, -a + PI / 2, (i & 1 ? 0.06 : -0.05));
      m.box(0x6c6258, x, h + 0.12, z, 0.8, 0.26, 0.55, 0, -a + PI / 2, 0);
      m.box(0x2a2420, x + Math.cos(a) * -0.36, h * 0.62, z + Math.sin(a) * -0.36, 0.42, 0.42, 0.06, 0, -a + PI / 2, 0);   // the carved face (a balbal)
    }
  });
  g.add(stones); g.userData.stones = stones;
  g.userData.fires = [];
  for (const [x, z] of [[-6.6, 2.5], [6.6, 2.5], [-6.6, -6.5], [6.6, -6.5]]) {
    const b = litObj('a20:brazier', (m) => { m.cyl(6, 0x2a2622, 0, 0.5, 0, 0.12, 1.0); m.cyl(8, 0x3a3430, 0, 1.05, 0, 0.45, 0.22); m.box(0x6a4a2a, 0, 1.12, 0, 0.5, 0.08, 0.5); });
    const f = glowObj('a20:fire', (m) => { m.gsph(0xff8a2a, 0, 0, 0, 0.36); m.gsph(0xffd060, 0, -0.05, 0, 0.2); });
    b.position.set(x, 0, z); f.position.set(x, 1.45, z); g.add(b, f); g.userData.fires.push(f);
  }
  g.visible = false; scene.add(g); ARN.g = g;
  return g;
}
function arnDecorTick(dt) {
  const g = ARN.g; if (!g) return;
  if (STATE === 'menu' || (!ARN.on && dist > ARN.cz + 30)) { g.visible = false; return; }
  if (!g.visible) return;
  g.position.set(0, 0, zOf(ARN.cz));
  const u = ARN.on ? smooth(clamp(ARN.t / 0.9, 0, 1)) : 1; if (ARN.ph === 'in') g.userData.stones.scale.y = Math.max(0.02, u);
  for (const [i, f] of g.userData.fires.entries()) { const k = 1 + 0.18 * Math.sin(time * 13 + i * 2) + 0.1 * Math.sin(time * 29 + i); f.scale.set(1, k, 1); if (Math.random() < 0.15) addPart(f.position.x, 1.8, dist - (g.position.z + f.position.z), rnd(-0.3, 0.3), rnd(1.2, 2.2), 0, 0.6, 0xffb040, 0.05, -0.5, true); }
}

/* ---- the hazards ---- */
const ARN_POOL = { rock: [], mark: [], log: null, wave: null };
function arnRockObj() { let o = ARN_POOL.rock.find((r) => !r.visible); if (!o) { o = litObj('a20:rock', (m) => { m.sph(0x6e655c, 0, 0, 0, 0.78, 0.66, 0.72); m.sph(0x5a524a, 0.28, 0.22, 0.12, 0.46, 0.4, 0.44); m.sph(0x7c7268, -0.3, -0.1, -0.2, 0.4, 0.36, 0.4); m.box(0x4a6a32, 0, 0.55, 0, 0.5, 0.12, 0.4); }); scene.add(o); ARN_POOL.rock.push(o); } o.visible = true; return o; }
function arnMarkObj() { let o = ARN_POOL.mark.find((r) => !r.visible); if (!o) { o = glowObj('v5:dmark', (m) => dangerMark(m, 1.0)); scene.add(o); ARN_POOL.mark.push(o); } o.visible = true; return o; }
function arnLogObj() { if (!ARN_POOL.log) { const o = litObj('a20:log', (m) => { m.cyl(8, 0x5a3a22, 0, 0, 0, 0.34, 2 * ROAD_HALF + 1.2, 0, 0, PI / 2); for (const s of [-1, 1]) m.cyl(8, 0xb08a58, s * (ROAD_HALF + 0.62), 0, 0, 0.3, 0.04, 0, 0, PI / 2); for (let i = 0; i < 6; i++) m.box(0x3e2814, -3.5 + i * 1.4, 0.3, 0, 0.12, 0.2, 0.12, 0.4, 0, 0.3); }); scene.add(o); ARN_POOL.log = o; } ARN_POOL.log.visible = true; return ARN_POOL.log; }
function arnWaveObj() { if (!ARN_POOL.wave) { const o = glowObj('a20:wave', (m) => { m.gbox(0xff6a2a, 0, 0, 0, 2 * ROAD_HALF + 0.6, 0.1, 0.55); m.gbox(0xffc060, 0, 0.06, -0.12, 2 * ROAD_HALF + 0.2, 0.06, 0.18); }); scene.add(o); ARN_POOL.wave = o; } ARN_POOL.wave.visible = true; return ARN_POOL.wave; }
function arnHide(h) { if (h.obj) h.obj.visible = false; if (h.mark) h.mark.visible = false; h.obj = h.mark = null; }
const _arV = new THREE.Vector3();
function arnHand() { const R = arnRig(); if (ARN.who === 'tg' && R && R.elR) { R.elR.getWorldPosition(_arV); return { x: _arV.x, y: Math.max(3, _arV.y), z: _arV.z }; } return { x: 0, y: 5, z: ARN_BZ + 1 }; }
// one attack = a list of hazards with their own delays; the boss's pose follows the first
function arnPlan(k) {
  const S = arnStage(), L = arnShuf([-1, 0, 1]);
  if (k === 'rock') return [{ k: 'rock', lane: PL.lane, d: 0 }];   // at the lane you are in: move
  if (k === 'double') return [{ k: 'rock', lane: L[0], d: 0 }, { k: 'rock', lane: L[1], d: 0 }];
  if (k === 'rain') return [{ k: 'rock', lane: L[0], d: 0 }, { k: 'rock', lane: L[1], d: 0.42 }, { k: 'rock', lane: L[2], d: 0.84 }];
  if (k === 'combo') return [{ k: 'rock', lane: PL.lane, d: 0 }, { k: 'wave', d: S.tr + 0.25, quick: true }];
  return [{ k, d: 0 }];
}
function arnLaunch(k) {
  const S = arnStage(), plan = arnPlan(k);
  ARN.cur = { k, t: 0, tw: S.tw, end: 0 };
  for (const p of plan) {
    const h = Object.assign({ t: -p.d, tw: p.quick ? 0.25 : S.tw, done: false, obj: null, mark: null }, p);
    if (h.k === 'rock') { h.tf = S.tr; h.mark = arnMarkObj(); h.mark.position.set(laneX(h.lane), 0.13, 0); h.mark.scale.set(0.01, 1, 0.01); }
    if (h.k === 'wave') { h.v = S.wv; h.tf = (0 - (ARN_BZ + 2)) / h.v; }
    if (h.k === 'log') h.tf = S.tl;
    ARN_HAZ.push(h);
    ARN.cur.end = Math.max(ARN.cur.end, p.d + h.tw + h.tf + 0.3);
  }
  if (!ARN.hint[k] && !ARN.auto) { ARN.hint[k] = true; floatText(ARN_HINT[k], W / 2, H * 0.6, 1.1, 1.4); }
  if (k === 'wave' || k === 'log') sfx('grunt');
}
function arnHurt(n, what) {
  if (ARN.auto) return;
  ARN.taken++;
  hpDamage(n); addShake(5); buzz(40); flash = Math.max(flash, 0.06);
  if (what) floatText(what, W / 2, H * 0.55, 0.9, 0.9);
}
function arnHazTick(dt) {
  for (let i = ARN_HAZ.length - 1; i >= 0; i--) {
    const h = ARN_HAZ[i]; h.t += dt;
    if (h.t < 0) continue;
    if (h.k === 'rock') {
      const nr = clamp(h.t / (h.tw + h.tf), 0, 1), p = 1.1 + 0.12 * Math.sin(time * (8 + 18 * nr));
      if (h.mark) { const k = 0.4 + 0.8 * nr; h.mark.scale.set(k * p, 1, k * p); }
      if (h.t >= h.tw && !h.obj) { h.obj = arnRockObj(); h.from = arnHand(); sfx('swing'); }
      if (h.obj) {
        const u = (h.t - h.tw) / h.tf, tx = laneX(h.lane);
        if (u < 1) { h.obj.position.set(lerp(h.from.x, tx, u), lerp(h.from.y, 0.75, u) + 3.2 * Math.sin(u * PI), lerp(h.from.z, 0, u)); h.obj.rotation.x += dt * 7; }
        else {
          if (!h.done) {
            h.done = true; if (h.mark) { h.mark.visible = false; h.mark = null; }
            sfx('thud'); addShake(4); for (let j = 0; j < 14; j++) addPart(tx + rnd(-0.6, 0.6), 0.3, dist + rnd(-0.6, 0.6), rnd(-3, 3), rnd(2, 5), rnd(-2, 2), 0.6, 0x6a5a48, 0.1, 12);
            if (Math.abs(PL.x - tx) < 1.05 && PL.y < 1.45) arnHurt(28, 'KAYA!');
          }
          const r = u - 1; h.obj.position.set(tx, 0.75 + Math.max(0, 0.8 * Math.sin(r * 9)) * Math.exp(-r * 4), r * 14); h.obj.rotation.x += dt * 9;
          if (r > 0.6) { arnHide(h); ARN_HAZ.splice(i, 1); }
        }
      }
    } else if (h.k === 'wave') {
      if (h.t >= h.tw && !h.obj) { h.obj = arnWaveObj(); sfx('thud'); sfx('rumble'); addShake(6); h.z = ARN_BZ + 2; }
      if (h.obj) {
        const pz = h.z; h.z += h.v * dt;
        h.obj.position.set(0, 0.06, h.z); h.obj.scale.set(1, 1 + 0.4 * Math.sin(time * 30), 1);
        if (Math.random() < 0.8) addPart(rnd(-ROAD_HALF, ROAD_HALF), 0.2, dist - h.z, 0, rnd(1.5, 3.5), rnd(-1, 1), 0.45, 0x8a6a4a, 0.09, 6);
        if (!h.done && pz < 0.3 && h.z >= 0.3) { h.done = true; if (PL.y < 0.5) arnHurt(20, 'ŞOK DALGASI!'); }
        if (h.z > 7) { arnHide(h); ARN_HAZ.splice(i, 1); }
      }
    } else if (h.k === 'log') {
      if (h.t >= h.tw && !h.obj) { h.obj = arnLogObj(); sfx('swing'); h.from = { y: 5.2, z: ARN_BZ + 1.5 }; }
      if (h.obj) {
        const u = (h.t - h.tw) / h.tf, z = lerp(h.from.z, 0, u), y = u < 1 ? lerp(h.from.y, 1.2, smooth(Math.min(1, u * 1.15))) : 1.2;
        h.obj.position.set(0, y, u < 1 ? z : (u - 1) * h.tf * 16); h.obj.rotation.x -= dt * 8;
        if (!h.done && u >= 1) { h.done = true; if (PL.roll <= 0 && PL.y < 1.6) arnHurt(24, 'KÜTÜK!'); }
        if (u > 1.5) { arnHide(h); ARN_HAZ.splice(i, 1); }
      }
    }
  }
}
function arnClearHaz() { for (const h of ARN_HAZ) arnHide(h); ARN_HAZ.length = 0; }

/* ---- the fight ---- */
function arnStart(who) {
  const def = arnFor(who); if (!def) return false;
  bdEnd();
  Object.assign(ARN, { on: true, who, kind: arnKind(who), ph: 'in', t: 0, hp: cht('boss') ? 34 : 100, max: 100, st: cht('boss') ? 3 : 1, z0: dist, cz: dist + 7, key: arnKey(who), q: [], cur: null, n: 0, open: 0, rec: 0, hitT: 0, hits: 0, taken: 0, gap: 1.2, ramp: 0, bag: [] });
  ARN.auto = GOD && !cht('god') && !cht('fast') && !window.__arnManual;
  const r = arnRoot(); ARN.from = r ? { x: r.position.x, z: r.position.z } : { x: 7, z: 4 };
  // the road ahead is cleared: the arena is the boss's ground
  for (let i = OBS.length - 1; i >= 0; i--) { const o = OBS[i]; if (o.z1 < dist + 70 && o.z2 > dist - 3) { poolPut(o.obj); OBS.splice(i, 1); } }
  for (let i = COINS.length - 1; i >= 0; i--) if (COINS[i].z < dist + 70 && COINS[i].z > dist - 3) COINS.splice(i, 1);
  for (let i = PUS.length - 1; i >= 0; i--) { const p = PUS[i]; if (p.z < dist + 70 && p.z > dist - 3) { poolPut(p.obj); PUS.splice(i, 1); } }
  arnDecor().visible = true; ARN.g.userData.stones.scale.y = 0.02;
  bigText(def.intro, 1.8); bigText('MEYDAN SAVAŞI!', 1.2); sfx('roar'); sfx('rumble'); addShake(6); dangerPulse(1); buzz([40, 60, 40]);
  return true;
}
function arnEnd(hard) {
  arnClearHaz();
  if (ARN.mk) ARN.mk.visible = false;
  if (ARN.on && !hard) ARN.done = ARN.key;
  ARN.on = false; ARN.ph = 'off'; ARN.open = 0;
  if (hard) { ARN.done = null; ARN.ramp = 1; if (ARN.g) ARN.g.visible = false; }
}
function arnNext() {
  const S = arnStage();
  if (!ARN.bag.length) { ARN.bag = arnShuf(S.pool.slice()); if (ARN.last && ARN.bag[0] === ARN.last && ARN.bag.length > 1) ARN.bag.push(ARN.bag.shift()); }
  ARN.last = ARN.bag.shift(); return ARN.last;
}
function arnRage() {
  ARN.st++; ARN.bag = [];
  bigText(ARN_DEF[ARN.kind].name + ' ÖFKELENDİ!', 1.6); bigText(ARN.st === 2 ? 'II. EVRE' : 'III. EVRE · SON', 1.2);
  sfx('roar'); addShake(8); dangerPulse(1); buzz([60, 40, 60]); ARN.gap = 1.4;
}
function arnHit() {
  ARN.open = 0; ARN.rec = 0.9; ARN.hitT = 0.4; ARN.hits++;
  if (arnWeakPos(_arV)) { const wz = dist - _arV.z; sparks(_arV.x, _arV.y, wz, 30, [0xffffff, 0xffd23a, 0xff6a2a], 8, 0.7, 0.11, 1);
    const fx = PL.x, fy = PL.y + 1.4; for (let i = 0; i < 10; i++) { const u = i / 9; addPart(lerp(fx, _arV.x, u), lerp(fy, _arV.y, u), lerp(dist, wz, u), 0, 0, 0, 0.18 + u * 0.1, 0xfff0c0, 0.07, 0, true); } }
  hitStop = 0.07; flash = Math.max(flash, 0.1); addShake(7); buzz([30, 30, 50]); sfx('crack'); sfx('thud'); sfx('roar');
  ARN.hp = Math.max(0, ARN.hp - ARN_DMG);
  const pts = 800 * mult(); score += pts; floatText('+' + pts, W / 2, H * 0.4, 1.0, 1.1);
  floatText(ARN_DEF[ARN.kind].hit, W / 2, H * 0.34, 1.1, 1.0);
  if (ARN.hp <= 0) { ARN.ph = 'down'; ARN.t = 0; arnClearHaz(); bigText('SENDELİYOR · BİTİR ONU!', 1.4); return; }
  if ((ARN.st === 1 && ARN.hp <= 66) || (ARN.st === 2 && ARN.hp <= 33)) arnRage();
}
function arnTap(x, y) {
  if (ARN.ph !== 'fight' || ARN.open <= 0 || ARN.sx < 0) return false;
  const r = Math.max(42, Math.min(W, H) * 0.13);
  if (Math.hypot(x - ARN.sx, y - ARN.sy) > r) { floatText('ISKA', x, y - 10, 0.7, 0.5); return false; }
  arnHit(); return true;
}
function arnTick(dt) {
  arnDecorTick(dt);
  if (!ARN.on) { if (ARN.ramp < 1) ARN.ramp = Math.min(1, ARN.ramp + dt / 1.6); return; }
  if (STATE === 'menu') { arnEnd(true); return; }
  if (STATE !== 'run' || PL.dead) return;
  ARN.t += dt; ARN.hitT = Math.max(0, ARN.hitT - dt); SLINES.length = 0;
  if (ARN.ph === 'in') { if (ARN.t > 2.0) { ARN.ph = 'fight'; ARN.t = 0; } return; }
  if (ARN.ph === 'down') { if (ARN.t > 1.2) { ARN.ph = 'fin'; ARN.t = 0; finOpen__v20a(ARN.who); } return; }
  if (ARN.ph === 'fin') { if (FIN.ph === 'done' || FIN.ph === 'off' || ARN.t > 20) { ARN.ph = 'out'; ARN.t = 0; } return; }
  if (ARN.ph === 'out') { arnEnd(false); bigText('YOL AÇILDI!', 1.0); return; }
  // fight
  arnHazTick(dt);
  const S = arnStage();
  if (ARN.open > 0) {
    ARN.open -= dt;
    if (ARN.auto && S.open - ARN.open > 0.35) { arnHit(); return; }
    if (ARN.open <= 0) { ARN.rec = 0.7; sfx('roar'); floatText('KALKTI!', W / 2, H * 0.4, 0.9, 0.8); }
    return;
  }
  if (ARN.rec > 0) { ARN.rec -= dt; if (ARN.rec <= 0) ARN.gap = 0.6; return; }
  if (ARN.cur) { ARN.cur.t += dt; if (ARN.cur.t >= ARN.cur.end && !ARN_HAZ.length) { ARN.cur = null; ARN.n++; ARN.gap = S.gap; } return; }
  ARN.gap -= dt; if (ARN.gap > 0) return;
  if (ARN.n >= S.n) { ARN.n = 0; ARN.open = S.open; if (!ARN.hint.open) { ARN.hint.open = true; bigText(ARN_DEF[ARN.kind].weak, 1.3); } sfx('grunt'); return; }
  arnLaunch(arnNext());
}

/* ---- Tepegöz in the arena: poses ---- */
function arnPoseTG(dt) {
  const R = TG.R, o = TG.obj; if (!R || !o) return;
  o.visible = true;
  const bz = zOf(dist - ARN_BZ);   // 15 m ahead
  let x = 0, z = bz, y = 0;
  if (ARN.ph === 'in') { const u = smooth(clamp(ARN.t / 1.2, 0, 1)); x = lerp(ARN.from.x, 0, u); z = lerp(ARN.from.z, bz, u); y = 6 * Math.sin(u * PI); if (ARN.t > 1.2 && !ARN.land) { ARN.land = true; sfx('stomp'); sfx('thud'); addShake(9); for (let i = 0; i < 30; i++) addPart(rnd(-3, 3), 0.3, dist - bz + rnd(-2, 2), rnd(-5, 5), rnd(2, 6), rnd(-3, 3), 0.8, 0x7a6a58, 0.12, 10); } }
  else ARN.land = false;
  o.position.set(x, y, z);
  // the pose: what he is doing now
  const br = Math.sin(time * 1.6), c = ARN.cur, h0 = ARN_HAZ.find((h) => h.t >= 0 && !h.done);
  let kneel = 0, armsUp = 0, throwR = 0, slam = 0, log = 0;
  if (ARN.open > 0 || ARN.ph === 'down' || ARN.ph === 'fin') kneel = 1;
  else if (ARN.rec > 0) kneel = clamp(ARN.rec / 0.7, 0, 1);
  if (c && h0) {
    const w = clamp(h0.t / h0.tw, 0, 1);
    if (h0.k === 'rock') throwR = h0.t < h0.tw ? smooth(w) : Math.max(0, 1 - (h0.t - h0.tw) * 5) * -1;
    if (h0.k === 'wave') { armsUp = h0.t < h0.tw ? smooth(w) : 0; slam = h0.t >= h0.tw ? Math.max(0, 1 - (h0.t - h0.tw) * 2) : 0; }
    if (h0.k === 'log') log = h0.t < h0.tw ? smooth(w) : Math.max(0, 1 - (h0.t - h0.tw) * 4);
  }
  const K = (a, b, k) => a + (b - a) * k;
  R.root.rotation.set(0, 0, 0);
  R.hips.position.y = K(3.45 + 0.04 * br, 2.05, kneel) - 0.4 * slam; R.hips.rotation.set(0, 0, 0);
  R.torso.rotation.set(K(0.08, 0.85, kneel) + 0.5 * slam - 0.25 * log, 0.25 * Math.max(0, throwR), 0); R.torso.scale.set(1 + 0.012 * br, 1 + 0.02 * br, 1);
  R.head.rotation.set(K(-0.12, -0.75, kneel) - 0.2 * slam, 0, ARN.hitT > 0 ? Math.sin(time * 50) * 0.15 : 0);
  R.hpL.rotation.set(K(-0.15, -1.45, kneel), 0, 0.12); R.hpR.rotation.set(K(0.1, 0.3, kneel), 0, -0.12);
  R.knL.rotation.set(K(0.25, 1.5, kneel), 0, 0); R.knR.rotation.set(K(0.2, 2.05, kneel), 0, 0); if (R.ftR) R.ftR.rotation.set(0.9 * kneel, 0, 0);
  const shX = K(0.2, 0.6, kneel), elX = K(-0.4, -0.2, kneel);
  R.shL.rotation.set(shX + 2.8 * armsUp + 2.8 * log, 0, 0.25 * (1 - armsUp - log)); R.elL.rotation.set(elX * (1 - armsUp), 0, 0);
  R.shR.rotation.set(shX + 2.8 * Math.max(armsUp, log, Math.max(0, throwR)) + 1.2 * Math.min(0, throwR), 0, -0.25 * (1 - armsUp - log)); R.elR.rotation.set(elX * (1 - Math.max(armsUp, Math.max(0, throwR))), 0, 0);
  if (slam > 0) { TG.obj.updateMatrixWorld(true); tgAim(R.shL, R.elL, -1.2, 0, bz + 3.5, slam); tgAim(R.shR, R.elR, 1.2, 0, bz + 3.5, slam); }
  // the eye: wide and burning while he is open
  const open = ARN.open > 0;
  R.jawO = K(R.jawO || 0, ARN.hitT > 0 || armsUp > 0.6 ? 1 : open ? 0.5 : 0.1, Math.min(1, dt * 10));
  R.jaw.visible = R.maw.visible = R.jawO > 0.04; R.jaw.rotation.x = 0.62 * R.jawO; R.maw.scale.set(1, 0.3 + R.jawO, 1);
  R.lid.visible = false; R.eye.visible = true;
  R.eye.scale.setScalar((open ? 1.7 + 0.3 * Math.sin(time * 14) : 1.0) * (ARN.hitT > 0 ? 0.6 : 1));
  // a log in his hands: carried over the head during the wind-up
  if (log > 0 && h0 && !h0.obj) { const L = arnLogObj(); R.head.getWorldPosition(_arV); L.position.set(0, _arV.y + 1.2, _arV.z + 0.6); L.rotation.set(0, 0, 0); }
  if (c && h0 && h0.k === 'rock' && !h0.obj && h0.t > h0.tw * 0.25) { if (!h0.held) h0.held = arnRockObj(); const p = arnHand(); h0.held.position.set(p.x, p.y + 0.6, p.z); }
  for (const h of ARN_HAZ) if (h.held && h.obj) { h.held.visible = false; h.held = null; }
}
// where the glowing weak point is on the screen (for the tap and the ring)
function arnScreen() {
  if (ARN.open <= 0) { ARN.sx = -1; if (ARN.mk) ARN.mk.visible = false; return; }
  if (!arnWeakPos(_arV)) return;
  if (!ARN.mk) { const t = new THREE.CanvasTexture(finMarkCanvas()); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; ARN.mk = new THREE.Sprite(keepAlpha(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, fog: false }))); ARN.mk.renderOrder = 990; scene.add(ARN.mk); }
  ARN.mk.visible = true; ARN.mk.position.copy(_arV); const p = 1.7 + 0.3 * Math.sin(time * 12); ARN.mk.scale.set(p, p, 1); ARN.mk.material.rotation = time * 1.5;
  const s = toScreen(_arV.x, _arV.y, _arV.z); ARN.sx = s[0]; ARN.sy = s[1];
}
function arnHud() {
  if (!ARN.on || STATE !== 'run' || ARN.ph === 'fin' || ARN.ph === 'out') return;
  const D = ARN_DEF[ARN.kind], bw = Math.min(220, W - 100), bx = Math.round(W / 2 - bw / 2), by = 128, bh = 8;
  const k = ARN.hp / ARN.max, sx = ARN.hitT > 0 ? Math.round(Math.sin(time * 70) * 2) : 0;
  drawText(D.name + (ARN.st > 1 ? (ARN.st === 2 ? ' · II' : ' · III') : ''), W / 2, by - 12, ARN.st >= 3 ? 12 : 9, 1, 'center', 8);
  ctx.fillStyle = 'rgba(16,10,14,0.9)'; ctx.fillRect(bx - 2 + sx, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = '#2a1214'; ctx.fillRect(bx + sx, by, bw, bh);
  ctx.fillStyle = ARN.hitT > 0 && Math.floor(ARN.hitT * 20) % 2 ? '#ffffff' : ARN.st >= 3 ? '#e8402c' : ARN.st === 2 ? '#e0702a' : '#c83a3a';
  ctx.fillRect(bx + sx, by, Math.round(bw * k), bh);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(bx + sx, by, Math.round(bw * k), 2);
  ctx.fillStyle = '#1a0e10'; for (const t of [0.33, 0.66]) ctx.fillRect(bx + sx + Math.round(bw * t), by - 1, 1, bh + 2);
  if (ARN.open > 0 && ARN.sx >= 0) {
    const r = Math.round(Math.max(42, Math.min(W, H) * 0.13) * 0.6);
    if (Math.floor(time * 8) % 2) { ctx.strokeStyle = 'rgba(255,224,138,0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Math.round(ARN.sx), Math.round(ARN.sy), r, 0, PI * 2); ctx.stroke(); }
    const S = arnStage(), w2 = Math.round(bw * 0.5 * Math.max(0, ARN.open) / S.open);
    ctx.fillStyle = '#ffd23a'; ctx.fillRect(Math.round(W / 2 - w2), by + bh + 4, w2 * 2, 2);
    if (Math.floor(time * 6) % 3) drawText(D.weak, W / 2, Math.round(H * 0.64), 9, W >= 300 ? 2 : 1, 'center', 8);
  }
}

/* ---- wiring ---- */
function finOpen(who) {
  if (STATE === 'run' && arnFor(who) && ARN.done !== arnKey(who) && !ARN.on) { if (arnStart(who)) return; }
  finOpen__v20a(who);
}
function bdStart(who) { if (arnFor(who)) { bdEnd(); return; } bdStart__v20a(who); }
function tgUpdate__v6(dt) { if (ARN.on && ARN.who === 'tg') { arnPoseTG(dt); return; } tgUpdate__v20o(dt); }
function dashMul() { return ARN.on ? 0 : dashMul__v20a() * ARN.ramp; }
function tap(x, y) {
  if (STATE === 'run' && ARN.on && FIN.ph === 'off') { arnTap(x, y); return; }
  tap__v20a(x, y);
}
function update(dt) {
  update__v20a(dt);
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  arnTick(rdt);
  if (ARN.on) arnScreen();
}
function drawHUD() { drawHUD__v20a(); arnHud(); }
function resetRun() { resetRun__v20a(); arnEnd(true); ARN.hint = {}; }
