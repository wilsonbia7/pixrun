/* ---------- v6-D roadside props: swamp (swp_*) and clock ruins (ckp_*) ---------- */
// ASSET SLOT (props, worlds 2 and 3): origin on the ground at the prop's foot; lamps are built for the left verge (light toward +x)
function buildV6Prop(name) {
  const m = new MB(), r = mulberry32(hashStr(name));
  if (name === 'swp_lamp') {   // a crooked marsh lantern: a bent pole on a rock pile, an arm toward the road, a caged witch-light
    m.rock(1601, SW.dead, 0, 0, 0, 0.5, 0.28, 0.45, false, 0.45, SW.moss).rock(1602, SW.dead2, 0.3, 0, 0.25, 0.25, 0.16, 0.25);
    m.beam(SW.dead2, [0, 0, 0], [0.1, 1.4, 0.03], 0.08).beam(SW.dead2, [0.1, 1.4, 0.03], [-0.06, 2.6, 0], 0.07).beam(SW.dead2, [-0.06, 2.6, 0], [0.04, 3.35, 0], 0.06);
    m.beam(SW.dead2, [0.02, 3.15, 0], [0.92, 3.32, 0], 0.05).beam(SW.dead2, [0.4, 3.22, 0], [0.02, 2.8, 0], 0.035);
    m.cyl(5, SW.iron, 0.88, 3.12, 0, 0.012, 0.4);
    m.cone(6, SW.iron, 0.88, 2.98, 0, 0.17, 0.16).box(SW.iron, 0.88, 2.5, 0, 0.26, 0.04, 0.26);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(SW.iron, 0.88 + dx * 0.11, 2.71, dz * 0.11, 0.025, 0.42, 0.025);
    m.gsph(0xd8ff7a, 0.88, 2.72, 0, 0.1).glow(G.cone8, 0xb8ff4a, 0.88, 2.78, 0, 0.09, 0.22, 0.09);
    for (let s = 0; s < 5; s++) { const t = 0.2 + s * 0.16, l = 0.3 + r() * 0.6; m.cyl(5, s & 1 ? 0x8a9a7a : 0x6e7e62, 0.92 * t, 3.2 + 0.15 * t - l / 2, 0.02, 0.02, l); }
    m.box(SW.red, 0.05, 2.2, 0.06, 0.08, 0.35, 0.01, 0, 0, 0.2);
  } else if (name.startsWith('swp_tree')) {
    const k = 0.9 + (+name.slice(8)) * 0.15; deadTree(m, m, 0, 0, k, r);
    for (let i = 0; i < 4; i++) { const a = r() * PI * 2; mushroom(m, Math.cos(a) * 0.55 * k, 0, Math.sin(a) * 0.55 * k, 0.25 + r() * 0.2, i & 1 ? SW.violet : 0xc8b070, i & 1 ? SW.toxic : 0); }
  } else if (name === 'swp_reeds') {
    for (let j = 0; j < 26; j++) { const h = 0.8 + r() * 1.1, a = r() * PI * 2, d = r() * 0.55, px = Math.cos(a) * d, pz = Math.sin(a) * d, tx = (r() - 0.5) * 0.35, tz = (r() - 0.5) * 0.35; m.cyl(5, j & 1 ? SW.reed : SW.reed2, px, h / 2, pz, 0.014, h, tx, 0, tz); if (j % 3 === 0) m.sph(SW.cattail, px - tz * h * 0.45, h * 0.92, pz + tx * h * 0.45, 0.04, 0.12, 0.04).cyl(5, SW.reed2, px - tz * h * 0.5, h * 1.02, pz + tx * h * 0.5, 0.006, 0.12); }
    for (let j = 0; j < 7; j++) { const a = j / 7 * PI * 2; m.box(j & 1 ? SW.moss : SW.reed2, Math.cos(a) * 0.25, 0.45, Math.sin(a) * 0.25, 0.08, 0.9, 0.012, Math.sin(a) * 0.4, -a, -Math.cos(a) * 0.4); }
    m.cyl(12, SW.water, 0, -0.01, 0, 0.75, 0.03).cyl(12, SW.lily, 0.5, 0.01, 0.3, 0.16, 0.01);
  } else if (name === 'swp_shroom') {   // giant toxic toadstools: tall stems, spotted caps, glowing gills, small ones at the foot
    for (const [x, z, h, cap, cr] of [[0, 0, 2.4, SW.violet, 1.0], [0.9, 0.4, 1.5, 0xb83a5a, 0.7], [-0.7, 0.5, 1.0, 0x7a9a3a, 0.5]]) {
      m.tcyl(12, 0xd8ccb0, x, h / 2, z, 0.12 * cr + 0.06, h).cyl(12, 0xc8b898, x, h * 0.72, z, 0.2 * cr, 0.05);
      m.geo(G.hemi, cap, x, h, z, cr, cr * 0.55, cr, 0, 0, 0, 0, true).cyl(16, shade(cap, 0.6), x, h + 0.01, z, cr * 0.96, 0.04);
      m.glow(G.ring, SW.toxic, x, h - 0.02, z, cr * 0.78, cr * 0.78, cr * 0.78, PI / 2, 0, 0);
      for (let k = 0; k < 9; k++) { const a = k * 2.4 + x, rr = cr * (0.25 + (k % 3) * 0.22), y = h + Math.sqrt(Math.max(0, 1 - (rr / cr) ** 2)) * cr * 0.55; m.gsph(k & 1 ? SW.toxic : 0xe8ffb0, x + Math.cos(a) * rr, y, z + Math.sin(a) * rr, 0.04 + (k % 3) * 0.015); }
    }
    for (let i = 0; i < 6; i++) { const a = r() * PI * 2; mushroom(m, Math.cos(a) * 1.1, 0, Math.sin(a) * 1.1, 0.3 + r() * 0.2, i & 1 ? SW.violet2 : 0xb83a5a, SW.toxic); }
    for (let i = 0; i < 8; i++) m.gsph(0xd8ff9a, (r() - 0.5) * 2, 0.5 + r() * 2.5, (r() - 0.5) * 2, 0.025);
  } else if (name === 'swp_boat') {   // a half-sunk rowboat: planked sides, ribs, a broken oar, weed on the gunwale
    const T = (x, y, z, sx, sy, sz, rx, ry, rz, c) => m.box(c, x, y, z, sx, sy, sz, rx, ry, rz);
    T(0, 0.02, 0, 1.0, 0.1, 3.0, 0, 0, 0, SW.plank2);
    for (const s of [-1, 1]) { T(s * 0.62, 0.3, 0, 0.08, 0.5, 2.9, 0, 0, s * 0.35, SW.plank); T(s * 0.75, 0.56, 0, 0.1, 0.06, 2.8, 0, 0, s * 0.35, SW.plankD); }
    T(0, 0.3, 1.55, 0.9, 0.55, 0.12, -0.3, 0, 0, SW.plank); T(0, 0.3, -1.5, 1.1, 0.5, 0.1, 0.2, 0, 0, SW.plank2);
    for (let k = 0; k < 4; k++) T(0, 0.35, -1.0 + k * 0.65, 1.3, 0.06, 0.06, 0, 0, 0, SW.plankD);
    T(0, 0.42, 0.2, 1.2, 0.05, 0.3, 0, 0, 0, SW.plank); T(0.3, 0.55, -0.4, 0.08, 0.04, 1.9, 0.3, 0.4, 0, SW.plank2);
    m.box(SW.water, 0, 0.18, -0.4, 1.05, 0.04, 1.8).sph(SW.slime, 0.2, 0.21, -0.6, 0.35, 0.02, 0.5);
    for (let k = 0; k < 6; k++) m.cyl(5, 0x6e7e62, 0.72 * (k & 1 ? 1 : -1), 0.4, -1.2 + k * 0.5, 0.02, 0.35);
  } else if (name === 'swp_chime') {   // a warding post: bones, a horned skull and red rags hanging from a crossbar
    m.cyl(6, SW.dead2, 0, 1.15, 0, 0.07, 2.3).box(SW.dead2, 0, 2.15, 0, 1.3, 0.08, 0.08).cone(5, SW.dead2, 0, 2.4, 0, 0.06, 0.3);
    m.rock(1611, SW.dead, 0, 0, 0, 0.3, 0.18, 0.3);
    for (let k = 0; k < 5; k++) { const x = -0.55 + k * 0.275, l = 0.4 + (k % 3) * 0.2; m.cyl(5, SW.rope, x, 2.15 - l / 2, 0, 0.006, l); if (k === 2) continue; m.cyl(6, SW.bone, x, 2.12 - l - 0.1, 0, 0.025, 0.22).sph(SW.bone2, x, 2.12 - l - 0.21, 0, 0.035, 0.03, 0.035).sph(SW.bone2, x, 2.12 - l + 0.01, 0, 0.035, 0.03, 0.035); }
    m.sph(SW.bone, 0, 1.5, 0.02, 0.16, 0.14, 0.17).box(SW.bone2, 0, 1.4, 0.1, 0.16, 0.08, 0.1).box(0x1b1427, -0.06, 1.52, 0.16, 0.05, 0.04, 0.02).box(0x1b1427, 0.06, 1.52, 0.16, 0.05, 0.04, 0.02);
    for (const s of [-1, 1]) m.cone(5, SW.bone2, s * 0.17, 1.62, 0, 0.035, 0.22, 0, 0, -s * 1.1);
    for (let k = 0; k < 3; k++) m.box(SW.red, -0.45 + k * 0.45, 1.95, 0.05, 0.1, 0.32, 0.01, 0, 0, (k - 1) * 0.15);
  } else if (name === 'swp_hut') {   // a stilt hut: four stilts, a plank platform, a thatched roof, a lit window, a ladder, a fish trap
    for (const [x, z] of [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]]) m.cyl(6, SW.dead2, x, 1.0, z, 0.1, 2.1);
    m.box(SW.plank2, 0, 1.95, 0, 3.1, 0.14, 2.7);
    for (let k = 0; k < 9; k++) m.box(k & 1 ? SW.plank : SW.plank2, -1.25 + k * 0.31, 2.85, 0, 0.3, 1.6, 2.1);
    m.box(SW.plankD, 0, 2.1, 1.06, 2.6, 0.08, 0.04).box(0x1b1427, -0.5, 2.6, 1.07, 0.55, 1.0, 0.03).wbox(0.6, 2.95, 1.07, 0.5, 0.4, 0.03);
    for (const s of [-1, 1]) m.box(s & 1 ? SW.thatch : SW.thatch2, s * 0.8, 3.95, 0, 1.9, 0.18, 2.9, 0, 0, -s * 0.55);
    m.box(SW.thatch2, 0, 4.45, 0, 0.3, 0.2, 3.0);
    for (let k = 0; k < 10; k++) m.cyl(5, SW.thatch2, -1.5 + k * 0.33, 3.32, 1.45, 0.03, 0.3);
    for (let k = 0; k < 6; k++) m.box(SW.plankD, 1.6, 0.3 + k * 0.3, 1.3, 0.4, 0.04, 0.05); for (const s of [-1, 1]) m.box(SW.plankD, 1.6 + s * 0.2, 0.95, 1.3, 0.04, 1.9, 0.05);
    m.tcyl(8, SW.reed2, -1.1, 2.3, 1.25, 0.18, 0.55).gsph(0xd8ff7a, 0.5, 2.55, 1.2, 0.07);
  } else if (name === 'swp_cypress') {   // a bald cypress: buttressed foot, a tall trunk, a flat ragged crown, long moss
    m.cone(8, SW.dead2, 0, 0.6, 0, 1.1, 1.4); B_trunk(m, 0, 0, 0.42, 6.4, SW.dead);
    for (let j = 0; j < 7; j++) { const a = j / 7 * PI * 2 + r() * 0.5, d = 0.6 + r() * 1.4, y = 5.6 + r() * 1.4; m.ico(shade(0x3a5034, 0.85 + r() * 0.3), Math.cos(a) * d, y, Math.sin(a) * d, 1.0 + r() * 0.6, 0.45 + r() * 0.25, 1.0 + r() * 0.6); for (let s = 0; s < 3; s++) { const l = 0.8 + r() * 1.4; m.cyl(5, s & 1 ? 0x8a9a7a : 0x6e7e62, Math.cos(a) * (d + 0.5), y - 0.3 - l / 2, Math.sin(a) * (d + 0.5), 0.03, l); } }
    for (let j = 0; j < 5; j++) { const a = j * 1.3; m.cone(6, SW.dead2, Math.cos(a) * 1.4, 0.18, Math.sin(a) * 1.4, 0.12, 0.45); }
  } else if (name === 'ckp_lamp') {   // a gas street lamp: fluted iron post, collars, a scrolled arm, a glazed lantern with a pointed cap
    m.box(CK.st2, 0, 0.18, 0, 0.5, 0.36, 0.5, 0, 0, 0, 0.05).cyl(8, CK.iron, 0, 0.45, 0, 0.16, 0.22).cyl(8, CK.iron, 0, 1.9, 0, 0.07, 2.9);
    for (const y of [0.62, 1.5, 3.1]) m.cyl(8, CK.iron2, 0, y, 0, 0.1, 0.06);
    m.beam(CK.iron, [0, 3.2, 0], [0.82, 3.32, 0], 0.045).geo(G.ring, CK.iron, 0.22, 3.02, 0, 0.18, 0.18, 0.5, 0, 0, 0).cone(6, CK.iron2, 0, 3.42, 0, 0.06, 0.2);
    m.cyl(5, CK.iron, 0.82, 3.2, 0, 0.012, 0.2);
    m.box(CK.iron, 0.82, 2.62, 0, 0.3, 0.05, 0.3).cone(6, CK.verd2, 0.82, 3.06, 0, 0.24, 0.22).sph(CK.brass, 0.82, 3.2, 0, 0.04, 0.04, 0.04);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box(CK.iron, 0.82 + dx * 0.13, 2.8, dz * 0.13, 0.025, 0.36, 0.025);
    m.gbox(0xffd890, 0.82, 2.8, 0, 0.22, 0.3, 0.22).gsph(0xfff0c0, 0.82, 2.78, 0, 0.07);
  } else if (name === 'ckp_column') {   // two columns of a lost colonnade, one standing with a scrap of lintel, one snapped; drums and rubble
    for (const [x, H, br] of [[0, 4.6, false], [1.9, 2.0, true]]) {
      m.box(CK.st2, x, 0.22, 0, 1.0, 0.44, 1.0, 0, 0, 0, 0.04).box(CK.st, x, 0.48, 0, 0.84, 0.1, 0.84).cyl(16, CK.st, x, 0.52 + H / 2, 0, 0.34, H);
      for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2; m.box(CK.st2, x + Math.cos(a) * 0.33, 0.52 + H / 2, Math.sin(a) * 0.33, 0.05, H * 0.97, 0.05, 0, -a, 0); }
      if (br) m.rock(1621, CK.st, x, 0.48 + H, 0, 0.36, 0.24, 0.36); else m.box(CK.st2, x, 0.62 + H, 0, 0.86, 0.2, 0.86).box(CK.st, x, 0.8 + H, 0, 1.0, 0.16, 1.0).box(CK.sand2, x + 0.7, 1.0 + H, 0, 2.0, 0.34, 0.7, 0, 0, -0.08);
      m.sph(CK.ivy, x + 0.3, 0.6 + H * 0.35, 0.1, 0.07, H * 0.35, 0.18);
    }
    m.cyl(16, CK.st, 1.3, 0.34, 1.3, 0.34, 0.7, PI / 2, 0.6, 0).cyl(16, CK.st, 2.4, 0.34, -1.1, 0.34, 0.7, PI / 2, -0.4, 0);
    for (let i = 0; i < 6; i++) m.rock(1630 + i, i & 1 ? CK.st : CK.st2, (r() - 0.3) * 3, 0, (r() - 0.5) * 2.4, 0.18 + r() * 0.2, 0.12 + r() * 0.12, 0.18 + r() * 0.2);
  } else if (name === 'ckp_gear') {   // a great gear on a stone plinth, ivy creeping through its spokes
    m.box(CK.st2, 0, 0.3, 0, 1.2, 0.6, 2.4, 0, 0, 0, 0.05).box(CK.st, 0, 0.64, 0, 1.3, 0.08, 2.5);
    gearUp(m, m, 0, 2.1, 0, 1.45, PI / 2, 0, CK.brass2, CK.bronze);
    m.box(CK.iron, 0, 1.4, 0, 0.3, 1.5, 0.3).sph(CK.ivy, 0.12, 1.6, 0.6, 0.1, 0.7, 0.3).sph(CK.ivy2, -0.1, 2.6, -0.8, 0.08, 0.5, 0.25);
  } else if (name === 'ckp_wall') {   // a wall of the old town: two piers, an arched window, broken courses on top, a little clock plaque
    const W = 3.6, H = 3.2, T = 0.6;
    for (const s of [-1, 1]) { m.box(CK.st2, s * 1.3, H / 2, 0, 1.0, H, T, 0, 0, 0, 0.04); for (let y = 0.5; y < H; y += 0.5) m.box(CK.st3, s * 1.3, y, 0, 1.02, 0.03, T + 0.02); }
    m.box(CK.st2, 0, 0.45, 0, 1.6, 0.9, T).box(CK.st, 0, 0.92, 0, 1.75, 0.1, T + 0.1);
    for (let k = 0; k < 7; k++) { const a = PI * (k + 0.5) / 7; m.box(k === 3 ? CK.sand : CK.st, Math.cos(a) * 0.95, 2.05 + Math.sin(a) * 0.95, 0, 0.42, 0.3, T + 0.04, 0, 0, a - PI / 2); }
    m.box(CK.st2, -0.9, 3.0, 0, 1.6, 0.5, T).rock(1641, CK.st, 0.8, H - 0.1, 0, 0.6, 0.3, 0.35).rock(1642, CK.st2, 1.6, 0, 0.6, 0.4, 0.25, 0.4);
    m.cyl(16, CK.face, 0, 2.05, T / 2 + 0.03, 0.26, 0.04, PI / 2, 0, 0).geo(G.ring, CK.brass2, 0, 2.05, T / 2 + 0.05, 0.27, 0.27, 0.4, 0, 0, 0);
    m.box(CK.iron, 0, 2.12, T / 2 + 0.06, 0.03, 0.16, 0.01).box(CK.iron, 0.06, 2.05, T / 2 + 0.06, 0.12, 0.025, 0.01);
    m.sph(CK.ivy, -1.6, 2.2, T / 2, 0.3, 0.9, 0.1).sph(CK.ivy2, 1.5, 1.4, T / 2, 0.25, 0.6, 0.1);
    void W;
  } else if (name === 'ckp_bell') {   // a fallen bronze bell on its shoulder, cracked, inside the wreck of its timber frame
    m.geo(G.tcyl12, CK.bronze, 0, 0.75, 0, 0.75, 1.3, 0.75, 0, 0, 1.25).geo(G.hemi, CK.bronze, -0.55, 0.95, 0, 0.5, 0.35, 0.5, 0, 0, 1.25, 0, true);
    m.geo(G.ring, CK.brass2, 0.6, 0.48, 0, 0.78, 0.78, 1.2, 0, PI / 2, 1.25 - PI / 2).geo(G.ring, CK.verd, 0.1, 0.68, 0, 0.66, 0.66, 0.8, 0, PI / 2, 1.25 - PI / 2);
    m.box(0x1b1427, 0.1, 1.2, 0.3, 0.04, 0.5, 0.02, 0, 0, 0.6).sph(CK.verd2, -0.2, 0.95, 0.4, 0.3, 0.2, 0.06);
    m.beam(CK.wood, [-1.6, 0, -0.9], [-0.4, 2.6, -0.9], 0.16).beam(CK.wood2, [1.4, 0, -0.9], [0.2, 1.4, -0.7], 0.16).box(CK.wood, -0.2, 0.12, 1.0, 2.6, 0.2, 0.2, 0, 0.3, 0);
    for (let i = 0; i < 5; i++) m.rock(1651 + i, CK.st2, (r() - 0.5) * 3, 0, (r() - 0.5) * 2.4, 0.2, 0.14, 0.2);
  } else if (name === 'ckp_statue') {   // the hooded Keeper of Hours: a weathered robed figure holding an hourglass, on a stepped pedestal
    m.box(CK.st2, 0, 0.25, 0, 1.4, 0.5, 1.4, 0, 0, 0, 0.04).box(CK.st, 0, 0.62, 0, 1.15, 0.24, 1.15).box(CK.st2, 0, 1.0, 0, 0.95, 0.55, 0.95);
    m.geo(G.tcyl12, CK.st, 0, 1.95, 0, 0.42, 1.35, 0.42).cone(12, CK.st, 0, 2.95, 0, 0.36, 0.8).sph(CK.st2, 0, 2.9, 0.05, 0.27, 0.32, 0.27);
    m.box(0x2a2632, 0, 2.86, 0.22, 0.24, 0.24, 0.06);
    for (const s of [-1, 1]) m.beam(CK.st, [s * 0.36, 2.55, 0.05], [s * 0.18, 2.15, 0.38], 0.15);
    m.cone(8, CK.brass2, 0, 2.28, 0.48, 0.12, 0.18, PI, 0, 0).cone(8, CK.brass2, 0, 2.08, 0.48, 0.12, 0.18).box(CK.brass, 0, 2.38, 0.48, 0.28, 0.03, 0.28).box(CK.brass, 0, 1.98, 0.48, 0.28, 0.03, 0.28);
    m.gsph(0xffd890, 0, 2.11, 0.48, 0.05);
    for (let k = 0; k < 6; k++) m.box(CK.st2, Math.cos(k) * 0.4, 1.5, Math.sin(k) * 0.4, 0.06, 0.9, 0.06, 0, -k, 0);
    m.sph(CK.ivy, 0.3, 1.2, 0.5, 0.25, 0.4, 0.08).sph(CK.verd2, -0.2, 3.2, 0.1, 0.16, 0.08, 0.16);
  } else if (name === 'ckp_arch') {   // a lone ruined arch: two piers, a ring of voussoirs, a gear on the keystone; one pier cracked
    for (const s of [-1, 1]) { m.box(CK.st2, 0, 1.6, s * 1.9, 0.9, 3.2, 0.8, 0, 0, 0, 0.04); m.box(CK.st, 0, 3.25, s * 1.9, 1.0, 0.14, 0.9); }
    for (let k = 0; k < 11; k++) { const a = PI * (k + 0.5) / 11; m.box(k === 5 ? CK.sand : (k & 1 ? CK.st : CK.st2), 0, 3.3 + Math.sin(a) * 1.9, Math.cos(a) * 1.9, 0.85, 0.42, 0.62, a - PI / 2, 0, 0); }
    m.geo(G.ring, CK.brass2, 0.44, 5.25, 0, 0.3, 0.3, 0.6, 0, PI / 2, 0).cyl(12, CK.brass, 0.44, 5.25, 0, 0.12, 0.06, 0, 0, PI / 2);
    m.box(0x1b1427, 0.46, 1.2, 1.9, 0.02, 1.4, 0.05, 0.3, 0, 0).rock(1661, CK.st, 0.4, 0, -0.7, 0.5, 0.3, 0.4).rock(1662, CK.st2, -0.6, 0, 1.0, 0.3, 0.2, 0.3);
    m.sph(CK.ivy, 0.45, 2.4, -1.9, 0.1, 1.0, 0.35).sph(CK.ivy2, 0.4, 4.6, 0.9, 0.12, 0.3, 0.5);
  } else if (name === 'ckp_rubble') {   // a heap of fallen masonry: cut blocks, a cornice piece, a broken lamp, gears
    for (let i = 0; i < 7; i++) m.box(i & 1 ? CK.st : CK.sand2, (r() - 0.5) * 1.8, 0.15 + (i % 3) * 0.12, (r() - 0.5) * 1.4, 0.5 + r() * 0.3, 0.3, 0.35 + r() * 0.2, r() * 0.3, r() * PI, r() * 0.3, 0.05);
    m.box(CK.st2, 0.4, 0.55, 0.1, 1.2, 0.22, 0.4, 0, 0.4, 0.25).cyl(8, CK.brass2, -0.7, 0.07, 0.6, 0.3, 0.08).cyl(8, CK.bronze, -0.4, 0.1, 0.75, 0.18, 0.08, 0.3, 0, 0);
    m.beam(CK.iron, [0.9, 0, -0.6], [1.6, 1.0, -0.9], 0.05).box(CK.iron, 1.6, 1.0, -0.9, 0.2, 0.25, 0.2, 0.5, 0, 0.6);
  } else if (name === 'ckp_tower') {   // a clock tower: quoined shaft, slit windows, a clock stage (four faces, the near one keeps time), a bell loft, a verdigris spire
    const S = 3.0, H = 12, top = H + 3.6;
    m.box(CK.st2, 0, 0.6, 0, S + 0.8, 1.2, S + 0.8, 0, 0, 0, 0.03).box(CK.st, 0, H / 2, 0, S, H, S, 0, 0, 0, 0.02);
    for (let y = 1.4; y < H; y += 0.9) for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.box((y * 10 | 0) & 1 ? CK.sand2 : CK.st2, x * (S / 2 - 0.15), y, z * (S / 2 - 0.15), 0.34, 0.42, 0.34);
    for (let y = 3; y < H - 1; y += 3) for (const s of [-1, 1]) { m.box(0x1b1427, 0, y, s * (S / 2 + 0.01), 0.36, 1.0, 0.02); m.box(0x1b1427, s * (S / 2 + 0.01), y + 1.5, 0, 0.02, 1.0, 0.36); m.wbox(0, y + 0.12, s * (S / 2 + 0.02), 0.22, 0.5, 0.01); }
    m.box(CK.st2, 0, H + 0.1, 0, S + 0.5, 0.2, S + 0.5).box(CK.st, 0, H + 1.8, 0, S + 0.3, 3.4, S + 0.3).box(CK.st2, 0, top - 0.05, 0, S + 0.6, 0.25, S + 0.6);
    for (const [ry, dx, dz] of [[0, 0, 1], [PI / 2, 1, 0], [PI, 0, -1], [-PI / 2, -1, 0]]) {
      const fx = dx * (S / 2 + 0.17), fz = dz * (S / 2 + 0.17), cy = H + 1.8;
      m.cyl(24, CK.face, fx, cy, fz, 1.2, 0.08, PI / 2, ry, 0).geo(G.ring, CK.brass2, fx + dx * 0.03, cy, fz + dz * 0.03, 1.24, 1.24, 1.0, 0, ry, 0);
      for (let k = 0; k < 12; k++) { const b = k / 12 * PI * 2, rx = Math.cos(b) * 1.0, ry2 = Math.sin(b) * 1.0; m.box(CK.iron, fx + dz * rx + dx * 0.05, cy + ry2, fz - dx * rx + dz * 0.05, dz ? (k % 3 ? 0.05 : 0.09) : 0.02, 0.18, dx ? (k % 3 ? 0.05 : 0.09) : 0.02, 0, 0, 0); }
      if (dz !== 1) { m.box(CK.iron, fx + dx * 0.06, cy + 0.3, fz + dz * 0.06, dx ? 0.02 : 0.07, 0.6, dz ? 0.02 : 0.07).box(CK.iron, fx + dx * 0.06 + dz * 0.4, cy, fz + dz * 0.06 - dx * 0.4, dx ? 0.02 : 0.8, 0.06, dz ? 0.02 : 0.8); }
      m.glow(G.ring, CK.amber, fx + dx * 0.02, cy, fz + dz * 0.02, 1.06, 1.06, 0.3, 0, ry, 0);
    }
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k += 2) { m.box(0x1b1427, k * 0.7, top + 1.0, s * (S / 2 - 0.05), 0.5, 1.3, 0.1); m.box(0x1b1427, s * (S / 2 - 0.05), top + 1.0, k * 0.7, 0.1, 1.3, 0.5); }
    m.box(CK.st, 0, top + 1.0, 0, S - 0.1, 2.0, S - 0.1).box(CK.st2, 0, top + 2.1, 0, S + 0.3, 0.2, S + 0.3);
    m.cone(8, CK.verd, 0, top + 4.2, 0, 2.0, 4.2, 0, PI / 8, 0).cone(8, CK.verd2, 0, top + 2.4, 0, 2.15, 0.4, 0, PI / 8, 0).cyl(6, CK.brass, 0, top + 6.6, 0, 0.04, 0.9).sph(CK.brass, 0, top + 6.4, 0, 0.12, 0.12, 0.12);
    m.rock(1671, CK.st2, 1.2, H * 0.62, S / 2, 0.5, 0.7, 0.2).sph(CK.ivy, -S / 2, 3.2, 0.6, 0.15, 3.0, 0.8).sph(CK.ivy2, S / 2, 2.2, -0.4, 0.15, 2.0, 0.6);
    for (let i = 0; i < 5; i++) m.rock(1680 + i, CK.st2, (r() - 0.5) * 5, 0, (r() - 0.5) * 5, 0.4, 0.3, 0.4);
  } else if (name === 'ckp_hands') {   // the near face's hands (their own part: they turn)
    m.box(CK.iron, 0, 0.32, 0, 0.09, 0.64, 0.04).cone(5, CK.iron, 0, 0.7, 0, 0.08, 0.14).box(CK.iron, 0, 0.44, 0, 0.06, 0.88, 0.035).cyl(8, CK.brass, 0, 0, 0, 0.1, 0.06, PI / 2, 0, 0);
  } else if (name === 'ckp_spire') {   // a far tower: tall shaft, a clock stage, a needle spire
    m.box(CK.st2, 0, 7, 0, 3, 14, 3).box(CK.st, 0, 16, 0, 3.6, 4, 3.6).cone(8, CK.verd2, 0, 22, 0, 2.4, 8, 0, PI / 8, 0);
    for (const [ry, dx, dz] of [[0, 0, 1], [PI / 2, 1, 0]]) m.cyl(16, CK.face, dx * 1.82, 16, dz * 1.82, 1.1, 0.06, PI / 2, ry, 0).glow(G.ring, CK.amber, dx * 1.86, 16, dz * 1.86, 1.0, 1.0, 0.3, 0, ry, 0);
  }
  return m.done();
}
function B_trunk(m, x, z, rr, H, c) { m.tcyl(8, c, x, H / 2, z, rr, H); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; m.box(shade(c, 0.82), x + Math.cos(a) * rr * 0.8, H * 0.35, z + Math.sin(a) * rr * 0.8, 0.07, H * 0.7, 0.07, 0, -a, 0); } }
function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h) % 100000 + 1; }
function makeV6Prop(name) {
  const g = makeModel(cached('prop:' + name, () => buildV6Prop(name)), name !== 'swp_cypress' && name !== 'ckp_spire');
  const u = g.userData;
  if (name === 'swp_lamp' || name === 'ckp_lamp') { const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 6.5).rotateX(-PI / 2), MAT.pool); pool.position.set(name === 'swp_lamp' ? 0.9 : 1.2, 0.06, 0); g.add(pool); u.pool = pool; }
  if (name === 'swp_chime') { u.neb = true; u.sway = 0.05; }
  if (name === 'swp_reeds') { u.neb = true; u.sway = 0.035; }
  if (name === 'ckp_tower') { const h = makeModel(cached('prop:ckp_hands', () => buildV6Prop('ckp_hands')), false); h.position.set(0, 12 + 1.8, 1.5 + 0.26); g.add(h); u.neb = true; u.hands = h; }
  return g;
}
const V6_PROPS = ['swp_lamp', 'swp_tree1', 'swp_tree2', 'swp_tree3', 'swp_reeds', 'swp_shroom', 'swp_boat', 'swp_chime', 'swp_hut', 'swp_cypress',
  'ckp_lamp', 'ckp_column', 'ckp_gear', 'ckp_wall', 'ckp_bell', 'ckp_statue', 'ckp_arch', 'ckp_rubble', 'ckp_tower', 'ckp_spire', 'sign:1:0'];
{ const gone = new Set(['lantern', 'cartP', 'barrelP', 'scaffold', 'cliff', 'hoodoo', 'lightpole', 'antenna', 'solarp', 'rover', 'moonrockP', 'flagpole', 'craterp', 'dome', 'rocket', 'habmod', 'bill:2:0']);
  for (let i = PROP_NAMES.length - 1; i >= 0; i--) if (gone.has(PROP_NAMES[i])) PROP_NAMES.splice(i, 1);
  for (const n of V6_PROPS) if (!PROP_NAMES.includes(n)) PROP_NAMES.push(n); }
function makeProp(name) { return name.startsWith('swp_') || name.startsWith('ckp_') ? makeV6Prop(name) : makeProp__v5(name); }
function nebAnimProp(p, u) {
  nebAnimProp__v5(p, u);
  if (u.hands) u.hands.rotation.z = -((time * 0.05 + p.z * 0.01) % (PI * 2));   // the hands creep: a slow, eerie clock
}
function swampProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.17) return { n: 'swp_lamp', x: s * 5.9, gap: rnd(9, 13), mir: s > 0 };
  if (r < 0.34) return { n: 'swp_tree' + rndi(1, 3), x: s * (H0 + rnd(4.2, 10)), gap: rnd(6, 11), ry: rnd(0, 6.28) };
  if (r < 0.5) return { n: 'swp_reeds', x: s * (H0 + rnd(1.2, 3.4)), gap: rnd(3, 6), ry: rnd(0, 6.28) };
  if (r < 0.61) return { n: 'swp_shroom', x: s * (H0 + rnd(4.5, 9)), gap: rnd(7, 11), ry: rnd(0, 6.28) };
  if (r < 0.68) return { n: 'swp_boat', x: s * (H0 + rnd(2.2, 3.4)), gap: rnd(12, 18), ry: rnd(-0.6, 0.6) };
  if (r < 0.76) return { n: 'swp_chime', x: s * (H0 + rnd(1.6, 3.2)), gap: rnd(10, 16), ry: rnd(-0.4, 0.4) };
  if (r < 0.84) return { n: 'cr:' + (Math.random() < 0.6 ? 'turtle' : 'hopper'), x: s * (H0 + rnd(2.2, 4)), gap: rnd(9, 15), ry: s > 0 ? -1.2 : 1.2 };
  if (r < 0.9) return { n: 'mossrock', x: s * (H0 + rnd(4, 10)), gap: rnd(6, 11), ry: rnd(0, 6.28) };
  return { n: 'sign:1:' + rndi(0, SIGN_TXT[1].length - 1), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function clockProp(s) {
  const r = Math.random(), H0 = ROAD_HALF;
  if (r < 0.2) return { n: 'ckp_lamp', x: s * 5.9, gap: rnd(9, 13), mir: s > 0 };
  if (r < 0.33) return { n: 'ckp_column', x: s * (H0 + rnd(3.4, 8)), gap: rnd(8, 13), ry: rnd(0, 6.28) };
  if (r < 0.43) return { n: 'ckp_gear', x: s * (H0 + rnd(4.5, 9)), gap: rnd(10, 16), ry: rnd(0, 6.28) };
  if (r < 0.53) return { n: 'ckp_wall', x: s * (H0 + rnd(3.4, 7)), gap: rnd(9, 14), ry: s * PI / 2 + rnd(-0.25, 0.25) };
  if (r < 0.61) return { n: 'ckp_bell', x: s * (H0 + rnd(3.2, 7)), gap: rnd(12, 18), ry: rnd(0, 6.28) };
  if (r < 0.69) return { n: 'ckp_statue', x: s * (H0 + rnd(2.4, 4)), gap: rnd(14, 20), ry: -s * PI / 2 * 0.6 };
  if (r < 0.76) return { n: 'ckp_arch', x: s * (H0 + rnd(4.5, 7)), gap: rnd(16, 24), ry: rnd(-0.2, 0.2) };
  if (r < 0.9) return { n: 'ckp_rubble', x: s * (H0 + rnd(1.8, 5)), gap: rnd(5, 9), ry: rnd(0, 6.28) };
  return { n: 'sign:2:' + rndi(0, SIGN_TXT[2].length - 1), x: s * (H0 + 1.8), gap: rnd(12, 20), ry: -s * 0.35 };
}
function propFor(th, s) {
  if (th === 1) return swampProp(s);
  if (th === 2) return clockProp(s);
  if (th === 3 && Math.random() < 0.12) return Math.random() < 0.55 ? { n: 'crystalB', x: s * (ROAD_HALF + rnd(2.6, 7)), gap: rnd(7, 12), ry: rnd(0, 6.28) } : { n: 'crystalS', x: s * (ROAD_HALF + rnd(1.5, 4)), gap: rnd(4, 8), ry: rnd(0, 6.28) };
  return propFor__v5(th, s);
}
// the back layer (12-22 m out) and the far layer (30-60 m out)
function v6Back(th, z, side) {
  const q = Math.random();
  if (th === 1) {
    if (q < 0.28) addProp({ n: 'swp_hut', x: side * rnd(12, 17), ry: side > 0 ? -PI / 2 + rnd(-0.4, 0.4) : PI / 2 + rnd(-0.4, 0.4) }, z, side);
    else if (q < 0.75) addProp({ n: 'swp_cypress', x: side * rnd(12, 22), ry: rnd(0, 6.28) }, z, side, rnd(1, 1.4));
    else addProp({ n: 'swp_tree' + rndi(1, 3), x: side * rnd(12, 20), ry: rnd(0, 6.28) }, z, side, rnd(1.4, 1.9));
    return rnd(7, 12);
  }
  if (q < 0.4 && z - (V6B.towerZ || -1e9) > 60) { V6B.towerZ = z; addProp({ n: 'ckp_tower', x: side * rnd(15, 20), ry: 0 }, z, side); return rnd(12, 18); }
  if (q < 0.7) addProp({ n: 'ckp_wall', x: side * rnd(12, 18), ry: side * PI / 2 + rnd(-0.3, 0.3) }, z, side, rnd(1.3, 1.7));
  else addProp({ n: 'ckp_column', x: side * rnd(12, 18), ry: rnd(0, 6.28) }, z, side, rnd(1.2, 1.6));
  return rnd(8, 14);
}
const V6B = { towerZ: -1e9 };
function v6Far(th, z, side) {
  if (th === 1) { addProp({ n: 'swp_cypress', x: side * rnd(28, 55), ry: rnd(0, 6.28) }, z, side, rnd(2.2, 3.2)); return rnd(18, 34); }
  addProp({ n: 'ckp_spire', x: side * rnd(32, 58), ry: rnd(-0.3, 0.3) }, z, side, rnd(1.4, 2.4)); return rnd(22, 40);
}
