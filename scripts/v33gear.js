/* ===== V33 · GELİŞİM: the role-playing side. One number, GÜÇ, says how strong the hero is; everything that raises it is earned.
   - level (to 60): experience from the road and from bosses → 3 attribute points and 1 tree point each
   - attributes: GÜÇ, ÇEVİKLİK, DAYANIKLILIK, KUT
   - gear: every piece has its own numbers, 1–4 extra properties, a tamga (sets of 2 and 4) and an enchantment that works in a fight
   - the smith: +0 … +15 for iron, kut stone and boss essence. The level belongs to the PLACE (weapon, helmet …), so a better find is
     better at once and no work is lost. Up to +5 it never fails; a failure costs only the material and raises the next chance by 15
     points; nothing ever breaks or falls
   - three schools of skills; three skills are carried
   - bosses have fixed levels, so growing is felt; each win offers three pieces, one is taken
   Saved in SAVE.fg. ASSET SLOT (numbers): GBASE, GSUB, TMG, ATTR, SMITH, MEYL ===== */
const gsO = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), gsI = (v, m) => (Number.isFinite(v) && v > 0 ? Math.min(m, Math.floor(v)) : 0);
function gs() {
  const f = SAVE.fg = gsO(SAVE.fg);
  if (f.v !== 1) {
    f.v = 1; f.up = gsO(f.up); f.pt = gsO(f.pt); f.tm = gsO(f.tm); f.sb = gsO(f.sb); f.ar = gsO(f.ar); f.kl = gsO(f.kl); f.at = Array.isArray(f.at) && f.at.length === 4 ? f.at.map((x) => gsI(x, 999)) : [0, 0, 0, 0]; f.sl = Array.isArray(f.sl) && f.sl.length === 3 ? f.sl : ['gok', 'kasirga', 'sifa'];
  }
  return f;
}
const gsLv = () => lvOf(SAVE.xp || 0).L;
// ---- attributes
const ATTR = [
  { n: 'GÜÇ', d: 'Her puan: saldırı +1,5', c: '#ff8a5a' }, { n: 'ÇEVİKLİK', d: 'Her puan: kritik şansı +%0,35, kritik hasar +%0,6, hız +%0,25', c: '#8ae0ff' },
  { n: 'DAYANIKLILIK', d: 'Her puan: can +22, savunma +3', c: '#8ae07a' }, { n: 'KUT', d: 'Her puan: yetenek gücü +%1,2, bekleme -%0,4', c: '#e0b0ff' }];
const atSum = () => gs().at.reduce((a, b) => a + b, 0), atFree = () => Math.max(0, 3 * (gsLv() - 1) - atSum());
function atAdd(i, n) { const f = gs(); n = Math.min(n, atFree()); if (n <= 0) return false; f.at[i] += n; gsSaved(); return true; }
function atAuto() { const f = gs(), W_ = [0.4, 0.22, 0.26, 0.12]; let n = atFree(); if (!n) return false; while (n-- > 0) { const s = atSum() + 1; let b = 0, bv = -9; W_.forEach((w, i) => { const v = w * s - f.at[i]; if (v > bv) { bv = v; b = i; } }); f.at[b]++; } gsSaved(); return true; }
function atReset() { gs().at = [0, 0, 0, 0]; gsSaved(); }
let GSC = null; function gsSaved() { GSC = null; if (typeof writeSave === 'function') writeSave(); }
// ---- gear numbers. Base values by rarity: SIRADAN, NADİR, EFSANEVİ, İLAHİ
const GBASE = {
  silah: { atk: [22, 34, 52, 78] }, migfer: { hp: [60, 110, 180, 280], def: [10, 18, 30, 46] }, zirh: { hp: [90, 160, 260, 400], def: [22, 38, 62, 95] }, eldiven: { atk: [6, 10, 16, 24], crit: [1.5, 2.5, 4, 6] },
  bot: { hp: [30, 55, 90, 140], def: [8, 14, 22, 34], spd: [2, 3, 4.5, 6] }, pelerin: { hp: [50, 90, 150, 230], def: [8, 14, 22, 34], cdr: [2, 3, 5, 7] }, tilsim: { hp: [30, 50, 85, 130], sk: [5, 9, 14, 20], critD: [5, 9, 14, 20] } };
const GSTN = { atk: 'SALDIRI', hp: 'CAN', def: 'SAVUNMA', crit: 'KRİTİK ŞANSI', critD: 'KRİTİK HASAR', atkS: 'SALDIRI HIZI', spd: 'YÜRÜME HIZI', sk: 'YETENEK GÜCÜ', cdr: 'BEKLEME', ls: 'CAN ÇEKME', stg: 'SERSEMLETME', rage: 'ÖFKE KAZANIMI', atkP: 'SALDIRI', hpP: 'CAN', defP: 'SAVUNMA', dr: 'HASAR AZALTMA' };
const GFLAT = new Set(['atk', 'hp', 'def']);
const GSUB = { atkP: 4, hpP: 5, defP: 6, crit: 2.6, critD: 8, atkS: 2.8, sk: 6, cdr: 2.6, ls: 0.7, stg: 7, rage: 7 }, GSK = Object.keys(GSUB);   // the extra properties, at their best for a common piece
const gsHash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
const itUp = (id) => (ITEM[id] ? gsI(gs().up[ITEM[id].slot], 15) : 0), itSubN = (it) => it.r + 1;
function itSubs(it) {   // [[key, quality 0–1], …]: the piece's own, until re-rolled at the smith
  const f = gs(), o = f.sb[it.id]; if (Array.isArray(o) && o.length === itSubN(it) && o.every((q) => GSUB[q[0]])) return o;
  const L = [], P = GSK.slice(); for (let i = 0; i < itSubN(it); i++) L.push([P.splice(Math.floor(gsHash(it.id + 'k' + i) * P.length), 1)[0], Math.round((0.35 + 0.65 * gsHash(it.id + 'q' + i)) * 100) / 100]); return L;
}
const subV = (it, q, i, up) => GSUB[q[0]] * (0.6 + 0.4 * q[1]) * (1 + 0.45 * it.r) * (up >= 5 * (i + 1) ? 1.5 : 1);
function itStats(it, up, dup) {   // everything one piece gives; percentages in points
  up = up === undefined ? itUp(it.id) : up; dup = dup === undefined ? Math.max(1, SAVE.inv[it.id] || 1) : dup;
  const o = {}, B = GBASE[it.slot], k = (1 + 0.1 * up) * (1 + 0.08 * (dup - 1)) * (it.boss ? 1.12 : 1); if (!B) return o;
  for (const s in B) o[s] = GFLAT.has(s) ? Math.round(B[s][it.r] * k) : B[s][it.r] * (1 + 0.04 * up);
  itSubs(it).forEach((q, i) => { o[q[0]] = (o[q[0]] || 0) + subV(it, q, i, up); }); return o;
}
// ---- tamga sets
const TMG = {
  kurt: { n: 'KURT', c: '#a8c4e8', d2: 'Saldırı +%8', d4: '10 vuruşluk komboda hasar +%18' }, kartal: { n: 'KARTAL', c: '#ffd27a', d2: 'Kritik şansı +%8', d4: 'Kritik hasar +%40' }, ayi: { n: 'AYI', c: '#c89a6a', d2: 'Can +%12', d4: 'Alınan hasar -%12' },
  yilan: { n: 'YILAN', c: '#9ae07a', d2: 'Bekleme -%8', d4: 'Yetenek gücü +%30' }, anka: { n: 'ANKA', c: '#ff8a4a', d2: 'Can çekme +%1,5', d4: 'Savaşta bir kez küllerinden doğarsın (%40 can)' }, geyik: { n: 'GEYİK', c: '#8ae8d0', d2: 'Hız +%6', d4: 'Öfke %35 hızlı dolar' } };
const TMK = Object.keys(TMG), itTam = (it) => (TMG[gs().tm[it.id]] ? gs().tm[it.id] : TMK[Math.floor(gsHash(it.id + 'tamga') * 6)]);
// ---- the sum of the hero. ov: { slot: item id } to try something on
function gsCalc(ov, over) {
  const L = gsLv(), A = over && over.at || gs().at, t = (id) => treeRank(id), S = { hp: 900 + 28 * (L - 1) + 22 * A[2], atk: 40 + 1.6 * (L - 1) + 1.5 * A[0], def: 20 + 2 * (L - 1) + 3 * A[2], crit: 5 + 0.35 * A[1], critD: 50 + 0.6 * A[1], spd: 0.25 * A[1], cdr: 0.4 * A[3], ls: 0, stg: 0, atkS: 0, sk: 1.2 * A[3], rage: 0, dr: 0, atkP: 0, hpP: 0, defP: 0 }, tm = {}, ef = {}, on = {};
  for (const sl of SLOTS) { const id = ov && sl.k in ov ? ov[sl.k] : SAVE.eq[sl.k], it = id && ITEM[id]; if (!it || !(invHas(id) || ov)) continue; on[sl.k] = it; const I = itStats(it, over && over.up && over.up[sl.k]); for (const k in I) S[k] = (S[k] || 0) + I[k]; const g = itTam(it); tm[g] = (tm[g] || 0) + 1; for (const e of it.ef || []) ef[e] = (ef[e] || 0) + 1; }
  const s2 = (k) => (tm[k] || 0) >= 2, s4 = (k) => (tm[k] || 0) >= 4;
  if (s2('kurt')) S.atkP += 8; if (s2('kartal')) S.crit += 8; if (s4('kartal')) S.critD += 40; if (s2('ayi')) S.hpP += 12; if (s4('ayi')) S.dr += 12; if (s2('yilan')) S.cdr += 8; if (s4('yilan')) S.sk += 30; if (s2('anka')) S.ls += 1.5; if (s2('geyik')) S.spd += 6; if (s4('geyik')) S.rage += 35;
  S.atkP += 3 * t('w1'); S.atkS += 4 * t('w2') + 6 * (ef.hiz || 0); S.ls += 0.8 * t('w3') + 1.0 * (ef.kan || 0); S.rage += 25 * t('w5'); S.hpP += 5 * t('k1'); S.spd += 3 * t('k2'); S.reg = 0.25 * t('k4'); S.dr += 3 * t('m1') + 4 * (ef.direnc || 0); S.stg += 20 * t('m4'); S.crit += 2 * t('k3');
  if (petOn('ayi')) S.dr += 4; if (petOn('bars')) S.atkS += 5; if (petOn('kugu')) S.hpP += 6; if (petOn('baykus')) S.crit += 3;
  S.atk = Math.round(S.atk * (1 + S.atkP / 100)); S.hp = Math.round(S.hp * (1 + S.hpP / 100)); S.def = Math.round(S.def * (1 + S.defP / 100)); S.crit = Math.min(75, S.crit); S.cdr = Math.min(60, S.cdr); S.dr = Math.min(45, S.dr); S.ls = Math.min(9, S.ls); S.spd = Math.min(30, S.spd); S.atkS = Math.min(50, S.atkS); S.set = tm; S.ef = ef; S.on = on;
  const K = 90 + 26 * L, dps = S.atk * (1 + S.crit / 100 * S.critD / 100) * (1 + S.atkS / 100) * (1 + 0.3 * S.sk / 100 + 0.35 * S.cdr / 100 + 0.12 * S.rage / 100) * (1 + (s4('kurt') ? 0.12 : 0) + 0.02 * Object.keys(ef).length), ehp = S.hp * (K + S.def) / K / (1 - S.dr / 100) * (1 + S.ls * 0.05 + (s4('anka') ? 0.25 : 0) + S.spd / 200);
  S.pw = Math.round(500 * Math.sqrt(dps / 60 * ehp / 1000)); return S;
}
function gsNow() { const k = SAVE.xp + '|' + JSON.stringify(SAVE.eq) + (SAVE.pet || ''); if (!GSC || GSC.k !== k) GSC = { k, S: gsCalc() }; return GSC.S; }
const gsPow = () => gsNow().pw;
function gsStats() {   // what the fight reads
  const S = gsNow(), q = (v) => v / 100; return { hp: S.hp, atk: S.atk, def: S.def, crit: q(S.crit), critD: 1 + q(S.critD), spd: 1 + q(S.spd), cdr: q(S.cdr), ls: q(S.ls) * 0.6, reg: S.reg / 100, stg: 1 + q(S.stg), atkS: 1 + q(S.atkS), sk: q(S.sk), rage: q(S.rage), dr: q(S.dr), pw: S.pw, ult: S.sk / 6, cmb: (S.set.kurt || 0) >= 4 ? 0.18 : 0 };
}
// ---- bosses
const MEYL = { tg: 1, evren: 4, albasti: 6, karakus: 9, yelbegen: 12, atesdevi: 15, elci: 18, buzcan: 21, kumcin: 24, golge: 27, kokboz: 30 };
const bsH = (L) => 1 + 0.1 * (L - 1) + 0.0078 * (L - 1) * (L - 1), bsA = (L) => 1 + 0.09 * (L - 1) + 0.007 * (L - 1) * (L - 1);
const gsBossHp = (L) => 9000 * bsH(L), gsBossAtk = (L) => 110 * bsA(L), powRec = (L) => Math.round(500 * Math.sqrt(bsH(L) * bsA(L)) / 10) * 10;
function powLv(p) { let L = 1; while (L < 120 && powRec(L + 1) <= p) L++; return L; }
const meyLv = (k, d) => Math.max((MEYL[k] || 1) + [0, 10, 22][d | 0], d === 2 ? Math.round(powLv(gsPow()) * 0.85 + (MEYL[k] || 1) * 0.15) : 1);   // TENGRİ grows with the hero
function gsBossLv(kind) {
  if (MEY.on) return meyLv(kind, MEY.diff); if (stOn()) return 1 + 3 * clamp(STORY.ch | 0, 0, 9);
  const w = Math.floor(Math.max(0, dist) / WORLD_LEN), mid = LND.dbl.has(w) && kind !== 'golge'; return Math.max(1, 1 + 3 * w - (mid ? 1 : 0), Math.round(powLv(gsPow()) * 0.5));
}
// ---- the smith
const SMITH = {
  ch: [100, 100, 100, 100, 100, 90, 80, 70, 60, 50, 40, 34, 28, 22, 16], pity: 15,
  cost(it, u) { return { m: [u < 5 ? 4 + 3 * u : u < 10 ? 14 + 5 * (u - 5) : 40 + 9 * (u - 10), u < 5 ? 0 : [2, 2, 3, 4, 5, 6, 7, 9, 11, 14][u - 5], u < 10 ? 0 : [1, 2, 3, 4, 6][u - 10]], g: 80 * (u + 1) }; }
};
const smCh = (it, u) => Math.min(100, SMITH.ch[u] + SMITH.pity * gsI(gs().pt[it.slot], 9));
const canPay = (c) => mats().every((v, i) => v >= (c.m[i] || 0)) && SAVE.coins >= (c.g || 0);
function pay(c) { if (!canPay(c)) return false; c.m.forEach((v, i) => { mats()[i] -= v; }); SAVE.coins = Math.floor(SAVE.coins) - (c.g || 0); return true; }
function smithUp(it) { const f = gs(), u = itUp(it.id); if (u >= 15) return 'max'; const ch = smCh(it, u); if (!pay(SMITH.cost(it, u))) return 'poor'; const ok = Math.random() * 100 < ch; if (ok) { f.up[it.slot] = u + 1; delete f.pt[it.slot]; } else f.pt[it.slot] = gsI(f.pt[it.slot], 9) + 1; gsSaved(); return ok ? 'ok' : 'fail'; }
const TAMC = { m: [0, 2, 0], g: 400 }, subC = (it) => ({ m: [4 + 2 * it.r, 1 + it.r, 0], g: 300 * (1 + it.r) });
function smithTam(it, k) { if (!TMG[k] || itTam(it) === k || !pay(TAMC)) return false; gs().tm[it.id] = k; gsSaved(); return true; }
function smithSub(it) { if (!pay(subC(it))) return false; const P = GSK.slice(), L = []; for (let i = 0; i < itSubN(it); i++) L.push([P.splice(Math.floor(Math.random() * P.length), 1)[0], Math.round(Math.random() * 100) / 100]); gs().sb[it.id] = L; gsSaved(); return true; }
// ---- the schools: tree ranks above the free ones
const SKF1 = { gok: 1, kasirga: 1, sifa: 1 };
const gsSkLv = (id) => (SKF1[id] || 0) + treeRank('s_' + id);
function gsSlots() { const s = gs().sl; return s.map((id, i) => (id && SKD[id] && gsSkLv(id) > 0 && s.indexOf(id) === i ? id : null)); }
function slotSet(i, id) { const s = gs().sl, j = s.indexOf(id); if (gsSkLv(id) < 1) return false; if (j >= 0) s[j] = s[i]; s[i] = id; gsSaved(); return true; }
const treeIn = (b) => TREE[b].nodes.reduce((a, n) => a + treeRank(n.id), 0);
function treeCan(id) { const n = TNODE[id]; return treeRank(id) < n.max && treePts() > 0 && treeIn(n.b) >= (n.at || 0); }
// ---- in the fight: enchantments answer a blow, and what stands between the hero and the end
const GFT = {};
function gsFightStart() { const S = gsNow(); Object.assign(GFT, { S, block: (S.ef.itme || 0) + treeRank('m3') > 0 ? 1 : 0, nefes: (S.ef.nefes || 0) + treeRank('k5'), anka: (S.set.anka || 0) >= 4 ? 1 : 0, dot: [], tick: 0, bolt: 0, rev: 0 }); if (S.ef.kalkan) FH.shield = Math.round(FH.max * 0.2 * S.ef.kalkan); }
function gsProc(d, x, y, z) {
  const S = GFT.S; if (!S || FB.hp <= 0) return; const e = S.ef, r = Math.random, a = FH.S.atk;
  if (e.yakma && r() < 0.22) { GFT.dot.push({ n: 3, t: 0.45, v: a * 0.16 * e.yakma, c: '#ffa04a' }); fxRise && fxBoom(x, z, 0.8, 'fire', 0.4); }
  if ((e.zehir || treeRank('m5')) && r() < 0.18) GFT.dot.push({ n: 5, t: 0.5, v: a * 0.1 * ((e.zehir || 0) + treeRank('m5')), c: '#b0e06a' });
  if ((e.yildirim || treeRank('w4')) && r() < 0.14) { bolt(FB.x + rnd(-0.6, 0.6), FB.z + rnd(-0.6, 0.6), 'bolt'); sfx('crack'); fgChip(a * 0.7 * ((e.yildirim || 0) + treeRank('w4')), '#c0d0ff'); }
  if (e.sersem && r() < 0.2 && FB.brk <= 0 && !FB.noStg) FB.stg += 3.5 * e.sersem;
  if (e.donma && r() < 0.1) { GFT.cold = 1.6; fgNum(FB.x, 2.4, FB.z, 'DONDU', '#a8e8ff', 0.8); fxBoom(FB.x, FB.z, 1.2, 'ice', 0.4); }
  if (e.altin && r() < 0.12) { SAVE.coins = Math.floor(SAVE.coins) + 3 * e.altin; fxSpark(x, y, z, 5, 0xffd23a, 0xfff0a0, 5, 0.12); }
}
function gsFightTick(dt) {
  const h = FH; if (h.S.reg > 0) h.hp = Math.min(h.max, h.hp + h.max * h.S.reg * dt);
  if (GFT.cold > 0) { GFT.cold -= dt; if (!GFT.sp0) { GFT.sp0 = FB.sp; FB.sp *= 0.78; } if (GFT.cold <= 0) { FB.sp = GFT.sp0; GFT.sp0 = 0; } }
  for (let i = GFT.dot.length - 1; i >= 0; i--) { const q = GFT.dot[i]; q.a = (q.a || 0) + dt; if (q.a >= q.t) { q.a -= q.t; fgChip(q.v, q.c); if (--q.n <= 0) GFT.dot.splice(i, 1); } } if (GFT.dot.length > 12) GFT.dot.length = 12;
}
function gsLast() {   // a killing blow: what still holds
  const h = FH, up = (k, s, c) => { h.hp = Math.round(h.max * k); h.inv = 2; fxBoom(h.x, h.z, 3, 'gold', 1.2); fgNum(h.x, 2.6, h.z, s, c, 1.4); sfx('kut'); flash = Math.max(flash, 0.12); return true; };
  if (GFT.anka > 0) { GFT.anka--; fxBoom(h.x, h.z, 4, 'fire', 1.4); return up(0.4, 'KÜLLERİNDEN DOĞDU!', '#ffb04a'); } if (GFT.nefes > 0) { GFT.nefes--; return up(0.25, 'İKİNCİ NEFES!', '#fff0b0'); } return false;
}
// ---- the spoils
const GLODDS = [[64, 31, 4.6, 0.4], [36, 46, 15.5, 2.5], [10, 52, 31, 7]], GLB = [0.08, 0.16, 0.28];
const GL_ = { on: false, t: 0, opts: [], sel: -1, m: [0, 0, 0], xp: 0, done: false };
function glRar(L, d) { const O = GLODDS[d].slice(), q = Math.min(1, (L - 1) / 45), mv = O[0] * 0.5 * q; O[0] -= mv; O[1] += mv * 0.62; O[2] += mv * 0.32; O[3] += mv * 0.06; if (L < 12) { O[2] += O[3]; O[3] = 0; } let u = Math.random() * 100, r = 0; for (; r < 3; r++) { if (u < O[r]) break; u -= O[r]; } return r; }
function glRoll(kind, L, d) {
  const out = [], bk = pgId(kind); if (ITEM[bk] && ((d > 0 && !(SAVE.inv[bk] > 0)) || Math.random() < GLB[d])) out.push(ITEM[bk]);
  const want = ['silah', pick(['migfer', 'zirh', 'eldiven', 'bot', 'pelerin', 'tilsim']), pick(SLOTS).k];
  for (let g = 0; g < 60 && out.length < 3; g++) { const sl = want[out.length], r = glRar(L, d), P = ITEMS.filter((it) => !it.boss && it.r === r && it.slot === sl && !out.includes(it) && !(it.slot === 'silah' && out.some((o) => o.slot === 'silah'))); if (P.length) out.push(P[Math.floor(Math.random() * P.length)]); else want[out.length] = pick(SLOTS).k; }
  // when none of the three would help, the last one is drawn again among what would; after three such wins the rarity steps up too
  const p0 = gsPow(), up = (it) => gsCalc({ [it.slot]: it.id }).pw > p0 + 1, f = gs(), dry = f.dry | 0, r = dry >= 3 ? Math.min(d ? 3 : 2, 1 + Math.min(...SLOTS.map((s) => (eqItem(s.k) || { r: -1 }).r))) : glRar(L, d); f.dry = 0; if (!out.some(up)) { const P = ITEMS.filter((it) => !it.boss && it.r === r && !out.includes(it) && it.slot !== 'silah' && up(it)), W_ = ITEMS.filter((it) => !it.boss && it.r === r && !out.includes(it) && it.slot === 'silah' && it.fam === (eqItem('silah') || {}).fam && up(it)), Q = P.concat(W_); if (Q.length) { const q = Q[Math.floor(Math.random() * Q.length)], j = q.slot === 'silah' && out[0].slot === 'silah' ? 0 : out.length - 1; out[j] = q; } else f.dry = dry + 1; }
  return out;
}
function gsBossWin(kind, L, d) {
  const f = gs(), k = 1 + 0.15 * treeRank('m2'); f.kl[kind] = (f.kl[kind] | 0) + 1; GL_.m = [Math.round((5 + L / 2) * (1 + 0.5 * d) * k), Math.round((1 + L / 12 + d) * k), 1 + d + Math.floor(L / 20)]; GL_.m.forEach((n, i) => matAdd(i, n)); GL_.g = Math.round((60 + 14 * L) * (1 + 0.5 * d)); SAVE.coins = Math.floor(SAVE.coins) + GL_.g; GL_.lv0 = gsLv(); GL_.xp = Math.round((220 + 45 * L) * (1 + 0.5 * d)); xpGain(GL_.xp); GL_.lv1 = gsLv(); gsSaved();
}
function gsLootOpen(kind, L, d) { Object.assign(GL_, { on: true, t: 0, kind, L, d, opts: glRoll(kind, L, d), sel: -1, done: false }); GL_.pw0 = gsPow(); GL_.dp = GL_.opts.map((it) => glDelta(it)); FG.num.length = 0; FTXT.length = 0; BIGQ.length = 0; sfx('gong'); sfx('ach'); }
function glDelta(it) { const n = SAVE.inv[it.id] | 0, o = SAVE.inv[it.id]; SAVE.inv[it.id] = Math.min(5, n + 1); const p = gsCalc({ [it.slot]: it.id }).pw - GL_.pw0; if (n) SAVE.inv[it.id] = o; else delete SAVE.inv[it.id]; return p; }
function gsGive(it) { const r = chestGive(it); if (r.kind === 'gold') { matAdd(0, 6 + 4 * it.r); if (it.r > 1) matAdd(1, it.r); } gsSaved(); return r; }
function glTake(wear) {
  const it = GL_.opts[GL_.sel]; if (!it || GL_.done) return; gsGive(it); if (wear) { SAVE.eq[it.slot] = it.id; GSC = null; writeSave(); eqRebuild(); sfx('equip'); } GL_.done = true; GL_.t2 = 0; sfx('chest_l'); buzz([20, 30, 40]); if (typeof LND === 'object') LND.got = LND.got || {};
}
function gsLootDone(rd) { GL_.t += rd; if (!GL_.done && (ARN.auto || window.__fgBot !== undefined) && GL_.t > 0.8) { let b = 0; GL_.dp.forEach((v, i) => { if (v > GL_.dp[b]) b = i; }); GL_.sel = b; glTake(GL_.dp[b] > 0); } if (GL_.done) { GL_.t2 += rd; if (GL_.t2 > 0.45) { GL_.on = false; return true; } } return !GL_.opts.length; }
function glButton(id) { if (/^glSel\d$/.test(id)) { if (GL_.t < 0.5) return true; GL_.sel = +id.slice(5); sfx('click'); buzz(10); return true; } if (id === 'glWear') { glTake(true); return true; } if (id === 'glBag') { glTake(false); return true; } return false; }
// ---- the first steps of a new hero, and old saves
function gsFix() {
  gs(); const f = SAVE.fg; mats(); f.at = f.at.map((x) => gsI(x, 999)); if (atSum() > 3 * (gsLv() - 1)) f.at = [0, 0, 0, 0];
  for (const k in f.up) if (!GBASE[k]) delete f.up[k]; else f.up[k] = gsI(f.up[k], 15);
  if (!Object.keys(SAVE.inv).length) { SAVE.inv.kilic0 = 1; if (!SAVE.eq.silah) SAVE.eq.silah = 'kilic0'; } GSC = null;
}
