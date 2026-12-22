/* ===== V32 · the sprint, rebuilt from real running kinematics =====
   u is one leg's own phase (0 = its foot strikes). Thigh: drives back through the stance, the heel then whips up under the
   seat, the knee comes through high in front and the shin reaches out for the next strike. Arms drive against the legs with
   the elbows bent, the hips and shoulders twist against each other, the body dips on the strike and floats in the flight.
   On top of the pose: soft dust clouds (instead of pebbles), and a long red sash that streams behind the runner. */
const S32_TH = [[0, 0.62], [0.11, 0.14], [0.23, -0.52], [0.36, -0.42], [0.5, 0.34], [0.65, 1.2], [0.79, 1.28], [0.91, 0.92]];
const S32_KN = [[0, -0.34], [0.11, -0.78], [0.23, -0.3], [0.36, -1.75], [0.5, -2.3], [0.65, -1.85], [0.79, -0.95], [0.91, -0.3]];
const S32_BOB = [[0, -0.02], [0.13, -0.085], [0.29, -0.015], [0.44, 0.079], [0.66, 0.088], [0.82, 0.055]];
function runPose__v30(a, sf) {
  const uL = (a - V29_CONTACT) / (PI * 2), uR = uL + 0.5, o = {}, k = 0.86 + 0.2 * clamp(sf, 0, 1);
  o.hL = crLoop(S32_TH, uL) * k; o.hR = crLoop(S32_TH, uR) * k;
  o.kL = Math.min(-0.08, crLoop(S32_KN, uL) * (0.84 + 0.18 * sf)); o.kR = Math.min(-0.08, crLoop(S32_KN, uR) * (0.84 + 0.18 * sf));
  // the arms: each drives forward while its own leg drives back, a touch late, the forward hand up by the chin
  const armL = Math.cos(PI * 2 * (uL - 0.30)), armR = Math.cos(PI * 2 * (uR - 0.30));
  o.sL = 0.14 + 1.12 * armL * k; o.sR = 0.14 + 1.12 * armR * k;
  o.eL = 1.55 + 0.42 * armL; o.eR = 1.55 + 0.42 * armR;
  o.sLz = 0.24 - 0.12 * armL; o.sRz = -(0.24 - 0.12 * armR);
  const v = (uL * 2) - Math.floor(uL * 2), bob = crLoop(S32_BOB, v) * (0.85 + 0.3 * sf);
  const down = Math.exp(-Math.pow((v - 0.13) / 0.1, 2)), fly = Math.exp(-Math.pow((v - 0.56) / 0.18, 2));
  o.hipsY = SL_HB - 0.05 + bob;
  const tw = Math.cos(PI * 2 * (uL - 0.78));   // +1 when the left leg is through in front
  const load = Math.sin(PI * 2 * uL);          // the hips drop away from the leg that carries the weight
  o.hipRY = -0.25 * tw; o.hipRZ = 0.085 * load;
  o.torsoY = 0.44 * tw; o.torsoZ = -0.075 * load;
  o.torsoX = -0.47 - 0.13 * sf - 0.08 * down + 0.04 * fly;
  o.neckX = -o.torsoX * 0.76 + 0.02 + 0.05 * down; o.neckY = -(o.torsoY + o.hipRY) * 0.9;
  o.wind = -(0.4 + sf * 0.34) - 0.1 * fly; o.flare = 0.18 + sf * 0.1 + 0.14 * fly; o.flut = 0.085 + 0.07 * sf; o.lanT = 0.35 * sf + 0.15 + bob * 4;
  return o;
}

/* ---- soft dust clouds at the feet ---- */
const DUST32 = { list: [], next: 0, tex: null, N: 28 };
function dust32Tex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  for (const [x, y, r, a] of [[32, 34, 24, 0.75], [21, 38, 14, 0.6], [44, 37, 15, 0.6], [30, 23, 13, 0.5], [42, 26, 10, 0.4]]) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(0.55, 'rgba(255,255,255,' + a * 0.55 + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function dust32(x, y, z, vx, vy, vz, size, life, op) {
  if (!DUST32.tex) DUST32.tex = dust32Tex();
  let d = DUST32.list[DUST32.next];
  if (!d) {
    const mat = new THREE.SpriteMaterial({ map: DUST32.tex, transparent: true, depthWrite: false, opacity: 0 });
    mat.onBeforeCompile = () => {};
    d = { s: new THREE.Sprite(mat), t: 9, life: 1 }; scene.add(d.s); DUST32.list[DUST32.next] = d;
  }
  DUST32.next = (DUST32.next + 1) % DUST32.N;
  Object.assign(d, { x, y, z, vx, vy, vz, size, life, op, t: 0 });
  d.s.material.color.copy(scene.fog.color).lerp(_dc32.setHex(0xd9c3a0), 0.6);
  d.s.material.rotation = rnd(0, PI * 2);
}
const _dc32 = new THREE.Color();
function dust32Step(dt) {
  for (const d of DUST32.list) {
    if (!d) continue;
    d.t += dt; const u = d.t / d.life;
    if (u >= 1 || STATE === 'menu') { d.s.visible = false; d.t = 9; continue; }
    const drag = Math.exp(-3 * dt); d.vx *= drag; d.vy *= drag; d.vz *= drag;
    d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
    const s = d.size * (0.45 + 1.15 * Math.sqrt(u));
    d.s.position.set(d.x, d.y + s * 0.18, zOf(d.z)); d.s.scale.set(s, s * 0.78, 1);
    d.s.material.opacity = d.op * Math.min(1, u * 7) * (1 - u) * (1 - u * 0.3);
    d.s.visible = true;
  }
}
function v29Dust(x, z, n, side, up) {
  for (let i = 0; i < n; i++) dust32(x + rnd(-0.1, 0.1), (PL.ground || 0) + 0.06, z + rnd(-0.18, 0.08), side * rnd(0.3, 1.1) + rnd(-0.35, 0.35), rnd(0.15, 0.6) * (up || 1), rnd(-0.4, 0.4), rnd(0.3, 0.46), rnd(0.42, 0.62), rnd(0.36, 0.52));
}
function updateParts(dt) { updateParts__v32(dt); dust32Step(dt); }

/* ---- the sash: two long red tails from the collar, streaming behind (the scarf's own cloth simulation) ---- */
function initRobe() { initRobe__v32(); if (!SCARF.tails.length) SCARF.tails = [makeScarfTail(12, 0.082, 0.13), makeScarfTail(9, 0.082, 0.095)]; }

/* ---- the glint of a spark: a soft core and four thin rays ---- */
var _pq32 = new THREE.Quaternion(), _z32 = new THREE.Vector3(0, 0, 1);
function glint32Tex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (const a of [0, PI / 2, PI, -PI / 2]) { g.save(); g.translate(32, 32); g.rotate(a); g.beginPath(); g.moveTo(0, -3); g.lineTo(31, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---- leafy bushes: a dark heart wrapped in many small leaves, instead of a bare faceted ball ---- */
const LEAF32 = [];
function leafGeo32(seed) {
  const r = mulberry32(9100 + seed), pos = [], N = 46;
  const v = new THREE.Vector3(), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - y * y), th = i * 2.39996 + r();
    n.set(Math.cos(th) * q, y, Math.sin(th) * q);
    v.copy(n).multiplyScalar(0.86 + r() * 0.3);
    a.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(n).normalize(); b.crossVectors(n, a);
    const L = 0.27 + r() * 0.13, W = L * 0.52, lift = 0.1 + r() * 0.14;
    const p = [[v.x + a.x * L, v.y + a.y * L, v.z + a.z * L], [v.x + b.x * W + n.x * lift, v.y + b.y * W + n.y * lift, v.z + b.z * W + n.z * lift], [v.x - a.x * L, v.y - a.y * L, v.z - a.z * L], [v.x - b.x * W + n.x * lift, v.y - b.y * W + n.y * lift, v.z - b.z * W + n.z * lift]];
    for (const [i0, i1, i2] of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]]) pos.push(...p[i0], ...p[i1], ...p[i2]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
function leaf32(m, mf, c, x, y, z, sx, sy, sz) {
  if (!LEAF32.length) for (let i = 0; i < 4; i++) LEAF32.push(leafGeo32(i));
  const k = Math.abs(Math.round(x * 31 + z * 17 + y * 7)) % 4;
  m._p(m.L, G.ico0, shade(c, 0.72), x, y, z, sx * 0.74, sy * 0.74, sz * 0.74, 0, 0, 0, 0.1);
  m._p(m.L, LEAF32[k], shade(c, 1.12), x, y, z, sx, sy, sz, 0, k * 1.7, 0, 0.45);
  if (mf) mf.ico(c, x, y, z, sx, sy, sz);
}

/* ---- the giant canopy mushrooms: flared roots, a ringed stem with a skirt, a domed cap with a curled lip, gills under it,
   ridges and pale warts on top, side caps lower down, hanging strands with lamps ---- */
function cap32(m, x, y, z, r, c, gill, seed) {
  const rr = mulberry32(seed), H = r * 0.55;
  m.geo(G.hemi, c, x, y, z, r, H, r, 0, 0, 0, 0.08, true);
  m.geo(G.hemi, shade(c, 1.22), x, y + H * 0.42, z, r * 0.68, H * 0.68, r * 0.68, 0, 0, 0, 0.06, true);
  for (let k = 0; k < 28; k++) {
    const a = k / 28 * PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    m.sph(shade(c, k & 1 ? 0.78 : 0.9), x + ca * r * 0.99, y - 0.03, z + sa * r * 0.99, r * 0.13, r * 0.085, r * 0.13);   // the curled, scalloped lip
    m.box(shade(gill, k & 1 ? 1 : 0.78), x + ca * r * 0.56, y - r * 0.07, z + sa * r * 0.56, r * 0.82, r * 0.11, r * 0.022, 0, -a, 0);   // gills
  }
  for (let k = 0; k < 16; k++) { const a = k * 2.4 + rr(), d = r * (0.18 + (k % 4) * 0.19), q = Math.sqrt(Math.max(0, 1 - (d / r) ** 2)), s = r * (0.05 + rr() * 0.055);
    m.sph(0xf0dcc0, x + Math.cos(a) * d, y + q * H + (d < r * 0.5 ? H * 0.14 : 0), z + Math.sin(a) * d, s, s * 0.45, s); }
}
function nebCanopy(m, h, r, capC, gillC, seed) {
  const rr = mulberry32(seed), lean = (rr() - 0.5) * 0.24, cx = lean * h, stem = 0xcbb89a;
  for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2 + rr(), c = Math.cos(a), s = Math.sin(a); m.tcyl(8, shade(stem, 0.7), c * 0.55, 0.3, s * 0.55, 0.14, 1.1, s * 0.75, 0, -c * 0.75); }
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, w = (0.46 + r * 0.05) * (1.15 - u * 0.45) * (i & 1 ? 1 : 1.07); m.cyl(12, shade(stem, 0.86 + (i & 1) * 0.1 + u * 0.12), cx * u, h * u, 0, w, h / 6 + 0.02, 0, 0, -lean, 0.14); }
  m.tcyl(12, shade(stem, 1.12), cx * 0.74, h * 0.74, 0, 0.72, 0.42, 0, 0, -lean);   // the skirt ring
  cap32(m, cx, h, 0, r, capC, gillC, seed + 1);
  for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, y = h * (0.3 + k * 0.2); m.cyl(8, stem, cx * (y / h) + s * 0.5, y, 0.1, 0.09, 1.0, 0, 0, -s * 0.9); cap32(m, cx * (y / h) + s * 0.95, y + 0.35, 0.1, r * (0.26 - k * 0.05), shade(capC, 1.1), gillC, seed + 7 + k); }
  for (let k = 0; k < 11; k++) { const a = k * 0.62 + rr(), d = r * (0.7 + rr() * 0.26), l = 0.4 + rr() * 1.4, x = cx + Math.cos(a) * d, z = Math.sin(a) * d;
    m.cyl(5, shade(stem, 0.8), x, h - 0.12 - l / 2, z, 0.015, l); if (k % 3 === 0) m.gsph(0xffd27a, x, h - 0.14 - l, z, 0.075); else m.sph(shade(capC, 1.25), x, h - 0.14 - l, z, 0.055, 0.1, 0.055); }
}
