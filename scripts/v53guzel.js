/* ===================== V53 · THE SAME AIR, BETTER MADE =====================
   Nothing that glows or blows may hide the hero or the giant's face; dust and smoke take the light of the land; lava, warnings and spirits have depth.
   ASSET SLOT (fight effects): FX_FRAG.decal the warning, lava53 the fire giant's pool, bkMat the drawn blows ===================== */
const LL53 = { value: new THREE.Vector3(1, 1, 1) }, HV53 = { value: new THREE.Vector4(0, 0, 0, 0) }, BV53 = { value: new THREE.Vector4(0, 0, 0, 0) }, _v53 = new THREE.Vector3();
// where the hero and the giant's head stand before the eye, and what colour the air throws on dust
const _md53 = mood41; mood41 = function () {
  _md53(); const c = scene.fog.color, m = Math.max(c.r, c.g, c.b, 0.02), q = 0.24, b = STATE === 'menu' ? 0.9 : 0.84; LL53.value.set(b * lerp(1, c.r / m, q), b * lerp(1, c.g / m, q), b * lerp(1, c.b / m, q));
  const on = FG.on && FG.ph === 'fight'; HV53.value.w = on ? 1 : 0; BV53.value.w = on && FB.vis && FB.D ? 1 : 0; if (!on) return; camera.updateMatrixWorld(); const V = camera.matrixWorldInverse;
  _v53.set(FH.x, (FH.y || 0) + 0.95, FH.z).applyMatrix4(V); HV53.value.set(_v53.x, _v53.y, _v53.z, 1); if (BV53.value.w) { head53(_v53).applyMatrix4(V); BV53.value.set(_v53.x, _v53.y, _v53.z, FB.D.h * 0.16); }
};
function head53(v) { const B = FB, R = B.R, o = R && (R.head || (R.heads && (R.heads.find((q) => q.ty === "B") || R.heads[R.heads.length >> 1] || {}).h));   // where the head really is, bent or standing
  if (o && o.isObject3D) { v.setFromMatrixPosition(o.matrixWorld); v.y += B.D.h * 0.05; if (isFinite(v.y) && v.y > 0.2 && v.y < 40) return v; }
  return v.set(B.x, Math.max(0, B.oy || 0) + B.D.h * 0.8, B.z); }
// a volume of light thins out where the hero stands behind it, and a little before the giant's face
const CLR53 = `uniform vec4 uH, uB; float clr53(float all){ float k = 1.0; if (uH.w > 0.0) { vec2 d = (vP.xy / -vP.z - uH.xy / -uH.z) * -uH.z; k = 1.0 - 0.90 * smoothstep(1.25, 0.50, length(d * vec2(1.25, 0.78))) * max(all, smoothstep(-0.25, 0.35, vP.z - uH.z)); }
  if (uB.w > 0.0) { vec2 d = (vP.xy / -vP.z - uB.xy / -uB.z) * -uB.z; k *= 1.0 - 0.55 * smoothstep(uB.w * 1.5, uB.w * 0.7, length(d)) * step(uB.z, vP.z); } return k; }
`;
function wrap53(m, all) { m.fragmentShader = m.fragmentShader.replace('void main(){', CLR53 + 'void body53(){') + `\nvoid main(){ body53(); gl_FragColor.a *= clr53(${all ? '1.0' : '0.0'}); if (gl_FragColor.a < 0.012) discard; }`; m.uniforms.uH = HV53; m.uniforms.uB = BV53; return m; }
// every volume but the marks on the ground goes through it
{ const f = fxMat; fxMat = function (ty, normal) { const m = f(ty, normal); return ty === 'decal' || ty === 'slash' ? m : wrap53(m, ty === '_slash'); }; }
// the spirits: a deep body, a burning rim, light one can see through
{ const f = spMat46; spMat46 = function (a, b) { const m = f(a, b); m.fragmentShader = m.fragmentShader.replace('s = 0.07 + 0.42 * l + 0.62 * pow(1.0 - f, 1.4) + 0.24 * n;', 's = 0.02 + 0.36 * l + 0.60 * pow(1.0 - f, 2.2) + 0.20 * n;').replace('gl_FragColor = vec4(c, uA * g); }', 'gl_FragColor = vec4(c, uA * g * mix(0.62, 1.0, smoothstep(0.3, 0.95, 1.0 - f + 0.3 * n))); }'); return wrap53(m, false); }; }
// the great wings stay behind him and let the giant be seen
{ const f = sp46; sp46 = function (key, ...a) { const v = f(key, ...a); if (v && key === 'ru:kanat') { v.o.material.depthWrite = false; v.o.u.uA.value = 0.6; } return v; }; }
// a blade's arc: a thin body of air, a white-hot lip, a torn tail
FX_FRAG.slash = `void main(){ float q = (uP - vU.x) / uS.x, v = vU.y; if (q < 0.0 || q > 1.0) discard; float n = n2(vec2(vU.x * 52.0, 3.0), 0.0) * 0.6 + n2(vec2(vU.x * 19.0, v * 3.0), 0.0) * 0.4, w = (1.0 - q * q) * smoothstep(0.0, 0.10, q), i = 1.0 - w * (0.40 + 0.20 * n); float d = (v - i) / max(0.001, 1.0 - i); if (d <= 0.0) discard;
    float a = smoothstep(0.0, 0.3, d) * smoothstep(1.0, 0.965, v); if (q > 0.3) a *= smoothstep(-0.06, 0.14, n2(vec2(v * 30.0, vU.x * 6.0), 0.0) - (q - 0.3) * 1.15); if (uA < 0.98) a *= smoothstep(1.35, 1.05, n / max(uA, 0.001)); if (a < 0.015) discard; float s = d * 0.8 + (1.0 - q) * 0.42; vec3 k = mix(uC, vec3(0.12, 0.05, 0.16), 0.45), c = mix(k, uC, smoothstep(0.2, 0.62, s)); c = mix(c, mix(uC, uD, 0.75), smoothstep(0.72, 0.98, s)); c = mix(c, uD, smoothstep(0.98, 1.16, s)); gl_FragColor = vec4(c, a * mix(0.20, 0.94, smoothstep(0.45, 1.05, s))); }`;
// the ribbon of his own blade: a bright outer edge, and he is seen through it
{ const f = trailInit; trailInit = function () { f(); const m = FG.tr.me.material; m.vertexShader = 'varying vec2 vU; varying vec3 vP; void main(){ vU = uv; vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * p; }'; m.fragmentShader = 'precision highp float; varying vec2 vU; varying vec3 vP; uniform vec3 uC, uD; uniform float uA; void main(){ float k = vU.x * vU.x, a = clamp(k * (0.30 * pow(vU.y, 2.0) + 0.75 * smoothstep(0.72, 0.98, vU.y)), 0.0, 1.0); if (a < 0.02) discard; gl_FragColor = vec4(mix(uC, uD, k * vU.y), a * uA); }'; wrap53(m, true); m.needsUpdate = true; }; }
// the warning: a crimson field that deepens to its edge and fills until the blow lands
FX_FRAG.decal = `void main(){ vec2 p = vU * 2.0 - 1.0; float r = length(p), d, k;
    if (uS.x < 0.5) { d = min(1.0 - r, uS.z > 0.0 ? r - uS.z : 1.0); k = (r - uS.z) / (1.0 - uS.z); }
    else if (uS.x < 1.5) { d = min(min(1.0 - r, r - uS.z), (uS.y - abs(atan(p.x, p.y))) * r); k = r; }
    else { d = min((1.0 - abs(p.x)) * uS.w, 1.0 - abs(p.y)); k = vU.y; }
    if (d < 0.0) discard;
    float n = fb(vW.xz * 1.3, 0.0), e = smoothstep(uE * 0.62, uE * 0.46, d), h = exp(-d / (uE * 2.6)), lit = smoothstep(uP + 0.012, uP - 0.012, k), fr = exp(-abs(k - uP) * 26.0) * step(k, uP + 0.02), cr = smoothstep(0.90, 1.0, 1.0 - abs(2.0 * n - 1.0));
    vec3 ed = mix(uD, vec3(1.0, 0.36, 0.26), 0.5), c = mix(uC * (0.42 + 0.5 * lit + 0.25 * n), ed, clamp(h * 0.45 + fr * 0.6 + cr * lit * 0.45, 0.0, 1.0)); c = mix(c, ed, e);
    gl_FragColor = vec4(c, clamp(0.24 + 0.24 * lit + 0.30 * h + 0.28 * fr + 0.18 * cr * lit + 0.62 * e, 0.0, 0.92) * uA * smoothstep(0.0, uE * 0.10, d)); }`;
// the drawn blows: soft at the rim, white only in the first moments, then smoke in the air's own colour
function bkMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, blendAlpha: 0.10,
    uniforms: { tB: { value: null }, uF: { value: 0 }, uA: { value: 1 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, uG: { value: 0.16 }, uL: LL53 },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: FXG50 + `uniform vec3 uL;
      void main(){ vec4 q = bk50(); float a = q.a * uA; if (a < 0.012) discard; float s = q.r * 5.0; vec3 c;
        if (uG < 0.08) { c = mix(mix(c1, c2, 0.25), c2, smoothstep(0.6, 2.8, s)); c = mix(c, c3, smoothstep(2.8, 5.0, s) * 0.8) * uL; a *= 0.78 * smoothstep(0.25, 1.9, s) * (1.0 - 0.45 * smoothstep(4.0, 11.0, uF)); }
        else { float hot = 1.0 - smoothstep(1.0, 5.0, uF); s = max(0.0, s - 0.35 - 0.9 * smoothstep(0.5, 5.0, uF)); c = mix(mix(c1, c2, 0.15) * 0.8, c2, smoothstep(1.2, 3.0, s)); c = mix(c, mix(c2, c3, 0.72), smoothstep(2.9, 4.6, s) * mix(0.25, 0.9, hot)); c = mix(c, mix(c3, vec3(1.0), 0.45), smoothstep(4.1, 5.0, s) * hot);
          float k = mix(smoothstep(0.0, 4.0, uF), smoothstep(3.0, 8.0, uF), smoothstep(2.6, 3.8, s)); vec3 sm = mix(vec3(0.20, 0.16, 0.20), mix(vec3(0.60, 0.53, 0.52), c2, 0.22), clamp((s - 0.6) / 3.6, 0.0, 1.0)) * uL; c = mix(c, sm, k * 0.85); a *= smoothstep(0.05, 1.5, s) * 0.92 * (1.0 - 0.5 * k); }
        if (a < 0.012) discard; gl_FragColor = vec4(c, a); }` }); }
// what the feet throw up takes the same light
{ const f = em46; em46 = function () { const m = f(); m.uniforms.uL = LL53; m.fragmentShader = m.fragmentShader.replace('void main(){', 'uniform vec3 uL; void main(){').replace('gl_FragColor = vec4(c, a *', 'gl_FragColor = vec4(c * mix(vec3(1.0), uL, 0.8), a *'); return m; }; }
// a blow before the giant's face is thinner too
{ const f = fxClr; fxClr = function (x, y, z, s) { let k = f(x, y, z, s); if (!FG.on || FG.ph !== 'fight' || !FB.vis || !FB.D) return k; const c = camera.position; head53(FXH).sub(c); const L = FXH.length() || 1; FXH.multiplyScalar(1 / L); FXV.set(x - c.x, y - c.y, z - c.z); const t = FXV.dot(FXH); if (t > L || t < 0) return k; const q = Math.sqrt(Math.max(0, FXV.lengthSq() - t * t)), w = FB.D.h * 0.14 * t / L + s * 0.6; return Math.min(k, clamp((q - w) / 0.8, 0.45, 1)); }; }
// the pool the fire giant wades in: crust that drifts and splits, fire in the cracks, a dark shore
function lava53(p) {
  p.geometry.computeBoundingBox(); const b = p.geometry.boundingBox, R = Math.max(b.max.x, -b.min.x), Z = Math.max(b.max.z, -b.min.z); p.geometry = new THREE.CircleGeometry(1, 48).rotateX(-PI / 2).scale(R * 1.08, 1, Z * 1.08).translate(0, 0.04, 0);
  p.material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, blendAlpha: 0.22, vertexShader: FX_VERT,
    uniforms: { uT: FXT, uP: { value: 0 }, uA: { value: 1 }, uE: { value: 0 }, uS: { value: new THREE.Vector4() }, uC: { value: FXC(0xf0480e) }, uD: { value: FXC(0xffc452) } },
    fragmentShader: FX_HEAD + `void main(){ vec2 p = vU * 2.0 - 1.0, w = vW.xz; float a = atan(p.y, p.x), r = length(p) + 0.13 * (fb(w * 0.9 + 3.0, 0.0) - 0.5) + 0.03 * sin(a * 9.0 + 1.0); if (r > 0.97) discard;
      vec2 fl = w * 1.15 + vec2(uT * 0.05, -uT * 0.04) + 0.5 * vec2(fb(w * 0.8 + uT * 0.05, 0.0), fb(w * 0.8 + 9.0, 0.0)); float m1 = 9.0, m2 = 9.0; vec2 ic = floor(fl), fc = fract(fl);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(h2(ic + g), h2(ic + g + 17.0)); float d = length(g + o * 0.86 - fc); if (d < m1) { m2 = m1; m1 = d; } else m2 = min(m2, d); }
      float ck = m2 - m1, n = fb(w * 3.0, 0.0), melt = 0.20 + 0.16 * smoothstep(0.75, 0.0, r) + 0.05 * sin(uT * 1.7 + n * 6.0), hot = smoothstep(melt, melt * 0.15, ck), rim = smoothstep(0.10, 0.0, abs(r - 0.90)) * 0.35;
      vec3 crust = mix(vec3(0.115, 0.042, 0.036), vec3(0.30, 0.105, 0.065), n * smoothstep(0.1, 0.6, ck)) + uC * 0.20 * smoothstep(melt * 2.4, melt, ck), c = mix(crust, uC, smoothstep(0.0, 0.55, hot)); c = mix(c, uD, smoothstep(0.55, 1.0, hot) * (0.75 + 0.25 * n)); c += uC * rim * (0.5 + 0.5 * n);
      c = mix(c, vec3(0.07, 0.035, 0.04), smoothstep(0.90, 0.96, r)); gl_FragColor = vec4(c, smoothstep(0.97, 0.93, r)); }` }); p.renderOrder = 1; for (const c of p.children) c.visible = false;
}
// a number rises beside the head, never over the face
function fgNums() {
  if (STATE === 'pause' || STATE === 'revive' || STATE === 'over') return; const k = fxc.width / W; LN38 = 2; let hx = 0, hy = 0, hr = 0; if (FG.on && FB.vis && FB.D) { const a = head53(_v53), q = toScreen(a.x, a.y, a.z), e = toScreen(FB.x, a.y + FB.D.h * 0.2, FB.z); hx = q[0]; hy = q[1]; hr = q[2] < 1 ? clamp(Math.abs(e[1] - q[1]) * 1.15, 38, 78) : 0; }
  for (const n of FG.num) {
    const s = toScreen(n.x + n.vx * n.t, n.y + 1.7 * (1 - Math.pow(1 - Math.min(1, n.t / 0.6), 2)), n.z); if (!s || s[2] < 0.5) continue; const u = n.t / n.T, px = clamp((/^[-0-9]/.test(n.s) ? 27 : 18) * n.k, 17, 50) * (n.t < 0.05 ? 0.7 : n.t < 0.12 ? 1.3 : 1), w = uiW(n.s, px) / 2 + 4;
    if (hr && n.sd === undefined && Math.abs(Math.max(s[1], 74 + px) - hy) < hr + px * 1.3 && Math.abs(s[0] - hx) < hr + w) n.sd = hx > W / 2 + 8 ? -1 : hx < W / 2 - 8 ? 1 : n.vx < 0 ? -1 : 1; let x = s[0]; if (n.sd) x = hx + n.sd * (hr + w + 4); fxg.globalAlpha = clamp((1 - u) / 0.25, 0, 1);
    const tx_ = /[A-ZÇĞİÖŞÜ]{4}/.test(n.s); pxBig(fxg, n.s, clamp(x, w, W - w) * k, (tx_ ? clamp(hup42(s, w), 84 + 26 * (LN38 = (LN38 + 1) % 3), H * 0.6) : Math.max(s[1], 74 + px)) * k, px, n.c);
  } fxg.globalAlpha = 1;
}
// the cape is cloth: folds that run down it, a shadow under the collar, a deeper hem
CAPE3.W = 14; CAPE3.H = 10;
{ const f = cape3Step; cape3Step = function (dt, o) {
  f(dt, o); const C = CAPE3, me = C.me; if (!me || !C.a || me.parent !== RIG.torso) return; const W = C.W, H = C.H, K = me.geometry.attributes.color, A = K.array, sp = time * lerp(1.1, 5.5, C.r || 0);
  for (let r = 0; r <= H; r++) { const t = r / H; for (let j = 0; j <= W; j++) { const u = j / W * 2 - 1, i = (r * (W + 1) + j) * 3, w = Math.sin(u * 8.6 + Math.sin(r * 0.5 + sp) * 0.55 + u * t * 2.2) * 0.62 + Math.sin(u * 15.5 - r * 0.22 + sp * 0.6) * 0.38, d = smooth(clamp(t * 3.2, 0, 1)), k = lerp(0.60, 0.88, d) + w * 0.30 * (0.35 + 0.65 * t) - 0.12 * t * t - 0.10 * u * u; A[i] = Math.min(1.15, k + 0.03); A[i + 1] = A[i + 2] = Math.max(0.16, k - 0.10 * (1 - k)); } }
  K.needsUpdate = true;
}; }
// three lands were painted in one colour: the light on things is nearer to white and the shadows lean the other way, so wood, stone and leaf keep their own; the air stays as it was
Object.assign(HUE42[1], { sun: 0xe6dcae, sky: 0x7088b4, gnd: 0x2c3036, fog: 0x2a4a44, mid: 0x163c3c }); Object.assign(HUE42[2], { sun: 0xffbc92, sky: 0x747cd4, gnd: 0x36283c, fog: 0x5a3450, mid: 0x46204e }); Object.assign(HUE42[4], { sun: 0xffb488, sky: 0x7c76b4, gnd: 0x382430, fog: 0x4c2430, mid: 0x441a2a });
const SH53 = { 1: [1.02, 0.90, 1.24, 1.05, 0.985, 0.96], 2: [0.80, 0.95, 1.30, 1.01, 1.0, 0.99], 4: [0.84, 0.96, 1.26, 1.01, 1.0, 0.98] }, _s53 = [0, 0, 0, 0, 0, 0];
{ const f = mood41; mood41 = function () {
  f(); if (REALM.on) return; const u = postMat.uniforms, B = worldBlend(dist), men = STATE === 'menu' || FG.on, a = men ? curTheme : B.a, k = men ? 0 : B.k, D = [u.shTint.value.x, u.shTint.value.y, u.shTint.value.z, u.liTint.value.x, u.liTint.value.y, u.liTint.value.z], P = SH53[a] || D, Q = SH53[k > 0 ? B.b : a] || D;
  for (let i = 0; i < 6; i++) _s53[i] = lerp(P[i], Q[i], k); u.shTint.value.set(_s53[0], _s53[1], _s53[2]); u.liTint.value.set(_s53[3], _s53[4], _s53[5]);
}; }
