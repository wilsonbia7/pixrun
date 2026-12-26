/* ===== V46 · THE RUN ITSELF =====  (ASSET SLOT: run effects, strips from art/v46/etki46.py)
   The road answers every step in its own matter: dust, snow, sand, ash, splinters of crystal, splashes, sparks on iron.
   One hand draws them all (five steps of light); they stay low and behind him, so nothing on the road is ever hidden. */
const GR46 = {   // dark, body, lit, glow; k = foot strip, x = a second strip now and then, p = print left behind
  stone: { c: [0x5a4438, 0xa8835c, 0xe6c896], k: 'kick', a: 0.85 }, wood: { c: [0x3e2a24, 0x84603f, 0xd8b283], k: 'kick', a: 0.7 }, mud: { c: [0x1f2a26, 0x4d5a36, 0xa3ab63], k: 'kick', p: 1, a: 0.8 },
  brass: { c: [0x4a3230, 0x98704e, 0xe2bc84], k: 'kick', x: 'chip', a: 0.7 }, crystal: { c: [0x3a2f6e, 0x7d6cc4, 0xe2d8ff], k: 'kick', x: 'chip', a: 0.7 }, ash: { c: [0x1d171d, 0x4f4246, 0xa08c86], k: 'kick', p: 1, e: 1, a: 0.95 },
  rock: { c: [0x25182b, 0x64465f, 0xb892a4], k: 'kick', a: 0.75 }, snow: { c: [0x5f74a8, 0xb9cbee, 0xffffff], k: 'kick', p: 1, a: 1 }, sand: { c: [0x74412f, 0xc4824f, 0xf5cf94], k: 'kick', p: 1, a: 1 },
  star: { c: [0x2c2358, 0x6f5cba, 0xd9ceff], k: 'kick', x: 'chip', a: 0.7 }, water: { c: [0x2c5a80, 0x78b6d4, 0xf2ffff], k: 'drop', a: 0.8 }, roof: { c: [0x4a3e40, 0x957f6e, 0xdcc6a6], k: 'kick', x: 'chip', a: 0.6 }
};
const gr46 = () => GR46[PL.ground < 0.3 && curTheme === 8 && !REALM.on ? 'star' : surfaceAt()] || GR46.stone;
const E46 = { L: [], V: [], P: null, pi: 0, W: null, w: [], sl: null, step: null, gust: 0, n: 0, lane: 0, hit: 0, air: false };
function em46() {
  const m = bkMat(); m.fragmentShader = `precision highp float; varying vec2 vU; uniform sampler2D tB; uniform float uF, uA, uG; uniform vec3 c1, c2, c3;
    void main(){ float s = floor(texture2D(tB, vec2((clamp(vU.x, 0.004, 0.996) + uF) / 12.0, 1.0 - vU.y)).r * 5.0 + 0.5); if (s < 0.5) discard; vec2 p = floor(mod(gl_FragCoord.xy * 0.5, 2.0)); if ((p.x + p.y * 2.0 - p.x * p.y * 4.0 + 0.5) / 4.0 > uA) discard;
      vec3 c = s < 1.5 ? mix(c1, c2, 0.45) : s < 2.5 ? mix(c1, c2, 0.8) : s < 3.5 ? c2 : s < 4.5 ? mix(c2, c3, 0.6) : c3; gl_FragColor = vec4(c, s > 4.5 ? uG : 0.0); }`; return m;
}
function e46(k, G, x, y, wz, w, h, T, o) {   // one drawn answer of the ground
  if (QUAL.idx > 3) return null; o = o || {}; let q = E46.L.find((m) => !m.visible); if (!q) { if (E46.L.length > 11) return null; q = new THREE.Mesh(BK_FX.g || (BK_FX.g = new THREE.PlaneGeometry(1, 1)), em46()); q.frustumCulled = false; q.renderOrder = 4; scene.add(q); E46.L.push(q); }
  const u = q.material.uniforms; u.tB.value = bkTex(k); u.uF.value = 0; u.uA.value = 1; u.uG.value = k === 'chip' ? 0.5 : k === 'drop' ? 0.1 : 0; for (let i = 0; i < 3; i++) u['c' + (i + 1)].value.set((o.c || G.c)[i]); q.visible = true; q.scale.setScalar(0.0001);
  const v = { q, t: 0, T, x, y, z: wz, w, h, vz: o.vz == null ? speed * 0.8 : o.vz, mir: !!o.mir, loop: o.loop, f0: Math.floor(Math.random() * 12) }; E46.V.push(v); return v;
}
/* prints in soft ground: a multiply on the road's own picture, never darker than a shadow */
function print46(x, y, wz, w, l, kind, s) {
  if (!E46.P) {
    const c = document.createElement('canvas'); c.width = 32; c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 16);
    const F = ['..1111..', '.122221.', '.122221.', '.122221.', '.122221.', '.122221.', '.112211.', '..1111..', '..1221..', '..1221..', '..1111..', '.112211.', '.122221.', '.122221.', '.112211.', '..1111..'];
    F.forEach((r, y) => [...r].forEach((q, x) => { if (q !== '.') { g.fillStyle = q === '1' ? '#c4bdcc' : '#968da4'; g.fillRect(4 + x, y, 1, 1); } }));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { const e = Math.abs(x - 3.5); if (e < 3 + (y * 7 % 3) * 0.4) { g.fillStyle = e < 1.6 ? '#a79fb2' : '#cdc7d4'; g.fillRect(20 + x, y, 1, 1); } }
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false;
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: t } },
      vertexShader: 'attribute float iK; varying vec2 vU; void main(){ vU = vec2(uv.x * 0.5 + iK * 0.5, 1.0 - uv.y); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'precision mediump float; varying vec2 vU; uniform sampler2D t; void main(){ vec3 c = texture2D(t, vU).rgb; if (c.r > 0.98) discard; gl_FragColor = vec4(c, 1.0); }' });
    const G = new THREE.PlaneGeometry(1, 1); G.rotateX(-PI / 2); G.setAttribute('iK', new THREE.InstancedBufferAttribute(new Float32Array(20), 1)); const P = new THREE.InstancedMesh(G, m, 20); P.frustumCulled = false; P.renderOrder = 1; P.userData.L = Array.from({ length: 20 }, () => ({ z: -1e9 })); scene.add(P); E46.P = P;
  }
  const q = E46.P.userData.L[E46.pi = (E46.pi + 1) % 20]; q.x = x; q.y = y; q.z = wz; q.w = w; q.l = l; q.k = kind; q.s = s || 1; E46.P.geometry.attributes.iK.array[E46.pi] = kind; E46.P.geometry.attributes.iK.needsUpdate = true;
}
/* the air: a few thin strokes beside the road that only appear when he is really fast, or for a breath after a great leap */
const WN46 = 14;
function wind46(dt) {
  const on = STATE === 'run' && !PL.dead && QUAL.idx < 4, a = on ? clamp(clamp((speed - 18.5) / 9, 0, 0.75) + E46.gust, 0, 1) : 0; E46.gust = Math.max(0, E46.gust - dt * 1.5);
  if (!E46.W) {
    if (a <= 0) return; const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { c: { value: new THREE.Color(0xe8eeff) }, a: { value: 0 } },
      vertexShader: 'varying float vV; void main(){ vV = uv.y; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'precision mediump float; varying float vV; uniform vec3 c; uniform float a; void main(){ float k = floor(sin(vV * 3.1416) * 4.0 + 0.5) / 4.0; if (k < 0.1) discard; gl_FragColor = vec4(c, a * k); }' });
    const G = new THREE.PlaneGeometry(1, 1); G.rotateX(-PI / 2); E46.W = new THREE.InstancedMesh(G, m, WN46); E46.W.frustumCulled = false; E46.W.renderOrder = 6; scene.add(E46.W); for (let i = 0; i < WN46; i++) E46.w.push({ z: -99 });
  }
  E46.W.visible = a > 0.02; if (!E46.W.visible) return; E46.W.material.uniforms.a.value = 0.34 * a; E46.W.material.uniforms.c.value.copy(SKYH.isColor ? SKYH : _wc46).lerp(_wc46, 0.6);
  for (let i = 0; i < WN46; i++) {
    const w = E46.w[i]; w.z -= (speed * 0.9 + 16) * dt; if (w.z < dist - 6) { const s = i % 2 ? 1 : -1; w.x = s * rnd(4.9, 8.5); w.y = rnd(0.7, 5.4); w.z = dist + rnd(8, 34); w.l = rnd(2.4, 5.5); w.on = Math.random() < 0.3 + a * 0.7; }
    _m46.compose(_p46.set(w.x || 0, w.y || 0, zOf(w.z)), _q46.setFromAxisAngle(_z46, Math.atan2((w.x || 0) - camera.position.x, camera.position.y - (w.y || 0))), _s46.set(w.on ? 0.045 : 0, 1, w.l * (0.6 + 0.6 * a))); E46.W.setMatrixAt(i, _m46);
  }
  E46.W.instanceMatrix.needsUpdate = true;
}
const _wc46 = new THREE.Color(0xf2ecff), _m46 = new THREE.Matrix4(), _p46 = new THREE.Vector3(), _q46 = new THREE.Quaternion(), _s46 = new THREE.Vector3(), _z46 = new THREE.Vector3(0, 0, 1);
function etki46(dt) {
  const live = STATE === 'run' || STATE === 'dying', on = STATE === 'run' && !PL.dead && !ARN.on && !RIDE.on && !SW6.on && !hasPU('jetpack'), G = on ? gr46() : null, sp = clamp((speed - 14) / 14, 0, 1);
  if (on) {
    const low = !PL.air && PL.y < PL.ground + 0.12, roll = PL.roll > 0;
    // a step
    const s = Math.floor((PL.anim - PI / 2 + 0.35) / PI); if (E46.step == null || Math.abs(s - E46.step) > 4) E46.step = s;
    if (s !== E46.step) { E46.step = s; if (low && !roll) { const sd = s % 2 ? 0.13 : -0.13, k = (0.62 + 0.42 * sp) * G.a, wet = G.k === 'drop'; E46.n++;
      e46(G.k, G, PL.x + sd, PL.ground - 0.03, dist - 0.16, (wet ? 1.25 : 1.55) * k, (wet ? 1.35 : 1.2) * k, wet ? 0.4 : 0.42, { mir: s % 2 }); if (G.x && E46.n % 3 === 0) e46('chip', G, PL.x + sd, PL.ground, dist - 0.18, 0.8, 0.8, 0.28, { c: G === GR46.crystal || G === GR46.star ? [0x7d6cc4, 0xc9b8ff, 0xffffff] : [0xa84a1a, 0xffa83c, 0xfff2c0], mir: s % 2 });
      if (G.p && PL.ground < 0.3) print46(PL.x + sd, 0.021, dist - 0.05, 0.34, 0.62, 0, s % 2 ? 1 : -1); if (G.e && E46.n % 2) for (let i = 0; i < 2; i++) addPart(PL.x + sd, PL.ground + 0.1, dist - 0.1, rnd(-0.7, 0.7), rnd(0.8, 1.8), speed * 0.4, 0.6, pick([0xff8a3c, 0xffc05a]), 0.04, -2, true); } }
    // he throws himself to a side
    if (E46.lane !== PL.lane) { const d = PL.lane - E46.lane; E46.lane = PL.lane; if (low && !roll && Math.abs(d) < 3) { const wet = G.k === 'drop'; e46(wet ? 'drop' : 'skid', G, PL.x - Math.sign(d) * (wet ? 0.1 : 0.62), PL.ground - 0.03, dist - 0.1, wet ? 1.6 : 2.0, wet ? 1.4 : 0.86, 0.36, { mir: d < 0 }); if (G.x) e46('chip', G, PL.x, PL.ground, dist - 0.2, 1.1, 1.0, 0.3, { mir: d < 0, c: [0xa84a1a, 0xffa83c, 0xfff2c0] }); } }
    // off the ground
    if (PL.air && !E46.air && PL.vy > 4) { const big = PL.vy > 13; for (const m of [0, 1]) e46(G.k === 'drop' ? 'drop' : 'skid', G, PL.x + (m ? 0.55 : -0.55), PL.ground - 0.03, dist - 0.2, big ? 2.2 : 1.35, big ? 1.1 : 0.66, 0.36, { mir: m, vz: 0 }); if (big) E46.gust = 1; } E46.air = PL.air;
    // the slide
    if (low && roll && PL.slideK > 0.4) { if (!E46.sl) E46.sl = e46(G.x && PL.ground > 0.3 ? 'spray' : 'spray', G, PL.x, PL.ground - 0.03, dist - 0.25, 2.5, 1.25, 1, { loop: 1 }); if (E46.sl) { E46.sl.x = PL.x; E46.sl.y = PL.ground - 0.03; E46.sl.z = dist - 0.25; E46.sl.on = 1; }
      if (dist - (E46.pz || 0) > 0.95) { E46.pz = dist; if (PL.ground < 0.3 && G !== GR46.water) print46(PL.x, 0.02, dist - 0.4, 0.62, 1.02, 1); if (G.x && Math.random() < 0.6) e46('chip', G, PL.x + rnd(-0.3, 0.3), PL.ground, dist - 0.3, 1.2, 1.0, 0.26, { c: G === GR46.crystal || G === GR46.star ? [0x7d6cc4, 0xc9b8ff, 0xffffff] : [0xa84a1a, 0xffa83c, 0xfff2c0], mir: Math.random() < 0.5 }); } }
  } else { E46.lane = PL.lane; E46.air = PL.air; }
  for (let i = E46.V.length - 1; i >= 0; i--) {
    const v = E46.V[i], q = v.q, u = q.material.uniforms; v.t += dt;
    if (v.loop) { if (!v.on || !live) { v.out = (v.out || 0) + dt; if (v.out > 0.16 || !live) { q.visible = false; E46.V.splice(i, 1); if (E46.sl === v) E46.sl = null; continue; } } else v.out = 0; v.on = 0; u.uF.value = Math.floor(v.t * 22) % 12; u.uA.value = v.out ? 1 - v.out / 0.16 : 1; const g = Math.min(1, 0.4 + v.t * 6); q.position.set(v.x, v.y + v.h * g * 0.5, zOf(v.z)); q.quaternion.copy(camera.quaternion); q.scale.set(v.w * g, v.h * g, 1); continue; }
    const n = 0.1 + 0.9 * v.t / v.T; if (n >= 1 || !live) { q.visible = false; E46.V.splice(i, 1); continue; } v.z += v.vz * dt; u.uF.value = Math.min(11, Math.floor(n * 12)); u.uA.value = 1;
    q.position.set(v.x, v.y + v.h * 0.5, zOf(v.z)); q.quaternion.copy(camera.quaternion); q.scale.set(v.w * (v.mir ? -1 : 1), v.h, 1);
  }
  if (E46.P) { const L = E46.P.userData.L; let c = 0; for (let i = 0; i < 20; i++) { const q = L[i], ok = live && !REALM.on && q.z > dist - 9; if (ok) c++; _m46.compose(_p46.set(q.x || 0, q.y || 0, ok ? zOf(q.z) : 0), _q46.setFromAxisAngle(_z46, 0), ok ? _s46.set(q.w * q.s, 1, q.l) : _s46.set(0, 0, 0)); E46.P.setMatrixAt(i, _m46); } E46.P.visible = c > 0; if (c) E46.P.instanceMatrix.needsUpdate = true; }
  wind46(dt);
}
{ const f = rfxTick; rfxTick = function (dt) { f(dt); etki46(dt); }; }
{ const f = onLand; onLand = function (fs) { f(fs); if (PL.dead || STATE !== 'run' || fs < 5 || !gr46) return; const G = gr46(), k = clamp((fs - 4) / 14, 0, 1), wet = G.k === 'drop'; if (wet) e46('drop', G, PL.x, PL.ground - 0.03, dist, 1.7 + k, 1.7 + k, 0.44, { vz: speed * 0.5 }); else for (const m of [0, 1]) e46('skid', G, PL.x + (m ? 1 : -1) * (0.5 + 0.2 * k), PL.ground - 0.03, dist - 0.1, 1.7 + 0.9 * k, 0.8 + 0.5 * k, 0.4, { mir: m, vz: speed * 0.5 }); if (G.x) e46('chip', G, PL.x, PL.ground, dist - 0.1, 1.5 + k, 1.4 + k, 0.34, { c: PL.ground > 0.3 || G === GR46.brass ? [0xa84a1a, 0xffa83c, 0xfff2c0] : [0x7d6cc4, 0xc9b8ff, 0xffffff], vz: speed * 0.5 }); if (G.p && PL.ground < 0.3) print46(PL.x, 0.021, dist, 0.95, 0.9, 1); if (k > 0.75) E46.gust = Math.max(E46.gust, 0.4); }; }
