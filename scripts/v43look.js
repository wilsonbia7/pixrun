/* ===================== V43 · A CALMER ROAD =====================
   The road and the bridge wear their big stones only (art/v42/sade43.py yol), fewer pools, fewer small plants beside it, so the barriers are what you see.
   ASSET SLOT (calm roads): G<land>r / G<land>b from art/v42/w/Y<land>r.webp, Y<land>b.webp ===================== */
for (const q of ST40) { q.s *= 0.5; q.m *= 0.75; }
WAY_FS = WAY_FS.replace('0.95 + 0.05 * floor(tn * 3.0)', '0.97 + 0.03 * floor(tn * 3.0)').replace(/uWs > 0\.0 && pd/g, 'uWs > 9.0 && pd');   // no pools: what lies on the road and does nothing looks like a trap
// the two doves: white with blue-grey wing ends, a golden collar and a red ribbon, instead of one flat grey
MAT.dove43 = toon({ vertexColors: true, emissive: 0x2a2630 }, { NO_AO: '' });
function doveMesh(s) {
  const g = new THREE.Group(), W = 0xfff8ec, C = 0xf0dcc4, B = 0x8fb0d8, D = 0x4a6696, Y = 0xf0b83a, R = 0xc8283a, K = 0xe88a4a, E = 0x1b1427;
  g.add(makeModel(cached('v43:dove', () => { const b = new MB();
    b.sph(W, 0, 0, 0, 0.115, 0.105, 0.21, true).sph(C, 0, -0.04, 0.0, 0.095, 0.075, 0.17, true).sph(W, 0, 0.09, -0.19, 0.075, 0.075, 0.08, true); b.cone(6, K, 0, 0.08, -0.285, 0.022, 0.06, -PI / 2, 0, 0);
    for (const k of [-1, 1]) b.sph(E, 0.058 * k, 0.105, -0.22, 0.016, 0.018, 0.016); b.sph(Y, 0, 0.045, -0.135, 0.09, 0.03, 0.075, true).box(R, 0, -0.05, -0.15, 0.05, 0.1, 0.02);
    for (let i = -2; i <= 2; i++) { b.box(W, i * 0.034, 0.012, 0.25, 0.042, 0.016, 0.16, 0.12, i * 0.16, 0); b.box(i & 1 ? B : D, i * 0.05, 0.004, 0.345, 0.044, 0.016, 0.05, 0.12, i * 0.16, 0); } return b.done(); }), false, MAT.dove43)); g.scale.setScalar(s);
  const wing = (k) => { const p = new THREE.Group(); p.position.set(0.08 * k, 0.05, -0.02); g.add(p); p.add(makeModel(cached('v43:dovew' + k, () => { const m = new MB();
    m.box(W, 0.14 * k, 0.004, -0.01, 0.3, 0.034, 0.13); m.box(C, 0.13 * k, 0, 0.08, 0.26, 0.022, 0.1); for (let i = 0; i < 6; i++) { const x = (0.2 + i * 0.05) * k, r = k * (0.05 + i * 0.13), z = 0.1 - i * 0.012; m.box(W, x, 0, z, 0.055, 0.016, 0.16, 0, r, 0); m.box(i > 2 ? D : B, x + Math.sin(r) * 0.12, -0.002, z + 0.12, 0.052, 0.016, 0.1, 0, r, 0); } return m.done(); }), false, MAT.dove43)); return p; };
  g.userData.wL = wing(-1); g.userData.wR = wing(1);
  const l = makeModel(cached('v43:dovelegs', () => { const m = new MB(); for (const k of [-1, 1]) m.cyl(6, K, 0.035 * k, -0.18, 0.01, 0.014, 0.27).box(K, 0.035 * k, -0.315, -0.01, 0.055, 0.02, 0.065); return m.done(); }), false, MAT.dove43); l.visible = false; g.add(l); g.userData.legs = l; return g;
}
