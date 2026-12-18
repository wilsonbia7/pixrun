/* ===== V21-B · EVERY BOSS IN THE ARENA. The ten other bosses leave the roadside at the end of their chase and fight in the stone
   ring like Tepegöz, each with its own pieces, its own pose and an attack no other boss has:
     Evren (serpent)      venom: two lanes become pools for a while · its bite follows you
     Albastı (fog hag)    when she tires two fog copies kneel beside her: the copies flicker, a tap on one and she lashes out
     Karakuş (black bird) flies; dives down a lane (step out); a gust of feathers sweeps two lanes; lands when tired
     Yelbegen (heads)     a flame runs across the lanes one by one: jump it as it passes; the weak head changes
     Ateş Devi            the lava dance: lanes erupt beat by beat, the safe lane moves one step each beat
     Erlik'in Elçisi      souls: three lights follow you one after the other and come down where they lock
     Buz Canavarı         ice walls slide down two lanes, the gap moves from row to row
     Kum Cini             a whirlwind follows you and comes down where it locks
     Gölgen               it strikes where you stood a beat ago (keep moving); its blade can be parried with a tap
     Kök Boz At           a herd of star horses runs down two lanes; the horse leaps onto where you stand
   A new hazard, 'strike', carries all of them: lanes, a variant (pillar, fall, wall, pool, blade), what saves you besides
   leaving the lane (a jump, a slide), and how long a pool stays. The pieces the bosses throw (rocks, the wave, the bar across
   the road) take each boss's skin. arnDanger() tells the bot and the tests where the danger is. ===== */
const ARN_PAL = {
  tg: { p: [0x8a7a64, 0x6a5a48], g: 0xff6a2a, g2: 0xffc060 },
  evren: { p: [0x6e2452, 0x9a3a72, 0x36643a], g: 0xb04a9a, g2: 0xe0a0d8 },
  albasti: { p: [0xc8c8d0, 0x9a9aa8, 0x6a6a7a], g: 0xd8d8e8, g2: 0xffffff },
  karakus: { p: [0x231d2a, 0x3c3246, 0xd8a84a], g: 0xd8a84a, g2: 0xfff0c0 },
  yelbegen: { p: [0xff8a2a, 0x9ff0ff, 0x5c5070], g: 0xff8a2a, g2: 0xffe07a },
  atesdevi: { p: [0xff5a14, 0xffa22a, 0x3a3532], g: 0xff5a14, g2: 0xffe07a },
  elci: { p: [0xe8d030, 0x2a2434, 0x4c4258], g: 0xe8d030, g2: 0xfff070 },
  buzcan: { p: [0xb0e4f4, 0xf2f6fc, 0x78c4e4], g: 0x9fe4ff, g2: 0xf0feff },
  kumcin: { p: [0xe8cc94, 0xd4b47a, 0xb8945c], g: 0xffd080, g2: 0xfff0c0 },
  golge: { p: [0x1a1020, 0x2a1834, 0xff2a2a], g: 0xff2a2a, g2: 0xff6a4a },
  kokboz: { p: [0xfff0c0, 0xd8e4f0, 0x5a5a6e], g: 0xffe8a0, g2: 0xffffff }
};
const AP = () => ARN_PAL[ARN.kind] || ARN_PAL.tg;
// what each boss throws, rolls along the ground and swings across the road
const ARN_SKIN = {
  tg: { rock: (m) => { m.sph(0x6e655c, 0, 0, 0, 0.78, 0.66, 0.72); m.sph(0x5a524a, 0.28, 0.22, 0.12, 0.46, 0.4, 0.44); m.sph(0x7c7268, -0.3, -0.1, -0.2, 0.4, 0.36, 0.4); m.box(0x4a6a32, 0, 0.55, 0, 0.5, 0.12, 0.4); } },
  evren: { rockG: true, rock: (m) => { m.gsph(0x9a3a72, 0, 0, 0, 0.55); m.gsph(0xe0a0d8, 0.15, 0.18, 0.2, 0.22); m.gsph(0x6e2452, -0.2, -0.15, -0.2, 0.3); },
    wave: [0x9a3a72, 0xe0a0d8, 0x36643a, 0x4a7c40], log: (m) => { for (let i = 0; i < 14; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 13); m.sph(i & 1 ? 0x4a7c40 : 0x36643a, x, 0, 0, 0.42, 0.36, 0.4); if (i % 2 === 0) m.cone(5, 0x9a3a72, x, 0.36, 0, 0.08, 0.35); } } },
  albasti: { rockG: true, rock: (m) => { m.gsph(0xd8d8e8, 0, 0, 0, 0.5); m.gsph(0xffffff, 0, 0.1, 0.2, 0.22); m.gsph(0x9a9aa8, 0, -0.2, -0.1, 0.35); },
    wave: [0x6a6a7a, 0xd8d8e8, 0x2a2230, 0x3a3040], log: (m) => { for (let i = 0; i < 26; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 25); m.box(i & 1 ? 0x2a2230 : 0x3a3040, x, Math.sin(i * 1.7) * 0.15, 0, 0.12, 0.7, 0.12, 0, 0, Math.sin(i) * 0.4); } } },
  karakus: { rock: (m) => { m.cone(6, 0x231d2a, 0, 0, 0, 0.12, 1.3, PI / 2, 0, 0); m.box(0x3c3246, 0, 0, -0.3, 0.5, 0.04, 0.6); m.cone(5, 0xd8a84a, 0, 0, 0.62, 0.06, 0.25, PI / 2, 0, 0); },
    wave: [0xd8a84a, 0xfff0c0, 0x9a722e, 0xd8a84a], logG: true, log: (m) => { for (let i = 0; i < 18; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 17); m.gbox(i & 1 ? 0xfff0c0 : 0xd8a84a, x, Math.sin(i * 2) * 0.12, 0, 0.5, 0.06, 0.28, 0, 0.4, 0); } } },
  yelbegen: { rockG: true, rock: (m) => { m.gsph(0xff8a2a, 0, 0, 0, 0.6); m.gsph(0xffe07a, 0, 0, 0.25, 0.32); },
    wave: [0x7ab8dc, 0x9ff0ff, 0x5a86bc, 0x9ff0ff], logG: true, log: (m) => { m.gbox(0xff8a2a, 0, 0, 0, 2 * ROAD_HALF + 1.2, 0.5, 0.5); m.gbox(0xffe07a, 0, 0, 0.05, 2 * ROAD_HALF + 1.2, 0.22, 0.3); } },
  atesdevi: { rock: (m) => { m.sph(0x2c2826, 0, 0, 0, 0.72, 0.62, 0.7); m.sph(0x3a3532, 0.3, 0.2, 0.1, 0.4, 0.36, 0.4); m.box(0xff5a14, 0, 0.1, 0.55, 0.5, 0.08, 0.1); m.box(0xffa22a, -0.4, -0.1, 0.3, 0.08, 0.4, 0.3); },
    wave: [0xff5a14, 0xffe07a, 0x2c2826, 0x4e4743], logG: true, log: (m) => { for (let i = 0; i < 16; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 15); m.gbox(i & 1 ? 0xff5a14 : 0xffa22a, x, 0, 0, 0.5, 0.26, 0.26, 0, 0, i & 1 ? 0.3 : -0.3); } } },
  elci: { rockG: true, rock: (m) => { m.gsph(0xe8d030, 0, 0, 0, 0.55); m.gsph(0xfff070, 0.12, 0.12, 0.2, 0.25); },
    wave: [0xe8d030, 0xfff070, 0x2a2434, 0x3a3248], log: (m) => { for (let i = 0; i < 18; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 17); m.box(0x4c4258, x, 0, 0, 0.5, 0.14, i & 1 ? 0.3 : 0.08); m.box(0x2a2434, x, 0, 0, 0.36, i & 1 ? 0.08 : 0.3, 0.1); } } },
  buzcan: { rock: (m) => { m.ico(0xb0e4f4, 0, 0, 0, 0.7, 0.6, 0.66); m.ico(0xf0feff, 0.2, 0.2, 0.2, 0.3, 0.3, 0.3); },
    wave: [0x9fe4ff, 0xf0feff, 0x78c4e4, 0xb0e4f4], logG: true, log: (m) => { m.gbox(0x9fe4ff, 0, 0, 0, 2 * ROAD_HALF + 1.2, 0.45, 0.45); m.gbox(0xf0feff, 0, 0.05, 0.05, 2 * ROAD_HALF + 1.2, 0.18, 0.25); } },
  kumcin: { rock: (m) => { m.sph(0xb07a4a, 0, 0, 0, 0.7, 0.6, 0.66); m.box(0x8a5a36, 0.2, 0.2, 0.3, 0.5, 0.3, 0.3); m.sph(0xe8cc94, -0.3, 0.2, -0.1, 0.3, 0.25, 0.3); },
    wave: [0xe8cc94, 0xfff0c0, 0xb8945c, 0xd4b47a], log: (m) => { m.box(0xc8c8d0, 0, 0, 0, 2 * ROAD_HALF + 1.2, 0.12, 0.42); m.box(0x9a9aa8, 0, 0, 0.18, 2 * ROAD_HALF + 1.2, 0.08, 0.1); m.box(0xd8a84a, -ROAD_HALF - 0.8, 0, 0, 0.5, 0.3, 0.3); } },
  golge: { rockG: true, rock: (m) => { m.gbox(0xff2a2a, 0, 0, 0, 1.3, 0.08, 0.2, 0, 0, 0); m.gbox(0xff6a4a, 0, 0, 0, 0.2, 0.08, 1.3); },
    wave: [0x2a1834, 0xff2a2a, 0x1a1020, 0x2a1834], logG: true, log: (m) => { for (let i = 0; i < 16; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 15), y = 0.25 * Math.sin((i / 15) * PI); m.gbox(i & 1 ? 0xff2a2a : 0xff6a4a, x, y, 0, 0.55, 0.12, 0.2); } } },
  kokboz: { rockG: true, rock: (m) => { m.gbox(0xfff0c0, 0, 0, 0, 0.9, 0.2, 0.2, 0, 0, 0.6); m.gbox(0xffe8a0, 0, 0, 0, 0.2, 0.9, 0.2, 0, 0, 0.6); m.gsph(0xffffff, 0, 0, 0, 0.25); },
    wave: [0xffe8a0, 0xffffff, 0x5a5a6e, 0x74748a], logG: true, log: (m) => { for (let i = 0; i < 20; i++) { const x = -ROAD_HALF - 0.6 + i * ((2 * ROAD_HALF + 1.2) / 19); m.gsph(i & 1 ? 0xfff0c0 : 0xffe8a0, x, 0.1 * Math.sin(i), 0, 0.16); } } }
};
ARN_POOL.sk = {};
function arnPooled(key, mk) { const L = ARN_POOL.sk[key] || (ARN_POOL.sk[key] = []); let o = L.find((x) => !x.visible); if (!o) { o = mk(); scene.add(o); L.push(o); } o.visible = true; return o; }
function arnRockObj() {
  const K = ARN_SKIN[ARN.kind] || ARN_SKIN.tg, key = 'a22:rock:' + (ARN_SKIN[ARN.kind] ? ARN.kind : 'tg');
  let o = ARN_POOL.rock.find((r) => !r.visible && r.userData.sk === key);
  if (!o) { o = K.rockG ? glowObj(key, K.rock) : litObj(key, K.rock); o.userData.sk = key; scene.add(o); ARN_POOL.rock.push(o); }
  o.visible = true; o.scale.setScalar(1); return o;
}
function arnWaveObj() {
  const K = ARN_SKIN[ARN.kind]; if (!K || !K.wave) return arnWaveObj__v22();
  const c = K.wave, o = arnPooled('a22:wave:' + ARN.kind, () => {
    const g = new THREE.Group();
    g.add(glowObj('a22:wave:' + ARN.kind, (m) => { m.gbox(c[0], 0, 0, 0, 2 * ROAD_HALF + 0.6, 0.1, 0.55); m.gbox(c[1], 0, 0.06, -0.12, 2 * ROAD_HALF + 0.2, 0.06, 0.18); }));
    const sp = litObj('a22:wsp:' + ARN.kind, (m) => { for (let i = 0; i < 15; i++) { const x = -ROAD_HALF + i * (2 * ROAD_HALF / 14); m.box(i & 1 ? c[2] : c[3], x, 0.25, 0.05, 0.4, 0.5 + (i % 3) * 0.18, 0.35, 0.2 * (i % 2 ? 1 : -1), 0.3 * i, 0.15); } });
    g.add(sp); g.userData.sp = sp; return g;
  });
  ARN_POOL.wave = o; return o;
}
function arnLogObj() {
  const K = ARN_SKIN[ARN.kind]; if (!K || !K.log) return arnLogObj__v22();
  const key = 'a22:log:' + ARN.kind, o = arnPooled(key, () => K.logG ? glowObj(key, K.log) : litObj(key, K.log));
  ARN_POOL.log = o; return o;
}

/* ---- the 'strike': lanes, a variant, what saves you ---- */
function arnStrikeObj(v) {
  const P = AP(), key = 'a22:' + v + ':' + ARN.kind;
  return arnPooled(key, () => {
    if (v === 'pillar') return glowObj(key, (m) => { m.gbox(P.g, 0, 1.6, 0, 1.3, 3.2, 1.3); m.gbox(P.g2, 0, 1.6, 0, 0.7, 3.4, 0.7); m.gsph(P.g2, 0, 3.3, 0, 0.6); });
    if (v === 'flame') return glowObj(key, (m) => { for (let i = 0; i < 5; i++) m.gbox(i & 1 ? P.g2 : P.g, -0.6 + i * 0.3, 0.3 + 0.12 * (i & 1), 0, 0.3, 0.6 + 0.25 * (i & 1), 0.5); m.gbox(P.g, 0, 0.1, 0, 1.8, 0.2, 0.9); });
    if (v === 'fall') return ARN.kind === 'buzcan' ? glowObj(key, (m) => { m.gbox(0x9fe4ff, 0, 0.7, 0, 0.5, 1.4, 0.5); m.gbox(0xf0feff, 0, 0, 0, 0.25, 0.5, 0.25); }) : glowObj(key, (m) => { m.gsph(P.g, 0, 0, 0, 0.55); m.gsph(P.g2, 0, 0.3, 0, 0.3); });
    if (v === 'wall') {
      if (ARN.kind === 'kokboz') return glowObj(key, (m) => { for (const x of [-0.5, 0.5]) { m.gbox(0xfff0c0, x, 1.1, 0, 0.5, 0.6, 1.4); m.gbox(0xffe8a0, x, 1.7, 0.75, 0.3, 0.7, 0.35, 0.5, 0, 0); m.gbox(0xffffff, x, 0.45, 0.5, 0.12, 0.9, 0.12); m.gbox(0xffffff, x, 0.45, -0.5, 0.12, 0.9, 0.12); } });
      if (ARN.kind === 'karakus') return glowObj(key, (m) => { for (let i = 0; i < 9; i++) m.gbox(i & 1 ? 0xfff0c0 : 0xd8a84a, -0.8 + (i % 3) * 0.8, 0.5 + Math.floor(i / 3) * 0.7, 0, 0.6, 0.06, 0.3, 0, 0.5, 0.3); });
      return glowObj(key, (m) => { m.gbox(P.g, 0, 1.2, 0, 2.2, 2.4, 0.6); m.gbox(P.g2, 0, 1.2, 0.32, 1.8, 2.0, 0.06); m.gbox(P.g2, -0.6, 2.5, 0, 0.3, 0.4, 0.3); m.gbox(P.g2, 0.5, 2.45, 0, 0.3, 0.3, 0.3); });
    }
    if (v === 'pool') return glowObj(key, (m) => { m.glow(G.cyl16, P.g, 0, 0.03, 0, 1.15, 0.03, 1.15); m.gsph(P.g2, 0.3, 0.06, 0.2, 0.18); m.gsph(P.g2, -0.35, 0.06, -0.25, 0.13); });
    if (v === 'blade') return glowObj(key, (m) => { m.gbox(0xff2a2a, 0, 0, 0, 0.16, 0.08, 2.4); m.gbox(0xff6a4a, 0, 0, 1.2, 0.08, 0.06, 0.4); });
    if (v === 'orb') return glowObj(key, (m) => { m.gsph(P.g, 0, 0, 0, 0.5); m.gsph(P.g2, 0, 0, 0, 0.28); });
    if (v === 'twister') return litObj(key, (m) => { for (let i = 0; i < 7; i++) m.cyl(8, i & 1 ? 0xd4b47a : 0xe8cc94, 0, 0.4 + i * 0.55, 0, 0.25 + i * 0.16, 0.5); }, false);
    if (v === 'ring') return glowObj(key, (m) => { m.glow(G.ring, 0xffe080, 0, 0, 0, 1, 1, 0.5); });
    return glowObj(key, (m) => m.gsph(P.g, 0, 0, 0, 0.4));
  });
}
function arnLaneStrip() { return arnPooled('a22:strip', () => glowObj('a22:strip', (m) => { m.gbox(0xff3a2a, 0, 0, 0, 1.0, 0.02, 1.0); for (let i = 0; i < 6; i++) m.gbox(0xffa050, 0, 0.01, -0.45 + i * 0.18, 0.5, 0.02, 0.05, 0, PI / 4, 0); })); }
function arnHide(h) {
  if (h.obj) h.obj.visible = false; if (h.mark) h.mark.visible = false; if (h.held) h.held.visible = false; h.obj = h.mark = h.held = null;
  if (h.objs) { for (const o of h.objs) if (o) o.visible = false; h.objs = null; }
  if (h.marks) { for (const o of h.marks) if (o) o.visible = false; h.marks = null; }
  if (h.fx) { h.fx.visible = false; h.fx = null; }
}
function arnStrikeHit(h) {
  for (const l of h.lanes) if (Math.abs(PL.x - laneX(l)) < 1.15) {
    if (h.ok === 'jump' && PL.y > 0.8) continue;
    if (h.ok === 'roll' && PL.roll > 0) continue;
    return true;
  }
  return false;
}
function arnStrikeTick(h, dt) {
  const P = AP(), left = h.tw + h.tf - h.t;
  // a mirror strike takes the lane the hero stands in when it wakes
  if (h.mirror && !h.lanes) h.lanes = [PL.lane];
  if (!h.marks) {
    h.marks = h.lanes.map((l) => {
      if (h.v === 'wall') { const s = arnLaneStrip(); return s; }
      const m = arnMarkObj(); m.position.set(laneX(l), 0.13, 0); m.scale.set(0.01, 1, 0.01); return m;
    });
    if (h.v === 'wall' || h.v === 'pool' || h.v === 'fall') h.objs = h.lanes.map(() => null);
    if (h.hint && !ARN.auto && !ARN.hint[h.hint] && !ARN.hint['s:' + h.hint]) { ARN.hint['s:' + h.hint] = true; floatText(ARN_HINT[h.hint] || '', W / 2, H * 0.6, 1.1, 1.4); }
  }
  const nr = clamp(h.t / (h.tw + h.tf), 0, 1), p = 1.1 + 0.12 * Math.sin(time * (8 + 18 * nr));
  if (!h.done) h.marks.forEach((m, i) => {
    if (!m) return; const x = laneX(h.lanes[i]);
    if (h.v === 'wall') { const len = Math.max(0.5, -(arnBz() + 1.5)); m.position.set(x, 0.08, -len / 2); m.scale.set(1.7 * (0.85 + 0.2 * Math.sin(time * (8 + 22 * nr))), 1, len); }
    else { const k = (0.4 + 0.8 * nr) * (h.ok === 'jump' ? 0.85 : 1); m.position.set(x, 0.13, 0); m.scale.set(k * p, 1, k * p); }
  });
  // the moving parts
  if (h.t >= h.tw) {
    const u = clamp((h.t - h.tw) / h.tf, 0, 1);
    if (h.v === 'fall' || h.v === 'pool') h.lanes.forEach((l, i) => {
      if (!h.objs[i]) { h.objs[i] = arnStrikeObj(h.v === 'pool' ? 'orb' : 'fall'); h.from = h.from || arnHand(); if (i === 0) sfx('whoosh'); }
      const o = h.objs[i], x = laneX(l);
      if (h.v === 'fall') o.position.set(x, lerp(10, 0.4, u * u), 0);
      else o.position.set(lerp(h.from.x, x, u), lerp(h.from.y, 0.4, u) + 3 * Math.sin(u * PI), lerp(h.from.z, 0, u));
      if (u < 1 && Math.random() < 0.5) addPart(o.position.x, o.position.y, dist - o.position.z, 0, 0.3, 0, 0.4, pick(P.p), 0.07, 0);
    });
    if (h.v === 'wall') h.lanes.forEach((l, i) => {
      if (!h.objs[i]) { h.objs[i] = arnStrikeObj('wall'); if (i === 0) { sfx('rumble'); addShake(2); } }
      const z = lerp(arnBz() + 2, 0, u) + (h.done ? (h.t - h.tw - h.tf) * 18 : 0);
      h.objs[i].position.set(laneX(l), ARN.kind === 'kokboz' ? 0.12 * Math.abs(Math.sin(time * 18 + i)) : 0, z);
      if (Math.random() < 0.5) addPart(laneX(l) + rnd(-1, 1), 0.2, dist - z, rnd(-1, 1), rnd(1, 2.5), rnd(0, 2), 0.5, pick(P.p), 0.09, 4);
    });
  }
  if (!h.done && left <= 0) {
    h.done = true; h.t0 = h.t;
    for (const m of h.marks) if (m) m.visible = false;
    if (h.v === 'pillar' || h.v === 'flame' || h.v === 'blade') {
      h.objs = h.lanes.map((l) => { const o = arnStrikeObj(h.v === 'blade' ? 'pillar' : h.v); o.position.set(laneX(l), 0, 0); o.scale.set(1, 0.05, 1); return o; });
      sfx(h.v === 'flame' ? 'whoosh' : 'boulder'); addShake(h.v === 'flame' ? 2 : 5);
    }
    if (h.v === 'pool') { h.objs.forEach((o) => { if (o) o.visible = false; }); h.objs = h.lanes.map((l) => { const o = arnStrikeObj('pool'); o.position.set(laneX(l), 0, 0); o.scale.set(0.2, 1, 0.2); return o; }); sfx('splash'); }
    if (h.v === 'fall') { h.objs.forEach((o) => { if (o) o.visible = false; }); sfx('crack'); sfx('thud'); addShake(3); }
    for (const l of h.lanes) { arnDust(laneX(l), 0.2, 0, 10, 3, pick(P.p)); for (let j = 0; j < 8; j++) addPart(laneX(l) + rnd(-0.6, 0.6), rnd(0.2, 1.5), dist + rnd(-0.5, 0.5), rnd(-2, 2), rnd(3, 7), rnd(-1, 1), rnd(0.4, 0.8), pick([P.g, P.g2]), 0.1, 10, true); arnCraterAt(laneX(l), 0, 0.9); }
    if (arnStrikeHit(h)) { h.hit = true; arnHurt(h.dmg || 24, h.txt || 'DARBE!'); }
  }
  if (h.done) {
    const e = h.t - h.t0;
    if (h.v === 'pillar' || h.v === 'flame' || h.v === 'blade') for (const o of h.objs || []) { const k = e < 0.12 ? e / 0.12 : Math.max(0, 1 - (e - 0.12) / 0.45); o.scale.set(0.6 + 0.4 * k, Math.max(0.02, k), 0.6 + 0.4 * k); if (Math.random() < 0.4) addPart(o.position.x + rnd(-0.5, 0.5), rnd(0.3, 3), dist, 0, rnd(1, 3), 0, 0.4, pick([P.g, P.g2]), 0.08, -2, true); }
    if (h.v === 'pool') {
      for (const o of h.objs || []) { const k = Math.min(1, e / 0.2) * (e > h.linger - 0.3 ? Math.max(0, (h.linger - e) / 0.3) : 1); o.scale.set(Math.max(0.05, k), 1, Math.max(0.05, k)); if (Math.random() < 0.15) addPart(o.position.x + rnd(-0.8, 0.8), 0.1, dist + rnd(-0.8, 0.8), 0, rnd(0.4, 1), 0, 0.6, pick([P.g, P.g2]), 0.07, -0.5, true); }
      if (!h.hit && e < h.linger - 0.2 && PL.y < 0.3 && h.lanes.some((l) => Math.abs(PL.x - laneX(l)) < 1.0)) { h.hit = true; arnHurt(14, 'ZEHİRE BASTIN!'); }
    }
    if (e > (h.v === 'pool' ? h.linger : h.v === 'wall' ? 0.5 : 0.6)) return true;
  }
  return false;
}
function arnHazTick(dt) {
  arnHazTick__v22(dt);
  for (let i = ARN_HAZ.length - 1; i >= 0; i--) {
    const h = ARN_HAZ[i]; if (h.k !== 'strike' || h.t < 0) continue;
    if (arnStrikeTick(h, dt)) { arnHide(h); ARN_HAZ.splice(i, 1); }
  }
  // the grab's own shapes: a soul light, a whirlwind, the horse's landing
  for (const h of ARN_HAZ) if (h.k === 'grab' && h.t >= 0 && !h.done && h.sk) {
    if (!h.fx) h.fx = arnStrikeObj(h.sk);
    const P = AP(), lk = h.t >= h.tw - 0.45;
    if (h.sk === 'orb') { h.fx.position.set(h.mx, 1.6 + 0.3 * Math.sin(time * 6 + h.mx), -0.2); if (Math.random() < 0.5) addPart(h.mx + rnd(-0.3, 0.3), 1.6, dist + rnd(-0.3, 0.3), 0, rnd(0.2, 0.8), 0, 0.4, pick([P.g, P.g2]), 0.08, -0.5, true); }
    if (h.sk === 'twister') { h.fx.position.set(h.mx, 0, -0.3); h.fx.rotation.y += dt * (lk ? 16 : 9); h.fx.scale.setScalar(0.7 + 0.4 * clamp(h.t / h.tw, 0, 1)); for (let j = 0; j < 2; j++) { const a = rnd(0, PI * 2), r = rnd(0.5, 1.5); addPart(h.mx + Math.cos(a) * r, rnd(0.2, 3.5), dist + 0.3 + Math.sin(a) * r, -Math.sin(a) * 4, rnd(0.5, 2), Math.cos(a) * 4, 0.5, pick(P.p), 0.1, 0); } }
  }
  for (const h of ARN_HAZ) if (h.k === 'grab' && h.done && h.fx) { h.fx.visible = false; h.fx = null; }
}
// the plans of the new attacks (lists of hazards with delays in beats)
function arnPlan(k) {
  const b = arnBeatLen(), L = arnShuf([-1, 0, 1]), S = arnStage(), other = (l) => [-1, 0, 1].filter((x) => x !== l);
  const st = (o) => Object.assign({ k: 'strike', d: 0, tw: S.tw, tf: 0.25 }, o);
  const step = (g) => pick([-1, 0, 1].filter((x) => x !== g && Math.abs(x - g) === 1));
  switch (k) {
    case 'venom': return [st({ v: 'pool', lanes: other(L[0]), tf: S.tr, linger: 4 * b, dmg: 20, txt: 'ZEHİR!', hint: 'venom' })];
    case 'sweep': { const o = pick([[-1, 0, 1], [1, 0, -1]]); return o.map((l, i) => st({ v: 'flame', lanes: [l], ok: 'jump', d: i * b * 0.5, dmg: 22, txt: 'ALEV!', hint: i ? null : 'sweep' })); }
    case 'dance': { let g = L[0]; const out = []; for (let i = 0; i < (ARN.st >= 3 ? 5 : 4); i++) { out.push(st({ v: 'pillar', lanes: other(g), d: i * b, tw: Math.max(S.tw, 2 * b), dmg: 26, txt: 'LAV!', hint: i ? null : 'dance' })); g = step(g); } return out; }
    case 'meteor': return [-1, 0, 1].map((l, i) => st({ v: 'fall', lanes: [L[i]], d: i * b * 0.5, tf: 0.6, dmg: 24, txt: 'GÖKTEN ATEŞ!', hint: i ? null : 'meteor' }));
    case 'icicles': return [-1, 0, 1].map((l, i) => st({ v: 'fall', lanes: [L[i]], d: i * b * 0.5, tf: 0.6, dmg: 22, txt: 'BUZ SARKITI!', hint: i ? null : 'icicles' }));
    case 'icewall': case 'stampede': case 'gust': {
      let g = L[0]; const n = k === 'gust' ? 1 : ARN.st >= 3 ? 3 : 2, out = [];
      for (let i = 0; i < n; i++) { out.push(st({ v: 'wall', lanes: other(g), d: i * b * 1.5, tf: 0.8, dmg: 26, txt: k === 'icewall' ? 'BUZ DUVARI!' : k === 'gust' ? 'KANAT RÜZGÂRI!' : 'SÜRÜ!', hint: i ? null : k })); g = step(g); }
      return out;
    }
    case 'mirror': return [0, 1, 2, 3].map((i) => st({ v: 'pillar', mirror: true, lanes: null, d: i * b, tw: 2 * b, dmg: 22, txt: 'GÖLGE!', hint: i ? null : 'mirror' }));
    case 'parry': return [st({ v: 'blade', lanes: [PL.lane], tw: S.tw + 3 * b, tf: 0.2, parry: true, dmg: 28, txt: 'GÖLGE KILICI!', hint: 'parry' })];
    case 'souls': return [0, 1, 2].map((i) => ({ k: 'grab', d: i * b, sk: 'orb' }));
    case 'tornado': return [{ k: 'grab', d: 0, sk: 'twister' }];
    case 'leap': return [{ k: 'grab', d: 0, leap: true }];
    case 'grab2': return [{ k: 'grab', d: 0 }, { k: 'grab', d: b }];
  }
  return arnPlan__v22(k);
}
Object.assign(ARN_HINT, { venom: 'ZEHİR! BOŞ ŞERİDE GEÇ!', sweep: 'ALEV GEÇİYOR: SIRASI GELİNCE ZIPLA!', dance: 'LAV DANSI: GÜVENLİ ŞERİDİ İZLE!', meteor: 'GÖKTEN ATEŞ! GÖLGELERDEN KAÇ!',
  icicles: 'SARKITLAR! GÖLGELERDEN KAÇ!', icewall: 'BUZ DUVARI: AÇIKLIĞA GEÇ!', stampede: 'SÜRÜ GELİYOR: AÇIKLIĞA GEÇ!', gust: 'KANAT RÜZGÂRI: AÇIK ŞERİDE GEÇ!',
  mirror: 'GÖLGEN SENİ İZLİYOR: DURMA!', parry: 'TAM İNERKEN DOKUN: SAVUŞTUR!', souls: 'RUHLAR PEŞİNDE: SON ANDA KAÇ!', tornado: 'HORTUM: SON ANDA KAÇ!', leap: 'AT SIÇRIYOR: SON ANDA KAÇ!', grab2: 'İKİ PENÇE: SON ANDA KAÇ!' });
// the parry: a tap while the shadow's blade comes down (arnTap is below, with the fog copies)
function arnParryWin() { return ARN_HAZ.find((h) => h.k === 'strike' && h.parry && !h.done && h.t >= 0 && h.tw + h.tf - h.t < 0.42 && h.tw + h.tf - h.t > 0); }
// where the danger is: the earliest blow per lane, and how soon a jump or a slide is needed (for bots and tests)
function arnDanger() {
  const land = { '-1': 1e9, '0': 1e9, '1': 1e9 }, ln = (x) => clamp(Math.round(x / 2.6), -1, 1); let jump = 1e9, roll = 1e9;
  for (const h of ARN_HAZ) {
    const left = h.tw + h.tf - h.t;
    if (h.k === 'rock' && !h.done && h.t > -0.5) land[h.lane] = Math.min(land[h.lane], left);
    if (h.k === 'charge' && !h.done) land[h.lane] = Math.min(land[h.lane], left);
    if (h.k === 'grab' && !h.done && h.t >= 0) land[ln(h.mx)] = Math.min(land[ln(h.mx)], h.lk ? left : left + 0.4);
    if (h.k === 'wave' && !h.done && h.obj) jump = Math.min(jump, (0.3 - h.z) / h.v);
    if (h.k === 'log' && !h.done && h.t > 0) roll = Math.min(roll, left);
    if (h.k === 'strike') {
      if (h.done && h.v === 'pool' && h.t - h.t0 < h.linger) for (const l of h.lanes) land[l] = Math.min(land[l], 0.05);
      if (h.done || h.t < -0.6 || !h.lanes) continue;
      if (h.ok === 'jump') { for (const l of h.lanes) if (ln(PL.x) === l) jump = Math.min(jump, left); continue; }
      for (const l of h.lanes) land[l] = Math.min(land[l], left);
    }
  }
  return { land, jump, roll, parry: !!arnParryWin() };
}
// close calls know the new hazards too
function arnNearCheck(pre, taken0) {
  if (ARN.auto || PL.dead || ARN.taken !== taken0) return;
  const W0 = 0.42;
  for (const h of pre) {
    if (!h.done || h.parried) continue;
    let Ls = null;
    if (h.k === 'rock' || h.k === 'charge') Ls = [h.lane];
    else if (h.k === 'grab') Ls = [clamp(Math.round(h.mx / 2.6), -1, 1)];
    else if (h.k === 'strike' && h.lanes && h.v !== 'pool') { if (h.ok === 'jump' && ARN.clk - ARN.jT < W0 + 0.05) { arnNear(h); return; } Ls = h.lanes; }
    if (Ls) { for (const L of Ls) if (PL.lane !== L && ARN.leftT[L] !== undefined && ARN.clk - ARN.leftT[L] < W0 && !Ls.includes(PL.lane)) { arnNear(h); return; } continue; }
    if (h.k === 'wave' && ARN.clk - ARN.jT < W0 + 0.05) { arnNear(h); return; }
    if (h.k === 'log' && ARN.clk - ARN.rT < W0 + 0.1) { arnNear(h); return; }
  }
}

/* ---- the ten bosses: names, stages (the pool of attacks, how many before he tires, timings), where they stand ---- */
function arnSt(p1, p2, p3) {
  return [
    { pool: p1, n: 2, tw: 0.8, tr: 0.85, wv: 12, tl: 1.15, gap: 0.85, open: 2.3 },
    { pool: p2, n: 3, tw: 0.65, tr: 0.7, wv: 15, tl: 1.0, gap: 0.6, open: 2.0 },
    { pool: p3, n: 3, tw: 0.55, tr: 0.6, wv: 18, tl: 0.85, gap: 0.45, open: 1.7 }
  ];
}
Object.assign(ARN_DEF, {
  evren: { name: 'EVREN', intro: 'EVREN YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: 0, hand: 'head', face: 0,
    st: arnSt(['rock', 'wave', 'venom', 'grab'], ['double', 'wave', 'log', 'venom', 'grab', 'combo'], ['rain', 'wave', 'log', 'venom', 'grab', 'combo']) },
  albasti: { name: 'ALBASTI', intro: 'ALBASTI YOLU KESTİ!', weak: 'GERÇEK OLANA VUR!', hit: 'YÜZÜNE İSABET!', y: 0.6, hand: 'hdR', face: 0, clones: true,
    st: arnSt(['rock', 'wave', 'log', 'grab'], ['double', 'wave', 'log', 'grab2', 'grab'], ['rain', 'wave', 'log', 'grab2', 'combo']) },
  karakus: { name: 'KARAKUŞ', intro: 'KARAKUŞ YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: 5.2, hand: 'head', face: 0, fly: true,
    st: arnSt(['rock', 'wave', 'gust', 'charge'], ['double', 'wave', 'log', 'gust', 'charge'], ['rain', 'gust', 'log', 'combo', 'charge']) },
  yelbegen: { name: 'YELBEGEN', intro: 'YELBEGEN YOLU KESTİ!', weak: 'PARLAYAN BAŞA VUR!', hit: 'BAŞINA İSABET!', y: 0, hand: 'head', face: 0, heads: true,
    st: arnSt(['rock', 'wave', 'log', 'sweep'], ['double', 'wave', 'log', 'sweep', 'charge'], ['rain', 'sweep', 'log', 'combo', 'charge']) },
  atesdevi: { name: 'ATEŞ DEVİ', intro: 'ATEŞ DEVİ YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: -0.6, hand: 'armR', face: 0,
    st: arnSt(['rock', 'wave', 'dance', 'grab'], ['double', 'wave', 'log', 'dance', 'meteor'], ['meteor', 'dance', 'log', 'combo', 'charge']) },
  elci: { name: 'ERLİK ELÇİSİ', intro: 'ELÇİ YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: 0.5, hand: 'armR', face: 0, float: true,
    st: arnSt(['rock', 'wave', 'log', 'souls'], ['double', 'wave', 'log', 'souls', 'grab'], ['rain', 'souls', 'log', 'combo', 'charge']) },
  buzcan: { name: 'BUZ CANAVARI', intro: 'BUZ CANAVARI YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: 0, hand: 'head', face: 0,
    st: arnSt(['rock', 'wave', 'icewall', 'charge'], ['double', 'wave', 'log', 'icewall', 'charge'], ['icicles', 'icewall', 'log', 'combo', 'charge']) },
  kumcin: { name: 'KUM CİNİ', intro: 'KUM CİNİ YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: -0.3, hand: 'armR', face: 0, float: true,
    st: arnSt(['rock', 'wave', 'log', 'tornado'], ['double', 'wave', 'log', 'tornado', 'combo'], ['rain', 'tornado', 'log', 'combo', 'charge']) },
  golge: { name: 'GÖLGEN', intro: 'GÖLGEN YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'GÖLGENE İSABET!', y: 0, hand: 'shR', face: PI, sc: 1.35,
    st: arnSt(['rock', 'wave', 'log', 'parry'], ['double', 'mirror', 'log', 'parry', 'wave'], ['mirror', 'rain', 'parry', 'combo', 'log']) },
  kokboz: { name: 'KÖK BOZ AT', intro: 'KÖK BOZ AT YOLU KESTİ!', weak: 'BAŞINA VUR!', hit: 'BAŞINA İSABET!', y: 0, hand: 'head', face: 0, sc: 1.25,
    st: arnSt(['rock', 'wave', 'stampede', 'leap'], ['double', 'wave', 'log', 'stampede', 'leap'], ['stampede', 'rain', 'leap', 'combo', 'charge']) }
});
function arnHand() {
  if (ARN.who === 'tg') return arnHand__v22();
  const R = CR.R, D = ARN_DEF[ARN.kind], p = D && R && (D.heads ? (ARN.wh || R.heads[0]).h : R[D.hand]);
  if (p) { p.getWorldPosition(_arV); return { x: _arV.x, y: Math.max(2.2, _arV.y), z: _arV.z }; }
  return { x: ARN.bx, y: 4, z: arnBz() + 1 };
}
function arnWeak() {
  if (ARN.who === 'tg') return TG.R && TG.R.eye;
  const R = CR.R; if (!R) return null;
  if (ARN_DEF[ARN.kind] && ARN_DEF[ARN.kind].heads && R.heads) return (ARN.wh || R.heads[0]).h;
  return R.head || R.root;
}

/* ---- the bosses' poses in the arena ---- */
function arnPoseState() {
  const c = ARN.cur, h0 = ARN_HAZ.find((h) => h.t >= 0 && !h.done && h.k !== 'grab' && h.k !== 'charge' && !(h.k === 'strike' && h.v === 'wall'));
  const g = ARN.grab, P = { wind: 0, rel: 0, kneel: 0, grabUp: 0, grabK: 0, g };
  if (c && h0) { const w = clamp(h0.t / h0.tw, 0, 1); if (h0.t < h0.tw) P.wind = smooth(w); else P.rel = Math.max(0, 1 - (h0.t - h0.tw) * 3); P.hk = h0.k; }
  if (ARN.open > 0 || ARN.ph === 'down' || ARN.ph === 'fin') P.kneel = 1; else if (ARN.rec > 0) P.kneel = clamp(ARN.rec / 0.7, 0, 1);
  if (g) { if (g.t < g.tw) P.grabUp = smooth(clamp(g.t / g.tw, 0, 1)); else { const e = g.t - g.tw - g.tf - 0.3; P.grabK = smooth(clamp((g.t - g.tw) / g.tf, 0, 1)) * (e > 0 ? Math.max(0, 1 - e / 0.3) : 1); } }
  P.stg = smooth(Math.min(1, ARN.stag)); P.chg = ARN.chg; P.wk = ARN.walkK; P.sw = Math.sin(ARN.wph);
  P.roar = ARN.roarT > 0 ? smooth(clamp((1.5 - ARN.roarT) / 0.25, 0, 1)) * smooth(clamp(ARN.roarT / 0.3, 0, 1)) : 0;
  P.hit = ARN.hitT > 0 ? 1 : 0; P.open = ARN.open > 0 ? 1 : 0;
  P.parry = ARN_HAZ.find((h) => h.k === 'strike' && h.parry && !h.done && h.t >= 0);
  return P;
}
function arnArm(o, x, z) { if (o) o.rotation.set(x, 0, z); }
const ARN_LIMB = {
  arms(R, P, s0) {   // ateş devi, elçi, kum cini: raise both for a throw, hang them when tired, wide when he roars
    const t = time, up = -2.6 * P.wind, rl = -1.1 * P.rel, rr = Math.sin(t * 2);
    arnArm(R.armR, -0.3 + 0.1 * rr + up + rl + 0.3 * P.kneel - 1.5 * P.stg - 1.9 * P.roar - 1.2 * P.grabUp - 0.6 * P.grabK, 0.1 + 0.6 * P.roar);
    arnArm(R.armL, 0.3 + 0.1 * rr + up * 0.6 + 0.2 * P.kneel - 1.5 * P.stg - 1.9 * P.roar - 0.8 * P.chg, -0.2 - 0.6 * P.roar);
    if (R.head) R.head.rotation.set(-0.1 + 0.05 * Math.sin(t * 1.7) + 0.45 * P.kneel - 0.45 * P.roar + 0.3 * P.stg, 0, P.hit ? Math.sin(t * 50) * 0.12 : 0);
    if (R.body) R.body.scale.set(1 + 0.04 * P.roar, 1 + 0.015 * Math.sin(t * 1.8), 1 + 0.04 * P.roar);
  },
  albasti(R, P) {
    const t = time, up = -1.9 * Math.max(P.wind, P.grabUp), rl = -0.8 * P.rel;
    if (R.shL) { R.shL.rotation.set(0.25 + 0.1 * Math.sin(t * 1.3) + up + rl - 1.2 * P.roar - 1.2 * P.stg, 0, -0.25 - 0.7 * P.roar); R.shR.rotation.set(0.25 + 0.1 * Math.sin(t * 1.3 + 1) + up + rl - 1.2 * P.roar - 1.2 * P.stg - 1.0 * P.grabK, 0, 0.25 + 0.7 * P.roar); R.elL.rotation.set(-0.5 - 0.6 * P.stg, 0, 0); R.elR.rotation.set(-0.5 - 0.6 * P.stg, 0, 0); R.shL.scale.y = R.shR.scale.y = 1 + 0.5 * P.grabK; }
    if (R.head) R.head.rotation.set(0.1 + 0.4 * P.kneel - 0.4 * P.roar + 0.3 * P.stg, 0, Math.sin(t * 0.9) * 0.08 + (P.hit ? Math.sin(t * 50) * 0.12 : 0));
  },
  karakus(R, P) {
    const t = time, landed = Math.max(P.kneel, 0), f = (1 - landed) * 0.6 * Math.sin(t * (P.chg > 0.5 ? 12 : 7)) - landed * 0.25, up = Math.max(P.wind * 0.6, P.roar);
    const wz = lerp(f + 0.05, 1.15, up), hz = lerp(0.3 * Math.sin(t * 7 - 0.6) * (1 - landed), -0.55, up);
    R.wR.rotation.set(0, lerp(0, -0.25, up), wz); R.wL.rotation.set(0, lerp(0, 0.25, up), -wz); R.hR.rotation.set(0, 0, hz); R.hL.rotation.set(0, 0, -hz);
    const legs = lerp(1.2, 0, Math.max(landed, P.chg)); if (R.lgL) { R.lgL.rotation.x = legs; R.lgR.rotation.x = legs; }
    R.body.rotation.set(0.08 + 0.6 * P.chg + 0.3 * P.kneel - 0.3 * P.stg, 0, 0.1 * Math.sin(t * 0.7));
    R.head.rotation.set(-0.1 + 0.3 * P.kneel - 0.4 * P.roar + 0.05 * Math.sin(t * 3), 0, P.roar > 0.3 ? Math.sin(t * 30) * 0.05 : 0);
    R.tail.rotation.set(0.1 * Math.sin(t * 2), 0, 0.15 * Math.sin(t * 1.3));
  },
  yelbegen(R, P) {
    const t = time;
    R.hips.position.y = 3.6 - 1.1 * P.kneel + 0.08 * Math.abs(Math.cos(ARN.wph)) * P.wk; R.hips.rotation.set(0, 0.1 * P.sw * P.wk, 0);
    R.torso.rotation.set(0.1 + 0.5 * P.kneel - 0.25 * P.wind + 0.35 * P.rel + 0.4 * P.chg - 0.35 * P.stg - 0.25 * P.roar, 0, 0);
    for (const [i, hd] of R.heads.entries()) {
      const weak = ARN.open > 0 && hd === ARN.wh, act = P.wind > 0 && (hd.ty === 'B' || i === (ARN.bi % R.heads.length));
      hd.n.rotation.set(hd.rx + 0.15 * Math.sin(t * 1.6 + i) - 0.4 * (act ? P.wind : 0) + 0.5 * P.rel + 0.3 * P.kneel - 0.5 * P.roar, 0.2 * Math.sin(t * 0.9 + i * 2), hd.rz);
      hd.jw.rotation.x = 0.7 * Math.max(act ? P.wind : 0, P.roar, P.hit, weak ? 0.5 : 0.08);
      hd.h.scale.setScalar(weak ? 1.15 + 0.08 * Math.sin(t * 12) : 1);
    }
  },
  buzcan(R, P) {
    const t = time, a = 0.5 * P.sw * P.wk;
    R.legR.rotation.set(a - 0.8 * P.kneel, 0, 0); R.legL.rotation.set(-a - 0.8 * P.kneel, 0, 0);
    R.body.rotation.set(0.03 * Math.sin(t * 1.1) + 0.4 * P.chg, 0, 0);
    R.head.rotation.set(-0.05 + 0.45 * P.kneel - 0.35 * P.wind + 0.4 * P.rel - 0.5 * P.roar + 0.3 * P.stg, 0.15 * Math.sin(t * 0.6), P.hit ? Math.sin(t * 50) * 0.12 : 0);
    R.jaw.rotation.x = 0.1 + 0.6 * Math.max(P.wind, P.roar, P.hit, P.open * 0.4) + 0.08 * Math.sin(t * 3);
  },
  golge(R, P) {
    golgeMimic(R);
    if (R.shR) { R.shR.rotation.x = lerp(R.shR.rotation.x, 2.9, Math.max(P.wind, P.parry ? 1 : 0)); R.shR.rotation.z = -0.3 * P.wind; }
    if (R.shL && P.roar) R.shL.rotation.x = lerp(R.shL.rotation.x, 2.4, P.roar);
  },
  kokboz(R, P) {
    const t = time, ph = ARN.wph * 1.4, run = Math.max(P.wk, P.chg), rear = Math.max(P.roar, P.wind * 0.8, P.grabUp), stamp = Math.max(P.rel, P.grabK);
    R.body.position.y = Math.abs(Math.sin(ph)) * 0.18 * run + rear * 0.6 - 0.5 * P.kneel;
    R.body.rotation.set(-0.55 * rear + 0.05 * Math.sin(ph * 2) * run + 0.25 * stamp * (1 - rear) + 0.3 * P.kneel, 0, 0.04 * Math.sin(ph));
    R.neck.rotation.set(0.25 * Math.sin(ph * 2) * run - 0.4 * rear + 0.35 * stamp + 0.5 * P.kneel, 0, 0);
    R.head.rotation.set(0.2 - 0.3 * rear + 0.1 * Math.sin(ph * 2) + 0.3 * P.kneel, 0, P.hit ? Math.sin(t * 50) * 0.12 : 0);
    R.tail.rotation.set(0.3 + 0.25 * Math.sin(t * 3), 0.3 * Math.sin(t * 2), 0);
    R.legs.forEach((L, i) => {
      const o = ph + (i % 2) * PI + (i >= 2 ? 0.8 : 0), fr = i < 2;
      const k = P.kneel ? (fr ? 1.4 : 0.3) : 0, rr = fr ? rear : 0;
      L.hip.rotation.x = 0.55 * Math.sin(o) * run - 0.9 * rr - k * (fr ? 0.6 : 0.2);
      L.knee.rotation.x = 0.8 * Math.max(0, Math.sin(o + 1.2)) * run + 1.2 * rr + k;
    });
  }
};
ARN_LIMB.atesdevi = ARN_LIMB.elci = ARN_LIMB.kumcin = ARN_LIMB.arms;
// ambient: what drifts off each boss
const ARN_AMB = {
  atesdevi: [0.6, () => [rnd(-2.5, 2.5), rnd(0.5, 6), 0, rnd(0.5, 1.6), [0xff5a14, 0xffa22a, 0xffe07a], 0.08, -1, true]],
  elci: [0.5, () => [rnd(-1.6, 1.6), rnd(0.3, 4), 0, rnd(0.2, 0.8), [0x2a2234, 0x3a3048, 0xe8d030], 0.2, 0.2, false]],
  buzcan: [0.4, () => [rnd(-2, 2), rnd(1, 5), 0, rnd(-0.4, 0.2), [0xf2f6fc, 0xf0feff], 0.08, -0.5, false]],
  kumcin: [0.9, () => [rnd(-2.5, 2.5), rnd(0.2, 4), 0, rnd(0.2, 1.2), [0xe8cc94, 0xd4b47a], 0.15, 0.3, false]],
  golge: [0.7, () => [rnd(-0.8, 0.8), rnd(0.2, 3), 0, rnd(0.3, 1), [0x1a1020, 0x2a1834, 0x3a2040], 0.18, -0.5, false]],
  kokboz: [0.5, () => [rnd(-1.5, 1.5), rnd(2, 5), 0, rnd(0.2, 0.8), [0xfff0c0, 0xffe8a0, 0xffffff], 0.07, 0, true]],
  albasti: [0.8, () => [rnd(-2.5, 2.5), rnd(0.1, 1.5), 0, rnd(0.1, 0.4), [0xc8c8d0, 0x9a9aa8], 0.3, 0.1, false]],
  karakus: [0.15, () => [rnd(-2, 2), rnd(-1, 1), 0, rnd(-0.5, -0.1), [0x231d2a, 0x3c3246], 0.1, 0.8, false]],
  evren: [0.3, () => [rnd(-2, 2), 0.1, -3, rnd(0.8, 1.6), [0x8ab0a0, 0x6e2452], 0.08, -6, false]],
  yelbegen: [0.4, () => [rnd(-2, 2), rnd(5, 8), 0, rnd(0.3, 1), [0xff8a2a, 0x9ff0ff], 0.07, -0.5, true]]
};
function arnPoseEV(R, P, x, z, intro) {
  const t = time;
  const H = [x, 3.0 + 0.25 * Math.sin(t * 2) - 1.9 * P.kneel + 1.0 * P.wind - 0.6 * P.rel - 0.8 * P.stg - 5 * intro, z + 0.4 - 1.2 * P.wind + 1.8 * P.rel - 1.2 * P.stg];
  if (P.g && P.grabK > 0) { H[0] = lerp(H[0], P.g.mx, P.grabK * 0.85); H[1] = lerp(H[1], 0.9, P.grabK); H[2] = lerp(H[2], -1.0, P.grabK); }
  if (P.roar) { H[1] += 1.2 * P.roar; H[0] += Math.sin(t * 20) * 0.15 * P.roar; }
  const pts = []; crBez(H, [x, H[1] + 1.6, H[2] - 2.2], [x + 1.6, -0.35, H[2] - 4.6], 10, pts);
  const z0 = pts[pts.length - 1][2];
  for (let i = 1; i < EVR_N + 4; i++) pts.push([x + 1.6 + 2.2 * Math.sin(t * 1.3 - i * 0.45), -0.35 + 0.9 * Math.max(0, Math.sin(t * 1.7 - i * 0.42)), z0 - i * EVR_D * 0.75]);
  R.root.position.set(0, 0, 0); R.root.rotation.set(0, 0, 0);
  chainAlong([R.head, ...R.segs, R.tail], pts, EVR_D);
  R.head.lookAt(_cv.set(2 * R.head.position.x - R.segs[0].position.x, 2 * R.head.position.y - R.segs[0].position.y, 2 * R.head.position.z - R.segs[0].position.z));
  R.jaw.rotation.x = 0.75 * Math.max(P.wind, P.roar, P.hit, P.grabUp, P.open * 0.35, 0.1);
}
function arnPoseCR(dt) {
  const R = CR.R, D = ARN_DEF[ARN.kind]; if (!R || !D) return;
  R.root.visible = true;
  const P = arnPoseState(), bz = arnBz();
  let x = ARN.bx, z = bz - 1.3 * P.stg, y = D.y, intro = 0;
  if (ARN.ph === 'in') {
    const u = smooth(clamp(ARN.t / 1.2, 0, 1)); intro = 1 - u;
    x = lerp(ARN.from.x, ARN.bx, u); z = lerp(ARN.from.z, bz, u); y += (D.fly ? 3 : 5) * Math.sin(u * PI);
    if (ARN.t > 1.2 && !ARN.land) { ARN.land = true; sfx('stomp'); sfx('thud'); addShake(8); arnCraterAt(x, bz, 2.0); arnDust(x, 0.3, bz, 30, 5, pick(AP().p)); }
  } else ARN.land = false;
  arnOpenWatch();
  if (ARN.kind === 'evren') { arnPoseEV(R, P, x, z, intro); arnAmb(x, z); return; }
  // flying and floating bosses come down to the ground when they are spent; the bird dives when he charges
  if (D.fly) y = lerp(y + 0.4 * Math.sin(time * 2.2), 1.0, Math.max(P.kneel, P.chg)) ;
  else if (D.float) y += 0.25 * Math.sin(time * 1.6) - 0.3 * P.kneel;
  else y += 0.1 * Math.abs(Math.cos(ARN.wph)) * P.wk - (D.y < 0 ? 0 : 0.35 * P.kneel);
  if (P.g && P.g.leap && P.grabUp > 0) { y += 2.5 * Math.sin(P.grabUp * PI * 0.5); }
  if (P.g && P.g.leap && P.grabK > 0) { x = lerp(x, P.g.mx, P.grabK * 0.7); z = lerp(z, -5, P.grabK); y = lerp(y, 0, P.grabK); }
  if (P.parry) { const u = clamp(P.parry.t / (P.parry.tw + P.parry.tf), 0, 1); z = lerp(z, -3.2, smooth(u)); x = lerp(x, laneX(P.parry.lanes[0]) * 0.9, smooth(u)); }
  if (ARN.fake && ARN.open > 0) x = ARN.fake.rx;
  R.root.position.set(x, y, z);
  if (D.sc) { if (ARN.sc0 == null) ARN.sc0 = R.root.scale.x; R.root.scale.setScalar(ARN.sc0 * D.sc); }
  const yaw = ARN.ph === 'in' ? 0 : clamp(Math.atan2(PL.x - x, Math.max(2, -z)) * 0.8, -0.4, 0.4);
  R.root.rotation.set(0.3 * P.kneel - 0.22 * P.wind + 0.3 * P.rel + (D.fly ? 0 : 0.35 * P.chg) - 0.3 * P.stg - 0.1 * P.roar, D.face + yaw, 0.05 * P.sw * P.wk + (P.hit ? Math.sin(time * 50) * 0.04 : 0));
  const L = ARN_LIMB[ARN.kind]; if (L) L(R, P);
  arnAmb(x, z);
  arnFakeSync();
}
function arnAmb(x, z) {
  const A = ARN_AMB[ARN.kind]; if (!A || Math.random() > A[0]) return;
  const a = A[1](); addPart(x + a[0], a[1], dist - z + a[2] + rnd(-1, 1), rnd(-0.3, 0.3), a[3], rnd(-0.3, 0.3), rnd(0.6, 1.2), pick(a[4]), a[5], a[6], a[7]);
}

/* ---- Albastı's fog copies and Yelbegen's weak head: chosen when the boss tires ---- */
function arnFakesMake() {
  const R = CR.R; if (ARN.fkM && ARN.fkM.src === R) return;
  ARN.fkM = [0, 1].map(() => { const o = R.root.clone(true); o.visible = false; scene.add(o); const nodes = []; o.traverse((n) => nodes.push(n)); return { obj: o, nodes, alive: false, mk: null }; });
  ARN.fkM.src = R; ARN.fkR = []; R.root.traverse((n) => ARN.fkR.push(n)); ARN.fkHead = ARN.fkR.indexOf(R.head);
}
function arnFakesOff() { if (ARN.fkM) for (const F of ARN.fkM) { F.obj.visible = false; F.alive = false; if (F.mk) F.mk.visible = false; } ARN.fake = null; }
function arnFog(x, z, n) { for (let i = 0; i < n; i++) addPart(x + rnd(-1.2, 1.2), rnd(0.3, 4), dist - z + rnd(-1, 1), rnd(-1.5, 1.5), rnd(0.2, 1.5), rnd(-1, 1), rnd(0.7, 1.2), pick([0xc8c8d0, 0x9a9aa8, 0xe8e8f0]), rnd(0.2, 0.4), 0.3); }
function arnOpenWatch() {
  const on = ARN.open > 0, D = ARN_DEF[ARN.kind];
  if (on && !ARN.wasOpen) {
    if (D.heads && CR.R.heads) ARN.wh = pick(CR.R.heads);
    if (D.clones && !ARN.auto) {
      arnFakesMake();
      const lanes = arnShuf([-1, 0, 1]), z = arnBz();
      ARN.fake = { rx: laneX(lanes[0]) * 0.9, list: [] }; ARN.bx = ARN.btx = ARN.fake.rx;
      ARN.fkM.forEach((F, i) => { F.x = laneX(lanes[i + 1]) * 0.9; F.alive = true; F.obj.visible = true; ARN.fake.list.push(F); arnFog(F.x, z, 16); });
      arnFog(ARN.fake.rx, z, 16); sfx('shriek');
      if (!ARN.hint.fake) { ARN.hint.fake = true; floatText('HANGİSİ GERÇEK? SAHTELER TİTRER!', W / 2, H * 0.6, 1.0, 1.8); }
    }
  }
  if (!on && ARN.wasOpen) arnFakesOff();
  ARN.wasOpen = on;
}
function arnFakeSync() {
  if (!ARN.fake) return;
  const R = CR.R, src = ARN.fkR;
  ARN.fkM.forEach((F, j) => {
    if (!F.alive) return;
    for (let i = 1; i < src.length; i++) { const a = src[i], b = F.nodes[i]; if (!b) continue; b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible; }
    F.obj.position.set(F.x, R.root.position.y, R.root.position.z); F.obj.rotation.copy(R.root.rotation); F.obj.rotation.y = clamp(Math.atan2(PL.x - F.x, Math.max(2, -R.root.position.z)) * 0.8, -0.4, 0.4);
    F.obj.visible = Math.floor(time * 22 + j * 5) % 7 !== 0;   // the tell: a copy flickers
    const hd = F.nodes[ARN.fkHead]; if (!hd) return;
    F.obj.updateMatrixWorld(true); hd.getWorldPosition(_arW);
    if (ARN.mk) { if (!F.mk) { F.mk = new THREE.Sprite(ARN.mk.material); F.mk.renderOrder = 990; scene.add(F.mk); } F.mk.visible = F.obj.visible; F.mk.position.copy(_arW); F.mk.scale.copy(ARN.mk.scale); }
    const s = toScreen(_arW.x, _arW.y, _arW.z); F.sx = s[0]; F.sy = s[1];
  });
}
function arnFakeTap(x, y) {
  if (!ARN.fake || ARN.open <= 0) return false;
  const r = Math.max(42, Math.min(W, H) * 0.13);
  for (const F of ARN.fake.list) {
    if (!F.alive || F.sx === undefined || Math.hypot(x - F.sx, y - F.sy) > r) continue;
    F.alive = false; F.obj.visible = false; if (F.mk) F.mk.visible = false;
    arnFog(F.x, arnBz(), 30); sfx('shriek'); addShake(4); buzz([30, 30]);
    floatText('KANDIRILDIN! O BİR SİS GÖLGESİYDİ', W / 2, H * 0.36, 1.0, 1.2);
    ARN.open = 0; ARN.rec = 0.2; ARN.swT = 0.3; stkAnim(null);
    return true;
  }
  return false;
}
// the tap: a parry first, then a fog copy, then the weak point and the glowing rock
function arnTap(x, y) {
  const h = ARN.ph === 'fight' && arnParryWin();
  if (h) {
    h.done = true; h.t0 = h.t; h.parried = true; for (const m of h.marks || []) if (m) m.visible = false;
    ARN.swT = 0.3; stkAnim(null); sfx('crack'); sfx('swing'); hitStop = 0.08; flash = Math.max(flash, 0.1); addShake(6); buzz([20, 20, 40]);
    sparks(PL.x, PL.y + 1.4, dist - 0.8, 30, [0xffffff, 0xffd23a, 0xff6a4a], 8, 0.6, 0.1, 1);
    ARN.nerve = Math.min(3, ARN.nerve + 1); if (ARN.nerve >= 3) ARN.crit = true;
    arnStun('SAVUŞTURDUN!', 1.15); return true;
  }
  if (ARN.ph === 'fight' && arnFakeTap(x, y)) return true;
  return arnTap__v22(x, y);
}
function arnEnd(hard) {
  arnEnd__v22(hard); arnFakesOff(); if (ARN.sc0 != null && CR.R) CR.R.root.scale.setScalar(ARN.sc0); ARN.sc0 = null; ARN.wasOpen = false; ARN.wh = null;
  for (const k in ARN_POOL.sk) for (const o of ARN_POOL.sk[k]) o.visible = false;
}
// the creature fights in the arena instead of keeping pace beside the road
function crUpdate__v8d(dt) {
  if (ARN.on && ARN.who === 'cr' && CR.R && ARN_DEF[ARN.kind]) { arnPoseCR(dt); return; }
  crUpdate__v22(dt);
}
