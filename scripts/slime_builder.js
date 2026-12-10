/* ---------- the hero: an RGB jelly slime, a humanoid dwarf (big head, stubby limbs) of see-through jelly over a glowing core ---------- */
// ASSET SLOT (hero): articulated parts in RIG (joints root › body › hips › torso › neck › ant, shoulders/elbows, hips/knees); jelly
// shells use jellyMat (vertex colours painted by height: red head, blue body, green hands and feet), the face, core and highlights are
// opaque; standing top 1.42 m (STAND_TOP 1.45), the slide puddle stays under ROLL_TOP 1.0; built in metres (RIG_S = 1).
const JELLY = { red: 0xff3a6c, blue: 0x2f7dff, green: 0x2fe07a, ink: 0x1b1427 };
const SL_HB = 0.42, FLIP_PIV = 0.62, SIDE_T = 0.4;    // hip height; flips and side rolls turn around the tucked ball's centre
U.uJelly = { value: new THREE.Vector2(1, 0) };        // x: opacity factor (ghost power-up fades the jelly)
G.blob = new THREE.SphereGeometry(1, 26, 18);
G.pear = (() => {   // a sphere that is fuller at the bottom: the slime's belly
  const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y < 0 ? 1 + 0.16 * -y : 1 - 0.06 * y; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals(); return g;
})();
function jellyMat(op) {
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: toonRamp, transparent: true, opacity: op || 0.8 });
  // the colour target's alpha is the glow mask: the jelly blends its colour but leaves the mask alone, so the core still glows through it
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  m.onBeforeCompile = (sh) => {
    bendPatch(sh);
    sh.uniforms.uJelly = U.uJelly;
    sh.fragmentShader = 'uniform vec2 uJelly;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      'float jr = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);\n' +
      'outgoingLight = outgoingLight * 0.78 + diffuseColor.rgb * 0.34 + vec3(1.0) * pow(jr, 2.6) * 0.42;\n' +   // lit from inside + bright rim
      'diffuseColor.a = mix(diffuseColor.a, 0.97, jr * jr) * uJelly.x;\n' +                                      // thicker (more opaque) at the edges
      '#include <opaque_fragment>');
  };
  return m;
}
const HILITE = curveMat(new THREE.MeshBasicMaterial({ vertexColors: true }), { GLOW_A: '0.18' });
// rig-space height → layered jelly colour; red→blue passes through purple and blue→green through teal, never through brown
function jellyRGB(y) {
  const L = [[-9, JELLY.green], [0.3, JELLY.green], [0.47, JELLY.blue], [0.8, JELLY.blue], [0.97, JELLY.red], [9, JELLY.red]];
  let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++;
  const [y0, a] = L[i], [y1, b] = L[i + 1], t = smooth(clamp((y - y0) / (y1 - y0), 0, 1));
  const ch = (c, s) => ((c >> s) & 255) / 255;
  return [lerp(ch(a, 16), ch(b, 16), t), lerp(ch(a, 8), ch(b, 8), t), lerp(ch(a, 0), ch(b, 0), t)];
}
function paintJelly(mesh, yOff) {
  mesh.updateWorldMatrix(true, false);
  const p = mesh.geometry.attributes.position, c = mesh.geometry.attributes.color, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld); const col = jellyRGB(v.y + (yOff || 0)); c.setXYZ(i, col[0], col[1], col[2]); }
  c.needsUpdate = true;
}
// a limb segment hanging from its joint: both cap centres sit on joints, so a bent elbow or knee stays one smooth piece of jelly
function limbGeo(r, len) { const g = new THREE.CapsuleGeometry(r, len, 5, 14); g.translate(0, -len / 2, 0); return g; }
function buildSlime() {
  const meshes = [], jelly = [], JM = jellyMat(), JH = jellyMat(0.93);   // the head is thicker jelly, so the face does not show through from behind
  JH.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;   // the head also hides the glow behind it, so a bright ring behind the slime cannot print the face into the bloom
  const shell = (grp, fn, mat) => { const m = new MB(); fn(m); const me = new THREE.Mesh(m.done().lit, mat || JM); me.castShadow = true; me.renderOrder = 2; grp.add(me); jelly.push(me); return me; };
  const solid = (grp, fn) => {
    const m = new MB(); fn(m); const d = m.done(), g = new THREE.Group();
    if (d.lit) { const me = new THREE.Mesh(d.lit, MAT.vcRig); g.add(me); meshes.push(me); }
    if (d.glow) g.add(new THREE.Mesh(d.glow, HILITE));
    grp.add(g); return g;
  };
  // root › spin (rotates about FLIP_PIV: flips, side rolls) › off › body (squash and lean about the feet) › hips …
  const root = new THREE.Group(), spin = new THREE.Group(), off = new THREE.Group(), body = new THREE.Group();
  spin.position.y = FLIP_PIV; off.position.y = -FLIP_PIV; root.add(spin); spin.add(off); off.add(body);
  const hips = new THREE.Group(); hips.position.y = SL_HB; body.add(hips);
  shell(hips, (m) => m.geo(G.blob, 0, 0, 0.03, 0, 0.26, 0.15, 0.22, 0, 0, 0, 0, true));
  const torso = new THREE.Group(); torso.position.y = 0.04; hips.add(torso);
  shell(torso, (m) => m.geo(G.pear, 0, 0, 0.21, 0, 0.32, 0.27, 0.26, 0, 0, 0, 0, true));
  // glowing core and a few floating bubbles, seen through the jelly
  const cm = new MB(); cm.gsph(0xfff2c4, 0, 0, 0, 0.085).gsph(0xffffff, 0, 0, 0, 0.05);
  const core = new THREE.Mesh(cm.done().glow, MAT.glow); core.position.set(0, 0.23, 0.03); torso.add(core);
  solid(torso, (m) => { m.gsph(0xeafcff, 0.13, 0.33, 0.08, 0.028).gsph(0xeafcff, -0.1, 0.12, 0.1, 0.02).gsph(0xeafcff, 0.06, 0.07, -0.12, 0.016); });
  // back highlight (the camera mostly sees the back)
  solid(torso, (m) => { m.glow(G.sph, 0xffffff, -0.15, 0.33, 0.235, 0.05, 0.085, 0.02, -0.5, -0.55, 0.35).glow(G.sph, 0xffffff, -0.19, 0.24, 0.24, 0.018, 0.022, 0.01, 0, -0.6, 0); });
  // jetpack, shown only with the power-up
  const pack = solid(torso, (m) => {
    m.box(0xff7a1a, 0, 0.24, 0.31, 0.34, 0.3, 0.12).box(0xe0561b, 0, 0.4, 0.31, 0.32, 0.05, 0.13).box(0x3b3f58, 0, 0.1, 0.31, 0.3, 0.04, 0.13);
    for (const s of [-1, 1]) m.cyl(12, 0x3b3f58, 0.1 * s, 0.05, 0.32, 0.055, 0.1).cyl(12, 0xf3f0e6, 0.1 * s, 0.26, 0.38, 0.05, 0.22);
    m.gbox(0x3ff0ff, 0, 0.3, 0.372, 0.06, 0.03, 0.01).gbox(0x7dff7a, 0, 0.24, 0.372, 0.06, 0.03, 0.01);
  });
  pack.visible = false;
  const neck = new THREE.Group(); neck.position.y = 0.42; torso.add(neck);
  const head = new THREE.Group(); neck.add(head);   // head shell, face, eyes and the curl wobble together
  shell(head, (m) => m.geo(G.blob, 0, 0, 0.255, 0, 0.34, 0.28, 0.3, 0, 0, 0, 0, true), JH);
  solid(head, (m) => {
    // smile and cheeks (the eyes are their own group so they can blink)
    for (let i = -2; i <= 2; i++) m.sph(JELLY.ink, i * 0.021, 0.172 + 0.0045 * i * i, -0.283, 0.012, 0.012, 0.012);
    for (const s of [-1, 1]) m.sph(0xffb0cc, 0.205 * s, 0.19, -0.214, 0.052, 0.03, 0.02);
    // highlights: a big streak on the back-left of the head and a small one in front
    m.glow(G.sph, 0xffffff, -0.17, 0.4, 0.2, 0.075, 0.035, 0.02, 0.6, -0.65, 0.5).glow(G.sph, 0xffffff, -0.09, 0.47, 0.13, 0.03, 0.016, 0.012, 0.9, -0.3, 0.3);
    m.glow(G.sph, 0xffffff, -0.16, 0.39, -0.215, 0.045, 0.02, 0.012, -0.6, 0.6, 0.4);
    m.gsph(0xeafcff, 0.12, 0.36, 0.06, 0.03).gsph(0xeafcff, -0.05, 0.2, 0.12, 0.022);
  });
  const eyes = new THREE.Group(); eyes.position.set(0, 0.27, 0); head.add(eyes);
  solid(eyes, (m) => { for (const s of [-1, 1]) { m.sph(JELLY.ink, 0.115 * s, 0, -0.255, 0.07, 0.095, 0.05, true); m.gsph(0xffffff, 0.115 * s - 0.025, 0.035, -0.3, 0.022).gsph(0xffffff, 0.115 * s + 0.022, -0.035, -0.298, 0.011); } });
  // a jelly drip curl on top of the head (springs like the old antenna)
  const ant = new THREE.Group(); ant.position.set(0, 0.5, 0.03); head.add(ant);
  shell(ant, (m) => { m.geo(G.blob, 0, 0, 0.025, 0, 0.055, 0.05, 0.055, 0, 0, 0, 0, true).cone(12, 0, 0, 0.085, 0.01, 0.038, 0.08, 0.35, 0, 0); }, JH);
  G.armU = limbGeo(0.078, 0.15); G.armL = limbGeo(0.07, 0.1); G.legU = limbGeo(0.106, 0.15); G.legL = limbGeo(0.096, 0.1);
  const arm = (s) => {
    const sh = new THREE.Group(); sh.position.set(0.31 * s, 0.33, 0); torso.add(sh);
    shell(sh, (m) => m.geo(G.armU, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const el = new THREE.Group(); el.position.y = -0.15; sh.add(el);
    shell(el, (m) => { m.geo(G.armL, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true).geo(G.blob, 0, 0, -0.155, -0.01, 0.094, 0.086, 0.094, 0, 0, 0, 0, true); });
    return [sh, el];
  };
  const leg = (s) => {
    const hp = new THREE.Group(); hp.position.set(0.125 * s, -0.03, 0); hips.add(hp);
    shell(hp, (m) => m.geo(G.legU, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true));
    const kn = new THREE.Group(); kn.position.y = -0.15; hp.add(kn);
    shell(kn, (m) => { m.geo(G.legL, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true).geo(G.blob, 0, 0, -0.17, -0.05, 0.125, 0.07, 0.17, 0, 0, 0, 0, true); });
    return [hp, kn];
  };
  const [shL, elL] = arm(-1), [shR, elR] = arm(1), [hpL, knL] = leg(-1), [hpR, knR] = leg(1);
  const fm = new MB();
  for (const s of [-1, 1]) { fm.glow(G.cone8, 0xffb03f, 0.1 * s, -0.13, 0.32, 0.065, 0.38, 0.065, PI, 0, 0).glow(G.cone8, 0xfff1a8, 0.1 * s, -0.04, 0.32, 0.038, 0.2, 0.038, PI, 0, 0); }
  const flames = new THREE.Mesh(fm.done().glow, MAT.glow); flames.visible = false; torso.add(flames);
  // the puddle the slime melts into while sliding (root level, so it stays flat on the ground)
  const skirt = shell(root, (m) => m.geo(G.blob, 0, 0, 0.11, 0.12, 0.58, 0.08, 0.76, 0, 0, 0, 0, true).geo(G.blob, 0, 0, 0.1, 0.78, 0.3, 0.065, 0.34, 0, 0, 0, 0, true));   // spreads out and smears behind
  const mg = new MB();
  mg.box(0xff4f6d, -0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0.09, 0.08, 0, 0.07, 0.2, 0.07).box(0xff4f6d, 0, -0.03, 0, 0.25, 0.07, 0.07);
  mg.gbox(0xffffff, -0.09, 0.2, 0, 0.075, 0.05, 0.075).gbox(0xffffff, 0.09, 0.2, 0, 0.075, 0.05, 0.075);
  const magnet = makeModel(mg.done()); magnet.position.y = 1.8; magnet.visible = false; root.add(magnet);
  const shield = new THREE.Mesh(new THREE.IcosahedronGeometry(0.98, 1), MAT.shield); shield.position.y = 0.74; shield.visible = false; root.add(shield);
  root.updateMatrixWorld(true);
  for (const me of jelly) paintJelly(me, me === skirt ? 0.32 : 0);
  skirt.scale.setScalar(0.001);
  return { root, spin, body, hips, torso, neck, ant, shL, elL, shR, elR, hpL, knL, hpR, knR, flames, pack, magnet, shield, meshes, jelly, core, eyes, skirt, head };
}

