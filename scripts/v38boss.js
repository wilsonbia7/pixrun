/* ===== V38-F · fights with giants: how big each one stands, a camera low behind the hero, the ring painted for every land with the land itself
   around it, blows drawn as pixels, a screen with little on it. The rules of the fight are the old ones.
   ASSET SLOT (rings): LGR['G' + land + 'a'] = the floor seen from above, 32 m; made by art/v38/arena.py ===== */
const BK38 = { tg: 1.55, evren: 1.7, albasti: 1.65, karakus: 1.7, yelbegen: 1.55, atesdevi: 1.6, elci: 1.7, buzcan: 1.6, kumcin: 1.65, golge: 1.65, kokboz: 1.6 };
for (const k in BK38) { const D = BOS[k], q = BK38[k]; if (!D) continue; D.k38 = q; D.sc *= q; D.h *= q; D.r *= 1 + (q - 1) * 0.45; if (D.y) D.y *= q; if (D.rng) D.rng = D.rng.map((v) => v + (q - 1) * 1.2); }
FG.fy = 0.02;
/* ---------- the ring and what stands around it ---------- */
const AR38 = { F: {}, d: { value: 0 } };
function arGround(th) {   // the land from the ring's edge up to the hills
  const m = new THREE.Mesh(cached('ar38:g', () => { const g = new THREE.RingGeometry(15.4, 130, 72, 16), P = g.attributes.position, U_ = g.attributes.uv, c = new Float32Array(P.count * 3), R = [15.4, 16.4, 18, 20, 23, 26, 30, 35, 40, 46, 53, 61, 70, 82, 96, 112, 130];
    for (let i = 0; i < P.count; i++) { const j = Math.floor(i / 73), a = (i % 73) / 72 * PI * 2, r = R[j], x = Math.sin(a) * r, z = Math.cos(a) * r, y = arHill(x, z); P.setXYZ(i, x, y, z); U_.setXY(i, x / (25 / 3), z / (25 / 3)); c.fill(j === 0 ? 0.6 : j === 1 ? 0.8 : 1, i * 3, i * 3 + 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const I = g.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.computeVertexNormals(); if (g.attributes.normal.getY(200) < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.computeVertexNormals(); } return g; }), gmat38(th, 'g')); m.receiveShadow = true; m.frustumCulled = false; return m;
}
const arHill = (x, z) => { const r = Math.hypot(x, z), k = smooth(clamp((r - 17) / 40, 0, 1)); return -0.06 + k * (2.2 + 1.3 * Math.sin(Math.atan2(x, z) * 3 + 1) + 0.8 * Math.sin(x * 0.11) * Math.cos(z * 0.13)); };
// [part, how many, nearest and farthest from the middle, size from, to]
const AR_ROWS = [['s', 64, 16.6, 20, 0.9, 1.3], ['m', 11, 18.5, 23, 1.0, 1.35], ['s', 70, 20, 30, 1.0, 1.5], ['t', 20, 22, 29, 0.9, 1.25], ['m', 14, 27, 40, 1.2, 1.8], ['t', 34, 30, 44, 1.2, 1.7], ['t', 44, 44, 72, 1.5, 2.3]];
function arField(th) {
  const F = fldMake(th, 270, AR38.d), r = mulberry32(th * 977 + 5), K = fldKinds(th); let last = '';
  for (const [k, n, ra, rb, sa, sb] of AR_ROWS) for (let i = 0; i < n; i++) { const L = K[k]; let id = L[Math.floor(r() * L.length)]; if (id === last && L.length > 1) id = L[(L.indexOf(id) + 1) % L.length]; last = id; const a = (i + r() * 0.8) / n * PI * 2 + ra, R = ra + (rb - ra) * r(), x = Math.sin(a) * R, z = Math.cos(a) * R; fldPut(th, id, x, arHill(x, z) - 0.05, -z, sa + (sb - sa) * r(), r() < 0.5, F); }
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * PI * 2; fldPut(th, 'l1', Math.sin(a) * 16.5, -0.06, -Math.cos(a) * 16.5, 1.35, i % 2, F); }
  F.P.needsUpdate = F.S.needsUpdate = F.U.needsUpdate = true; return F;
}
function fgArena(th) {
  for (const q of BK_FX.L) q.visible = false;
  for (const k in FG.ar) FG.ar[k].visible = +k === th; landTex('S', th); if (FG.ar[th]) return;
  const ks = Object.keys(FG.ar); if (ks.length > 2) { const o = FG.ar[ks[0]]; FG.g.remove(o); const F = AR38.F[ks[0]]; F.me.geometry.dispose(); F.shade.geometry.dispose(); F.me.material.dispose(); F.shade.material.dispose(); delete AR38.F[ks[0]]; delete FG.ar[ks[0]]; }
  const g = new THREE.Group(), fl = new THREE.Mesh(cached('ar38:f', () => { const q = new THREE.CircleGeometry(15.72, 72), P = q.attributes.position, U_ = q.attributes.uv; for (let i = 0; i < P.count; i++) U_.setXY(i, 0.5 + P.getX(i) / 32, 0.5 - P.getY(i) / 32); q.rotateX(-PI / 2); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(P.count * 3).fill(1), 3)); return q; }), gmat38(th, 'a'));
  fl.receiveShadow = true; fl.frustumCulled = false; const F = AR38.F[th] = arField(th); g.add(fl, arGround(th), F.shade, F.me); FG.g.add(g); FG.ar[th] = g;
}
/* ---------- blows as pixels ---------- */
const BK_FX = { L: [], T: {} };
const BKS = { burst: [1, 1], wave: [4, 1], star: [1, 1] };
function bkTex(k) { return BK_FX.T[k] || (BK_FX.T[k] = pxTex(FXB38[k], 0, 0)); }
function fxBook(k, x, y, z, w, h, T, E, o) {   // one of the drawn blows, always turned to the eye. o: up (stands on its foot), al, back (seconds to wait)
  o = o || {}; let q = BK_FX.L.find((v) => !v.visible); if (!q) { if (BK_FX.L.length > 26) return null; q = new THREE.Mesh(BK_FX.g || (BK_FX.g = new THREE.PlaneGeometry(1, 1)), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.ZeroFactor,
    uniforms: { tB: { value: null }, uF: { value: 0 }, uA: { value: 1 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, uG: { value: 0.16 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp float; varying vec2 vU; uniform sampler2D tB; uniform float uF, uA, uG; uniform vec3 c1, c2, c3; float by(vec2 p){ p = floor(mod(p, 2.0)); return (p.x + p.y * 2.0 - p.x * p.y * 4.0 + 0.5) / 4.0; }
      void main(){ float s = floor(texture2D(tB, vec2((vU.x + uF) / 8.0, 1.0 - vU.y)).r * 5.0 + 0.5); if (s < 0.5) discard; if (uA < 0.99 && by(gl_FragCoord.xy / 2.0) * 0.98 + 0.01 > uA) discard;
        vec3 c = s < 1.5 ? c1 * 0.62 : s < 2.5 ? c1 : s < 3.5 ? c2 : s < 4.5 ? mix(c2, c3, 0.65) : mix(c3, vec3(1.0), 0.55); gl_FragColor = vec4(c, s > 3.5 ? uG : 0.0); }` })); q.frustumCulled = false; q.renderOrder = 5; FG.g.add(q); BK_FX.L.push(q); }
  const u = q.material.uniforms; u.tB.value = bkTex(k); u.uF.value = 0; u.uA.value = o.al || 1; u.c1.value.set(E.c); u.c2.value.set(E.b); u.c3.value.set(E.a); if (o.dust) { u.c2.value.lerp(u.c1.value, 0.65); u.c3.value.lerp(u.c1.value, 0.4); } else u.c1.value.lerp(u.c2.value, 0.18);
  q.visible = false; const v = { o: q, t: -(o.back || 0), T, f: (n, t) => { if (t < 0) return; q.visible = true; u.uF.value = Math.min(7, Math.floor(n * 8)); if (o.al) u.uA.value = o.al; else u.uA.value = n > 0.75 ? 1 - (n - 0.75) * 2.4 : 1; q.position.set(x, y + (o.up ? h * 0.46 : 0), z); q.quaternion.copy(camera.quaternion); if (o.rot) q.rotateZ(o.rot); q.scale.set(w * (o.mir ? -1 : 1), h, 1); } };
  q.visible = true; q.scale.setScalar(0.0001); FG.vis.push(v); v.f(0, v.t); return v;
}
const _bv = new THREE.Vector3();
function fxBoom(x, z, r, el, pw) {
  const p = pw === undefined ? 1 : pw, E = EL[el] || EL.stone; if (FG.ph === 'in') { fxDust__v38(x, z, r, 14, E.c, 2); fxChips(x, 0.3, z, 22, E.c, 10); fxScar(x, z, r, E); fxBook('wave', x, 0, z, r * 3, r * 0.8, 0.7, E, { up: 1, dust: 1 }); for (let i = 0; i < 6; i++) { const a = i / 6 * P2; fxBook('burst', x + Math.sin(a) * r, 0, z + Math.cos(a) * r, 2.6, 2.6, 0.6, E, { up: 1, back: 0.03 * i, mir: i & 1 }); } return; } fxBoom__v38(x, z, r, el, p * 0.8); const k = r * (0.9 + 0.25 * p), m = Math.random() < 0.5; _bv.set(camera.position.x - x, 0, camera.position.z - z).setLength(Math.min(0.8, r * 0.2));
  fxBook('burst', x + _bv.x, 0, z + _bv.z, k * 2.5, k * 2.5, 0.5 + 0.09 * r, E, { up: 1, mir: m }); if (r > 1.9) fxBook('wave', x + _bv.x * 2, 0, z + _bv.z * 2, r * 4.4, r * 1.1, 0.55 + 0.05 * r, E, { up: 1, dust: 1, back: 0.05 });
  if (r > 2.9 && p > 0.7) { FG.punch = Math.min(1, r / 4); for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(0, 1); fxBook('burst', x + Math.sin(a) * r * 0.75, 0, z + Math.cos(a) * r * 0.75, r * 1.3, r * 1.3, 0.5, E, { up: 1, back: 0.07 + 0.05 * i, mir: i & 1 }); } }
}
function fxDust(x, z, r, n, col, up) { fxDust__v38(x, z, r, Math.ceil(n * 0.45), col, up); if (n > 9 && r >= 1 && Math.hypot(x - camera.position.x, z - camera.position.z) > 5.5 + r * 1.4) { const E = { a: col, b: col, c: col }; E.a = _c0.set(col).lerp(_fc1.set(0xfff0dc), 0.45).getHex(); fxBook('wave', x, 0, z, r * 3.4, r * 0.95 + 0.4, 0.6, E, { up: 1, dust: 1 }); } }
function fgHurtBoss(m, g, o) {   // the flash of the hit, on the spot that was struck
  const h0 = FB.hp; fgHurtBoss__v38(m, g, o); if (FB.hp < h0 && o && FB.vis) { const B = FB, dx = FH.x - B.x, dz = FH.z - B.z, q = Math.max(0.1, Math.hypot(dx, dz)), x = o.x !== undefined ? o.x : B.x + dx / q * B.r * 0.9, z = o.z !== undefined ? o.z : B.z + dz / q * B.r * 0.9, y = o.y !== undefined ? o.y : 1.3 + rnd(-0.2, 0.5) + Math.max(0, B.oy), s = o.big ? 3.4 : 1.9; fxBook('star', x + dx / q * 0.4, y, z + dz / q * 0.4, s, s, o.big ? 0.26 : 0.18, EL[FH.elW || 'gold'], { rot: rnd(0, 6.3) }); if (o.big) FG.punch = Math.max(FG.punch || 0, 0.35); }
}
/* ---------- the camera: low, close behind the hero; the giant may be taller than the picture ---------- */
function fgCamera__v35c(dt) {
  const c = FG.cam, h = FH, B = FB, D = B.D, k = FG.ph === 'in' ? smooth(clamp((FG.cin - 1.9) / 1.0, 0, 1)) : 1; let dx = h.x - B.x, dz = h.z - B.z; const d = Math.hypot(dx, dz);
  if (B.vis || FG.ph !== 'fight') { const w = Math.atan2(dx, dz), rt = clamp((d - 1.6) / 4, 0.12, 1) * 4.2; c.a += angD(w, c.a) * damp(rt, dt); }
  const D_ = 6.7 + (D.cam || 0) * 0.5 + clamp((d - 9) * 0.1, 0, 0.8) + clamp(3.4 - d, 0, 2.4) * 0.7, hh = 4.5 + (D.cam || 0) * 0.25 + clamp((6 - d) * 0.16, 0, 0.6) + clamp(3.4 - d, 0, 2.4) * 0.5;
  c.d = lerp(c.d, D_, damp(3, dt)); c.sx = lerp(c.sx, h.x, damp(11, dt)); c.sz = lerp(c.sz, h.z, damp(11, dt));
  const s = Math.sin(c.a), q = Math.cos(c.a), lk = clamp(3.6 + d * 0.2, 3.6, 7); let px = c.sx + s * c.d, pz = c.sz + q * c.d, py = hh, tx = c.sx - s * lk, tz = c.sz - q * lk, ty = 1.0 + (D.look || 0);
  { const r = Math.hypot(px, pz), lim = 16.2; if (r > lim) { px *= lim / r; pz *= lim / r; const o = r - lim; py += o * 0.8; const e = Math.min(o * 0.8, Math.max(0, (px - tx) * s + (pz - tz) * q - 4.4)); tx += s * e; tz += q * e; } }
  let fw = 62;
  if (B.vis || FG.ph !== 'fight') {   // the hero stays over the thumbs; of the giant as much as a lens of 72 degrees takes in
    const R = 57.2958, Db = Math.hypot(px - B.x, pz - B.z), Dh = Math.hypot(px - h.x, pz - h.z), hd = Math.hypot(tx - px, tz - pz), aT = Math.atan2(D.h * 0.95 + clamp(B.oy, 0, 3) - py, Db) * R, aH = Math.atan2(0.4 - py, Dh) * R, A0 = Math.atan2(ty - py, hd) * R;
    const kT = clamp(1 - 120 / H, 0.72, 0.86); fw = clamp((aT - aH) * 2 / (kT + 0.62), 62, H < 700 ? 76 : 72); const f = fw / 2; let A = Math.max(A0, aT - f * kT); A = Math.min(A, aH + f * 0.62); c.pt = c.pt === undefined || FG.ph === 'in' ? A : lerp(c.pt, A, damp(7, dt)); ty = py + Math.tan(c.pt / R) * hd;
  } else c.pt = undefined;
  if (k < 1) {   // the entrance: from the ground up at him, then back behind the hero
    const u = FG.cin, a = 0.42 - 0.2 * u, R_ = 4.6 + D.h * 0.92 - 0.6 * u, ex = B.x + Math.sin(a) * R_, ez = B.z + Math.cos(a) * R_, ey = 0.7 + 0.25 * u; px = lerp(ex, px, k); pz = lerp(ez, pz, k); py = lerp(ey, py, k); tx = lerp(B.x, tx, k); tz = lerp(B.z, tz, k); ty = lerp(D.h * 0.50, ty, k);
  }
  if (FG.ph === 'down' || FG.ph === 'loot') { const u = smooth(clamp(FG.end / 1.2, 0, 1)); tx = lerp(tx, B.x, u * 0.5); tz = lerp(tz, B.z, u * 0.5); ty = lerp(ty, 1.8, u); }
  camera.position.set(px + shakeX * 0.035, py + shakeY * 0.035, pz); camera.up.set(0, 1, 0); _look.set(tx, ty, tz); camera.lookAt(_look);
  FG.punch = Math.max(0, (FG.punch || 0) - dt * 3.2); const fv = fw + (h.st === 'roll' ? 4 : 0) - (FG.slow < 0.6 ? 6 : 0) - 5 * FG.punch; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov = lerp(camera.fov, fv, damp(FG.punch > 0.3 ? 22 : 8, dt)); camera.updateProjectionMatrix(); }
}
function fgLight() { fgLight__v38(); fldLit(); const F = AR38.F[FG.th]; if (F) F.me.material.map = landTex('S', FG.th); }
/* ---------- the screen: his life on top, yours beside your thumb, nothing in between ---------- */
function fgParts(x, y, w) {   // his pieces: a stud each, gold while whole; the one under attack shows what is left of it
  const L = FB.pt || []; L.forEach((q, i) => { const X = x + w - 9 - (L.length - 1 - i) * 17, sel = !q.br && i === FB.pti && q.hp < q.max, k = q.br ? 0 : clamp(q.hp / q.max, 0, 1); dia(X, y, 7.4, 'rgba(19,9,12,0.9)'); dia(X, y, 5.6, q.br ? '#4b333b' : sel && Math.floor(time * 6) % 2 ? '#fff4c8' : '#ffd26a'); if (!q.br && k < 1) { ctx.save(); ctx.beginPath(); ctx.rect(X - 7, y - 7, 14, 14 * (1 - k)); ctx.clip(); dia(X, y, 5.6, '#7a4a26'); ctx.restore(); } if (q.br) { ctx.fillStyle = '#e2604e'; ctx.fillRect(X - 3, y - 0.8, 6, 1.6); } });
}
function fgHead(dt) {
  if (STATE !== 'run' && STATE !== 'count' && STATE !== 'pause') return true; const h = FH, B = FB, D = B.D, low = h.hp < h.max * 0.3 && FG.ph === 'fight' ? 0.3 + 0.2 * Math.sin(time * 5) : 0; fgVign(Math.max(low, FG.flashT > 0 ? Math.min(1, FG.flashT * 2) : 0)); if (FG.ph === 'in') { fgIntroHud(); return true; }
  fgNums(); if (FG.ph === 'loot') { gsLootDraw(dt); return true; } if (FG.ph === 'down') { fgFnHud(dt); return true; } if (FG.ph !== 'fight' || fgHud2(dt)) return true; pxFade(0, 0, W, 66, '#150a0e', 0.62, 0);
  // his name and life
  const x = 14, w = W - 66, y = 26, brk = B.brk > 0; const lv = 'Sv ' + B.L + (ARN.diff ? ' · ' + tcs(ARN_DIFF[ARN.diff].n) : ''), px = fitPx(D.n, 17, w - 110); ut(D.n, x, 8, px, '#ffedc6', 'l', true, true); ut(cutPx(lv, 13, w - uiW(D.n, px) - 50), x + uiW(D.n, px) + 10, 10, 13, B.L > fgMyLv() + 3 ? '#ff9a7a' : ARN.diff > 1 ? '#ffd84a' : ARN.diff ? '#ff9a6a' : '#e3d5c9', 'l', true);
  barU(x, y, w, 9, B.hp / B.max, B.lag / B.max, B.guard > 0 ? '#d8d8e8' : B.ph === 3 ? '#ff8a4a' : '#f2645a', B.guard > 0 ? '#7a7a92' : B.ph === 3 ? '#b8200c' : '#981c30'); ctx.fillStyle = 'rgba(19,9,12,0.85)'; for (const k of [0.33, 0.66]) ctx.fillRect(x + w * k, y, 1.2, 9);
  barU(x, y + 12.5, w * 0.62, 3.4, clamp(B.stg / B.stgM, 0, 1), 0, brk && Math.floor(time * 8) % 2 ? '#ffffff' : '#ffe08a', '#d8902a'); fgParts(x, 15, w); if (B.bar !== null && B.bar !== undefined) barU(W / 2 - 66, 72, 132, 6, B.bar, 0, '#ffe08a', '#e8761a');
  // what he does now: one word under his life
  if (!FG.cue) { if (brk) { if (Math.floor(time * 6) % 3) ut('SAVUNMASIZ!', W / 2, 52, fitPx('SAVUNMASIZ!', 19, W - 40), '#ffe08a', 'c', true); } else if (FG.say && (FG.say.t += dt) < 1.3) { const u = FG.say.t; if (u > 0.3 || Math.floor(u * 25) % 3) ut(FG.say.n, W / 2, 52, fitPx(FG.say.n, 18, W - 40), '#ffb09a', 'c', true); } }
  // yours: life and rage, low on the left
  const hw = clamp(W * 0.33, 96, 130), hy = H - 32, rf = h.rage >= 100; barU(16, hy, hw, 9, h.hp / h.max, h.lag / h.max, low ? '#ff7a4a' : '#a4e6a0', low ? '#b01c1c' : '#3c8a54'); if (h.shield > 0) { ctx.fillStyle = '#ffe9a0'; ctx.fillRect(16, hy, hw * clamp(h.shield / h.max, 0, 1), 3); } barU(16, hy + 12.5, hw, 4, h.rage / 100, 0, rf && Math.floor(time * 7) % 2 ? '#fffbe0' : '#ffc46a', rf ? '#ffa020' : '#c0602a'); ut(fmtInt(h.hp), 16 + hw + 6, hy - 1, 13, low ? '#ffb09a' : '#e4f6e4', 'l', true);
  if (h.ctr > 0) ut('Karşı vuruş hazır', 16, H - 152, 13.5, Math.floor(time * 8) % 2 ? '#ffffff' : '#9aecff', 'l', true);
  if (h.combo > 2) { const k = clamp(h.comboT / 0.6, 0, 1); if (k > 0.35 || Math.floor(time * 16) % 2) { const c = h.combo > 40 ? '#ff9a6a' : h.combo > 18 ? '#f6c872' : UC.hi, q = h.comboT > 1.15 ? 38 : 30; ut(String(h.combo), W - 14, H * 0.42 + (30 - q) * 0.35, q, c, 'r', true, true); ut('vuruş', W - 14, H * 0.42 + 28, 13.5, UC.txt, 'r', true); } }
  pauB(W - 40, 8, 32, { fg: true }); return ARN.auto;
}
/* ---------- the entrance: he alone fills the picture; you come in with the camera ---------- */
function fgView(dt) { fgView__v38(dt); if (FG.ph === 'in' && FG.cin < 2.45) { RIG.root.visible = false; FG.shH.visible = false; } }
/* ---------- a window in the giant: whatever of him stands between the lens and the hero is cut away in a dithered ring round the hero.
   HOLE: the hero in view space (x/z, y/z, how far, 1 = on) ---------- */
const HOLE = { value: new THREE.Vector4(0, 0, 0, 0) }, HOLEM = new Map(), HOLEV = new THREE.Vector3();
function holeMat(m) {
  let c = HOLEM.get(m); if (c) return c; const o = m.onBeforeCompile, k = m.customProgramCacheKey(); c = m.clone(); c.defines = Object.assign({}, m.defines); c.userData = { hole: true };
  c.onBeforeCompile = (sh) => { o.call(m, sh); sh.uniforms.uHole = HOLE; sh.fragmentShader = 'uniform vec4 uHole;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (uHole.w > 0.5 && vViewPosition.z < uHole.z) { vec2 h38 = (-vViewPosition.xy / vViewPosition.z - uHole.xy) * uHole.z * vec2(1.0, 0.72); float r38 = length(h38) / 1.55; if (r38 < 1.0) { vec2 q38 = mod(floor(gl_FragCoord.xy), 2.0); if ((q38.x + q38.y * 2.0 - 3.0 * q38.x * q38.y * 0.0) / 4.0 + 0.12 > smoothstep(0.62, 1.0, r38)) discard; } }'); };
  c.customProgramCacheKey = () => 'hole' + k; HOLEM.set(m, c); return c;
}
function fgSee() {
  fgSee__v38(); const R = FB.R && FB.R.root; if (!R) return; if (R.userData.hl38 !== FG.id38 || !(FG.hlN = ((FG.hlN || 0) + 1) % 30)) { R.userData.hl38 = FG.id38; R.traverse((m) => { if (m.isMesh && m.material && m.material.isMeshToonMaterial && !m.material.userData.hole) m.material = holeMat(m.material); }); }
  camera.updateMatrixWorld(); const v = HOLEV.set(FH.x, (FH.y || 0) + 1.0, FH.z).applyMatrix4(camera.matrixWorldInverse), z = -v.z; HOLE.value.set(v.x / z, v.y / z, z - 0.7, FG.ph === 'fight' ? 1 : 0);
}
let LN38 = 2;   // which line a shouted word takes under the bars
