/* ===================== V54 · THE ROAD BREATHES =====================
   The road used to be equally full from end to end. Now it goes in waves: it warms him up, climbs, comes to a peak, and behind the peak lies an easy
   stretch with nothing on it but gold. A stop of the story has two waves, the second the higher one; the endless run goes on and on in waves.
   The wave is a pure function of the distance, so a seeded road stays the same for everyone. Nothing new stands on the screen: one hears and feels it.
   ASSET SLOT (waves): W54P = [kind, share of the wave, how close things follow each other at its start and its end, the pace] ===== */
const W54P = { isin: ['warm', 1.30, 1.15, 0.98], yuksel: ['', 1.22, 0.94, 1.00], zirve: ['final', 0.84, 0.80, 1.05], nefes: ['rest', 1, 1, 0.95] };
const TMP = { c: new Map(), ph: '', i: -1, hp: 0, n: 0, k: 0 };
function wave54(key, a, L, warm, kinds, sh) {   // a stretch of road cut into phases: [phase, from, to, kind, number of the wave]
  const id = key + ':' + a + ':' + L; let P = TMP.c.get(id); if (P) return P; P = []; let z = a; const push = (ph, l, t, n) => { if (l > 4) { P.push([ph, z, z + l, t, n]); z += l; } };
  push('isin', warm, 'warm', 0); const n = sh.length, R = a + L - z; sh.forEach(([w, last], i) => {
    const l = R * w, up = last ? 0.60 : 0.54, pk = last ? 0.40 : 0.27; push('yuksel', l * up, kinds[i % kinds.length], i); push('zirve', l * pk, 'final', i); if (!last) push('nefes', l * (1 - up - pk), 'rest', i); });
  if (TMP.c.size > 60) TMP.c.clear(); TMP.c.set(id, P); return P;
}
function plan54(z) {   // the phases round a point of the road, or null where the road has an order of its own (a boss's land, the meydan, the tutorial, the menu)
  if (STATE === 'menu' || MEY.on || (typeof OGR === 'object' && OGR.on)) return null; z = Math.max(0, z);
  if (stOn()) {
    if (!stpOn() || STORY.part >= STP_N || !STP.ze || z < STP.zs - 1 || z >= STP.ze) return null; const r = stgRule(), h = hash(STORY.ch * 17 + STORY.part * 5 + 3), K = r === 'cati' ? ['yard', 'yard'] : r === 'tuzak' ? ['trap', 'trap'] : r === 'yol' ? ['rhythm', 'yard'] : h < 0.34 ? ['rhythm', 'trap'] : h < 0.67 ? ['yard', 'rhythm'] : ['trap', 'yard'];
    return wave54('s' + STORY.ch + STORY.part, STP.zs, STP.ze - STP.zs, 86, K, [[0.52, false], [0.48, true]]);
  }
  const w = Math.floor(z / WORLD_LEN), w0 = w * WORLD_LEN, lim = lndBs(w); if (z - w0 >= lim) return null; const s = rs40(), h = (q) => hash(w * 41 + q * 7 + s), K = ['rhythm', 'yard', 'trap'], o = Math.floor(h(1) * 3), d = h(2) < 0.5 ? 1 : 2, a = 0.28 + 0.10 * h(3), b = 0.30 + 0.08 * h(4);
  return wave54('f' + s + ':' + w, w0, lim, w ? 46 : 110, [K[o], K[(o + d) % 3], K[(o + 2 * d) % 3]], [[a, false], [b, false], [1 - a - b, true]]);
}
function tmp54(z) { const P = plan54(z); if (!P) return null; for (let i = 0; i < P.length; i++) if (z < P[i][2]) return P[i]; return P[P.length - 1]; }
const tmpU = (p, z) => clamp((z - p[1]) / (p[2] - p[1]), 0, 1);
// ---- the sections of the road follow the wave
const secAt__v53 = secAt;
{ const f = secAt; secAt = function (z) { const p = tmp54(z); if (!p) return f(z); const P = plan54(z), i = P.indexOf(p); return { t: p[3], a: p[1], b: p[2], i, w: Math.floor(Math.max(0, z) / WORLD_LEN), nr: p[4] + 1, ph: p[0] }; }; }
// how close one thing follows the other
const gap54 = (z) => { const p = tmp54(z); if (!p) return 1; const d = W54P[p[0]]; return lerp(d[1], d[2], tmpU(p, z)); };
// the rise begins a step easier, the peak (past the first land) is a step harder
{ const f = tierFor; tierFor = function (d) { const t = f(d), p = tmp54(d); if (!p) return t; if (p[0] === 'yuksel' && t > 1 && tmpU(p, d) < 0.45) return t - 1; if (p[0] === 'zirve' && t < 3 && t > 0 && (stOn() ? STORY.ch > 0 && p[4] > 0 : d > WORLD_LEN)) return t + 1; return t; }; }
// the pace swells with it
function road54(d) { TMP.g = 1; try { return speedFor(d); } finally { TMP.g = 0; } }   // the road's own pace, without the wave: where the land's boss stands must not depend on it
function pace54(z) { if (TMP.g) return 1; const P = plan54(z); if (!P) return 1; for (let i = 0; i < P.length; i++) { const p = P[i]; if (z < p[2] || i === P.length - 1) { const a = W54P[p[0]][3], q = P[i - 1], n = P[i + 1], B = 26, x = q ? lerp(W54P[q[0]][3], a, smooth(clamp(0.5 + (z - p[1]) / (2 * B), 0, 1))) : a; return n ? lerp(x, W54P[n[0]][3], smooth(clamp(0.5 - (p[2] - z) / (2 * B), 0, 1))) : x; } } return 1; }
{ const f = speedFor; speedFor = function (d) { return f(d) * pace54(d); }; }
// ---- behind the peak: a ribbon of gold, a gift in the middle, and nothing else
const GOLD54 = ['010 010 101 101 101 010 010 101 101 101', '111 101 101 111 000', '100 100 110 010 010 011 001 001 011 010 010 110', '010 010 010 111 010 010 010 111', '110 110 110 110 011 011 011 011', '101 111 010 111 101 000'];
function gold54(z0, z1) {
  const P = memPick(GOLD54, 'gold', 2).split(' '), st = 1.95, m = chance(0.5); let n = 0;
  for (let z = z0 + 2, i = 0; z < z1 - 2; z += st, i++) { const r = P[i % P.length]; for (let l = 0; l < 3; l++) if (r[l] === '1') { addCoin(m ? 1 - l : l - 1, z, 0.7); n++; } } return n;
}
MEM41.ob.gold = [];
// Set pieces and camps are as long as they are, so the breath does not wait at a fixed metre: it comes at the first free step behind the peak, and the
// phases after it move up. All of it happens while the road is being laid, in the order of the road, so a seeded road stays the same.
function rest54(z0, nb) {
  const P = plan54(z0); if (!P) return false; const i = P.findIndex((p) => p[0] === 'nefes' && !p.done && z0 >= p[1] - 6); if (i < 0) return false; const N = P[i], E = P[P.length - 1][2];
  if (!stpQuiet(z0, 40)) return false; N.done = true; const z1 = Math.min(z0 + clamp(N[2] - N[1], 46, 70), nb - 40); if (z1 - z0 < 30 || z1 > E - 70) return false;
  const b = N[2], k = (E - z1) / (E - b); for (let j = i + 1; j < P.length; j++) { P[j][1] = z1 + (P[j][1] - b) * k; P[j][2] = z1 + (P[j][2] - b) * k; } P[i - 1][2] = N[1] = z0; N[2] = z1;
  gold54(z0, z1); const zm = (z0 + z1) / 2; if (zm > SP.nextPU - 40) { const L = [0, -1, 1].filter((l) => laneFree(l, zm)); if (L.length) addPU(L[0], zm); }
  SP.cursor = Math.max(z1 + 2, SP.minNext || 0); SP.rhyEnd = null; SP.rhyAt = null; SP.trapLink = false; return true;
}
// a stop's peak belongs to the obstacles (and to what the stop itself brings); the big set pieces stand in the rise
{ const f = tgPlan; tgPlan = function (z0, nb) { if (rest54(z0, nb)) return true; if (stpOn() && STATE !== 'menu') { const p = tmp54(z0); if (p && p[0] === 'zirve') return stpPlan(z0, nb); } return f(z0, nb); }; }
// ---- the peak: beats with two lanes shut, trains on both sides, the traps of the land; one runs into the next
{ const f = secPattern; secPattern = function (sec, tier, th, room, RR) {
  if (sec.ph !== 'zirve' || tier < 1) return f(sec, tier, th, room, RR); const B = tier >= 2 ? 3 : 4, n = Math.floor(room / RR / B), u = Math.random();
  if (n >= 2 && u < 0.55) return genRhythm(tier, th, pick(['gates', 'hurdle', 'mixed']), Math.min(6, n)); if (n >= 4 && u < 0.75) return genTrains(tier, th, Math.min(6, n)); return f(sec, tier, th, room, RR);
}; }
const yard54 = (z0, nb, sec) => Math.min(yardEnd(z0, nb), sec.ph ? sec.b : 1e9);
const fit54 = (c, sec, room, RR) => !sec.ph || c.length * RR <= room + 5;
// ---- what he hears and feels when it changes
function tmpTick(dt) {
  if (STATE !== 'run' || FG.on || ARN.on || PL.dead) return; const p = tmp54(dist), ph = p ? p[0] : ''; TMP.k = lerp(TMP.k, ph === 'zirve' ? 1 : 0, Math.min(1, dt * 1.6)); if (!p) { TMP.ph = ''; return; }
  const i = plan54(dist).indexOf(p); if (TMP.i === i && TMP.ph === ph) return; const was = TMP.ph, first = TMP.i < 0; TMP.ph = ph; TMP.i = i; if (first || !was || dist - p[1] > 20) return;
  if (ph === 'zirve') { TMP.hp = HP.v; MU41.x = 1; RFX.punch = Math.max(RFX.punch || 0, 0.5); sfx('peak54'); }
  else if (was === 'zirve') { TMP.n++; MU41.x = Math.min(MU41.x, 0.34); sfx('calm54'); if (ph === 'nefes') { const clean = HP.v >= TMP.hp - 0.5, g = clean ? 15 : 0; if (g) coinsRun += g; if (!KMP.on && !CR.on && !TG.on) floatText(g ? 'Zirve geçildi! +' + g + ' altın' : 'Zirve geçildi!', W / 2, H * 0.34, 1.0, 1.3); } }
}
{ const f = update; update = function (dt) { f(dt); tmpTick(dt); }; }
{ const f = resetSpawner; resetSpawner = function (z0) { TMP.c.clear(); f(z0); TMP.ph = ''; TMP.i = -1; TMP.k = 0; TMP.n = 0; }; }
Object.assign(SFX, {
  peak54() { const t = AU.ac.currentTime; for (let i = 0; i < 7; i++) mzThump(t + 0.02 + i * 0.085 - i * i * 0.0022, 118 + i * 5, 48, 0.12, 0.13 + i * 0.035, AU.sfx); mzThump(t + 0.56, 96, 34, 0.34, 0.5, AU.sfx); },
  calm54() { const t = AU.ac.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, { type: 'triangle', vol: 0.075, when: t + i * 0.07 })); }
});
