/* ===== v23b · CANLI YARIŞ: two to four friends run the same road at the same moment. One opens a room (a four-digit code,
   shared as a link https://wilsonbia7.github.io/pixrun/#canli=<code> or told), the others join it; the one who opened it starts
   the race. Supabase Realtime carries the messages (a plain WebSocket, the Phoenix protocol, a broadcast channel per room;
   nothing is stored): 'hi' (who is in the room, every 2 s), 'go' (the seed, the run event, who races, a 3.5 s countdown),
   'p' (my place three times a second: run time, metres, side, height, score), 'end' (I stopped), 'pen' (how far my rune
   stones have pushed a rival back) and 'bye'.
   Everyone runs the road built from the same seed, like the ghost race (V16-A). The rivals run beside you as pale ghosts, at
   the place they reached at the same moment of their run; when news is late a ghost goes on at its last speed for at most
   1.5 s. The rune stones (V18-B) aim at the rival in the lead; the metres they cost him are sent to everyone and come off his
   result. The race boss comes at the same places for all. Whoever stops furthest (less what was taken from him) wins; a
   rival not heard of for 12 s counts as stopped where he was. A pause does not stop the others.
   After the race everyone is back in the room with the result, and the host can start the next one.
   ASSET SLOT (live ghosts): the ghost of V16-A, one per rival ===== */
const LIVE = {
  ui: false, st: 'off', ws: null, code: '', me: '', host: '', hostSeen: 0, peers: {}, seed: 0, ev: '', goAt: 0, ref: 0,
  hbT: 0, sendT: 0, hiT: 0, penT: 0, focusT: 0, focus: '', msg: '', msgT: 0, res: null, myEnd: null, myPens: {}, myPenSeen: 0,
  joined: false, kp: '', kpOn: false, endN: 0, endT: 0, ids: [], tries: 0, bye: false, final: false
};
LIVE.me = (MR0() * 2176782336 | 0).toString(36) + Date.now().toString(36).slice(-3);
Object.assign(SAVE, { lvW: SAVE.lvW || 0, lvN: SAVE.lvN || 0 });
const LVR_DT = 0.33, LVR_LOST = 12000, LVR_COUNT = 3500, LVR_MAX = 4;
function lvUrl() { return NET.url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + NET.key + '&vsn=1.0.0'; }
function lvSay(m) { LIVE.msg = m; LIVE.msgT = 2.8; }
function lvTopic() { return 'realtime:pxr-' + LIVE.code; }
function lvRaw(o) { try { if (LIVE.ws && LIVE.ws.readyState === 1) { LIVE.ws.send(JSON.stringify(o)); return true; } } catch (e) { /* closed */ } return false; }
function lvSend(k, o) {
  if (!LIVE.joined) return false;
  return lvRaw({ topic: lvTopic(), event: 'broadcast', payload: { type: 'broadcast', event: 'm', payload: Object.assign({ k, id: LIVE.me }, o || {}) }, ref: String(++LIVE.ref) });
}
function lvInRace() { return LIVE.st === 'run' && RACE.on && !stOn(); }

/* ---- the room: connect, join, keep alive, come back after a drop ---- */
function lvConnect(code, host) {
  if (NET.off) { lvSay(netOffText()); return; }
  lvClose();
  Object.assign(LIVE, { code, st: 'conn', host: host ? LIVE.me : '', hostSeen: performance.now(), peers: {}, res: null, joined: false, bye: false, tries: 0, final: false });
  lvOpen();
}
function lvOpen() {
  let ws;
  try { ws = new WebSocket(lvUrl()); } catch (e) { lvSay('BAĞLANILAMADI'); LIVE.st = 'off'; return; }
  LIVE.ws = ws; LIVE.joined = false;
  const jref = String(++LIVE.ref);
  ws.onopen = () => { lvRaw({ topic: lvTopic(), event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: false } }, ref: jref }); };
  ws.onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch (er) { return; }
    if (m.event === 'phx_reply' && m.ref === jref) {
      if (m.payload && m.payload.status === 'ok') { LIVE.joined = true; LIVE.tries = 0; if (LIVE.st === 'conn') LIVE.st = 'lobby'; lvHi(); }
      else { lvSay('ODAYA GİRİLEMEDİ'); }
      return;
    }
    if (m.event === 'broadcast' && m.payload && m.payload.payload) lvOn(m.payload.payload);
  };
  ws.onclose = () => {
    if (LIVE.ws !== ws) return;
    LIVE.joined = false; LIVE.ws = null;
    if (LIVE.bye || LIVE.st === 'off') return;
    if (++LIVE.tries > 20) { lvSay('BAĞLANTI KOPTU'); LIVE.st = 'off'; return; }
    lvSay('BAĞLANTI KOPTU, YENİDEN...');
    setTimeout(() => { if (!LIVE.bye && LIVE.st !== 'off' && !LIVE.ws) lvOpen(); }, 1500);
  };
  ws.onerror = () => { /* onclose follows */ };
}
function lvClose() {
  if (LIVE.ws) { const ws = LIVE.ws; LIVE.ws = null; try { ws.close(); } catch (e) { /* gone */ } }
  LIVE.joined = false;
  for (const id in LIVE.peers) lvDropGhost(LIVE.peers[id]);
}
function lvLeave() {
  lvSend('bye'); LIVE.bye = true; lvClose();
  Object.assign(LIVE, { st: 'off', code: '', peers: {}, host: '', res: null, ids: [], final: false });
}
function lvHi() {
  lvSend('hi', { name: ghName(), ch: SAVE.char || 0, hero: netHero(), host: LIVE.host === LIVE.me, busy: STATE !== 'menu' || LIVE.st === 'run' || LIVE.st === 'count' });
}
function lvPeer(id) {
  return LIVE.peers[id] || (LIVE.peers[id] = { id, name: 'RAKİP', ch: 0, hero: '', seen: 0, busy: false, g: null, R: null, pens: {}, myPen: 0, left: false });
}
function lvOn(m) {
  if (!m || !m.id || m.id === LIVE.me || typeof m.k !== 'string') return;
  const now = performance.now();
  if (m.k === 'bye') { const p = LIVE.peers[m.id]; if (p) { if (p.g) { p.left = true; p.g.ended = true; p.g.endRt = p.g.lrt; } else { lvDropGhost(p); delete LIVE.peers[m.id]; } } if (LIVE.host === m.id) LIVE.host = ''; return; }
  const p = lvPeer(m.id); p.seen = now;
  if (m.k === 'hi') {
    p.name = netClean(m.name); p.ch = (m.ch | 0) < CHARS.length ? m.ch | 0 : 0; p.hero = String(m.hero || '').slice(0, 24); p.busy = !!m.busy;
    if (m.host) {
      // two hosts (both opened the same code): the smaller id keeps it
      if (LIVE.host === LIVE.me && m.id > LIVE.me) return;
      LIVE.host = m.id; LIVE.hostSeen = now;
    }
    return;
  }
  if (m.k === 'go') { if (STATE === 'menu' && (LIVE.st === 'lobby' || LIVE.st === 'done') && Array.isArray(m.ids) && m.ids.indexOf(LIVE.me) >= 0) lvGo(m); return; }
  if (m.k === 'p') { if (p.g && LIVE.ids.indexOf(m.id) >= 0) lvFeed(p, m); return; }
  if (m.k === 'end') {
    if (p.g && LIVE.ids.indexOf(m.id) >= 0 && !p.g.ended) { p.g.ended = true; p.g.dist = Math.max(p.g.dist, +m.d || 0); p.g.endRt = +m.rt || p.g.lrt; p.g.score = +m.s || 0; if (lvInRace()) floatText(p.name + ' DURDU', W / 2, H * 0.36, 0.9, 1.4); }
    return;
  }
  if (m.k === 'pen') {
    const v = Math.max(0, Math.min(5000, +m.m || 0));
    if (m.to === LIVE.me) {
      const old = Object.values(LIVE.myPens).reduce((a, b) => a + b, 0);
      LIVE.myPens[m.id] = v;
      const nw = Object.values(LIVE.myPens).reduce((a, b) => a + b, 0);
      if (nw - LIVE.myPenSeen >= 3 && lvInRace()) { floatText(p.name + ' SENİ GERİ İTTİ  -' + fmtInt(nw - LIVE.myPenSeen) + ' M', W / 2, H * 0.4, 0.9, 1.6); LIVE.myPenSeen = nw; buzz(30); }
      if (nw < old) LIVE.myPenSeen = nw;
    } else if (LIVE.peers[m.to]) LIVE.peers[m.to].pens[m.id] = v;
  }
}
function lvIsHost() { return LIVE.host === LIVE.me; }
function lvRoomPeers() { const now = performance.now(); return Object.values(LIVE.peers).filter((p) => now - p.seen < 6500 && !p.left); }

/* ---- the start: the host draws the seed and the event; everyone counts down from the moment the word arrives ---- */
function lvPickEv() {
  let tot = 0; for (const e of RUN_EVENTS) tot += e.w;
  let r = MR0() * tot; for (const e of RUN_EVENTS) { r -= e.w; if (r <= 0) return e.k || ''; }
  return '';
}
function lvStart() {
  const ps = lvRoomPeers().filter((p) => !p.busy).slice(0, LVR_MAX - 1);
  if (!ps.length) { lvSay('EN AZ 2 OYUNCU GEREK'); sfx('deny'); return; }
  const m = { seed: (MR0() * 4294967296) >>> 0, ev: lvPickEv(), ids: [LIVE.me, ...ps.map((p) => p.id)], delay: LVR_COUNT };
  lvSend('go', m); lvGo(m);
}
function lvGo(m) {
  LIVE.seed = m.seed >>> 0; LIVE.ev = typeof m.ev === 'string' ? m.ev : ''; LIVE.ids = m.ids.slice(0, LVR_MAX).map(String);
  LIVE.myPens = {}; LIVE.myPenSeen = 0; LIVE.res = null; LIVE.myEnd = null; LIVE.final = false; LIVE.focus = '';
  for (const id of LIVE.ids) {
    if (id === LIVE.me) continue;
    const p = lvPeer(id);
    p.g = { live: true, seed: LIVE.seed, ev: LIVE.ev, ch: p.ch, name: p.name, D: [0, 0], X: [0, 0], Y: [0, 0], n: 2, dist: 0, ld: 0, lx: 0, ly: 0, lrt: 0, v: 0, ended: false, endRt: 0, score: 0 };
    p.pens = {}; p.myPen = 0; p.left = false; p.seen = performance.now();
  }
  LIVE.st = 'count'; LIVE.goAt = performance.now() + Math.max(500, Math.min(6000, m.delay | 0)); LIVE.ui = true;
  sfx('click');
}
function lvBegin() {
  const rivals = LIVE.ids.filter((id) => id !== LIVE.me && LIVE.peers[id] && LIVE.peers[id].g);
  if (!rivals.length) { LIVE.st = 'lobby'; lvSay('RAKİP KALMADI'); return; }
  LIVE.st = 'run'; LIVE.ui = false; LIVE.focus = rivals[0];
  RACE.g = LIVE.peers[rivals[0]].g; RACE.on = true; RACE.ui = false; RACE.res = null;
  LIVE.sendT = 0; LIVE.endN = 0;
  startRun();
  lvHi();
}

/* ---- the rivals' places: kept in half-second slots like a recorded ghost, so the ghost code can read them ---- */
function lvFeed(p, m) {
  const g = p.g, rt = +m.rt || 0, d = +m.d || 0, x = +m.x || 0, y = Math.max(0, +m.y || 0);
  if (rt < g.lrt) return;   // late news
  const i = Math.floor(rt / GH_DT);
  while (g.n <= i && g.n < 20000) {
    const ts = g.n * GH_DT, k = rt > g.lrt ? clamp((ts - g.lrt) / (rt - g.lrt), 0, 1) : 1;
    g.D.push(lerp(g.ld, d, k)); g.X.push(lerp(g.lx, x, k)); g.Y.push(lerp(g.ly, y, k)); g.n++;
  }
  if (rt - g.lrt > 0.05) g.v = clamp((d - g.ld) / (rt - g.lrt), 0, 80);
  g.ld = d; g.lx = x; g.ly = y; g.lrt = rt; g.dist = Math.max(g.dist, d); g.score = +m.s || g.score;
}
function ghAt(g, t) {
  if (!g.live) return ghAt__v31(g, t);
  if (g.ended && t >= g.endRt) return { d: g.dist, x: g.lx, y: 0, done: true };
  const f = t / GH_DT, i = Math.floor(f);
  if (i < g.n - 1) { const k = f - i; return { d: lerp(g.D[i], g.D[i + 1], k), x: lerp(g.X[i], g.X[i + 1], k), y: lerp(g.Y[i], g.Y[i + 1], k), done: false }; }
  const e = Math.min(1.5, Math.max(0, t - g.lrt));
  return { d: g.ld + g.v * e, x: g.lx, y: e < 0.4 ? g.ly : 0, done: false };
}

/* ---- the standings: metres reached less what the others' rune stones took ---- */
function lvPenOn(p) { let s = 0; for (const k in p.pens) s += p.pens[k]; return s + (p.myPen || 0); }
function lvStand() {
  const now = performance.now(), rows = [];
  let mp = 0; for (const k in LIVE.myPens) mp += LIVE.myPens[k];
  rows.push({ id: LIVE.me, name: ghName(), me: true, end: !!LIVE.myEnd, d: Math.max(0, (LIVE.myEnd ? LIVE.myEnd.d : dist) - mp) });
  for (const id of LIVE.ids) {
    if (id === LIVE.me) continue;
    const p = LIVE.peers[id]; if (!p || !p.g) continue;
    const lost = now - p.seen > LVR_LOST, end = p.g.ended || lost;
    rows.push({ id, name: p.name, me: false, end, d: Math.max(0, (p.g.ended ? p.g.dist : p.g.ld) - lvPenOn(p)), left: p.left || lost });
  }
  rows.sort((a, b) => b.d - a.d);
  return rows;
}
function lvCheckFinal() {
  if (LIVE.final || !LIVE.myEnd) return;
  const rows = lvStand();
  if (!rows.every((r) => r.end)) return;
  LIVE.final = true; LIVE.res = rows;
  SAVE.lvN = (SAVE.lvN || 0) + 1;
  const win = rows[0] && rows[0].me; if (win) SAVE.lvW = (SAVE.lvW || 0) + 1;
  writeSave(); sfx(win ? 'record' : 'over');
  if (STATE === 'over') bigText(win ? 'YARIŞI KAZANDIN!' : rows[0].name + ' KAZANDI', 1.6);
}

/* ---- every frame ---- */
function lvTick(dt) {
  const now = performance.now();
  if (LIVE.msgT > 0) LIVE.msgT -= dt;
  if (LIVE.st === 'off') return;
  if ((LIVE.hiT -= dt) <= 0) { LIVE.hiT = 2; lvHi(); }
  if ((LIVE.hbT -= dt) <= 0) { LIVE.hbT = 25; lvRaw({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++LIVE.ref) }); }
  // the host has gone quiet: the smallest id left takes the room
  if (LIVE.st === 'lobby' || LIVE.st === 'done') {
    const hp = LIVE.peers[LIVE.host];
    if (LIVE.host !== LIVE.me && (!hp || now - hp.seen > 6500) && now - LIVE.hostSeen > 6500) {
      const ids = [LIVE.me, ...lvRoomPeers().map((p) => p.id)].sort();
      LIVE.host = ids[0]; LIVE.hostSeen = now;
    }
  }
  if (LIVE.st === 'count' && now >= LIVE.goAt && STATE === 'menu') lvBegin();
  if (LIVE.st === 'run') {
    if (!RACE.on && STATE === 'menu') { LIVE.st = 'lobby'; LIVE.ui = true; }
    if (STATE === 'run' || STATE === 'pause' || STATE === 'revive' || STATE === 'dying' || STATE === 'count') {
      if ((LIVE.sendT -= dt) <= 0) { LIVE.sendT = LVR_DT; lvSend('p', { rt: +runTime.toFixed(2), d: +dist.toFixed(1), x: +PL.x.toFixed(2), y: +Math.max(0, PL.y).toFixed(2), s: Math.floor(score) }); }
      lvFocus();
      if ((LIVE.penT -= dt) <= 0) { LIVE.penT = 1; for (const id of LIVE.ids) { const p = LIVE.peers[id]; if (p && p.myPen > 0.5) lvSend('pen', { to: id, m: Math.round(p.myPen * 10) / 10 }); } }
    }
  }
  if (LIVE.myEnd && LIVE.endN > 0 && (LIVE.endT -= dt) <= 0) { LIVE.endN--; LIVE.endT = 1.5; lvSend('end', LIVE.myEnd); }
  if (LIVE.st === 'done' || (LIVE.st === 'lobby' && LIVE.myEnd)) lvCheckFinal();
  lvGhosts();
}
// the rune stones aim at the rival in the lead (looked at once a second); his penalty travels with him
function lvFocus() {
  const f = LIVE.peers[LIVE.focus]; if (f) f.myPen = RACE.pen || 0;
  if ((LIVE.focusT -= frameDt || 1 / 60) > 0) return;
  LIVE.focusT = 1;
  let best = null, bd = -1;
  for (const id of LIVE.ids) {
    const p = LIVE.peers[id]; if (!p || !p.g || p.g.ended) continue;
    const d = p.g.ld - lvPenOn(p); if (d > bd) { bd = d; best = p; }
  }
  if (!best || best.id === LIVE.focus) return;
  if (f) f.myPen = RACE.pen || 0;
  LIVE.focus = best.id; RACE.g = best.g; RACE.pen = best.myPen || 0; RACE.side = 0; RACE.passed = false;
}
// every rival's ghost on the road (the one ghost of the recorded race is hidden in a live race)
function lvDropGhost(p) { if (p && p.R) { scene.remove(p.R.root); p.R = null; } }
function lvGhosts() {
  const live = lvInRace() && (STATE === 'run' || STATE === 'pause' || STATE === 'count' || STATE === 'dying' || STATE === 'revive');
  if (live && RACE.R) RACE.R.root.visible = false;
  for (const id in LIVE.peers) {
    const p = LIVE.peers[id];
    if (!live || !p.g || LIVE.ids.indexOf(id) < 0) { if (p.R) p.R.root.visible = false; continue; }
    if (!p.R || p.R.ci !== p.ch) { lvDropGhost(p); p.R = ghBuild(p.ch); scene.add(p.R.root); }
    const a = ghAt(p.g, runTime), d = a.d - (id === LIVE.focus ? RACE.pen || 0 : p.myPen || 0), rel = d - dist;
    p.R.root.visible = rel > -3 && rel < 95;
    if (!p.R.root.visible) continue;
    p.R.root.position.set(a.x, a.y, zOf(d));
    ghPose(p.R, a.y > 0.35);
  }
}

/* ---- the run's end, the way back to the room ---- */
function lvEnd() {
  if (LIVE.myEnd) return;
  LIVE.myEnd = { d: Math.floor(dist), rt: +runTime.toFixed(2), s: Math.floor(score) };
  LIVE.endN = 4; LIVE.endT = 0; lvSend('end', LIVE.myEnd);
}
function finishRun() {
  const live = LIVE.st === 'run' && RACE.on && !stOn();
  if (live) { RACE.on = false; RACE.g = null; }   // the recorded race's result and count are not for a live race
  finishRun__v31();
  if (live) { lvEnd(); LIVE.st = 'done'; lvHi(); }
}
function toMenu() {
  const live = LIVE.st === 'run' || LIVE.st === 'done';
  if (LIVE.st === 'run' && !LIVE.myEnd) lvEnd();
  toMenu__v31();
  if (live) { LIVE.st = 'lobby'; LIVE.ui = true; lvHi(); }
}
function update(dt) { update__v31(dt); lvTick(dt); }

/* ---- the HUD: the standings in the corner ---- */
function ghHud() {
  if (!lvInRace()) { ghHud__v31(); return; }
  if (STATE !== 'run' && STATE !== 'pause' && STATE !== 'count') return;
  const rows = lvStand(), x = 8, y = 108, w = 120, h = 16 + rows.length * 11;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14);
  drawText('CANLI YARIŞ', x + 6, y + 4, 9, 1, 'left');
  const md = rows.find((r) => r.me).d;
  rows.forEach((r, i) => {
    const ry = y + 15 + i * 11;
    if (r.me) R(ctx, x + 2, ry - 2, w - 4, 11, 17);
    drawText((i + 1) + '. ' + (r.me ? 'SEN' : r.name.slice(0, 8)), x + 6, ry, r.me ? 7 : r.end ? 4 : 15, 1, 'left');
    const gap = Math.round(r.d - md), t = r.me ? fmtInt(r.d) + ' M' : r.end && r.left ? 'GİTTİ' : (gap >= 0 ? '+' : '-') + fmtInt(Math.abs(gap));
    drawText(t, x + w - 6, ry, r.me ? 7 : gap > 0 ? 12 : 13, 1, 'right');
  });
}
// the end screen: the live standings under the usual panel
function drawOver() {
  drawOver__v31();
  if (stOn() || !(LIVE.st === 'done' && LIVE.ids.length)) return;
  const rows = LIVE.res || lvStand(), w = Math.min(W - 24, 220), x = Math.round(W / 2 - w / 2);
  const ex = NEB.shardsRun > 0 ? 20 : 0, by = Math.round(H * 0.17) + 236 + ex + 8, h = 22 + rows.length * 13;
  panel(x, by, w, h);
  drawText(LIVE.final ? (rows[0].me ? 'YARIŞI KAZANDIN!' : rows[0].name + ' KAZANDI') : 'DİĞERLERİ KOŞUYOR...', W / 2, by + 7, LIVE.final ? (rows[0].me ? 13 : 12) : 15, 1, 'center', 8);
  rows.forEach((r, i) => {
    const ry = by + 21 + i * 13;
    drawText((i + 1) + '. ' + (r.me ? 'SEN' : r.name), x + 12, ry, r.me ? 9 : 15, 1, 'left');
    drawText(r.end ? fmtKm(r.d) : 'KOŞUYOR', x + w - 12, ry, r.end ? 11 : 4, 1, 'right');
  });
}

/* ---- the menu button (right column, sixth row) and the room page ---- */
MSL_POS.lv = [1, 5];
function drawLiveBtn() {
  const { w, h, x, y } = msl('lv');
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  ghFlag(x + 6, y + 6); ghFlag(x + 11, y + 8);
  drawText('CANLI YARIŞ', x + 24, y + 8, 9, 1, 'left');
  if (LIVE.st !== 'off') { const k = 0.5 + 0.5 * Math.sin(time * 5); ctx.globalAlpha = 0.5 + 0.5 * k; R(ctx, x + w - 10, y + 9, 5, 5, 12); ctx.globalAlpha = 1; }
  BTNS.push({ x, y, w, h, id: 'lvOpen' });
}
function drawLivePage() {
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'lvNone' });
  dim();
  const w = Math.min(W - 16, 310), x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07), h = Math.min(H - y - 16, 540);
  panel(x, y, w, h);
  drawText('CANLI YARIŞ', W / 2, y + 12, 9, 2, 'center', 8);
  const card = (cy, ch) => { R(ctx, x + 10, cy, w - 20, ch, 18); R(ctx, x + 11, cy + 1, w - 22, ch - 2, 14); };
  const by = y + h - 42;
  if (LIVE.st === 'off' && LIVE.kpOn) { drawLiveKeypad(x, y, w, by); return; }
  if (LIVE.st === 'off') {
    drawText('ARKADAŞLARINLA AYNI ANDA', W / 2, y + 36, 15, 1, 'center');
    drawText('AYNI YOLDA KOŞ', W / 2, y + 48, 15, 1, 'center');
    let cy = y + 70; card(cy, 120);
    drawText('2-4 OYUNCU', W / 2, cy + 10, 9, 1, 'center');
    drawText('BİRİ ODA KURAR, KODU VERİR', W / 2, cy + 28, 15, 1, 'center');
    drawText('YOLDA BİRBİRİNİZİ HAYALET OLARAK GÖRÜRSÜNÜZ', W / 2, cy + 42, 15, 1, 'center');
    drawText('RÜN TAŞLARI ÖNDEKİNİ GERİ İTER', W / 2, cy + 56, 15, 1, 'center');
    drawText('EN UZAĞA GİDEN KAZANIR', W / 2, cy + 70, 13, 1, 'center');
    drawText('KAZANILAN ' + (SAVE.lvW || 0) + ' / ' + (SAVE.lvN || 0), W / 2, cy + 96, 4, 1, 'center');
    cy += 136;
    button('ODA KUR', x + 18, cy, w - 36, 40, 'lvNew', true);
    button('ODAYA GİR', x + 18, cy + 50, w - 36, 34, 'lvJoin', false);
    if (NET.off) drawText(netOffText(), W / 2, cy + 100, 12, 1, 'center');
    if (LIVE.msgT > 0) drawText(LIVE.msg, W / 2, by - 16, 13, 1, 'center', 8);
    button('GERİ', x + 18, by, w - 36, 30, 'lvBack', false);
    return;
  }
  if (LIVE.st === 'conn') {
    drawText('BAĞLANIYOR...', W / 2, y + h / 2 - 10, 15, 1, 'center');
    if (LIVE.msgT > 0) drawText(LIVE.msg, W / 2, by - 16, 13, 1, 'center', 8);
    button('VAZGEÇ', x + 18, by, w - 36, 30, 'lvLeave', false);
    return;
  }
  // the room
  drawText('ODA', W / 2, y + 34, 15, 1, 'center');
  drawText(LIVE.code, W / 2, y + 46, 9, 4, 'center', 8);
  button('KODU PAYLAŞ', x + w / 2 - 60, y + 80, 120, 24, 'lvShare', false);
  let cy = y + 114;
  const ps = lvRoomPeers(), n = 1 + ps.length;
  card(cy, 18 + n * 22);
  drawText('OYUNCULAR ' + n + '/' + LVR_MAX, x + 18, cy + 6, 9, 1, 'left');
  const row = (i, name, hero, tag, tc, me) => {
    const ry = cy + 20 + i * 22;
    if (me) R(ctx, x + 12, ry - 2, w - 24, 21, 17);
    drawText(name, x + 18, ry, me ? 7 : 15, 1, 'left'); drawText(String(hero).slice(0, 26), x + 18, ry + 9, me ? 8 : 4, 1, 'left');
    if (tag) drawText(tag, x + w - 18, ry + 4, tc, 1, 'right');
  };
  row(0, ghName(), netHero(), lvIsHost() ? 'KURUCU' : 'SEN', lvIsHost() ? 9 : 13, true);
  ps.forEach((p, i) => row(i + 1, p.name, p.hero, p.busy ? 'KOŞUYOR' : p.id === LIVE.host ? 'KURUCU' : '', p.busy ? 4 : 9, false));
  cy += 26 + n * 22;
  // the last result
  if (LIVE.myEnd && LIVE.ids.length) {
    const rows = LIVE.res || lvStand();
    card(cy, 20 + rows.length * 13);
    drawText(LIVE.final ? 'SON YARIŞ' : 'YARIŞ SÜRÜYOR', x + 18, cy + 6, 9, 1, 'left');
    rows.forEach((r, i) => {
      const ry = cy + 19 + i * 13;
      drawText((i + 1) + '. ' + (r.me ? 'SEN' : r.name), x + 18, ry, r.me ? 9 : 15, 1, 'left');
      drawText(r.end ? fmtKm(r.d) : 'KOŞUYOR', x + w - 18, ry, r.end ? 11 : 4, 1, 'right');
    });
    cy += 28 + rows.length * 13;
  }
  if (LIVE.st === 'count') {
    const s = Math.max(1, Math.ceil((LIVE.goAt - performance.now()) / 1000));
    drawText(String(s), W / 2, Math.min(cy + 10, by - 70), 9, 6, 'center', 8);
  } else if (lvIsHost()) {
    const ok = ps.some((p) => !p.busy);
    button(ok ? 'BAŞLAT!' : 'ARKADAŞ BEKLENİYOR', x + 18, by - 50, w - 36, 40, 'lvStart', ok);
  } else drawText('KURUCU BAŞLATACAK', W / 2, by - 34, 15, 1, 'center');
  if (LIVE.msgT > 0) drawText(LIVE.msg, W / 2, by - 64, 13, 1, 'center', 8);
  button('ODADAN ÇIK', x + 18, by, w - 36, 30, 'lvLeave', false);
}
function lvShare() {
  const url = GH_URL + '#canli=' + LIVE.code, text = 'PIXRUN canlı yarış! Oda kodu: ' + LIVE.code;
  try { if (navigator.share) { navigator.share({ title: 'Pixrun canlı yarış', text, url }).then(() => lvSay('GÖNDERİLDİ'), () => {}); return; } } catch (e) { /* fall through */ }
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text + ' ' + url).then(() => lvSay('KOPYALANDI'), () => lvSay('ODA KODU: ' + LIVE.code)); return; } } catch (e) { /* fall through */ }
  lvSay('ODA KODU: ' + LIVE.code);
}
// the room code is typed on the game's own keypad (a browser's prompt box is refused in some frames and apps)
function lvJoinAsk() { if (NET.off) { lvSay(netOffText()); sfx('deny'); return; } LIVE.kp = ''; LIVE.kpOn = true; }
function drawLiveKeypad(x, y, w, by) {
  drawText('ODA KODUNU YAZ', W / 2, y + 40, 15, 1, 'center');
  const code = (LIVE.kp || '') + '----'.slice((LIVE.kp || '').length);
  drawText(code.split('').join(' '), W / 2, y + 58, 9, 4, 'center', 8);
  const kw = Math.min(72, Math.floor((w - 48) / 3)), kh = 40, x0 = Math.round(W / 2 - (kw * 3 + 12) / 2), y0 = y + 110;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'SİL', '0', 'GİR'];
  keys.forEach((k, i) => {
    const kx = x0 + (i % 3) * (kw + 6), ky = y0 + Math.floor(i / 3) * (kh + 6);
    button(k, kx, ky, kw, kh, 'lvKey' + k, k === 'GİR' && (LIVE.kp || '').length === 4);
  });
  if (LIVE.msgT > 0) drawText(LIVE.msg, W / 2, by - 16, 13, 1, 'center', 8);
  button('VAZGEÇ', x + 18, by, w - 36, 30, 'lvKeyOff', false);
}
function lvKey(k) {
  if (k === 'SİL') { LIVE.kp = (LIVE.kp || '').slice(0, -1); return; }
  if (k === 'GİR') { if ((LIVE.kp || '').length === 4) { LIVE.kpOn = false; lvConnect(LIVE.kp, false); } else { lvSay('KOD 4 RAKAM'); sfx('deny'); } return; }
  if ((LIVE.kp || '').length < 4) LIVE.kp = (LIVE.kp || '') + k;
}
function lvButton(id) {
  switch (id) {
    case 'lvNone': return true;
    case 'lvOpen': sfx('click'); LIVE.ui = true; return true;
    case 'lvBack': sfx('click'); LIVE.ui = false; return true;
    case 'lvNew': sfx('click'); lvConnect(String(1000 + Math.floor(MR0() * 9000)), true); return true;
    case 'lvJoin': sfx('click'); lvJoinAsk(); return true;
    case 'lvLeave': sfx('click'); lvLeave(); return true;
    case 'lvShare': sfx('click'); lvShare(); return true;
    case 'lvKeyOff': sfx('click'); LIVE.kpOn = false; return true;
    case 'lvStart': if (lvIsHost() && LIVE.st !== 'count') lvStart(); return true;
  }
  if (id.startsWith('lvKey')) { sfx('click'); lvKey(id.slice(5)); return true; }
  return false;
}
function drawMenu() {
  if (LIVE.ui) { drawMenu__v31(); drawLivePage(); return; }
  drawMenu__v31();
  if (menuPlain()) drawLiveBtn();
}
function onButton(id) {
  if (id.startsWith('lv') && lvButton(id)) return;
  // after a live race TEKRAR goes back to the room
  if (id === 'retry' && LIVE.st === 'done') { sfx('click'); toMenu(); return; }
  onButton__v31(id);
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (LIVE.ui) { if (LIVE.kpOn) { LIVE.kpOn = false; return true; } if (LIVE.st === 'count') return true; LIVE.ui = false; return true; } return mb(); }; }
// a link opened with #canli=1234 joins that room
(function () {
  try {
    const m = (location.hash || '').match(/canli=(\d{4})/);
    if (m) { LIVE.ui = true; setTimeout(() => lvConnect(m[1], false), 300); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep */ } }
  } catch (e) { /* no location */ }
})();
window.addEventListener('pagehide', () => { if (LIVE.st !== 'off') lvSend('bye'); });
window.__live = LIVE;
