/* ===== V36-A · a calm picture and a lighter frame.
   1. the blows still shake the view, but softly: one smooth sway that dies in a quarter of a second, never a new random jump every frame. SAVE.shk 0 off, 1 soft (default), 2 full
   2. hidden things are not walked: the matrices of about 4,800 hidden pool objects were computed again in every frame
   3. steps of time are cut to the screen's own beat, so a late callback does not show as a jerk
   4. the first use of a paint no longer happens in the middle of a run ===== */
const SHK_K = [0, 0.38, 1], SHKS = { t: 0, on: false };
function shakeStep(dt) {
  if (!(shake > 0.12)) { shake = shakeX = shakeY = 0; SHKS.on = false; return; }
  if (!SHKS.on) { SHKS.on = true; SHKS.t = 0; SHKS.p = Math.random() * 6; }
  SHKS.t += dt; const a = Math.min(shake, 9) * SHK_K[SAVE.shk == null ? 1 : SAVE.shk], t = SHKS.t;
  shakeX = a * (0.7 * Math.sin(t * 41 + SHKS.p) + 0.3 * Math.sin(t * 67)); shakeY = a * (0.75 * Math.sin(t * 47 + 1.3) + 0.25 * Math.sin(t * 79 + SHKS.p));
  shake *= Math.pow(0.0006, dt);
}
// a hidden object is left out while the picture is drawn; what comes back is computed from its root
let SKIPM = false;
THREE.Object3D.prototype.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  if (this.matrixWorldNeedsUpdate || force) { if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); this.matrixWorldNeedsUpdate = false; force = true; }
  const ch = this.children; for (let i = 0, l = ch.length; i < l; i++) { const c = ch[i]; if (SKIPM && c.visible === false) { c._sk = true; continue; } if (c.matrixWorldAutoUpdate === true || force === true) { c.updateMatrixWorld(force || c._sk === true); c._sk = false; } }
};
function renderFrame() { SKIPM = true; try { renderFrame__v36(); } finally { SKIPM = false; } }
// the beat of the screen: 60, 90, 120 or 144 steps a second; a step that lies near a whole number of beats is one
const BEAT = { p: 1 / 60, a: [], rest: 0 };
function beatDt(dt) {
  if (dt > 0.003 && dt < 0.05) { const a = BEAT.a; a.push(dt); if (a.length > 45) a.shift(); if (a.length === 45 && !(BEAT.n = ((BEAT.n | 0) + 1) % 30)) { const m = [...a].sort((x, y) => x - y)[12]; let b = 1 / 60; for (const h of [1 / 144, 1 / 120, 1 / 90, 1 / 60]) if (Math.abs(h - m) < Math.abs(b - m)) b = h; BEAT.p = b; } }
  if (!(dt > 0) || dt >= 0.05) { BEAT.rest = 0; return dt; }
  const w = dt + BEAT.rest, k = Math.max(1, Math.round(w / BEAT.p)), s = k * BEAT.p; if (Math.abs(s - w) > BEAT.p * 0.45) { BEAT.rest = 0; return dt; } BEAT.rest = clamp(w - s, -0.004, 0.004); return s;
}
// 5. what a run will need later (the caves between the lands, the gates, the kerbs, the steed) is made beforehand, one piece at a time:
//    quickly while a menu is open, one piece in a second while running. It used to be built all at once at the cave's mouth.
const BGQ = { q: null, t: 0 };
function bgFill() {
  const q = [], add = (k, f) => q.push(() => { if (!GEO[k]) cached(k, f); }), BL_ = (k) => { if (typeof BLM === 'object' && BLM[k]) q.push(() => { if (!GEO[k]) cached(k, null); }); };
  BL_('lg:gate'); q.push(() => cached('v26:tamga', () => stpTamgaMesh()));
  for (let th = 0; th < NTH; th++) {
    add('cavem:' + th, () => buildCaveMouth(th)); for (let v = 0; v < 3; v++) add('cave:' + th + ':' + v, () => buildCave(th, v));
    q.push(() => edgeMesh(th, 'kerb'), () => edgeMesh(th, 'post')); for (const n of [2, 3, 4, 5]) q.push(() => { try { poolPut(blockObj(th, false, n, 'step')); } catch (e) { /* not in this land */ } });
    if (th === 0) for (const k of ['cuff', 'plate', 'crown', 'collar', 'saddle', 'quiver']) BL_('pt:' + k);
  }
  q.push(() => { if (!HORSE.R) HORSE.R = horseBuild(); if (HORSE.R.root) HORSE.R.root.visible = false; }); for (const k of ['gold', 'shadow']) q.push(() => realmEnsure(k));
  return q;
}
function bgTick(dt) {
  if (!BGQ.q) BGQ.q = bgFill(); if (!BGQ.q.length || (IDLEQ.length && STATE === 'menu')) return; BGQ.t += dt; const busy = STATE === 'run' || STATE === 'dying'; if (BGQ.t < (busy ? 0.9 : 0.12)) return; BGQ.t = 0; if (FG.on && FG.ph === 'fight') return;
  try { BGQ.q.shift()(); } catch (e) { console.error(e); }
}
// on a fast screen (over 100 a second) words and plates are painted on every second frame: they fill the whole screen at its own
// resolution, and nobody sees the difference. In between the drawing goes to a pen that writes nothing; timers and buttons run on.
const UIH = { odd: false, st: '', a: null, b: null };
function mutePen(r) { const o = { canvas: r.canvas }, P = Object.getOwnPropertyDescriptors(Object.getPrototypeOf(r)), nop = () => {}; for (const k in P) { if (k === 'constructor' || k === 'canvas') continue; if (typeof P[k].value === 'function') o[k] = /^(create|get|measure|is)/.test(k) ? r[k].bind(r) : nop; else if (P[k].get) o[k] = r[k]; } return o; }
function renderUi(dt) {
  const half = dt > 0 && dt < 0.0099 && STATE === UIH.st && !UIH.odd; UIH.st = STATE; UIH.odd = half; if (!half) { render(dt); return; }
  const a = ctx, b = fxg; ctx = UIH.a || (UIH.a = mutePen(a)); fxg = UIH.b || (UIH.b = mutePen(b)); try { render(dt); } finally { ctx = a; fxg = b; }
}
