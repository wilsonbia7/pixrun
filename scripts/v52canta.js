/* ===================== V52 · THE BAG IN ORDER =====================
   One touch on SIRALA puts the bag in order: by kind, the strongest of each kind first; again: by power; again: by rarity. The pieces glide to their new places.
   Two quick touches on a piece put it on at once, and what was worn lies down in its place, so two more touches take it back. One touch still opens its sheet.
   ASSET SLOT (bag order): SRT52 ===== */
const SRT52 = ['Türe', 'Güce', 'Nadirliğe'], BG52 = { xy: {}, fix: null, tp: null };
function bagL48() {
  const D = bagD48(), k = HC.dk + HC.f + '|' + HC.r + '|' + HC.o + '|' + (HC.scr ? 1 + HC.ns : 0) + '|' + (BG52.fix ? BG52.fix.n : 0); if (HC.Lk !== k) {
    HC.Lk = k; const N = Object.keys(D), sl = HC.f >= 0 ? SLOTS[HC.f].k : '', ty = {}, F = BG52.fix && !HC.scr ? BG52.fix.m : null; SLOTS.forEach((s, i) => { ty[s.k] = i; }); HC.L = N.map((u, i) => ({ it: ITEM[u], d: D[u], w: SAVE.eq[ITEM[u].slot] === u, i })).filter((q) => (!sl || q.it.slot === sl) && q.it.r >= HC.r && !(q.w && (!sl || HC.scr)))
      .sort((a, b) => (HC.scr ? !!HC.s0[b.it.id] - !!HC.s0[a.it.id] || a.it.r - b.it.r || a.d - b.d : 0) || (F ? (F[a.it.id] ?? 1e4) - (F[b.it.id] ?? 1e4) : 0) || (!F ? b.w - a.w : 0) || (HC.o === 0 ? ty[a.it.slot] - ty[b.it.slot] : HC.o === 2 ? b.it.r - a.it.r : 0) || b.d - a.d || b.it.r - a.it.r); HC.n = N.length; } return HC.L;
}
// the places stay as they are when a piece is put on: the old one lies down where the new one lay
function hold52(put, off) { const L = bagL48().map((q) => q.it.id), i = L.indexOf(put), j = L.indexOf(off); if (i >= 0) { if (off) L[i] = off; if (j >= 0) L[j] = put; } const m = {}; L.forEach((u, n) => { m[u] = n; }); BG52.fix = { m, n: ((BG52.fix && BG52.fix.n) || 0) + 1 }; }
function wear52(it) {
  const old = eqItem(it.slot); if (old === it) { sfx('deny'); hubMsg('Zaten üstünde'); return; } if (!SAVE.inv[it.id] && !itAll()) return;
  const xy = BG52.xy[it.id]; hold52(it.id, old && old.id); HUB.it = it.id; HC.sh = ''; EQUI.slot = SLOTS.findIndex((s) => s.k === it.slot); if (old && xy) BG52.xy[old.id] = { x: xy.x, y: xy.y, p: time }; const p0 = gsPow(); hubButton('hbOn'); { const d = Math.round(gsPow() - p0); hubMsg('Güç ' + (d < 0 ? '-' : '+') + fmtInt(Math.abs(d)), d < 0); } if (SAVE.nw) delete SAVE.nw[it.id]; buzz(14); SAVE.tt52 = 1;
}
function sort52() {
  if (BG52.fix) BG52.fix = null; else HC.o = (HC.o + 1) % 3;
  SAVE.bgO = HC.o; writeSave(); HC.pg = 0; HC.Lk = ''; sfx('equip'); buzz(10); hubMsg(SRT52[HC.o] + ' göre sıralandı');
}
{ const f = hubButton; hubButton = function (id) {
  if (EQUI.open && !DEVI.open && HUB.tab === 'eq') {
    if (id === 'hcSrt') { sort52(); return true; }
    if (id === 'hcPg') { const L = eqL48(), pn = Math.max(1, Math.ceil(bagL48().length / (L.cols * L.rows))); HC.pg = (HC.pg + 1) % pn; HC.pt = time; sfx('tab'); return true; }
    if (id.startsWith('hbI') && !HC.scr && !HC.sh) {   // the first touch marks it; its sheet comes a moment later, unless a second touch puts it on
      const u = id.slice(3), it = ITEM[u], T = BG52.tp; if (it) { if (T && T.u === u && time - T.t < 0.34) { BG52.tp = null; wear52(it); } else { if (T) BG52.tp = null; BG52.tp = { u, t: time, w: performance.now() }; sfx('click'); } return true; }
    }
    if (/^hc[FRO]\d|^hcF-1|^hcAll|^hcAt|^eqSlot/.test(id)) { BG52.fix = null; BG52.tp = null; }
  } else BG52.tp = null;
  return f(id);
}; }
// the sheet of a piece that was touched once
function tapTick52() { const T = BG52.tp; if (T && (time - T.t > 0.24 || performance.now() - T.w > 320)) { BG52.tp = null; const it = ITEM[T.u]; if (it) { HUB.msgT = 0; HUB.it = T.u; EQUI.slot = SLOTS.findIndex((s) => s.k === it.slot); openS48('it'); } } }
{ const f = hubOpen; hubOpen = function (t) { f(t); BG52.fix = null; BG52.tp = null; BG52.xy = {}; HC.o = SAVE.bgO === 1 || SAVE.bgO === 2 ? SAVE.bgO : 0; if (t === 'eq' && !SAVE.tt52 && (SAVE.tn52 | 0) < 3) { SAVE.tn52 = (SAVE.tn52 | 0) + 1; hubMsg('Çift dokun, hemen kuşan'); } }; }
// where a piece is drawn: on its way to its place
function glide52(u, x, y, dt) { const q = BG52.xy[u]; if (!q || q.pg !== HC.pg && q.p !== undefined && time - q.p > 0.5) { BG52.xy[u] = { x, y, pg: HC.pg }; return BG52.xy[u]; } const k = 1 - Math.exp(-Math.min(0.05, dt) * 16); q.x += (x - q.x) * k; q.y += (y - q.y) * k; if (Math.abs(q.x - x) + Math.abs(q.y - y) < 0.6) { q.x = x; q.y = y; } q.pg = HC.pg; return q; }
