/* ===== V33 · fight effects. Everything a blow throws is a volume in the world: shader flames, beams, breath cones, pillars, blade arcs,
   soft particles. Nothing is a flat red disc: a warning is ground that cracks and glows inside a low rim of fire.
   ASSET SLOT (effects): FXM shaders; EL = the elements' colours; props come from art/arena.py ('fx:<name>') ===== */
const FXT = { value: 0 };
const EL = {   // element: core, body, dark (dust), prop raised from the ground
  fire: { a: 0xffe0a0, b: 0xff6a1a, c: 0x3a2420, p: 'lavaspike' }, ice: { a: 0xf4fdff, b: 0x6ac4ff, c: 0xb8d8f0, p: 'icespike' }, poison: { a: 0xf2ecb4, b: 0x9a9a34, c: 0x5e5c36, p: null },
  soul: { a: 0xf0d8ff, b: 0x8a3ae0, c: 0x2a2038, p: 'hand' }, sand: { a: 0xfff0c8, b: 0xe0a050, c: 0xc89a60, p: 'rockspike' }, stone: { a: 0xffe8c0, b: 0xc08a50, c: 0x8a7a68, p: 'rockspike' },
  star: { a: 0xffffff, b: 0xffc860, c: 0x5a6aa0, p: null }, blood: { a: 0xffd0c0, b: 0xff2a3a, c: 0x4a1a24, p: 'hand' }, wind: { a: 0xffffff, b: 0xb8c4d8, c: 0x9a98a8, p: null }, bolt: { a: 0xffffff, b: 0x7aa8ff, c: 0x4a5a88, p: null },
  dark: { a: 0xb090d0, b: 0x3a1a5a, c: 0x140a20, p: null }, gold: { a: 0xfff8d8, b: 0xffc23a, c: 0x9a7a3a, p: null }
};
const FXC = (h) => new THREE.Color(h);
const FX_VERT = 'varying vec2 vU; varying vec3 vN, vP, vW; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 p = viewMatrix * w; vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }';
const FX_HEAD = `precision highp float; varying vec2 vU; varying vec3 vN, vP, vW; uniform float uT, uP, uA, uE; uniform vec4 uS; uniform vec3 uC, uD;
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 j = i + 1.0; if (w > 0.0) { i.x = mod(i.x, w); j.x = mod(j.x, w); } return mix(mix(h2(i), h2(vec2(j.x, i.y)), f.x), mix(h2(vec2(i.x, j.y)), h2(j), f.x), f.y); }
float fb(vec2 p, float w){ return n2(p, w) * 0.55 + n2(p * 2.0 + vec2(0.0, 7.1), w * 2.0) * 0.3 + n2(p * 4.0 + vec2(0.0, 3.3), w * 4.0) * 0.15; }
`;
const FX_FRAG = {
  // the warning on the ground: uS = shape (0 ring, 1 sector, 2 strip), half angle, inner radius, width / length
  decal: `void main(){ vec2 p = vU * 2.0 - 1.0; float r = length(p), d, k;
    if (uS.x < 0.5) { d = min(1.0 - r, uS.z > 0.0 ? r - uS.z : 1.0); k = (r - uS.z) / (1.0 - uS.z); }
    else if (uS.x < 1.5) { d = min(min(1.0 - r, r - uS.z), (uS.y - abs(atan(p.x, p.y))) * r); k = r; }
    else { d = min((1.0 - abs(p.x)) * uS.w, 1.0 - abs(p.y)); k = vU.y; }
    if (d < 0.0) discard;
    float edge = exp(-d / uE), cr = pow(1.0 - abs(2.0 * fb(vW.xz * 0.9, 0.0) - 1.0), 7.0) + pow(1.0 - abs(2.0 * fb(vW.xz * 2.1 + 4.0, 0.0) - 1.0), 9.0) * 0.6;
    float fr = exp(-abs(k - uP) * 16.0), lit = step(k, uP), pu = 0.85 + 0.15 * sin(uT * 14.0);
    float a = 0.34 + 0.6 * edge + cr * (0.15 + 0.35 * uP) + 0.24 * lit + 0.35 * fr;
    vec3 c = mix(uC * (0.42 + 0.4 * lit), uD, clamp(edge * 0.75 + cr * (0.15 + 0.4 * uP) + fr * 0.7, 0.0, 1.0));
    gl_FragColor = vec4(c * pu, clamp(a, 0.0, 0.95) * uA * smoothstep(0.0, uE * 0.25, d)); }`,
  // flames along an edge: u round it (uS.x cells), v up
  wall: `void main(){ float f = fb(vec2(vU.x * uS.x, vU.y * 1.6 - uT * uS.y), uS.x); float a = smoothstep(0.0, 0.4, f * 1.35 - vU.y * (0.85 + 0.3 * f)) * (1.0 - vU.y * 0.6);
    if (uP > 0.5) { float g = abs(fract((vU.x - uS.w) * uP + 0.5) - 0.5) / uP; a *= smoothstep(uS.z * 0.8, uS.z, g); }   // uP gaps of half width uS.z turns, the first at uS.w
    gl_FragColor = vec4(mix(uC, uD, clamp(a * 1.3 - vU.y * 0.9, 0.0, 1.0)), a * uA * 0.68); }`,
  // a shaft of light or fire along the mesh's length (v)
  beam: `void main(){ float f = abs(dot(normalize(vN), normalize(vP))), n = fb(vec2(vU.x * 6.0, vU.y * uS.x - uT * uS.y), 6.0); float a = pow(f, 1.6) * (0.55 + 0.75 * n) * smoothstep(0.0, 0.03, vU.y) * smoothstep(1.0, 0.92, vU.y);
    gl_FragColor = vec4(mix(uC, uD, clamp(pow(f, 4.0) + n * 0.3, 0.0, 1.0)), a * uA * 0.68); }`,
  // breath: a cone whose smoke and fire run outwards
  cone: `void main(){ float f = abs(dot(normalize(vN), normalize(vP))), v = vU.y, n = fb(vec2(vU.x * 8.0, v * 3.2 - uT * uS.y), 8.0); float a = pow(f, 1.1) * smoothstep(0.25, 0.75, n + 0.35 - v * 0.42) * smoothstep(0.0, 0.05, v) * smoothstep(uP + 0.02, uP - 0.16, v);
    gl_FragColor = vec4(mix(uC, uD, clamp(n * 1.5 - v * 1.1, 0.0, 1.0)), a * uA * 0.68); }`,
  // a pillar bursting upwards
  pillar: `void main(){ float f = abs(dot(normalize(vN), normalize(vP))), v = vU.y, n = fb(vec2(vU.x * 7.0, v * 2.4 - uT * uS.y), 7.0); float a = pow(f, 0.8) * smoothstep(0.2, 0.7, n + 0.55 - v * 0.95) * smoothstep(0.0, 0.04, v + 0.03);
    gl_FragColor = vec4(mix(uC, uD, clamp(n * 1.4 - v * 0.8, 0.0, 1.0)), a * uA * 0.68); }`,
  // a blade's arc: u along it, v across; uP sweeps
  slash: `void main(){ float x = vU.x, h = smoothstep(uP + 0.02, uP - 0.03, x) * smoothstep(uP - uS.x, uP - 0.02, x), v = vU.y, n = n2(vec2(x * 22.0, v * 6.0 - uT * 3.0), 0.0); float rim = smoothstep(0.55, 0.9, v), tail = pow(clamp((x - uP + uS.x) / uS.x, 0.0, 1.0), 1.4); float a = h * (0.3 + 0.95 * rim) * (0.25 + 0.95 * tail) * smoothstep(1.0, 0.94, v) * smoothstep(0.05 + 0.4 * (1.0 - tail), 0.75, v) * (0.75 + 0.5 * n);
    gl_FragColor = vec4(mix(uC, uD, clamp(rim * 1.3 * tail + n * 0.15, 0.0, 1.0)), clamp(a, 0.0, 1.0) * uA); }`,
  orb: `void main(){ float f = abs(dot(normalize(vN), normalize(vP))), n = fb(vU * vec2(8.0, 5.0) + vec2(0.0, uT * uS.y), 8.0); float a = pow(1.0 - f, 1.7) * 1.1 + pow(f, 3.0) * uS.x + n * 0.22 * (1.0 - f); gl_FragColor = vec4(mix(uC, uD, clamp(pow(f, 2.0) * uS.x + n * 0.3, 0.0, 1.0)), a * uA * 0.68); }`
};
const FXG = {
  decal: () => new THREE.PlaneGeometry(2, 2).rotateX(-PI / 2).rotateY(PI), wall: () => new THREE.CylinderGeometry(1, 1, 1, 48, 1, true).translate(0, 0.5, 0),
  beam: () => new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, 0.5, 0).rotateX(PI / 2), cone: () => new THREE.CylinderGeometry(1, 0.06, 1, 26, 8, true).translate(0, 0.5, 0).rotateX(PI / 2),
  pillar: () => new THREE.CylinderGeometry(1, 0.85, 1, 20, 1, true).translate(0, 0.5, 0), orb: () => new THREE.SphereGeometry(1, 20, 14),
  slash: () => { const g = new THREE.BufferGeometry(), P = [], U_ = [], I = [], n = 30; for (let i = 0; i <= n; i++) { const a = (i / n - 0.5) * PI * 2; for (const v of [0, 1]) { const r = 0.45 + 0.55 * v; P.push(Math.sin(a) * r, 0, Math.cos(a) * r); U_.push(i / n, v); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U_, 2)); g.setIndex(I); return g; }
};
const FXPOOL = {}, FXGEO = {};
function fxMat(ty, normal) {
  if (ty === 'slash') { const m = fxMat('_slash', true); m.depthTest = false; m.blendSrcAlpha = THREE.SrcAlphaFactor; return m; }   // blades cut over everything and glow
  return new THREE.ShaderMaterial({ vertexShader: FX_VERT, fragmentShader: FX_HEAD + FX_FRAG[ty === '_slash' ? 'slash' : ty], transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: normal ? THREE.CustomBlending : THREE.AdditiveBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,   // (the warnings do not feed the glow)
    uniforms: { uT: FXT, uP: { value: 0 }, uA: { value: 1 }, uE: { value: 0.05 }, uS: { value: new THREE.Vector4(1, 2, 0, 1) }, uC: { value: FXC(0xff3a2a) }, uD: { value: FXC(0xffe0a0) } } });
}
function fxGet(ty, a, b) {   // a volume from the pool; colours: body, core
  const L = FXPOOL[ty] || (FXPOOL[ty] = []); let o = L.find((x) => !x.visible);
  if (!o) { o = new THREE.Mesh(FXGEO[ty] || (FXGEO[ty] = FXG[ty]()), fxMat(ty, ty === 'decal')); o.frustumCulled = false; o.renderOrder = ty === 'decal' ? 2 : 6; L.push(o); FG.g.add(o); }
  o.visible = true; o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.position.set(0, 0, 0); const u = o.material.uniforms; u.uP.value = 0; u.uA.value = 1; u.uC.value.set(a === undefined ? 0xe0202c : a); u.uD.value.set(b === undefined ? (ty === 'decal' ? 0xff7a3a : 0xffb070) : b); if (ty !== 'decal' && ty !== 'slash') u.uD.value.lerp(u.uC.value, 0.3);
  o.u = u; return o;
}
// ---- soft particles: two instanced clouds of billboards (light / matter) ----
const FXN_ = 420, FXP = [];
function fxpInit() {
  const mk = (add) => {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = { iP: new Float32Array(FXN_ * 4), iC: new Float32Array(FXN_ * 4), iR: new Float32Array(FXN_ * 4) };
    for (const k in A) { const b = new THREE.InstancedBufferAttribute(A[k], 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `attribute vec4 iP, iC, iR; varying vec2 q; varying vec4 c; varying float ty; void main(){ q = position.xy; c = iC; ty = iR.z; vec4 p = viewMatrix * vec4(iP.xyz, 1.0); float s = sin(iR.x), k = cos(iR.x); vec2 o = vec2(q.x * iP.w * iR.y, q.y * iP.w); p.xy += mat2(k, s, -s, k) * o; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `precision highp float; varying vec2 q; varying vec4 c; varying float ty; float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float r = length(q), a; if (ty < 0.5) a = exp(-r * r * 4.0) * 0.85; else if (ty < 1.5) { float n = n2(q * 2.2 + c.rg * 9.0) * 0.6 + n2(q * 5.0 + 3.0) * 0.4; a = smoothstep(1.0, 0.15, r + (n - 0.5) * 0.9); } else if (ty < 2.5) { a = step(abs(q.x) * 0.8 + abs(q.y), 0.9); } else a = smoothstep(0.12, 0.0, abs(r - 0.82)) * 0.9;
          if (r > 1.0) discard; gl_FragColor = vec4(c.rgb, c.a * a); }` });
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = add ? 7 : 4; FG.g.add(me); return { me, A, add };
  };
  FG.pc = [mk(false), mk(true)];
}
const _c0 = new THREE.Color(), _fc1 = new THREE.Color();
// type: 0 light, 1 smoke, 2 shard, 3 ring; add = light
function fp(ty, x, y, z, vx, vy, vz, T, s0, s1, c0, c1, o) {
  if (FXP.length >= FXN_ * 2) FXP.shift();
  _c0.set(c0); _fc1.set(c1 === undefined ? c0 : c1); o = o || {};
  FXP.push({ ty, x, y, z, vx, vy, vz, t: 0, T, s0, s1, r: _c0.r, g: _c0.g, b: _c0.b, r1: _fc1.r, g1: _fc1.g, b1: _fc1.b, gr: o.g || 0, dr: o.d || 0, al: o.a === undefined ? 1 : o.a, add: o.add === undefined ? ty !== 1 && ty !== 2 : !!o.add, ro: Math.random() * 6.3, rv: o.rv === undefined ? rnd(-2, 2) : o.rv, sx: o.sx || 1, bo: ty === 2 });
}
function fxpTick(dt) {
  const n = [0, 0];
  for (let i = FXP.length - 1; i >= 0; i--) {
    const p = FXP[i]; p.t += dt; if (p.t >= p.T) { FXP.splice(i, 1); continue; }
    p.vy -= p.gr * dt; const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy *= k; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.ro += p.rv * dt;
    if (p.bo && p.y < 0.06) { p.y = 0.06; p.vy = -p.vy * 0.35; p.vx *= 0.6; p.vz *= 0.6; p.rv *= 0.5; }
  }
  for (const p of FXP) {
    const C = FG.pc[p.add ? 1 : 0], j = n[p.add ? 1 : 0]; if (j >= FXN_) continue; n[p.add ? 1 : 0]++;
    const u = p.t / p.T, a = p.al * (p.ty === 1 ? Math.min(1, u * 6) * (1 - u) : u < 0.6 ? 1 : (1 - u) / 0.4), q = j * 4;
    C.A.iP[q] = p.x; C.A.iP[q + 1] = p.y; C.A.iP[q + 2] = p.z; C.A.iP[q + 3] = p.s0 + (p.s1 - p.s0) * u;
    C.A.iC[q] = p.r + (p.r1 - p.r) * u; C.A.iC[q + 1] = p.g + (p.g1 - p.g) * u; C.A.iC[q + 2] = p.b + (p.b1 - p.b) * u; C.A.iC[q + 3] = a;
    C.A.iR[q] = p.ro; C.A.iR[q + 1] = p.sx; C.A.iR[q + 2] = p.ty;
  }
  FG.pc.forEach((C, i) => { C.me.geometry.instanceCount = n[i]; C.me.visible = n[i] > 0; if (n[i]) for (const k of ['iP', 'iC', 'iR']) C.me.geometry.attributes[k].needsUpdate = true; });
}
// ---- compound effects ----
function fxDust(x, z, r, n, col, up) { for (let i = 0; i < n; i++) { const a = rnd(0, PI * 2), q = r * Math.sqrt(Math.random()); fp(1, x + Math.sin(a) * q, rnd(0.1, 0.5), z + Math.cos(a) * q, Math.sin(a) * rnd(0.5, 2.6), rnd(0.4, up || 2), Math.cos(a) * rnd(0.5, 2.6), rnd(0.6, 1.3), rnd(0.3, 0.7), rnd(0.9, 1.9), col, col, { a: 0.55, d: 1.6 }); } }
function fxChips(x, y, z, n, col, sp, add) { for (let i = 0; i < n; i++) { const a = rnd(0, PI * 2), v = rnd(0.4, 1) * sp; fp(2, x, y, z, Math.sin(a) * v, rnd(0.3, 1.1) * sp, Math.cos(a) * v, rnd(0.5, 1.1), rnd(0.06, 0.17), 0.03, col, col, { g: 17, rv: rnd(-9, 9), sx: rnd(0.5, 1), add }); } }
function fxSpark(x, y, z, n, c0, c1, sp, s) { for (let i = 0; i < n; i++) { const a = rnd(0, PI * 2), b = rnd(-0.4, 1.3), v = rnd(0.3, 1) * sp; fp(0, x, y, z, Math.sin(a) * v * Math.cos(b), Math.sin(b) * v, Math.cos(a) * v * Math.cos(b), rnd(0.2, 0.5), (s || 0.16) * rnd(0.6, 1.4), 0.02, c0, c1, { d: 3, g: 5 }); } }
function fxRing(x, y, z, s0, s1, T, col, flat) { fp(3, x, y, z, 0, 0, 0, T, s0, s1, col, col, { rv: 0 }); }
// the blow lands: pillar, dust, chips, light, a scorch that fades, the element's own spike
function fxBoom(x, z, r, el, pw) {
  const E = EL[el] || EL.stone, p = pw === undefined ? 1 : pw;
  const o = fxGet('pillar', E.b, E.a); o.position.set(x, -0.1, z); FG.vis.push({ o, t: 0, T: 0.5 + 0.12 * p, f: (u) => { const k = 1 - Math.pow(1 - u, 3); o.scale.set(r * (0.5 + 0.4 * k), (1.4 + 1.6 * r) * (0.35 + 0.65 * k) * p, r * (0.5 + 0.4 * k)); o.u.uA.value = (1 - u) * (r > 2.5 ? 0.42 : 0.6); o.u.uS.value.y = 3; } });
  const w = fxGet('wall', E.b, E.a); w.position.set(x, 0, z); w.u.uS.value.set(24, 1.2, 0, 0); FG.vis.push({ o: w, t: 0, T: 0.42, f: (u) => { const k = 1 - (1 - u) * (1 - u); w.scale.set(r * (0.6 + 0.75 * k), 0.9 * (1 - u) * p, r * (0.6 + 0.75 * k)); w.u.uA.value = (1 - u) * 0.75; } });
  fxDust(x, z, r * 0.8, Math.round(5 + 4 * r * p), E.c, 2.4); fxChips(x, 0.3, z, Math.round(5 + 4 * r * p), el === 'ice' ? 0xd8f4ff : E.c, 6 + r); fxSpark(x, 0.6, z, Math.round(6 + 5 * r), E.a, E.b, 6 + r * 1.5);
  fp(0, x, 0.8, z, 0, 0, 0, 0.2, r * 1.15, r * 0.4, E.a, E.b, { a: 0.4 });
  fxScar(x, z, r, E);
}
function fxScar(x, z, r, E) { const d = fxGet('decal', E.c, E.b); d.position.set(x, FG.fy + 0.008 + Math.random() * 0.01, z); d.rotation.y = rnd(0, 6); d.scale.set(r, 1, r); d.u.uS.value.set(0, 0, 0, 1); d.u.uE.value = 0.02; FG.vis.push({ o: d, t: 0, T: 2.2, f: (u) => { d.u.uP.value = 1 - u; d.u.uA.value = 0.5 * (1 - u); } }); }
// a thing rises out of the ground, stands, sinks
function fxRise(key, x, z, s, T, yaw, o) { o = o || {}; const ob = fgProp(key); ob.rotation.set(o.rx || 0, yaw === undefined ? rnd(0, 6.3) : yaw, o.rz || 0); const h = (o.h || 2.2) * s; const v = { o: ob, t: 0, T, prop: true, f: (u, t) => { const a = Math.min(1, t / 0.09), b = clamp((T - t) / 0.35, 0, 1); ob.position.set(x, -h * (1 - (1 - (1 - a) * (1 - a)) * b), z); ob.scale.setScalar(s); } }; v.f(0, 0); FG.vis.push(v); return v; }
function fxLight(x, y, z, col, s, T) { fp(0, x, y, z, 0, 0, 0, T || 0.3, s, s * 0.3, col, col, { a: 0.8 }); }
function fxSlash(x, y, z, yaw, r, half, el, T, tilt, dir, roll) {   // a sweeping blade of air or fire: from −half to +half about yaw
  const E = EL[el], o = fxGet('slash', E.b, E.a); o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(tilt || 0, yaw, roll || 0); o.scale.set(r * (dir < 0 ? -1 : 1), 1, r); const h = half / (PI * 2);
  FG.vis.push({ o, t: 0, T: T || 0.32, f: (u) => { o.u.uS.value.x = Math.min(0.42, h * 1.3); o.u.uP.value = 0.5 - h + (2 * h + 0.25) * (1 - (1 - u) * (1 - u)); o.u.uA.value = Math.min(1, (1 - u) * 2.2) * (h > 0.45 ? 1 : 1); } });
}
function fxVisTick(dt) { for (let i = FG.vis.length - 1; i >= 0; i--) { const v = FG.vis[i]; v.t += dt; if (v.t >= v.T || v.dead) { v.o.visible = false; if (v.off) v.off(); FG.vis.splice(i, 1); continue; } v.f(v.t / v.T, v.t, dt); } }
// ---- props (Blender models) from a pool ----
const FGPROP = {};
function fgProp(name) {
  const L = FGPROP[name] || (FGPROP[name] = []); let o = L.find((x) => !x.visible);
  if (!o) { o = makeModel(cached('fx:' + name, null), true, MAT.vcRig); o.rotation.order = 'YXZ'; L.push(o); FG.g.add(o); }
  o.visible = true; o.scale.setScalar(1); o.rotation.set(0, 0, 0); o.position.set(0, -50, 0); return o;
}
// ---- the hero's blade leaves a ribbon ----
const TRN = 26;
function trailInit() {
  const g = new THREE.BufferGeometry(), P = new Float32Array(TRN * 6), U_ = new Float32Array(TRN * 4), I = [];
  for (let i = 0; i < TRN; i++) { U_[i * 4] = i / (TRN - 1); U_[i * 4 + 1] = 0; U_[i * 4 + 2] = i / (TRN - 1); U_[i * 4 + 3] = 1; if (i < TRN - 1) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U_, 2)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: FXC(0xffd890) }, uD: { value: FXC(0xffffff) }, uA: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'precision highp float; varying vec2 vU; uniform vec3 uC, uD; uniform float uA; void main(){ float k = vU.x * vU.x, a = k * (0.2 + 0.9 * pow(vU.y, 2.5)); gl_FragColor = vec4(mix(uC, uD, k * vU.y), a * uA); }' });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 6; FG.g.add(me); FG.tr = { me, P, pts: [] };
}
const _tA = new THREE.Vector3(), _tB = new THREE.Vector3();
function trailTick(dt, on) {
  const T = FG.tr, W_ = RIG.eqW || RIG.elR; if (!T || !W_) return;
  if (on) {
    const tp = fgTip(); RIG.elR.updateWorldMatrix(true, false); _tA.copy(tp.a).applyMatrix4(RIG.elR.matrixWorld); _tB.copy(tp.b).applyMatrix4(RIG.elR.matrixWorld);
    const L = T.pts[T.pts.length - 1], n = L ? Math.min(5, Math.ceil(_tB.distanceTo(L.b) / 0.25)) : 1;   // fill the gaps of a fast swing
    for (let i = 1; i <= n; i++) { const k = i / n; T.pts.push(L ? { a: L.a.clone().lerp(_tA, k), b: L.b.clone().lerp(_tB, k), t: 0.16 } : { a: _tA.clone(), b: _tB.clone(), t: 0.16 }); }
  }
  for (const p of T.pts) p.t -= dt; while (T.pts.length && (T.pts[0].t <= 0 || T.pts.length > TRN)) T.pts.shift();
  T.me.visible = T.pts.length > 1; if (!T.me.visible) return;
  for (let i = 0; i < TRN; i++) { const p = T.pts[Math.max(0, T.pts.length - TRN + i)] || T.pts[0]; T.P.set([p.a.x, p.a.y, p.a.z, p.b.x, p.b.y, p.b.z], i * 6); }
  const u = T.me.geometry.attributes.uv.array, n = T.pts.length; for (let i = 0; i < TRN; i++) { const k = clamp((i - (TRN - n)) / Math.max(1, n - 1), 0, 1); u[i * 4] = u[i * 4 + 2] = k; } T.me.geometry.attributes.uv.needsUpdate = true;
  T.me.geometry.attributes.position.needsUpdate = true;
}
