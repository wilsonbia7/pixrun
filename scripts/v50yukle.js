/* ===== V50 · every land in a file of its own: LND50[land] = [S roadside, P horizon, r road, b bridge, g ground, a ring] (made by scripts/split.py; veri/diyar<n>-….js).
   The land he stands in comes first, the others follow in the background. A picture is unpacked beside the game and handed to the card in strips, so nothing halts;
   only the lands in sight stay on the card. ASSET SLOT (lands) ===== */
const L50 = { w: {}, st: {}, at: {}, live: 0, half: (navigator.deviceMemory || 8) <= 4, on: false, bmp: typeof createImageBitmap === 'function' }, LK50 = { S: 0, P: 1, r: 2, b: 3, g: 4, a: 5 };
window.PXG50 = (n) => { L50.st[n] = 2; const w = L50.w[n] || []; delete L50.w[n]; for (const f of w) f(); };
function landLoad(n, k) {   // fetch the file of a land; a line that broke off is tried again
  if (LND50[n] || !LND50F || L50.st[n]) return; L50.st[n] = 1; const s = document.createElement('script'); s.src = LND50F[n]; s.onerror = () => { s.remove(); L50.st[n] = 0; if ((k || 0) < 8) setTimeout(() => landLoad(n, (k || 0) + 1), 1500 + 2500 * (k || 0)); }; document.head.appendChild(s);
}
function land50(n, k) { return (go) => { const d = LND50[n]; if (d) return go(d[LK50[k]]); (L50.w[n] = L50.w[n] || []).push(() => go(LND50[n][LK50[k]])); landLoad(n); }; }
// a picture's bytes on the card without holding the game up: unpacked elsewhere, sent in strips of rows
function putTex50(t, b64, mip) {
  const old = () => { const im = new Image(); im.onload = () => { if (t.userData.off) return; t.dispose(); t.image = im; t.needsUpdate = true; t.userData.ok = 1; try { renderer.initTexture(t); } catch (e) { /* later, then */ } }; im.src = 'data:image/webp;base64,' + b64; };
  if (!L50.bmp || b64.length < 120000) return old();
  const s = atob(b64), n = s.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i); const O = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, gl = renderer.getContext();
  createImageBitmap(new Blob([u], { type: 'image/webp' }), O).then((B) => L50.half && B.width >= 2048 ? createImageBitmap(B, Object.assign({ resizeWidth: B.width >> 1, resizeHeight: B.height >> 1, resizeQuality: 'high' }, O)).then((q) => { B.close(); return q; }) : B).then((B) => {
    if (t.userData.off) return B.close(); const w = B.width, h = B.height, X = gl.createTexture(), bind = () => { renderer.state.activeTexture(gl.TEXTURE0); renderer.state.bindTexture(gl.TEXTURE_2D, X); }; bind(); gl.texStorage2D(gl.TEXTURE_2D, mip ? 1 + Math.floor(Math.log2(Math.max(w, h))) : 1, gl.RGBA8, w, h);
    const W_ = { [THREE.RepeatWrapping]: gl.REPEAT, [THREE.ClampToEdgeWrapping]: gl.CLAMP_TO_EDGE }; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, W_[t.wrapS]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, W_[t.wrapT]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    { const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e && t.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, t.anisotropy); }
    const N = STATE === 'run' ? 256 : 1024; let y = 0; const end = () => { bind(); if (mip) gl.generateMipmap(gl.TEXTURE_2D); B.close(); if (t.userData.off) return gl.deleteTexture(X); const p = renderer.properties.get(t); t.userData.gl = X; p.__webglTexture = X; p.__webglInit = true; p.__version = t.version = 0; t.userData.ok = 1; };
    const step = () => { if (t.userData.off) { gl.deleteTexture(X); return B.close(); } const k = Math.min(N, h - y); createImageBitmap(B, 0, y, w, k, O).then((q) => { bind(); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, w, k, gl.RGBA, gl.UNSIGNED_BYTE, q); q.close(); y += k; if (y < h) setTimeout(step, STATE === 'run' ? 14 : 0); else setTimeout(end, 0); }, () => { gl.deleteTexture(X); old(); }); }; step();
  }).catch(old);
}
function dropTex50(t) { t.userData.off = 1; const X = t.userData.gl; if (X) { const p = renderer.properties.get(t); p.__webglTexture = undefined; p.__webglInit = undefined; renderer.getContext().deleteTexture(X); renderer.properties.remove(t); } else t.dispose(); }
const PLN50 = ['#96987c #a1744b #2e783b #858869', '#71886b #77714d #518248 #637d61', '#93757c #976453 #876965 #917775', '#6977be #6675c3 #4270d1 #5a79c1', '#8a6c65 #82605b #6f5654 #906859', '#80678b #6e597b #5d3e76 #6c5774', '#a5bce0 #a39aa3 #d4e4fc #8fb4dd', '#cca983 #bc925d #f3c37b #bea176', '#767ec5 #7775b1 #4f5bc8 #4c519c'];   // land: the plain colour of its road, bridge, ground, ring; it stands there until the picture has come
function pxTex(src, wrap, mip, col) {   // a picture: smooth near and far; src = its text, or who will bring it
  const t = new THREE.Texture(document.createElement('canvas')); t.image.width = t.image.height = 1; t.flipY = false; if (col) { const x = t.image.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 1, 1); t.needsUpdate = true; } t.generateMipmaps = !!mip; t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.userData = {};
  if (wrap) { t.wrapS = THREE.RepeatWrapping; t.wrapT = wrap > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; } if (mip) t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const go = (b) => { if (!t.userData.off) putTex50(t, b, mip); }; if (typeof src === 'function') src(go); else go(src); return t;
}
function landTex(k, th) { const id = k + th; let q = LTX[id]; if (!q) q = LTX[id] = { t: pxTex(land50(th, k), k === 'S' ? 0 : 1, k === 'S') }; q.at = time; return q.t; }
function landTexSweep(a, b) {   // what lies far behind leaves the card
  for (const id in LTX) { const th = +id.slice(1); if (th !== a && th !== b && Math.abs(time - LTX[id].at) > 12) { dropTex50(LTX[id].t); delete LTX[id]; } }
  for (const id in GTX) { const m = GTX[id], q = m.userData, th = +id[0]; if (q.t50 && th !== a && th !== b && !(FG.on && FG.th === th) && Math.abs(time - q.at) > 12) { dropTex50(q.t50); q.t50 = null; m.map = BLANK38; if (q.cl) q.cl.map = BLANK38; } }
}
function gmat38(th, k, cold) {   // the ground's material; its picture comes when somebody walks there
  const id = th + k; let m = GTX[id]; if (!m) {
    m = GTX[id] = toon({ map: BLANK38, vertexColors: true }, { NO_AO: '', GLOW_A: 'own38' }); const o = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => { o(sh); sh.fragmentShader = 'float own38 = 0.0;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (diffuseColor.a < 0.93) { float e38 = clamp((0.95 - diffuseColor.a) * 5.5, 0.0, 1.0); totalEmissiveRadiance += diffuseColor.rgb * e38 * 0.75; own38 = e38 * 0.38; } diffuseColor.a = 1.0;'); }; if (k === 'r') way39(m, th);
  }
  if (cold !== true) { const q = m.userData; q.at = time; if (!q.t50) { q.t50 = m.map = pxTex(land50(th, k), 2, 1, PLN50[th].split(' ')['rbga'.indexOf(k)]); if (q.cl) q.cl.map = m.map; } } return m;
}
function land50Next(n) { landTex('P', n); landTex('S', n); gmat38(n, 'r'); gmat38(n, 'g'); }   // the land that comes next
// first the lands of this evening, then the rest one by one
{ const f = renderFrame; renderFrame = function () { f(); if (!LND50F || L50.on || !(HOME.in > 0.9 || STATE === 'run')) return; L50.on = true; const go = () => { let n = -1; for (let i = 0; i < 9 && n < 0; i++) if (!L50.st[i] && !LND50[i]) n = i; if (n < 0) return; if (Object.values(L50.st).every((s) => s !== 1)) landLoad(n); setTimeout(go, 900); }; setTimeout(go, 1500); }; }
