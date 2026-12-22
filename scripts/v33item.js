/* ===== V33 · GEAR MODELS: every weapon and armour piece comes from Blender (art/items.py), the same model in the hand, on the icon and in
   the loot. A weapon stands along +y, grip at the origin, four times life size; here it is laid into the fist.
   ASSET SLOT (gear): MODELS['it:<family>:<rarity>'], 'mt:<material>' ===== */
const WHOLD = {   // family: [angle of the shaft from "up" toward the toes, turn round its own axis (broad heads face the camera behind), extra size]
  kilic: [2.25, 1.57, 1], hancer: [2.4, 1.57, 1.1], cift: [2.3, 1.57, 1], topuz: [2.25, 0, 1], balta: [2.25, 0, 1.05], balyoz: [2.2, 0.35, 1.05], mizrak: [2.0, 0, 1], tirpan: [2.1, 3.14, 1.05], kamci: [2.2, 0, 0.95],
  asa: [2.05, 0, 1], yay: [0, 0, 1.05], arbalet: [-1.75, 0, 1], sapan: [2.3, 0, 1], bumerang: [1.57, 0, 1] };
const WSC = 0.27, itKey = (fam, r) => 'it:' + fam + ':' + r;
function itSkin(g, r) {   // a weapon skin: the polished parts take the skin's steel
  const S = WSKIN.find((s) => s.k === SAVE.wskin); if (!S || !g || !g.attributes.aSpec) return g;
  const o = g.clone(), c = o.attributes.color = g.attributes.color.clone(), sp = g.attributes.aSpec, a = new THREE.Color(S.steel), b = new THREE.Color(S.steelD), t = new THREE.Color(S.trim);
  for (let i = 0; i < c.count; i++) { const s = sp.getX(i); if (s < 0.45) continue; const Y = Math.min(1, (c.getX(i) + c.getY(i) + c.getZ(i)) / 3 * 1.25), hot = c.getX(i) > c.getZ(i) * 1.5, k = hot ? t : a, q = hot ? 0.5 : 1; c.setXYZ(i, lerp(b.r, k.r, Y * q + (1 - q)) * (0.35 + 0.75 * Y), lerp(b.g, k.g, Y * q + (1 - q)) * (0.35 + 0.75 * Y), lerp(b.b, k.b, Y * q + (1 - q)) * (0.35 + 0.75 * Y)); }
  o.userData = { own: 1 }; return o;
}
function eqHeld(R) {
  const fam = EQS.fam; if (!fam || !R || !R.elR) return;
  const r = EQS.wr, H = WHOLD[fam], key = itKey(fam, r); if (!H || !BLM[key]) { eqHeld__v32(R); return; }
  const G_ = cached(key), put = (el, left) => {
    const g = new THREE.Group(), q = new THREE.Group(), me = new THREE.Mesh(itSkin(G_.lit, r), MAT.vcRig); me.castShadow = true; q.add(me); R.meshes.push(me); if (G_.glow) q.add(new THREE.Mesh(G_.glow, MAT.glow));
    q.rotation.y = left ? -H[1] : H[1]; q.scale.setScalar(WSC * H[2]); g.add(q); g.rotation.x = H[0]; g.position.set(0, -0.214, -0.016); el.add(g); return g;
  };
  R.eqW = put(R.elR, false); if (fam === 'cift') R.eqW2 = put(R.elL, true);
}
// ---- pictures: the model itself, three-quarter light, cut out, with a dark rim so it reads on any panel
let ITR = null;
const IT_VIEW = { kilic: -0.78, hancer: -0.78, cift: -0.62, topuz: -0.78, balta: -0.72, balyoz: -0.72, mizrak: -0.78, tirpan: -0.6, kamci: -0.5, asa: -0.78, yay: -0.55, arbalet: -0.7, sapan: 0.12, bumerang: 0.35 };
function itShot(key, S, rz, ry, rx, skin, crop) {
  const M = BLM[key]; if (!M) return null; const SS = S * 2;
  if (!ITR) {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 30); sc.add(new THREE.HemisphereLight(0xfff2e4, 0x40345c, 1.7));
    const d = new THREE.DirectionalLight(0xfff0d8, 2.7); d.position.set(-2.2, 3.0, 3.4); sc.add(d); const b = new THREE.DirectionalLight(0x9ab8ff, 1.5); b.position.set(3, 0.5, -1.5); sc.add(b); ITR = { sc, cam, rt: {} };
  }
  const rt = ITR.rt[SS] || (ITR.rt[SS] = new THREE.WebGLRenderTarget(SS, SS)), a = new Uint8Array(SS * SS * 4), b = new Uint8Array(SS * SS * 4), G_ = cached(key), turn = new THREE.Group(), roll = new THREE.Group(); roll.add(turn);
  const lit = G_.lit && (skin ? itSkin(G_.lit) : G_.lit); if (lit) turn.add(new THREE.Mesh(lit, MAT.vcRig)); if (G_.glow) turn.add(new THREE.Mesh(G_.glow, MAT.glow));
  turn.rotation.y = ry; roll.rotation.set(rx, 0, rz); ITR.sc.add(roll); roll.updateMatrixWorld(true);
  const bx = new THREE.Box3().setFromObject(roll, true), c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3()), h = Math.max(s.x, s.y) * 0.535 * (crop || 1), cam = ITR.cam;
  if (crop) { c.x += (s.x - 2 * h) * 0.36 * (crop < 1 ? 1 : 0); c.y += (s.y - 2 * h) * 0.36 * (crop < 1 ? 1 : 0); }
  cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.position.set(c.x, c.y, c.z + 8); cam.lookAt(c); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  const kT = renderer.getRenderTarget(), kC = renderer.getClearColor(new THREE.Color()), kA = renderer.getClearAlpha(), kF = U.uFill ? U.uFill.value.clone() : null; if (kF) U.uFill.value.setRGB(0, 0, 0);
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(ITR.sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, SS, SS, a);
  renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(ITR.sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, SS, SS, b); renderer.setRenderTarget(kT); renderer.setClearColor(kC, kA); if (kF) U.uFill.value.copy(kF);
  ITR.sc.remove(roll); if (lit && lit !== G_.lit) lit.dispose();
  const [cv, g] = makeCanvas(SS, SS), im = g.createImageData(SS, SS), D = im.data, enc = (v) => { const q = Math.pow(clamp(v, 0, 255) / 255, 0.74); return clamp((q + 0.2 * q * (1 - q) * (2 * q - 1) * 2) * 255, 0, 255); };
  for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) { const i = ((SS - 1 - y) * SS + x) * 4, j = (y * SS + x) * 4, al = clamp(255 - (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 3, 0, 255), k = al > 4 ? 255 / al : 0; D[j] = enc(a[i] * k); D[j + 1] = enc(a[i + 1] * k); D[j + 2] = enc(a[i + 2] * k); D[j + 3] = al; }
  g.putImageData(im, 0, 0);
  const [o, og] = makeCanvas(S, S); og.imageSmoothingQuality = 'high'; og.shadowColor = 'rgba(12,6,20,0.95)'; og.shadowBlur = S * 0.03; const m = S * 0.05; for (let i = 0; i < 2; i++) og.drawImage(cv, m, m, S - 2 * m, S - 2 * m); og.shadowColor = 'transparent'; og.drawImage(cv, m, m, S - 2 * m, S - 2 * m); return o;
}
const ITICO = {};
function itPic(fam, r, big) {
  const wp = !!WFAM[fam], k = fam + r + (big ? 'B' : '') + (wp ? SAVE.wskin || '' : ''); if (ITICO[k] !== undefined) return ITICO[k];
  const long = { mizrak: 0.62, asa: 0.66, tirpan: 0.86 }[fam];
  try { ITICO[k] = wp ? itShot(itKey(fam, r), big ? 256 : 128, IT_VIEW[fam], 0.35, 0, true, long) : itShot(itKey(fam, r), big ? 256 : 128, 0, fam === 'bot' ? 0.75 : fam === 'eldiven' ? 0.3 : -0.32, 0.12); } catch (e) { console.warn('itPic', fam, e); ITICO[k] = null; }
  return ITICO[k];
}
function matPic(i) { const k = 'mt' + i; if (ITICO[k] === undefined) { try { const c = ITICO[k] = itShot('mt:' + i, 96, 0, 0.5, 0.35); if (c && !i) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,66,84,0.55)'; g.fillRect(0, 0, 96, 96); g.globalCompositeOperation = 'source-over'; } } catch (e) { console.warn('matPic', e); ITICO[k] = null; } } return ITICO[k]; }
function hdIcon(it) { return it && BLM[itKey(it.fam, it.r)] ? itPic(it.fam, it.r, false) : hdIcon__v32(it); }
