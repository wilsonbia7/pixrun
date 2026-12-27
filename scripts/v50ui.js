/* ===================== V50 · THE PAGES IN FULL =====================
   Letters keep their pixels; everything that is a picture is laid down smooth, at the screen's own resolution, in the same place and size as before.
   ASSET SLOT (pictures 50): E50 gear (art/v50/esya50.py), S50 chests, SCNB kita and b_*, PT42/PI42 companions, IZ45/KO45/SAP45 trails and pickups, MG50 outfits, UI50 (art/v50/resim50.py), ROOMS (art/v50/oda50.py) ===== */
const u150 = () => 1 / uK();
// line weights and gaps stay what they were on the old grid; edges fall on whole dots of the screen
const fU42 = () => UPX() / 2 / uK(), hU42 = () => NET50.k() / uK(), hS42 = (v) => { const K = uK(); return Math.round(v * K) / K; };
// a picture is never drawn in steps: whatever comes from a file, and what is marked so, is smooth
{ const f = ctx.drawImage; ctx.drawImage = function (im, ...a) { if (!(im instanceof HTMLImageElement) && !im.n50) return f.call(ctx, im, ...a); const s = ctx.imageSmoothingEnabled, q = ctx.imageSmoothingQuality; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; f.call(ctx, im, ...a); ctx.imageSmoothingEnabled = s; ctx.imageSmoothingQuality = q; }; }
function pxImg(src, x, y, w, h, o) { if (!src || !(src.naturalWidth || src.width)) return false; const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(src, hS42(x), hS42(y), w, h); ctx.imageSmoothingEnabled = sm; return true; }
// ---- round corners
function pxPath(g, x, y, w, h, c) {
  const K = g === ctx ? uK() : 1, r = (v) => Math.round(v * K) / K, X = r(x), Y = r(y), X1 = r(x + w), Y1 = r(y + h), R = Math.max(0, Math.min(c * 1.15, (X1 - X) / 2.2, (Y1 - Y) / 2.2)); g.beginPath(); if (R < 0.7 || !g.roundRect) g.rect(X, Y, X1 - X, Y1 - Y); else g.roundRect(X, Y, X1 - X, Y1 - Y, R);
}
// ---- gear: one sheet of small ones, a large picture of each opened when it is first needed
const EI50 = {}, ES50 = new Image(); E50.n.forEach((n, i) => { EI50[n] = i; }); ES50.src = 'data:image/webp;base64,' + E50.sheet;
const EC50 = {}, EB50 = new Map();
function esSheet() { return ES50.complete && ES50.naturalWidth ? ES50 : null; }
function esBig50(n) { let m = EB50.get(n); if (!m) { if (!E50.big[n]) return null; m = new Image(); m.src = 'data:image/webp;base64,' + E50.big[n]; EB50.set(n, m); if (EB50.size > 24) EB50.delete(EB50.keys().next().value); } return m.complete && m.naturalWidth ? m : null; }
function esPic(n, s) {
  const i = EI50[n]; if (i === undefined) return null; if (s > 150) { const m = esBig50(n); if (m) return m; } if (EC50[n]) return EC50[n]; const S = esSheet(); if (!S) return null;
  const z = E50.s, c = pxCv(z, z); c.getContext('2d').drawImage(S, (i % E50.co) * z, Math.floor(i / E50.co) * z, z, z, 0, 0, z, z); c.n50 = 1; return (EC50[n] = c);
}
const esName = (it) => (EI50[it.b || it.id] !== undefined ? (it.b || it.id) : it.fam + it.r), artU = () => NET50.k() / uK();
function esDraw(n, cx, cy, max) { const w = Math.min(max, 200 * artU()), c = esPic(n, w * uK() > 176 ? 192 : 72); if (!c) return false; ctx.drawImage(c, hS42(cx - w / 2), hS42(cy - w / 2), w, w); return true; }
// ---- the places: 300 x 650 of their own units, whatever the picture holds; the night is already in them
function room(n, y1, o) {
  o = o || {}; const D = RMD[n], im = roomImg(n), u = auU(), aw = W / u, ah = H / u; ctx.fillStyle = D.c; ctx.fillRect(0, 0, W, H); if (!im) return; const iw = 300, ih = 650, k = im.naturalWidth / iw;
  const ox = Math.round((aw - iw) / 2), oy = Math.min(70, Math.round(y1 / u) - D.f), X = snp(ox * u), Y = snp(oy * u); ctx.save();
  if (o.z < 1) { const z = Math.max(o.z, aw / iw, y1 / Math.max(1, y1 - oy * u)); if (z < 1) { ctx.translate(W / 2, y1); ctx.scale(z, z); ctx.translate(-W / 2, -y1); } }
  const put = () => { ctx.drawImage(im, X, Y, iw * u, ih * u); const end = oy + ih; if (end < ah * 1.12) { const m = Math.min(ih - D.f - 4, Math.ceil(ah * 1.12 - end) + 2); ctx.save(); ctx.translate(0, Y + ih * u); ctx.scale(1, -1); ctx.drawImage(im, 0, (ih - m) * k, iw * k, m * k, X, -m * u, iw * u, m * u); ctx.restore(); } if (oy > 0) { ctx.save(); ctx.translate(0, Y); ctx.scale(1, -1); ctx.drawImage(im, 0, 0, iw * k, (oy + 1) * k, X, 0, iw * u, (oy + 1) * u); ctx.restore(); } };
  put(); if (ox > 0) for (const x of [X, X + iw * u]) { ctx.save(); ctx.beginPath(); ctx.rect(x === X ? 0 : x, 0, W - X - iw * u + u, H); ctx.clip(); ctx.translate(2 * x, 0); ctx.scale(-1, 1); put(); ctx.restore(); }
  const P = ROOMS[n].p; for (const q in P || {}) { const [x, y, w, h, c] = P[q], i = roomImg(n, q); if (i) { const s = i.naturalWidth / c; ctx.drawImage(i, roomFrame(D.m[q], c) * s, 0, s, i.naturalHeight, X + x * u, Y + y * u, w * u, h * u); } }
  D.g.forEach(([x, y, r, c], i) => pxGlow(X + x * u, Y + y * u, r * u, c, 0.13 + 0.16 * pbreath(i), 0.9));
  if (D.s) for (let i = 0; i < 11; i++) { const t = (time * (0.16 + 0.04 * (i % 4)) + i * 0.173) % 1, x = D.s[0] + Math.sin(i * 7.3) * D.s[2] + Math.sin(t * 5 + i) * 7 * t, y = D.s[1] - t * (90 + 13 * (i % 5)); ctx.globalAlpha = Math.min(1, (1 - t) * 2.4); dot50(X + x * u, Y + y * u, (i % 4 ? 0.36 : 0.6) * u, i % 3 ? '#ffb050' : '#fff0b0'); }
  for (let i = 0; i < 9; i++) { const t = (time * 0.035 * (1 + (i % 3) * 0.4) + i * 0.111) % 1, x = (i * 37.7 + t * 40 + Math.sin(time * 0.4 + i) * 5) % aw, y = (D.f + oy) * (0.25 + 0.75 * ((i * 0.37) % 1)) + Math.sin(time * 0.3 + i * 2) * 9; ctx.globalAlpha = 0.34 * Math.sin(t * PI); dot50(x * u, y * u, 0.45 * u, '#ffe0b0'); }
  ctx.globalAlpha = 1; ctx.restore(); pxFade(0, y1, W, Math.max(1, H - y1), '#0c050c', 0.06, 0.5);
}
function dot50(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.fill(); }
// the night was put into the pictures when they were packed
roomImg = roomRaw47;
// nothing left to darken
function dark47() {}
// ---- companions
function petIcon(p, x, y, sc) { const t = p && petPic42(p.id, true), s = Math.max(1, sc) * 16; if (t) ctx.drawImage(t, x, y, s, s); }
function petStage42(p, y, sh, own) {
  for (const q of PETS) { petPic42(q.id); petPic42(q.id, true); } const t = petPic42(p.id), k = cvs.width / W; if (!t) return; const n = t.naturalHeight, rt = t.naturalWidth / n, w = Math.min(sh + 6, n / 2 * NET50.k() / k), wx = w * rt, x = (W - wx) / 2, b = y + sh - 10, kut = p.kind === 'wisp', f = kut ? Math.sin(time * 1.7) * 2 - 14 : 0;
  if (!kut) { const r = w * (p.kind === 'human' ? 0.2 : p.kind === 'bird' ? 0.12 : 0.34); ctx.save(); ctx.translate(W / 2, b - 2); ctx.scale(1, 0.16); const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.15); g.addColorStop(0, 'rgba(14,6,18,' + (own ? 0.62 : 0.4) + ')'); g.addColorStop(1, 'rgba(14,6,18,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, 0, PI * 2); ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = own ? 1 : 0.6; ctx.drawImage(t, x, b - w + f, wx, w); ctx.globalAlpha = 1;
}
// ---- the modelled pieces of the interface
const UB50 = {}; for (const n in UI50) { UB50[n] = new Image(); UB50[n].src = 'data:image/webp;base64,' + UI50[n][2]; }
function ui3(n, x, y, k) { const q = UI42[n], i = UB50[n]; if (!q || !i || !i.complete || !i.naturalWidth) return false; const u = fU42() * (k || 1), w = q[0] * u, h = q[1] * u, s = Math.min(w / UI50[n][0], h / UI50[n][1]), a = UI50[n][0] * s, b = UI50[n][1] * s; ctx.drawImage(i, x + (w - a) / 2, y + (h - b) / 2, a, b); return true; }
// ---- trails, pickups, hats, the blade in the colour of a look
function izDraw(k, v, cx, cy, a) { const i = IZ.K.indexOf(k); if (i < 0 || !IZ.im.complete || !IZ.im.naturalWidth) return; const s = v > 2 ? 96 : 48, z = s / 2 * artU(); if (a !== undefined) ctx.globalAlpha = a; ctx.drawImage(IZ.im, v > 2 ? 144 : 48 * v, 96 * i, s, s, cx - z / 2, cy - z / 2, z, z); ctx.globalAlpha = 1; }
function koDraw(k, cx, cy, big) { const i = KO45.k.indexOf(k); if (i < 0 || !KO.im.complete || !KO.im.naturalWidth) return false; const s = big ? 144 : 80, z = s / 2 * artU(); ctx.drawImage(KO.im, 144 * i, big ? 0 : 144, s, s, cx - z / 2, cy - z / 2, z, z); return true; }
function hatDraw(k, cx, cy) { const i = ['kis', 'kul', 'toren'].indexOf(k), z = 72 * artU(); if (i < 0) { esDraw('zirh0', cx, cy, 46); return; } if (SP45.complete && SP45.naturalWidth) ctx.drawImage(SP45, 144 * i, 0, 144, 144, cx - z / 2, cy - z / 2, z, z); }
function wskDraw(S, cx, cy) {
  const im = esPic('kilic1', 72); if (!im) return; const k = S ? S.k : 'asil'; let c = WSK45[k]; if (!c) { const n = im.width; c = pxCv(n, n); c.n50 = 1; const g = c.getContext('2d'); g.drawImage(im, 0, 0); if (S) { const D = g.getImageData(0, 0, n, n), a = D.data, h = [S.steel >> 16 & 255, S.steel >> 8 & 255, S.steel & 255], m = Math.max(...h, 1); for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 8) continue; const r = a[i], G_ = a[i + 1], b = a[i + 2], w = 1 - smooth(clamp((r - b - 14) / 24, 0, 1)); if (w <= 0) continue; const l = (r + G_ + b) / 765; for (let j = 0; j < 3; j++) a[i + j] = lerp(a[i + j], Math.min(255, 255 * Math.pow(l, 1.05) * (h[j] / m * 0.86 + 0.14 * l) + 26 * l * l), w); } g.putImageData(D, 0, 0); } WSK45[k] = c; }
  const z = 72 * artU(); ctx.drawImage(c, cx - z / 2, cy - z / 2, z, z);
}
function izInit() {
  if (IZ.me || !IZ.im.complete || !IZ.im.naturalWidth) return; const T = new THREE.Texture(IZ.im); T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.flipY = false; T.colorSpace = THREE.SRGBColorSpace; T.needsUpdate = true;
  const g = new THREE.PlaneGeometry(1, 1), m = new THREE.MeshBasicMaterial({ map: T, alphaTest: 0.4, side: THREE.DoubleSide }); g.setAttribute('aC', (IZ.c = new THREE.InstancedBufferAttribute(new Float32Array(IZ.MAX * 2), 2))); IZ.c.setUsage(THREE.DynamicDrawUsage);
  m.onBeforeCompile = (sh) => { bendPatch(sh); sh.vertexShader = 'attribute vec2 aC;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (vec2(uv.x, 1.0 - uv.y) * 24.0 + aC) / vec2(120.0, 624.0);'); }; m.customProgramCacheKey = () => 'iz50';
  const o = (IZ.me = new THREE.InstancedMesh(g, m, IZ.MAX)); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.setColorAt(0, _pc.setScalar(1)); o.count = 0; scene.add(o); FG_KEEP.add && FG.on && FG_KEEP.add(o);
}
// ---- the large still in an outfit: its cloth goes the way that outfit goes, then hat, mantle, cuffs and boots are laid over it
const MO50 = {};
function sheetDress(t, id, fx, mk) {
  const im = t.image, w = im.width, h = im.height, c = pxCv(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const m = pxCv(384, 558), mg = m.getContext('2d', { willReadFrequently: true }); mg.drawImage(mk.image, 0, 0, 384, 558);
  const D = g.getImageData(0, 0, w, h), a = D.data, B = mg.getImageData(0, 0, 384, 558).data, keep = new Set(HSHK[id] || []), R = {}, M = new Map(), at = (x, y) => Math.round(B[(Math.min(557, Math.floor(y * 558 / h)) * 384 + Math.min(383, Math.floor(x * 384 / w))) * 4 + 1] / 8);
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { const i = (y * w + x) * 4, n = at(x, y); if (a[i + 3] < 128 || !n || keep.has(n)) continue; const r = R[n] || (R[n] = [0, 0, 0, 0]); if (a[i] + a[i + 1] + a[i + 2] > 90) { r[0] += a[i]; r[1] += a[i + 1]; r[2] += a[i + 2]; r[3]++; } }
  for (const n in R) { const r = R[n], q = Math.max(1, r[3]) * 255; _ofc.setRGB(r[0] / q, r[1] / q, r[2] / q); _ofc.getHSL(_ofh); const f = fx[ofRole(_ofh.h, _ofh.s, _ofh.l)]; R[n] = f || null; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (a[i + 3] < 3) continue; const n = at(x, y), f = R[n]; if (!f) continue; const k = n << 21 | (a[i] >> 1) << 14 | (a[i + 1] >> 1) << 7 | a[i + 2] >> 1; let v = M.get(k);
    if (v === undefined) { _ofc.setRGB(a[i] / 255, a[i + 1] / 255, a[i + 2] / 255); _ofc.getHSL(_ofh); const H_ = _ofh.h, s = _ofh.s, l = _ofh.l, go = H_ >= 0.075 && H_ <= 0.16 && s > 0.40 && l > 0.30 ? fx.trim : f, q = go(H_, s, l), z = 0.8 * smooth(clamp((l - 0.05) / 0.14, 0, 1)); _ofc.setHSL(wrap1(q[0]), clamp(q[1], 0, 1), clamp(lerp(l, q[2], z), 0, 1)); v = Math.round(_ofc.r * 255) << 16 | Math.round(_ofc.g * 255) << 8 | Math.round(_ofc.b * 255); M.set(k, v); }
    a[i] = v >> 16; a[i + 1] = v >> 8 & 255; a[i + 2] = v & 255;
  }
  g.putImageData(D, 0, 0); const T = new THREE.Texture(c); T.generateMipmaps = false; T.minFilter = T.magFilter = THREE.LinearFilter; T.flipY = false; T.needsUpdate = true; t.dispose();
  const ok = OUTFITS[ofShown(id) || 0].k; late50(() => { const O = MG50[id]; if (!O || !O[ok]) return; const q = new Image(); q.onload = () => { const s = w / 512, [hx, hy, hr] = O.p; g.clearRect((hx - hr) * s, 0, 2 * hr * s, hy * s); g.imageSmoothingQuality = 'high'; g.drawImage(q, 0, 0, w, h); T.needsUpdate = true; }; q.src = 'data:image/webp;base64,' + O[ok]; });
  return T;
}
// ---- the start page always shows the large still; what he wears is seen in the bag, on the road and in the ring
function wear48() { if (homePlain()) return false; for (const k of ['silah', 'zirh', 'migfer', 'eldiven', 'bot', 'pelerin']) if (SAVE.eq && SAVE.eq[k] && ITEM[SAVE.eq[k]]) return true; return false; }
/* ---- on the inner pages the living body stands in a lamp's light from the front, so the face can be read; on NİTELİK it makes room for the numbers ---- */
{ const f = homeBody, K = [-2.4, 5.0, -8.0], P0 = new THREE.Vector3(), C0 = new THREE.Color(); homeBody = function () { if (homePlain()) return f(); const i = FILL.intensity, h = hemi.intensity, s = sunL.intensity; P0.copy(FILL.position); C0.copy(FILL.color); FILL.position.set(K[0], K[1], K[2]); FILL.color.setHex(0xffe6c4); FILL.intensity = 1.05 * LI; hemi.intensity = Math.max(h, 0.78 * LI); const hx = HX47(); if (hx) { camera.setViewOffset(W, H, -hx, HWIN.y, W, H); camera.updateProjectionMatrix(); } try { f(); } finally { FILL.intensity = i; hemi.intensity = h; sunL.intensity = s; FILL.position.copy(P0); FILL.color.copy(C0); if (hx) { camera.setViewOffset(W, H, 0, HWIN.y, W, H); camera.updateProjectionMatrix(); } } }; }
