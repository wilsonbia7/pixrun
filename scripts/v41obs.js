/* ===== V41 · barriers: the block wears five more bodies (cart train, fallen wall, fallen tower, log pile, raft), every land has very large
   obstacles over the whole road, and the layouter remembers: the last three patterns and the last two obstacles are not picked again.
   ASSET SLOT (block bodies, giants): art/blocks41.py 'bk<land><body>f/m', art/giants41.py 'g41:<A|H|X><land>' ===== */
const BODY41 = ['kwyl', 'dlkw', 'wyk', 'wyd', 'kwy', 'wyd', 'dlkw', 'kwy', 'wyd'];
const MEM41 = { pat: [], ob: { low: [], high: [], small: [], body: [], big: [] }, bigZ: 0 };
function memPick(list, slot, n) {   // from a list, not one of the last n of its slot (as far as the list allows)
  const u = [...new Set(list)], M = MEM41.ob[slot], k = Math.min(n, u.length - 1), last = k > 0 ? M.slice(-k) : [], c = u.filter((x) => !last.includes(x)), r = pick(c.length ? c : u);
  M.push(r); if (M.length > 6) M.shift(); return r;
}
function body41(th, z) {   // which body the next block has; the forest keeps its ruin walls and platforms, every land its own old block too
  const L = (BODY41[th] + 'p').split(''); if (th < 2) L.push('t'); return memPick(L, 'body', 2);
}
const patSig = (r) => r.join('|').replace(/c/g, '.');
{ const f = secPattern; secPattern = function (sec, tier, th, room, RR) {
  if (big41Ok(sec, th, room, RR)) return big41Pat(tier);
  let r = null; for (let i = 0; i < 9; i++) { r = f(sec, tier, th, room, RR); if (!r || r.B || r.link || !MEM41.pat.includes(patSig(r))) return r; } return r;
}; }
{ const f = placePattern; placePattern = function (rows, z0, mirror) {
  MEM41.pat.push(patSig(rows)); if (MEM41.pat.length > 3) MEM41.pat.shift();
  if (rows.big41) { big41Put(rows, z0, mirror); return; }
  return f(rows, z0, mirror);
}; }
{ const f = resetSpawner; resetSpawner = function (z0) { f(z0); MEM41.pat.length = 0; for (const k in MEM41.ob) MEM41.ob[k].length = 0; MEM41.bigZ = z0 + 90 + Math.random() * 60; }; }
// ---- very large obstacles: one mesh over the road, plain hit boxes per lane underneath
Object.assign(OBK, { g41a: { t: 'low', h1: 1.0, d: 1.1, hw: 1.3, nofit: true }, g41h: { t: 'high', h0: 1.18, h1: 2.4, d: 1.3, hw: 1.3, nofit: true }, g41x: { t: 'wall', h1: 2.9, d: 2.1, hw: 1.24, nofit: true } });
for (const k of ['g41a', 'g41h', 'g41x']) TRAP_NONE.add(k);
function big41Ok(sec, th, room, RR) { return SP.cursor > MEM41.bigZ && sec.t !== 'rest' && sec.t !== 'rhythm' && room > RR * 8 && SP.rhyEnd == null && Math.max(...SP.busy) <= SP.cursor && BLM['g41:A' + th]; }
function big41Pat(tier) {
  const k = memPick(['A', 'H', 'X'], 'big', 1), L = k === 'X' ? ['...', '...', '...', 'EE.', '...', '..c', '...'] : k === 'A' ? ['...', '...', '...', 'LLL', '...', '...'] : ['...', '...', '...', 'HHH', '...', '...'];
  if (tier > 1 && chance(0.5)) L.splice(5, 0, '...', pick(['S..', '..S']), '...'); L.big41 = k; return L;
}
function big41Put(rows, z0, mirror) {
  const RR = ROW * rowScale(), k = rows.big41, th = themeAt(z0), zc = z0 + 3 * RR + RR / 2; let main = null;
  const kind = { A: 'g41a', H: 'g41h', X: 'g41x' }[k], lanes = k === 'X' ? (mirror ? [1, 0] : [-1, 0]) : [0, -1, 1], G = [];
  for (const l of lanes) { addObs(kind, l, zc, th); const o = OBS[OBS.length - 1]; G.push(o); if (!main) main = o; o.g41 = G; }
  poolPut(main.obj); const key = 'g41:' + k + th; main.obj = poolGet(key, () => makeModel(cached(key), true, MAT.vcOb)); main.obj.position.set(0, 0, zOf(zc)); main.obj.rotation.set(0, 0, 0); main.obj.scale.set(k === 'X' ? (mirror ? -1 : 1) : chance(0.5) ? -1 : 1, 1, 1);
  for (let r = 0; r < rows.length; r++) { if (r === 3) continue; for (let i = 0; i < 3; i++) { const lane = mirror ? 1 - i : i - 1, ch = rows[r][i]; if (ch === 'c') addCoin(lane, z0 + r * RR + RR / 2, 0.7); else if (ch === 'S') addObs(memPick(OB_KINDS.small[th], 'small', 1), lane, z0 + r * RR + RR / 2, th); } }
  if (k === 'A') { const l = rndi(-1, 1); coinArc(l, zc, rowScale()); } else if (k === 'H') { const l = rndi(-1, 1); for (let i = -2; i <= 2; i++) addCoin(l, zc + i * 1.5, 0.5); } else { const l = mirror ? -1 : 1; for (let i = -1; i <= 1; i++) addCoin(l, zc + i * 1.5, 0.7); }
  if (typeof clearProps === 'function') { clearProps(-1, zc - 3, zc + 3, 5.4); clearProps(1, zc - 3, zc + 3, 5.4); }
  MEM41.bigZ = z0 + 260 + Math.random() * 160;
}
{ const f = smash; smash = function (o) { f(o); if (o.g41) for (const q of o.g41) if (q !== o && !q.gone) { q.gone = true; if (q.obj) q.obj.visible = false; } }; }
