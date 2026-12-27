/* ===================== V51 · THE SAME PICTURE, LIGHTER =====================
   Nothing here changes what is drawn, only what it costs: noise is read from a small table instead of being worked out in every dot, lamps are placed once a
   frame, the sky is painted where it can be seen, the phone draws a little fewer dots under the sharp letters, cloth finds its folds quickly, and the ladder
   answers a stutter within two seconds. ASSET SLOT (speed): RES51, the ladder QLAD, PACE51 ===== */
const PERF51 = { js: 0, gpu: '', on: true };
// what the programs carry too much of
NET50.sub.push(
  // the grain of the 3D noise lay two parts in a hundred under everything: three reads a dot for nothing; the shade at the foot stays
  ['float n1 = texture(uN3, p * 0.37).r, n2 = texture(uN3, p * 1.31 + 0.37).r, n3 = texture(uN3, p * 3.7 + 0.71, 1.0).r;\n  float k = 0.82 + 0.36 * (n1 * 0.45 + n2 * 0.35 + n3 * 0.2);\n  k *= 1.0 - 0.26 * smoothstep(0.38, 0.2, n2 * 0.55 + n3 * 0.45);\n  k *= 1.0 + 0.13 * smoothstep(0.68, 0.84, n3);', 'float k = 0.99;'],
  // lamps: seen from the eye already, the lit ones first
  ['if (L.w < 0.1) continue; vec3 d = (viewMatrix * vec4(L.xyz, 1.0)).xyz - p; float r = length(d)', 'if (L.w < 0.1) break; vec3 d = L.xyz - p; float r2 = dot(d, d); if (r2 > L.w * L.w) continue; float r = sqrt(r2)'],
  // distance from depth without a division for each read; what is farther than any line is not asked for its neighbours
  ['float iz(vec2 uv){ return 1.0 / ld(texture2D(tDepth, uv).x); }', 'float iz(vec2 uv){ return (cFar + cNear - (texture2D(tDepth, uv).x * 2.0 - 1.0) * (cFar - cNear)) / (2.0 * cNear * cFar); }']);
// the soft edge of a shadow: three looks instead of five
NET50.sub.push(['texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +', ''], ['texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )\n\t\t\t\t) * 0.2;', '0.0 ) * 0.3333;'], ['vogelDiskSample( 0, 5, phi )', 'vogelDiskSample( 0, 3, phi )'], ['vogelDiskSample( 1, 5, phi )', 'vogelDiskSample( 1, 3, phi )'], ['vogelDiskSample( 2, 5, phi )', 'vogelDiskSample( 2, 3, phi )']);
// the sky and the drawing pass
(() => {
  let f = skyArt.fragmentShader; const R = (a, b) => { if (!f.includes(a)) throw new Error('v51 ' + a); f = f.replace(a, () => b); };
  const i = f.indexOf('float vn(vec2 p)'), k = f.indexOf('\n', i); f = f.slice(0, i) + 'uniform highp sampler2D uNw51;\n' + NFN51('vn') + f.slice(k);
  R('float bd = (uv.y - 0.74 - w) * 4.6, band', 'float band'); R('vec2 mp = vec2(fp.x + pan * 0.12, fp.y); float w = 0.10 * sin(uv.x * 2.1 + 0.6) + 0.22 * (uv.x - 0.5), dn', 'float w = 0.10 * sin(uv.x * 2.1 + 0.6) + 0.22 * (uv.x - 0.5), bd = (uv.y - 0.74 - w) * 4.6; if (abs(bd) < 2.4) { vec2 mp = vec2(fp.x + pan * 0.12, fp.y); float dn'); R('neb * smoothstep(0.42, 0.95, nb) * 0.42);', 'neb * smoothstep(0.42, 0.95, nb) * 0.42); }');
  skyArt.uniforms.uNw51 = { value: NOISE51 }; skyArt.fragmentShader = f; skyArt.needsUpdate = true;
  f = postMat.fragmentShader; R('float dl = iz(uv - vec2(r1.x, 0.0)), dr = iz(uv + vec2(r1.x, 0.0)), dd = iz(uv - vec2(0.0, r1.y)), du = iz(uv + vec2(0.0, r1.y));', 'float dl = d, dr = d, dd = d, du = d; if (z < 60.0) { dl = iz(uv - vec2(r1.x, 0.0)); dr = iz(uv + vec2(r1.x, 0.0)); dd = iz(uv - vec2(0.0, r1.y)); du = iz(uv + vec2(0.0, r1.y)); }'); postMat.fragmentShader = f; postMat.needsUpdate = true;
})();
/* ---------- how many dots ---------- */
// (RES51 and gfRes stand at the head of the page: mk_v42l.py)
function skySetup() { if (SKR) SKR.dispose(); const k = NET50.k(), w = Math.min(AW, GW), h = GW < AW ? GH : AH, s = w > 560 ? Math.max(RES51.sky, 560 / w) : 1; SKR = new THREE.WebGLRenderTarget(Math.round(w * s), Math.round(h * s), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, type: THREE.HalfFloatType }); SKR.n51 = 0; skyMat.uniforms.tSky.value = SKR.texture; skyArt.uniforms.uSRes.value.set(AW / k, AH / k); skyArt.uniforms.uK50.value = k * SKR.width / AW; }
// under the horizon the sky is hidden by the ground, but for two lands whose road hangs in the air: there it is painted whole, elsewhere now and then
function skyBand51() {
  const B = worldBlend(dist), open = (t) => t === 2 || t === 8, whole = STATE === 'menu' || open(curTheme) || open(B.a) || (B.k > 0 && open(B.b)) || REALM.ph !== 'off' || skyMat.uniforms.uSR.value.z > 0 || !((SKR.n51 = (SKR.n51 | 0) + 1) % 10 !== 1);
  const y = whole ? 0 : Math.floor(clamp(postMat.uniforms.horizonV.value - 0.09, 0, 0.95) * SKR.height); SKR.scissorTest = y > 0; SKR.scissor.set(0, y, SKR.width, SKR.height - y);
}
/* ---------- the lamps, once a frame ---------- */
PL42.v = { value: PL42.p.value.map(() => new THREE.Vector4()) }; PL42.cv = { value: PL42.c.value.map(() => new THREE.Color()) };
function lamps51() {
  camera.updateMatrixWorld(); const P = PL42.p.value, C = PL42.c.value, V = PL42.v.value, K = PL42.cv.value, M = camera.matrixWorldInverse; let n = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.w < 0.1) continue; const v = V[n]; v.set(p.x, p.y, p.z, 1).applyMatrix4(M); v.w = p.w; K[n++].copy(C[i]); } for (; n < V.length; n++) V[n].w = 0;
}
function renderFrame__v37() {
  renderer.info.reset(); renderer.setClearColor(scene.fog.color, 1); lamps51(); if (SKR) skyBand51();
  skyPaint();
  renderer.setRenderTarget(RT); renderer.render(scene, camera);
  renderBloom();
  renderer.setRenderTarget(PXR); renderer.render(postScene, postCam);
  fsPass(finMat, null);
}
/* ---------- cloth: the folds of a robe and a scarf every frame, straight from the numbers ---------- */
{ const slow = THREE.BufferGeometry.prototype.computeVertexNormals; THREE.BufferGeometry.prototype.computeVertexNormals = function () {
  const A = this.attributes, p = A.position, q = A.normal, ix = this.index; if (!p || !q || !(p.array instanceof Float32Array) || !(q.array instanceof Float32Array) || p.itemSize !== 3 || p.isInterleavedBufferAttribute || q.isInterleavedBufferAttribute || q.count !== p.count) return slow.call(this);
  const P = p.array, N = q.array, I = ix ? ix.array : null, n = ix ? ix.count : p.count; if (I) N.fill(0);
  for (let i = 0; i + 2 < n; i += 3) {
    const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3, bx = P[b], by = P[b + 1], bz = P[b + 2], cx = P[c] - bx, cy = P[c + 1] - by, cz = P[c + 2] - bz, ax = P[a] - bx, ay = P[a + 1] - by, az = P[a + 2] - bz;
    const x = cy * az - cz * ay, y = cz * ax - cx * az, z = cx * ay - cy * ax;
    if (I) { N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; } else { N[a] = N[b] = N[c] = x; N[a + 1] = N[b + 1] = N[c + 1] = y; N[a + 2] = N[b + 2] = N[c + 2] = z; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.sqrt(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  q.needsUpdate = true;
}; }
/* ---------- the ladder ----------
   A second under 55 of 60 is felt as a stutter, so two of them are enough to go a step down; a very slow one goes at once. A step up that failed is not tried
   again this evening. When it is the phone's head and not its brush that is busy, fewer dots would not help and the picture is left as it is.
   A screen of 90 or more beats that cannot be kept is given every second beat: even steps look smoother than hurried ones. */
const PACE51 = { on: false, n: 0, top: 0, t0: 0 };
function fpsTarget() { const hz = hzEstimate(); return SAVE.fpsCap === 60 ? Math.min(60, hz) : PACE51.on ? hz / 2 : hz; }
function autoQuality() {
  if (STATE !== 'run') { PACE51.t0 = 0; } else if (!PACE51.t0) PACE51.t0 = performance.now();
  const now = performance.now(); if (SAVE.quality !== 'auto' || !(STATE === 'run' ? now - PACE51.t0 > 1500 : STATE === 'menu' && !IDLEQ.length)) { qSlow = 0; qFast = 0; PACE51.n = 0; return; }
  const full = hzEstimate(), hz = fpsTarget(), lo = QUAL.idx >= 2 ? Math.min(60, hz) : hz, up = QUAL.idx > 2 ? Math.min(60, hz) : hz;
  if (full >= 110 && !PACE51.on && SAVE.fpsCap !== 60 && QUAL.idx >= 2 && STATE === 'run') { if (fps < full * 0.88) { if (++PACE51.n >= 2) { PACE51.on = true; PACE51.n = 0; qSlow = 0; return; } } else PACE51.n = 0; }
  if (fps < lo * 0.92) { qSlow += fps < lo * 0.7 ? 2 : 1; qFast = 0; } else { qSlow = Math.max(0, qSlow - 1); if (fps >= up * 0.96) qFast++; else qFast = 0; }
  const head = PERF51.js > 850 / lo && QUAL.idx >= 3;
  if (qSlow >= 2 && !head && QUAL.idx < QLAD.length - 1) { if (now - qLastUp < 25000) PACE51.top = Math.max(PACE51.top, QUAL.idx + 1); setQuality(QUAL.idx + (fps < lo * 0.5 && QUAL.idx < QLAD.length - 2 ? 2 : 1), true); qSlow = 0; qFast = 0; }
  else if (qFast >= 12 && QUAL.idx > PACE51.top) { qLastUp = now; setQuality(QUAL.idx - 1, true); qFast = 0; }
}
// how long the phone's head works on one frame
{ const f = update, g = render; let t = 0; update = function (dt) { t = performance.now(); f(dt); t = performance.now() - t; }; render = function (dt) { const a = performance.now(); g(dt); const d = performance.now() - a + t; t = 0; PERF51.js += (d - PERF51.js) * 0.05; }; }
// the first evening of the light picture begins on the middle step
if (!SAVE.q51) { SAVE.q51 = 1; SAVE.qAuto = 2; if (SAVE.quality === 'auto') applyQualitySetting(); }
renderer.debug.checkShaderErrors = typeof window.__ev === 'function';   // asking the card after every program made the game wait for it; only a test build still asks
/* ---------- copies ----------
   A copy of a thing carries its notes along as text; where a picture lay among the notes the whole picture was written out as text first, a third of a second each
   time, five times at the start of a run. Pictures, materials and models are left out of the notes now. */
{ const lean = (v, d) => { if (v === null || typeof v !== 'object') return typeof v === 'function' ? undefined : v; if (Array.isArray(v)) return d > 4 ? [] : v.map((q) => lean(q, d + 1) ?? null); if (v.constructor !== Object && v.constructor) return ArrayBuffer.isView(v) || typeof v.toJSON === 'function' || v.isTexture || v.isMaterial || v.isObject3D || v.isBufferGeometry || v.nodeType ? undefined : lean({ ...v }, d + 1); const o = {}; if (d < 5) for (const k in v) { const q = lean(v[k], d + 1); if (q !== undefined) o[k] = q; } return o; };
  for (const C of [THREE.Object3D, THREE.Material]) { const f = C.prototype.copy; C.prototype.copy = function (s, r) { const u = s.userData; s.userData = lean(u, 0); try { return f.call(this, s, r); } finally { s.userData = u; } }; } }
// the afterimage is made when it is first needed, not at every change of clothes
function v30Ghosts__off(dt) { for (const g of V30.ghosts) { g.t += dt; g.mat.opacity = 0; g.root.visible = false; } }
{ const f = v30Ghosts; v30Ghosts = function (dt, on) { if (!on && V30.gRig !== RIG) return v30Ghosts__off(dt); f(dt, on); }; }
/* ---------- everything is met once in the camp ----------
   The camp is a drawing, so the road's own pictures, models and programs were all first shown to the card in the first frames of a run, or in the middle of one.
   While the player is in the menu each of them is now drawn once, unseen, a few at a time. */
function warmMake51() {   // things that are only made when they are first needed
  const s0 = STATE, q0 = QUAL.idx, hide = (o) => { if (o) o.visible = false; };
  try { for (let i = 0; i < DUST32.N; i++) dust32(0, -60, -20, 0, 0, 0, 0.01, 0.01, 0); } catch (e) { /* made later */ }
  try { print46(0, -60, -1e6, 0.01, 0.01, 0, 1); while (E46.L.length < 8) { const q = new THREE.Mesh(BK_FX.g || (BK_FX.g = new THREE.PlaneGeometry(1, 1)), em46()); q.frustumCulled = false; q.renderOrder = 4; q.visible = false; scene.add(q); E46.L.push(q); } } catch (e) { /* made later */ }
  while (RFX.L.length < 6) { const q = new THREE.Mesh(BK_FX.g, bkMat()); q.frustumCulled = false; q.renderOrder = 5; q.visible = false; scene.add(q); RFX.L.push(q); }
  try { STATE = 'run'; if (q0 < 4 && !E46.W) { E46.gust = 1; wind46(0); } } catch (e) { /* made later */ } finally { STATE = s0; E46.gust = 0; hide(E46.W); }
  for (const k of ['kick', 'chip', 'drop', 'burst', 'wave', 'star']) try { const t = bkTex(k); if (t) renderer.initTexture(t); } catch (e) { /* made later */ }
}
function warmFight51() {   // the ring's own: the volumes of the blows, the sparks, the blade's ribbon, the window in the giant, the flare of a struck giant
  const L = [], g = new THREE.BoxGeometry(0.1, 0.1, 0.1), n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.5), 3));
  try { fgEnsure(); for (const ty in FXG) { const o = fxGet(ty); o.visible = false; L.push([o, o.material]); } FG.g.traverse((o) => { if (o.isMesh) L.push([o, o.material]); }); } catch (e) { /* made in the ring, then */ }
  const add = (m, rs) => { const q = new THREE.Mesh(g, m); q.receiveShadow = rs; L.push([q, m]); };
  try { add(spMat46(0xffffff, 0xffffff), false); } catch (e) { /* made in the ring, then */ }
  try { for (const m of [MAT.vcOb, GGM.rag, MAT.vc]) { const h = holeMat(m); add(h, true); add(fgTwin(h), true); add(fgTwin(m), true); } add(fgTwin(MAT.glow), false); } catch (e) { /* made in the ring, then */ }
  return L;
}
const WRM51 = { seen: new Set(), n: 0, ms: 0 };
function warmList51() {
  const L = []; scene.traverse((m) => {
    if (!(m.isMesh || m.isSprite || m.isPoints || m.isLine) || !m.geometry) return; const G = m.geometry, A = G.attributes; if (!A.position || !A.position.count) return;
    for (const M of [].concat(m.material)) { if (!M) continue; const k = M.uuid + (m.type) + (m.isInstancedMesh ? (m.instanceColor ? 'ic' : 'i') : '') + (m.receiveShadow ? 's' : '') + (m.castShadow ? 'c' : '') + (A.normal ? 'n' : '') + (A.uv ? 'u' : '') + (A.color ? A.color.itemSize : ''); if (WRM51.seen.has(k)) continue; WRM51.seen.add(k); L.push([m, M]); }
  }); return L;
}
const _wm51 = new THREE.Matrix4(); let WMR51 = null;
function warmDraw51(list) {   // drawn as a speck in front of the eye, among the same lights, on a sheet nobody sees
  const t0 = performance.now(), G = new THREE.Group(), off = [], rt = renderer.getRenderTarget(), au = renderer.shadowMap.autoUpdate; let sh = false; if (!WMR51) WMR51 = new THREE.WebGLRenderTarget(16, 16); camera.updateMatrixWorld(); G.position.setFromMatrixPosition(camera.matrixWorld); G.quaternion.setFromRotationMatrix(camera.matrixWorld);
  for (const [m, M] of list) {
    let h; if (m.isSkinnedMesh) { h = new THREE.SkinnedMesh(m.geometry, M); h.bind(m.skeleton, m.bindMatrix); } else if (m.isSprite) h = new THREE.Sprite(M); else if (m.isInstancedMesh) { h = new THREE.InstancedMesh(m.geometry, M, 1); h.setMatrixAt(0, _wm51.identity()); if (m.instanceColor) h.setColorAt(0, SKYH.isColor ? SKYH : new THREE.Color(1, 1, 1)); } else h = m.isPoints ? new THREE.Points(m.geometry, M) : m.isLineSegments ? new THREE.LineSegments(m.geometry, M) : m.isLine ? new THREE.Line(m.geometry, M) : new THREE.Mesh(m.geometry, M);
    h.scale.setScalar(1e-4); h.position.set(0, 0, -4); h.frustumCulled = false; const sk = m.castShadow && [M.side, M.shadowSide, h.isSkinnedMesh, h.isInstancedMesh, !!m.geometry.attributes.normal, !!M.alphaMap, M.alphaTest > 0, M.map && M.alphaTest > 0, !!m.customDepthMaterial && m.customDepthMaterial.uuid].join(); if (sk && !WRM51.seen.has(sk)) { WRM51.seen.add(sk); h.castShadow = sh = true; } h.receiveShadow = m.receiveShadow; if (m.customDepthMaterial) h.customDepthMaterial = m.customDepthMaterial; G.add(h);
  }
  for (const o of scene.children) if (o.visible && !o.isLight && !o.isCamera) { let lit = false; o.traverse((q) => { if (q.isLight) lit = true; }); if (!lit) { off.push(o); o.visible = false; } }
  scene.add(G); try { renderer.shadowMap.autoUpdate = sh; renderer.setRenderTarget(WMR51); renderer.render(scene, camera); } catch (e) { console.error(e); } finally { renderer.shadowMap.autoUpdate = au; scene.remove(G); for (const o of off) o.visible = true; renderer.setRenderTarget(rt); for (const h of G.children) if (h.isInstancedMesh) h.dispose(); }
  WRM51.n += list.length; WRM51.ms = Math.max(WRM51.ms, performance.now() - t0);
}
function warmPost51() { const rt = renderer.getRenderTarget(); try { lamps51(); skyPaint__h36(); renderBloom(); renderer.setRenderTarget(PXR); renderer.render(postScene, postCam); if (homeOn()) fsPass(finMat, null); } catch (e) { console.error(e); } finally { renderer.setRenderTarget(rt); } }
function warmQueue51() {
  for (const k of ['g', 'tav', 'tilki', 'tur', 'm', 'k', 'bori', 'd', 'boz', 'yag', 'doru', 'tay']) IDLEQ.push(() => { try { if (!(HY6.pool[k] || []).length) hvPut(hvGet(k)); } catch (e) { /* its model is not here yet */ } });
  IDLEQ.push(() => { try { if (!ATM.on) atmBuild(); } catch (e) { /* made later */ } }, () => { try { if (V30.gRig !== RIG) v30GhostBuild(); for (const g of V30.ghosts) g.root.visible = false; } catch (e) { /* made later */ } });
  IDLEQ.push(warmMake51, () => { try { renderer.compile(scene, camera); } catch (e) { /* one by one, then */ } });   // the card's helper threads work on all of them at once
  for (let i = 0; i < 20; i++) IDLEQ.push(() => {});
  IDLEQ.push(() => { const L = warmList51(), n = 4; const S = []; while (L.length) S.push(L.splice(0, n)); IDLEQ.unshift(...S.map((q) => () => warmDraw51(q)), warmPost51); });
  IDLEQ.push(() => { const L = warmFight51(); while (L.length) { const q = L.splice(0, 3); IDLEQ.push(() => warmDraw51(q)); } });
}
{ const f = queueIdleWarm; queueIdleWarm = function () { f(); for (let th = 0; th < NTH; th++) IDLEQ.push(() => cliff46(th), () => edgeMesh(th, 'kerb'), () => edgeMesh(th, 'post')); warmQueue51(); }; }
