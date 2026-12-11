
/* ===== V8-A · THEME FIXES: things that looked smooth, too bright or off-colour next to the pixel worlds =====
   Clouds: faceted low-poly heaps with a flat, darker base (were smooth sphere blobs), tinted per world (swamp: sickly grey-green
   miasma; clock-tower ruins: ash; crystal core: lavender) and flatter in the swamp. The big moon: a 28-pixel moon in four flat
   tones with pixel craters (was a smooth 256 px sphere). Crystal road: rows of cut crystals set in a dark groove on the lane lines
   (were neon tubes) and dimmer edge lights. Obstacles: the orange rim that marks them is calmer at night (0.62 of the day value).
   The night headlight is warm torchlight and a third weaker, the hero's light pool at 0.55 (they washed the road white under him).
   SKY CREATURES: angular feathered birds whose wings have two jointed segments (arm + hand); the hand folds on the upstroke and
   opens on the downstroke (evFold), flocks flap in bursts with glides between (evFlap). A set for each world:
   forest — ravens, the golden eagle (berkut), white swans in a V; swamp — grey herons and swans by day, fireflies at night;
   clock-tower ruins — ravens, swifts darting round the towers, the eagle; crystal core — glowing moths. Bats at night (0–2).
   ASSET SLOT (sky): evModel cases crow/cwing/chand, bat/bwing/bhand, eagle/ewing/ehand, heron/hwing/hhand, swan/kwing/khand,
   swift/fwing/fhand, moth/mwing, fly; EV_HAND [hand part, wrist offset, fold] */
G.cone4 = new THREE.ConeGeometry(1, 1, 4);
const EV_HAND = { crow: ['chand', 0.3, 1.0], bat: ['bhand', 0.17, 0.9], eagle: ['ehand', 0.78, 0.6], heron: ['hhand', 0.4, 0.8], swan: ['khand', 0.42, 0.7], swift: ['fhand', 0.1, 0.3] };
Object.assign(EV_WING, { heron: ['hwing', 0.03], swan: ['kwing', 0.04], swift: ['fwing', 0.01], moth: ['mwing', 0] });
Object.assign(EV_SCALE, { heron: 3.0, swan: 2.3, swift: 1.7, moth: 2.7, bat: 2.8 });
EV_NAMES.push('heron', 'swan', 'swift', 'moth', 'fly');
// a fan of feathers from one root: each points along +z (wings) or -x (tails), swept by its own angle
function evFan(m, cols, x0, y, z0, n, len, dLen, wid, a0, da, tail) {
  for (let k = 0; k < n; k++) {
    const a = a0 + da * k, L = len + dLen * k, bx = x0 - (tail ? 0 : k * wid * 0.72);
    if (tail) m.box(cols[k % cols.length], bx - Math.cos(a) * L / 2, y, z0 + Math.sin(a) * L / 2, L, 0.016, wid, 0, a, 0);
    else m.box(cols[k % cols.length], bx + Math.sin(a) * L / 2, y - k * 0.002, z0 + Math.cos(a) * L / 2, wid, 0.014, L, 0, a, 0);
  }
  return m;
}
function evModel(name) {
  const m = new MB();
  switch (name) {
    case 'crow':   // a raven: an angular blue-black body, a heavy beak, a wedge tail
      m.oct(0x17151d, 0, 0, 0, 0.27, 0.12, 0.12).oct(0x24222e, 0.02, 0.05, 0, 0.2, 0.06, 0.09).oct(0x1c1a24, 0.26, 0.05, 0, 0.11, 0.085, 0.08);
      m.geo(G.cone4, 0x3a3640, 0.39, 0.04, 0, 0.028, 0.13, 0.028, 0, 0, -PI / 2).gsph(0xd8b060, 0.3, 0.08, 0.055, 0.01).gsph(0xd8b060, 0.3, 0.08, -0.055, 0.01);
      evFan(m, [0x1a1820, 0x22202c], -0.2, 0.01, 0, 5, 0.2, 0, 0.05, -0.32, 0.16, true);
      break;
    case 'cwing': m.box(0x1d1a24, -0.02, 0, 0.15, 0.2, 0.02, 0.3).box(0x2a2632, 0.03, 0.008, 0.14, 0.1, 0.012, 0.28); for (let k = 0; k < 4; k++) m.box(0x15131a, -0.13, -0.003, 0.04 + k * 0.075, 0.08, 0.012, 0.065); break;
    case 'chand': m.box(0x1d1a24, -0.01, 0.004, 0.06, 0.15, 0.016, 0.12); evFan(m, [0x16141c, 0x1d1a24], 0.05, 0, 0, 5, 0.3, -0.02, 0.045, -0.05, -0.13); break;
    case 'bat':   // a bat: a furred diamond, ember eyes, tall ears
      m.oct(0x3a2420, 0, 0, 0, 0.12, 0.075, 0.075).oct(0x5a3a30, 0.03, -0.02, 0, 0.08, 0.05, 0.06).oct(0x3a2420, 0.11, 0.03, 0, 0.06, 0.055, 0.055);
      for (const s of [-1, 1]) m.geo(G.cone4, 0x4a2c26, 0.11, 0.1, 0.03 * s, 0.022, 0.07, 0.022).gsph(0xff7a3a, 0.165, 0.04, 0.026 * s, 0.02);
      break;
    case 'bwing': m.box(0x7a4038, -0.03, 0, 0.085, 0.16, 0.01, 0.17).box(0x2e1814, 0.04, 0.004, 0.085, 0.022, 0.016, 0.17); break;
    case 'bhand':   // three finger bones with membrane panels between them: the scalloped bat wing
      evFan(m, [0x2e1814], 0.04, 0.004, 0, 1, 0.2, 0, 0.016, 0.1, 0).box(0x2e1814, 0.04 + Math.sin(-0.5) * 0.09, 0.004, Math.cos(-0.5) * 0.09, 0.016, 0.016, 0.18, 0, -0.5, 0).box(0x2e1814, 0.04 + Math.sin(-1.1) * 0.07, 0.004, Math.cos(-1.1) * 0.07, 0.016, 0.016, 0.14, 0, -1.1, 0);
      m.box(0x7a4038, 0.04 + Math.sin(-0.2) * 0.085, 0, Math.cos(-0.2) * 0.085, 0.1, 0.01, 0.17, 0, -0.2, 0).box(0x7a4038, 0.04 + Math.sin(-0.8) * 0.07, 0, Math.cos(-0.8) * 0.07, 0.09, 0.01, 0.14, 0, -0.8, 0);
      break;
    case 'eagle':   // the golden eagle (berkut): dark brown, a golden nape, a hooked dark beak with a yellow cere
      m.oct(0x4a3424, 0, 0, 0, 0.55, 0.19, 0.2).oct(0x6a4a30, 0.15, -0.06, 0, 0.3, 0.1, 0.14).oct(0x5a3e26, 0.56, 0.07, 0, 0.17, 0.14, 0.13).oct(0xc08a3a, 0.47, 0.12, 0, 0.13, 0.09, 0.12);
      m.geo(G.cone4, 0x2e2a28, 0.75, 0.03, 0, 0.05, 0.16, 0.05, 0, 0, -PI / 2).box(0xd8a030, 0.69, 0.06, 0, 0.05, 0.04, 0.06).box(0xd8a030, -0.08, -0.17, 0.06, 0.1, 0.05, 0.05).box(0xd8a030, -0.08, -0.17, -0.06, 0.1, 0.05, 0.05);
      evFan(m, [0x3a2a1e, 0x45322a], -0.45, 0, 0, 5, 0.42, 0, 0.1, -0.26, 0.13, true);
      break;
    case 'ewing': m.box(0x4a3424, 0, 0, 0.39, 0.46, 0.03, 0.78).box(0x6a4c34, 0.08, 0.012, 0.37, 0.22, 0.02, 0.72); for (let k = 0; k < 7; k++) m.box(0x2e2218, -0.24, -0.004, 0.06 + k * 0.11, 0.12, 0.02, 0.095); break;
    case 'ehand': m.box(0x4a3424, 0, 0.01, 0.18, 0.4, 0.025, 0.36); evFan(m, [0x2a1e16, 0x33261b], 0.14, 0, 0, 6, 0.62, -0.04, 0.075, 0, -0.11); break;
    case 'heron':   // a grey heron: neck folded back in flight, a long yellow bill, the black crest, legs trailing
      m.oct(0x8a929c, 0, 0, 0, 0.34, 0.11, 0.12).oct(0xc8ccd0, 0.05, -0.05, 0, 0.24, 0.06, 0.09).oct(0xd0d4d6, 0.3, 0.02, 0, 0.11, 0.1, 0.07).oct(0xe0e2e2, 0.38, 0.07, 0, 0.08, 0.055, 0.05);
      m.box(0x1a1a22, 0.31, 0.1, 0, 0.14, 0.015, 0.02, 0, 0, 0.25).geo(G.cone4, 0xd8b040, 0.53, 0.06, 0, 0.025, 0.22, 0.025, 0, 0, -PI / 2);
      for (const s of [-1, 1]) m.box(0xa08a48, -0.5, -0.03, 0.03 * s, 0.36, 0.018, 0.018).box(0xa08a48, -0.7, -0.03, 0.03 * s, 0.05, 0.012, 0.04);
      evFan(m, [0x7c848e], -0.3, 0, 0, 3, 0.12, 0, 0.05, -0.2, 0.2, true);
      break;
    case 'hwing': m.box(0x7c848e, 0, 0, 0.2, 0.3, 0.02, 0.4).box(0xa0a8b0, 0.06, 0.01, 0.19, 0.14, 0.014, 0.38); for (let k = 0; k < 4; k++) m.box(0x5a606a, -0.16, -0.003, 0.05 + k * 0.1, 0.1, 0.014, 0.085); break;
    case 'hhand': m.box(0x7c848e, 0, 0.005, 0.08, 0.26, 0.018, 0.16); evFan(m, [0x24262e, 0x2e3038], 0.09, 0, 0, 5, 0.42, -0.03, 0.06, -0.04, -0.1); break;
    case 'swan':   // a white whooper swan (ak kuğu): neck stretched forward, a yellow and black bill, dark feet
      m.oct(0xeceae2, 0, 0, 0, 0.36, 0.13, 0.14).oct(0xf6f4ee, 0.05, 0.05, 0, 0.26, 0.07, 0.1).box(0xf2f0ea, 0.5, 0.05, 0, 0.34, 0.06, 0.06, 0, 0, 0.08).oct(0xf2f0ea, 0.7, 0.07, 0, 0.09, 0.06, 0.055);
      m.box(0xe8c040, 0.77, 0.065, 0, 0.05, 0.04, 0.05).geo(G.cone4, 0x1c1c1c, 0.84, 0.06, 0, 0.026, 0.1, 0.026, 0, 0, -PI / 2);
      for (const s of [-1, 1]) m.box(0x2a2a2a, -0.42, -0.05, 0.04 * s, 0.14, 0.02, 0.04);
      evFan(m, [0xe6e4dc], -0.32, 0.01, 0, 3, 0.13, 0, 0.06, -0.22, 0.22, true);
      break;
    case 'kwing': m.box(0xe6e4dc, 0, 0, 0.21, 0.32, 0.022, 0.42).box(0xf4f2ec, 0.06, 0.01, 0.2, 0.15, 0.014, 0.4); for (let k = 0; k < 4; k++) m.box(0xd4d2ca, -0.17, -0.003, 0.05 + k * 0.105, 0.1, 0.014, 0.09); break;
    case 'khand': m.box(0xe6e4dc, 0, 0.005, 0.08, 0.28, 0.018, 0.16); evFan(m, [0xe0ded6, 0xd2d0c8], 0.1, 0, 0, 5, 0.44, -0.03, 0.065, -0.05, -0.09); break;
    case 'swift':   // a swift (ebabil): a dark spindle with sickle wings and a forked tail
      m.oct(0x2a2420, 0, 0, 0, 0.14, 0.045, 0.05).oct(0x2a2420, 0.13, 0.01, 0, 0.05, 0.04, 0.045).box(0x8a847a, 0.13, -0.025, 0, 0.04, 0.012, 0.03);
      evFan(m, [0x2a2420], -0.1, 0, 0, 2, 0.12, 0, 0.025, -0.3, 0.6, true);
      break;
    case 'fwing': m.box(0x2e2824, 0, 0, 0.05, 0.1, 0.012, 0.1); break;
    case 'fhand': m.box(0x26201c, -0.01, 0, 0.08, 0.07, 0.012, 0.16, 0, -0.15, 0).box(0x26201c, -0.05, 0, 0.21, 0.055, 0.012, 0.14, 0, -0.45, 0).box(0x26201c, -0.11, 0, 0.3, 0.04, 0.012, 0.1, 0, -0.8, 0); break;
    case 'moth':   // a crystal moth: a violet body, a pale furred thorax, feathered antennae
      m.oct(0x6a5a8a, 0, 0, 0, 0.11, 0.04, 0.04).oct(0xc8bcf0, 0.05, 0.01, 0, 0.05, 0.04, 0.045);
      for (const s of [-1, 1]) m.box(0xd8ccff, 0.15, 0.04, 0.03 * s, 0.1, 0.01, 0.03, 0, 0.5 * s, 0.4);
      break;
    case 'mwing':   // fore and hind wing in one piece, with glowing eyespots
      m.box(0xb8a8f0, 0, 0, 0.12, 0.12, 0.01, 0.22, 0, -0.3, 0).box(0x9a88d8, -0.08, -0.002, 0.09, 0.1, 0.01, 0.16, 0, -0.7, 0).box(0x4a3e72, 0.035, 0.001, 0.21, 0.04, 0.012, 0.08, 0, -0.3, 0);
      for (const y of [0.007, -0.007]) m.gbox(0x9ff6ff, -0.02, y, 0.15, 0.045, 0.004, 0.045, 0, -0.3, 0).gbox(0xffa8e8, -0.1, y - 0.001, 0.11, 0.03, 0.004, 0.03, 0, -0.7, 0);   // eyespots on both faces
      m.gbox(0xc8a8ff, 0.065 + Math.sin(-0.3) * 0.11, 0, 0.12 + 0.02, 0.012, 0.016, 0.2, 0, -0.3, 0).gbox(0xc8a8ff, -0.045 + Math.sin(-0.7) * 0.08, -0.002, 0.08 + 0.03, 0.012, 0.016, 0.14, 0, -0.7, 0);   // a faint glowing rim on the leading edges
      break;
    case 'fly': m.gsph(0xd8ff7a, 0, 0, 0, 0.065); break;
    default: return evModel__v8a(name);
  }
  return m.done();
}
// winged creatures: the right wing is the left one mirrored (scale z -1, so swept feathers stay swept back); a hand hangs on each wrist
function evObj(name) {
  const wd = EV_WING[name], hd = EV_HAND[name];
  if (!wd || (!hd && name !== 'moth')) return evObj__v8a(name);
  return poolGet('ev:' + name, () => {
    const part = (n) => makeModel(cached('ev:' + n, () => evModel(n)));
    const g = part(name), ws = [], hs = [];
    for (let i = 0; i < 2; i++) {
      const w = part(wd[0]); w.position.set(0, wd[1], 0); if (i) w.scale.z = -1;
      if (hd) { const h = part(hd[0]); h.position.set(0, 0, hd[1]); w.add(h); hs.push(h); }
      g.add(w); ws.push(w);
    }
    g.userData.wings = ws; if (hd) { g.userData.hands = hs; g.userData.fk = hd[2]; g.userData.fold = 0; g.userData.pf = 0; }
    if (name === 'swift') g.rotation.order = 'YXZ';
    shadowAll(g, name !== 'moth');
    g.userData.bs = EV_SCALE[name] || 1;
    return g;
  });
}
// wingbeats in bursts with glides between (the wings held a little raised); weight changes smoothly
function evFlap(t, w, amp) { const gk = clamp(Math.sin(t * 0.55) * 3 - 1.2, 0, 1); return lerp(Math.sin(t * w) * amp, -0.12, gk); }
// the hand folds while the wing rises and opens as it beats down; a perched bird keeps its wings down at its sides
function evFold(dt) {
  const go = (o) => {
    const u = o.userData; if (!u || !u.hands) return;
    const f = u.wings[0].rotation.x, v = f - u.pf; u.pf = f;
    const perched = Math.abs(v) < 1e-5 && f > 0.85;
    if (perched) { u.wings[0].rotation.x = 1.45; u.wings[1].rotation.x = -1.45; }
    const tgt = perched ? 0.1 : v < -1e-4 ? u.fk : -0.08;
    u.fold += (tgt - u.fold) * damp(16, dt);
    u.hands[0].rotation.x = u.hands[1].rotation.x = u.fold;
  };
  for (const e of EVT) if (e.objs) for (const o of e.objs) go(o);
  for (const e of ROADEV) if (e.objs) for (const o of e.objs) go(o);
}
const wingsTo = (b, f) => { b.userData.wings[0].rotation.x = f; b.userData.wings[1].rotation.x = -f; };
// the new flights: herons (slow deep beats, a loose line), swans (a V), swifts (darting loops), moths (fluttering drift)
const EV8 = {
  herons(e, dt) {
    e.x += e.dir * 4.2 * dt;
    e.objs.forEach((b, j) => { b.position.set(e.x - e.dir * j * 3.2, e.y + j * 0.6 + Math.sin(time * 0.8 + j) * 0.3, e.z + j * 1.5); b.rotation.set(0, e.dir > 0 ? 0 : PI, Math.sin(time * 4.6 + j * 0.9) * 0.05); wingsTo(b, Math.sin(time * 4.6 + j * 0.9) * 0.7 + 0.05); });
    if (Math.abs(e.x) > 50) e.dur = 0;
  },
  swans(e, dt) {
    e.x += e.dir * 5.5 * dt;
    e.objs.forEach((b, j) => { const rk = Math.ceil(j / 2), sd = j % 2 ? 1 : -1; b.position.set(e.x - e.dir * rk * 2.4, e.y + Math.sin(time * 0.7 + j) * 0.25, e.z + sd * rk * 1.6); b.rotation.set(0, e.dir > 0 ? 0 : PI, 0); wingsTo(b, Math.sin(time * 6 + j * 0.5) * 0.55 + 0.05); });
    if (Math.abs(e.x) > 58) e.dur = 0;
  },
  swifts(e, dt) {
    const inK = 1 - smooth(clamp(e.t / 2.5, 0, 1)), outK = smooth(clamp((e.t - (e.dur - 2.5)) / 2.5, 0, 1));
    e.objs.forEach((b, j) => {
      const p = e.t * (1.5 + 0.12 * j) + j * 0.8, x = e.cx + Math.sin(p) * 9 + Math.sin(p * 2.3 + j) * 2 + (inK - outK) * 45, y = e.y + Math.sin(p * 1.7 + j) * 2 + outK * 6, z = e.z + Math.cos(p * 0.9) * 4;
      const u = b.userData, px = u.px === undefined ? x : u.px, pz = u.pz === undefined ? z : u.pz, py = u.py === undefined ? y : u.py;
      b.position.set(x, y, z);
      if (Math.abs(x - px) + Math.abs(z - pz) > 1e-4) { const hd = Math.atan2(-(z - pz), x - px), turn = Math.atan2(Math.sin(hd - (u.hd || 0)), Math.cos(hd - (u.hd || 0))); u.hd = hd; u.bank = lerp(u.bank || 0, clamp(-turn * 10, -0.9, 0.9), damp(6, dt)); }
      b.rotation.set(u.bank || 0, u.hd || 0, clamp((y - py) * 4, -0.5, 0.5)); u.px = x; u.py = y; u.pz = z;
      wingsTo(b, evFlap(time * 1.3 + j, 26, 0.6));
    });
  },
  moths(e, dt) {
    e.x += e.dir * 2.2 * dt;
    e.objs.forEach((b, j) => { b.position.set(e.x - e.dir * j * 1.8 + Math.sin(time * 1.7 + j * 2) * 0.8, e.y + Math.sin(time * 2.3 + j * 1.3) * 0.6 + (j % 2) * 0.5, e.z + j * 0.9 + Math.cos(time * 1.3 + j) * 0.5); b.rotation.set(0, (e.dir > 0 ? 0 : PI) + Math.sin(time * 1.9 + j) * 0.5, 0); wingsTo(b, Math.sin(time * 16 + j * 1.1) * 0.85 - 0.25); });
    if (Math.abs(e.x) > 26) e.dur = 0;
  }
};
for (const k of ['herons', 'swans', 'swifts']) EV8[k].sky = true;
EV_LIST[0].c = () => !NIGHT && (curTheme === 0 || curTheme === 2);   // ravens: forest and the clock-tower ruins (the swamp has herons)
EV_LIST.push(
  { w: 4, c: () => !NIGHT && curTheme === 1, f: () => { const dir = chance(0.5) ? 1 : -1, n = chance(0.5) ? 2 : 3; sky({ k: 'herons', t: 0, dur: 22, dir, x: -dir * 40, y: rnd(7, 9), z: rnd(-26, -20) }, Array(n).fill('heron')); } },
  { w: 2.5, c: () => !NIGHT && curTheme <= 1, f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'swans', t: 0, dur: 26, dir, x: -dir * 46, y: rnd(13, 17), z: rnd(-52, -42) }, Array(7).fill('swan')); } },
  { w: 4, c: () => !NIGHT && curTheme === 2, f: () => { for (const b of sky({ k: 'swifts', t: 0, dur: 14, cx: rnd(-8, 8), y: rnd(9, 13), z: rnd(-34, -26) }, Array(8).fill('swift')).objs) b.userData.px = b.userData.py = b.userData.pz = undefined; } },
  { w: 4.5, c: () => curTheme === 3, f: () => { const dir = chance(0.5) ? 1 : -1; sky({ k: 'moths', t: 0, dur: 16, dir, x: -dir * 16, y: rnd(3.5, 6), z: rnd(-22, -14) }, Array(5).fill('moth')); } },
  { w: 3.5, c: () => curTheme === 1 && nightF > 0.3, f: () => addRoad('fireflies', Array(16).fill('fly')), r: true }
);
function updateEvents(dt, active, skyOnly) {
  updateEvents__v8a(dt, active, skyOnly);
  for (const e of EVT) if (e.t >= 0 && e.objs && EV8[e.k]) EV8[e.k](e, dt);
  evFold(dt);
}
// fireflies over the swamp water beside the road: each drifts on its own small loop and glows in slow pulses
function syncRoadEvent(e) {
  if (e.k !== 'fireflies') return syncRoadEvent__v8a(e);
  const z = zOf(e.z), s = e.side;
  e.objs.forEach((b, j) => {
    const a = time * (0.5 + hash(j) * 0.6) + j * 2.1, k = Math.max(0, Math.sin(time * 2.2 + j * 1.7));
    b.position.set(s * (ROAD_HALF + 1.2 + hash(j + 3) * 2.5) + Math.cos(a) * 0.6, 0.5 + hash(j + 7) * 1.8 + Math.sin(a * 1.3) * 0.3, z + (hash(j + 11) - 0.5) * 8 + Math.sin(a) * 0.6);
    b.scale.setScalar(Math.max(0.001, k));
  });
}
// clouds: faceted heaps on a flat, darker base
function cloudGeo(seed) {
  const m = new MB(), r = mulberry32(seed + 300), n = 4 + Math.floor(r() * 3), span = n * 3.4;
  for (let i = 0; i <= n; i++) m.ico(0xb4b8c8, (i / n - 0.5) * span + (r() - 0.5) * 1.2, 0.9, (r() - 0.5) * 2, 3.2 + r() * 1.2, 1.1, 2.6 + r() * 0.8);
  for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), h = (1 - Math.abs(t - 0.5) * 1.2) * (2.2 + r() * 1.6) + 1.2, sz = 2.0 + r() * 1.6; m.ico(0xffffff, (t - 0.5) * span * 0.8 + (r() - 0.5) * 1.5, 1.6 + h * 0.55, (r() - 0.5) * 1.6, sz, h, sz * 0.85); }
  for (let i = 0; i < 2; i++) m.ico(0xffffff, (r() - 0.5) * span * 0.5, 3.8 + r() * 1.4, r() - 0.5, 1.2 + r() * 0.8, 1.0 + r() * 0.6, 1.1);
  return m.done().lit;
}
// the big moon: 28 pixels, four flat tones, pixel craters with a lit rim on the side away from the light
function bigMoonCanvas() {
  const S = 28, C = S / 2 - 0.5, RR = S / 2 - 1, n = vnoise(81);
  const TONES = [[112, 100, 134], [158, 144, 178], [204, 190, 220], [240, 230, 248]];
  const CR = [[8, 9, 3], [17, 16, 3.5], [16, 7, 1.8], [10, 19, 1.6], [20, 11, 1.3], [6, 15, 1.1]];
  return rgbaCanvas(S, S, (x, y) => {
    const dx = x - C, dy = y - C, d = Math.hypot(dx, dy);
    if (d > RR + 0.35) return null;
    const nz = Math.sqrt(Math.max(0, 1 - (d / RR) ** 2));
    let l = nz * 0.5 + (-dx / RR) * 0.4 + (-dy / RR) * 0.36 + 0.3 + n(x / 4, y / 4) * 0.16;
    for (const [cx, cy, rr] of CR) { const dd = Math.hypot(x - cx, y - cy); if (dd < rr) l -= 0.3; else if (dd < rr + 1) l += (x - cx) + (y - cy) > 0 ? 0.14 : -0.06; }
    const k = clamp(Math.floor(l * 4), 0, 3), c = TONES[d > RR - 1 ? Math.max(0, k - 1) : k];
    return [c[0], c[1], c[2], 1];
  });
}
// per frame: the world's cloud tint and shape, the obstacle rim at night
const CLOUD_TINT = [0xffffff, 0x80946e, 0xb4a8b0, 0xd6c8f4], CLOUD_FLAT = [1, 0.62, 0.9, 1];
const LOOK = { tint: new THREE.Color(0xffffff), flat: 1, tc: new THREE.Color() };
U.uObK = U.uObK || { value: 1 };
THEMES[1].clouds = [0x8a9a80, 0x22302a];   // the swamp's clouds: a sickly green-grey haze, not cream
function lookStep(dt) {
  const th = curTheme < CLOUD_TINT.length ? curTheme : 0, k = damp(1.5, dt);
  LOOK.tint.lerp(LOOK.tc.setHex(CLOUD_TINT[th]), k); MAT.cloud.color.copy(LOOK.tint);
  LOOK.flat = lerp(LOOK.flat, CLOUD_FLAT[th], k);
  for (const c of CLOUDS) { const u = c.userData; if (u.s0 === undefined) { u.s0 = c.scale.x; c.rotation.y = rnd(-0.35, 0.35); } c.scale.y = u.s0 * LOOK.flat; }   // broadside on: end-on heaps looked like pillars
  U.uObK.value = 1 - 0.38 * clamp(postMat.uniforms.nightF.value, 0, 1);
  // the hero's own pool of light: its own material at a little over half the lanterns' strength (it washed the road white)
  if (LANPOOL && !LOOK.pool) { LOOK.pool = curveMat(MAT.pool.clone()); LANPOOL.material = LOOK.pool; LANPOOL.onBeforeRender = () => { LOOK.pool.opacity = MAT.pool.opacity * 0.55; }; }   // set at draw time: MAT.pool changes later in the frame
}
