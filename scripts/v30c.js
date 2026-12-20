/* ===== V30 · atmosphere and light, after the two painted reference scenes =====
   Over the worlds already built: shafts of light falling from the upper corner of the sky (tinted by the sun, gone at night
   and underground), two bands of low mist lying across the valley ahead (tinted by the fog, so a sunset turns them warm),
   weather that drifts through every world (forest leaves, swamp spores, clock-tower dust, crystal glints, ash and embers on
   the volcano, embers in the underworld, snow on the glacier, blown sand in the desert, falling star-glints in the valley),
   columns of smoke rising far off beside the volcano and the underworld, and glints on the water of the forest, the swamp
   and the glacier. Everything is a handful of quads and the shared particle pool; the low graphics tiers get less. */
const ATM = { on: false, shafts: [], mist: [], acc: 0, gacc: 0, cols: [], t: 0 };
//             0 forest  1 swamp  2 clock  3 crystal  4 ash mt  5 erlik  6 glacier  7 desert  8 star valley
const ATM_SHAFT = [0.16, 0.08, 0.14, 0.12, 0.1, 0, 0.12, 0.15, 0.1];
const ATM_MIST = [0.32, 0.45, 0.25, 0.22, 0.38, 0.3, 0.4, 0.18, 0.3];
function atmTex(kind) {
  const [c, g] = makeCanvas(32, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) {
    const u = (x + 0.5) / 32, v = (y + 0.5) / 64;
    let a;
    if (kind === 'shaft') a = Math.pow(Math.sin(u * PI), 2) * Math.pow(1 - v, 1.4);   // bright in the middle, fading down its length
    else a = Math.pow(Math.sin(v * PI), 1.5) * (0.75 + 0.25 * Math.sin(u * PI * 6 + v * 3));   // a soft band, a little uneven
    g.fillStyle = 'rgba(255,255,255,' + clamp(a, 0, 1).toFixed(3) + ')'; g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
  if (kind === 'mist') t.wrapS = THREE.RepeatWrapping;
  return t;
}
function atmBuild() {
  ATM.on = true;
  const st = atmTex('shaft'), mt = atmTex('mist');
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending }));
    m.frustumCulled = false; m.renderOrder = 5; m.visible = false; scene.add(m);
    ATM.shafts.push({ m, ph: i * 2.1, x: -2.6 + i * 1.6, w: 0.9 + i * 0.35 });
  }
  for (let i = 0; i < 2; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mt, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    m.frustumCulled = false; m.renderOrder = 1; m.visible = false; scene.add(m);
    ATM.mist.push({ m, d: i ? 78 : 46, h: i ? 9 : 5, y: i ? 1.6 : 0.9 });
  }
}
const _atmQ = new THREE.Quaternion(), _atmV = new THREE.Vector3(), _atmE = new THREE.Euler(), _atmC = new THREE.Color();
function atmPlace(dt) {
  const run = STATE === 'run' && menuK < 0.6 && !(typeof RIDE === 'object' && RIDE.on && RIDE.k === 'anka');
  if (!ATM.on) { if (!run) return; atmBuild(); }
  ATM.t += dt;
  const th = curTheme | 0, day = 1 - clamp(nightF || 0, 0, 1), low = QUAL.idx >= 3;
  // the shafts hang in front of the camera, slanting down from the upper left
  const sk = run && !low ? (ATM_SHAFT[th] || 0) * day : 0;
  _atmC.copy(sunL.color).lerp(_c1.set(0xfff0c8), 0.4);
  for (const s of ATM.shafts) {
    const a = sk * (0.65 + 0.35 * Math.sin(ATM.t * 0.5 + s.ph)) * (1 - Math.min(1, menuK * 2));
    s.m.visible = a > 0.005;
    if (!s.m.visible) continue;
    s.m.material.opacity = a; s.m.material.color.copy(_atmC);
    _atmV.set(s.x + Math.sin(ATM.t * 0.11 + s.ph) * 0.5, 4.2, -16).applyQuaternion(camera.quaternion).add(camera.position);
    s.m.position.copy(_atmV);
    s.m.quaternion.copy(camera.quaternion); _atmE.set(0, 0, 0.42); _atmQ.setFromEuler(_atmE); s.m.quaternion.multiply(_atmQ);
    s.m.scale.set(s.w, 26, 1);
  }
  // the mist lies across the valley ahead, facing the camera, the colour of the fog
  for (const b of ATM.mist) {
    const a = run ? (ATM_MIST[th] || 0.3) * (low ? 0.7 : 1) : 0;
    b.m.visible = a > 0.005;
    if (!b.m.visible) continue;
    b.m.material.opacity = a; b.m.material.color.copy(scene.fog.color).lerp(_c1.set(0xffffff), 0.12 * day);
    b.m.position.set(camera.position.x, b.y + (typeof camLift === 'number' ? camLift * 0.3 : 0), camera.position.z - b.d);
    b.m.rotation.set(0, 0, 0); b.m.scale.set(220, b.h, 1);
    b.m.material.map.offset.x = (ATM.t * 0.004 + b.d * 0.01) % 1;
  }
}

/* ---- the weather, from the shared particle pool ---- */
const ATM_WX = [
  { r: 9, f: () => addPart(rnd(-6, 6), rnd(4, 7), dist + rnd(6, 40), rnd(-0.9, 0.9), rnd(-0.9, -0.5), rnd(-0.3, 0.3), rnd(3, 4.5), pick([0xd89a3a, 0x9fb848, 0xe0782c, 0xc0a040]), rnd(0.05, 0.08), -0.25) },   // leaves
  { r: 8, f: () => addPart(rnd(-6, 6), rnd(0.2, 1.5), dist + rnd(4, 35), rnd(-0.2, 0.2), rnd(0.15, 0.4), rnd(-0.2, 0.2), rnd(2.5, 4), pick([0xb8ff6a, 0xe8ffa0]), rnd(0.03, 0.05), 0.02, true) },   // spores
  { r: 6, f: () => addPart(rnd(-5, 5), rnd(0.5, 4), dist + rnd(4, 30), rnd(-0.15, 0.15), rnd(-0.05, 0.08), rnd(-0.1, 0.1), rnd(3, 5), pick([0xffe0a0, 0xfff0d0]), rnd(0.025, 0.04), 0, true) },   // dust motes
  { r: 8, f: () => addPart(rnd(-6, 6), rnd(0.5, 5), dist + rnd(4, 35), 0, rnd(-0.1, 0.1), 0, rnd(0.5, 1.1), pick([0x9ff6ff, 0xffffff, 0xd0b0ff]), rnd(0.03, 0.06), 0, true) },   // glints
  { r: 14, f: () => Math.random() < 0.7
      ? addPart(rnd(-7, 7), rnd(4, 7), dist + rnd(6, 40), rnd(-0.4, 0.4), rnd(-0.8, -0.4), rnd(-0.2, 0.2), rnd(3, 5), pick([0x7c7a78, 0x5c5a58, 0x9a9690]), rnd(0.04, 0.07), -0.15)
      : addPart(rnd(-6, 6), rnd(0, 1), dist + rnd(6, 35), rnd(-0.3, 0.3), rnd(0.8, 1.6), rnd(-0.2, 0.2), rnd(1.5, 2.6), pick([0xff8a2a, 0xffc04a, 0xff5a1a]), rnd(0.03, 0.05), 0.05, true) },   // ash, embers
  { r: 9, f: () => addPart(rnd(-6, 6), rnd(0, 1.5), dist + rnd(5, 35), rnd(-0.3, 0.3), rnd(0.6, 1.4), rnd(-0.2, 0.2), rnd(1.8, 3), pick([0xff4a2a, 0xff8a3a, 0xc02a1a]), rnd(0.03, 0.05), 0.05, true) },   // embers
  { r: 22, f: () => addPart(rnd(-7, 7), rnd(4, 7.5), dist + rnd(4, 40), rnd(-0.5, 0.2), rnd(-1.1, -0.6), rnd(-0.2, 0.2), rnd(3.5, 5.5), pick([0xffffff, 0xeef6ff, 0xdde8ff]), rnd(0.035, 0.06), -0.1) },   // snow
  { r: 16, f: () => addPart(rnd(-9, -3), rnd(0.1, 2.2), dist + rnd(3, 30), rnd(4, 7), rnd(-0.1, 0.3), rnd(-0.4, 0.4), rnd(1.2, 2), pick([0xe8c890, 0xd8b070, 0xf0dcb0]), rnd(0.025, 0.045), -0.4) },   // blown sand
  { r: 7, f: () => addPart(rnd(-6, 6), rnd(5, 8), dist + rnd(8, 40), rnd(-0.2, 0.2), rnd(-0.7, -0.35), 0, rnd(2.5, 4), pick([0xffffff, 0xd8c8ff, 0xfff0c0]), rnd(0.03, 0.05), 0, true) }   // star-glints
];
function atmWeather(dt) {
  if (STATE !== 'run' || PL.dead || menuK > 0.6) return;
  const th = curTheme | 0, W8 = ATM_WX[th]; if (!W8) return;
  const q = QUAL.idx >= 3 ? 0.4 : QUAL.idx >= 2 ? 0.7 : 1;
  ATM.acc += dt * W8.r * q;
  while (ATM.acc > 1) { ATM.acc -= 1; W8.f(); }
  // smoke columns far off beside the volcano and the underworld
  if (th === 4 || th === 5) {
    if (ATM.cols.length < 2) ATM.cols = [{ x: -19, z: dist + 90 }, { x: 23, z: dist + 140 }];
    for (const c of ATM.cols) {
      if (c.z < dist + 35) { c.z = dist + rnd(110, 150); c.x = (Math.random() < 0.5 ? -1 : 1) * rnd(16, 26); }
      c.acc = (c.acc || 0) + dt * 7 * q;
      while (c.acc > 1) { c.acc -= 1; const k = Math.random(); addPart(c.x + rnd(-0.8, 0.8), rnd(0, 2), c.z + rnd(-0.8, 0.8), rnd(0.1, 0.6), rnd(1.2, 2.2), rnd(-0.2, 0.2), rnd(5, 7), th === 4 ? pick([0x4a4644, 0x5e5a56, 0x3a3634]) : pick([0x3a2a2a, 0x4a2e2a]), rnd(0.45, 0.85), 0.12 + k * 0.1); }
    }
  } else ATM.cols = [];
  // glints on the water
  if ((th === 0 || th === 1 || th === 6) && QUAL.idx < 3) {
    ATM.gacc += dt * 7;
    while (ATM.gacc > 1) { ATM.gacc -= 1; const sd = Math.random() < 0.5 ? -1 : 1; addPart(sd * rnd(2.4, 7), 0.04, dist + rnd(4, 30), 0, 0, 0, rnd(0.2, 0.4), th === 1 ? 0xd8ffb0 : 0xffffff, rnd(0.025, 0.04), 0, true); }
  }
}
function ambientFx(dt) { ambientFx__v42(dt); atmWeather(Math.min(dt, 0.05)); }
function updateCamera(dt) { updateCamera__v42(dt); atmPlace(Math.min(dt, 0.05)); }
