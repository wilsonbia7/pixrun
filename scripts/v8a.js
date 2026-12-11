/* ===== V8-A · KUT IŞIĞI: no more blinking while the hero is protected =====
   Before: for every second of protection (revive, shield hit, horse throw, the doves' start) the hero was hidden and shown 14 times a
   second. Now the protection is shown by light:
   - on a revive a pillar of golden light comes down from the sky onto him (the Kut that brought him back);
   - while he is protected his outline glows a soft gold (a rim light in the hero's own shader, uKut) and a few gold motes rise from him;
   - a ring of light lies on the ground at his feet and loses its segments one by one as the protection runs out, so it reads as a timer;
   - when it ends the ring opens outward into a ring of sparks; nothing ever disappears or flickers.
   The power-ups that end (magnet stone, arm shield) now shrink and fade over their last two seconds instead of blinking.
   ASSET SLOT (Kut light): KUT_COL, kutRingSeg(), the pillar (kutPillar) */
const KUT_COL = 0xffd27a;
U.uKut = { value: 0 };
const KUT_GLSL = `
  float kutRT = 1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0);
  float kutRim = smoothstep(0.32, 0.95, kutRT);
  float kutGlow = uKut * (0.2 + kutRim * 0.8);
  outgoingLight = outgoingLight * (1.0 + uKut * 0.25) + vec3(1.0, 0.8, 0.42) * uKut * (0.06 + kutRim * 1.15);
`;
function kutPatch(m, own) {
  const prev = own ? null : m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uKut = U.uKut;
    sh.fragmentShader = 'uniform float uKut;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', KUT_GLSL + '#include <opaque_fragment>');
  };
  m.defines = Object.assign({}, m.defines || {}, { HERO_KUT: '', GLOW_A: 'kutGlow' });
  m.needsUpdate = true;
  return m;
}
MAT.hero = kutPatch(toon({ vertexColors: true }, { NO_AO: '' }));
const KUT = { ring: null, segs: [], pillar: null, pT: 9, max: 0, prev: 0, rig: null, k: 0, scarf: false };
const KUT_N = 30;
function kutInit() {
  if (KUT.ring) return;
  const mat = curveMat(new THREE.MeshBasicMaterial({ color: KUT_COL, transparent: true, opacity: 0.8, depthWrite: false }), { GLOW_A: '0.6' });
  KUT.ring = new THREE.Group(); KUT.ring.visible = false; scene.add(KUT.ring);
  const geo = new THREE.BoxGeometry(0.15, 0.03, 0.06);
  for (let i = 0; i < KUT_N; i++) {
    const s = new THREE.Mesh(geo, mat), a = (i / KUT_N) * PI * 2;
    s.position.set(Math.sin(a) * 0.78, 0, Math.cos(a) * 0.78); s.rotation.y = a + PI / 2;
    s.frustumCulled = false; KUT.ring.add(s); KUT.segs.push(s);
  }
  const pm = curveMat(new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), { GLOW_A: '0.55' });
  const pg = new THREE.CylinderGeometry(0.42, 0.58, 1, 20, 1, true); pg.translate(0, 0.5, 0);
  KUT.pillar = new THREE.Mesh(pg, pm); KUT.pillar.visible = false; KUT.pillar.frustumCulled = false; scene.add(KUT.pillar);
  KUT.core = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 1, 12, 1, true).translate(0, 0.5, 0), pm.clone()); KUT.core.visible = false; KUT.core.frustumCulled = false; scene.add(KUT.core);
}
// the hero's meshes take the Kut material (the same toon look until uKut rises); done once for every rig the game builds
function kutAdopt() {
  if (!RIG || KUT.rig === RIG) return;
  for (const me of RIG.meshes) if (me.material === MAT.vcRig) { me.material = MAT.hero; me.userData.base = MAT.hero; }
  if (SCARF.mat && !KUT.scarf) { kutPatch(SCARF.mat, true); KUT.scarf = true; }
  KUT.rig = RIG;
}
function kutPillar() { kutInit(); KUT.pT = 0; }
function kutStep(dt) {
  kutInit(); kutAdopt();
  if (STATE === 'count' && flash > 0) flash = Math.max(0, flash - dt);   // the revive's white flash used to hang over the whole countdown (its decay only ran while running)
  const prot = PL.inv > 0 && DASH.t <= 0 && !PL.dead && STATE !== 'menu';
  if (prot && KUT.prev <= 0) KUT.max = PL.inv;
  if (prot) KUT.max = Math.max(KUT.max, PL.inv);
  if (!prot && KUT.prev > 0 && !PL.dead && STATE === 'run') {   // the protection has run out: the ring opens into sparks
    for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; addPart(PL.x + Math.sin(a) * 0.8, PL.ground + 0.1, dist + Math.cos(a) * 0.8, Math.sin(a) * 3.2, rnd(0.6, 1.4), Math.cos(a) * 3.2, rnd(0.3, 0.45), KUT_COL, rnd(0.05, 0.08), 0, true); }
  }
  KUT.prev = prot ? PL.inv : 0;
  // the glow: up quickly, a slow breath while it lasts, down over the last half second
  const want = prot ? Math.min(1, PL.inv / 0.5) * (0.62 + 0.1 * Math.sin(time * 3.2)) : 0;
  KUT.k += (want - KUT.k) * damp(prot ? 12 : 8, dt);
  U.uKut.value = KUT.k < 0.005 ? 0 : KUT.k;
  // the ring at his feet: one segment goes out for every 1/30 of the protection used
  KUT.ring.visible = prot;
  if (prot) {
    const n = Math.ceil(KUT_N * clamp(PL.inv / Math.max(0.1, KUT.max), 0, 1));
    for (let i = 0; i < KUT_N; i++) KUT.segs[i].visible = i < n;
    KUT.ring.position.set(PL.x, (PL.ground || 0) + 0.05, 0); KUT.ring.rotation.y = -time * 0.6;
    if (Math.random() < 0.35 * FR) { const a = rnd(0, PI * 2); addPart(PL.x + Math.sin(a) * rnd(0.3, 0.6), PL.y + rnd(0.2, 1.6), dist + Math.cos(a) * 0.4, 0, rnd(0.8, 1.5), 0, rnd(0.5, 0.8), pick([KUT_COL, 0xfff1c8]), rnd(0.035, 0.06), -0.4, true); }
  }
  // the pillar: falls from the sky in 0.18 s, stands, then thins and fades
  if (KUT.pT < 1.1) {
    KUT.pT += dt;
    const t = KUT.pT, drop = smooth(clamp(t / 0.18, 0, 1)), fade = 1 - smooth(clamp((t - 0.25) / 0.85, 0, 1)), H0 = 26;
    for (const [m, o, w] of [[KUT.pillar, 0.3, 1], [KUT.core, 0.55, 1]]) {
      m.visible = true; m.material.opacity = o * fade;
      const top = H0, bot = lerp(H0, PL.ground || 0, drop);
      m.position.set(PL.x, bot, 0); m.scale.set(w * (1 - 0.5 * (1 - fade)), Math.max(0.01, top - bot), w * (1 - 0.5 * (1 - fade)));
    }
    if (t < 0.3 && Math.random() < 0.9) addPart(PL.x + rnd(-0.6, 0.6), (PL.ground || 0) + rnd(0, 0.3), dist + rnd(-0.5, 0.5), rnd(-1.5, 1.5), rnd(2, 5), rnd(-1.5, 1.5), rnd(0.4, 0.7), pick([KUT_COL, 0xffffff]), rnd(0.05, 0.09), 1, true);
  } else if (KUT.pillar.visible) { KUT.pillar.visible = false; KUT.core.visible = false; }
}
function doRevive() {
  const was = STATE;
  doRevive__v8a();
  if (was === 'revive' && STATE !== 'revive' && !PL.dead) kutPillar();
}
// power-ups in their last two seconds shrink and fade (they used to blink)
function puEndK(t) { const a = ACTIVE[t] || 0; return a > 2 ? 1 : 0.5 + 0.5 * smooth(clamp(a / 2, 0, 1)); }
