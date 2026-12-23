/* ===================== V39 · THE BOSS HAS A TEMPER =====================
   Between two attacks he may do something that is only his (a second in which he is open), and he talks: when you bleed, when he does, when you
   slip away too often, when he is tired. Beasts have no words: theirs is told by the road's voice. */
const BRK = {   // o: opening, b: your blood, l: your life is low, w: he bleeds, d: you dodge, k: he got up after a break, g: with his own gesture
  tg: { o: ['Koku aldım. İnsan kokusu!'], b: ['Ha! Ezildin mi, karınca?', 'Topuğumun altı seni bekliyor!'], l: ['Bacakların titriyor, görüyorum!'], w: ['Bu kan... benim mi?', 'Gözüme dokunma!'], d: ['Kıpır kıpır! Dur da vurayım!', 'Pire gibi zıplıyorsun!'], k: ['Diz çökmem! Bir daha asla!'], g: ['Hadi! Bir daha vur!', 'Mağaramda yer çok!'] },
  evren: { o: ['Evren seni pullarıyla dinliyor.'], b: ['Evren kanın tadını aldı.'], l: ['Halkasını daraltıyor. Acelesi yok.'], w: ['Bir pul koptu. Orman sustu.', 'Yılan ilk kez geri çekildi.'], d: ['Çatal dili boşluğu yaladı.'], k: ['Yeniden doğruldu. Öfkesi büyüdü.'], g: ['Dilini çıkardı. Seni tartıyor.', 'Pulları tek tek kabardı.'] },
  albasti: { o: ['Üşüyor musun? Gel, sarayım seni.'], b: ['Şşş... Acısı geçer.', 'Kanın ne kadar sıcak.'], l: ['Gözlerin kapanıyor. Bırak kapansın.'], w: ['Saçlarım! Saçlarıma dokunma!', 'Beni demirle mi korkutacaksın?'], d: ['Kaçma. Hep kaçarlar.', 'Sisin içinde nereye?'], k: ['Seni ninnisiz uyutacağım!'], g: ['Uyu, uyu...', 'Annen seni çağırıyor. Duydun mu?'] },
  karakus: { o: ['Karakuş seni yem sandı.'], b: ['Pençesinde senin izin var.'], l: ['Daireler çiziyor. Düşmeni bekliyor.'], w: ['Tüyleri kara kar gibi yağdı.', 'Kanadı bir an tutmadı.'], d: ['Gagası taşa çarptı.'], k: ['Yeniden kanat açtı.'], g: ['Çığlığı kuleleri çınlattı.', 'Gölgesi üstünden geçti.'] },
  yelbegen: { o: ['Ben başını yerim! Ben kolunu!'], b: ['Tadına baktım. Tuzlu!', 'Bir ısırık daha! Bana, bana!'], l: ['Bacak kimin? Paylaşalım!'], w: ['Hangi başıma vurdu bu?', 'Üçüncü başım ağlıyor!'], d: ['Sen tutacaktın! Hayır, sen!', 'Yedi ağız ıskaladı!'], k: ['Kalkın aptallar, kalkın!'], g: ['Sus! Ben konuşuyorum!', 'Açız! Hepimiz açız!'] },
  atesdevi: { o: ['Bin yıldır bir kıvılcım bekledim.'], b: ['Yan! Güzel yan!', 'Etin çabuk tutuşuyor.'], l: ['Külün rüzgâra karışacak.'], w: ['Soğuk demir... beni söndüremez!', 'Kabuğum çatladı, ateşim değil!'], d: ['Alevden kaçılmaz, yolcu.'], k: ['Körük! Daha çok körük!'], g: ['Çekicim seni özledi!', 'Bu dağ benim ocağım!'] },
  elci: { o: ['Defter açık. Sayfan boş kalmasın.'], b: ['Bir satır daha yazıldı.', 'Mürekkebim senin kanın.'], l: ['Son satıra geldik.'], w: ['Ölüyü öldüremezsin.', 'Erlik bunu da yazdı.'], d: ['Kaderden kaç adım kaçılır?'], k: ['Hesap kapanmadı.'], g: ['Ölüler adını fısıldıyor.', 'Terazi sana ağır basıyor.'] },
  buzcan: { o: ['Buzcan burnundan buz üfledi.'], b: ['Kar üstünde kızıl bir iz kaldı.'], l: ['Soluğun yavaşladı. O bunu duyuyor.'], w: ['Buz zırhı çatırdadı.', 'Kürkünden kar değil, buz döküldü.'], d: ['Pençesi donmuş göle saplandı.'], k: ['Silkindi. Kar fırtınası gibi.'], g: ['Arka ayaklarına kalktı.', 'Böğürtüsü çığ gibi indi.'] },
  kumcin: { o: ['Üç dilek mi? Üç mezar!'], b: ['Kum her yarayı bulur!', 'Bir dileğin gitti!'], l: ['Son dileğini iyi seç!'], w: ['Beni kestin mi? Kumu kestin!', 'Hah! Gıdıklandım!'], d: ['Hızlısın! Çöl daha hızlı!'], k: ['Dağılırım, yine toplanırım!'], g: ['Bak avucuma. Ne görüyorsun?', 'Zamanın akıyor, yolcu!'] },
  golge: { o: ['Geç kaldın. Ben hep buradaydım.'], b: ['Acını biliyorum. Benim de acım.', 'Kendi kılıcın bu.'], l: ['Bırak. Yolu ben bitireyim.'], w: ['Güzel. Kendinden nefret ediyorsun.', 'Beni kesince sen eksiliyorsun.'], d: ['Bunu da ben öğrettim sana.'], k: ['Işık varken ölmem.'], g: ['Aynaya bak.', 'Koş. Hep yaptığın gibi.'] },
  kokboz: { o: ['Kök Boz yelesini savurdu. Seni sınıyor.'], b: ['Toynağı yıldız gibi çaktı.'], l: ['Başını eğdi. Pes etmeni istemiyor.'], w: ['Yelesinden bir yıldız düştü.', 'Bir adım geri attı. Seni tarttı.'], d: ['Rüzgârı bile sana yetişmedi.'], k: ['Yeniden şahlandı.'], g: ['Toprağı üç kez eşeledi.', 'Kişnemesi göğü yankıladı.'] }
};
const BRK_ST = { t: 0, last: '', nA: 0, dg: 0, hp: 1, bh: 1, o: false, l: false, w: 0, brk: 0, gN: 0 };
function bark(k, force) { const L = (BRK[ARN.kind] || {})[k], S = BRK_ST; if (!L || ARN.auto || FG.ph !== 'fight' || FG.tk || FG.cue || (!force && S.t > 0)) return false; let s = L[Math.floor(Math.random() * L.length)]; if (s === S.last) s = L[(L.indexOf(s) + 1) % L.length]; S.last = s; S.t = 8.5; FG.bk = { s, t: 0 }; return true; }
function barkTick(dt) {
  const S = BRK_ST, B = FB, h = FH; S.t -= dt; if (FG.bk && (FG.bk.t += dt) > 2.6) FG.bk = null; if (FG.ph !== 'fight') { FG.bk = null; return; }
  const hp = h.hp / h.max, bh = B.hp / B.max; if (hp < S.hp - 0.01) { if (hp < 0.3 && !S.l) S.l = bark('l', true); else if (Math.random() < 0.6) bark('b'); } S.hp = hp;
  if (S.w < 2 && bh < [0.84, 0.5][S.w]) { S.w++; bark('w'); } if (S.brk > 0 && B.brk <= 0) bark('k', true); S.brk = B.brk; if (ARN.perf > S.dg) { S.dg = ARN.perf; if (ARN.perf % 2 === 1) bark('d'); }
}
// his own gesture: a second that belongs to him, and to you
const GST = {
  tg: [[{ roar: 1, aL: 1, aR: 1 }, 1.1, 'roar', 7], [{ lean: 1, aR: 1 }, 0.9, 'thud', 6]], evren: [[{ roar: 1 }, 1.0, 'hiss', 2], [{ wind: 1 }, 0.9, 'hiss', 0]], albasti: [[{ cast: 1 }, 1.1, 'wail', 0], [{ sweep: 1 }, 1.0, 'wail', 0]],
  karakus: [[{ roar: 1, open: 1 }, 1.0, 'shriek', 3], [{ roar: 1, wind: 0.6 }, 0.9, 'caw', 2]], yelbegen: [[{ roar: 1, aR: 1 }, 1.1, 'roar', 6], [{ roar: 1, sweep: 1 }, 1.1, 'grunt', 3]], atesdevi: [[{ aR: 1, roar: 1 }, 1.1, 'clang', 8], [{ roar: 1, open: 1 }, 1.0, 'lava', 4]],
  elci: [[{ cast: 1 }, 1.0, 'gong', 2], [{ aR: 1 }, 0.9, 'chain', 3]], buzcan: [[{ roar: 1, aR: 1, aL: 1 }, 1.2, 'roar', 9], [{ roar: 1 }, 1.0, 'howl', 4]], kumcin: [[{ aR: 1, aL: 1 }, 1.0, 'sand', 2], [{ cast: 1, sweep: 1 }, 1.0, 'gust', 0]],
  golge: [[{ aR: 1 }, 0.8, 'whoosh', 0], [{ cast: 1 }, 0.9, 'warp', 2]], kokboz: [[{ aR: 1, roar: 1 }, 1.0, 'neigh', 6], [{ roar: 0.7 }, 1.0, 'hoof', 4]]
};
function* fgGest() {
  const B = FB, k = ARN.kind, G = GST[k], q = G[BRK_ST.gN++ % G.length], c = EL[B.D.el].c; pose({}); yield* faceH(0.18, 6); pose(q[0]); yield q[1] * 0.38; sfx(q[2]); if (q[3]) { fgShake(q[3]); fxDust(B.x, B.z, B.r * 1.4, 6 + q[3], c, 1.6); } bark('g');
  if (k === 'kokboz' || k === 'tg' || k === 'buzcan') for (let i = 0; i < 2; i++) { yield q[1] * 0.18; fxDust(B.x + Math.sin(B.yaw) * B.r, B.z + Math.cos(B.yaw) * B.r, 0.8, 8, c, 2); sfx(k === 'kokboz' ? 'hoof' : 'thud'); fgShake(3); }
  for (let i = 0; i < 10; i++) fp(0, B.x + rnd(-1, 1) * B.r * 1.3, rnd(0.4, Math.min(5, B.D.h)), B.z + rnd(-1, 1) * B.r * 1.3, rnd(-1.5, 1.5), rnd(0.5, 3), rnd(-1.5, 1.5), rnd(0.6, 1.1), 0.14, 0.02, c, c); yield q[1] * 0.45; pose({}); yield 0.15;
}
const _fgPick__v39 = fgPick;
fgPick = (id) => {
  const S = BRK_ST, B = FB; if (!id && !ARN.auto) { if (!S.o) { S.o = true; bark('o', true); } else if (S.nA >= 2 && B.brk <= 0 && B.vis && B.oy < 0.3 && !(B.D.fly && ARN.kind !== 'karakus') && Math.random() < 0.42) { S.nA = -1; B.cur = { n: '', id: '_ges' }; B.wait = 0; B.T = {}; B.run = fgGest(); return; } S.nA++; }
  _fgPick__v39(id);
};
const _arnStart__v39 = arnStart;
arnStart = (who) => { const r = _arnStart__v39(who); if (r) { Object.assign(BRK_ST, { t: 3, last: '', nA: 0, dg: 0, hp: 1, bh: 1, o: false, l: false, w: 0, brk: 0, gN: Math.random() < 0.5 ? 0 : 1 }); FG.bk = null; LVB_CL = []; } return r; };
const _fgHead__v39 = fgHead;
fgHead = (dt) => {
  const r = _fgHead__v39(dt); if (STATE === 'run') barkTick(dt); const k = FG.bk; if (!k || FG.tk || FG.cue || FG.ph !== 'fight' || STATE !== 'run') return r;
  const a = clamp(Math.min(k.t / 0.14, (2.6 - k.t) / 0.3), 0, 1), px = fitPx(k.s, 15, W - 56), w = uiW(k.s, px) + 26, x = Math.round(W / 2 - w / 2), y = 73, n = Math.ceil(k.t * 46); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(19,9,12,0.8)'; ctx.fillRect(x + 3, y, w - 6, 23); ctx.fillRect(x, y + 3, w, 17); ctx.fillStyle = '#c8965a'; ctx.fillRect(x + 6, y + 22, w - 12, 1); ut(k.s.slice(0, n), x + 13, y + 4, px, '#ffe6c4', 'l'); ctx.globalAlpha = 1; return r;
};
