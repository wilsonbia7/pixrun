/* ===================== V41 · FEEL =====================
   One rule for every blow: it is small, middling or great, and stop, jolt, buzz, shake and weight of the sound are always of that one size.
   The music fills up as the run gets going: the drum alone, then the kopuz, then the tune, at full pace everything; a blow taken thins it out again.
   ASSET SLOT (feel): FEEL41 = [the frame holds s, jolt of the lens, buzz, shake, sink, music steps back] ===== */
const FEEL41 = [[0.030, 0.35, 12, 0, 0, 0], [0.060, 0.70, [24], 2.5, 0.6, 0.18], [0.110, 1.00, [40, 26, 70], 7, 1.5, 0.42]];
function feel41(n) {
  const F = FEEL41[n]; if (STATE !== 'run') return; hitStop = F[0]; RFX.punch = F[1]; if (F[3]) addShake(F[3]); RFX.dipV -= F[4]; buzz(F[2]); if (n) sfx('thump'); if (n > 1) sfx('boom41'); if (F[5] && AU.ac && SAVE.sfx) sfxDuck(F[5], 0.18 + 0.2 * n);
}
Object.assign(SFX, { boom41() { const t = AU.ac.currentTime; mzThump(t, 96, 30, 0.34, 0.5, AU.sfx); noise(0.22, { type: 'lowpass', freq: 520, freq2: 90, vol: 0.26, when: t + 0.01 }); } });
{ const f = stkHit; stkHit = function (o, perf) { const g = o.gone, foe = /^mn_/.test(o.kind) || o.foe, r = f(o, perf); if (!g && STATE === 'run') feel41(perf ? 2 : foe ? 1 : 0); return r; }; }
{ const f = crateBreak; crateBreak = function (o, w) { const g = o.gone, r = f(o, w); if (!g && STATE === 'run') feel41(0); return r; }; }
{ const f = smash; smash = function (o) { const r = f(o); if (STATE === 'run') feel41(/^g41/.test(o.kind) || o.type === 'wall' || o.type === 'block' ? 2 : 1); return r; }; }
{ const f = hpCrash; hpCrash = function (hit, o) { const r = f(hit, o); if (r && STATE === 'run') { feel41(2); MU41.x *= 0.35; } return r; }; }
{ const f = fgHitStop; fgHitStop = function (t) { f(t <= 0.045 ? 0.035 : t <= 0.09 ? 0.07 : 0.12); }; }
// ---- the music grows with the run
const MU41 = { x: 0, kop: 1, lead: 1, full: 1 };
{ const f = mzLayers; mzLayers = function (dt) {
  f(dt); const on = (STATE === 'run' || STATE === 'pause') && !FG.on && !ARN.on; if (STATE === 'count' || STATE === 'menu' || STATE === 'story') MU41.x = 0;
  if (STATE === 'run' && on) MU41.x = Math.min(1, MU41.x + dt / 34 * (0.7 + 0.6 * clamp((speed - 14) / 8, 0, 1)) * (DASH.t > 0 || BOOST.t > 0 ? 4 : 1));
  const x = MU41.x, T = on ? [smooth(clamp((x - 0.05) / 0.2, 0, 1)), smooth(clamp((x - 0.26) / 0.2, 0, 1)), smooth(clamp((x - 0.68) / 0.3, 0, 1))] : STATE === 'count' ? [0, 0, 0] : [1, 1, 1], k = Math.min(1, dt * 3);
  MU41.kop += (T[0] - MU41.kop) * k; MU41.lead += (T[1] - MU41.lead) * k; MU41.full += (T[2] - MU41.full) * k;
}; }
