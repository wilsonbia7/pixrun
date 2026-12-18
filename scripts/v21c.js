/* v21c · animation and effects: each weapon throws its own strike, impacts ring out, the hero flinches and leaves
   afterimages when he dodges, a stunned boss sees stars, a beaten one trembles and smokes */

// ---- the hero's strike: by weapon family
const ARN_SHOT = {
  yay: 'arrow', arbalet: 'arrow', sapan: 'stone', mizrak: 'spear', bumerang: 'rang', hancer: 'knife', cift: 'knife',
  kilic: 'slash', tirpan: 'slash', balta: 'slash', topuz: 'quake', balyoz: 'quake', kamci: 'lash', asa: 'orb'
};
// flight time, arc height, how it spins
const ARN_SHOT_K = {
  arrow: { tf: 0.13, arc: 0.15 }, stone: { tf: 0.24, arc: 1.8 }, spear: { tf: 0.17, arc: 0.5 }, rang: { tf: 0.24, arc: 0.3, side: 2.2 },
  knife: { tf: 0.15, arc: 0.3 }, slash: { tf: 0.17, arc: 0 }, quake: { tf: 0.26, arc: 0 }, lash: { tf: 0.12, arc: 0 }, orb: { tf: 0.2, arc: 0.6 }, bolt: { tf: 0.17, arc: 0.8 }
};
function arnShotStyle() { return ARN_SHOT[EQS.fam] || 'bolt'; }
function arnShotCol() { const r = RAR[EQS.wr] || null; return r && EQS.fam ? [r.trim, r.steel] : [0xffd23a, 0xfff0c0]; }
function arnShotObj(sty, c) {
  const key = 'a23:' + sty + ':' + c[0].toString(16) + c[1].toString(16);
  ARN_POOL.shot = ARN_POOL.shot || {};
  const L = ARN_POOL.shot[key] = ARN_POOL.shot[key] || [];
  let o = L.find((b) => !b.visible);
  if (!o) {
    o = glowObj(key, (m) => {
      if (sty === 'arrow') { m.gbox(0xfff0c0, 0, 0, -0.3, 0.05, 0.05, 1.1); m.gbox(c[0], 0, 0, 0.3, 0.16, 0.16, 0.24); m.gbox(c[1], 0, 0, -0.82, 0.22, 0.03, 0.22); }
      else if (sty === 'stone') { m.gsph(0xd8c8a8, 0, 0, 0, 0.2); m.gsph(c[0], 0.06, 0.06, 0.08, 0.09); }
      else if (sty === 'spear') { m.gbox(0xfff0c0, 0, 0, -0.6, 0.07, 0.07, 1.8); m.gbox(c[0], 0, 0, 0.42, 0.18, 0.06, 0.42); m.gbox(c[1], 0, 0, -0.3, 0.12, 0.12, 0.08); }
      else if (sty === 'rang') { m.gbox(c[0], -0.22, 0, 0.1, 0.5, 0.05, 0.12, 0, 0.7, 0); m.gbox(c[0], 0.22, 0, 0.1, 0.5, 0.05, 0.12, 0, -0.7, 0); m.gsph(0xfff0c0, 0, 0, 0, 0.08); }
      else if (sty === 'knife') { for (const a of [0, 1, 2]) m.gbox(a ? c[1] : 0xfff0c0, 0, 0, 0, 0.06, 0.04, 0.55, 0, a * 1.05, 0); m.gsph(c[0], 0, 0, 0, 0.09); }
      else if (sty === 'slash') { for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.2, w = 1 - Math.abs(i / 8 - 0.5) * 1.4; m.gbox(i % 2 ? c[0] : 0xfff0c0, Math.sin(a) * 0.9, 0, Math.cos(a) * 0.35, 0.26, 0.09 * w + 0.03, 0.1, 0, a, 0); } }
      else if (sty === 'quake') { for (let i = 0; i < 5; i++) m.gbox(i % 2 ? c[0] : 0xd8c8a8, (i - 2) * 0.28, 0.12 + 0.12 * (2 - Math.abs(i - 2)), 0, 0.22, 0.24 + 0.24 * (2 - Math.abs(i - 2)), 0.22); }
      else if (sty === 'lash') { m.gbox(c[0], 0, 0, 0.5, 0.05, 0.05, 1); m.gbox(0xfff0c0, 0, 0, 0.98, 0.12, 0.12, 0.12); }
      else { m.gsph(0xffffff, 0, 0, 0, 0.24); m.gsph(c[0], 0, 0, 0.3, 0.17); m.gsph(c[1], 0, 0, 0.58, 0.1); }
    });
    scene.add(o); L.push(o);
  }
  o.visible = true; o.scale.setScalar(1); o.rotation.set(0, 0, 0); return o;
}
// the swing itself: a bright crescent in front of the hero for a blink
function arnArcObj() {
  ARN_POOL.arc = ARN_POOL.arc || [];
  let o = ARN_POOL.arc.find((b) => !b.visible);
  if (!o) { o = glowObj('a23:arc', (m) => { for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.6, w = 1 - Math.abs(i / 10 - 0.5) * 1.5; m.gbox(i % 3 ? 0xfff0c0 : 0xffd23a, Math.sin(a) * 1.0, Math.cos(a) * 0.5, 0, 0.3, 0.06 + 0.1 * w, 0.06); } }); scene.add(o); ARN_POOL.arc.push(o); }
  o.visible = true; o.userData.t = 0; return o;
}
// a ring that rides out from an impact
function arnRingObj() {
  ARN_POOL.ring = ARN_POOL.ring || [];
  let o = ARN_POOL.ring.find((b) => !b.visible);
  if (!o) { o = glowObj('a23:ring', (m) => { m.glow(G.ring, 0xfff0c0, 0, 0, 0, 1, 1, 0.6, 0, 0, 0); }); scene.add(o); ARN_POOL.ring.push(o); }
  o.visible = true; o.userData.t = 0; return o;
}
const ARN_FX = [];   // {o, t, tf, k: 'arc'|'ring'|'gring', r}
function arnFxAdd(o, k, tf, r) { ARN_FX.push({ o, t: 0, tf, k, r: r || 1 }); }
function arnFx2Tick(dt) {
  for (let i = ARN_FX.length - 1; i >= 0; i--) {
    const f = ARN_FX[i]; f.t += dt; const u = clamp(f.t / f.tf, 0, 1);
    if (f.k === 'arc') { f.o.scale.set(1 + 0.6 * u, 1 - 0.5 * u, 1); f.o.position.z -= dt * 3; }
    else f.o.scale.setScalar(f.r * (0.3 + 2.2 * smooth(u)) * (1 - 0.3 * u));
    if (u >= 1) { f.o.visible = false; ARN_FX.splice(i, 1); }
  }
}
function arnShoot() {
  arnShoot__v23();
  const b = ARN.bolts[ARN.bolts.length - 1]; if (!b) return;
  const sty = arnShotStyle(), K = ARN_SHOT_K[sty], c = arnShotCol();
  b.obj.visible = false;
  b.obj = arnShotObj(sty, c); b.sty = sty; b.tf = K.tf; b.arc = K.arc; b.side = (K.side || 0) * (PL.lane > 0 ? -1 : 1); b.c = c;
  b.sc = b.big ? 2.6 : 1.8; b.obj.scale.setScalar(b.sc);
  // the swing: an arc for blades and maces, a flash at the hand for the rest
  if (sty === 'slash' || sty === 'quake' || sty === 'knife') { const a = arnArcObj(); a.position.set(PL.x, PL.y + (sty === 'quake' ? 0.6 : 1.2), -0.9); a.rotation.set(sty === 'quake' ? -1.2 : 0, 0, (STK.side || 1) * 0.5); arnFxAdd(a, 'arc', 0.16); }
  sparks(PL.x, PL.y + 1.3, dist + 0.7, 6, [0xffffff, c[0]], 3, 0.18, 0.06);
  if (sty === 'quake') { sparks(PL.x, 0.2, dist + 1.2, 14, [0xd8c8a8, 0xffffff, c[0]], 5, 0.4, 0.09, 1); addShake(3); sfx('boulder'); }
  else if (sty === 'lash') sfx('crack');
  else if (sty === 'arrow' || sty === 'spear') sfx('whoosh');
  camKick = Math.max(camKick, 0.25);
}
function arnBoltTick(dt) {
  for (let i = ARN.bolts.length - 1; i >= 0; i--) {
    const b = ARN.bolts[i];
    if (!b.sty) { b.sty = 'bolt'; b.arc = 0.8; b.c = [0xffd23a, 0xff9a3a]; b.sc = 1; }
    b.t += dt;
    const u = clamp(b.t / b.tf, 0, 1), ok = arnWeakPos(_arV), o = b.obj;
    if (ok) {
      let x = lerp(b.x0, _arV.x, u), y = lerp(b.y0, _arV.y, u) + b.arc * Math.sin(u * PI), z = lerp(b.z0, _arV.z, u);
      if (b.side) x += b.side * Math.sin(u * PI);
      if (b.sty === 'quake') { const g = u < 0.7 ? 0 : (u - 0.7) / 0.3; y = lerp(0.05, _arV.y, g * g); }
      if (b.sty === 'lash') {   // a line from the hand that reaches out
        o.position.set(b.x0, b.y0, b.z0); o.lookAt(_arV.x, _arV.y, _arV.z);
        const len = Math.hypot(_arV.x - b.x0, _arV.y - b.y0, _arV.z - b.z0) * smooth(u); o.scale.set(b.sc * 0.8, b.sc * 0.8, Math.max(0.05, len));
        if (Math.random() < 0.6) addPart(lerp(b.x0, _arV.x, u) + rnd(-0.1, 0.1), lerp(b.y0, _arV.y, u), dist - lerp(b.z0, _arV.z, u), 0, 0, 0, 0.2, b.c[0], 0.07, 0, true);
      } else {
        o.position.set(x, y, z);
        if (b.sty === 'rang' || b.sty === 'knife') { o.rotation.set(0, b.t * 40, 0); }
        else if (b.sty === 'slash') { o.rotation.set(0, 0, 0); o.scale.setScalar(b.sc * (1 + 0.6 * u)); }
        else if (b.sty === 'stone') o.rotation.x += dt * 20;
        else o.lookAt(_arV.x, _arV.y, _arV.z);
        const wz = dist - z;
        if (b.sty === 'arrow' || b.sty === 'spear') addPart(x, y, wz, 0, 0, 0, 0.16, 0xfff0c0, 0.05, 0, true);
        else if (b.sty === 'quake') { for (let j = 0; j < 3; j++) addPart(x + rnd(-0.5, 0.5), 0.1, wz + rnd(-0.3, 0.3), rnd(-1, 1), rnd(2, 5), 0, 0.5, pick([0x8a7a64, 0xd8c8a8, b.c[0]]), rnd(0.07, 0.12), 12); }
        else if (b.sty === 'orb') { for (let j = 0; j < 2; j++) { const a = b.t * 30 + j * PI; addPart(x + Math.cos(a) * 0.3, y + Math.sin(a) * 0.3, wz, 0, 0, 0, 0.3, pick([b.c[0], 0xfff0c0]), 0.07, 0, true); } }
        else if (b.sty === 'slash') { addPart(x + rnd(-0.8, 0.8), y + rnd(-0.1, 0.1), wz, 0, 0, 0, 0.18, pick([b.c[0], 0xfff0c0]), 0.06, 0, true); }
        else for (let j = 0; j < 2; j++) addPart(x + rnd(-0.1, 0.1), y + rnd(-0.1, 0.1), wz, 0, 0, 0, 0.26, pick([0xfff0c0, b.c[0], b.c[1]]), 0.07, 0, true);
      }
    }
    if (u >= 1 || !ok) {
      o.visible = false; o.scale.setScalar(1); ARN.bolts.splice(i, 1);
      if (ok && ARN.on && ARN.ph === 'fight') { arnImpact(_arV, b); arnHit(b.dmg, 'eye'); }
    }
  }
}
// a ring faces the camera at the hit; a quake also cracks the ground
function arnImpact(v, b) {
  const r = arnRingObj(); r.position.set(v.x, v.y, v.z + 0.4); r.rotation.set(0, 0, 0); arnFxAdd(r, 'ring', 0.32, b.big ? 1.6 : 1);
  if (b.sty === 'quake') { const g = arnRingObj(); g.position.set(v.x, 0.1, v.z); g.rotation.set(PI / 2, 0, 0); arnFxAdd(g, 'gring', 0.5, 2); arnDust(v.x, 0.3, v.z, 20, 5, 0xd8c8a8); }
  if (b.big) { hitStop = Math.max(hitStop, 0.14); addShake(6); }
}

// ---- the hero: a flinch when he is hit, afterimages when he dodges close
const ARN_HERO = { off: null, flT: 0, ghosts: [], rig: null };
function arnHurt(n, what) {
  const t0 = ARN.taken;
  arnHurt__v23(n, what);
  if (ARN.taken > t0) { ARN_HERO.flT = 0.35; camKick = Math.max(camKick, 0.5); }
}
function arnGhostsMake() {
  if (!RIG || ARN_HERO.rig === RIG) return;
  for (const g of ARN_HERO.ghosts) { scene.remove(g.obj); g.mat.dispose(); }
  ARN_HERO.ghosts = []; ARN_HERO.rig = RIG;
  for (let i = 0; i < 4; i++) {
    const obj = RIG.root.clone(true), mat = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0, depthWrite: false });
    const nodes = []; obj.traverse((o) => { nodes.push(o); if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; } });
    obj.visible = false; obj.matrixAutoUpdate = false; scene.add(obj);
    ARN_HERO.ghosts.push({ obj, mat, nodes, t: 9, tf: 0.3 });
  }
}
const _ghP = new THREE.Vector3(), _ghQ = new THREE.Quaternion(), _ghS = new THREE.Vector3();
function arnGhost(col, tf) {
  arnGhostsMake(); if (!ARN_HERO.ghosts.length) return;
  const g = ARN_HERO.ghosts.reduce((a, b) => (b.t / b.tf > a.t / a.tf ? b : a));
  const src = []; RIG.root.traverse((o) => src.push(o));
  for (let i = 1; i < src.length && i < g.nodes.length; i++) { const a = src[i], d = g.nodes[i]; d.position.copy(a.position); d.quaternion.copy(a.quaternion); d.scale.copy(a.scale); d.visible = a.visible; }
  RIG.root.updateWorldMatrix(true, false); g.obj.matrix.copy(RIG.root.matrixWorld); g.obj.updateMatrixWorld(true);
  g.mat.color.setHex(col); g.t = 0; g.tf = tf; g.obj.visible = true;
}
function arnGhostTick(dt) {
  for (const g of ARN_HERO.ghosts) { if (!g.obj.visible) continue; g.t += dt; const u = g.t / g.tf; g.mat.opacity = 0.45 * Math.max(0, 1 - u); if (u >= 1) g.obj.visible = false; }
}
function arnHeroUndo() {
  const o = ARN_HERO.off; if (!o || !RIG) return;
  RIG.root.rotation.x -= o.rx; RIG.root.position.z -= o.z; RIG.root.position.x -= o.x; ARN_HERO.off = null;
}
function arnHeroApply(dt) {
  if (!RIG) return;
  ARN_HERO.flT = Math.max(0, ARN_HERO.flT - dt);
  const k = ARN_HERO.flT > 0 ? Math.sin((ARN_HERO.flT / 0.35) * PI) : 0;
  if (!k) return;
  const o = { rx: -0.45 * k, z: 0.35 * k, x: 0 };
  RIG.root.rotation.x += o.rx; RIG.root.position.z += o.z; RIG.root.position.x += o.x;
  ARN_HERO.off = o;
  // a blink while the hero is untouchable after a blow
  if (k > 0 && Math.floor(time * 24) % 2 === 0) sparks(PL.x, PL.y + 1.1, dist, 1, [0xff4a3a], 1, 0.15, 0.06);
}
// what the hero did this frame, to throw an afterimage
const ARN_DG = { lane: 0, air: false, roll: false };
function arnDodgeWatch() {
  const air = !!PL.air, roll = (PL.roll || 0) > 0;
  if (ARN.on && ARN.ph === 'fight' && STATE === 'run' && !PL.dead) {
    if (PL.lane !== ARN_DG.lane || (air && !ARN_DG.air) || (roll && !ARN_DG.roll)) arnGhost(0xfff0c0, 0.22);
  }
  ARN_DG.lane = PL.lane; ARN_DG.air = air; ARN_DG.roll = roll;
}

// ---- the boss: stars when stunned, tremble and smoke when beaten
function arnStarObj() {
  ARN_POOL.star = ARN_POOL.star || [];
  if (ARN_POOL.star.length) return;
  for (let i = 0; i < 5; i++) { const o = glowObj('a23:star', (m) => { m.gbox(0xffe680, 0, 0, 0, 0.6, 0.14, 0.14); m.gbox(0xffe680, 0, 0, 0, 0.14, 0.6, 0.14); m.gbox(0xffd23a, 0, 0, 0, 0.42, 0.42, 0.1, 0, 0, PI / 4); m.gsph(0xffffff, 0, 0, 0, 0.14); }); o.visible = false; scene.add(o); ARN_POOL.star.push(o); }
}
function arnStarsTick() {
  arnStarObj();
  const on = ARN.on && ARN.ph === 'fight' && ARN.open > 0 && arnWeakPos(_arW);
  ARN_POOL.star.forEach((o, i) => {
    o.visible = !!on; if (!on) return;
    const a = time * 4 + (i / 5) * PI * 2, r = ARN.kind === 'evren' ? 1.2 : 1.5;
    o.position.set(_arW.x + Math.cos(a) * r, _arW.y + 1.3 + 0.2 * Math.sin(a * 2), _arW.z + Math.sin(a) * r * 0.5);
    o.rotation.z = time * 6 + i; o.scale.setScalar(0.8 + 0.3 * Math.sin(time * 10 + i));
  });
}
function arnDownTick(dt) {
  if (!ARN.on || ARN.ph !== 'down' || !arnWeakPos(_arW)) return;
  ARN.dnT = (ARN.dnT || 0) + dt;
  addShake(1.5);
  if (Math.random() < 0.5) addPart(_arW.x + rnd(-1.2, 1.2), _arW.y + rnd(-1.5, 0.5), dist - _arW.z, rnd(-0.5, 0.5), rnd(1, 2.5), 0, 1.0, pick([0x3a3430, 0x5a5048, 0x8a7a64]), rnd(0.12, 0.2), -1.5);
  if (ARN.dnT > 0.25) { ARN.dnT = 0; sparks(_arW.x + rnd(-1, 1), _arW.y + rnd(-1, 0.5), dist - _arW.z, 10, [0xffd23a, 0xffffff, 0xff6a2a], 5, 0.4, 0.08, 1); sfx('crack'); }
}

function update(dt) {
  update__v23(dt);
  const rdt = Math.min(0.05, frameDt || 1 / 60);
  arnDodgeWatch(); arnGhostTick(rdt); arnFx2Tick(rdt); arnStarsTick();
  if (STATE === 'run') arnDownTick(rdt);
}
// a close call leaves a gold trail of three
function arnNear(h) {
  arnNear__v23(h);
  arnGhost(0xffd23a, 0.4);
}
function arnEnd(hard) {
  arnEnd__v23(hard);
  for (const f of ARN_FX) f.o.visible = false; ARN_FX.length = 0;
  for (const g of ARN_HERO.ghosts) g.obj.visible = false;
  if (ARN_POOL.star) for (const o of ARN_POOL.star) o.visible = false;
  ARN_HERO.flT = 0;
}
// the hero's pose is set in render: the flinch goes on top of it
function poseRig(dt) {
  arnHeroUndo();
  poseRig__v23(dt);
  arnHeroApply(Math.min(0.05, frameDt || 1 / 60));
}
