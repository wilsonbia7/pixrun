/* ===== v23a · ÇEVRİMİÇİ: the game's first server. A Supabase project keeps the players' profiles and runs; the game talks to it
   with plain fetch (no library). Every player gets an anonymous account the first time the game goes online (no e-mail, no
   password: Supabase's anonymous sign-in), kept in SAVE.net (the access token, the refresh token, the account id). The database
   lets anyone read and each player write only his own rows (row level security; the SQL is in docs/SUPABASE.md).
   A finished endless run is put in a queue (SAVE.net.q) and sent when the game is online; a run is sent only if it was clean: no
   cheat-menu power (immortality, endless health, speed, start distance, weak bosses) on at any moment of it, and no test revive.
   SIRALAMA (a menu page): this week's best (weeks start on Monday, Istanbul time), all time, and KUPALAR (the first three of every
   finished week: gold, silver, bronze, worked out by the database itself). Tapping a row opens that player's card: his hero,
   his best, his trophies and the numbers his game sent with his profile (runs, road, bosses, chests, level, races).
   The publishable key below is public by design (it is in every copy of the game); the secret key is never in the game.
   ASSET SLOT (trophy cups): netCup() ===== */
const NET = {
  url: 'https://xgcowqkxdzjkbgaioval.supabase.co', key: 'sb_publishable_cmVRWp0DmxwBp8ccNLLeEA_OfwuJvPX',
  busy: 0, err: '', ui: false, tab: 0, data: [null, null, null], at: [0, 0, 0], card: null, cardId: '', msg: '', msgT: 0,
  profT: 0, flushing: false, runBad: false, runRev: 0, off: false
};
// a copy served from this machine (the tests) never talks to the server unless asked with ?net=1
try { NET.off = /^(127\.|localhost$|$)/.test(location.hostname) && !/[?&]net=1/.test(location.search); } catch (e) { NET.off = true; }
// the claude.ai preview runs in a frame that may not reach other hosts: say so instead of trying
try { NET.frame = /claudeusercontent|claude\.ai|claudemcpcontent/.test(location.hostname); if (NET.frame) NET.off = true; } catch (e) { /* keep */ }
function netOffText() { return NET.frame ? 'ÇEVRİMİÇİ: UYGULAMADA VE SİTEDE' : 'ÇEVRİMDIŞI'; }
SAVE.net = Object.assign({ uid: '', at: '', rt: '', exp: 0, q: [] }, SAVE.net || {});
if (!Array.isArray(SAVE.net.q)) SAVE.net.q = [];
const NET_TABS = ['HAFTA', 'TÜMÜ', 'KUPALAR'];

/* ---- the plumbing: a fetch with a time limit, the anonymous account and its refresh ---- */
function netFetch(path, opt = {}, ms = 9000) {
  if (NET.off) return Promise.resolve({ ok: false, status: 0, j: null });
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const t = setTimeout(() => { if (ac) ac.abort(); }, ms);
  const h = Object.assign({ apikey: NET.key, 'Content-Type': 'application/json' }, opt.headers || {});
  return fetch(NET.url + path, Object.assign({}, opt, { headers: h, signal: ac ? ac.signal : undefined }))
    .then(async (r) => { clearTimeout(t); let j = null; try { const s = await r.text(); j = s ? JSON.parse(s) : null; } catch (e) { j = null; } return { ok: r.ok, status: r.status, j }; },
      (e) => { clearTimeout(t); return { ok: false, status: 0, j: null }; });
}
function netKeep(j) {
  if (!j || !j.access_token) return false;
  SAVE.net.at = j.access_token; SAVE.net.rt = j.refresh_token || SAVE.net.rt;
  SAVE.net.exp = Math.floor(Date.now() / 1000) + (j.expires_in || 3600);
  if (j.user && j.user.id) SAVE.net.uid = j.user.id;
  writeSave(); return true;
}
let NET_AUTH = null;
function netAuth() {
  if (SAVE.net.at && SAVE.net.exp > Date.now() / 1000 + 60) return Promise.resolve(SAVE.net.at);
  if (NET_AUTH) return NET_AUTH;
  NET_AUTH = (async () => {
    if (SAVE.net.rt) {
      const r = await netFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: SAVE.net.rt }) });
      if (r.ok && netKeep(r.j)) return SAVE.net.at;
      if (r.status === 0) return null;   // offline: keep the account for later
    }
    const r = await netFetch('/auth/v1/signup', { method: 'POST', body: '{}' });
    if (r.ok && netKeep(r.j)) { NET.profT = 0; return SAVE.net.at; }
    return null;
  })().finally(() => { NET_AUTH = null; });
  return NET_AUTH;
}
async function netReq(path, opt = {}) {
  const at = await netAuth(); if (!at) return { ok: false, status: 0, j: null };
  const o = Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + at }, opt.headers || {}) });
  return netFetch(path, o);
}

/* ---- my profile: the name, the hero and the numbers, sent at most every two minutes ---- */
function netName() { return (ghName() || 'YOLCU').slice(0, 16); }
function netHero() { return (CHARS[SAVE.char || 0] && CHARS[SAVE.char || 0].name) || ''; }
function netStats() {
  const st = SAVE.st || {}, v = lvOf(SAVE.xp || 0);
  return { runs: st.runs || SAVE.runs || 0, road: Math.floor(st.dist || 0), best: Math.floor(SAVE.bestDist || 0), score: SAVE.best || 0,
    boss: st.boss || 0, chests: SAVE.chests || 0, lv: v.L, ach: (SAVE.ach || []).length, ghW: SAVE.ghW || 0, ghN: SAVE.ghN || 0,
    lvW: SAVE.lvW || 0, lvN: SAVE.lvN || 0, ch: SAVE.char || 0 };
}
async function netProfile(force) {
  if (!force && Date.now() - NET.profT < 120000) return true;
  if (!(await netAuth())) return false;
  const r = await netReq('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ id: SAVE.net.uid, name: netName(), hero: netHero(), stats: netStats(), updated_at: new Date().toISOString() }) });
  if (r.ok) NET.profT = Date.now();
  return r.ok;
}

/* ---- the runs: queued at the end of a clean run, sent when there is a connection ---- */
function netCheatOn() { const c = SAVE.cheat || {}; return !!(c.god || c.inf || c.fast || c.km || c.boss || GOD); }
function netQueue(mode) {
  if (NET.runBad || NET.runRev > 0 || dist < 30) return;
  SAVE.net.q.push({ mode, dist: Math.floor(dist), score: Math.floor(score), hero: netHero(), seed: RUN8.seed >>> 0, t: Date.now() });
  if (SAVE.net.q.length > 30) SAVE.net.q.splice(0, SAVE.net.q.length - 30);
  writeSave(); netFlush();
}
async function netFlush() {
  if (NET.flushing || !SAVE.net.q.length) return;
  NET.flushing = true;
  try {
    if (!(await netProfile(false))) return;
    while (SAVE.net.q.length) {
      const q = SAVE.net.q[0];
      const r = await netReq('/rest/v1/runs', { method: 'POST', headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ mode: q.mode, dist: q.dist, score: q.score, hero: q.hero, seed: q.seed, created_at: new Date(q.t).toISOString() }) });
      if (!r.ok && r.status === 0) break;   // offline: try again later
      SAVE.net.q.shift(); writeSave();       // sent, or refused for good (a broken row must not block the queue)
      if (r.ok) NET.at = [0, 0, 0];          // the boards are stale now
    }
  } finally { NET.flushing = false; }
}

/* ---- the boards ---- */
function netClean(s) { return String(s || '').toLocaleUpperCase('tr').replace(/[^A-ZÇĞİÖŞÜ0-9 .-]/g, '').trim().slice(0, 14) || 'YOLCU'; }
async function netLoad(tab, force) {
  if (!force && NET.data[tab] && Date.now() - NET.at[tab] < 60000) return;
  NET.busy++; NET.err = '';
  try {
    if (!(await netAuth())) { NET.err = NET.off ? netOffText() : 'BAĞLANILAMADI'; return; }
    netProfile(false); netFlush();
    if (tab < 2) {
      const r = await netReq('/rest/v1/' + (tab ? 'lb_all' : 'lb_week') + '?select=user_id,name,hero,best&order=best.desc&limit=50');
      if (!r.ok || !Array.isArray(r.j)) { NET.err = 'BAĞLANILAMADI'; return; }
      NET.data[tab] = r.j.map((o) => ({ id: o.user_id, name: netClean(o.name), hero: o.hero || '', v: o.best || 0 }));
    } else {
      const r = await netReq('/rest/v1/trophies?select=user_id,gold,silver,bronze&order=gold.desc,silver.desc,bronze.desc&limit=50');
      if (!r.ok || !Array.isArray(r.j)) { NET.err = 'BAĞLANILAMADI'; return; }
      const ids = r.j.map((o) => o.user_id), names = {};
      if (ids.length) {
        const p = await netReq('/rest/v1/profiles?select=id,name,hero&id=in.(' + ids.join(',') + ')');
        if (p.ok && Array.isArray(p.j)) for (const o of p.j) names[o.id] = o;
      }
      NET.data[2] = r.j.map((o) => ({ id: o.user_id, name: netClean(names[o.user_id] && names[o.user_id].name), hero: (names[o.user_id] && names[o.user_id].hero) || '', g: o.gold || 0, s: o.silver || 0, b: o.bronze || 0 }));
    }
    NET.at[tab] = Date.now();
  } finally { NET.busy--; }
}
async function netOpenCard(id) {
  NET.cardId = id; NET.card = { load: true };
  const [p, t] = await Promise.all([netReq('/rest/v1/profiles?select=name,hero,stats&id=eq.' + id), netReq('/rest/v1/trophies?select=gold,silver,bronze&user_id=eq.' + id)]);
  if (NET.cardId !== id) return;
  if (!p.ok || !Array.isArray(p.j) || !p.j.length) { NET.card = { err: true }; return; }
  const o = p.j[0], tr = (t.ok && Array.isArray(t.j) && t.j[0]) || {};
  NET.card = { name: netClean(o.name), hero: o.hero || '', st: o.stats || {}, g: tr.gold || 0, s: tr.silver || 0, b: tr.bronze || 0, me: id === SAVE.net.uid };
}
function netOpen() { NET.ui = true; NET.card = null; netLoad(NET.tab, false); }

/* ---- the page ---- */
function netCup(x, y, c) {   // a small cup: c = 9 gold, 15 silver, 12 bronze
  const tone = c === 'g' ? 9 : c === 's' ? 15 : 3;
  R(ctx, x, y, 9, 2, tone); R(ctx, x + 1, y + 2, 7, 3, tone); R(ctx, x + 2, y + 5, 5, 1, tone); R(ctx, x + 4, y + 6, 1, 2, tone); R(ctx, x + 2, y + 8, 5, 2, tone);
  R(ctx, x - 1, y + 1, 1, 3, tone); R(ctx, x + 9, y + 1, 1, 3, tone); R(ctx, x + 2, y + 1, 1, 2, 7);
}
function drawNetPage() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'netNone' });
  dim();
  const w = Math.min(W - 16, 320), x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.06), h = Math.min(H - y - 16, 560);
  panel(x, y, w, h);
  drawText('SIRALAMA', W / 2, y + 12, 9, 2, 'center', 8);
  const tw = Math.floor((w - 28) / 3);
  NET_TABS.forEach((t, i) => {
    const bx = x + 10 + i * (tw + 4), by = y + 36, on = NET.tab === i;
    R(ctx, bx, by, tw, 22, 8); R(ctx, bx + 1, by + 1, tw - 2, 20, on ? 10 : 18);
    drawText(t, bx + tw / 2, by + 7, on ? 7 : 15, 1, 'center');
    BTNS.push({ x: bx, y: by, w: tw, h: 22, id: 'netTab' + i });
  });
  const ly = y + 66, lh = h - 66 - 50, rh = 22, rows = NET.data[NET.tab] || [];
  R(ctx, x + 10, ly, w - 20, lh, 18); R(ctx, x + 11, ly + 1, w - 22, lh - 2, 14);
  if (NET.card) { drawNetCard(x + 10, ly, w - 20, lh); }
  else if (!NET.data[NET.tab]) drawText(NET.off ? netOffText() : NET.err || (NET.busy ? 'BAĞLANIYOR...' : ''), W / 2, ly + lh / 2 - 4, NET.err || NET.off ? 12 : 15, 1, 'center');
  else if (!rows.length) {
    drawText(NET.tab === 2 ? 'HENÜZ KUPA YOK' : 'HENÜZ KOŞU YOK', W / 2, ly + lh / 2 - 12, 15, 1, 'center');
    drawText(NET.tab === 2 ? 'HER HAFTANIN İLK ÜÇÜ KUPA ALIR' : 'İLK KOŞAN SEN OL', W / 2, ly + lh / 2 + 2, 15, 1, 'center');
  } else {
    const n = Math.min(rows.length, Math.floor((lh - 8) / rh));
    let mine = -1;
    for (let i = 0; i < rows.length; i++) if (rows[i].id === SAVE.net.uid) { mine = i; break; }
    for (let i = 0; i < n; i++) {
      // the last line shows me if I am further down
      const k = i === n - 1 && mine >= n ? mine : i, o = rows[k], ry = ly + 4 + i * rh, me = o.id === SAVE.net.uid;
      if (me) { R(ctx, x + 12, ry, w - 24, rh - 2, 17); }
      const rk = k + 1, rc = NET.tab < 2 && rk <= 3 ? [9, 15, 3][rk - 1] : 15;
      drawText(rk + '.', x + 30, ry + 7, rc, 1, 'right');
      drawText(o.name, x + 36, ry + 3, me ? 7 : 15, 1, 'left');
      drawText(String(o.hero).slice(0, 18), x + 36, ry + 12, 4, 1, 'left');
      if (NET.tab < 2) drawText(fmtKm(o.v), x + w - 18, ry + 7, rk <= 3 ? 9 : 11, 1, 'right');
      else {
        let cx = x + w - 18;
        for (const [c, v] of [['b', o.b], ['s', o.s], ['g', o.g]]) { const t = String(v); cx -= textW(t, 1); drawText(t, cx, ry + 7, 15, 1, 'left'); cx -= 13; netCup(cx, ry + 5, c); cx -= 8; }
      }
      BTNS.push({ x: x + 12, y: ry, w: w - 24, h: rh - 2, id: 'netRow' + k });
    }
  }
  const by = y + h - 42, bw = Math.floor((w - 30) / 2);
  if (NET.card) button('LİSTEYE DÖN', x + 10, by, w - 20, 30, 'netCardBack', true);
  else { button('YENİLE', x + 10, by, bw, 30, 'netReload', false); button('GERİ', x + 20 + bw, by, bw, 30, 'netBack', true); }
  if (NET.msgT > 0) drawText(NET.msg, W / 2, by - 14, 13, 1, 'center', 8);
  else if (SAVE.net.q.length) drawText('GÖNDERİLMEYİ BEKLEYEN KOŞU: ' + SAVE.net.q.length, W / 2, by - 14, 4, 1, 'center');
}
function drawNetCard(x, y, w, h) {
  const c = NET.card;
  if (c.load) { drawText('YÜKLENİYOR...', x + w / 2, y + h / 2 - 4, 15, 1, 'center'); return; }
  if (c.err) { drawText('PROFİL BULUNAMADI', x + w / 2, y + h / 2 - 4, 12, 1, 'center'); return; }
  drawText(c.name, x + w / 2, y + 12, c.me ? 9 : 7, 2, 'center', 8);
  drawText(c.hero, x + w / 2, y + 32, 15, 1, 'center');
  // the cups
  let cx = x + w / 2 - 66;
  for (const [k, v, t] of [['g', c.g, 'ALTIN'], ['s', c.s, 'GÜMÜŞ'], ['b', c.b, 'BRONZ']]) {
    netCup(cx + 18, y + 50, k); drawText(String(v), cx + 34, y + 51, 7, 1, 'left'); drawText(t, cx + 22, y + 64, 4, 1, 'center'); cx += 48;
  }
  const s = c.st || {}, rows = [
    ['EN UZUN', fmtKm(s.best || 0)], ['EN İYİ PUAN', fmtInt(s.score || 0)], ['TOPLAM YOL', fmtKm(s.road || 0)],
    ['KOŞU', fmtInt(s.runs || 0)], ['PATRON', fmtInt(s.boss || 0)], ['SANDIK', fmtInt(s.chests || 0)],
    ['SEVİYE', fmtInt(s.lv || 1)], ['BAŞARIM', fmtInt(s.ach || 0)], ['YARIŞ', fmtInt((s.ghW || 0) + (s.lvW || 0)) + '/' + fmtInt((s.ghN || 0) + (s.lvN || 0))]
  ];
  const cw = Math.floor((w - 12) / 3);
  rows.forEach(([a, b], i) => {
    const bx = x + 6 + (i % 3) * cw, by = y + 82 + Math.floor(i / 3) * 32;
    R(ctx, bx + 2, by, cw - 4, 28, 8); R(ctx, bx + 3, by + 1, cw - 6, 26, 18);
    drawText(a, bx + cw / 2, by + 5, 4, 1, 'center'); drawText(b, bx + cw / 2, by + 15, 9, 1, 'center');
  });
  if (c.me) drawText('BU SENSİN', x + w / 2, y + 184, 13, 1, 'center');
}
// the menu button (left column, sixth row)
MSL_POS.lb = [0, 5];
function drawNetBtn() {
  const { w, h, x, y } = msl('lb');
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  netCup(x + 8, y + 7, 'g');
  drawText('SIRALAMA', x + 24, y + 8, 9, 1, 'left');
  if (SAVE.net.q.length) { R(ctx, x + w - 10, y + 5, 4, 4, 12); }
  BTNS.push({ x, y, w, h, id: 'netOpen' });
}
function netButton(id) {
  if (id === 'netNone') return true;
  if (id === 'netOpen') { sfx('click'); netOpen(); return true; }
  if (id === 'netBack') { sfx('click'); NET.ui = false; return true; }
  if (id === 'netReload') { sfx('click'); NET.data[NET.tab] = null; netLoad(NET.tab, true); return true; }
  if (id === 'netCardBack') { sfx('click'); NET.card = null; NET.cardId = ''; return true; }
  if (id.startsWith('netTab')) { sfx('tab'); NET.tab = +id.slice(6); NET.card = null; netLoad(NET.tab, false); return true; }
  if (id.startsWith('netRow')) { const o = (NET.data[NET.tab] || [])[+id.slice(6)]; if (o) { sfx('click'); netOpenCard(o.id); } return true; }
  return false;
}
function menuPlain() {
  return !ENC.open && !CRE.open && !CHO.on && !TRUI.open && !PRUI.open && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open && !PTUI.open && !RACE.ui && !NET.ui && !LIVE.ui && !CHT.open && !(typeof DEVI !== 'undefined' && DEVI.open);
}
function drawMenu() {
  if (NET.ui) { drawMenu__v30(); drawNetPage(); return; }
  drawMenu__v30();
  if (menuPlain()) drawNetBtn();
}
// the cheat menu's five taps on the title must not catch taps on this page (the tabs lie over the title)
function chtBare() { return chtBare__v30() && !NET.ui && !LIVE.ui; }
function onButton(id) { if (id.startsWith('net') && netButton(id)) return; onButton__v30(id); }
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (NET.ui) { if (NET.card) { NET.card = null; return true; } NET.ui = false; return true; } return mb(); }; }

/* ---- the run's cleanliness and the queue ---- */
function startRun() { startRun__v30(); NET.runBad = netCheatOn(); NET.runRev = 0; }
function doRevive() { const s = STATE; doRevive__v30(); if (s !== STATE && SAVE.testRev) NET.runRev++; }
function finishRun() {
  const endless = !stOn();
  if (STATE === 'run' || STATE === 'revive' || STATE === 'dying') { if (netCheatOn()) NET.runBad = true; }
  finishRun__v30();
  if (endless) netQueue('run');
}
function update(dt) { update__v30(dt); if (STATE === 'run' && !NET.runBad && netCheatOn()) NET.runBad = true; if (NET.msgT > 0) NET.msgT -= dt; }
// try the queue once at start and whenever the page comes back online
setTimeout(() => { netFlush(); }, 4000);
window.addEventListener('online', () => netFlush());
window.__net = NET;
