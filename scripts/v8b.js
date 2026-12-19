/* ===== V8-B · YOL DEFTERİ: the story book, opened from the menu beside YETENEKLER. Two tabs: SİSLER KITASI (the continent's story,
   one page per world, unlocked the first time that world is reached; the Zümrüdüanka page on the first carry, the Kaf Dağı page at the
   end of the first full loop) and YOLCULAR (a short story for each of the fifteen characters, all open from the start). Texts are written
   in ordinary Turkish and set in capitals by trUp (the pixel font has capitals only); every glyph is checked against FONT / DIAC in tests.
   SAVE.bk: bit per unlocked page (world index 0-7, 8 Zümrüdüanka, 9 Kaf Dağı); SAVE.bkRead: the pages already opened (the menu button
   blinks while an unlocked page is unread). ASSET SLOT (book): BOOK_STORY, CHAR_STORY, bookIcon() ===== */
Object.assign(SAVE, { bk: 0, bkRead: 0 });
function trUp(s) { return s.replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase(); }
const BOOK_STORY = [
  { t: 'Sisler Kıtası', bit: -1, s: 'Yüz yılda bir, okyanusun ortasında sis yarılır ve unutulmuş bir kıta yükselir. Ona Sisler Kıtası derler. Sis, dünyanın dört bir yanından ve her çağdan yolcuları kendine çeker: kervanları, gemileri, yolunu yitirmiş avcıları. Kıyıya çarpan gemiler parçalanır, ama kıta kimseyi hemen öldürmez, onları sınar. Eve dönmenin tek yolu kıtayı baştan başa geçip dünyanın ucundaki Kaf Dağı\'na varmaktır.' },
  { t: 'Gölge', bit: -1, s: 'Kıta her battığında içinde kalanların korkusu sise karışır. Gölge bu korkudan yoğrulmuştur. Yüzü yoktur, sesi yoktur, yalnızca bir ağırlığı vardır: duranın omzuna çöker. Eski yolcular onu yenmenin tek yolunun durmamak olduğunu yazmış. Kut ışığını taşıyanı ise bir kez daha bırakır, çünkü Gök Tanrı\'nın verdiği kut sisin korkusundan eskidir.' },
  { t: 'Harabe Ormanı', bit: 0, s: 'Kıyıdan sonra ilk varılan yer, eski bir şehrin ağaçlara teslim olduğu ormandır. Taş yollar köklerin arasında kaybolur, dev mantarlar yıkık sütunların yerini almıştır. Burada Tepegöz yaşar: Dede Korkut\'un anlattığı tek gözlü dev, yabancının ayak sesini uzaktan duyar. Yolcuların ilk dersi buradadır. Yol hep ileri gider, geri dönmek yoktur.' },
  { t: 'Zehirli Bataklık', bit: 1, s: 'Ormanın ardında toprak yumuşar, su yeşile döner. Bataklığın buharı aklı bulandırır, parlayan mantarlar sahte yollar çizer. Sularında dev yılan Evren dolaşır, sazlıklarda ise Albastı bekler: yorgun yolcunun göğsüne çökmek için. Gündüz balıkçıllar, gece ateş böcekleri yol gösterir. Sağlam taşa basan geçer.' },
  { t: 'Saat Kulesi Harabeleri', bit: 2, s: 'Bir zamanlar zamanı ölçen bir halk burada yaşadı. Kuleleri yıkıldı ama çarkları hala döner, sanki kıtanın ne zaman batacağını sayıyormuş gibi. Göğünde Karakuş süzülür, pençesindeki çanı yola bırakır. Kırlangıçlar kulelerin arasında oyun oynar. Eski yolcular buraya tek bir söz yazmış: zamanın kalmadığını unutma.' },
  { t: 'Kristal Çekirdek', bit: 3, s: 'Kıtanın kalbi kristaldendir. Yerin altından fışkıran kristaller sisin ışığını toplar, gecede bile yolu aydınlatır. Destanlardaki yedi başlı dev Yelbegen burada uyandı. Bedenini kristal sarmış, her başı ayrı bir yöne bakar. Gece kelebekleri ışığın çevresinde döner. Çatlak kristal ay, kıtanın ne kadar eski olduğunu hatırlatır.' },
  { t: 'Kül Dağı', bit: 4, s: 'Kristallerin ardında toprak ısınır, gök küle bulanır. Kül Dağı uyumaz: zaman zaman patlar, yola ateş topları yağdırır, yarıklardan lav taşar. Burada Temir Han\'ın ateş devleri çalışır, örslerinin sesi dağın gürlemesine karışır. Kızıl işaret düşen yere basma. Taşın kararmış yeri soğumuştur, oradan geç.' },
  { t: 'Erlik\'in Yeraltı', bit: 5, s: 'Dağın eteğindeki mağaralar Erlik\'in ülkesine iner. Eski Türk inancında yeraltının hanı odur. Işık oraya ancak yolcuların yanında girer. Tavandan yakıcı bir su damlar, düştüğü taşı oyar ve ardında köpüren sarı gölcükler bırakır. Erlik\'in hizmetkarı Kormos ruhları karanlıkta dolaşır. Işığını söndürme, durma.' },
  { t: 'Ak Buzul', bit: 6, s: 'Yeraltından çıkan yol kıtanın kuzeyindeki beyaz buzula varır. Buz ayağın altında çatlar, saçaklardan buz sarkıtları kopar, dağın sırtından çığ iner. Kar fırtınası başladığında göz bir kulaç ötesini görmez. Buz kurtları sürü halinde avlanır, ulumalarını duyduğunda hızlan. Soğuk, Gölge\'den bile sabırlıdır.' },
  { t: 'Taklamakan Çölü', bit: 7, s: 'Buzulun ardında kıtanın son toprağı bir kum denizidir. Eski yolcular ona \'giren çıkamaz\' der. Kum fırtınası yolu siler, kaynayan kum yutar, serap insanı yanlış yöne çağırır. Kum cinleri fırtınanın içinde döne döne dans eder. Ama çölün ucunda ufuk yükselir: Kaf Dağı artık görünür.' },
  { t: 'Zümrüdüanka', bit: 8, s: 'Kaf Dağı\'nın tepesinde Zümrüdüanka yaşar. Yolu yürüyenleri uzaktan izler, kimi zaman inip onları sırtına alır ve kıtanın üstünde bir parça taşır, gücüne güç katmak için. Sırtından düşen olmaz. Ama okyanusun öte yanına, eve, yalnızca kıtayı baştan başa geçeni götürür.' },
  { t: 'Kaf Dağı', bit: 9, s: 'Kum denizinin ucunda Kaf Dağı yükselir. Tepesinden okyanusa bakarsın ve öte kıyı oradadır. Ama sis yeniden çöker, kıta döner, yollar yer değiştirir. Eski yolcuların defterindeki son satır şudur: kıtayı bir kez geçen bir daha korkmaz. Yeniden koş.' }
];
const CHAR_STORY = {
  kipcak: 'Deşt-i Kıpçak\'ın uçsuz bozkırından gelir. Yüzündeki demir maske ağabeyinden kalmadır. Onu takarken söz verdi: yolu yarım bırakmayacak. Kervanını İtil kıyısında bir sis yuttu, gözlerini bu kıyıda açtı. Kılıcı ağırdır, sabrı ondan da ağır.',
  hun: 'Atının sırtında doğmuş sayılır, yürümeyi okun uçuşundan sonra öğrendi. Bir kış kaybolan sürüyü ararken karla sis birbirine karıştı ve önünde bu kıta belirdi. Atını kıyıda yitirdi, ama gözü hala en uzaktaki hedefi bulur. Kaf Dağı\'nın ardında atının onu beklediğine inanır.',
  alpkiz: 'Obasının en iyi okçusudur, at yarışlarında kimseye yol vermez. Bir gece göğe uzanan bir ışık gördü ve peşine düştü. Işık onu Sisler Kıtası\'na getirdi. Sivri börkünün ucundaki tüy ninesinin verdiği uğurdur. Korkuyu tanır ama ona yol vermez.',
  kam: 'Davulunu çalıp göğün katlarına yolculuk eden bir kamdır. Bu kıtaya gemiyle değil, bir ayin sırasında kaybolan bir ruhun izini sürerken düştü. Sisin içinde yolunu şaşırmış ruhların sesini duyar. Gölge\'nin de bir zamanlar yalnızca korku olduğunu bilir.',
  kaan: 'Bozkırın genç hanıdır, boyların arasını bulan ve sözü dinlenen biri. Halkına yeni yurtlar aramak için denize açıldı, gemisi bu kıyıda parçalandı. İki kılıcından biri babasından, öteki kendi ocağından kalmadır. Geri dönmek zorundadır, çünkü obası onu bekliyor.',
  bedevi: 'Kum denizinde yolunu yıldızlara bakarak bulur. Kervanını korurken bir kum fırtınası onu yuttu. Fırtına dindiğinde ayağının altında kum değil, sisle örtülü bir kıyı vardı. Konukseverliği kılıcı kadar keskindir: yolda kime rastlasa suyunu paylaşır.',
  ingiliz: 'Yemin etmiş bir şövalyedir, verdiği sözü canından üstün tutar. Uzun bir seferden dönerken gemisi fırtınaya tutuldu ve sis onu bu kıyıya bıraktı. Kalkanındaki aslan ailesinin armasıdır. Zayıfı korumadan geçip gitmeyi bilmez.',
  viking: 'Fiyortların arasından ejder başlı bir gemiyle denize açıldı. Yeni topraklar ararken sis gemisini buldu, gemi kıyıya vurup ikiye bölündü. Baltası ağırdır, kahkahası daha gür. Kaf Dağı\'nın öte yanında söylenecek bir destan olmayı umar.',
  hashashi: 'Alamut Kalesi\'nin dar merdivenlerinde büyüdü, sessizliği bir silah gibi kullanmayı öğrendi. Bir haber taşırken dağ yolunda sise karıştı ve kendini bu kıtada buldu. Gölgelerden korkmaz. Burada ilk kez kendisinden daha karanlık bir gölgeyle yarışıyor.',
  korsan: 'Yedi denizin haritasını ezbere bilir, ama bu kıta hiçbir haritada yok. Bir hazine gemisinin peşindeyken pusulası deli gibi dönmeye başladı ve sis güverteyi yuttu. Tabancasında tek kurşun kaldı, onu son ana saklıyor. Kaf Dağı\'nın ardında bir liman olduğuna yemin eder.',
  cin: 'Dağdaki bir okulda yıllarca tek bir kılıç hareketini çalıştı, ta ki rüzgarı kesebilene dek. Ustasının verdiği son görev, sisin içinden gelen çağrının kaynağını bulmaktı. Jian kılıcı ince ve hafiftir, o da öyle: koşarken toprağa zor değer. Bu kıtada en büyük silahı sabrı ve dengesidir.',
  agojie: 'Dahomey Krallığı\'nın kadın savaşçılarındandır, ülkesinin en güvendiği birliğin bir neferi. Bir deniz yolculuğunda gemisi sisin içinde kayboldu, kıyıya bir tek o ulaştı. Disiplini demir gibidir, cesareti ondan da sağlam. Silah arkadaşlarına geri dönmeye ant içti.',
  firavun: 'Nil kıyısındaki tahtından, ölümden sonraki yolculuğun sırrını aramak için ayrıldı. Sazdan bir kayıkla sise girdi, çıktığında karşısında bambaşka bir kıta duruyordu. Tacı ağırdır, ama yolu kimseye bırakmaz. Kaf Dağı\'nın kitaplarda yazan ebedi ufuk olduğuna inanır.',
  alman: 'Münih\'te bir bayram çadırında iki koca bardağı aynı anda taşıma rekorunu kırmaya çalışıyordu. Çadırın kapısından çıktı ve kendini sisle kaplı bir kıyıda buldu, bardaklar hala elindeydi. Bir damla dökmeden kıtayı geçmeye karar verdi. Kimse ona bunun olmayacağını söyleyemedi.',
  mim: 'Paris\'te bir köprünün üstünde her gün görünmez bir kutudan çıkmaya çalışırdı. Bir sabah kutunun kapısını gerçekten açtı ve sisin içine düştü. Hiç konuşmaz, Gölge\'ye bile yalnızca bir selam verir. Bu kıtada da görünmez duvarları vardır, ama bu kez onlardan kaçmak için koşuyor.'
};
for (const p of BOOK_STORY) { p.t = trUp(p.t); p.s = trUp(p.s); }
for (const k in CHAR_STORY) CHAR_STORY[k] = trUp(CHAR_STORY[k]);
const BOOK = { open: false, tab: 0, pg: [0, 0], wrap: new Map(), flashT: 0, noteT: 0 };
function bookOpenBit(p) { return p.bit < 0 || (SAVE.bk & (1 << p.bit)) !== 0; }
function bookUnread() { return (SAVE.bk & ~SAVE.bkRead) & 1023; }
function bookUnlock(bit) {
  if (SAVE.bk & (1 << bit)) return false;
  SAVE.bk |= 1 << bit; writeSave(); return true;
}
function wrapText(str, maxW, sc) {
  const key = str.length + '|' + maxW + '|' + sc + '|' + str.slice(0, 24);
  let L = BOOK.wrap.get(key); if (L) return L;
  L = []; let line = '';
  for (const w of str.split(' ')) { const t = line ? line + ' ' + w : w; if (textW(t, sc) <= maxW || !line) line = t; else { L.push(line); line = w; } }
  if (line) L.push(line);
  BOOK.wrap.set(key, L); return L;
}
// a small pixel book: two cream pages in a red cover, a gold clasp
function bookIcon(x, y) {
  R(ctx, x, y + 1, 13, 10, 8); R(ctx, x + 1, y + 2, 11, 8, 12); R(ctx, x + 2, y + 2, 4, 7, 15); R(ctx, x + 7, y + 2, 4, 7, 15);
  R(ctx, x + 6, y + 1, 1, 9, 8); for (let k = 0; k < 3; k++) { R(ctx, x + 3, y + 3 + k * 2, 2, 1, 4); R(ctx, x + 8, y + 3 + k * 2, 2, 1, 4); }
  R(ctx, x + 5, y + 10, 3, 2, 9);
}
function drawBookBtn() {
  const w = 104, h = 22, x = Math.round(W / 2 + 3), y = Math.round(H * 0.07) + 118;
  R(ctx, x + 2, y + 2, w, h, 8); R(ctx, x, y, w, h, 8); R(ctx, x + 1, y + 1, w - 2, h - 2, 14); R(ctx, x + 1, y + h - 3, w - 2, 2, 18);
  bookIcon(x + 5, y + 4);
  drawText('YOL DEFTERİ', x + 22, y + 8, 9, 1, 'left');
  if (bookUnread() && Math.floor(time * 2) % 2 === 0) R(ctx, x + w - 7, y + 3, 4, 4, 9);
  BTNS.push({ x, y, w, h, id: 'bkOpen' });
}
function bookPages() { return BOOK.tab === 0 ? BOOK_STORY.length : CHARS.length; }
function bookPage() {
  const i = BOOK.pg[BOOK.tab];
  if (BOOK.tab === 1) { const ch = CHARS[i]; return { t: ch.name, sub: ch.sub, s: CHAR_STORY[ch.id] || '', open: true, bit: -1 }; }
  const p = BOOK_STORY[i], open = bookOpenBit(p);
  return { t: open ? p.t : '? ? ?', sub: p.bit < 0 ? 'BAŞLANGIÇ' : p.bit < 8 ? 'BÖLÜM ' + (p.bit + 1) : 'SON', s: open ? p.s : 'BU SAYFA HENÜZ BOŞ. KIYIDAN İLERİ KOŞ, YOL AÇILDIKÇA DEFTER DE DOLAR.', open, bit: p.bit };
}
function bookMarkRead() {
  if (BOOK.tab !== 0) return;
  const p = BOOK_STORY[BOOK.pg[0]];
  if (p.bit >= 0 && bookOpenBit(p) && !(SAVE.bkRead & (1 << p.bit))) { SAVE.bkRead |= 1 << p.bit; writeSave(); }
}
function bookOpen() {
  BOOK.open = true; BOOK.flashT = 0;
  const un = bookUnread();
  if (un) { const i = BOOK_STORY.findIndex((p) => p.bit >= 0 && (un & (1 << p.bit))); if (i >= 0) { BOOK.tab = 0; BOOK.pg[0] = i; } }
  BOOK.pg[1] = SAVE.char || 0;
  bookMarkRead();
}
function bookFlip(d) {
  const n = bookPages(); BOOK.pg[BOOK.tab] = (BOOK.pg[BOOK.tab] + d + n) % n; BOOK.flashT = 0.12; bookMarkRead(); sfx('click');
}
function bookTab(t) { if (BOOK.tab === t) return; BOOK.tab = t; BOOK.flashT = 0.12; bookMarkRead(); sfx('click'); }
// the page size fits the longest text of both tabs
function bookLayout() {
  const w = Math.min(W - 12, 300), key = w + '|' + H;
  if (BOOK.lay && BOOK.lay.key === key) return BOOK.lay;
  const all = BOOK_STORY.map((p) => p.s).concat(Object.values(CHAR_STORY)), pw = w - 24;
  const maxL = (sc) => Math.max(...all.map((t) => wrapText(t, pw - 4, sc).length)), chrome = 60 + 18 + 14 + 8 + 12 + 74;
  const sc = 1, lh = 13, n = maxL(1);   // (scale 2 was tried: too heavy for running text, and the title lost its weight)
  BOOK.lay = { key, w, sc, lh, h: Math.min(H - 16, chrome + n * lh) };
  return BOOK.lay;
}
function drawBookPage() {
  dim();
  BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'bkNone' });
  const L = bookLayout(), w = L.w, h = L.h, x = Math.round(W / 2 - w / 2), y = Math.max(8, Math.round(H / 2 - h / 2));
  panel(x, y, w, h);
  bookIcon(x + 10, y + 9);
  drawText('YOL DEFTERİ', W / 2, y + 8, 9, 2, 'center', 8);
  const tw = Math.floor((w - 24) / 2);
  chip(x + 10, y + 30, tw, 20, 'bkTab0', 'SİSLER KITASI', '', BOOK.tab === 0, 9);
  chip(x + 14 + tw, y + 30, tw, 20, 'bkTab1', 'YOLCULAR', '', BOOK.tab === 1, 9);
  const p = bookPage(), px = x + 12, pw = w - 24;
  let ty = y + 60;
  // the page: a cream sheet with a darker margin line
  R(ctx, px - 4, ty - 4, pw + 8, h - 60 - 74, 18); R(ctx, px - 3, ty - 3, pw + 6, h - 60 - 76, 14);
  if (BOOK.flashT > 0) { ctx.globalAlpha = BOOK.flashT / 0.12 * 0.5; R(ctx, px - 3, ty - 3, pw + 6, h - 60 - 76, 18); ctx.globalAlpha = 1; }
  const tsc = textW(p.t, 2) <= pw ? 2 : 1;
  drawText(p.t, W / 2, ty + 2, p.open ? 9 : 4, tsc, 'center', 8); ty += tsc === 2 ? 18 : 12;
  drawText(p.sub, W / 2, ty + 2, p.open ? 11 : 4, 1, 'center'); ty += 14;
  R(ctx, px + 20, ty, pw - 40, 1, 19); ty += 8;
  if (!p.open) {   // a padlock
    const lx = Math.round(W / 2 - 7); R(ctx, lx + 3, ty, 8, 2, 4); R(ctx, lx + 2, ty + 1, 2, 6, 4); R(ctx, lx + 10, ty + 1, 2, 6, 4); R(ctx, lx, ty + 6, 14, 10, 4); R(ctx, lx + 6, ty + 9, 2, 4, 14); ty += 24;
  }
  const lines = wrapText(p.s, pw - 4, L.sc);
  for (const l of lines) { drawText(l, px + 2, ty, p.open ? 15 : 4, L.sc, 'left'); ty += L.lh; }
  // the page turner: arrows and the page number
  const ny = y + h - 64, n = bookPages(), num = (BOOK.pg[BOOK.tab] + 1) + ' / ' + n;
  for (const [d, xa] of [[-1, x + 12], [1, x + w - 12 - 30]]) {
    R(ctx, xa, ny, 30, 24, 8); R(ctx, xa + 1, ny + 1, 28, 22, 18);
    for (let i = 0; i < 7; i++) R(ctx, d < 0 ? xa + 11 + i : xa + 18 - i, ny + 12 - i, 1, 2 * i + 1, 9);
    BTNS.push({ x: xa, y: ny, w: 30, h: 24, id: d < 0 ? 'bkPrev' : 'bkNext' });
  }
  drawText(num, W / 2, ny + 9, 15, 1, 'center');
  if (BOOK.tab === 0) {   // a dot per page: gold read, cream unread, dark locked
    const n0 = BOOK_STORY.length, dx = Math.round(W / 2 - n0 * 3.5);
    BOOK_STORY.forEach((q, i) => { const o = bookOpenBit(q), un = q.bit >= 0 && o && !(SAVE.bkRead & (1 << q.bit)); R(ctx, dx + i * 7, ny + 19, 5, 3, i === BOOK.pg[0] ? 7 : un ? 15 : o ? 19 : 18); });
  }
  button('GERİ', x + 14, y + h - 32, w - 28, 24, 'bkClose', false);
}
function drawMenu() {
  if (BOOK.open) { BOOK.flashT = Math.max(0, BOOK.flashT - (frameDt || 1 / 60)); drawBookPage(); return; }
  drawMenu__v8b(); if (!UPUI.open) drawBookBtn();
}
function onButton(id) {
  if (id === 'bkNone') return;
  if (id === 'bkOpen') { sfx('click'); bookOpen(); return; }
  if (id === 'bkClose') { sfx('click'); BOOK.open = false; return; }
  if (id === 'bkTab0' || id === 'bkTab1') { bookTab(+id[5]); return; }
  if (id === 'bkPrev' || id === 'bkNext') { bookFlip(id === 'bkPrev' ? -1 : 1); return; }
  onButton__v8b(id);
}
const menuBack__v8b = window.__pxMenuBack;
window.__pxMenuBack = () => { if (BOOK.open) { BOOK.open = false; return true; } return menuBack__v8b(); };
window.addEventListener('keydown', (e) => {
  if (STATE !== 'menu' || !BOOK.open) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (e.repeat) return;
  const k = e.key;
  if (k === 'Escape' || k === 'Backspace') BOOK.open = false;
  else if (k === 'ArrowLeft' || k === 'a' || k === 'A') bookFlip(-1);
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') bookFlip(1);
  else if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'Tab') bookTab(1 - BOOK.tab);
}, true);
// a sideways swipe on the open book turns the page
{
  let sw = null;
  cvs.addEventListener('pointerdown', (e) => { sw = STATE === 'menu' && BOOK.open ? { id: e.pointerId, x: e.clientX, y: e.clientY, done: false } : null; });
  cvs.addEventListener('pointermove', (e) => {
    if (!sw || sw.done || e.pointerId !== sw.id || !BOOK.open) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, r = cvs.getBoundingClientRect(), lim = r.width * 0.12;
    if (Math.abs(dx) > lim && Math.abs(dx) > Math.abs(dy) * 1.4) { sw.done = true; bookFlip(dx < 0 ? 1 : -1); }
  });
  cvs.addEventListener('pointerup', () => { sw = null; });
}
// unlocking: the first arrival in a world (its world card), the first Zümrüdüanka carry, the end of the first full loop
function worldCard(th, n, start) {
  worldCard__v8b(th, n, start);
  WCARD.page = th >= 0 && th < 8 && bookUnlock(th);
}
function drawWorldCard() {
  drawWorldCard__v8b();
  const cols = ['#fff6dc', '#ffd890', '#c08a40'];
  if (BOOK.noteT > 0) { BOOK.noteT -= frameDt || 1 / 60; if (STATE === 'run') fxText('YOL DEFTERİNE YENİ SAYFA', W / 2, H * 0.29 + 34, 10, clamp(Math.min((2.6 - BOOK.noteT) / 0.3, BOOK.noteT / 0.5), 0, 1), cols, 0); }
  if (!WCARD.page || WCARD.th < 0 || STATE !== 'run' || dist < WCARD.start) return;
  const t = WCARD.t, D = 3.4, a = clamp(Math.min((t - 0.4) / 0.5, (D - t) / 0.7), 0, 1), y = H * 0.29;
  if (a > 0) fxText('YOL DEFTERİNE YENİ SAYFA', W / 2, y + 34, 9, a * 0.85, cols, 0);
}
function bookStep() {
  if (STATE !== 'run') return;
  if ((ANKA.ph === 'carry' && bookUnlock(8)) || (dist >= NTH * WORLD_LEN - 40 && bookUnlock(9))) BOOK.noteT = 2.6;
}
