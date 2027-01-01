/* ===================== V54 · FAST AT FIRST, THEN SLOWER =====================
   It used to be the other way round: two levels in the whole first land, then one level a run to the very end, because a run that began far up the road
   was paid for all the metres before it. Now a run is paid for its own metres, a won stop pays experience and iron, and the first levels ask for little.
   No level of an old save asks for more than before, so nobody loses one.
   ASSET SLOT (progress): what a level asks, what a stop pays ===== */
const xpNeed = (L) => Math.min(300 + 150 * L, 130 + 55 * (L - 1) + 14 * (L - 1) * (L - 1));   // from level L to L+1
const STX54 = (c, p) => 90 + 40 * p + 90 * c, STI54 = (c) => 6 + 2 * c;   // experience and iron of a stop won for the first time
function milestones__v14a() {
  milestones__v13b(); if (STATE !== 'run') return; const k = Math.floor(dist / 5); if (!XPR.b || k < XPR.d || k - XPR.d > 30) { XPR.b = 1; XPR.d = k; XPR.f = 0; return; }
  if (k > XPR.d) { XPR.f = (XPR.f || 0) + (k - XPR.d) * (1 + 0.35 * Math.min(8, Math.floor(Math.max(0, dist) / WORLD_LEN))); XPR.d = k; const n = Math.floor(XPR.f); if (n > 0) { XPR.f -= n; xpGain(n); } }
}
{ const f = resetRun; resetRun = function () { const r = f.apply(this, arguments); XPR.b = 0; XPR.f = 0; return r; }; }
function odul54(c, p, first) {   // what a won stop brings home; the second time a third of it
  const a = BIGQ.length, b = FTXT.length, k = first ? 1 : 0.34; xpGain(Math.round(STX54(c, p) * k)); BIGQ.length = Math.min(BIGQ.length, a); FTXT.length = Math.min(FTXT.length, b); matAdd(0, Math.max(1, Math.round(STI54(c) * k))); if (first && p % 2) matAdd(1, 1);
  if (first && c === 0) { const s = ['bot', 'eldiven', 'migfer', 'pelerin', 'zirh', 'tilsim', 'silah'].find((s) => !eqItem(s)), P = s ? ITEMS.filter((it) => !it.boss && it.r === 0 && it.slot === s) : []; if (P.length) { const it = inst48(pick(P), { kt: 1 }); chestGive(it); SAVE.eq[s] = it.id; GSC = null; eqRebuild(); } }   // the first land dresses him
  gsSaved();
}
{ const f = storyFinish; storyFinish = function (won) { const o = STATE === 'over', c = STORY.ch, p = STORY.part, i = c * 6 + p, first = !(SAVE.stS && SAVE.stS[i]), s = stpOn() && p < STP_N; const r = f(won); if (!o && won && s && STATE === 'over') odul54(c, p, first); return r; }; }
// he is stronger sooner, so the lords of the lands are too
{ const f = gsBossLv; gsBossLv = function (kind) { const L = f(kind); return !MEY.on && stOn() ? L + 2 : L; }; }
