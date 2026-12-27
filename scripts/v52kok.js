/* ===================== V52 · THE STUTTER AT ITS ROOT =====================
   V51 drew fewer dots and the stutter stayed, so the dots come back and the rest goes: pictures nobody draws any more leave the memory, one land's pictures go to
   the card one after another and leave it soon after the land, words are painted thirty times a second, stones by the road weigh what a stone may weigh.
   ASSET SLOT (speed): RES51 at the head of the page (mk_v42m.py), UIH, UPQ52, PACE51 ===== */
// words and plates: thirty times a second in a run; in between the pen writes nothing while timers and buttons run on
function renderUi(dt) {
  UIH.ac = (UIH.ac || 0) + dt; const half = dt > 0 && STATE === UIH.st && UIH.ac + dt / 2 < (STATE === 'run' ? 0.030 : dt < 0.0099 ? 0.0165 : 0); UIH.st = STATE; if (!half) { UIH.ac = 0; render(dt); fxShow52(); return; }
  const a = ctx, b = fxg; ctx = UIH.a || (UIH.a = mutePen(a)); fxg = UIH.b || (UIH.b = mutePen(b)); try { render(dt); } finally { ctx = a; fxg = b; }
}
// the second sheet of glass is taken away while nothing is written on it
const FX52 = { n: 0, on: true };
for (const k of ['fillRect', 'fill', 'stroke', 'drawImage', 'fillText', 'strokeText', 'strokeRect', 'putImageData']) { const f = fxg[k]; fxg[k] = function () { FX52.n = 12; return f.apply(this, arguments); }; }
function fxShow52() { const on = FX52.n > 0; if (on) FX52.n--; if (on !== FX52.on) { FX52.on = on; fxc.style.visibility = on ? '' : 'hidden'; } }
/* ---------- memory ---------- */
// the roads, grounds and ridges from before V38 still hang on materials that are never shown: they shrink to a stamp
function oldPics52() {
  const L = [TEX.road, TEX.roadE, TEX.roadNE, TEX.ground, TEX.roadZ, TEX.roadZE, TEX.roadE8, TEX.far, TEX.earth], seen = new Set(); let n = 0;
  const go = (t) => { if (!t || seen.has(t)) return; seen.add(t); if (!t.isTexture) { if (typeof t === 'object') for (const k in t) go(t[k]); return; } const c = t.image; if (!c || !c.getContext || c.width < 128) return; const q = document.createElement('canvas'); q.width = Math.max(4, c.width >> 4); q.height = Math.max(4, c.height >> 4); q.getContext('2d').drawImage(c, 0, 0, q.width, q.height); n += c.width * c.height * 4; t.dispose(); t.image = q; t.needsUpdate = true; c.width = c.height = 1; }; L.forEach(go); return n;
}
{ const f = prewarm; prewarm = function () { try { oldPics52(); } catch (e) { console.error(e); } return f.apply(this, arguments); }; }
// the camp's pictures leave the card during a run and are back before the camp is seen again
const CAMP52 = { out: false, t: 0, q: [] };
function camp52(dt) {
  const away = STATE === 'run' && !homeOn(); CAMP52.t = away ? CAMP52.t + dt : 0;
  if (away && !CAMP52.out && CAMP52.t > 4) { CAMP52.out = true; CAMP52.q = []; for (const k in HOME.T) { const t = HOME.T[k]; if (t && t.image && t.image.width * t.image.height > 2e5) { t.dispose(); CAMP52.q.push(t); } } for (const k in HOME.H) for (const n of ['t', 'm']) { const t = HOME.H[k][n]; if (t && t.isTexture) { t.dispose(); CAMP52.q.push(t); } } }
  else if (!away && CAMP52.out && STATE !== 'pause' && STATE !== 'count') { const t = CAMP52.q.shift(); if (t) { try { renderer.initTexture(t); } catch (e) { /* when it is drawn, then */ } } else CAMP52.out = false; }
}
{ const f = update; update = function (dt) { f(dt); camp52(dt); }; }
// the grain of a model: half as many bytes, the same numbers
{ const f = cached; cached = function (key, fn) { const m = f(key, fn), g = m && m.lit, a = g && g.attributes && g.attributes.aGr42; if (a && a.array instanceof Float32Array && !a.isInstancedBufferAttribute) { const s = a.array, h = new Uint16Array(s.length); for (let i = 0; i < s.length; i++) h[i] = THREE.DataUtils.toHalfFloat(s[i]); g.setAttribute('aGr42', new THREE.Float16BufferAttribute(h, 4)); } return m; }; }
/* ---------- a land's pictures ----------
   The text of a picture becomes bytes outside the game's own memory as soon as it is here. They are unpacked and sent one at a time, in thin strips. */
const PIC52 = (n, k) => { const d = LND50[n]; let q = d && d[k]; if (typeof q === 'string') { const s = atob(q), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); q = d[k] = new Blob([u], { type: 'image/webp' }); } return q; };
function land50(n, k) { return (go) => { if (LND50[n]) return go(PIC52(n, LK50[k])); (L50.w[n] = L50.w[n] || []).push(() => go(PIC52(n, LK50[k]))); landLoad(n); }; }
{ const f = window.PXG50; window.PXG50 = (n) => { f(n); let k = 0; const go = () => { if (!LND50[n] || k > 5) return; if (STATE === 'run' && dist < 0) return; PIC52(n, k++); setTimeout(go, STATE === 'run' ? 220 : 40); }; setTimeout(go, 400); }; }
const UPQ52 = { L: [], on: false };
function upNext52() { if (UPQ52.on) return; const f = UPQ52.L.shift(); if (!f) return; UPQ52.on = true; let d = false; f(() => { if (d) return; d = true; UPQ52.on = false; setTimeout(upNext52, STATE === 'run' ? 15 : 0); }); }
function putTex50(t, src, mip) {
  const blob = src instanceof Blob, old = () => { const im = new Image(), url = blob ? URL.createObjectURL(src) : 'data:image/webp;base64,' + src; im.onload = () => { if (blob) URL.revokeObjectURL(url); if (t.userData.off) return; t.dispose(); t.image = im; t.needsUpdate = true; t.userData.ok = 1; try { renderer.initTexture(t); } catch (e) { /* later, then */ } }; im.src = url; };
  if (!L50.bmp || !blob && src.length < 120000) return old();
  let B0 = src; if (!blob) { const s = atob(src), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); B0 = new Blob([u], { type: 'image/webp' }); }
  UPQ52.L.push((next) => { if (t.userData.off) return next(); send52(t, B0, mip, old, next); }); upNext52();
}
function send52(t, blob, mip, old, next) {
  const O = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, gl = renderer.getContext(), fail = () => { old(); next(); };
  createImageBitmap(blob, O).then((B) => L50.half && B.width >= 2048 ? createImageBitmap(B, Object.assign({ resizeWidth: B.width >> 1, resizeHeight: B.height >> 1, resizeQuality: 'high' }, O)).then((q) => { B.close(); return q; }) : B).then((B) => {
    if (t.userData.off) { B.close(); return next(); } const w = B.width, h = B.height, X = gl.createTexture(), bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, X); }; bind(); gl.texStorage2D(gl.TEXTURE_2D, mip ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, gl.RGBA8, w, h);
    const W_ = { [THREE.RepeatWrapping]: gl.REPEAT, [THREE.ClampToEdgeWrapping]: gl.CLAMP_TO_EDGE }; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, W_[t.wrapS]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, W_[t.wrapT]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    { const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e && t.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, t.anisotropy); }
    let y = 0; const end = () => { bind(); if (mip) gl.generateMipmap(gl.TEXTURE_2D); B.close(); if (t.userData.off) gl.deleteTexture(X); else { const p = renderer.properties.get(t); t.userData.gl = X; p.__webglTexture = X; p.__webglInit = true; p.__version = t.version = 0; t.userData.ok = 1; } next(); };
    const step = () => { if (t.userData.off) { gl.deleteTexture(X); B.close(); return next(); } const k = Math.min(STATE === 'run' ? Math.max(96, 393216 / w | 0) : 1024, h - y); createImageBitmap(B, 0, y, w, k, O).then((q) => { bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, k, gl.RGBA, gl.UNSIGNED_BYTE, q); q.close(); y += k; if (y < h) setTimeout(step, STATE === 'run' ? 15 : 0); else setTimeout(end, STATE === 'run' ? 15 : 0); }, () => { gl.deleteTexture(X); fail(); }); }; step();
  }).catch(fail);
}
/* ---------- the ladder ----------
   A step down has to help. If the beat is no better afterwards, it was not the dots: the picture is given back and left alone for a while. */
const PX52 = { chk: null, till: 0, wait: 60000 };
function autoQuality() {
  if (STATE !== 'run') { PACE51.t0 = 0; } else if (!PACE51.t0) PACE51.t0 = performance.now();
  const now = performance.now(); if (SAVE.quality !== 'auto' || !(STATE === 'run' ? now - PACE51.t0 > 1500 : STATE === 'menu' && !IDLEQ.length)) { qSlow = 0; qFast = 0; PACE51.n = 0; PX52.chk = null; return; }
  const full = hzEstimate(), hz = fpsTarget(), lo = QUAL.idx >= 2 ? Math.min(60, hz) : hz, up = QUAL.idx > 2 ? Math.min(60, hz) : hz, K = PX52.chk;
  if (K) { if (K.st !== STATE || K.to !== QUAL.idx) PX52.chk = null; else { if (K.n++) K.s += fps; if (K.n < 5) return; PX52.chk = null; if (fps < lo * 0.92 && K.s / 4 < K.f * 1.08) { PX52.till = now + PX52.wait; PX52.wait = Math.min(600000, PX52.wait * 2); qSlow = 0; qFast = 0; setQuality(K.from, true); return; } } }
  if (full >= 110 && !PACE51.on && SAVE.fpsCap !== 60 && QUAL.idx >= 2 && STATE === 'run') { if (fps < full * 0.88) { if (++PACE51.n >= 2) { PACE51.on = true; PACE51.n = 0; qSlow = 0; return; } } else PACE51.n = 0; }
  if (fps < lo * 0.92) { qSlow += fps < lo * 0.7 ? 2 : 1; qFast = 0; } else { qSlow = Math.max(0, qSlow - 1); if (fps >= up * 0.96) qFast++; else qFast = 0; }
  const head = PERF51.js > 850 / lo;
  if (qSlow >= 2 && !head && now > PX52.till && QUAL.idx < QLAD.length - 1) { const from = QUAL.idx, to = Math.min(QLAD.length - 1, from + (fps < lo * 0.8 ? 2 : 1)); if (now - qLastUp < 25000) PACE51.top = Math.max(PACE51.top, from + 1); PX52.chk = { from, to, f: fps, s: 0, n: 0, st: STATE }; setQuality(to, true); qSlow = 0; qFast = 0; }
  else if (qFast >= 12 && QUAL.idx > PACE51.top) { qLastUp = now; setQuality(QUAL.idx - 1, true); qFast = 0; }
}
// everyone begins with the full picture again
if (!SAVE.q52) { SAVE.q52 = 1; SAVE.qAuto = 1; if (SAVE.quality === 'auto') applyQualitySetting(); }
