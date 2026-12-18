/* ===== V16-A · YARIŞ: ghost races without a server. Every endless run is now built from one seed: the spawner draws from its own
   random stream (seeded by the run's seed and the land's index, so a small difference in one land does not carry into the next) and
   the run's events too. The run is recorded every half second (distance, side, height) and packed into a short code; the best run is
   kept. Shared as a link (https://wilsonbia7.github.io/pixrun/#yaris=<code>) or as the bare code, it lets a friend run the same road
   with a pale ghost of the runner beside him: ahead of him on the road, the gap in the HUD, who passed whom, and at the end who went
   further. Racing does not change the reward of the run. The road is the same as long as both runners meet the same things; a boss,
   a ride or a flight taken at another moment can shift the rest of that land a little.
   ASSET SLOT (ghost): ghBuild(), GHC colours, GHM material ===== */
const GH_DT = 0.5, GH_URL = 'https://wilsonbia7.github.io/pixrun/';
const GHC = { body: 0xfff0c8, glow: [0xfff6d8, 0xffe08a, 0xffd23a] };
const GHM = curveMat(new THREE.MeshBasicMaterial({ color: GHC.body, transparent: true, opacity: 0.5, depthWrite: false }));
const RACE = { on: false, g: null, pending: null, rec: null, last: '', R: null, ui: false, msg: '', msgT: 0, res: null, lead: 0, side: 0, passed: false, endT: 0 };
Object.assign(SAVE, { ghBest: typeof SAVE.ghBest === 'string' ? SAVE.ghBest : '', ghBestD: SAVE.ghBestD || 0, ghW: SAVE.ghW || 0, ghN: SAVE.ghN || 0 });

/* ---- the seed: the spawner draws from its own stream, started again at every piece of road from the seed and the piece's
   metre, so whatever a runner's own gear or skills add inside one piece does not move the pieces after it; the run's event is
   drawn from the seed too, and a race takes the rival's event ---- */
const MR0 = Math.random;
const GEN = { r: null, f: null, three: /three(\.min|\.module)?\.js/ };
// three.js names every new mesh, geometry and material with random numbers: those must not come from the road's stream
GEN.f = function () {
  const L = Error.stackTraceLimit; Error.stackTraceLimit = 4; const st = new Error().stack || ''; Error.stackTraceLimit = L;
  const ln = st.split('\n'); for (let i = 1; i < 4; i++) if (GEN.three.test(ln[i] || '')) return MR0();
  return GEN.r();
};
const genSeed = (k) => mulberry32((RUN8.seed ^ Math.imul((k | 0) + 1, 0x9e3779b1)) >>> 0);
function spawnAll() {
  if (!GEN.r) GEN.r = genSeed(-7);
  const mr = Math.random, sp = speed; Math.random = GEN.f;
  try { spawnAll__v16a(); } finally { Math.random = mr; speed = sp; }
}
// building a model (a mesh's id, a pooled object made for the first time, a shape drawn once) takes the page's own random numbers,
// never the road's: otherwise the road would change with what this device happens to have built before
function genFree(fn) { return function () { if (Math.random !== GEN.f) return fn.apply(this, arguments); Math.random = MR0; try { return fn.apply(this, arguments); } finally { Math.random = GEN.f; } }; }
poolGet = genFree(poolGet); cached = genFree(cached); makeModel = genFree(makeModel);
function resetSpawner(z0) { const mr = Math.random; Math.random = genSeed(-11); try { resetSpawner__v16a(z0); } finally { Math.random = mr; } }
// each piece is planned with the speed the runner will have there, not the speed of this frame (which hangs on the frame rate)
function tgPlan(z0, nb) { if (Math.random === GEN.f) { GEN.r = genSeed(Math.round(z0 * 8)); speed = speedFor(Math.max(0, z0 - 150)); } return tgPlan__v16a(z0, nb); }
function runEvRoll() {
  const mr = Math.random, f0 = RUNEV.force; Math.random = genSeed(-3);
  if (RACE.on && RACE.g && f0 == null && !stOn()) RUNEV.force = RACE.g.ev;
  try { return runEvRoll__v16a(); } finally { Math.random = mr; RUNEV.force = f0; }
}
function resetRun() {
  resetRun__v16a(); GEN.r = null; PU_BAG.q = []; PU_BAG.last = "";
  if (RACE.on && RACE.g) { RUN8.seed = RACE.g.seed; RUN8.orders = {}; resetSpawner(40); }
  RACE.rec = null; RACE.res = null; RACE.lead = 0; RACE.side = 0; RACE.passed = false; RACE.endT = 0;
  if (RACE.R) RACE.R.root.visible = false;
}

/* ---- the code: 'P1' + url-safe base64 of the bytes, a checksum at the end ---- */
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function b64e(u) {
  let s = '';
  for (let i = 0; i < u.length; i += 3) {
    const n = (u[i] << 16) | ((u[i + 1] || 0) << 8) | (u[i + 2] || 0);
    s += B64[(n >> 18) & 63] + B64[(n >> 12) & 63] + (i + 1 < u.length ? B64[(n >> 6) & 63] : '') + (i + 2 < u.length ? B64[n & 63] : '');
  }
  return s;
}
function b64d(s) {
  const out = []; let buf = 0, bits = 0;
  for (const ch of s) { const v = B64.indexOf(ch); if (v < 0) return null; buf = ((buf << 6) | v) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 255); } }
  return out;
}
function ghName() { const n = (SAVE.me && SAVE.me.name) || ''; return (n || 'YOLCU').toLocaleUpperCase('tr').slice(0, 14); }
function ghEncode(rec) {
  const b = [], u32 = (v) => { v = Math.max(0, Math.floor(v)) >>> 0; b.push(v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255); };
  b.push(1); u32(rec.seed); b.push(rec.ch & 255, Math.max(0, RUN_EVENTS.findIndex((e) => e.k && e.k === rec.ev) + 1));
  const nm = Array.from(new TextEncoder().encode(rec.name)).slice(0, 28); b.push(nm.length, ...nm);
  const s = rec.s, last = s.length ? s[s.length - 1] : [0, 0, 0];
  u32(last[0]); u32(rec.score || 0);
  const n = Math.min(s.length, 65535); b.push(n >> 8, n & 255);
  let d = 0;
  for (let i = 0; i < n; i++) {
    const q = clamp(Math.round((s[i][0] - d) * 4), 0, 255); d += q / 4;
    b.push(q, clamp(Math.round(s[i][1] * 20), -127, 127) & 255, clamp(Math.round(s[i][2] * 8), 0, 255));
  }
  let sum = 0; for (const v of b) sum = (sum + v) & 255; b.push(sum);
  return 'P1' + b64e(b);
}
function ghDecode(str) {
  if (typeof str !== 'string') return null;
  const m = str.match(/yaris=([A-Za-z0-9_-]+)/); let c = (m ? m[1] : str).trim();
  if (!m && c.indexOf('P1') !== 0) { const k = c.indexOf('P1'); if (k < 0) return null; c = c.slice(k); }
  if (c.indexOf('P1') === 0) c = c.slice(2);
  const b = b64d(c.replace(/[^A-Za-z0-9_-]/g, '')); if (!b || b.length < 20) return null;
  let sum = 0; for (let i = 0; i < b.length - 1; i++) sum = (sum + b[i]) & 255; if (sum !== b[b.length - 1] || b[0] !== 1) return null;
  let p = 1; const u32 = () => { const v = ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0; p += 4; return v; };
  const seed = u32(), ch = b[p++], evi = b[p++], nl = b[p++];
  const ev = evi > 0 && RUN_EVENTS[evi - 1] ? RUN_EVENTS[evi - 1].k : '';
  let name = 'RAKİP'; try { name = new TextDecoder().decode(new Uint8Array(b.slice(p, p + nl))).toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ0-9 .-]/g, '').slice(0, 14) || 'RAKİP'; } catch (e) { /* keep */ }
  p += nl;
  const dist = u32(), score = u32(), n = (b[p] << 8) | b[p + 1]; p += 2;
  if (p + n * 3 + 1 !== b.length || n < 2) return null;
  const D = new Float32Array(n), X = new Float32Array(n), Y = new Float32Array(n); let d = 0;
  for (let i = 0; i < n; i++) { d += b[p] / 4; D[i] = d; X[i] = (b[p + 1] > 127 ? b[p + 1] - 256 : b[p + 1]) / 20; Y[i] = b[p + 2] / 8; p += 3; }
  return { seed, ev, ch: ch < CHARS.length ? ch : 0, name, dist: D[n - 1], score, D, X, Y, n, code: 'P1' + c };
}
// where the ghost is at a time of the run
function ghAt(g, t) {
  const f = t / GH_DT, i = Math.floor(f);
  if (i >= g.n - 1) return { d: g.D[g.n - 1], x: g.X[g.n - 1], y: 0, done: true };
  const k = f - i;
  return { d: lerp(g.D[i], g.D[i + 1], k), x: lerp(g.X[i], g.X[i + 1], k), y: lerp(g.Y[i], g.Y[i + 1], k), done: false };
}

/* ---- the ghost: the rival's hero, built again in pale light, moving as the runner moves ---- */
const GH_LIMBS = ['body', 'hips', 'torso', 'neck', 'hpL', 'hpR', 'knL', 'knR', 'shL', 'shR', 'elL', 'elR'];
function ghBuild(ci) {
  const me = typeof meIdx === 'function' ? meIdx() : -1;
  MB_LOD = false; let R; try { R = buildHero(ci === me ? 0 : ci); } finally { MB_LOD = true; }
  R.root.traverse((o) => { if (o.isMesh) { o.material = GHM; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 3; } });
  for (const k of ['shield', 'magnet', 'pack', 'flames']) if (R[k]) R[k].visible = false;
  R.root.scale.setScalar(RIG_S); R.ci = ci;
  noCull(R.root);
  return R;
}
function ghEnsure(ci) {
  if (RACE.R && RACE.R.ci === ci) return RACE.R;
  if (RACE.R) scene.remove(RACE.R.root);
  RACE.R = ghBuild(ci); RACE.R.root.visible = false; scene.add(RACE.R.root); return RACE.R;
}
function ghPose(R, air) {
  if (RIG) for (const k of GH_LIMBS) if (R[k] && RIG[k]) { R[k].rotation.copy(RIG[k].rotation); if (k === 'hips' || k === 'body') R[k].position.copy(RIG[k].position); }
  if (air && R.hpL && R.knL) { R.hpL.rotation.x = 0.75; R.hpR.rotation.x = 0.7; R.knL.rotation.x = -1.3; R.knR.rotation.x = -1.25; }
  if (R.spin) R.spin.position.y = RIG && RIG.spin ? RIG.spin.position.y : R.spin.position.y;
  if (RIG) R.root.rotation.y = RIG.root.rotation.y;
}

/* ---- recording and racing, every frame ---- */
function ghBegin() {
  RACE.rec = { seed: RUN8.seed, ev: RUNEV.k || '', ch: SAVE.char || 0, name: ghName(), s: [], score: 0 };
  if (RACE.on && RACE.g) { ghEnsure(RACE.g.ch); floatText('YARIŞ: ' + RACE.g.name, W / 2, H * 0.3, 1.1, 2.2); }
}
function ghTick(dt) {
  if (RACE.msgT > 0) RACE.msgT -= dt;
  if (RACE.rec && STATE === 'run' && !stOn()) {
    const s = RACE.rec.s; let g = 0;
    while (s.length * GH_DT <= runTime && g++ < 8) s.push([dist, PL.x, Math.max(0, PL.y)]);
    RACE.rec.score = score;
  }
  const R = RACE.R;
  if (!R) return;
  const live = RACE.on && RACE.g && !stOn() && (STATE === 'run' || STATE === 'pause' || STATE === 'count' || STATE === 'dying' || STATE === 'revive');
  if (!live) { R.root.visible = false; return; }
  const a = ghAt(RACE.g, runTime), lead = dist - a.d;
  // who passed whom (2 m either way, so a close race does not flicker)
  if (STATE === 'run') {
    const side = lead > 2 ? 1 : lead < -2 ? -1 : RACE.side;
    if (RACE.side && side !== RACE.side) { if (side > 0) { floatText('ÖNE GEÇTİN!', W / 2, H * 0.34, 1.1, 1.4); sfx('power'); } else { floatText(RACE.g.name + ' ÖNE GEÇTİ', W / 2, H * 0.34, 1.0, 1.4); } }
    RACE.side = side;
    if (a.done && !RACE.endT) RACE.endT = runTime;
    if (a.done && !RACE.passed && lead > 0) { RACE.passed = true; bigText('RAKİBİ GEÇTİN!', 1.4); sfx('record'); buzz([30, 40, 30]); }
  }
  RACE.lead = lead;
  const rel = a.d - dist;
  R.root.visible = rel > -3 && rel < 95;
  if (!R.root.visible) return;
  R.root.position.set(a.x, a.y, zOf(a.d));
  ghPose(R, a.y > 0.35);
  // a little Kut light rising from it; once the rival's run has ended it stands still and fades in and out
  GHM.opacity = a.done ? 0.22 + 0.14 * Math.sin(time * 4) : 0.5;
  if (Math.random() < 0.35 * FR) addPart(a.x + rnd(-0.3, 0.3), a.y + rnd(0.3, 1.7), a.d + rnd(-0.2, 0.4), rnd(-0.2, 0.2), rnd(0.4, 1.1), rnd(-0.3, 0.3), rnd(0.4, 0.8), pick(GHC.glow), 0.05, -0.6, true);
}
function update(dt) { update__v16a(dt); ghTick(dt); }
function startRun() { startRun__v16a(); if (!stOn() && STATE === 'run') ghBegin(); }
function finishRun() {
  const rec = !stOn() ? RACE.rec : null;
  finishRun__v16a();
  if (!rec || rec.s.length < 2) { RACE.rec = null; return; }
  rec.s.push([dist, PL.x, 0]); rec.score = score;
  const code = ghEncode(rec); RACE.last = code;
  if (dist >= (SAVE.ghBestD || 0)) { SAVE.ghBest = code; SAVE.ghBestD = Math.floor(dist); }
  if (RACE.on && RACE.g) {
    const win = dist > RACE.g.dist;
    RACE.res = { win, me: dist, him: RACE.g.dist, name: RACE.g.name };
    SAVE.ghN = (SAVE.ghN || 0) + 1; if (win) SAVE.ghW = (SAVE.ghW || 0) + 1;
    sfx(win ? 'record' : 'over');
  }
  writeSave(); RACE.rec = null;
}
function toMenu() { RACE.on = false; RACE.res = null; if (RACE.R) RACE.R.root.visible = false; toMenu__v16a(); }

/* ---- sharing ---- */
function ghLink(code) { return GH_URL + '#yaris=' + code; }
function ghSay(m) { RACE.msg = m; RACE.msgT = 2.6; }
function ghShare(code) {
  if (!code) { ghSay('ÖNCE BİR KOŞU YAP'); return; }
  const url = ghLink(code), text = 'PIXRUN: ' + fmtKm(ghDecode(code) ? ghDecode(code).dist : 0) + ' koştum. Aynı yolda yarışalım mı?';
  const copy = () => {
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(() => ghSay('BAĞLANTI KOPYALANDI'), () => ask()); return; } } catch (e) { /* fall through */ }
    ask();
  };
  const ask = () => { try { window.prompt('YARIŞ BAĞLANTISI: KOPYALA VE GÖNDER', url); ghSay('BAĞLANTI HAZIR'); } catch (e) { ghSay('PAYLAŞILAMADI'); } };
  try { if (navigator.share) { navigator.share({ title: 'Pixrun yarışı', text, url }).then(() => ghSay('GÖNDERİLDİ'), () => {}); return; } } catch (e) { /* fall through */ }
  copy();
}
function ghTake(str) {
  const g = ghDecode(str);
  if (!g) { ghSay('KOD OKUNAMADI'); return false; }
  RACE.pending = g; ghSay('RAKİP HAZIR: ' + g.name); return true;
}
function ghPaste() {
  const ask = () => { let s = null; try { s = window.prompt('YARIŞ KODUNU YA DA BAĞLANTIYI YAPIŞTIR', ''); } catch (e) { s = null; } if (s) ghTake(s); };
  try { if (navigator.clipboard && navigator.clipboard.readText) { navigator.clipboard.readText().then((s) => { if (!s || !ghDecode(s)) ask(); else ghTake(s); }, ask); return; } } catch (e) { /* fall through */ }
  ask();
}
function ghGo(g) { if (!g) return; RACE.g = g; RACE.on = true; RACE.ui = false; RACE.res = null; startRun(); }
// a link opened with #yaris=...: the race page opens with that rival
(function () {
  try {
    const h = location.hash || '';
    if (h.indexOf('yaris=') >= 0 && ghTake(h)) { RACE.ui = true; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep the hash */ } }
  } catch (e) { /* no location */ }
})();

/* ---- the HUD during a race ---- */
function ghHud() {
  if (!RACE.on || !RACE.g || stOn() || (STATE !== 'run' && STATE !== 'pause' && STATE !== 'count')) return;
  const x = 8, y = 108, w = 116, h = 28, l = Math.round(RACE.lead), a = ghAt(RACE.g, runTime);
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14);
  drawText('RAKİP ' + RACE.g.name.slice(0, 9), x + 6, y + 5, 15, 1, 'left');
  const t = a.done ? (RACE.passed ? 'GEÇTİN  +' + fmtInt(l) + ' M' : 'DURDU  ' + fmtKm(RACE.g.dist)) : l >= 0 ? 'ÖNDESİN  +' + fmtInt(l) + ' M' : 'GERİDESİN  -' + fmtInt(-l) + ' M';
  drawText(t, x + 6, y + 16, a.done ? (RACE.passed ? 13 : 9) : l >= 0 ? 13 : 12, 1, 'left');
}
function drawHUD() { drawHUD__v16a(); ghHud(); }

/* ---- the end screen of an endless run: the race result above, PAYLAŞ beside MENÜ ---- */
function ghDrawOver() {
  dim();
  const ex = NEB.shardsRun > 0 ? 20 : 0, w = Math.min(W - 24, 220), h = 236 + ex, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.17);
  panel(x, y, w, h);
  drawText('YOLCULUK BİTTİ', W / 2, y + 12, 9, 2, 'center', 8);
  drawText(deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN!' : 'ÇARPIŞMA!', W / 2, y + 32, 12, 1, 'center', 8);
  const rows = [['PUAN', fmtInt(score), 7], ['MESAFE', fmtKm(dist), 11], ['ALTIN', '+' + fmtInt(coinsRun), 9], ...(ex ? [['YILDIZ', '+' + fmtInt(NEB.shardsRun), 16]] : []), ['EN İYİ', fmtInt(SAVE.best), 15]];
  rows.forEach(([k, v, t], i) => { const ry = y + 50 + i * 20; drawText(k, x + 14, ry, 15, 1); drawText(v, x + w - 14, ry - 3, t, 2, 'right', 8); R(ctx, x + 12, ry + 13, w - 24, 1, 18); });
  if (newRecord && Math.floor(time * 4) % 2 === 0) drawText('YENİ REKOR!', W / 2, y + 134 + ex, 9, 2, 'center', 8);
  button(RACE.on ? 'RÖVANŞ' : 'TEKRAR', x + 14, y + 156 + ex, w - 28, 36, 'retry', true);
  const hw = (w - 34) / 2;
  button('MENÜ', x + 14, y + 198 + ex, hw, 26, 'menu', false);
  button('PAYLAŞ', x + 20 + hw, y + 198 + ex, hw, 26, 'ghShareLast', false);
  let ty = y + h + 14;
  if (RACE.res) {
    const r = RACE.res, by = y + h + 8;
    panel(x, by, w, 42);
    drawText(r.win ? 'YARIŞI KAZANDIN!' : r.name + ' KAZANDI', W / 2, by + 8, r.win ? 13 : 12, 1, 'center', 8);
    drawText('SEN ' + fmtKm(r.me) + '   ' + r.name.slice(0, 8) + ' ' + fmtKm(r.him), W / 2, by + 24, 15, 1, 'center', 8);
    ty = by + 56;
  }
  drawText(RACE.msgT > 0 ? RACE.msg : tip, W / 2, Math.min(H - 16, ty), RACE.msgT > 0 ? 13 : 15, 1, 'center', 8);
}
function drawOver() { if (!stOn()) { ghDrawOver(); return; } drawOver__v16a(); }

/* ---- the menu button and the YARIŞ page ---- */
function ghFlag(x, y) { R(ctx, x, y, 1, 11, 15); R(ctx, x + 1, y, 7, 5, 9); R(ctx, x + 3, y + 1, 2, 1, 7); R(ctx, x + 1, y + 2, 2, 1, 7); R(ctx, x + 5, y + 3, 2, 1, 7); }
function drawGhBtn() {
  const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 312;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  ghFlag(x + 7, y + 5);
  drawText('YARIŞ', x + 24, y + 8, 9, 1, 'left');
  drawText(RACE.pending ? 'RAKİP HAZIR' : SAVE.ghN ? SAVE.ghW + '/' + SAVE.ghN : 'YENİ', x + w - 6, y + 8, RACE.pending ? 13 : 15, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'ghOpen' });
}
function drawGhPage() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'ghNone' });
  dim();
  const w = Math.min(W - 24, 300), x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.08), h = Math.min(H - y - 24, 470);
  panel(x, y, w, h);
  drawText('YARIŞ', W / 2, y + 12, 9, 2, 'center', 8);
  drawText('KOŞUNU ARKADAŞINA GÖNDER', W / 2, y + 34, 15, 1, 'center', 8);
  drawText('AYNI YOLDA HAYALETİNLE YARIŞIR', W / 2, y + 46, 15, 1, 'center', 8);
  const card = (cy, ch) => { R(ctx, x + 10, cy, w - 20, ch, 18); R(ctx, x + 11, cy + 1, w - 22, ch - 2, 14); };
  // your best run
  let cy = y + 64; card(cy, 74);
  drawText('EN İYİ KOŞUN', x + 18, cy + 8, 9, 1, 'left');
  drawText(SAVE.ghBest ? fmtKm(SAVE.ghBestD) : 'HENÜZ YOK', x + w - 18, cy + 8, SAVE.ghBest ? 11 : 15, 1, 'right');
  if (SAVE.ghBest) { const hw = (w - 46) / 2; button('PAYLAŞ', x + 18, cy + 30, hw, 30, 'ghShareBest', false); button('KENDİNLE YARIŞ', x + 28 + hw, cy + 30, hw, 30, 'ghSelf', false); }
  else drawText('SONSUZ KOŞUDA BİR KOŞU YAP', W / 2, cy + 40, 15, 1, 'center');
  // the last run, if there was one this session
  cy += 82; card(cy, 40);
  drawText('SON KOŞUN', x + 18, cy + 8, 9, 1, 'left');
  const lg = RACE.last ? ghDecode(RACE.last) : null;
  drawText(lg ? fmtKm(lg.dist) : 'YOK', x + 18, cy + 22, lg ? 11 : 15, 1, 'left');
  if (lg) button('PAYLAŞ', x + w - 18 - 90, cy + 7, 90, 26, 'ghShareLast', false);
  // the rival
  cy += 48; card(cy, 112);
  drawText('RAKİP', x + 18, cy + 8, 9, 1, 'left');
  const g = RACE.pending;
  if (g) {
    drawText(g.name, x + 18, cy + 24, 7, 2, 'left', 8);
    drawText((CHARS[g.ch] && CHARS[g.ch].name) || '', x + 18, cy + 44, 15, 1, 'left');
    drawText(fmtKm(g.dist), x + w - 18, cy + 24, 11, 2, 'right', 8);
    button('YARIŞ!', x + 18, cy + 62, w - 36 - 96, 38, 'ghGo', true);
    button('BAŞKA KOD', x + w - 18 - 90, cy + 62, 90, 38, 'ghPaste', false);
  } else {
    drawText('ARKADAŞINDAN GELEN KODU', W / 2, cy + 30, 15, 1, 'center');
    drawText('YA DA BAĞLANTIYI YAPIŞTIR', W / 2, cy + 42, 15, 1, 'center');
    button('KOD YAPIŞTIR', x + 18, cy + 62, w - 36, 38, 'ghPaste', true);
  }
  cy += 120;
  drawText('YARIŞLAR ' + (SAVE.ghN || 0) + '   KAZANILAN ' + (SAVE.ghW || 0), W / 2, cy + 4, 15, 1, 'center');
  if (RACE.msgT > 0) drawText(RACE.msg, W / 2, cy + 20, 13, 1, 'center', 8);
  button('GERİ', x + 18, y + h - 44, w - 36, 32, 'ghBack', false);
}
function drawMenu() {
  if (RACE.ui) { drawMenu__v16a(); drawGhPage(); return; }
  drawMenu__v16a();
  if (!ENC.open && !CRE.open && !CHO.on && !TRUI.open && !PRUI.open && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open && !PTUI.open) drawGhBtn();
}
function onButton(id) {
  switch (id) {
    case 'ghOpen': sfx('click'); RACE.ui = true; return;
    case 'ghBack': sfx('click'); RACE.ui = false; return;
    case 'ghNone': return;
    case 'ghShareBest': sfx('click'); ghShare(SAVE.ghBest); return;
    case 'ghShareLast': sfx('click'); ghShare(RACE.last); return;
    case 'ghSelf': { sfx('click'); const g = ghDecode(SAVE.ghBest); if (g) { g.name = 'EN İYİN'; ghGo(g); } return; }
    case 'ghPaste': sfx('click'); ghPaste(); return;
    case 'ghGo': sfx('click'); ghGo(RACE.pending); return;
    default: onButton__v16a(id);
  }
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (RACE.ui) { RACE.ui = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !RACE.ui) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  if (e.key === 'Escape' || e.key === 'Backspace') RACE.ui = false;
  else if (e.key === 'Enter' && RACE.pending) ghGo(RACE.pending);
}, true);
window.__ghost = { encode: ghEncode, decode: ghDecode, take: ghTake, go: ghGo, at: ghAt };
