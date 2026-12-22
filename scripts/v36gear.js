/* ===== V36 · gear: faces, hair, beards, hats, helmets, armour and capes sculpted in Blender (art/gear.py → art/out/gear.bin, keys 'hh:*').
   A piece is grey; every point carries the number of its colour, and HBP names those colours: a hex, a HERO colour ('H.steel'), one of
   CAN's ('P.brass') or a role the caller fills in ('skin', 'hair', 'a'). So outfits (RECOL) and the hero creator work as before.
   ASSET SLOT (hero gear): hh:face_*, hair_*, beard_*, moust_*, hat_*, helm0-3, tor_*, arm0-3, sho0-3, cape0-3, belts, bracer, knee, shields */
const HBP = /*HBP*/{};
const HBC = { id: '', cfg: null, gear: null, o: null, G: {} };
const hbOn = () => !MB_LOD && HZL.on && !!V31S['hh:face_m'];
function hbRaw(k) {
  if (HBC.G[k]) return HBC.G[k];
  const g = V31S['hh:' + k]().lit.toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, S = g.attributes.aSpec.array, n = P.length / 3, B = new Float32Array(n), R = new Uint8Array(n);
  for (let i = 0; i < n; i++) { B[i] = C[i * 3 + 1] * 1.4; R[i] = Math.round(S[i] * 255); }
  return (HBC.G[k] = { P, N, B, R, n });
}
const HB_SPEC = { 'H.fur': 0.04, 'H.felt': 0.04, 0x6a5240: 0.04, 0x9a9080: 0.04, 0x3a2a20: 0.04, 0x8a8070: 0.04, 0x7a7062: 0.04, eye: 0.9, white: 0.55, hair: 0.3, beard: 0.22, moust: 0.22, lip: 0.2, skin: 0.1, skinD: 0.1 };
// put piece k into the build: roles fills the named colours; o = { x, y, z, s, rz, flip, tone(x, y, z, role) → brightness }
function hb(m, k, roles, o) {
  if (!hbOn() || !V31S['hh:' + k]) return false;
  const H = hbRaw(k), pal = HBP[k], n = H.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
  o = o || {}; const s = o.s || 1, f = o.flip ? -1 : 1, ca = Math.cos(o.rz || 0), sa = Math.sin(o.rz || 0), ox = o.x || 0, oy = o.y || 0, oz = o.z || 0, sq = o.sq || 0;
  const cols = pal.map((c) => { let h = typeof c === 'number' ? c : c[1] === '.' ? (c[0] === 'H' ? HERO : CAN_P)[c.slice(2)] : roles && roles[c]; if (h == null) h = 0x8a8078; const sp = HB_SPEC[c] != null ? HB_SPEC[c] : hdSpec(h); if (RECOL) h = RECOL(h); return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255, sp, c]; });
  for (let i = 0; i < n; i++) {
    const j = o.flip ? i - (i % 3) + [0, 2, 1][i % 3] : i, q = i * 3, p = j * 3, x = H.P[p] * s, y = H.P[p + 1] * s, c = cols[H.R[j]] || cols[0];
    P[q] = (x * ca - y * sa) * f + ox; P[q + 1] = x * sa + y * ca + oy; P[q + 2] = H.P[p + 2] * s + oz;
    N[q] = (H.N[p] * ca - H.N[p + 1] * sa) * f; N[q + 1] = H.N[p] * sa + H.N[p + 1] * ca; N[q + 2] = H.N[p + 2];
    if (sq && P[q + 1] > 0.17) { const y0 = P[q + 1], t = clamp((y0 - 0.17) / 0.03, 0, 1) * (sq === 2 ? clamp((0.262 - y0) / 0.02, 0, 1) : 1), lim = y0 < 0.24 ? 0.136 : 0.136 - (y0 - 0.24) * 0.9, r = Math.hypot(P[q], P[q + 2] / 1.05) || 1, k = r > lim ? 1 + (Math.max(0.02, lim) / r - 1) * t : 1; P[q] *= k; P[q + 2] *= k; if (sq === 1) P[q + 1] = Math.min(y0, 0.285); }   // hair pressed flat under a hat
    const b = H.B[j] * (o.tone ? o.tone(P[q], P[q + 1], P[q + 2], c[4]) : 1);
    if (o.mix) { const w = o.mix(P[q], P[q + 1], P[q + 2], c[4]); if (w) { for (let e = 0; e < 3; e++) C[q + e] = Math.min(1, (c[e] + (w[e] - c[e]) * w[3]) * b); S[i] = c[3]; continue; } }
    C[q] = Math.min(1, c[0] * b); C[q + 1] = Math.min(1, c[1] * b); C[q + 2] = Math.min(1, c[2] * b); S[i] = c[3];
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aSpec', new THREE.BufferAttribute(S, 1)); m.L.push(g); return true;
}
const hbRgb = (c, w) => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255, w];
const HB_HAT = { hun: 1, alpkiz: 1, kam: 2, viking: 1, korsan: 1, alman: 1, mim: 1, ingiliz: 2, agojie: 2, umay: 2, boru: 1 };   // 1 = a closed hat over the hair, 2 = a band round it
const HB_FEM = { alpkiz: 1, agojie: 1, umay: 1, yol_aybike: 1 };

/* ---- the face ---- */
function hdFace(m, o) {
  if (!hbOn()) return hdFace__v35(m, o);
  const sk = o.skin, skD = o.skinD, hc = o.hairC != null ? o.hairC : o.beard || o.moust || 0x1a1410, bc = o.beard || o.beardC || hc, fem = o.fem != null ? o.fem : !!HB_FEM[HBC.id];
  const lip = o.lip || mixC(skD, 0xa04c44, fem ? 0.6 : 0.4), bl = o.blush ? hbRgb(o.blush, 0) : null, st = o.stubble ? hbRgb(mixC(skD, 0x30343a, 0.45), 0) : null;
  const mix = bl || st ? (x, y, z, r) => {
    if (r !== 'skin' || z > -0.02) return null; const ax = Math.abs(x);
    if (st && y < 0.085 && y > -0.03) { st[3] = 0.5 * clamp((0.085 - y) / 0.03, 0, 1); return st; }
    if (bl) { const d = ((ax - 0.07) / 0.03) ** 2 + ((y - 0.1) / 0.022) ** 2; if (d < 1.6) { bl[3] = 0.55 * Math.max(0, 1 - d / 1.6); return bl; } }
    return null;
  } : null;
  hb(m, fem ? 'face_f' : 'face_m', { skin: sk, skinD: mixC(sk, skD, 0.55), lip, white: o.white || 0xf0e8da, eye: o.eye || 0x3a2414, lid: o.kohl || o.lid || 0x1c1210 }, { mix });
  if (o.kohl) for (const s of [-1, 1]) m.tube(o.kohl, [[0.066 * s, 0.1475, -0.1165], [0.088 * s, 0.1505, -0.1005], [0.104 * s, 0.158, -0.081]], [0.0036, 0.0032, 0.0008], { seg: 6 });
  for (const s of [-1, 1]) hb(m, 'brow', { brow: o.brow || hc }, { x: 0.0485 * s, y: 0.172, z: -0.1225, rz: (o.browA != null ? o.browA : 0.18) * 0.8, flip: s < 0, s: fem ? 0.9 : 1.08 });
  if (o.paint) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) m.tube(o.paint, [[0.044 * s, 0.112 - k * 0.022, -0.1315], [0.070 * s, 0.108 - k * 0.022, -0.1195 + k * 0.004], [0.094 * s, 0.114 - k * 0.022, -0.097 + k * 0.006]], [0.0028, 0.0052, 0.0014], { seg: 6 });
  if (o.ear) for (const s of [-1, 1]) m.geo(G.torus, o.ear, 0.139 * s, 0.078, -0.002, 0.015, 0.015, 0.02, 0, PI / 2, 0, 0, true);
  const mk = o.mouK || (o.moust ? 'droop' : null), bk = o.beardK || (o.beard ? 'full' : null), R = { beard: bc, moust: o.moust || bc, bead: o.bead || 0xb8924a, hair: hc, pin: o.pin || 0xd4a548 };
  if (mk) hb(m, 'moust_' + mk, R);
  if (bk) hb(m, 'beard_' + bk, R);
  if (!o.noEars) for (const s of [-1, 1]) hb(m, 'ear', { skin: sk }, { flip: s < 0 });
  if (o.hairK) hb(m, 'hair_' + o.hairK, R, { sq: HBC.gear && HBC.gear.migfer >= 0 ? 1 : HBC.cfg && HBC.cfg.acc === 4 ? 2 : HB_HAT[HBC.id] || 0 });
}
function faceParts(m, o) { faceParts__v35(m, o); m._face = m.L.length; m._faceG = m.Gl.length; }
function clothTorso(m, c, cD, o) { clothTorso__v35(m, c, cD, o); m._cloth = m.L.length; }
const hbCut = (m, k) => { if (m[k] != null) m.L.length = m[k]; };

/* ---- belts ---- */
function waist(m, c, o) {
  o = o || {};
  if (!hbOn()) return waist__v35(m, c, o);
  hb(m, o.knot ? 'waist_s' : 'waist_b', { c, under: o.under || c, knot: o.knot, buckle: o.buckle || 0x8a7a5a });
}

/* ---- the creator's armour ---- */
function meHelmet(m, r) { const H = HELM[r]; if (!hb(m, 'helm' + r, H)) meHelmet__v35(m, r); }
function meArmour(m, r) {
  if (!hbOn()) return meArmour__v35(m, r);
  const [a, b, t] = ARM_C[r]; clothTorso(m, b, b, { noFolds: true }); hb(m, 'arm' + r, { a, b, t });
}
function meCape(m, r) { const [c, e] = CAPE_C[r]; if (!hb(m, 'cape' + r, { c, e, t: r === 3 ? 0xfff0c0 : 0xb8924a })) meCape__v35(m, r); }
function buildMe(R, cfg, gear, o) { const k = [HBC.cfg, HBC.gear, HBC.o]; HBC.cfg = cfg; HBC.gear = gear; HBC.o = o || {}; try { return buildMe__v35(R, cfg, gear, o); } finally { [HBC.cfg, HBC.gear, HBC.o] = k; } }

/* ---- the armoured four (and the knight): lamellar, pauldrons, bracers, knee cops, belt, sabre, quiver, bow ---- */
function heroDetail(R) {
  if (!hbOn()) return heroDetail__v35(R);
  const id = HBC.id, own = id === 'ingiliz', kam = id === 'kam';
  for (const [kn, s] of [[R.knL, -1], [R.knR, 1]]) heroSolid(R, kn, (m) => {
    m.cyl(8, HERO.belt, 0, -0.235, 0, 0.056, 0.022).box(HERO.trim, 0.05 * s, -0.235, -0.012, 0.016, 0.026, 0.02); if (!kam) hb(m, 'knee_lam', null, { flip: s < 0 });
  });
  for (const [el, s] of [[R.elL, -1], [R.elR, 1]]) reJoint(R, el, (m) => { m.geo(G.armL, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true); if (kam) m.cyl(12, HERO.trim, 0, -0.15, 0, 0.05, 0.014).cyl(12, 0x9a2a26, 0, -0.128, 0, 0.051, 0.024); else hb(m, 'bra_lam', null, { flip: s < 0 }); fist(m, HERO.glove, s); });
  for (const [sh, s] of [[R.shL, -1], [R.shR, 1]]) reJoint(R, sh, (m) => {
    m.geo(G.armU, HERO.cloak2, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, true); m.cyl(12, HERO.trim, 0, -0.168, 0, 0.056, 0.014).cyl(12, HERO.scarf, 0, -0.184, 0, 0.055, 0.012); if (!kam) hb(m, 'sho_lam', null, { flip: s < 0 });
  });
  if (own) return;
  reJoint(R, R.torso, (m) => { clothTorso(m, HERO.cloak2, HERO.cloakD); if (!kam) hb(m, 'tor_lam'); m.box(HERO.belt, 0.0, 0.22, 0.148, 0.03, 0.5, 0.01, 0, 0, -0.78); });
  reJoint(R, R.hips, (m) => { m.geo(G.cyl12, HERO.cloak, 0, 0.0, 0, 0.15, 0.08, 0.12); hb(m, 'belt_lam'); });
  dropSolid(R, R.bow.children[0]); heroSolid(R, R.bow, (m) => { hb(m, 'bow'); });
  const q = R.lantern.children[0]; dropSolid(R, q.children[0]); heroSolid(R, q, (m) => { hb(m, 'quiver'); });
}
const HBD = {
  kipcak(R) { swapHead(R, (m) => { hb(m, 'mask'); hb(m, 'hat_kipcak'); }); heroSolid(R, R.torso, (m) => { hb(m, 'tor_kuzgu'); }); },
  hun(R) {
    swapHead(R, (m) => { faceParts(m, { skin: 0xc8906a, skinD: 0xa87050, moust: 0x1c1614, beard: 0x1c1614, beardK: 'short', hairC: 0x1c1614, hairK: 'short', browA: 0.28 }); hb(m, 'hat_hun'); });
    braidFromPlume(R, 0.17, 0.12, 0.55); R.plumeR.rotation.x = -0.2;
    heroSolid(R, R.hips, (m) => { hb(m, 'waist_s', { c: HERO.scarf, under: HERO.cloak, knot: HERO.scarf }, { s: 1.03, y: 0.012 }); });
  },
  alpkiz(R) {
    swapHead(R, (m) => { faceParts(m, { skin: 0xd8a27c, skinD: 0xb8805c, blush: 0xd8806a, lip: 0xa83a34, brow: 0x161214, browA: 0.1, ear: 0xe8c060, hairC: 0x161214, hairK: 'long' }); hb(m, 'hat_alpkiz'); });
    braidFromPlume(R, 0.12, 0.13, 0.5); R.plumeR.rotation.x = -0.15;
  },
  kam(R) {
    swapHead(R, (m) => { faceParts(m, { skin: 0xb88664, skinD: 0x966648, moust: 0x3a302a, beard: 0x3a302a, hairC: 0x2a2420, hairK: 'long', paint: 0x8a2a2a, browA: 0.22 }); hb(m, 'hat_kam'); });
    R.plumeR.visible = false; dropSolid(R, R.bow.children[0]); heroSolid(R, R.bow, (m) => { hb(m, 'drum'); m.box(0x5a3a1e, 0, 0, 0.0, 0.46, 0.024, 0.016).box(0x5a3a1e, 0, 0, 0.0, 0.024, 0.46, 0.016); });
    R.bow.position.set(0, 0.2, 0.2); R.bow.rotation.set(0, 0, 0.3); R.bowHome = { p: [0, 0.2, 0.2], r: [0, 0, 0.3] };
    heroSolid(R, R.torso, (m) => { hb(m, 'cape_kam'); });
    heroSolid(R, R.hips, (m) => m.beam(0xd8ccb0, [0.16, 0.02, -0.06], [0.2, -0.24, 0.0], 0.014).sph(0x8a2a2a, 0.2, -0.26, 0.0, 0.03, 0.03, 0.03));
  }
};
const hbDress = (ch, R) => (hbOn() && HBD[ch.id] ? HBD[ch.id](R) : ch.dress(R));

/* ---- the clothed: the old builders still say which cloth and which face; hats, collars, straps and shields come from Blender ---- */
const HB_TOR = { kaan: 1, bedevi: { bi: 0x5a3a22 }, ingiliz: 1, viking: 1, hashashi: 1, korsan: 1, cin: 1, agojie: 1, firavun: 1, alman: 1, mim: 1, can: 1 };
const HB_STRIPE = { agojie: { c: 0x2a4a8a, w: 0xe8e2d4 }, mim: { c: 0xf2f0ea, w: 0x28324e } };
const HB_BACK = { ingiliz: 'shield_en', viking: 'shield_vik' };
function hbStyle(id, o) {
  const n = Object.assign({}, o), has = (k) => !!V31S['hh:' + k], g = HBC.gear;
  if (id === 'can') n.head = (m) => { hb(m, 'hat_can'); m.gsph(CAN_P.amb, 0.182, 0.322, 0.094, 0.013); m._face = m.L.length; };
  else if (o.head && has('hat_' + id)) n.head = (m) => { o.head(m); hbCut(m, '_face'); hb(m, 'hat_' + id); if (id === 'umay') for (const s of [-1, 1]) m.tube(0x2a4a7a, [[0.05 * s, 0.108, -0.131], [0.07 * s, 0.082, -0.117], [0.074 * s, 0.056, -0.104]], [0.003, 0.004, 0.0015], { seg: 6 }); };
  if (o.torso && HB_TOR[id]) n.torso = (m) => {
    o.torso(m); hbCut(m, '_cloth'); if (HB_STRIPE[id]) hb(m, 'tor_stripe', HB_STRIPE[id]);
    hb(m, 'tor_' + id, HB_TOR[id]);
  };
  if (id === 'bedevi') n.sleeve = (m, s) => { plainArm(m, 0xe8e2d6, s); hb(m, 'slv_bedevi', HB_TOR.bedevi, { flip: s < 0 }); };
  if (o.back && HB_BACK[id]) n.back = (m) => { hb(m, HB_BACK[id]); };
  if (g && HBC.cfg) {   // the creator's hero, and those built the same way
    const c = g.zirh >= 0 ? ARM_C[g.zirh] : null, e = g.eldiven >= 0 ? ARM_C[g.eldiven] : null, P = ME_PAL[HBC.cfg.pal], sk = ME_SKIN[HBC.cfg.skin][0], no = HBC.o.noSword;
    if (c) n.sleeve = (m, s) => { o.sleeve(m, s); hb(m, 'sho' + g.zirh, { a: c[0], b: c[1], t: c[2] }, { flip: s < 0 }); };
    if (e) n.fore = (m, s) => { plainFore(m, P.cloak2, sk, s, {}); hb(m, 'bracer', { a: e[0], b: e[1], t: e[2] }, { flip: s < 0 }); if (s > 0 && !no) heldSword(m, { len: 0.6, w: 0.05, bend: 0.3, a: 2.2, trim: P.trim, grip: 0x2a1a12 }); };
  }
  return n;
}
function restyle(R, o) { return restyle__v35(R, hbOn() ? hbStyle(HBC.id, o) : o); }
