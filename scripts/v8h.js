
// ==== V8-H · run events: one roll at the start of a run (never in the first three runs, never the same twice in a row) colours the
// whole run: a crimson moon at night, falling ash, a thick mist, a golden harvest, a shower of stars, or (most often) a calm day.
// Each brings its own sky and light and a small reward on gold or score; none touches the road, so the course and its fairness stay
const RUN_EVENTS = [
  { k: 'kizil', w: 2, name: 'KIZIL AY', sub: 'GECE ALTIN ×2', tag: 'GECE ALTIN X2', tone: 12, night: true },
  { k: 'kul', w: 2, name: 'KÜL YAĞMURU', sub: 'PUAN ×1,25', tag: 'PUAN X1,25', tone: 3 },
  { k: 'pus', w: 2, name: 'PUS', sub: 'PUAN ×1,5', tag: 'PUAN X1,5', tone: 2 },
  { k: 'bereket', w: 1, name: 'BEREKET', sub: 'ALTIN ×2', tag: 'ALTIN X2', tone: 9 },
  { k: 'yildiz', w: 2, name: 'YILDIZ YAĞMURU', sub: 'GECE PUAN ×1,25', tag: 'GECE PUAN X1,25', tone: 16, night: true },
  { k: '', w: 3 }   // a calm day
];
const RUNEV = { k: '', E: null, last: '', force: null, on: 0, st: 0, burst: 0, acc: 0 };
const _rc = new THREE.Color();
function runEvRoll() {
  RUNEV.k = ''; RUNEV.E = null; RUNEV.on = 0; RUNEV.st = 1; RUNEV.burst = 6; RUNEV.acc = 0;
  let E = null;
  if (RUNEV.force != null) E = RUN_EVENTS.find((e) => e.k === RUNEV.force) || null;
  else if (SAVE.runs > 3) {
    const opts = RUN_EVENTS.filter((e) => !e.k || e.k !== RUNEV.last);
    let tot = 0; for (const e of opts) tot += e.w;
    let r = Math.random() * tot; for (const e of opts) { r -= e.w; if (r <= 0) { E = e; break; } }
  }
  if (!E || !E.k) return;
  RUNEV.k = RUNEV.last = E.k; RUNEV.E = E;
  bigText(E.name, 1.7); bigText(E.sub, 1.5);
}
// how much of the night sky is out: none underground (Erlik's land has no moon) and none in the realms above the clouds
function runEvSkyN() { const K = K8[curTheme]; return (K && K.under) || REALM.on ? 0 : clamp((nightF - 0.35) / 0.3, 0, 1); }
function runEvActive() { const E = RUNEV.E; return !!E && (!E.night || runEvSkyN() > 0.5); }
function runEvCoinK() { return (RUNEV.k === 'bereket' || RUNEV.k === 'kizil') && runEvActive() ? 2 : 1; }
function runEvScoreK() { const k = RUNEV.k; return !runEvActive() ? 1 : k === 'pus' ? 1.5 : k === 'kul' || k === 'yildiz' ? 1.25 : 1; }

function runEvLight() {
  const u = postMat.uniforms; u.moonTint.value.setRGB(1, 1, 1);
  const E = RUNEV.E; if (!E || STATE === 'menu' || RUNEV.on <= 0.001) return;
  const N = clamp(nightF, 0, 1), o = RUNEV.on, open = REALM.on ? 0 : 1;
  if (E.k === 'kizil') {   // a blood-red full moon, a crimson night sky, red moonlight
    const k = runEvSkyN() * o; if (k < 0.001) return;
    SKYT.lerp(_c3.setHex(0x3a0a16), 0.62 * k); SKYH.lerp(_c3.setHex(0x8a2a1e), 0.5 * k);
    hemi.color.lerp(_c3.setHex(0xff8a78), 0.35 * k); sunL.color.lerp(_c3.setHex(0xff7a5a), 0.5 * k);
    u.moonTint.value.setRGB(1, lerp(1, 0.42, k), lerp(1, 0.3, k));
    if (u.moonP.value.z > 0.5) { u.moonP.value.z *= 1 + 0.3 * k; if (k > 0.5) u.moonP.value.w = 0.5; }
    if (BIGMOON && BIGMOON.visible && BIGMOON.material.color.getHex() === 0xffffff) { BIGMOON.material.color.lerp(_c3.setHex(0xff5238), k); BIGMOON.scale.multiplyScalar(1 + 0.15 * k); }
  } else if (E.k === 'kul') {   // a warm grey haze, a low orange sun through the ash
    const k = o * open; if (k < 0.001) return;
    _rc.setHex(0xa89a8c).lerp(_c3.setHex(0x3a322e), N);
    SKYT.lerp(_rc, 0.55 * k); SKYH.lerp(_rc, 0.66 * k); sunL.color.lerp(_c3.setHex(0xffa070), 0.4 * k); sunL.intensity *= 1 - 0.18 * k;
    hemi.color.lerp(_rc, 0.3 * k);
    scene.fog.near = lerp(scene.fog.near, Math.min(scene.fog.near, 12), k); scene.fog.far = lerp(scene.fog.far, Math.min(scene.fog.far, 120), k);
  } else if (E.k === 'pus') {   // a thick mist: the far hills sink into it, the world ends a few dozen metres ahead
    const k = o * open; if (k < 0.001) return;
    _rc.setHex(0xc6cad0).lerp(_c3.setHex(0x323842), N);
    SKYH.lerp(_rc, 0.78 * k); SKYT.lerp(_rc, 0.55 * k);
    scene.fog.near = lerp(scene.fog.near, Math.min(scene.fog.near, 9), k); scene.fog.far = lerp(scene.fog.far, Math.min(scene.fog.far, 78), k);
    if (BIGMOON && BIGMOON.visible) BIGMOON.material.opacity *= 1 - 0.75 * k;
    u.sunP.value.z *= 1 - 0.35 * k; u.aur.value *= 1 - 0.8 * k;   // the sun a pale disc, the aurora lost in the mist
  } else if (E.k === 'bereket') {   // golden light by day, a warmer horizon
    const k = o * open * (1 - N); if (k < 0.001) return;
    SKYH.lerp(_c3.setHex(0xffd890), 0.2 * k); sunL.color.lerp(_c3.setHex(0xffd27a), 0.3 * k);
  } else if (E.k === 'yildiz') {   // a deeper violet night for the falling stars
    const k = runEvSkyN() * o; if (k < 0.001) return;
    SKYT.lerp(_c3.setHex(0x1c1448), 0.3 * k);
  }
  // the far hills take the new sky's colour, the fog follows the horizon
  const fk = E.k === 'pus' ? 0.82 : E.k === 'kizil' ? 0.22 : E.k === 'kul' ? 0.3 : 0;
  if (fk > 0) for (const f of FAR) if (f) for (const b of f.bands) if (b.visible) b.material.color.lerp(SKYH, fk * o);
  u.skyTop.value.copy(SKYT); u.skyHor.value.copy(SKYH); scene.fog.color.copy(SKYH);
}

function runEvStep(dt) {
  const E = RUNEV.E; if (!E) return;
  RUNEV.on = Math.min(1, RUNEV.on + dt / 2.5);
  const sn = runEvSkyN();
  if (E.k === 'yildiz' && sn > 0.5) {   // a shooting star every second or so, and now and then a shower of four
    RUNEV.st -= dt; RUNEV.burst -= dt;
    if (RUNEV.st <= 0) { shootingStar(0); RUNEV.st = rnd(0.45, 1.1); }
    if (RUNEV.burst <= 0) { for (let i = 0; i < 4; i++) shootingStar(i * 0.16); RUNEV.burst = rnd(6, 10); }
  } else if (E.k === 'kizil' && sn > 0.5) {
    evtTimer -= dt * 0.6;   // the creatures of the night come out more often under the red moon
  }
}

// the falling ash and the gold motes are drawn over the picture in the HUD's own pixels: in the world a flake would be smaller than
// one of the game's pixels and vanish in the outline pass
function runEvHash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function runEvFx() {
  const E = RUNEV.E; if (!E || (STATE !== 'run' && STATE !== 'count')) return 0;
  const o = RUNEV.on * (REALM.on ? 0 : 1); if (o < 0.02) return 0;
  let drawn = 0;
  if (E.k === 'kul') {   // ash drifting down and across, the bigger flakes lighter; one in eleven a live ember
    const n = Math.round(110 * o), dark = nightF > 0.5;
    for (let i = 0; i < n; i++) {
      const a = runEvHash(i), b = runEvHash(i + 101), c = runEvHash(i + 202), t = time + a * 40;
      const x = (((a * W * 7.3 + t * (6 + 14 * c) + Math.sin(t * (0.7 + c) + i) * 7) % (W + 8)) + W + 8) % (W + 8) - 4;
      const y = ((b * H * 5.1 + t * (24 + 34 * b)) % (H + 8)) - 4;
      if (i % 11 === 0) R(ctx, Math.round(x), Math.round(y), 2, 2, Math.floor(t * 5) % 3 ? 10 : 17);
      else { const big = c > 0.6; R(ctx, Math.round(x), Math.round(y), big ? 3 : 2, big ? 3 : 2, dark ? (big ? 3 : 4) : (big ? 5 : 6)); }
      drawn++;
    }
  } else if (E.k === 'bereket') {   // gold motes rising and twinkling
    const n = Math.round(30 * o);
    for (let i = 0; i < n; i++) {
      const a = runEvHash(i + 7), b = runEvHash(i + 71), c = runEvHash(i + 171), t = time + a * 30;
      const x = Math.round(((a * W * 3.7 + Math.sin(t * 0.9 + i) * 10) % W + W) % W), y = Math.round(H - ((b * H * 2.3 + t * (14 + 18 * c)) % (H + 8)) + 4);
      const tw = Math.sin(t * (3 + 3 * c) + i) > 0.2, tone = c > 0.5 ? 9 : 15;
      R(ctx, x, y, 2, 2, tone); if (tw) { R(ctx, x - 2, y, 6, 2, tone); R(ctx, x, y - 2, 2, 6, tone); }
      drawn++;
    }
  }
  return drawn;
}
// the event's name under the distance, its bonus below it (grey while it waits for the night)
function runEvHud() {
  const E = RUNEV.E; if (!E || (STATE !== 'run' && STATE !== 'count')) return;
  const act = runEvActive();
  drawText(E.name, W - 6, 37, E.tone, 1, 'right', 8);
  drawText(E.tag, W - 6, 47, act ? E.tone : 4, 1, 'right', 8);
}

function resetRun() { RUNEV.k = ''; RUNEV.E = null; RUNEV.on = 0; resetRun__v8h(); }
function startRun() { startRun__v8h(); runEvRoll(); }
function realmCoinK() { return realmCoinK__v8h() * runEvCoinK(); }
function updatePowerups(dt) { updatePowerups__v8h(dt); runEvStep(dt); }
function updateLighting() { updateLighting__v8h(); runEvLight(); }
function drawHUD() { runEvFx(); drawHUD__v8h(); runEvHud(); }
