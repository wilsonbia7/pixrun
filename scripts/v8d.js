/* ===== V8-D · eight worlds. The continent grows from four lands to eight: after the Crystal Core come Kül Dağı, Erlik'in Yeraltı, Ak
   Buzul and Taklamakan Çölü, and at the end of the desert Kaf Dağı rises (a 24 km loop). The first crossing keeps the story's order; after
   Kaf Dağı the continent turns and every later loop deals the eight lands in a new order (different in every run, never the same land twice
   across a seam). The forest's Tepegöz follows the forest wherever it lands.
   How a new land plugs in: k8Reg(th, kit) fills every per-world table (names, sky, light, palette, grade, signs, section names, obstacle
   kinds, collapse floors, songs, chaser, boss slot, patterns) and the kit's builders take over the tile, the props (near, back, far),
   blocks and wagons, ramps, steps, the far silhouettes, the road and ground textures, the biome traps (G Y O W w), the small enemy (E) and
   the land's big event (a stretch planned like a creature chase, after the realm). Until a land registers, it borrows a sibling's looks.
   ASSET SLOT (new worlds): K8[th] (the kit), K8_PROP (prop builders by name), TEX.road/ground/far[4-7], WORLD palettes 6-9 ===== */
var RUN8 = { seed: 1, orders: {} };
const K8 = {}, K8_PROP = {}, K8_BASE = { 4: 2, 5: 3, 6: 2, 7: 2 };
function loopOrder(L) {
  if (L <= 0 || !RUN8) return [0, 1, 2, 3, 4, 5, 6, 7];
  if (RUN8.orders[L]) return RUN8.orders[L];
  const r = mulberry32(((RUN8.seed * 7919) ^ (L * 104729)) >>> 0), a = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = 7; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  const prev = loopOrder(L - 1); if (a[0] === prev[7]) { const t = a[0]; a[0] = a[1]; a[1] = t; }
  return (RUN8.orders[L] = a);
}
function worldTheme(w) { w = Math.max(0, Math.floor(w)); return loopOrder(Math.floor(w / 8))[w % 8]; }
function palOf(th) { return th < 4 ? th : th + 2; }
function baseOf(th) { return th >= 4 && !K8[th] ? K8_BASE[th] : th; }
function resetRun() { RUN8.seed = (Math.random() * 1e9) >>> 0; RUN8.orders = {}; BIO.on = false; BIO.done.clear(); BIO.k = 0; resetRun__v8d(); }
// the forest's Tepegöz: half a kilometre into every forest, wherever the loop puts it
function tgNext(z) { const w0 = Math.max(0, Math.floor(z / WORLD_LEN)); for (let w = w0; w < w0 + 4 * NTH; w++) if (worldTheme(w) === 0 && w * WORLD_LEN + 500 > z) return w * WORLD_LEN + 500; return 1e12; }

// ---- the per-world tables: a land borrows its sibling's entries until its own kit registers
function k8Copy(th, b) {
  THEME_NAME[th] = THEME_NAME[b]; THEMES[th] = THEMES[b]; GRADE[th] = GRADE[b]; TUN_STYLE[th] = TUN_STYLE[b]; PLAQUE_RUNE[th] = PLAQUE_RUNE[b];
  AMB[th] = AMB[b]; WCARD_COL[th] = WCARD_COL[b]; CLOUD_TINT[th] = CLOUD_TINT[b]; CLOUD_FLAT[th] = CLOUD_FLAT[b]; DUSTC[th] = DUSTC[b];
  NOSE_B[th] = NOSE_B[b]; NOSE_M[th] = NOSE_M[b]; SIGN_TXT[th] = SIGN_TXT[b]; for (const t in SEC_NAME) SEC_NAME[t][th] = SEC_NAME[t][b];
  for (const k of ['low', 'high', 'small']) OB_KINDS[k][th] = OB_KINDS[k][b]; for (const k of ['low', 'high']) ROOF_KINDS[k][th] = ROOF_KINDS[k][b] || ROOF_KINDS[k][2];   // the core keeps no roofs of its own
  COLT[th] = COLT[b]; BIOME_TRAPS[th] = BIOME_TRAPS[b]; TRAP_BY_TIER[th] = TRAP_BY_TIER[b]; SONGS[th] = SONGS[b];
}
for (const th of [4, 5, 6, 7]) k8Copy(th, K8_BASE[th]);
function k8Song(s) { s.leadP = s.lead.map(parseBar); s.bassN = s.bass.map(nn); s.chordN = s.chords.map(chord); return s; }
function k8Reg(th, K) {
  K8[th] = K;
  THEME_NAME[th] = K.name; THEMES[th] = K.theme; GRADE[th] = K.grade; TUN_STYLE[th] = K.tun; PLAQUE_RUNE[th] = K.rune;
  AMB[th] = K.amb; WCARD_COL[th] = K.wcard; CLOUD_TINT[th] = K.cloud[0]; CLOUD_FLAT[th] = K.cloud[1]; DUSTC[th] = K.dust;
  NOSE_B[th] = K.nose[0]; NOSE_M[th] = K.nose[1]; SIGN_TXT[th] = K.signs;
  for (const t in K.sec) SEC_NAME[t][th] = K.sec[t]; SEC_NAME.final[th] = 'SON DÜZLÜK';
  OB_KINDS.low[th] = K.low; OB_KINDS.high[th] = K.high; OB_KINDS.small[th] = K.small; ROOF_KINDS.low[th] = K.roofLow; ROOF_KINDS.high[th] = K.roofHigh;
  COLT[th] = K.colt; if (K.slots) CR_SLOTS[th] = K.slots; SONGS[th] = k8Song(K.song);
  BIOME_TRAPS[th] = K.patterns; TRAP_BY_TIER[th] = [[], [], [], []];
  for (const p of K.patterns) { const r = p.slice(1); while (r.length > 3 && r[r.length - 1] === '...' && r[r.length - 2] === '...') r.pop(); TRAP_BY_TIER[th][p[0]].push(r); }
  for (const n in K.props || {}) { K8_PROP[n] = K.props[n]; if (!PROP_NAMES.includes(n)) PROP_NAMES.push(n); }
  PROP_NAMES.push('sign:' + th + ':0');
}
function signStyle(th) { return th >= 4 ? (K8[th] ? K8[th].sign : 'wood') : th === 3 ? 'metal' : th === 2 ? 'brass' : 'wood'; }
function signPost(th) { return th >= 4 ? (K8[th] ? K8[th].post : 'signpost') : th === 3 ? 'signpostm' : th === 2 ? 'signpostc' : 'signpost'; }

// ---- builders: a registered land builds its own, the others borrow
function buildTile(th, v) { const K = th >= 4 && K8[th]; return K && K.tile ? K.tile(v) : buildTile__v8d(baseOf(th), v); }
function propFor(th, s) { const K = th >= 4 && K8[th]; return K && K.prop ? K.prop(s) : propFor__v8d(baseOf(th), s); }
function v6Back(th, z, side) { const K = th >= 4 && K8[th]; return K && K.back ? K.back(z, side) : v6Back__v8d(th >= 4 ? 2 : th, z, side); }
function v6Far(th, z, side) { const K = th >= 4 && K8[th]; return K && K.farProp ? K.farProp(z, side) : v6Far__v8d(th >= 4 ? 2 : th, z, side); }
function buildBlock(th, mover, L) { const K = th >= 4 && K8[th]; return K && K.block ? K.block(mover, L) : buildBlock__v8d(baseOf(th), mover, L); }
function buildRamp(th) { const K = th >= 4 && K8[th]; return K && K.ramp ? K.ramp() : buildRamp__v8d(baseOf(th)); }
function buildStep(th, L) { const K = th >= 4 && K8[th]; return K && K.step ? K.step(L) : buildStep__v8d(baseOf(th), L); }
function makeK8Prop(name) {
  const B = K8_PROP[name], g = makeModel(cached('prop:' + name, () => B(name)), !(B.noShadow));
  if (B.pool != null) { const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-PI / 2), MAT.pool); pool.position.set(B.pool, 0.06, 0); g.add(pool); g.userData.pool = pool; }
  if (B.sway) { g.userData.neb = true; g.userData.sway = B.sway; }
  return g;
}
function makeProp(name) { return name.startsWith('k8_') ? makeK8Prop(name) : makeProp__v8d(name); }
function v6Trap(ch, lane, zc, th, side) {
  const K = th >= 4 && K8[th];
  if (!K || ch === 'E' || !K.trap) { v6Trap__v8d(ch, lane, zc, th, side); return; }
  const k = K.trap[ch]; if (!k) { v6Trap__v8d(ch, lane, zc, th, side); return; }
  const o = trapAdd(k, lane, zc, th); if (ch === 'O') o.tr.s = side;
}
function mnAdd(lane, zc, th, side) {
  const K = th >= 4 && K8[th]; if (!K || !K.minion) return mnAdd__v8d(lane, zc, th, side);
  const [kind, aI] = K.minion, v = trapAdd('cr_markvis', lane, zc, th); v.tr = { aI };
  const o = trapAdd(kind, lane, zc, th); o.tr = { aI, s: side || (lane ? Math.sign(lane) : chance(0.5) ? 1 : -1) };
  return true;
}
function trapRow(zc, th, high) {
  const K = th >= 4 && K8[th], k = K && K.row && K.row[high ? 1 : 0];
  if (!k) { trapRow__v8d(zc, th, high); return; }
  if (typeof k === 'function') { k(zc); return; }
  for (const l of [-1, 0, 1]) addObs(k, l, zc, th);
}

// ---- textures, road materials, far silhouettes (called from buildSprites / initTiles / initScenery)
TEX.roadE8 = {};
function buildTex8() {
  for (const th of [4, 5, 6, 7]) {
    const K = K8[th], b = K8_BASE[th];
    TEX.road[th] = K ? tex(K.roadTex(), 0, 0, true) : TEX.road[b];
    TEX.ground[th] = K ? tex(K.groundTex(), 12, 2, true) : TEX.ground[b];
    if (K && K.roadEmit) { const t = tex(K.roadEmit(), 0, 0, true); t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.roadE8[th] = t; }
  }
}
function roadMat8(i, t) {
  const E = TEX.roadE8[i];
  if (E) return toon({ map: t, vertexColors: true, emissiveMap: E, emissive: 0xffffff, emissiveIntensity: 0.6 }, { NO_AO: '', GLOW_A: 'clamp(dot(totalEmissiveRadiance, vec3(0.5)) * 0.9, 0.0, 1.0)' });
  return i >= 4 && !K8[i] ? MAT_ROAD__base(K8_BASE[i], t) : toon({ map: t, vertexColors: true }, { NO_AO: '' });
}
function MAT_ROAD__base(b, t) { return b >= 2 ? toon({ map: t, vertexColors: true, emissiveMap: b === 3 ? TEX.roadNE : TEX.roadE, emissive: 0xffffff, emissiveIntensity: 0.6 }, { NO_AO: '', GLOW_A: 'clamp(dot(totalEmissiveRadiance, vec3(0.5)) * 0.9, 0.0, 1.0)' }) : toon({ map: t, vertexColors: true }, { NO_AO: '' }); }
function far8Tex() { for (const th of [4, 5, 6, 7]) TEX.far[th] = K8[th] ? K8[th].far().map((c) => tex(c, 0, 0, true)) : TEX.far[K8_BASE[th]]; }
function far8Bands(mkBand) {
  for (const th of [4, 5, 6, 7]) {
    const fb = K8[th] ? K8[th].farBands : [[300, 60, -26], [440, 120, -44]];
    FAR[th] = { bands: fb.map((p, j) => mkBand(TEX.far[th][j], p[0], p[1], p[2])) };
    for (const bd of FAR[th].bands) bd.visible = false;
  }
}

// ---- light and sky: a land's own sun, sky light and fog; under the ground no sun, moon, stars or clouds
function lightFor(th) {
  lightFor__v8d(th);
  const K = th >= 4 && K8[th]; if (!K) return;
  const p = dayPhase, t = p < 0.5 ? p / 0.5 : (p - 0.5) / 0.5, elev = Math.sin(PI * t), L = K.light(nightF, elev, p), u = postMat.uniforms;
  sunL.intensity = L.sunI * LI; hemi.intensity = L.hemiI * LI; scene.fog.near = L.fogN; scene.fog.far = L.fogF;
  if (MAT_ROAD && MAT_ROAD[th] && TEX.roadE8[th]) MAT_ROAD[th].emissiveIntensity = L.roadE ?? 0.35 + 0.55 * nightF;
  if (K.under) {
    nightF = Math.max(nightF, 0.85); u.nightF.value = 0; u.glow.value = 0; u.sunP.value.set(0, 0, 0); u.moonP.value.set(0, 0, 0, 0);
    if (BIGMOON) BIGMOON.visible = false; for (const c of CLOUDS) c.visible = false; MAT.win.emissiveIntensity = 1.0; MAT.pool.opacity = 0.42;
  }
  if (K.tweak) K.tweak(nightF);   // a land's last word on its light (snow wants a dimmer lantern pool)
}
const MOON_TH = new Set([1, 2, 4, 6, 7]), CLOUD_TH = new Set([1, 2, 3, 4, 6, 7]);
function fadeSky(a, b, k) {
  fadeSky__v8d(a, b, k);
  if (a < 4 && b < 4) return;
  if (BIGMOON) {
    let a1 = 0; for (const i of MOON_TH) a1 += skyAlpha(i, a, b, k); a1 *= clamp((nightF - 0.2) / 0.35, 0, 1);
    const a3 = skyAlpha(3, a, b, k), nb = a3 > a1; BIGMOON.visible = a1 + a3 > 0.01; BIGMOON.material.opacity = a1 + a3;
    BIGMOON.material.color.setHex(nb ? 0xb8e8ff : 0xffffff); BIGMOON.scale.setScalar(nb ? 34 : 52); BIGMOON.position.set(camera.position.x + (nb ? -110 : 96), camera.position.y + (nb ? 80 : 110), camera.position.z - 480);
  }
  { let al = 0; for (const i of CLOUD_TH) al += skyAlpha(i, a, b, k); for (const c of CLOUDS) c.visible = al > 0.01; MAT.cloud.transparent = al < 0.99; MAT.cloud.opacity = al; }
}
// the sky creatures and the night sky stay above the ground: nothing of it in Erlik's underworld
for (const e of EV_LIST) { const c0 = e.c; e.c = () => curTheme !== 5 && c0(); }

// ---- the land's big event: a stretch planned like a creature chase (attacks on a schedule, coins showing the way, filled gaps), after
// the realm and before the horse; its own sky, light and particles rise while the runner is inside it
const BIO = { on: false, w: -1, th: 0, E: null, zA: 0, zB: 0, st: 0, U: 15, k: 0, done: new Set() };
function bioPlan(z0, nb) {
  if (CR.on || TG.on || BIO.on) return false;
  const th = themeAt(z0), K = th >= 4 && K8[th]; if (!K || !K.event) return false;
  const w = Math.floor(z0 / WORLD_LEN), off = z0 - w * WORLD_LEN;
  if (BIO.done.has(w) || off < 1700 || off > 2500) return false;
  if ((REALM.ph !== 'off' && z0 < REALM.zX + 30) || (ANKA.ph !== 'off' && z0 < ANKA.z1 + 40) || HORSE.ph !== 'off') return false;
  const E = K.event, U = Math.max(15, speed || 14), sched = E.sched(), last = sched[sched.length - 1][1], len = (last + 3.2) * U + 30, tier = tierFor(z0);
  if (z0 + len > nb - 70) return false;   // tried again as the cursor moves on (the realm of such a land ends by 1.96 km, so it fits)
  BIO.done.add(w);
  Object.assign(BIO, { on: true, w, th, E, zA: z0 + 4, zB: z0 + 4 + len, st: 0, U });
  let lastLane = 99; const info = [], side = chance(0.5) ? -1 : 1;
  for (const [k, u] of sched) {
    const zt = BIO.zA + u * U, lane = k === 'wall' ? pick([-1, 0, 1].filter((l) => l !== lastLane)) : 0;
    if (k === 'wall') lastLane = lane;
    let cl = E.place ? E.place(k, lane, zt, th, U, side) : null;
    if (E.place) {}
    else if (k === 'wall') { const v = trapAdd('cr_markvis', lane, zt, th); v.tr = { aI: Math.max(20, U * 0.85) }; const o = trapAdd(E.wall, lane, zt, th); o.tr = { aI: v.tr.aI, mark: v, s: side }; }
    else { const vk = E[k + 'Vis'], v = vk ? trapAdd(vk, 0, zt, th) : null; if (v) { v.tr = { aS: Math.max(18, U * 0.8), s: side }; v.obj.scale.x = side; } for (const l of [-1, 0, 1]) trapAdd(E[k], l, zt, th, v ? { vis: v } : undefined); }
    if (cl == null) cl = k === 'wall' ? pick([-1, 0, 1].filter((l) => l !== lane)) : rndi(-1, 1);
    for (let j = 0; j < 6; j++) addCoin(cl, zt - 2.2 * U + j * 1.5, 0.7);
    info.push({ u, lane: k === 'wall' ? lane : null, cl });
  }
  crGapFill(BIO.zA, U, info, th, tier);
  crFill(BIO.zA + 1.2 * U, BIO.zA + (sched[0][1] - 2.6) * U, tier, th, null, 'mixed');
  crFill(BIO.zA + (last + 2.4) * U, BIO.zB - 0.4 * U, tier, th, null, 'mixed');
  SP.cursor = BIO.zB + 10;
  return true;
}
function bigPlan(z0, nb) { return bioPlan(z0, nb) || bigPlan__v8d(z0, nb); }
// in a land with a big event the event is the land's set piece: the realm comes only early (by 1.5 km, its shorter form ending by 1.96 km)
function realmPlan(z0, nb, w, free) {
  const th = themeAt(z0), K = th >= 4 && K8[th];
  if (K && K.event) { if (z0 - w * WORLD_LEN > 1500) return false; return realmPlan__v8d(z0, nb, w, false); }
  return realmPlan__v8d(z0, nb, w, free);
}
function crReset() { crReset__v8d(); BIO.on = false; BIO.done.clear(); }
function bioStep(dt) {
  const inside = BIO.on && dist > BIO.zA - 30 && dist < BIO.zB + 10;
  BIO.k = clamp(BIO.k + (inside ? dt / 2.5 : -dt / 3), 0, 1);
  if (BIO.on && STATE === 'run' && BIO.st === 0 && dist > BIO.zA) { BIO.st = 1; bigText(BIO.E.intro, 2.0); dangerPulse(1); addShake(4); if (BIO.E.cry) BIO.E.cry(); }
  if (BIO.on && dist > BIO.zB + 60) { BIO.on = false; if (BIO.E && BIO.E.outro && STATE === 'run') bigText(BIO.E.outro, 1.4); }
  if (BIO.k > 0.001 && BIO.E && BIO.E.step && STATE === 'run') BIO.E.step(BIO.k, dt);
}
function bioLight() { if (BIO.k > 0.001 && BIO.E && BIO.E.light && K8[curTheme] && BIO.th === curTheme) BIO.E.light(BIO.k); }

// ---- Kaf Dağı: in the last land of every loop the mountain at the end of the world rises on the horizon; reaching it ends the loop
const KAF = { spr: null, loop: -1 };
function kafCanvas() {
  const w = 256, h = 160, r = mulberry32(2401), n = vnoise(2402), top = new Float32Array(w);
  for (let x = 0; x < w; x++) { const d = Math.abs(x - w * 0.46) / (w * 0.46); top[x] = h * (0.94 - 0.82 * Math.pow(Math.max(0, 1 - d), 1.25)) + 6 * n(x / 9, 1) + 3 * n(x / 3, 4); }
  for (let x = 160; x < 230; x++) top[x] = Math.min(top[x], h * (0.62 + 0.32 * Math.abs(x - 196) / 36) + 4 * n(x / 5, 7));
  return rgbaCanvas(w, h, (x, y) => {
    const xi = Math.floor(x); if (y < top[xi]) {
      const d = Math.hypot(x - w * 0.46, y - top[Math.floor(w * 0.46)] - 4); return d < 26 ? [255, 236, 170, clamp(1 - d / 26, 0, 1) * 0.5] : null;
    }
    const snow = y - top[xi] < 10 + 8 * n(x / 6, 3) && y < h * 0.55, band = (y / h) * 0.6;
    const c = snow ? [236, 232, 246] : [lerp(120, 70, band), lerp(110, 70, band), lerp(150, 110, band)];
    if (!snow && r() < 0.02) return [c[0] * 1.2, c[1] * 1.2, c[2] * 1.2, 1];
    return [c[0], c[1], c[2], 1];
  });
}
function kafStep() {
  if (!KAF.spr) { KAF.spr = new THREE.Sprite(keepAlpha(new THREE.SpriteMaterial({ map: tex(kafCanvas(), 0, 0, false), fog: false, transparent: true, depthWrite: false }))); KAF.spr.visible = false; KAF.spr.renderOrder = -5; scene.add(KAF.spr); }
  const w = Math.floor(Math.max(0, dist) / WORLD_LEN), off = dist - w * WORLD_LEN, last = w % NTH === NTH - 1, K = K8[curTheme];
  const k = last && STATE !== 'menu' && !(K && K.under) && !REALM.on ? smooth(clamp((off - 400) / 2200, 0, 1)) : 0;
  KAF.spr.visible = k > 0.01; if (!KAF.spr.visible) return;
  const s = lerp(60, 150, k); KAF.spr.scale.set(s * 1.6, s, 1); KAF.spr.material.opacity = k;
  KAF.spr.position.set(camera.position.x - 40, camera.position.y + s * 0.18 - 30, camera.position.z - 520);
  KAF.spr.material.color.copy(SKYH).lerp(_c3.setHex(0xffffff), 0.55);
}
function kafLoop() {
  const L = Math.floor(Math.max(0, dist) / (NTH * WORLD_LEN));
  if (STATE !== 'run') { KAF.loop = L; return; }
  if (KAF.loop < 0) KAF.loop = L;
  if (L > KAF.loop) { KAF.loop = L; bigText('KAF DAĞI!', 2.2); bigText('KIYI GÖRÜNDÜ · KITA DÖNÜYOR', 2.0); coinsRun += 100; floatText('+100 ALTIN', W / 2, H * 0.36, 1.2, 1.6); score += 5000 * mult(); fireworks(6); sfx('record'); buzz([40, 60, 40]); }
}
function crUpdate(dt) { crUpdate__v8d(dt); bioStep(dt); kafStep(); kafLoop(); }
function updateLighting() { updateLighting__v8d(); bioLight(); }

// ---- shared builders for the new lands' kits
const K8_PIT = {};
// a hole in the road: inner walls, a floor (glowing lava / acid, or dark water / sand), and the land's own broken rim
function k8PitB(wall, floor, glow, rimFn, extra) {
  return () => {
    const w = 2.2, len = 2.5, dep = 2.4, t = 0.12, inn = new MB(), rim = new MB();
    inn.box(wall, 0, -dep / 2, -len / 2 - t / 2, w + 2 * t, dep, t, 0, 0, 0, 0.1);
    for (const s of [-1, 1]) inn.box(shade(wall, 0.8), (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, len, 0, 0, 0, 0.1);
    inn.box(shade(wall, 0.6), 0, -dep / 2, len / 2 + t / 2, w + 2 * t, dep, t);
    for (let i = 1; i < 4; i++) inn.box(shade(wall, i & 1 ? 1.15 : 0.75), 0, -i * 0.55, -len / 2 - 0.005, w, 0.1, 0.02);
    if (glow) inn.glow(G.box, floor, 0, -dep + 0.45, 0, w, 0.04, len); else inn.box(floor, 0, -dep + 0.45, 0, w, 0.06, len);
    if (extra) extra(inn, w, len, dep);
    rimFn(rim, w, len);
    const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
    const d = inn.done();
    return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
  };
}
// half-height step blocks in a land's stone (top at STEP_H), with a trim of its accent (glowing if asked)
function k8StepB(c0, c1, acc, glow, deco) {
  return (L) => {
    const m = new MB(), H = STEP_H;
    segs(L - 0.06, 2.0, (zc, l, i) => {
      const c = i & 1 ? c1 : c0;
      m.box(c, 0, H / 2 - 0.02, zc, 2.3, H - 0.04, l - 0.04, 0, 0, 0, 0.06);
      m.box(shade(c, 0.86), 0, H - 0.03, zc, 2.36, 0.08, l + 0.02);
      for (const y of [0.5, 1.0]) m.box(shade(c, 0.78), 0, y, zc, 2.32, 0.035, l - 0.02);
      if (glow) m.gbox(acc, 0, H + 0.006, zc - l / 2 + 0.1, 2.2, 0.012, 0.05); else m.box(acc, 0, H + 0.012, zc, 2.38, 0.03, 0.05);
      if (deco) deco(m, zc, l, i, H);
    });
    return m.done();
  };
}
// a ramp: a wedge of the land's stone, slabs along it, side rails; deco(m, along) adds the land's details
function k8RampB(base, slabA, slabB, rail, deco) {
  return () => {
    const m = new MB(), w = 2.2, h = BLOCK_H, len = RAMP_LEN, ang = Math.atan2(h, len), n = 10;
    const g = G.box.toNonIndexed(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i), z = (p.getZ(i) - 0.5) * len; p.setXYZ(i, x, y > 0 ? Math.max(0.05, h * (-z) / len) : 0, z); }
    g.deleteAttribute('uv'); g.computeVertexNormals(); setColors(g, base, 0); m.raw(g);
    const along = (s, y0) => [-len * s, h * s + (y0 || 0)];
    for (let i = 0; i < n; i++) { const s = (i + 0.5) / n, [z, y] = along(s, 0.03); m.box(i & 1 ? slabA : slabB, 0, y, z, w * 0.98, 0.05, len / n / Math.cos(ang) * 0.92, ang, 0, 0, 0.04); }
    for (const s of [-1, 1]) { m.beam(rail, [s * (w / 2 + 0.04), 0.05, 0], [s * (w / 2 + 0.04), h + 0.05, -len], 0.1); for (let k = 1; k < 4; k++) m.box(shade(base, 0.85), s * (w / 2 - 0.12), (h * k) / 8, -len * (k / 4), 0.14, (h * k) / 4, 0.14); }
    if (deco) deco(m, along, w, h, len);
    return m.done();
  };
}
// a vent in a lane that boils as you near and then erupts and stays up (the geyser's timing, the land's own colours and sound)
function k8VentObj(key, ventFn, colFn, glowC) {
  return () => {
    const g = new THREE.Group();
    g.add(litObj(key + 'V', ventFn));
    const bub = []; for (let i = 0; i < 4; i++) { const b = glowObj(key + 'B', (m) => m.gsph(glowC, 0, 0, 0, 0.09)); b.position.set(-0.4 + i * 0.27, 0.13, (i & 1 ? 0.25 : -0.2)); g.add(b); bub.push(b); }
    const ring = glowObj(key + 'R', (m) => { m.glow(G.ring, shade(glowC, 0.5), 0, 0.17, 0, 0.62, 0.62, 0.62, PI / 2, 0, 0); }); g.add(ring);
    const col = new THREE.Group(); col.add(makeModel(cached(key + 'C', () => { const m = new MB(); colFn(m); return m.done(); }), false, MAT.vcOb)); g.add(col);
    g.userData.bub = bub; g.userData.ring = ring; g.userData.col = col; return g;
  };
}
function k8VentAn(cols, snd, hiss, top) {   // top: the column pours down from that height instead of rising (a drip from a cave roof)
  return (o, a, dt) => {
    const U = o.obj.userData, t = o.tr, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2;
    if (!t.init) { t.init = true; t.e = 0; t.snd = false; t.lb = 0; t.A = Math.max(36, (speed || 14) * 1.5); U.col.visible = false; U.col.scale.set(1, 0.02, 1); }
    const pre = clamp((t.A + 30 - a) / 30, 0, 1);
    U.bub.forEach((b, i) => { const ph = time * (2.2 + pre * 8) + i * 2.1; b.position.y = 0.13 + Math.abs(Math.sin(ph)) * (0.05 + pre * 0.25); b.scale.setScalar(0.6 + 0.6 * Math.abs(Math.cos(ph * 0.7))); b.visible = t.e < 0.5; });
    const rk = 0.85 + pre * 0.3 + 0.05 * Math.sin(time * (4 + pre * 10)); U.ring.scale.set(rk, 1, rk);
    if (a > t.A) {
      if (pre > 0 && Math.random() < 0.3 * pre * FR) addPart(x + rnd(-0.4, 0.4), 0.15, zc + rnd(-0.4, 0.4), rnd(-0.3, 0.3), rnd(1, 2.6), rnd(-0.3, 0.3), rnd(0.3, 0.5), pick(cols), rnd(0.05, 0.09), -6, true);
      if (pre > 0.3 && a < 80 && time - t.lb > 0.5 - pre * 0.3) { t.lb = time; if (hiss) sfx(hiss); }
    } else if (a > -5) {
      if (!t.snd) { t.snd = true; sfx(snd); addShake(1.4); buzz(15); for (let i = 0; i < 26; i++) addPart(x + rnd(-0.5, 0.5), 0.3, zc + rnd(-0.5, 0.5), rnd(-2.2, 2.2), rnd(5, 10), rnd(-2.2, 2.2), rnd(0.6, 1.1), pick(cols), rnd(0.07, 0.14), -14, true); }
      t.e = Math.min(1, t.e + dt * 4);
      const w = 1 + 0.07 * Math.sin(time * 17);
      U.col.visible = true; U.col.scale.set(w, Math.max(0.02, smooth(t.e)) * (0.95 + 0.05 * Math.sin(time * 11)), w); U.col.rotation.y += dt * 2.2; if (top) U.col.position.y = top * (1 - U.col.scale.y);
      if (Math.random() < 0.85 * FR) addPart(x + rnd(-0.35, 0.35), top ? 0.3 : 4.3 * t.e, zc + rnd(-0.35, 0.35), rnd(-1.7, 1.7), rnd(1, 3.6), rnd(-1.7, 1.7), rnd(0.6, 1), pick(cols), rnd(0.07, 0.13), -12, true);
    } else { t.e = Math.max(0, t.e - dt * 2); U.col.scale.y = Math.max(0.02, t.e); U.col.visible = t.e > 0.03; if (top) U.col.position.y = top * (1 - U.col.scale.y); }
  };
}
// something rolling across from one side (a boulder, a snowball, a skull, a tumbleweed): the land's model, dust in its colours
function k8RollObj(key, build) {
  return () => { const g = new THREE.Group(), roll = new THREE.Group(); roll.add(makeModel(cached(key, build), true, MAT.vcOb)); g.add(roll); const dust = new THREE.Group(); g.add(dust); g.userData.roll = roll; g.userData.dust = dust; return g; };
}
// a projectile from the sky into a red-marked lane: it falls along an arc and then lies there (burning rock, acid, an icicle, a sand spout)
function k8FallAn(o, a, opt) {
  const U = o.obj.userData, t = o.tr, x = laneX(o.lane), zc = (o.z1 + o.z2) / 2, aI = t.aI || 22, F = opt.fall || 14;
  const u = clamp((aI + F - a) / F, 0, 1);
  if (u <= 0) { U.b.visible = false; return; }
  U.b.visible = true;
  if (u < 1) {
    const s = t.s || 1, p0 = [s * (opt.dx || 14), opt.y0 || 26, -(opt.dz || 18)], k = u * u;
    U.b.position.set(lerp(p0[0], 0, u), lerp(p0[1], 0, k), lerp(p0[2], 0, u)); U.b.rotation.set(time * 4, time * 3, 0);
    if (Math.random() < 0.9 * FR) addPart(x + U.b.position.x, U.b.position.y + 0.5, zc - U.b.position.z, rnd(-0.4, 0.4), rnd(-0.2, 0.6), rnd(-0.4, 0.4), rnd(0.4, 0.8), pick(opt.trail), rnd(0.1, 0.2), 0.5, !!opt.glowTrail);
    return;
  }
  U.b.position.set(0, 0, 0); U.b.rotation.set(0, 0, 0);
  if (!t.land) { t.land = true; sfx(opt.snd || 'thud'); addShake(3); buzz(20); for (let i = 0; i < 22; i++) addPart(x + rnd(-0.7, 0.7), 0.3, zc + rnd(-0.7, 0.7), rnd(-3, 3), rnd(2, 6), rnd(-3, 3), rnd(0.5, 0.9), pick(opt.burst), rnd(0.08, 0.16), -10, !!opt.glowTrail); }
  if (opt.idle) opt.idle(o, U, x, zc);
}
