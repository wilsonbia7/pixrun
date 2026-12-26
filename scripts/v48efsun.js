/* ===================== V48 · EFSUNLAR =====================
   Every piece that falls carries its own enchantments, rolled when it falls: SIRADAN 1, NADİR 2, EFSANEVİ 3, İLAHİ 4. Six ways and the shield: a way has
   its spark (k 's': it sets something going), its links (k 'l': stronger on what already burns, is frozen, is poisoned) and its burst (k 'p').
   A piece owned is ITEM[uid]: uid = base id + '~' + four signs; what was owned before keeps its plain id and gets its enchantments from its name.
   SAVE.its[uid] = { a: [[key, quality 0-1], …], k: craft 1-5 }, SAVE.inv[uid] = craft, SAVE.lock[uid] = 1.
   ASSET SLOT (enchantments): EFN = n name, y way, k part, s where it may sit (s sword m helmet z armour e glove b boot p cape t amulet), v from-to, u unit,
   d what it does, b the old enchantment it stands for on the road, m lowest rarity, w weight in the power, c the most all pieces together give */
const YOL48 = { ates: { n: 'Ateş', c: '#ff9a4a', st: 'yakma', on: 'yanan' }, buz: { n: 'Buz', c: '#8ed8ff', st: 'donma', on: 'donan' }, yld: { n: 'Yıldırım', c: '#c4b2ff', st: 'yildirim', on: '' }, zhr: { n: 'Zehir', c: '#aede62', st: 'zehir', on: 'zehirli' }, kan: { n: 'Kan', c: '#ff6e6e', st: '', on: '' }, kos: { n: 'Yol', c: '#ffd45a', st: '', on: '' }, kale: { n: 'Kalkan', c: '#e0cfae', st: '', on: '' } };
const EFN = {
  yakma: { n: 'Kor', y: 'ates', k: 's', s: 'se', v: [14, 26], u: '%', c: 50, b: 'yakma', w: 1.1, d: 'Vuruşların {v} olasılıkla yakar.', r: 'Yolda arkadaki engel de yanar.' },
  korlu: { n: 'Kızgın Demir', y: 'ates', k: 'l', s: 'sem', v: [12, 28], u: '%', c: 70, w: 1.2, d: 'Yanan düşmana {v} fazla vurursun.' },
  korad: { n: 'Kor Adım', y: 'ates', k: 's', s: 'b', v: [18, 40], u: '%', c: 80, w: 1, d: 'Kaçtığın yerde ateş kalır, {v} güçle yakar.', r: 'Yolda kayınca önündeki düşman yanar.' },
  patkor: { n: 'Patlayan Kor', y: 'ates', k: 'p', s: 'tp', v: [50, 110], u: '%', c: 220, m: 1, w: 1.3, d: 'Yanan düşman her 5. vuruşta {v} güçle patlar.' },
  alevkab: { n: 'Alev Postu', y: 'ates', k: 'l', s: 'zp', v: [8, 18], u: '%', c: 35, m: 1, w: 1.1, d: 'Sana vuran yanar. Yanan düşman {v} zayıf vurur.' },
  donma: { n: 'Ayaz', y: 'buz', k: 's', s: 'sme', v: [7, 14], u: '%', c: 32, b: 'donma', w: 1.1, d: 'Vuruşların {v} olasılıkla dondurup yavaşlatır.', r: 'Yolda kusursuz vuruş kolaylaşır.' },
  buzkir: { n: 'Buz Kıran', y: 'buz', k: 'l', s: 'se', v: [14, 32], u: '%', c: 60, w: 1.2, d: 'Donan düşmana kritik şansın {v} artar.' },
  ayazk: { n: 'Kış Nefesi', y: 'buz', k: 'l', s: 'ptm', v: [16, 36], u: '%', c: 80, w: 1.1, d: 'Donan düşmana yeteneklerin {v} güçlü.' },
  buzzrh: { n: 'Buz Kabuk', y: 'buz', k: 's', s: 'zp', v: [20, 45], u: '%', c: 80, w: 0.9, d: 'Darbe yiyince {v} olasılıkla düşman donar.' },
  donan: { n: 'Donmuş An', y: 'buz', k: 's', s: 'bt', v: [1, 2.2], u: ' sn', c: 4, m: 1, w: 1.1, d: 'Kusursuz kaçış düşmanı {v} dondurur.' },
  yildirim: { n: 'Şimşek', y: 'yld', k: 's', s: 'set', v: [9, 17], u: '%', c: 38, b: 'yildirim', w: 1.2, d: 'Vuruşların {v} olasılıkla şimşek çağırır.', r: 'Yolda vuruş yan şeride sıçrar.' },
  zincir: { n: 'Zincir', y: 'yld', k: 'l', s: 'sem', v: [25, 55], u: '%', c: 85, w: 1.1, d: 'Şimşeğin {v} olasılıkla bir daha çakar.' },
  yuklu: { n: 'Yüklü Bulut', y: 'yld', k: 's', s: 'tm', v: [60, 120], u: '%', c: 240, m: 1, w: 1.2, d: 'Her 7. vuruşta {v} güçle şimşek düşer.' },
  firtof: { n: 'Fırtına Öfkesi', y: 'yld', k: 'l', s: 'pz', v: [2, 5], u: '', c: 12, w: 0.9, d: 'Her şimşek öfkeni {v} doldurur.' },
  simsad: { n: 'Şimşek Adım', y: 'yld', k: 's', s: 'b', v: [10, 22], u: '%', c: 40, w: 1, d: 'Kaçınca 2 saniye {v} hızlı vurursun.' },
  zehir: { n: 'Zehir', y: 'zhr', k: 's', s: 'sep', v: [12, 22], u: '%', c: 45, b: 'zehir', w: 1.1, d: 'Vuruşların {v} olasılıkla zehirler.', r: 'Yolda küçük düşman zehirlenip düşer.' },
  agu: { n: 'Ağu', y: 'zhr', k: 'l', s: 'sme', v: [12, 28], u: '%', c: 70, w: 1.2, d: 'Zehirli düşmana {v} fazla vurursun.' },
  derin: { n: 'Derin Yara', y: 'zhr', k: 'l', s: 'te', v: [25, 60], u: '%', c: 130, m: 1, w: 1.1, d: 'Zehir üst üste biner, her kat {v} ağır.' },
  panz: { n: 'Panzehir', y: 'zhr', k: 'l', s: 'zp', v: [0.4, 0.9], u: '%', c: 2, w: 1, d: 'Zehirli düşmana her vuruş canını {v} doldurur.' },
  sis: { n: 'Zehirli Sis', y: 'zhr', k: 's', s: 'b', v: [12, 28], u: '%', c: 60, w: 1, d: 'Kaçtığın yerde sis kalır, {v} güçle zehirler.' },
  kan: { n: 'Kan Çekme', y: 'kan', k: 's', s: 'se', v: [0.8, 1.8], u: '%', c: 5, b: 'kan', w: 1.1, d: 'Verdiğin hasarın {v} kadarı can olur.', r: 'Yolda her kırdığın +2 can.' },
  kanborc: { n: 'Kan Borcu', y: 'kan', k: 's', s: 'sm', v: [14, 32], u: '%', c: 70, w: 1, d: 'Canın yarının altındayken {v} fazla vurursun.' },
  sonkan: { n: 'Son Kan', y: 'kan', k: 's', s: 'ste', v: [14, 32], u: '%', c: 70, m: 1, w: 1.1, d: 'Düşmanın canı %30 altındayken {v} fazla vurursun.' },
  tazekan: { n: 'Taze Kan', y: 'kan', k: 's', s: 'zp', v: [3, 8], u: '%', c: 20, w: 0.8, d: 'Küçük düşman ölünce canının {v} kadarı dolar.' },
  oc: { n: 'Öç', y: 'kan', k: 's', s: 'zmb', v: [15, 34], u: '%', c: 75, w: 1, d: 'Darbe yiyince 5 saniye {v} fazla vurursun.' },
  hiz: { n: 'Çeviklik', y: 'kos', k: 's', s: 'seb', v: [4, 8], u: '%', c: 30, b: 'hiz', w: 1, d: 'Saldırı hızın {v} artar.', r: 'Yolda daha çabuk toparlanırsın.' },
  altin: { n: 'Altın Bulma', y: 'kos', k: 's', s: 'bpt', v: [8, 20], u: '%', c: 80, b: 'altin', w: 0.6, d: 'Yolda {v} fazla altın bulursun.' },
  uzun: { n: 'Uzun Soluk', y: 'kos', k: 's', s: 'mt', v: [8, 18], u: '%', c: 60, w: 0.6, d: 'Yoldaki güçler {v} uzun sürer.' },
  kilpay: { n: 'Kıl Payı', y: 'kos', k: 's', s: 'bm', v: [4, 10], u: '', c: 40, w: 0.6, d: 'Yolda her kıl payı kaçış {v} altın ve 2 can.' },
  cekim: { n: 'Altın Çeken', y: 'kos', k: 's', s: 'ept', v: [2, 4], u: ' sn', c: 8, m: 1, w: 0.7, d: 'Kıl payı kaçınca {v} mıknatıs açılır.' },
  avci: { n: 'Avcı', y: 'kos', k: 's', s: 'sm', v: [16, 36], u: '%', c: 80, w: 0.8, d: 'Küçük düşmanlara {v} fazla vurursun.' },
  direnc: { n: 'Direnç', y: 'kale', k: 's', s: 'zmp', v: [3, 6], u: '%', c: 24, b: 'direnc', w: 1, d: 'Aldığın hasar {v} azalır.' },
  sersem: { n: 'Sersemletme', y: 'kale', k: 's', s: 'se', v: [3, 7], u: '', c: 20, b: 'sersem', w: 0.9, d: 'Vuruşların savunmayı {v} daha çok yıpratır.', r: 'Yolda kovalayan sersemler.' },
  itme: { n: 'Geri İtme', y: 'kale', k: 's', s: 'zbs', v: [1, 1], u: '', c: 3, b: 'itme', m: 1, w: 1.2, d: 'Savaşta ilk darbeyi savarsın.', r: 'Yolda 25 saniyede bir çarpmayı da.' },
  kalkan: { n: 'Tengri Kalkanı', y: 'kale', k: 's', s: 'zt', v: [12, 24], u: '%', c: 50, b: 'kalkan', m: 2, w: 1.3, d: 'Savaşa canının {v} kadarı kalkanla girersin.', r: 'Yola da kalkanla.' },
  nefes: { n: 'İkinci Nefes', y: 'kale', k: 's', s: 'pt', v: [1, 1], u: '', c: 2, b: 'nefes', m: 2, w: 1.5, d: 'Öldüren darbede bir kez ayağa kalkarsın.' } };
const EFK48 = Object.keys(EFN), SLC48 = { silah: 's', migfer: 'm', zirh: 'z', eldiven: 'e', bot: 'b', pelerin: 'p', tilsim: 't' };
const efV = (k, q, r) => { const E_ = EFN[k], v = (E_.v[0] + (E_.v[1] - E_.v[0]) * q) * (E_.v[0] === E_.v[1] ? 1 : 1 + 0.1 * r); return v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; };
const efNum = (k, v) => (EFN[k].u === '%' ? '%' : '') + (v % 1 ? v.toFixed(1).replace('.', ',') : v) + (EFN[k].u === '%' ? '' : EFN[k].u), efTxt = (k, q, r) => EFN[k].d.replace('{v}', efNum(k, efV(k, q, r)));
// what a piece may be given. rnd: () → 0-1; L: what it already has
function efPool(it, L) { const c = SLC48[it.slot], own = new Set((L || []).map((z) => z[0])); return c ? EFK48.filter((k) => EFN[k].s.includes(c) && (EFN[k].m || 0) <= it.r && !own.has(k)) : []; }
function efRoll(it, rnd, seed) {
  const L = (seed || []).map((k) => [k, 0]), n = it.r + 1; if (!SLC48[it.slot]) return []; L.length = Math.min(L.length, n);
  while (L.length < n) {
    const P = efPool(it, L); if (!P.length) break; const y = L.length ? EFN[L[0][0]].y : '', fit = P.filter((k) => EFN[k].y === y), spark = L.some((z) => EFN[z[0]].y === y && EFN[z[0]].k === 's');
    let Q = fit.length && rnd() < 0.62 ? fit : P; if (!L.length && it.r < 1 || Q !== fit) { const s = Q.filter((k) => EFN[k].k === 's'); if (s.length && (it.r < 1 || !spark && rnd() < 0.6)) Q = s; }
    L.push([Q[Math.floor(rnd() * Q.length) % Q.length], 0]);
  }
  for (const z of L) z[1] = Math.round(Math.min(1, Math.pow(rnd(), 1.25 - 0.12 * it.r)) * 100) / 100; return L;
}
const rng48 = (s) => { let h = Math.floor(gsHash(s) * 4294967296) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const EFMAP = { yakma: 1, zehir: 1, donma: 1, sersem: 1, kan: 1, yildirim: 1, itme: 1, hiz: 1, altin: 1, direnc: 1, nefes: 1, kalkan: 1 };
const base48 = (it) => (it.b ? ITEM[it.b] : it), okA48 = (it, a) => Array.isArray(a) && a.length > 0 && a.length <= 4 && a.every((z) => Array.isArray(z) && EFN[z[0]] && z[1] >= 0 && z[1] <= 1);
function seed48(it) { const B = base48(it), c = SLC48[B.slot]; return (B.e0 || B.ef || []).filter((k) => (EFMAP[k] || B.nw) && EFN[k].s.includes(c) && (EFN[k].m || 0) <= B.r); }
function setA48(it, a) { it.a = a; it.ef = a.map((z) => EFN[z[0]].b).filter(Boolean); return it; }
for (const it of ITEMS) if (SLC48[it.slot]) { it.e0 = it.ef || []; setA48(it, efRoll(it, rng48(it.id + 'ef'), seed48(it))); }
// ---- a piece of its own
function mk48(uid, a, k) { const B = ITEM[uid.split('~')[0]]; if (!B || B.b) return null; const it = Object.assign({}, B, { id: uid, b: B.id, kt: Math.max(1, Math.min(5, k | 0)) }); setA48(it, a); ITEM[uid] = it; PW[uid] = PW[B.id]; return it; }
const KT48 = [46, 28, 16, 7.5, 2.5], KTN = ['', 'Kaba', 'İyi', 'Usta', 'Ulu', 'Destan'];
function inst48(B, o) {
  if (!B || B.b || !SLC48[B.slot]) return B; o = o || {}; const R = o.rnd || Math.random; let uid, nr = Math.floor(R() * 1679616); do uid = B.id + '~' + (nr++ % 1679616).toString(36).padStart(4, '0'); while (ITEM[uid]);
  let u = R() * 100, k = 1; for (; k < 5; k++) { if (u < KT48[k - 1]) break; u -= KT48[k - 1]; } k = Math.max(o.kt || 1, k); const s = seed48(B); return mk48(uid, efRoll(B, R, s.length && R() < 0.65 ? [s[Math.floor(R() * s.length) % s.length]] : []), k);
}
const own48 = (id) => { for (const k in SAVE.inv) if (k === id || ITEM[k] && ITEM[k].b === id) return true; return false; };
Object.assign(SAVE, { its: {}, lock: {} });
const _invFix__v48 = invFix;
invFix = function () {
  for (const n of ['its', 'lock']) if (!SAVE[n] || typeof SAVE[n] !== 'object' || Array.isArray(SAVE[n])) SAVE[n] = {}; if (!SAVE.inv || typeof SAVE.inv !== 'object') SAVE.inv = {};
  for (const u in SAVE.its) { const q = SAVE.its[u], B = ITEM[u.split('~')[0]]; if (!q || !B || !u.includes('~') || !(SAVE.inv[u] >= 1)) { delete SAVE.its[u]; continue; } if (!okA48(B, q.a)) q.a = efRoll(B, rng48(u), seed48(B)); if (!ITEM[u]) mk48(u, q.a, q.k); }
  for (const u in SAVE.inv) if (u.includes('~') && !SAVE.its[u]) { if (ITEM[u]) SAVE.its[u] = { a: ITEM[u].a, k: ITEM[u].kt }; else { const it = ITEM[u.split('~')[0]] && mk48(u, efRoll(ITEM[u.split('~')[0]], rng48(u), []), SAVE.inv[u]); if (it) SAVE.its[u] = { a: it.a, k: it.kt }; } }
  _invFix__v48(); for (const u in SAVE.lock) if (!SAVE.inv[u]) delete SAVE.lock[u];
  for (const u in SAVE.efs || {}) { const it = ITEM[u]; if (it && SAVE.inv[u] && okA48(it, SAVE.efs[u])) setA48(it, SAVE.efs[u]); else delete SAVE.efs[u]; }   // an old piece whose enchantment was forged anew
};
function own48in(it) { SAVE.inv[it.id] = it.kt; SAVE.its[it.id] = { a: it.a, k: it.kt }; GSC = null; }
const BAG48 = 90;
function chestGive(it) {
  if (!SLC48[it.slot]) { const lv = SAVE.inv[it.id] || 0; if (!lv) { SAVE.inv[it.id] = 1; return { kind: 'new', lv: 1 }; } if (lv < LV_MAX) { SAVE.inv[it.id] = lv + 1; return { kind: 'up', lv: lv + 1 }; } SAVE.coins += DUP_GOLD; return { kind: 'gold', lv }; }
  if (!it.b) it = inst48(it); own48in(it); if (Object.keys(SAVE.its).length > BAG48) { const L = junk48(9).filter((u) => u !== it.id && u.includes('~')).slice(0, Object.keys(SAVE.its).length - BAG48); if (L.length) scrap48(L, true); } return { kind: 'new', lv: it.kt, it };
}
// ---- back to raw stuff: never what is worn, locked or better than what is worn
const SCR48 = [[4, 0, 0], [8, 1, 0], [14, 3, 0], [22, 6, 1]], scrM48 = (it) => { const M = SCR48[it.r], k = 1 + 0.15 * ((SAVE.inv[it.id] || it.kt || 1) - 1); return [Math.round(M[0] * k), Math.round(M[1] * k), M[2]]; };
let UND48 = null;
function junk48(rMax) { const p0 = gsPow(); return Object.keys(SAVE.inv).map((u) => ITEM[u]).filter((it) => it && SLC48[it.slot] && it.r <= rMax && SAVE.eq[it.slot] !== it.id && !SAVE.lock[it.id] && !it.boss && gsCalc({ [it.slot]: it.id }).pw <= p0 + 1).sort((a, b) => a.r - b.r || (a.kt || 0) - (b.kt || 0)).map((it) => it.id); }
function scrap48(ids, quiet) {
  const S = [0, 0, 0], K = []; for (const u of ids) { const it = ITEM[u]; if (!it || !SAVE.inv[u] || SAVE.lock[u] || SAVE.eq[it.slot] === u) continue; const m = scrM48(it); m.forEach((n, i) => { S[i] += n; }); K.push([u, SAVE.inv[u], SAVE.its[u]]); delete SAVE.inv[u]; delete SAVE.its[u]; }
  if (!K.length) return null; S.forEach((n, i) => { if (n) matAdd(i, n); }); UND48 = { K, S, t: 8 }; gsSaved(); if (!quiet) { sfx('crack'); buzz([15, 20, 30]); } return UND48;
}
function undo48() { const U = UND48; if (!U) return false; const M = mats(); if (U.S.some((n, i) => (M[i] || 0) < n)) return false; U.S.forEach((n, i) => { M[i] -= n; }); for (const [u, k, q] of U.K) { SAVE.inv[u] = k; if (q) SAVE.its[u] = q; } UND48 = null; gsSaved(); sfx('equip'); return true; }
// ---- the smith forges one enchantment anew
const efC48 = (it) => ({ m: [5 + 3 * it.r, 1 + it.r, it.r > 2 ? 1 : 0], g: 250 * (1 + it.r) });
function efForge(it, i) { const L = it.a; if (!L || !L[i] || !pay(efC48(it))) return false; const o = L.filter((z, j) => j !== i), P = efPool(it, L), y = o.length ? EFN[o[0][0]].y : '', F = P.filter((k) => EFN[k].y === y), Q = F.length && Math.random() < 0.55 ? F : P; if (!Q.length) return false; const a = L.map((z) => z.slice()); a[i] = [pick(Q), Math.round(Math.pow(Math.random(), 1.1 - 0.1 * it.r) * 100) / 100]; setA48(it, a); if (SAVE.its[it.id]) SAVE.its[it.id].a = a; else { SAVE.efs = SAVE.efs || {}; SAVE.efs[it.id] = a; } gsSaved(); return true; }
// ---- the sum of what is worn: values by key, which ways are alive
const PWAY = { burn: 'ates', cold: 'buz', pois: 'zhr', bolt: 'yld' }, pwW48 = (P) => { let w = 0; for (const k in P.e || {}) w += EFN[k].w * 0.9; if (P.m) w += P.m[1] / 16; for (const x of P.x || []) w += PWAY[x[3]] || !x[4] ? 0.6 : 0.9; return Math.min(2.4, w); };   // what a unique power weighs in the number of the hero
function efSum(on) {
  const af = {}, yl = {}, act = {}; for (const s in on) { const it = on[s]; for (const [k, q] of it.a || []) { if (!EFN[k]) continue; af[k] = Math.min(EFN[k].c, (af[k] || 0) + efV(k, q, it.r)); yl[EFN[k].y] = (yl[EFN[k].y] || 0) + 1; if (EFN[k].k === 's') act[EFN[k].y] = true; } }
  let pwW = 0; for (const s in on) { const P = PW[on[s].id]; if (!P) continue; for (const k in P.e || {}) { af[k] = Math.min(EFN[k].c, (af[k] || 0) + P.e[k]); if (EFN[k].k === 's') act[EFN[k].y] = true; } for (const x of P.x || []) if (PWAY[x[3]]) act[PWAY[x[3]]] = true; pwW += pwW48(P); }
  if (treeRank('m5')) act.zhr = true; if (treeRank('w4')) act.yld = true; let w = pwW; for (const s in on) for (const [k, q] of on[s].a || []) if (EFN[k]) w += EFN[k].w * (0.6 + 0.4 * q) * (1 + 0.1 * on[s].r) * (EFN[k].k === 's' || act[EFN[k].y] ? 1 : 0.2); return { af, yl, act, w };
}
const efLive = (k, S) => EFN[k].k === 's' || !!((S || gsNow()).act || {})[EFN[k].y];
// ---- in the fight
const F48 = { gz: [], n: 0, pk: 0, ocT: 0, sadT: 0, bT: 0 };
const burn48 = () => FB.hp > 0 && (GFT.dot || []).some((q) => q.c === '#ffa04a'), pois48 = () => (GFT.dot || []).filter((q) => q.c === '#b0e06a').length, cold48 = () => GFT.cold > 0;
function setBurn48(k) { GFT.dot.push({ n: 4, t: 0.45, v: FH.S.atk * 0.17 * (k || 1), c: '#ffa04a' }); fxBoom(FB.x, FB.z, 0.8, 'fire', 0.4); }
function setPois48(k) { const n = pois48(), d = (GFT.S.af || {}).derin || 0; if (n >= 5) return; GFT.dot.push({ n: 6, t: 0.5, v: FH.S.atk * 0.11 * (k || 1) * (1 + n * d / 100), c: '#b0e06a' }); }
function setCold48(t) { if (!(GFT.cold > 0)) { fgNum(FB.x, 2.4, FB.z, 'Dondu', '#a8e8ff', 0.85); fxBoom(FB.x, FB.z, 1.2, 'ice', 0.4); } GFT.cold = Math.max(GFT.cold || 0, t); }
function bolt48(k, again) { const f = GFT.S.af || {}; bolt(FB.x + rnd(-0.6, 0.6), FB.z + rnd(-0.6, 0.6), 'bolt'); sfx('crack'); fgChip(FH.S.atk * k, '#c0d0ff'); if (f.firtof) FH.rage = Math.min(100, FH.rage + f.firtof); if (!again && f.zincir && Math.random() * 100 < f.zincir) { F48.ch = 0.16; F48.chK = k * 0.7; } }
function gsProc(d, x, y, z) {
  const S = GFT.S; if (!S || FB.hp <= 0) return; const e = S.ef, f = S.af || {}, R = () => Math.random() * 100, h = FH; F48.n++;
  if (f.yakma && R() < f.yakma) setBurn48(1);
  if ((f.zehir || treeRank('m5')) && R() < (f.zehir || 0) + 18 * treeRank('m5')) setPois48(1);
  if ((f.yildirim || treeRank('w4')) && R() < (f.yildirim || 0) + 14 * treeRank('w4')) bolt48(0.75);
  if (f.yuklu && F48.n % 7 === 0) bolt48(f.yuklu / 100);
  if (f.patkor && burn48() && ++F48.pk % 5 === 0) { fxBoom(x, z, 2.2, 'fire', 0.7); fgChip(h.S.atk * f.patkor / 100, '#ffc05a'); sfx('thud'); fgShake(3); }
  if (f.sersem && R() < 22 && FB.brk <= 0 && !FB.noStg) FB.stg += f.sersem;
  if (f.donma && R() < f.donma) setCold48(1.6);
  if (f.panz && pois48()) h.hp = Math.min(h.max, h.hp + h.max * f.panz / 100);
  if (e.altin && R() < 12) { SAVE.coins = Math.floor(SAVE.coins) + 3 * e.altin; fxSpark(x, y, z, 5, 0xffd23a, 0xfff0a0, 5, 0.12); }
  pwFire('hit');
}
function afMul(o) { const f = GFT.S && GFT.S.af; if (!f || !FH) return 1; let k = 0; const h = FH; if (f.korlu && burn48()) k += f.korlu; if (f.agu && pois48()) k += f.agu; if (f.kanborc && h.hp < h.max * 0.5) k += f.kanborc; if (f.sonkan && FB.hp < FB.max * 0.3) k += f.sonkan; if (f.oc && F48.ocT > 0) k += f.oc; if (f.ayazk && o && o.sk && cold48()) k += f.ayazk; if (f.buzkir && cold48() && Math.random() * 100 < f.buzkir) k += 100 * Math.max(0, FH.S.critD - 1); return (1 + k / 100) * pwMul48(); }
const _gsFightStart__v48 = gsFightStart;
gsFightStart = function () { _gsFightStart__v48(); Object.assign(F48, { gz: [], n: 0, pk: 0, ocT: 0, sadT: 0, ch: 0, as0: 0 }); PX48.n = {}; PX48.t = {}; PX48.q.length = 0; const f = GFT.S.af || {}; if (f.kalkan) FH.shield = Math.round(FH.max * f.kalkan / 100); };
const _gsFightTick__v48 = gsFightTick;
gsFightTick = function (dt) {
  _gsFightTick__v48(dt); pwTick48(dt); const F = F48, f = GFT.S && GFT.S.af || {}, h = FH; if (F.ocT > 0) F.ocT -= dt; if (F.ch > 0 && (F.ch -= dt) <= 0 && FB.hp > 0) bolt48(F.chK, true);
  if (F.sadT > 0) { F.sadT -= dt; if (!F.as0) { F.as0 = h.S.atkS; h.S.atkS *= 1 + (f.simsad || 0) / 100; } if (F.sadT <= 0) { h.S.atkS = F.as0; F.as0 = 0; } }
  for (let i = F.gz.length - 1; i >= 0; i--) { const g = F.gz[i]; g.t -= dt; g.a -= dt; if (g.t <= 0) { F.gz.splice(i, 1); continue; } if (g.a > 0) continue; g.a = 0.42; fxBoom(g.x + rnd(-0.4, 0.4), g.z + rnd(-0.4, 0.4), 0.9, g.k, 0.45); if (FB.hp > 0 && FB.vis && FB.oy < 2 && D2(g.x, g.z, FB.x, FB.z) < FB.r + 1.7) { fgChip(h.S.atk * g.v, g.k === 'fire' ? '#ffa04a' : '#b0e06a'); if (!g.on) { g.on = true; if (g.k === 'fire') setBurn48(0.7); else setPois48(0.8); } } for (const q of FG.mins.slice()) if (!q.dead && q.hp > 0 && D2(g.x, g.z, q.x, q.z) < 1.8) fgHurtMin(q, g.v, false); }
};
const _fgRoll__v48 = fgRoll;
fgRoll = function () { _fgRoll__v48(); const f = GFT.S && GFT.S.af; if (!f) return; const h = FH; pwFire('roll'); if (f.korad) F48.gz.push({ x: h.x, z: h.z, t: 2.4, a: 0, k: 'fire', v: f.korad / 100 }); if (f.sis) F48.gz.push({ x: h.x, z: h.z, t: 2.8, a: 0.1, k: 'poison', v: f.sis / 100 }); if (f.simsad) { F48.sadT = 2; fxSpark(h.x, 0.8, h.z, 8, 0xffffff, 0xc4b2ff, 6, 0.12); } while (F48.gz.length > 6) F48.gz.shift(); };
const _fgPerfect__v48 = fgPerfect;
fgPerfect = function () { _fgPerfect__v48(); const f = GFT.S && GFT.S.af; if (f && f.donan && FB.hp > 0) setCold48(f.donan); if (f) pwFire('perfect'); };
const _fgHit__v48 = fgHit;
fgHit = function (m, o) { const f = GFT.S && GFT.S.af || {}, a = f.alevkab && burn48(), h0 = FH.hp, r = _fgHit__v48(a ? m * (1 - f.alevkab / 100) : m, o); if (r && !(o && o.dot)) { pwFire('hurt'); if (f.oc) F48.ocT = 5; if (f.alevkab && FB.hp > 0) setBurn48(0.8); if (f.buzzrh && Math.random() * 100 < f.buzzrh) setCold48(1.8); } return r; };
const _fgHurtMin__v48 = fgHurtMin;
fgHurtMin = function (q, m, big) { const f = GFT.S && GFT.S.af || {}, d0 = q.dead; _fgHurtMin__v48(q, f.avci ? m * (1 + f.avci / 100) : m, big); if (q.dead && !d0 && f.tazekan) { FH.hp = Math.min(FH.max, FH.hp + FH.max * f.tazekan / 100); fgNum(FH.x, 2.2, FH.z, '+' + Math.round(FH.max * f.tazekan / 100), '#8fe07a', 0.8); } };
// ---- on the road
const _eqCalc__v48 = eqCalc;
eqCalc = function () { const on = {}; for (const s of SLOTS) { const it = eqItem(s.k); if (it) on[s.k] = it; } EQS.af = {}; _eqCalc__v48(); EQS.af = efSum(on).af; if (EQS.af.uzun) { EQS.pu += EQS.af.uzun; applyUpgrades(); } return EQS; };
const RN48 = { roll: 0 };
const _eqTick__v48 = eqTick;
eqTick = function (dt) {
  _eqTick__v48(dt); const f = EQS.af || {}, rl = PL.roll > 0; if (rl && !RN48.roll && (f.korad || f.sis) && STATE === 'run') { let b = null, z = 1e9; for (const o of OBS) { if (o.gone || o.lane !== PL.lane || !/^mn_/.test(o.kind)) continue; const a = o.z1 - dist; if (a > 2 && a < 20 && a < z && !STK.pend.some((p) => p.o === o)) { z = a; b = o; } } if (b) { STK.pend.push({ o: b, t: 0.12, perf: false }); sparks(laneX(b.lane), 0.8, b.z1, 14, f.korad ? FIRE_C : [0xb0e06a, 0x6a9a2a, 0xe0ffa0], 3, 0.6, 0.09, 1); } } RN48.roll = rl;
};
const _nearMiss__v48 = nearMiss;
nearMiss = function () { const c = nearCd; _nearMiss__v48(); if (nearCd === c) return; const f = EQS.af || {}; if (f.kilpay) { coinsRun += Math.round(f.kilpay); HP.v = Math.min(HP.max, HP.v + 2); sparks(PL.x, PL.y + 1.4, dist, 8, [0xffd23a, 0xffe98a], 3, 0.4, 0.07, 1); } if (f.cekim && !(ACTIVE.magnet > f.cekim)) ACTIVE.magnet = f.cekim; };
