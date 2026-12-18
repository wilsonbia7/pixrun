/* ===================== V15-C · YOL SEÇİMİ, İKİ SON, ANSİKLOPEDİ =====================
   At the end of a won chapter the player picks the road into the next land: AK YOL (day, calm, +300 gold) or KARA YOL (night and
   fog, an angrier boss with one more attack, +600 gold and a chest key). The choice is kept per chapter (SAVE.stDark, a bit per
   chapter) and can be changed on the map. Four or more dark roads turn the last chapter's boss into the hero's own shadow (GÖLGEN)
   and lead to the dark ending, otherwise the light one. ANSİKLOPEDİ keeps the lands seen and the bosses met and beaten. */
const ST_LAST = () => ST_PLAY - 1;
const KARA_MIN = 4;
function stDarkCh(ch) { return ch > 0 && !!((SAVE.stDark || 0) & (1 << ch)); }
function stDarkN() { let n = 0; for (let i = 1; i <= ST_LAST(); i++) if (stDarkCh(i)) n++; return n; }
function stKara() { return stDarkN() >= KARA_MIN; }
function stSetPath(ch, dark) { if (ch <= 0) return; if (dark) SAVE.stDark = (SAVE.stDark || 0) | (1 << ch); else SAVE.stDark = (SAVE.stDark || 0) & ~(1 << ch); writeSave(); }
ST_BOSS_NAME.golge = 'GÖLGEN';

// the last chapter on the dark road: its own boss first, then the shadow (early enough that its duel ends well before the cave)
function stBoss(ch) { if (ch === ST_LAST() && stKara()) return 'golge'; return stBoss__v15c(ch); }
function storySlots(th) {
  if (stOn() && th === stTheme(ST_LAST()) && stKara()) return [[500, stBoss__v15c(ST_LAST())], [1500, 'golge']];
  return storySlots__v15c(th);
}
function crEnsure(kind) { return kind === 'golge' ? golgeEnsure() : crEnsure__v15c(kind); }

// the angry boss: one more attack after its last one
for (const k in CRS) {
  const D = CRS[k], s0 = D.sched;
  if (typeof s0 !== 'function') continue;
  D.sched = function (second) {
    const s = s0.call(this, second);
    if (!stOn() || !STORY.dark) return s;
    const [lk, lu] = s[s.length - 1];
    return [...s, [lk === 'wall' || lk === 'drop' ? 'low' : 'wall', lu + 3]];
  };
}

function storyBegin(ch) {
  ch = clamp(ch | 0, 0, ST_PLAY - 1);
  STORY.dark = stDarkCh(ch);
  storyBegin__v15c(ch);
  updateDayNight();
}
// the fog comes down when the chapter starts, not over the opening scene
function storyGo() {
  const was = STATE;
  storyGo__v15c();
  if (was === 'story' && STORY.dark) { RUNEV.force = 'pus'; runEvRoll(); RUNEV.force = null; bigText('KARA YOL', 1.4); }
}
// day on the light road, night on the dark one (from dusk at the start to deep night at the boss)
function updateDayNight() {
  updateDayNight__v15c();
  if (stOn()) {
    const k = clamp((dist - STORY.z0) / 2600, 0, 1);
    const p = STORY.dark ? 0.56 + 0.36 * k : 0.04 + 0.34 * k;
    dayPhase = p;
    const n = p >= 0.5;
    if (n !== NIGHT) { NIGHT = n; if (n) nightCount++; }
  }
  if ((STATE === 'run' || STATE === 'count') && curTheme >= 0 && curTheme < 16) SAVE.encL = (SAVE.encL || 0) | (1 << curTheme);
}
// the road's reward, paid when the chapter is won
function storyFinish(won) {
  if (STATE === 'over') return;
  const ch = STORY.ch;
  STORY.pay = 0; STORY.key = false; STORY.endNew = false;
  if (won && ch > 0) {
    STORY.pay = STORY.dark ? 600 : 300; coinsRun += STORY.pay;
    if (STORY.dark) { STORY.key = true; keyDrop('KARA YOL'); }
  }
  storyFinish__v15c(won);
}

/* ---- the chapter's end: the road ahead is chosen here ---- */
const ENDP = { open: false, k: 0, t: 0 };
const END_TX = {
  1: { n: "AK SON · KUT'UN YOLU", tone: 9, s: "KAF DAĞININ ETEĞİNDE SİS ÇEKİLDİ. GÜNDÜZÜN YOLUNU SEÇTİN, YOLDA KİMSEYİ GERİDE BIRAKMADIN. KUT IŞIĞI SENİNLE YÜRÜDÜ VE KITA BU KEZ BATMADI. KIYIDA BEKLEYEN YOLCULAR ARTIK EVLERİNE DÖNEBİLİR. SEN İSE DAĞIN ARDINDAKİ YILDIZLARA BAKTIN, YOL DAHA BİTMEMİŞTİ." },
  2: { n: 'KARA SON · GÖLGENİN YOLU', tone: 12, s: 'GECEYİ SEÇTİN, PUSUN İÇİNDEN GEÇTİN, ÖFKELİ PATRONLARI TEK TEK DEVİRDİN. KAF DAĞININ ETEĞİNDE SENİ BEKLEYEN KENDİ GÖLGENDİ. ONU YENDİN, AMA ARTIK BİR PARÇASI SENİN İÇİNDE. KITA YİNE BATACAK, YOLCULAR YİNE GELECEK. SEN ARTIK ONLARIN KORKTUĞU SİSİN BEKÇİSİSİN.' }
};
function stEndOpen() {
  const k = stKara() ? 2 : 1, first = !((SAVE.stEnd || 0) & k);
  SAVE.stEnd = (SAVE.stEnd || 0) | k;
  if (first) { SAVE.coins += 1000; ENDP.gift = 1000; } else ENDP.gift = 0;
  writeSave();
  Object.assign(ENDP, { open: true, k, t: 0 });
  sfx('record'); fireworks(5);
}
function drawEnding() {
  dim();
  ENDP.t += frameDt || 1 / 60;
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'stEndNone' });
  const E = END_TX[ENDP.k], w = Math.min(W - 20, 300), x = Math.round(W / 2 - w / 2), L = wrapText(E.s, w - 32, 1), h = 128 + L.length * 11, y = Math.max(10, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('SON', W / 2, y + 10, 15, 1, 'center', 8);
  drawText(E.n, W / 2, y + 24, E.tone, 1, 'center', 8);
  const shown = Math.floor(ENDP.t * 60);
  let n = 0, ly = y + 46;
  for (const l of L) { const c = clamp(shown - n, 0, l.length); if (c > 0) drawText(l.slice(0, c), x + 16, ly, 15, 1, 'left'); n += l.length; ly += 11; }
  const seen = ((SAVE.stEnd || 0) & 1 ? 1 : 0) + ((SAVE.stEnd || 0) & 2 ? 1 : 0);
  drawText('GÖRÜLEN SONLAR ' + seen + '/2', W / 2, ly + 8, 4, 1, 'center');
  if (ENDP.gift) drawText('İLK KEZ: +' + fmtInt(ENDP.gift) + ' ALTIN', W / 2, ly + 20, 9, 1, 'center', 8);
  if (seen < 2) drawText(ENDP.k === 2 ? 'ÖBÜR SON İÇİN AK YOLLARDAN GİT' : 'ÖBÜR SON İÇİN EN AZ ' + KARA_MIN + ' KARA YOL SEÇ', W / 2, ly + 32, 4, 1, 'center');
  button('KAPAT', x + 14, y + h - 34, w - 28, 26, 'stEndX', true);
}
function drawOver() {
  if (!stOn()) { drawOver__v15c(); return; }
  if (ENDP.open) { drawEnding(); return; }
  dim();
  const ch = STORY.ch, won = STORY.won, last = ch >= ST_LAST(), choose = won && !last;
  const ex = NEB.shardsRun > 0 ? 20 : 0, pay = won && STORY.pay ? 20 : 0;
  const w = Math.min(W - 24, 236), h = (won ? 214 : 204) + ex + pay + (choose ? 64 : 0), x = Math.round(W / 2 - w / 2), y = Math.round(H * (choose ? 0.11 : 0.17));
  panel(x, y, w, h);
  const bn = ST_BOSS_NAME[STORY.boss] || '';
  if (won) {
    drawText('BÖLÜM TAMAM', W / 2, y + 12, 9, 2, 'center', 8);
    drawText('BÖLÜM ' + (ch + 1) + '  ' + ST_SHORT[ch], W / 2, y + 32, 15, 1, 'center', 8);
    drawText(STORY.beat ? bn + ' YENİLDİ!' : bn + ' KAÇTI', W / 2, y + 46, STORY.beat ? 13 : 4, 1, 'center', 8);
  } else {
    drawText('BÖLÜM ' + (ch + 1) + ' BİTTİ', W / 2, y + 12, 12, 2, 'center', 8);
    drawText(deathReason === 'caught' ? chaserName() + ' SENİ YAKALADI' : deathReason === 'fall' ? 'ÇUKURA DÜŞTÜN!' : 'ÇARPIŞMA!', W / 2, y + 32, 15, 1, 'center', 8);
  }
  const rows = [['MESAFE', fmtKm(dist - STORY.z0), 11], ['ALTIN', '+' + fmtInt(coinsRun), 9], ...(ex ? [['YILDIZ', '+' + fmtInt(NEB.shardsRun), 16]] : []),
    ...(pay ? [[STORY.dark ? 'KARA YOL' : 'AK YOL', '+' + STORY.pay + (STORY.key ? ' +ANAHTAR' : ''), STORY.dark ? 12 : 9]] : []), ['PUAN', fmtInt(score), 7]];
  const r0 = y + (won ? 64 : 52);
  rows.forEach(([k, v, t], i) => { const ry = r0 + i * 20; drawText(k, x + 14, ry, 15, 1); drawText(v, x + w - 14, ry - 3, t, v.length > 9 ? 1 : 2, 'right', 8); R(ctx, x + 12, ry + 13, w - 24, 1, 18); });
  let by = r0 + rows.length * 20 + 10;
  if (choose) {
    const nx = ch + 1, cur = stDarkCh(nx);
    drawText('SONRAKİ: ' + ST_SHORT[nx] + ', HANGİ YOLDAN?', W / 2, by, 15, 1, 'center', 8);
    by += 14;
    button('AK YOL  +300 ALTIN', x + 14, by, w - 28, 28, 'stAk', !cur);
    drawText('GÜNDÜZ, SAKİN YOL', W / 2, by + 31, 4, 1, 'center');
    button('KARA YOL  +600 +ANAHTAR', x + 14, by + 44, w - 28, 28, 'stKara', cur);
    drawText('GECE VE PUS, ÖFKELİ PATRON', W / 2, by + 75, 12, 1, 'center');
    button('HARİTA', x + 14, by + 90, w - 28, 24, 'stMap', false);
  } else if (won) {
    button('SONU GÖR', x + 14, by, w - 28, 36, 'stEnd', true);
    button('HARİTA', x + 14, by + 42, w - 28, 26, 'stMap', false);
  } else {
    button('TEKRAR', x + 14, by, w - 28, 36, 'retry', true);
    button('HARİTA', x + 14, by + 42, (w - 34) / 2, 26, 'stMap', false);
    button('MENÜ', x + 20 + (w - 34) / 2, by + 42, (w - 34) / 2, 26, 'menu', false);
  }
}

/* ---- the map: the road of each chapter, the endings seen ---- */
function drawStoryMap() {
  drawStoryMap__v15c();
  const x0 = 8, y0 = Math.round(H * 0.04), w = W - 16, h = H - y0 - 12, N = stNodes(x0, y0, w, h);
  for (let i = 1; i < ST_PLAY; i++) {
    const [nx, ny] = N[i], d = stDarkCh(i);
    R(ctx, nx - 12, ny + 12, 9, 6, 8); R(ctx, nx - 11, ny + 13, 7, 4, d ? 12 : 15);
  }
  const se = SAVE.stEnd || 0;
  drawText('KARA YOL ' + stDarkN() + '/' + ST_LAST() + '  SONLAR ' + ((se & 1 ? 1 : 0) + (se & 2 ? 1 : 0)) + '/2', x0 + w - 14, N[0][1] + 14, 4, 1, 'right', 8);
  const s = STMAP.sel;
  if (s > 0 && s < ST_PLAY) {
    const cy = y0 + h - 108, cx = x0 + 10, cw = w - 20, d = stDarkCh(s);
    button(d ? 'KARA YOL' : 'AK YOL', cx + cw - 84, cy + 20, 74, 22, 'stPath', false);
    if (d) drawText('ÖFKELİ', cx + cw - 47, cy + 45, 12, 1, 'center');
  }
}

function onButton(id) {
  if (id === 'stEndNone') return;
  if (id === 'stAk' || id === 'stKara') { const nx = Math.min(STORY.ch + 1, ST_LAST()); stSetPath(nx, id === 'stKara'); sfx('click'); storyBegin(nx); return; }
  if (id === 'stEnd') { stEndOpen(); return; }
  if (id === 'stEndX') { sfx('click'); ENDP.open = false; return; }
  if (id === 'stPath') { const s = STMAP.sel; stSetPath(s, !stDarkCh(s)); sfx('tab'); return; }
  if (id === 'encOpen') { sfx('click'); ENC.open = true; ENC.sel = 0; return; }
  if (id === 'encBack') { sfx('click'); ENC.open = false; return; }
  if (id === 'encNone') return;
  if (id === 'encT0' || id === 'encT1') { const t = +id.slice(4); if (ENC.tab !== t) { ENC.tab = t; ENC.sel = 0; sfx('tab'); } return; }
  if (/^encS\d+$/.test(id)) { ENC.sel = +id.slice(4); sfx('tab'); return; }
  onButton__v15c(id);
}
function toMenu() { ENDP.open = false; toMenu__v15c(); }

/* ---- ANSİKLOPEDİ ---- */
const ENC = { open: false, tab: 0, sel: 0 };
const ENC_BOSS = ['tg', 'evren', 'albasti', 'karakus', 'yelbegen', 'atesdevi', 'elci', 'buzcan', 'kumcin', 'golge'];
const ENC_BOSS_TX = {
  tg: 'DEDE KORKUT ANLATIR: TEK GÖZLÜ DEV, HARABE ORMANININ BEKÇİSİ. KAYA FIRLATIR, YERİ DÖVER. GÖZÜ TEK ZAYIF YERİDİR.',
  evren: 'TOPRAĞIN ALTINDA UYUYAN KOCA YILAN. BATAKLIĞIN ÇAMURUNU KABARTIR, KUYRUĞUYLA YOLU SÜPÜRÜR. BAŞINA VURAN ONU GERİ GÖNDERİR.',
  albasti: 'SİSİN İÇİNDEN GELEN SOLUK YÜZLÜ KADIN. YOLCULARIN NEFESİNİ ÇALAR, DAL GİBİ KOLLARIYLA YOLU KESER.',
  karakus: 'SAAT KULESİNİN TEPESİNDE YUVA KURAN DEV KUŞ. GÖKTEN TAŞ BIRAKIR, KANATLARIYLA RÜZGAR KALDIRIR.',
  yelbegen: 'KRİSTAL ÇEKİRDEĞİN DEVİ, YEDİ BAŞLI DİYE ANILIR. ADIMLARI YERİ ÇATLATIR, KRİSTAL PARÇALARI SAÇAR.',
  atesdevi: 'KÜL DAĞININ KALBİNDE YANAN DEV. ALEV DALGALARI SAVURUR, LAV TAŞLARI ATAR.',
  elci: "ERLİK'İN YERALTINDAN GÖNDERDİĞİ ELÇİ. KARANLIK ZİNCİRLERİ VE KEMİK MIZRAKLARI VAR.",
  buzcan: 'AK BUZULUN DONMUŞ CANAVARI. BUZ SÜTUNLARI DİKER, SOĞUK NEFESİYLE YOLU KAPLAR.',
  kumcin: 'TAKLAMAKANIN KUMLARINDA DOLAŞAN CİN. KUM HORTUMLARI KALDIRIR, SERAP GİBİ BELİRİP KAYBOLUR.',
  golge: 'SENİN KARANLIK İKİZİN. HER DÖNGÜNÜN SONUNDA, KARA YOLUN SONUNDA SENİ BEKLER. SİLAHIN NEYSE ONUNKİ DE ODUR, HAREKETİN NEYSE ONUNKİ DE ODUR, BİRAZ GEÇ.'
};
const encBit = (k) => 1 << ENC_BOSS.indexOf(k);
function finOpen(who) {
  finOpen__v15c(who);
  if (FIN.ph !== 'off' && ENC_BOSS.includes(FIN.kind)) SAVE.encS = (SAVE.encS || 0) | encBit(FIN.kind);
}
function finImpact() {
  const k = FIN.kind;
  finImpact__v15c();
  if (ENC_BOSS.includes(k)) { SAVE.encS = (SAVE.encS || 0) | encBit(k); SAVE.encB = (SAVE.encB || 0) | encBit(k); writeSave(); }
}
function encLand(i) { return !!((SAVE.encL || 0) & (1 << i)); }
function encSeen(k) { return !!((SAVE.encS || 0) & encBit(k)); }
function encBeat(k) { return !!((SAVE.encB || 0) & encBit(k)); }
function encCount() { let n = 0; for (let i = 0; i < ST_PLAY; i++) if (encLand(i)) n++; for (const k of ENC_BOSS) if (encSeen(k)) n++; return n; }
function drawEncBtn() {
  const w = 214, h = 22, x = Math.round(W / 2 - w / 2), y = Math.round(H * 0.07) + 286;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  bookIcon(x + 5, y + 5);
  drawText('ANSİKLOPEDİ', x + 24, y + 8, 9, 1, 'left');
  drawText(encCount() + '/' + (ST_PLAY + ENC_BOSS.length), x + w - 6, y + 8, 15, 1, 'right');
  BTNS.push({ x, y, w, h, id: 'encOpen' });
}
function drawEncPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'encNone' });
  const w = Math.min(W - 12, 320), h = Math.min(H - 16, 560), x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  drawText('ANSİKLOPEDİ', W / 2, y + 8, 9, 2, 'center', 8);
  const tw = Math.floor((w - 26) / 2);
  button('DÜNYALAR', x + 10, y + 28, tw, 22, 'encT0', ENC.tab === 0);
  button('PATRONLAR', x + 16 + tw, y + 28, tw, 22, 'encT1', ENC.tab === 1);
  const land = ENC.tab === 0, n = land ? ST_N : ENC_BOSS.length;
  const cols = 3, cw = Math.floor((w - 20) / cols), ch = 24, top = y + 58;
  for (let i = 0; i < n; i++) {
    const cx = x + 10 + (i % cols) * cw, cy = top + Math.floor(i / cols) * (ch + 3), k = land ? null : ENC_BOSS[i];
    const known = land ? i < ST_PLAY && encLand(i) : encSeen(k), sel = ENC.sel === i;
    R(ctx, cx + 2, cy, cw - 4, ch, sel ? 9 : 8); R(ctx, cx + 3, cy + 1, cw - 6, ch - 2, known ? 19 : 18);
    const nm = known ? (land ? ST_SHORT[i] : ST_BOSS_NAME[k]) : '???';
    drawText(textW(nm, 1) > cw - 10 ? nm.split(' ').pop() : nm, cx + cw / 2, cy + 8, known ? 15 : 4, 1, 'center');
    if (!land && encBeat(k)) { R(ctx, cx + cw - 10, cy + 2, 6, 6, 8); R(ctx, cx + cw - 9, cy + 3, 4, 4, 13); }
    BTNS.push({ x: cx + 2, y: cy, w: cw - 4, h: ch, id: 'encS' + i });
  }
  ENC.sel = clamp(ENC.sel, 0, n - 1);
  const dy = top + Math.ceil(n / cols) * (ch + 3) + 6, dh = y + h - 40 - dy;
  R(ctx, x + 10, dy, w - 20, dh, 8); R(ctx, x + 11, dy + 1, w - 22, dh - 2, 18);
  const i = ENC.sel, maxL = Math.max(1, Math.floor((dh - 46) / 10));
  let title, sub, tx, st = 4;
  if (land) {
    const known = i < ST_PLAY && encLand(i);
    title = known ? ST_SHORT[i] : '???';
    sub = i >= ST_PLAY ? 'YAKINDA' : known ? 'BÖLÜM ' + (i + 1) + '  PATRON: ' + (ST_BOSS_NAME[stBoss__v15c(i)] || '') : 'HENÜZ GÖRMEDİN';
    tx = known ? stLore(i) : i >= ST_PLAY ? 'GÖKTEN DÜŞEN YILDIZIN VADİSİ. KAF DAĞININ ARDINDA BİR YERDE.' : 'BU DİYARA HENÜZ AYAK BASMADIN. KOŞ VE GÖR.';
  } else {
    const k = ENC_BOSS[i], known = encSeen(k);
    title = known ? ST_BOSS_NAME[k] : '???';
    sub = encBeat(k) ? 'YENİLDİ' + (k === 'golge' && SAVE.golge ? '  ×' + SAVE.golge : '') : known ? 'GÖRÜLDÜ, YENİLMEDİ' : 'HENÜZ KARŞILAŞMADIN';
    st = encBeat(k) ? 13 : 4;
    tx = known ? ENC_BOSS_TX[k] : k === 'golge' ? 'HER DÖNGÜNÜN SONUNDA BİRİ SENİ BEKLİYOR.' : 'ONUNLA YOLDA KARŞILAŞINCA BURAYA YAZILIR.';
  }
  drawText(title, x + 18, dy + 8, 9, 2, 'left', 8);
  drawText(sub, x + 18, dy + 28, st, 1, 'left');
  let ly = dy + 42;
  for (const l of wrapText(tx, w - 40, 1).slice(0, maxL)) { drawText(l, x + 18, ly, 15, 1, 'left'); ly += 10; }
  button('GERİ', x + 10, y + h - 32, w - 20, 24, 'encBack', true);
}
function drawMenu() {
  if (ENC.open) { drawEncPage(); return; }
  drawMenu__v15c();
  if (!CRE.open && !CHO.on && !TRUI.open && !PRUI.open && !EQUI.open && !STMAP.open && !SHOP.open && !UPUI.open && !BOOK.open && !PGUI.open && !PTUI.open) drawEncBtn();
}
{ const mb = window.__pxMenuBack; window.__pxMenuBack = () => { if (ENC.open) { ENC.open = false; return true; } return mb(); }; }
window.addEventListener('keydown', (e) => {
  if (STATE === 'over' && ENDP.open) {
    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'Enter') { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) ENDP.open = false; }
    return;
  }
  if (STATE !== 'menu' || !ENC.open) return;
  e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
  const k = e.key, n = ENC.tab === 0 ? ST_N : ENC_BOSS.length;
  if (k === 'Escape' || k === 'Backspace') ENC.open = false;
  else if (k === 'Tab') { ENC.tab ^= 1; ENC.sel = 0; }
  else if (k === 'ArrowLeft') ENC.sel = (ENC.sel + n - 1) % n;
  else if (k === 'ArrowRight') ENC.sel = (ENC.sel + 1) % n;
  else if (k === 'ArrowUp') ENC.sel = (ENC.sel + n - 3) % n;
  else if (k === 'ArrowDown') ENC.sel = (ENC.sel + 3) % n;
}, true);
