/* ===== V50 · the big pictures of the inner pages come after the start page stands: LAT50 = { eb gear, mg outfits, sc chests, od rooms }; veri/sayfa-….js ===== */
const LT50 = { ok: false, w: [] };
function late50(f) { if (LT50.ok) f(); else LT50.w.push(f); }
window.PXB50 = () => {
  const d = window.PXA50 || LAT50; if (LT50.ok || !d) return; LT50.ok = true; Object.assign(E50.big, d.eb); Object.assign(MG50, d.mg); Object.assign(SCNB, d.sc); for (const k in d.sc) delete SCI[k];
  for (const n in d.od) { ROOMS[n].i = d.od[n].i; for (const k in d.od[n].p) ROOMS[n].p[k][5] = d.od[n].p[k]; } for (const k in RMI) delete RMI[k]; roomSoon(); for (const f of LT50.w) f(); LT50.w.length = 0; if (!LAT50) window.PXA50 = null;
};
function lateLoad50(k) { if (LT50.ok) return; if (LAT50 || window.PXA50) return window.PXB50(); const s = document.createElement('script'); s.src = LAT50F; s.onerror = () => { s.remove(); if (k < 8) setTimeout(() => lateLoad50(k + 1), 1500 + 2500 * k); }; document.head.appendChild(s); }
// at once when somebody opens a page, else a breath after the start page
{ const f = renderFrame; let t = 0, t0 = 0; renderFrame = function () { f(); if (t) return; t0 = t0 || performance.now(); if (HOME.in > 0.6 || STATE === 'run' || performance.now() - t0 > 1000) { t = 1; setTimeout(() => lateLoad50(0), 100); } }; }
