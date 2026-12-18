/* ===== V18-B · YARIŞ GÜÇLERİ VE YARIŞ PATRONLARI: only while racing a ghost (KENDİNLE YARIŞ included).
   Race powers: glowing rune stones on the road every ~260 m, the same kind in the same place for both runners (drawn from the
   run's seed). Taken, they work at once:
     ATEŞ TOPU  a fireball flies to the rival: he stops for 1.5 s        SARMAŞIK  vines hold him for 2 s
     BATAKLIK   mud under his feet: half speed for 4 s                   BÜYÜ      a kam's spell: half speed for 5 s
     YEL HIZI   your own speed ×1.22 for 4 s, passing through            KALKAN    the shield for you
   The ghost is a recording and cannot really be stopped: a hit puts it back by the metres it would have lost (RACE.pen), on
   the road and in the result (who went further counts the rival's distance less the penalty).
   Race bosses: at 1.5, 4.5 and 7.5 km (the middle of a land, kept free of the Anka, the realm and the horse in a race) the land's chaser comes as a race boss; for 40-50 s it attacks harder and harder (the chaser's
   own attacks, levels rising, drawn from the seed so both runners meet the same) and then withdraws. Living through it pays.
   ASSET SLOT (race powers): rpwObj(), RPW_K colours; (race boss): the land's chaser (CHASE) ===== */
const RPW_K = {
  fire: { n: 'ATEŞ TOPU', c: 0xff8a2a, c2: 0xffd23a, w: 22, d: 1.5, k: 0, txt: 'DURDU' },
  vine: { n: 'SARMAŞIK', c: 0x7ab040, c2: 0xb8d870, w: 18, d: 2, k: 0, txt: 'SARMAŞIĞA TAKILDI' },
  mud: { n: 'BATAKLIK', c: 0xa8702a, c2: 0xe8c890, w: 16, d: 4, k: 0.5, txt: 'BATAKLIĞA BATTI' },
  spell: { n: 'BÜYÜ', c: 0x8a5ad8, c2: 0xd8b8ff, w: 14, d: 5, k: 0.5, txt: 'BÜYÜLENDİ' },
  haste: { n: 'YEL HIZI', c: 0xfff0c8, c2: 0xffe08a, w: 15 },
  shield: { n: 'KALKAN', c: 0xa8c8e8, c2: 0xffffff, w: 15 }
};
const RPW_IDS = Object.keys(RPW_K), RPW_GAP = 260, RPW_0 = 220;
const RPW = { k: 0, list: [], fx: [], balls: [] };
const RBOSS_KM = [1500, 4500, 7500];
// in a race the boss's stretch of each land is kept for it: no Anka flight, realm or horse ride is planned there
const RBOSS_ZONE = [-150, 1300];
function rbZone(z) { return raceLive() && RBOSS_KM.some((k) => z > k + RBOSS_ZONE[0] && z < k + RBOSS_ZONE[1]); }
const ankaPlan__v18b = ankaPlan, horsePlan__v18b = horsePlan, realmPlan__v18b = realmPlan;
ankaPlan = function (z0) { return rbZone(z0) ? false : ankaPlan__v18b.apply(this, arguments); };
horsePlan = function (z0) { return rbZone(z0) ? false : horsePlan__v18b.apply(this, arguments); };
realmPlan = function (z0) { return rbZone(z0) ? false : realmPlan__v18b.apply(this, arguments); };
const RBOSS_PLAN = [[1, 1, 2, 2, 3, 3], [2, 2, 3, 3, 4, 4, 4], [3, 3, 4, 4, 5, 5, 5, 5]];
// the attacks are tied to metres of the road being built (never to seconds), so the road is the same at any frame rate
const RBOSS_GAPM = [125, 120, 110], RBOSS_PAY = [150, 300, 500];
const RBOSS = { i: 0, on: false, t: 0, n: 0, hp0: 100 };
function raceLive() { return RACE.on && RACE.g && !stOn(); }

/* ---- the rival's place, less the penalty ---- */
function ghAtP(t) { const a = ghAt(RACE.g, t); return { d: a.d - (RACE.pen || 0), x: a.x, y: a.y, done: a.done }; }

/* ---- the rune stones ---- */
function rpwObj(id) {
  const K = RPW_K[id];
  return poolGet('rpw:' + id, () => {
    const g = new THREE.Group();
    const m1 = curveMat(new THREE.MeshBasicMaterial({ color: K.c })), m2 = curveMat(new THREE.MeshBasicMaterial({ color: K.c2 }));
    const a = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), m1); a.scale.y = 1.4; g.add(a);
    const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), m2); b.position.z = 0.45; g.add(b);
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), m2); c.position.z = -0.45; g.add(c);
    g.userData.spin = a; noCull(g);
    return g;
  });
}
function rpwFree(lane, z) {
  for (const o of OBS) {
    if (o.gone || o.z2 < z - 4 || o.z1 > z + 4) continue;
    if (o.lane == null || o.lane === lane || o.type === 'gate' || o.hw > 2) return false;
  }
  return true;
}
// the next stone, 110 m ahead of the runner: its kind and lane come from the seed, never from this device
function rpwSpawn() {
  const z = RPW_0 + RPW.k * RPW_GAP;
  if (z - dist > 110) return;
  const r = genSeed(7000 + RPW.k); RPW.k++;
  if (z < dist + 30 || chBusyRace()) return;
  let w = r() * RPW_IDS.reduce((s, k) => s + RPW_K[k].w, 0), id = RPW_IDS[0];
  for (const k of RPW_IDS) { w -= RPW_K[k].w; if (w <= 0) { id = k; break; } }
  const l0 = Math.floor(r() * 3) - 1, lanes = [l0, ((l0 + 2) % 3) - 1, ((l0 + 3) % 3) - 1];
  const lane = lanes.find((l) => rpwFree(l, z));
  if (lane == null) return;
  const o = rpwObj(id);
  RPW.list.push({ id, lane, z, obj: o, t: r() * 6 });
}
function chBusyRace() { return TG.on || CR.on || BIO.on || ANKA.ph !== 'off' || HORSE.ph !== 'off' || REALM.ph !== 'off' || REALM.on || FIN.ph !== 'off'; }
function rpwClear() { for (const p of RPW.list) { poolPut(p.obj); } RPW.list = []; for (const b of RPW.balls) scene.remove(b.m); RPW.balls = []; RPW.fx = []; }

/* ---- taking one ---- */
function rpwTake(id) {
  const K = RPW_K[id];
  sfx('power'); buzz(25);
  if (id === 'haste') { BOOST.t = Math.max(BOOST.t, 4); PL.inv = Math.max(PL.inv, 4); bigText(K.n + '!', 1.0); return; }
  if (id === 'shield') { activatePU('shield', false); bigText(K.n + '!', 1.0); return; }
  const a = ghAtP(runTime);
  if (a.done) { floatText(K.n + ': RAKİBİN KOŞUSU BİTMİŞ', W / 2, H * 0.34, 0.9, 1.4); return; }
  const rel = a.d - dist;
  if (id === 'fire' && rel > 1 && rel < 95) RPW.balls.push({ m: rpwBall(), t: 0, dur: Math.min(0.9, 0.3 + rel / 90), x0: PL.x, y0: PL.y + 1.4, d0: dist + 0.5 });
  else rpwHit(id);
  bigText(K.n + '!', 1.0);
}
function rpwBall() {
  const m = new THREE.Mesh(cached('rpw:ball', () => new THREE.OctahedronGeometry(0.34, 1)), curveMat(new THREE.MeshBasicMaterial({ color: 0xffa83a })));
  noCull(m); scene.add(m); return m;
}
function rpwHit(id) {
  const K = RPW_K[id];
  RPW.fx.push({ id, t: K.d, k: K.k, m: 0 });
  floatText((RACE.g.name || 'RAKİP').slice(0, 9) + ' ' + K.txt + '!', W / 2, H * 0.3, 1.0, 1.5);
  const a = ghAtP(runTime);
  if (a.d - dist > -3 && a.d - dist < 95) sparks(a.x, a.y + 1.0, a.d, 24, [K.c, K.c2, 0xffffff], 5, 0.6, 0.1, 1);
}

/* ---- every frame of a race ---- */
function rpwTick(dt) {
  if (!raceLive()) { if (RPW.list.length || RPW.balls.length) rpwClear(); return; }
  if (STATE !== 'run') return;
  rpwSpawn();
  for (let i = RPW.list.length - 1; i >= 0; i--) {
    const p = RPW.list[i], rel = p.z - dist; p.t += dt;
    const x = laneX(p.lane), y = 1.4 + Math.sin(p.t * 3) * 0.12;
    p.obj.position.set(x, y, zOf(p.z)); p.obj.rotation.y = p.t * 1.8;
    if (rel < -3) { poolPut(p.obj); RPW.list.splice(i, 1); continue; }
    if (rel < 90 && Math.random() < 0.6 * FR) addPart(x + rnd(-0.3, 0.3), y + rnd(-0.3, 0.4), p.z, 0, rnd(0.4, 1), 0, rnd(0.4, 0.7), pick([RPW_K[p.id].c, RPW_K[p.id].c2]), 0.06, -0.5, true);
    if (Math.abs(rel) < 1.4 && Math.abs(PL.x - x) < 1.1 && PL.y < 2.6 && !PL.dead) {
      sparks(x, y, p.z, 20, [RPW_K[p.id].c, RPW_K[p.id].c2, 0xffffff], 4, 0.5, 0.09, 1);
      poolPut(p.obj); RPW.list.splice(i, 1); rpwTake(p.id);
    }
  }
  const a = ghAtP(runTime);
  for (let i = RPW.balls.length - 1; i >= 0; i--) {
    const b = RPW.balls[i]; b.t += dt; const k = Math.min(1, b.t / b.dur);
    const d = lerp(b.d0, a.d, k), x = lerp(b.x0, a.x, k), y = lerp(b.y0, a.y + 1.1, k) + Math.sin(k * PI) * 1.2;
    b.m.position.set(x, y, zOf(d)); b.m.rotation.x += dt * 9;
    if (Math.random() < 0.8 * FR) addPart(x, y, d, 0, rnd(0, 0.6), 0, rnd(0.25, 0.45), pick([0xff8a2a, 0xffd23a, 0xff5a2a]), 0.08, 0, true);
    if (k >= 1) { scene.remove(b.m); RPW.balls.splice(i, 1); rpwHit('fire'); sfx('boulder'); }
  }
  // the penalty: while an effect holds, the rival loses what he would have run in that time (more of it for a stop than a slowing)
  if (RPW.fx.length && !a.done) {
    let k = 1; for (const f of RPW.fx) k = Math.min(k, f.k);
    const g = RACE.g, i = Math.min(g.n - 2, Math.max(0, Math.floor(runTime / GH_DT))), v = Math.max(0, (g.D[i + 1] - g.D[i]) / GH_DT);
    RACE.pen = (RACE.pen || 0) + v * (1 - k) * dt;
  }
  for (let i = RPW.fx.length - 1; i >= 0; i--) {
    const f = RPW.fx[i]; f.t -= dt; f.m += dt;
    const rel = a.d - dist;
    if (rel > -3 && rel < 95 && Math.random() < 0.6 * FR) {
      const K = RPW_K[f.id];
      if (f.id === 'mud') addPart(a.x + rnd(-0.6, 0.6), 0.1, a.d + rnd(-0.5, 0.5), 0, rnd(0.3, 1.0), 0, rnd(0.4, 0.7), pick([K.c, K.c2, 0x4a3a22]), 0.09, -2, false);
      else if (f.id === 'vine') addPart(a.x + rnd(-0.5, 0.5), rnd(0, 1.2), a.d + rnd(-0.3, 0.3), 0, rnd(1, 2.4), 0, rnd(0.3, 0.6), pick([K.c, K.c2, 0x3a5a22]), 0.08, -1, false);
      else if (f.id === 'spell') { const an = f.m * 8; addPart(a.x + Math.cos(an) * 0.7, a.y + 1.0 + Math.sin(f.m * 3) * 0.5, a.d + Math.sin(an) * 0.7, 0, 0.3, 0, 0.5, pick([K.c, K.c2]), 0.07, 0, true); }
      else addPart(a.x + rnd(-0.3, 0.3), a.y + rnd(0.6, 1.6), a.d, 0, rnd(0.5, 1.5), 0, 0.4, pick([0xff8a2a, 0x3a2a22, 0xffd23a]), 0.08, -0.5, true);
    }
    if (f.t <= 0) RPW.fx.splice(i, 1);
  }
  // a held rival stumbles where he stands
  if (RACE.R && RACE.R.root.visible && RPW.fx.some((f) => f.k === 0)) { RACE.R.root.rotation.z = Math.sin(time * 14) * 0.18; RACE.R.root.rotation.x = 0.25; }
  else if (RACE.R) { RACE.R.root.rotation.z = 0; RACE.R.root.rotation.x = 0; }
}

/* ---- the race boss ---- */
function rbTick(dt) {
  if (!raceLive() || STATE !== 'run') return;
  if (!RBOSS.on) {
    if (RBOSS.i >= RBOSS_KM.length || dist < RBOSS_KM[RBOSS.i] || chBusyRace() || PL.dead) return;
    Object.assign(RBOSS, { on: true, t: 0, n: 0, hp0: HP.v });
    bigText('YARIŞ PATRONU: ' + chaserName(), 1.6); bigText((RBOSS.i + 1) + '. SINAV · DAYAN!', 1.2);
    sfx('stomp'); buzz([50, 40, 50]); addShake(5); GL.t = Math.max(GL.t, GLITCH_TIME);
    return;
  }
  RBOSS.t += dt; GL.t = Math.max(GL.t, 0.5);
  const plan = RBOSS_PLAN[RBOSS.i];
  if (RBOSS.n < plan.length && SP.cursor >= RBOSS_KM[RBOSS.i] + 150 + RBOSS.n * RBOSS_GAPM[RBOSS.i] && !chBusyRace() && !PL.dead) {
    const mr = Math.random, gr = GEN.r; GEN.r = genSeed(9100 + RBOSS.i * 40 + RBOSS.n); Math.random = GEN.f;
    // the same for every runner: no stun from gear or companions, the speed of that metre, the middle lane as the start, its own last kind
    const sp = speed, ln = PL.lane, lk = HP.lastKind; speed = speedFor(Math.max(0, SP.cursor - 150)); PL.lane = 0; HP.lastKind = RBOSS.lk || '';
    let okp = false; try { okp = chPlace__v12a(plan[RBOSS.n]); } finally { Math.random = mr; GEN.r = gr; speed = sp; PL.lane = ln; RBOSS.lk = HP.lastKind; if (!okp) HP.lastKind = lk; }
    if (okp) RBOSS.n++;
  }
  // it withdraws once its last attack has gone by
  if (RBOSS.n >= plan.length && !OBS.some((o) => !o.gone && /^ch_/.test(o.kind) && o.z2 > dist - 2)) {
    const pay = RBOSS_PAY[RBOSS.i];
    RBOSS.on = false; RBOSS.i++;
    if (!PL.dead) { coinsRun += pay; score += pay * 10 * mult(); bigText(chaserName() + ' ÇEKİLDİ!', 1.4); floatText('SAĞ ÇIKTIN +' + pay + ' ALTIN', W / 2, H * 0.36, 1.1, 1.6); sfx('record'); }
  }
}
function rbHud() {
  if (!raceLive() || STATE !== 'run' && STATE !== 'pause') return;
  const x = 8, y = 140, w = 116;
  if (RBOSS.on) {
    const plan = RBOSS_PLAN[RBOSS.i], k = RBOSS.n / plan.length;
    R(ctx, x, y, w, 15, 8); R(ctx, x + 1, y + 1, w - 2, 13, 14);
    drawText('PATRON ' + (RBOSS.i + 1) + '/3', x + 5, y + 4, 12, 1, 'left');
    R(ctx, x + 64, y + 5, 46, 5, 8); ctx.fillStyle = '#c8242c'; ctx.fillRect(x + 64, y + 5, Math.round(46 * (1 - k)), 5);
  } else if (RACE.pen > 0.5) {
    drawText('RAKİP -' + fmtInt(Math.round(RACE.pen)) + ' M GERİ İTİLDİ', x + 2, y + 2, 13, 1, 'left');
  }
}

/* ---- hooks ---- */
function ghTick(dt) { ghTick__v18b(dt); rpwTick(dt); rbTick(dt); }
function drawHUD() { drawHUD__v18b(); rbHud(); }
function resetRun() { resetRun__v18b(); RACE.pen = 0; RPW.k = 0; rpwClear(); Object.assign(RBOSS, { i: 0, on: false, t: 0, n: 0, lk: '' }); }
