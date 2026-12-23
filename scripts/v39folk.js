/* ===================== V39 · YOL İNSANLARI =====================
   Six people of the road (art/folk.py): Ak Sakal the elder, Ozan the blind bard, Başak the shepherd girl, Temir the smith's
   apprentice, Sart the caravan man, Börü the wounded raider. One of them waits at the edge of each land's road; whoever runs in the
   lane under the light speaks with them and takes what they give. Their stories move on with every meeting (SAVE.fk counts them), and
   they speak before each part of the story. ASSET SLOT (yol insanları): fk_* models, FKP portraits. */
const fkP = (k, sh) => makeModel(cached('fk_' + k), sh !== false, MAT.vcOb);
const FKW = {
  a: { n: 'Ak Sakal', t: 'yolun yaşlısı', c: '#f0e4c4', y: 1.44, s: 0.2, ay: 1.36, l: 1 },
  o: { n: 'Ozan', t: 'kör kopuzcu', c: '#e8b070', y: 0.96, s: 0.2, ay: 0.88, l: 1, sit: 1 },
  c: { n: 'Başak', t: 'çoban kızı', c: '#ff9a84', y: 1.42, s: 0.175, ay: 1.33, l: 1, k: 0.93 },
  d: { n: 'Temir', t: 'demirci çırağı', c: '#ffb070', y: 1.42, s: 0.25, ay: 1.33, l: 1, k: 1.03 },
  e: { n: 'Sart', t: 'kervancı', c: '#e0a8f0', y: 1.44, s: 0.23, ay: 1.33, l: 1 },
  g: { n: 'Börü', t: 'yaralı akıncı', c: '#c8d0e0', y: 0.72, s: 0.23, ay: 0.62, l: 1, sit: 1 } };
const FKL = {   // [as he nears, as he passes]; one pair a meeting, the last ones come round again
  a: [['Dur demem, koşana yol yakışır.', 'Kut\'un sönmesin. Patronun önünde öfken hazır olsun.'], ['Yine mi sen? Adımların ağırlaşmış.', 'Ağırlaşan ayağın değil, yükün. Al şunu, hafifle.'], ['Senden önce kırk kişi geçti bu yoldan.', 'Hiçbiri dönmedi. Ama hiçbiri iki kez de selam vermedi.'], ['Kaf Dağı\'nı ben de gençken aradım.', 'Bulamadım. Çünkü yalnız koştum. Sen yalnız değilsin.'], ['Selam olsun yolcu.', 'Yolun açık, öfken hazır olsun.']],
  o: [['Ayak sesin tanıdık. Bir türküde duymuştum.', 'Dinle, altın bile bu ezgiye gelir!'], ['Gözüm görmez ama yolu duyarım.', 'Önünde bir kapı var, ardında bir nefes. Türküm seninle.'], ['Türkünün ilk dizesini buldum: "Koştu, dönmedi."', 'Beğenmedin mi? Dön de değiştireyim.'], ['Son dizeyi yazamıyorum.', 'Çünkü sonunu sen koşacaksın.'], ['Kopuzum seni bekliyordu.', 'Çal desen de çalarım, dur desen de.']],
  c: [['Oğlağımı gördün mü? Boynunda çan var!', 'İleride olmalı, ne olur yakala onu!'], ['Yine kaçtı! Bu sefer yemin ederim bağlamıştım.', 'İleri koştu, çanını dinle!'], ['Ağabeyim de bu yoldan gitti. Akıncılara katıldı.', 'Oğlak onun kokusunu alıyor galiba. Peşinden koş!'], ['Ağabeyimin adı Börü. Rastlarsan söyle...', 'Eve dönsün. Oğlak da dönsün, yakala onu!'], ['Bil bakalım kim kaçtı?', 'Evet, yine o. İleride!']],
  d: [['Usta "ilk kılıcını yolda döv" dedi.', 'Ver kılıcını! Tamam, bilendi.'], ['Senin kılıcın kaç patron gördü?', 'Birini daha görsün diye keskinleştirdim.'], ['Gökten düşen demiri arıyorum, yıldız demirini.', 'Bulursan bana getir. Şimdilik bu keskinlik yeter.'], ['Ustam yıldız vadisine gitti, dönmedi.', 'Kılıcın onun örsünde dövülmüş. Tanıdım sesinden.'], ['Örs sıcak, kılıç sıcak!', 'Bilendi. Hadi, koş!']],
  e: [['Kervan geçti, ben kaldım. Mal burada!', 'İlk alışveriş benden. Demir al, dua et.'], ['Altının varsa malım da var.', 'Kut taşı! Kelepir! Pişman olmazsın.'], ['Erlik\'in elçisi de benden mal aldı.', 'Parası soğuktu. Seninki sıcak, seni severim.'], ['Bütün mal sende kalsın, sen kazan yeter.', 'Tamam tamam, yarısı. Ben yine tüccarım.'], ['Bugün pazarın bereketi sensin!', 'Al götür, gözüm arkada kalmaz.']],
  g: [['Geç git. Bir akıncıya kimse durmaz.', 'Durdun mu? Al kalkanımı. Bana ağır geliyor.'], ['Yine sen. Yaram kapanıyor.', 'Bizi yola Erlik saldı. Ben artık onun adamı değilim.'], ['Bir kız kardeşim var, keçi güder.', 'Başak\'ı gördün mü? Yaşadığımı... söyleme. Utanırım.'], ['Oğlağın çanını duydum bu gece.', 'Eve döneceğim. Önce senin arkanı koruyayım.'], ['Kalkanım senin, yolcu.', 'Ben yolu tutarım.']] };
const FK_GIFT = { a: ['Öğüt', 'Patronda öfken hazır'], o: ['Türkü', 'Mıknatıs ve çift puan'], c: ['Oğlağı yakala', 'Çanın sesi ileride'], d: ['Bilenmiş kılıç', 'Patrona +%15 hasar'], e: ['Alışveriş', ''], g: ['Kalkan', 'Bir vuruşu karşılar'] };
const FK = { on: false, k: 'a', z: 0, s: 1, st: 0, t: 0, R: {}, kid: null, rage: 0, dmg: 0, done: new Set(), box: null, boxT: 0, last: '' };
Object.assign(SAVE, { fk: SAVE.fk && typeof SAVE.fk === 'object' ? SAVE.fk : {} });
const fkN = (k) => (SAVE.fk && SAVE.fk[k]) | 0;
function fkRig(k) {
  if (FK.R[k]) return FK.R[k]; const D = FKW[k], g = new THREE.Group(), R = { g, k }, J = (x, y, z, m) => { const q = lvJ(R.in, x, y, z); q.add(fkP(k + m)); return q; };
  R.in = lvJ(g, 0, 0, 0); R.in.scale.setScalar(1.34 * (D.k || 1)); R.b = lvJ(R.in, 0, 0, 0); R.b.add(fkP(k + 'b')); R.h = J(0, D.y, k === 'g' ? 0.04 : k === 'o' ? 0.03 : 0, 'h'); R.a = J(D.s, D.ay, k === 'g' ? 0.05 : k === 'o' ? 0.03 : 0, 'a'); R.l = J(-D.s, D.ay, k === 'g' ? 0.05 : k === 'o' ? 0.03 : 0, 'l');
  const near = k === 'd' ? ['anvil', 0.05, -0.75] : k === 'a' ? ['fire', -0.95, -0.5] : k === 'o' ? ['fire', 0.95, -0.7] : k === 'e' ? ['load', 0.9, 0.55] : null; if (near) { const n = fkP(near[0]); n.position.set(near[1], 0, near[2]); n.scale.setScalar(k === 'e' ? 1.15 : near[0] === 'fire' ? 0.66 : 1); R.in.add(n); R.near = n; }
  if (k === 'c') { R.kid = null; } g.visible = false; scene.add(g); FK.R[k] = R; return R;
}
function fkPose(R, t, talk, near) {   // breathing, looking, each one busy with his own work; near 0..1: he turns to the runner
  const k = R.k, br = Math.sin(t * 1.7), T = talk ? Math.sin(t * 9) * 0.05 + Math.sin(t * 5.3) * 0.05 : 0; R.b.scale.set(1 + br * 0.006, 1 + br * 0.008, 1 + br * 0.012); R.b.rotation.z = Math.sin(t * 0.8) * 0.012; R.h.position.y = FKW[k].y + br * 0.006;
  R.h.rotation.set(T + (k === 'o' ? -0.08 : 0), Math.sin(t * 0.55) * 0.22 * (1 - near), Math.sin(t * 0.7) * 0.05 + (talk ? Math.sin(t * 3.1) * 0.06 : 0)); R.a.rotation.set(0, 0, 0); R.l.rotation.set(0, 0, 0); const g = talk ? Math.max(0, Math.sin(t * 2.6)) : 0;
  if (k === 'a') { R.a.rotation.x = Math.sin(t * 0.8) * 0.02; R.l.rotation.set(0.15 + g * 0.8, 0, -0.1 - g * 0.3); }
  else if (k === 'o') { const st = Math.sin(t * (talk ? 6 : 8.5)); R.a.rotation.set(-0.25 + st * 0.12, 0, -0.62 + st * 0.05); R.l.rotation.set(-0.35, 0, -0.5 + Math.sin(t * 2.1) * 0.12); R.h.rotation.z += Math.sin(t * 2.1) * 0.09; R.b.rotation.z = Math.sin(t * 2.1) * 0.035; }
  else if (k === 'c') { const w = near > 0.02 && !talk ? 1 : 0; R.l.rotation.set(w ? 2.5 : 0.2 + g * 0.9, 0, w ? -0.3 + Math.sin(t * 11) * 0.35 : -0.12); R.in.position.y = w ? Math.abs(Math.sin(t * 6)) * 0.09 : 0; }
  else if (k === 'd') { const u = (t * 1.15) % 1, h = talk ? 0.15 : u < 0.62 ? smooth(u / 0.62) : 1 - Math.pow((u - 0.62) / 0.38, 3) * 1.0; R.a.rotation.set(-0.5 + h * 1.7, 0, -0.1); R.l.rotation.set(0.05, 0, 0.18); R.b.rotation.x = talk ? 0 : -0.1 + h * 0.12; if (!talk && u < R.u && R.g.visible) { R.hit = true; } R.u = u; }
  else if (k === 'e') { R.a.rotation.set(0.25 + g * 0.35, 0, 0.1); R.l.rotation.set(0.2 + g * 0.9, 0, -0.35 - g * 0.3); R.h.rotation.z += 0.05; }
  else if (k === 'g') { R.a.rotation.set(0.35 + g * 0.6, 0, 0.12); R.l.rotation.set(0.1, 0, 0.5); R.h.rotation.x -= (1 - near) * 0.28; R.b.rotation.x = br * 0.012; }
}
function fkFlame(R, wz) { if (!R.near || !(R.k === 'a' || R.k === 'o') || Math.random() > 0.55 * FR) return; const c = Math.cos(R.g.rotation.y), s = Math.sin(R.g.rotation.y), q = R.in.scale.x * R.g.scale.x, x = R.near.position.x * q, z = R.near.position.z * q; addPart(R.g.position.x + x * c + z * s + rnd(-0.1, 0.1), rnd(0.15, 0.4), wz - (z * c - x * s) + rnd(-0.1, 0.1), rnd(-0.15, 0.15), rnd(0.9, 2.0), 0, rnd(0.35, 0.7), pick([0xff8a30, 0xffc050, 0xff5a20]), rnd(0.07, 0.15), 0.6, true); }
function fkPlan(z0, zE, k) {   // a breather: the road is open, the light stands on the lane beside the one who waits
  if (FK.on || BIO.on) return false; const U = Math.max(15, speed || 14), len = 3.4 * U + 26; if (z0 + len > zE) return false; const th = themeAt(z0 + 10), w = Math.floor(z0 / WORLD_LEN);
  if (!k) { const K = 'aocdeg', o = Math.floor(hash((RUN8.seed % 9973) + 71) * 6); k = K[(o + w * 5) % 6]; if (w === 0 && !raceLive() && !V26.seed) { if (!fkN('a')) k = 'a'; else if (!fkN('c') && fkN('a') < 3) k = 'c'; }   /* a shared road never depends on whose phone it is */ }
  const s = chance(0.5) ? 1 : -1, z = z0 + 2.7 * U + 8; Object.assign(FK, { on: true, k, z, s, st: 0, t: 0, zE: z0 + len, U, x: s * (ROAD_HALF + 0.75) }); clearProps(s, z - 16, z + 18, 7.8);
  for (let d = 10; d < 2.1 * U; d += 1.6) addCoin(d < 1.05 * U ? 0 : s, z0 + d, 0.7); if (tierFor(z0) > 0) { const L = OB_KINDS.low[th].filter((q) => OBK[q].t === 'low' && q !== 'meteor' && q !== 'rollog'); addObs(pick(L), -s, z0 + 1.5 * U, th); }
  SP.cursor = z0 + len; for (let i = 0; i < 3; i++) SP.busy[i] = Math.max(SP.busy[i], z0 + len);
  if (k === 'c') { FK.kz = z0 + len + 6 + 2.1 * U; FK.kl = pick([-1, 0, 1]); FK.kst = 0; for (let i = 0; i < 6; i++) addCoin(FK.kl, FK.kz - 10 + i * 1.6, 0.7); SP.cursor = FK.kz + 0.9 * U; for (let i = 0; i < 3; i++) SP.busy[i] = Math.max(SP.busy[i], SP.cursor); } else FK.kst = -1;
  return true;
}
function fkBeam() { if (FK.bm) return FK.bm; const m = new THREE.Mesh(cached('v39:fkbeam', () => { const g = puTallBeamGeo(0xffdc9a); g.scale(1.05, 0.34, 1.05); return g; }), MAT.puBeam); m.renderOrder = 3; m.visible = false; scene.add(m); return FK.bm = m; }
function fkSay(k, s, t) { FK.box = { k, s, n: 0, t: 0, d: t || 2.6 }; }
function fkGive(k) {
  const n = fkN(k); let G = FK_GIFT[k].slice(); SAVE.fk[k] = n + 1; sfx('kut'); buzz(18); flash = Math.max(flash, 0.06); fkBurst();
  if (k === 'a') { FK.rage = 45; if (HP.v < HP.max) HP.v = Math.min(HP.max, HP.v + 25); } else if (k === 'o') { activatePU('magnet'); activatePU('x2'); } else if (k === 'd') { FK.dmg = 0.15; sfx('clang'); } else if (k === 'g') activatePU('shield');
  else if (k === 'e') { const free = n === 0, c = 60, ok = free || coinsRun >= c, i = n % 2, q = i ? 2 : 14; if (ok) { if (!free) { coinsRun -= c; G[1] = c + ' altına '; } matAdd(i, q); G = [free ? 'Sart\'tan armağan' : 'Alışveriş', (free ? '' : G[1]) + q + ' ' + (i ? 'kut taşı' : 'demir')]; } else G = ['Altının yetmedi', c + ' altınla yine gel']; }
  FK.got = { a: G[0], b: G[1], t: 0 }; writeSave();
}
function fkBurst() { rfx('wave', PL.x, 0.9, dist + 1.2, 4.2, 3.2, 0.5, ['#fff4d0', '#ffd070', '#c8741c']); for (let i = 0; i < 16; i++) addPart(PL.x + rnd(-0.6, 0.6), rnd(0.3, 1.8), dist + rnd(0, 1), rnd(-2, 2), rnd(2, 5), speed * 0.9 + rnd(-2, 2), rnd(0.5, 0.9), 0xffd880, 0.08, -7, true); }
function fkOff() { FK.on = false; for (const k in FK.R) FK.R[k].g.visible = false; if (FK.bm) FK.bm.visible = false; if (FK.kid) FK.kid.g.visible = false; }
function fkKid() { if (FK.kid) return FK.kid; const g = new THREE.Group(), m = fkP('kid'); m.scale.setScalar(1.5); m.rotation.y = PI; g.add(m); scene.add(g); return FK.kid = { g, m }; }
function fkTick(dt) {
  if (FK.box) { const B = FK.box; B.t += dt; B.n += dt * 62; if (B.t > B.d) FK.box = null; } if (FK.got && (FK.got.t += dt) > 3.4) FK.got = null;
  if (STATE === 'story') return; if (!FK.on) return; if (STATE === 'menu' || STATE === 'over' || dist > Math.max(FK.zE, FK.kz && FK.kst >= 0 ? FK.kz : 0) + 40 || FK.z - dist > 420 || ARN.on) { fkOff(); if (STATE === 'menu') FK.box = FK.got = null; return; }
  const F = FK, a = F.z - dist, R = fkRig(F.k), tt = a / Math.max(12, speed), near = clamp(1 - (a - 14) / 30, 0, 1); R.g.visible = a < 150 && a > -14; F.t += dt;
  if (R.g.visible) { R.g.scale.setScalar(1); if (a < 60) fkFlame(R, F.z); R.g.position.set(F.x, 0, zOf(F.z)); const face = -F.s * (0.5 + near * 0.6); R.g.rotation.y = PI + (F.s > 0 ? -1 : 1) * -(0.35 + near * 0.55); fkPose(R, F.t, !!(F.box && F.box.k === F.k && F.box.n < F.box.s.length + 6), near); if (R.hit) { R.hit = false; if (a < 60) { sfx('clang'); for (let i = 0; i < 6; i++) addPart(F.x - F.s * 0.7, 1.1, F.z - 0.4, rnd(-2, 2), rnd(1, 4), rnd(-1, 1), 0.4, 0xffb050, 0.05, -10, true); } } }
  const bm = fkBeam(); bm.visible = F.st < 2 && a > -1 && a < 150; if (bm.visible) { bm.position.set(laneX(F.s), 0, zOf(F.z)); }
  if (F.st === 0 && tt < 2.9) { F.st = 1; tutorialT = Math.min(tutorialT, 0.4); const L = FKL[F.k], n = fkN(F.k), q = L[n < L.length ? n : 1 + (n % (L.length - 1))]; F.q = q; fkSay(F.k, q[0], 3.2); sfx('page'); }
  if (F.st === 1 && a < 0.5) { F.st = 2; if (Math.abs(PL.x - laneX(F.s)) < 1.3 && !PL.dead) { fkGive(F.k); fkSay(F.k, F.q[1], 3); F.met = true; } else { fkSay(F.k, F.k === 'c' ? 'Duymadı... Oğlak ileride!' : 'Bir dahaki sefere, yolcu.', 1.7); F.met = false; } }
  if (F.kst === 0 || F.kst === 1) {
    const K = fkKid(), b = F.kz - dist; K.g.visible = b < 120; if (F.kst === 0) { const h = Math.abs(Math.sin(time * 5.2)); K.g.position.set(laneX(F.kl) + Math.sin(time * 1.3) * 0.25, h * 0.32, zOf(F.kz)); K.g.rotation.set(-0.12 + h * 0.2, Math.sin(time * 1.7) * 0.7, 0); K.m.scale.set(1.5, 1.5 * (0.94 + h * 0.1), 1.5); if (a < -4) { bm.visible = b > -1 && b < 120; bm.position.set(laneX(F.kl), 0, zOf(F.kz)); }
      if (b < 1.2 && b > -1.5 && Math.abs(PL.x - laneX(F.kl)) < 1.2 && !PL.dead) { F.kst = 1; F.kt = 0; const g = 60 + 20 * Math.min(4, fkN('c')); coinsRun += g; matAdd(1, 1); sfx('coin'); sfx('kut'); buzz(24); fkBurst(); F.got = { a: 'Oğlağı buldun!', b: '+' + g + ' altın · +1 kut taşı', t: 0 }; fkSay('c', pick(['Buldun onu! Sana borcum var.', 'Canım oğlağım! Sağ ol yolcu!', 'Çanını duydum! Yaşa!']), 3); } else if (b < -1.5) F.kst = 2; }
    else { F.kt += dt; const u = F.kt, h = Math.abs(Math.sin(u * 9)); K.g.position.set(lerp(laneX(F.kl), F.s * (ROAD_HALF + 5), clamp(u / 1.3, 0, 1)), h * 0.6, zOf(dist + 2 + u * 7)); K.g.rotation.set(-0.2 + h * 0.3, -F.s * 1.1, 0); if (u > 1.4) { F.kst = 2; } }
  } else if (F.kst === 2 && FK.kid && FK.kz - dist < -12) FK.kid.g.visible = false;
}
const FKH = {}; for (const k in FKP) { FKH[k] = new Image(); FKH[k].src = FKP[k]; }
function fkBox(k, s, n, x, y, w, G) {   // the talk: a picture, a name, what is said
  const D = FKW[k], me = k === 'h', im = FKH[k], tx = me ? x + 16 : x + 78, tw = w - (me ? 32 : 92), px = 15, L = wrp(s, px, tw), st = pst(px), h = Math.max(me ? 58 : 76, 36 + L.length * st + (G ? 26 : 0)); pnl(x, y, w, h, 'b', { line: 'rgba(236,206,146,0.40)' });
  if (!me && im && im.complete && im.naturalWidth) { ctx.fillStyle = '#2a1420'; ctx.fillRect(x + 9, y + 8, 60, 60); bimg(im, x + 9, y + 8, 60, 60); ctx.strokeStyle = '#c08a44'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 9, y + 8, 60, 60); }
  const nm = me ? 'Sen' : D.n; ut(nm, tx, y + 9, 15, me ? '#ffd45a' : D.c, 'l', true); if (!me) { const q = uiW(nm, 15); ut(cutPx(D.t, 12, tw - q - 8), tx + q + 7, y + 11, 12, UC.mut, 'l'); } let c = Math.floor(n); L.forEach((l, i) => { if (c > 0) ut(l.slice(0, c), tx, y + 29 + i * st, px, UC.txt, 'l'); c -= l.length + 1; }); if (G) { const u = clamp(G.t / 0.25, 0, 1), gy = y + h - 24; ctx.fillStyle = 'rgba(255,212,90,' + (0.16 + 0.3 * (1 - u)) + ')'; ctx.fillRect(x + 78, gy - 3, w - 88, 20); const q = fitPx(G.a, 15, tw * 0.6), q2 = uiW(G.a, q); ut(G.a, x + 84, gy, q, '#ffd45a', 'l', true); if (G.b) utf(G.b, x + 84 + q2 + 9, gy + 1, w - 100 - q2, 13, '#fff4da', 'l'); } return h;
}
const fkY = () => (Object.keys(PU_NAME).some((k) => ACTIVE[k] > 0) ? 116 : 86);
function fkDraw() {
  if (STATE !== 'run' || ARN.on) return; const B = FK.box; if (B) { const a = clamp(Math.min(B.t / 0.16, (B.d - B.t) / 0.25), 0, 1), w = Math.min(W - 20, 360); ctx.globalAlpha = a; fkBox(B.k, B.s, B.n, (W - w) / 2, fkY() - (1 - a) * 14, w, FK.got); ctx.globalAlpha = 1; }
}
const _drawHUD__fk = drawHUD; drawHUD = function () { const r = _drawHUD__fk(); fkDraw(); return r; };
const _uiBusy__fk = uiBusyBands; uiBusyBands = function () { const b = _uiBusy__fk(); if (STATE === 'run' && FK.box) b.push([fkY() - 6, fkY() + 108]); return b; };
const _lifeTick__fk = lifeTick; lifeTick = function (dt) { _lifeTick__fk(dt); fkTick(dt); };
const _fgHurtBoss__fk = fgHurtBoss; fgHurtBoss = function (m, g, o) { return _fgHurtBoss__fk(FK.dmg ? m * (1 + FK.dmg) : m, g, o); };
const _arnStart__fk = arnStart; arnStart = function (who) { const r = _arnStart__fk(who); if (r) { fkOff(); FK.box = FK.got = null; if (FK.rage) { FH.rage = Math.min(100, FH.rage + FK.rage); FK.rage = 0; FG.say = { n: 'Ak Sakal\'ın öğüdü: öfken hazır', t: 0 }; } else if (FK.dmg) FG.say = { n: 'Temir\'in bilediği kılıç', t: 0 }; } return r; };
const _arnEnd__fk = arnEnd; arnEnd = function (h) { FK.dmg = 0; return _arnEnd__fk(h); };

/* ---- the people speak before each part of the story: STK_D[chapter][part] = [who, line] … ; h = the runner */
const STK_D = [
  [[['a', 'Kaf Dağı\'na gidiyorsun demek. Dokuz diyar, dokuz bekçi.'], ['h', 'Kaç kişi vardı?'], ['a', 'Hiç kimse. Belki de sen saymayı değiştirirsin.']],
   [['c', 'Dur! Oğlağım o izlerin olduğu yere kaçtı!'], ['h', 'Bu izler çok büyük.'], ['c', 'Tek ayak. Tek göz. Oğlağım ise tek başına...']],
   [['a', 'Tepegöz\'ün gözü ateş gibi bakar, ama yalnız önünü görür.'], ['h', 'Yanından dolanırım.'], ['a', 'İşte şimdi yolcu oldun.']]],
  [[['e', 'Bataklığa mal getirdim, malı bataklık aldı!'], ['h', 'Yolu biliyor musun?'], ['e', 'Yol mu? Burada yol sana bakar, sen ona değil.']],
   [['o', 'O sesi duyuyor musun? Ezgisi güzel, sözleri yok.'], ['h', 'Kim söylüyor?'], ['o', 'Albastı. Sözleri dinleyenlerden alıyor.']],
   [['o', 'Kulağını bana ver, ona değil. Ben çalarken koş.'], ['h', 'Ya kopuzun susarsa?'], ['o', 'O zaman sen türkü söyle.']]],
  [[['d', 'Ustam bu kulenin çanını dökmüş. Yüz yıl önce!'], ['h', 'Ustan yüz yaşında mı?'], ['d', 'Sormadım. Çekici hâlâ ağır.']],
   [['g', 'Uzak dur benden. Ben sizi avlayanlardanım.'], ['h', 'Yaralısın.'], ['g', 'Karakuş dost düşman ayırmaz. Taşları o bırakıyor.']],
   [['g', 'Kanatları yere yakınken vur. Gökteyken yalnız kaç.'], ['h', 'Neden yardım ediyorsun?'], ['g', 'Bana su veren ilk kişisin.']]],
  [[['a', 'Bu kristaller sesi saklar. Ne söylersen geri gelir.'], ['h', 'Birinin adını duydum. Benimkini.'], ['a', 'Öyleyse buradan daha önce geçtin.']],
   [['c', 'Kristalin içinde ağabeyimi gördüm sandım!'], ['h', 'Adı neydi?'], ['c', 'Börü. Akıncı oldu. Eve bir daha yazmadı.']],
   [['o', 'Yedi baş, yedi ses. Hepsi ayrı makamda bağırır.'], ['h', 'Hangisini dinleyeyim?'], ['o', 'Susanı. Isıracak olan odur.']]],
  [[['d', 'Bu sıcakta demir kendi kendine eriyor!'], ['h', 'Geri dön Temir.'], ['d', 'Ustam geri dönmedi. Ben de dönmem.']],
   [['e', 'Sana doğruyu söyleyeyim: Elçi benden zincir aldı.'], ['h', 'Kimin için?'], ['e', 'Senin için. Pahalıya sattım, o yüzden sağlamdır.']],
   [['d', 'Dağın kalbi bir ocak. Ateş Devi de onun körüğü.'], ['h', 'Ocak nasıl söner?'], ['d', 'Nefesi kesilince. Vur ve bekleme!']]],
  [[['g', 'Buradan sonrası Erlik\'in evi. Ben bu kapıdan yemin ederek çıktım.'], ['h', 'Hangi yemin?'], ['g', 'Seni ona götürme yemini.']],
   [['g', 'Yeminimi bozdum. Fısıltılar artık benim adımı da söylüyor.'], ['h', 'Başak seni arıyor.'], ['g', 'Biliyorum. Oğlağın çanını duydum.']],
   [['a', 'Elçi söz getirir. Sözü bitirmesine izin verme.'], ['h', 'Ne diyecek?'], ['a', 'Kim olduğunu. Bunu ondan duyma, kendin bul.']]],
  [[['c', 'Oğlağım üşüyor! Ben üşümüyorum. Belki biraz.'], ['h', 'Ağabeyini buldum.'], ['c', 'Biliyordum! Oğlak söylemişti!']],
   [['e', 'Buz sattım bir kere. Çölde. En iyi işimdi.'], ['h', 'Altımızda bir şey yürüyor.'], ['e', 'O zaman üstünde pazarlık etmeyelim.']],
   [['d', 'Kılıcını ateşte tuttum. Buza değince bağıracak.'], ['h', 'Ya kırılırsa?'], ['d', 'Benim dövdüğüm mü? Kırılmaz. Sanırım.']]],
  [[['o', 'Kumun sesi yağmura benzer. Kanma.'], ['h', 'Türkü bitti mi?'], ['o', 'Son dize eksik. Sen eksiksin.']],
   [['e', 'O kenti ben de gördüm. İçinde benim dükkânım vardı.'], ['h', 'Serap o.'], ['e', 'Kirası yine de yüksekti.']],
   [['c', 'Ağabeyimle konuştum! Akşama eve geliyor.'], ['h', 'Sen de git.'], ['c', 'Önce seni uğurlayacağız. Hepimiz.']]],
  [[['d', 'Yıldız demiri! Ustamın çekici de burada, taşın üstünde.'], ['h', 'Ustan?'], ['d', 'Çekici bırakıp ileri yürümüş. Demek ki yol var.']],
   [['g', 'Akıncılar arkandan gelmeyecek. Yolu ben tutuyorum.'], ['h', 'Eve dön Börü.'], ['g', 'Dönüyorum. Ama son türküyü duymadan değil.']],
   [['a', 'Senden önce geçen kırk kişi vardı ya. Hepsi sendin.'], ['h', 'Hepsi yalnızdı.'], ['a', 'Bu sefer değil. Koş yolcu, biz buradayız.']]]
];
const STKS = { i: -1, n: 0, L: null, R: null };
function stkList() { const C = STK_D[STORY.ch], p = STORY.part >= 0 ? STORY.part : 0; return C && C[p] || null; }
const stkWho = () => { const L = stkList(); if (!L) return null; for (const q of L) if (q[0] !== 'h') return q[0]; return null; };
const _storyBegin__fk = storyBegin; storyBegin = function (ch) { fkOff(); FK.box = FK.got = null; FK.rage = FK.dmg = 0; const r = _storyBegin__fk(ch); STKS.i = -1; STKS.n = 0; STKS.L = STATE === 'story' ? stkList() : null; return r; };
const _storyTap__fk = storyTap; storyTap = function () {
  const L = STKS.L; if (!L || STATE !== 'story') return _storyTap__fk(); if (STKS.i < 0) { if (STORY.typed < stLore(STORY.ch).length) return _storyTap__fk(); STKS.i = 0; STKS.n = 0; sfx('page'); return; }
  if (STKS.n < L[STKS.i][1].length) { STKS.n = 999; sfx('click'); } else if (STKS.i < L.length - 1) { STKS.i++; STKS.n = 0; sfx('page'); } else { fkOff(); storyGo(); }
};
const _storyIntroUpdate__fk = storyIntroUpdate; storyIntroUpdate = function (dt) {
  _storyIntroUpdate__fk(dt); const k = stkWho(); if (!k || !STKS.L) return; if (STKS.i >= 0) STKS.n += dt * 48; const R = fkRig(k), t = STORY.it, u = smooth(clamp((t - 0.2) / 1.0, 0, 1)); for (const q in FK.R) FK.R[q].g.visible = q === k; const sit = FKW[k].sit;
  R.g.position.set(PL.x + 2.1, 0, zOf(dist + (sit ? 2.6 : 2.2))); R.g.rotation.y = PI * 0.8; R.g.scale.setScalar(0.88); fkFlame(R, dist + (sit ? 2.6 : 2.2)); fkPose(R, t, STKS.i >= 0 && STKS.L[STKS.i][0] !== 'h' && STKS.n < STKS.L[STKS.i][1].length + 8, 1); if (R.kid === null) { const K = fkKid(); K.g.visible = true; K.g.position.set(PL.x + 1.25, Math.max(0, Math.sin(t * 4)) * 0.14, zOf(dist + 1.5)); K.g.rotation.set(0, PI + 0.5 + Math.sin(t) * 0.3, 0); } R.hit = false;
};
const _drawStoryIntro__fk = drawStoryIntro; drawStoryIntro = function () {
  if (!STKS.L || STKS.i < 0) return _drawStoryIntro__fk(); BTNS.push({ x: 0, y: 0, w: W, h: H, id: 'stTap' }); pxFade(0, 0, W, Math.round(H * 0.16), '#150a0e', 0.7, 0); ut('Bölüm ' + (STORY.ch + 1) + (STORY.part >= 0 ? ' · ' + ROMAN[STORY.part] + '. kısım' : ''), W / 2, Math.max(26, H * 0.06), 15, UC.gold, 'c', true);
  let y = H - 18; const L = STKS.L, w = Math.min(W - 16, 420), x = (W - w) / 2, hs = L.slice(0, STKS.i + 1).map((q) => { const me = q[0] === 'h', px = 15; return Math.max(me ? 58 : 76, 36 + wrp(q[1], px, w - (me ? 32 : 92)).length * pst(px)); }); const lo = Math.max(0, STKS.i - 1); for (let i = STKS.i; i >= lo; i--) { y -= hs[i] + (i === STKS.i ? 20 : 8); const now = i === STKS.i; ctx.globalAlpha = now ? 1 : 0.62; fkBox(L[i][0], L[i][1], now ? STKS.n : 999, x, y, w); } ctx.globalAlpha = 1;
  if (STKS.n >= L[STKS.i][1].length && Math.floor(time * 2.4) % 2 === 0) ut(STKS.i < L.length - 1 ? 'Devam için dokun' : 'Koşmak için dokun', W / 2, H - 26, 14, UC.gold, 'c', true);
};
const _toMenu__fk = toMenu; toMenu = function () { fkOff(); FK.box = FK.got = null; STKS.L = null; return _toMenu__fk(); };
