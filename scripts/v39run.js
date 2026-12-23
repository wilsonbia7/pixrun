/* ===== V39-A · the run answers. Every hit has a frame that holds, a drawn blow, a weight in the sound and a jolt of the lens; the hero looks round,
   twirls the blade and flinches; a struck enemy flies off the road; the texts of the run stand in one column and never lie on each other.
   ASSET SLOT (run blows): RFX uses the drawn strips of FXB38; FLR = the hero's little habits ===== */
const RFX = { L: [], V: [], fly: [], slow: 0, punch: 0, roll: 0, dip: 0, dipV: 0, run: 0, far: 0, near: 0, nearS: 1 };
const RFX_E = { dust: [0xe8d8b8, 0xb89c78, 0x7a6450], gold: [0xfff8d8, 0xffc23a, 0x9a6a2a], blood: [0xffe0c8, 0xff4a3a, 0x5a1420], bone: [0xffffff, 0xe8d0a8, 0x8a7258] };
function rfx(k, x, y, wz, w, h, T, el, o) {   // one drawn blow on the road: k = burst, wave, star; el = RFX_E name or [light, body, dark]
  if (STATE !== 'run' || QUAL.idx > 3) return; o = o || {}; let q = RFX.L.find((v) => !v.visible);
  if (!q) { if (RFX.L.length > 13) return; q = new THREE.Mesh(BK_FX.g || (BK_FX.g = new THREE.PlaneGeometry(1, 1)), bkMat()); q.frustumCulled = false; q.renderOrder = 5; q.visible = false; scene.add(q); RFX.L.push(q); }
  const u = q.material.uniforms, C = RFX_E[el] || el || RFX_E.dust; u.tB.value = bkTex(k); u.uF.value = 0; u.uA.value = 1; u.uG.value = el === 'dust' ? 0 : 0.16; u.c1.value.set(C[2]); u.c2.value.set(C[1]); u.c3.value.set(C[0]); q.visible = true; q.scale.setScalar(0.0001);
  RFX.V.push({ q, t: -(o.back || 0), T, x, y, z: wz, w, h, up: o.up, rot: o.rot || 0, mir: Math.random() < 0.5, vz: o.vz || 0 });
}
function rfxTick(dt) {
  const V = RFX.V, live = STATE === 'run' || STATE === 'dying';
  for (let i = V.length - 1; i >= 0; i--) {
    const v = V[i], q = v.q; v.t += dt; const n = v.t / v.T; if (n >= 1 || !live) { q.visible = false; V.splice(i, 1); continue; } if (v.t < 0) continue;
    v.z += v.vz * dt; const u = q.material.uniforms; u.uF.value = Math.min(7, Math.floor(n * 8)); u.uA.value = n > 0.72 ? 1 - (n - 0.72) * 2.6 : 1;
    q.position.set(v.x, v.y + (v.up ? v.h * 0.46 : 0), zOf(v.z)); q.quaternion.copy(camera.quaternion); if (v.rot) q.rotateZ(v.rot); q.scale.set(v.w * (v.mir ? -1 : 1), v.h, 1);
  }
  for (let i = RFX.fly.length - 1; i >= 0; i--) {   // a beaten enemy is thrown off the road
    const f = RFX.fly[i], o = f.o; f.t += dt; if (f.t > 0.85 || !live) { o.scale.setScalar(1); o.rotation.set(0, 0, 0); poolPut(o); RFX.fly.splice(i, 1); continue; }
    f.vy -= 26 * dt; f.x += f.vx * dt; f.y = Math.max(-1, f.y + f.vy * dt); f.z += f.vz * dt; o.visible = true; o.position.set(f.x, f.y, zOf(f.z)); o.rotation.set(f.t * f.rx, f.t * f.ry, f.t * f.rz); const s = f.t < 0.09 ? 1 + 0.22 * Math.sin(f.t / 0.09 * PI) : 1 - 0.35 * smooth((f.t - 0.4) / 0.45); o.scale.set(s * (f.t < 0.09 ? 1.12 : 1), s, s);
    if (Math.random() < 0.5 * FR) addPart(f.x, f.y + 0.6, f.z, rnd(-0.4, 0.4), rnd(0, 1), 0, 0.4, 0xcbb898, 0.12, 0.5);
  }
  if (RFX.slow > 0) RFX.slow -= dt;
}
function timeScale() { return Math.min(timeScale__v39(), RFX.slow > 0 && STATE === 'run' ? 0.5 : 1); }
const kickCam = (a) => { RFX.punch = Math.max(RFX.punch, a); };

// ---- what is struck
function stkHit(o, perf) {
  if (o.gone) { stkHit__v39(o, perf); return; }
  const foe = /^mn_/.test(o.kind) || o.foe, x = laneX(o.lane), wz = (o.z1 + o.z2) / 2, y = foe ? 1.1 : Math.max(0.5, (o.h1 || 0.8) * 0.6), ob = o.obj;
  if (foe && ob && RFX.fly.length < 4) { o.obj = null; const s = STK.side * (Math.random() < 0.8 ? 1 : -1); RFX.fly.push({ o: ob, t: 0, x: ob.position.x, y: Math.max(0, ob.position.y), z: wz, vx: s * rnd(4.5, 7), vy: rnd(7, 9.5), vz: speed + rnd(4, 8), rx: rnd(-7, -4), ry: s * rnd(3, 7), rz: -s * rnd(3, 6) }); }
  stkHit__v39(o, perf);
  hitStop = Math.max(hitStop, perf ? 0.10 : foe ? 0.085 : 0.05); kickCam(perf ? 1 : foe ? 0.8 : 0.45);
  rfx('star', x, y, wz - 0.7, foe ? 2.7 : 2.0, foe ? 2.7 : 2.0, 0.2, 'gold', { rot: rnd(0, 6.3), vz: speed * 0.8 }); rfx('burst', x, 0, wz, foe ? 2.8 : 2.3, foe ? 2.8 : 2.3, 0.42, foe ? 'bone' : 'dust', { up: 1, vz: speed * 0.55 });
  sfx(foe ? 'smack' : 'split'); buzz(foe ? [18, 20, 34] : 28); FLR.cheer = 0.001;
}
function crateBreak(o, reward) {
  if (o.gone) return; const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2, C = BRK_C[(o.theme == null ? themeAt(wz) : o.theme) % BRK_C.length];
  crateBreak__v39(o, reward); if (STATE !== 'run') return; hitStop = Math.max(hitStop, 0.038); kickCam(0.4); buzz(18); sfx('split');
  rfx('burst', x, 0, wz, 2.2, 2.2, 0.38, [C[2], C[0], C[1]], { up: 1, vz: speed * 0.6 });
  for (let i = 0; i < 6; i++) addPart(x + rnd(-0.3, 0.3), rnd(0.3, 0.9), wz, rnd(-5, 5), rnd(4, 9), speed + rnd(0, 6), rnd(0.5, 0.9), pick(C), rnd(0.16, 0.28), -20);
}
function smash(o) { smash__v39(o); const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2; hitStop = Math.max(hitStop, 0.05); kickCam(0.7); sfx('split'); buzz(24); rfx('burst', x, 0, wz, 3.2, 3.2, 0.42, 'gold', { up: 1, vz: speed * 0.6 }); }
function hpCrash(hit, o) {
  const r = hpCrash__v39(hit, o); if (r && STATE === 'run') { hitStop = Math.max(hitStop, 0.09); kickCam(1); RFX.dipV -= 1.6; rfx('burst', PL.x, 0, dist + 0.7, 2.8, 2.8, 0.4, 'blood', { up: 1, vz: speed * 0.4 }); rfx('star', PL.x, PL.y + 1.1, dist + 0.6, 2.4, 2.4, 0.2, 'blood', { rot: rnd(0, 6.3), vz: speed * 0.5 }); sfx('smack'); buzz([40, 30, 60]); } return r;
}
function nearMiss() {   // a hair's breadth: time holds its breath
  const c = nearCd; nearMiss__v39(); if (nearCd === c) return; RFX.slow = 0.16; kickCam(-0.7); let b = 9, s = 1; for (const o of OBS) { const d = Math.abs((o.z1 + o.z2) / 2 - dist); if (o.passed && d < b) { b = d; s = Math.sign(laneX(o.lane) - PL.x) || (Math.random() < 0.5 ? 1 : -1); } }
  FLR.near = 0.001; FLR.nearS = s; rfx('wave', PL.x, 0, dist + 0.2, 3.0, 0.9, 0.34, 'bone', { up: 1, vz: speed * 0.7 });
}
function onLand(fs) {
  onLand__v39(fs); if (PL.dead || STATE !== 'run') return; const k = clamp((fs - 4) / 14, 0, 1); RFX.dipV -= 0.5 + 1.5 * k; if (fs < 5) return;
  if (!(PL.ground < 0.05 && zoneAt(dist) === Z_FORD)) rfx('wave', PL.x, PL.ground, dist + 0.15, 2.2 + 1.8 * k, 0.55 + 0.5 * k, 0.36, 'dust', { up: 1, vz: speed * 0.35 }); if (k > 0.35) { sfx('thump'); buzz(12); }
}
function takeCoin(c) {   // every tenth of an unbroken line sparkles louder than the last
  takeCoin__v39(c); if (STATE !== 'run') return; const t = runTime; RFX.cn = t - (RFX.ct || 0) < 0.55 ? (RFX.cn || 0) + 1 : 1; RFX.ct = t; RFX.cp = 1;
  if (RFX.cn % 10 === 0) { rfx('star', PL.x, PL.y + 1.0, dist + 0.5, 1.7, 1.7, 0.22, 'gold', { rot: rnd(0, 6.3), vz: speed }); sfx('streak'); if (RFX.cn === 30 || RFX.cn === 60 || RFX.cn === 100) { const g = RFX.cn; coinsRun += g; floatText('ALTIN ZİNCİRİ ' + g + ' · +' + g, W / 2, H * 0.42, 1, 1.1); FLR.cheer = 0.001; } }
}
Object.assign(SFX, {
  thump() { const t = AU.ac.currentTime; mzThump(t, 120, 46, 0.12, 0.34, AU.sfx); noise(0.09, { type: 'lowpass', freq: 380, vol: 0.18 }); },
  smack() { const t = AU.ac.currentTime; noise(0.03, { type: 'highpass', freq: 2600, vol: 0.34 }); mzThump(t, 190, 52, 0.15, 0.46, AU.sfx); noise(0.17, { type: 'bandpass', freq: 1500, freq2: 320, q: 0.9, vol: 0.4, when: t + 0.012 }); },
  split() { const t = AU.ac.currentTime; mzThump(t, 150, 60, 0.1, 0.3, AU.sfx); for (let i = 0; i < 4; i++) noise(0.03 + 0.02 * i, { type: 'bandpass', freq: 2300 - i * 420 + Math.random() * 300, q: 2.4, vol: 0.26 - 0.04 * i, when: t + i * 0.026 }); },
  streak() { const t = AU.ac.currentTime, b = 1046 * Math.pow(2, Math.min(5, Math.floor((RFX.cn || 10) / 10) - 1) * 2 / 12); [1, 1.5, 2].forEach((m, i) => tone(b * m, 0.09, { wave: AU.p25, vol: 0.075, when: t + i * 0.045 })); }
});

// ---- the hero's little habits: on a quiet stretch he looks back, rolls a shoulder, spins the blade; after a win he raises it
const FLR = { t: -1, k: 0, D: 1, next: 5, near: 0, nearS: 1, cheer: 0, last: -1 };
function flrPose(dt, P) {
  const calm = !PL.air && !(PL.roll > 0) && !(PL.stumbleT > 0) && STK.st < 0 && !RIDE.on && !hasPU('jetpack') && (PL.laneT || 1) >= 1, E = (u, a, b) => smooth(clamp(u / a, 0, 1)) * (1 - smooth(clamp((u - b) / (1 - b), 0, 1)));
  if (FLR.near > 0) { FLR.near += dt; const u = FLR.near / 0.5; if (u >= 1) FLR.near = 0; else { const w = E(u, 0.18, 0.45), s = FLR.nearS; P.neckY -= s * 0.75 * w; P.torsoY -= s * 0.22 * w; P.torsoZ += s * 0.20 * w; P[s > 0 ? 'sRz' : 'sLz'] *= 1 - 0.6 * w; } }
  if (FLR.cheer > 0) { FLR.cheer += dt; const u = FLR.cheer / 0.62; if (u >= 1) FLR.cheer = 0; else if (calm && u > 0.35) { const w = E((u - 0.35) / 0.65, 0.3, 0.5); P.sL = lerp(P.sL, 2.75, w * 0.9); P.sLz = lerp(P.sLz, 0.28, w); P.eL = lerp(P.eL, 0.7 + 0.5 * Math.sin(u * 20), w); P.torsoX += 0.12 * w; P.neckX += 0.08 * w; } }
  if (FLR.t < 0) { FLR.next -= dt; if (FLR.next < 0 && calm && FLR.near === 0 && FLR.cheer === 0) { let k = Math.floor(Math.random() * 4); if (k === FLR.last) k = (k + 1) % 4; FLR.k = FLR.last = k; FLR.D = [0.95, 1.05, 0.8, 0.9][k]; FLR.t = 0; } return; }
  FLR.t += dt; const u = FLR.t / FLR.D; if (u >= 1 || !calm) { FLR.t = -1; FLR.next = 4.5 + Math.random() * 5; return; }
  const w = E(u, 0.24, 0.66);
  if (FLR.k === 0) { P.neckY += 1.15 * w; P.torsoY += 0.42 * w; P.neckX += 0.08 * w; P.torsoZ += 0.05 * w; }                     // looks back over the shoulder
  else if (FLR.k === 1) { P.sR = lerp(P.sR, 1.35 + Math.sin(u * PI * 4) * 0.5, w); P.sRz = lerp(P.sRz, -0.75 - 0.3 * Math.cos(u * PI * 4), w); P.eR = lerp(P.eR, 0.35 + 0.7 * (0.5 + 0.5 * Math.sin(u * PI * 4 + 1)), w); P.torsoY -= 0.16 * w; }   // the blade makes two turns
  else if (FLR.k === 2) { P.sL = lerp(P.sL, 1.9, w); P.eL = lerp(P.eL, 2.1, w); P.sLz = lerp(P.sLz, 0.12, w); P.neckX -= 0.16 * w; }          // a hand to the brow, to the helmet
  else { P.neckY -= 0.95 * w; P.torsoZ -= 0.08 * w; P.torsoY -= 0.24 * w; }
}
function moveLayer(dt, P, menu) { P = moveLayer__v39(dt, P, menu); if (!menu && STATE === 'run' && !PL.dead && !FG.on && menuK < 0.4) flrPose(Math.min(dt, 0.05), P); return P; }

// ---- the lens lives: it leans into a lane, sinks at a landing, widens with the speed, jumps at a blow
function camLife(dt) {
  dt = Math.min(dt, 0.05); const on = STATE === 'run' && !PL.dead && !ARN.on && menuK < 0.02, sh = SHK_K[SAVE.shk == null ? 1 : SAVE.shk];
  RFX.roll = lerp(RFX.roll, on ? clamp(-(V29.vx || 0) * 0.0045, -0.042, 0.042) : 0, Math.min(1, dt * 9)); RFX.dipV += (-RFX.dip * 170 - RFX.dipV * 17) * dt; RFX.dip = clamp(RFX.dip + RFX.dipV * dt, -0.2, 0.12); RFX.punch *= Math.pow(0.0015, dt); if (Math.abs(RFX.punch) < 0.01) RFX.punch = 0;
  RFX.f = on ? clamp((speed - 14) / 16, 0, 1) * 4.5 : 0; if (!on) { RFX.dip *= 0.8; return; }
  camera.position.y += RFX.dip * sh; camera.position.z -= Math.max(0, RFX.punch) * 0.22 * sh; camera.rotation.z += RFX.roll * (0.35 + 0.65 * sh);
}

// ---- the column of texts: each line finds the first free place under what is already up
function secSay(n) { RFX.sec = n; RFX.secT = 0; }
function runBands() { const b = uiBusyBands(); if (BIGQ.length && BIGQ[0].y != null && STATE === 'run') b.push([BIGQ[0].y - 26, BIGQ[0].y + 26]); if (RFX.sec && STATE === 'run' && RFX.secY) b.push([RFX.secY - 12, RFX.secY + 34]); return b; }
function drawFloats() {
  if (STATE === 'pause' || STATE === 'over' || STATE === 'revive' || STATE === 'menu') return; if (FG.on || STATE !== 'run') { drawFloats__v39(); return; }
  const dt = frameDt || 1 / 60;
  if (RFX.sec) {   // the name of the stretch, under the headline
    RFX.secT += dt; const D = 2.4, t = RFX.secT; if (t > D || STORY.on && WCARD.th >= 0 && t > D) { RFX.sec = null; } else { const s = cas(RFX.sec), px = fitPx(s, 20, W - 70), a = clamp(Math.min(t / 0.25, (D - t) / 0.4), 0, 1); let y = H * 0.215; const B = uiBusyBands(); if (BIGQ.length && BIGQ[0].y != null) B.push([BIGQ[0].y - 26, BIGQ[0].y + 26]); for (let i = 0; i < 6; i++) { const h = B.find(([u, v]) => y + 32 > u && y - 10 < v); if (!h) break; y = h[1] + 14; } RFX.secY = y; const w = Math.min(1, t / 0.4) * (uiW(s, px) / 2 + 26); ctx.globalAlpha = a; pxGlow(W / 2, y + 9, w + 40, '#1a0e12', 0.6, 0.26); ut(s, W / 2, y, px, UC.hi, 'c', true, true); hline(W / 2 - w, y + px + 6, 2 * w, 'rgba(236,206,146,0.75)', 'c'); dia(W / 2, y + px + 6, 2.4, '#f3d9a4'); ctx.globalAlpha = 1; } }
  const B = runBands(), L = FTXT.slice().sort((p, q) => q.y - p.y);
  for (const f of L) {
    const h = 9.5 * f.scale, w = f.str.length * 5.2 * f.scale + 10; let y = f.y; const wide = Math.abs(f.x - W / 2) < 60;
    if (wide) for (let i = 0; i < 9; i++) { const q = B.find((b) => y + h > b[0] && y - h < b[1] && (!b[2] || Math.abs(b[2] - f.x) < (b[3] + w) / 2)); if (!q) break; y = q[1] + h + 1; }
    f.dy = f.dy === undefined ? y - f.y : lerp(f.dy, y - f.y, Math.min(1, dt * 16)); if (wide) B.push([y - h, y + h, f.x, w]);
    const age = f.max - f.life, pop = age < 0.12 ? 0.7 + age / 0.12 * 0.55 : 1.25 - Math.min(0.25, (age - 0.12) * 1.6), p = f.str[0] === '+' || f.str.indexOf('· +') > 0; fxText(f.str, f.x, f.y + f.dy, Math.min(15.5 * f.scale, (W - 16) / Math.max(4, f.str.length * 0.62)) * pop, clamp(f.life / 0.3, 0, 1), p ? ['#ffffff', '#ffe98a', '#ffb02a'] : ['#ffffff', '#ffe9c4', '#e8b878'], 0);
  }
}
