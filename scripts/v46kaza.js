/* ===================== V46 · A CRASH IS A CRASH =====================
   What is heavy (a train, a wall of logs, a tower, the divider of a fork) stops him: the run ends where he hit it, he falls back on the road and
   the thing stays standing. What is light (a beam, a cart, a bush) breaks and costs health. A pit is a fall. Only three things get him past
   something heavy: the shield breaks it to pieces, the horse throws him onto its roof, and the talisman raises him again.
   ===== */
let HVY46w = (o) => !!o && (o.type === 'block' || o.type === 'moving' || o.kind === 'g41x' || o.kind === 'ayr_head' || o.kind === 'ayr_div');
const HVY46 = (o) => HVY46w(o);
const KZ46 = { t: 0, o: null, z0: 0, dx: 0, hit: false };
{ const f = hpCrash; hpCrash = function (hit, o) {
  const heavy = hit !== 'fall' && HVY46(o); if (!heavy && hit !== 'fall') return f(hit, o); if (FG.on || ARN.on || REALM.on) return f(hit, o);
  if (heavy) {   // an armour power that throws things back breaks it; nothing lets him walk through
    const toy = petOn('toygar') && PETR.shT <= 0, itm = EQS.ef.itme && EQR.pushT <= 0;
    if (toy || itm) { if (toy) PETR.shT = 30 / petK(); else EQR.pushT = 25 / EQS.ef.itme; brk46(o, toy ? 'Toygar kalkanı!' : 'Geri itme!'); return true; }
  }
  HP.v = 0; if (PG.r) PG.r.cleanFrom = dist; return false;
}; }
function brk46(o, w) {   // the whole thing flies apart in front of him
  smash(o); o.gone = true; PL.inv = Math.max(PL.inv, 0.7); hitStop = Math.max(hitStop, 0.1); kickCam(1); addShake(7); buzz([30, 20, 60]); sfx('boulder'); sfx('crash');
  const x = laneX(o.lane), z = Math.max(o.z1, dist) + 0.8; for (let i = 0; i < 26; i++) addPart(x + rnd(-1, 1), rnd(0.3, 2.4), z + rnd(0, 3), rnd(-6, 6), rnd(2, 9), speed + rnd(-2, 8), rnd(0.6, 1.1), pick(BRK_C[themeAt(z) % BRK_C.length]), rnd(0.14, 0.34), -18);
  if (w) floatText(w, W / 2, H * 0.38, 1, 0.9);
}
{ const f = usePU; usePU = function (t) { const r = f(t); if (t === 'shield' && KZ46.o && HVY46(KZ46.o)) brk46(KZ46.o, 'Kalkan kırıldı!'); return r; }; }
{ const f = horseSave; horseSave = function (hit) { const o = KZ46.o, r = f(hit); if (r && HVY46(o) && hit !== 'fall') { PL.inv = Math.max(PL.inv, 0.5); if (o.h) { ledgeGrab(o); PL.mantleL = 0.4; } else brk46(o); } return r; }; }
{ const f = die; die = function (reason, o) {
  if (PL.dead) return; const h = reason === 'crash' && HVY46(o); f(reason, o); KZ46.t = 0; KZ46.hit = h; HP.v = reason === 'caught' ? HP.v : 0; if (reason !== 'crash') return;
  PL.vy = 0; if (h && o.kind !== 'kaya46') { dist = Math.min(dist, o.z1 - 0.42); KZ46.z0 = dist; } hitStop = Math.max(hitStop, 0.14); kickCam(1); addShake(6); sfx('boulder'); sfx('smack');
  rfx46('star', PL.x, PL.y + 1.15, dist + 0.5, 3.0, 3.0, 0.24, 'blood'); rfx46('burst', PL.x, PL.y, dist + 0.4, 3.0, 2.4, 0.5, 'dust');
}; }
const rfx46 = (k, x, y, z, w, h, T, el) => { const s = STATE; STATE = 'run'; rfx(k, x, y, z, w, h, T, el, { up: k !== 'star' }); STATE = s; };
{ const f = updateDeath; updateDeath = function (dt) {   // the blow, a step back, down on the road; he stays there
  if (deathReason !== 'crash') { f(dt); return; } PL.deadT += dt; const t = PL.deadT, a = t - dt; PL.y = Math.max(PL.ground, PL.y - (t > 0.1 ? 9 * dt : 0));
  const back = (u) => 0.95 * smooth(clamp((u - 0.1) / 0.45, 0, 1)); dist -= back(t) - back(a);
  if (a < 0.5 && t >= 0.5) { sfx('thump'); buzz(40); addShake(3); rfx46('wave', PL.x, PL.ground, dist, 2.8, 0.8, 0.4, 'dust'); for (let i = 0; i < 12; i++) dust32(PL.x + rnd(-0.6, 0.6), PL.ground + 0.08, dist + rnd(-0.5, 0.5), rnd(-1.4, 1.4), rnd(0.3, 0.9), rnd(-0.6, 0.6), rnd(0.4, 0.7), rnd(0.5, 0.8), 0.5); }
}; }
const KZP46 = [   // [time, body lean, hips down, arms, knees, neck]: pressed against it, thrown back, on the ground
  [0, 0.10, 0, { sL: 2.2, sR: 2.0, sLz: 0.9, sRz: -0.9, eL: 0.7, eR: 0.8, hL: 0.5, hR: -0.2, kL: -0.7, kR: -0.5, neckX: 0.45 }],
  [0.12, 0.02, 0.05, { sL: 2.4, sR: 2.2, sLz: 1.1, sRz: -1.1, eL: 0.5, eR: 0.5, hL: 0.7, hR: 0, kL: -0.9, kR: -0.7, neckX: 0.3 }],
  [0.32, 0.75, 0.30, { sL: 1.2, sR: 1.0, sLz: 1.2, sRz: -1.3, eL: 0.4, eR: 0.4, hL: 0.9, hR: 0.5, kL: -0.9, kR: -1.1, neckX: -0.4 }],
  [0.52, 1.46, 0.64, { sL: 0.5, sR: 0.4, sLz: 1.35, sRz: -1.25, eL: 0.35, eR: 0.5, hL: 0.35, hR: 0.1, kL: -0.7, kR: -0.15, neckX: -0.1 }],
  [0.66, 1.38, 0.60, { sL: 0.6, sR: 0.5, sLz: 1.3, sRz: -1.2, eL: 0.35, eR: 0.5, hL: 0.5, hR: 0.15, kL: -0.9, kR: -0.2, neckX: 0.1 }],
  [0.82, 1.47, 0.64, { sL: 0.5, sR: 0.4, sLz: 1.35, sRz: -1.25, eL: 0.35, eR: 0.5, hL: 0.4, hR: 0.1, kL: -0.8, kR: -0.15, neckX: -0.1 }]];
function kzPose46(P, HB) {
  const t = PL.deadT; let i = 0; while (i < KZP46.length - 2 && t > KZP46[i + 1][0]) i++; const A = KZP46[i], B = KZP46[i + 1], u = smooth(clamp((t - A[0]) / (B[0] - A[0]), 0, 1));
  for (const k in A[3]) P[k] = lerp(A[3][k], B[3][k], u); P.bodyX = lerp(A[1], B[1], u); P.hipsY = HB - lerp(A[2], B[2], u); P.flare = 0.3; P.flut = 0.02; return P;
}
const _storyGo46 = storyGo; storyGo = function () { if (typeof fkOff === 'function') fkOff(); return _storyGo46(); };   // whoever spoke at the start stays behind
{ const f = updateCamera; updateCamera = function (dt) {   // the camera draws back from the fallen man
  f(dt); if (homeOn() || !PL.dead || deathReason !== 'crash') return; const k = smooth(clamp((PL.deadT - 0.12) / 0.7, 0, 1)); camera.position.z += 1.9 * k; camera.position.y += 0.7 * k; camera.updateMatrixWorld();
}; }
{ const f = pgDrawToast; pgDrawToast = function () { if (STATE !== 'dying' && STATE !== 'count') f(); }; }   // good news waits until he is up again
