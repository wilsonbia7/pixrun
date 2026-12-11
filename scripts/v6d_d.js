/* ---------- v6-D obstacles: standard hitbox types (low / high / pit / small), fitted by calibrateObs ---------- */
// ASSET SLOT (obstacles, worlds 2 and 3): built at final size (no ×1.15), origin on the road at the lane centre, front face +z,
// lane-wide pieces inside x ±1.2; a low one stays under about 1.05 m, a high one's underside sits at 1.2-1.3 m over the lane
function sharpStake(m, x, z, h, lean, c) { m.cyl(6, c, x, h / 2, z, 0.075, h, lean, 0, 0).cone(6, 0xb8a078, x, h + 0.08 * Math.cos(lean), z + Math.sin(lean) * (h / 2 + 0.08), 0.075, 0.2, lean, 0, 0); }
Object.assign(NEW_OB, {
  sw_root() {   // a gnarled root heaving up through the boardwalk, lifted planks around it, moss and a shelf fungus
    const m = new MB(), pts = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([-1.15 + 2.3 * t, 0.06 + 0.74 * Math.sin(PI * t), 0.16 * Math.sin(2 * PI * t)]); }
    for (let i = 0; i < 8; i++) m.beam(i & 1 ? SW.dead2 : 0x5a5246, pts[i], pts[i + 1], 0.27 - Math.abs(i - 3.5) * 0.012);
    m.beam(SW.dead2, [-0.95, 0.02, -0.5], [0.1, 0.5, -0.1], 0.16).beam(SW.dead2, [0.1, 0.5, -0.1], [1.0, 0.05, 0.45], 0.14).beam(0x5a5246, [0.6, 0.55, 0.1], [0.95, 0.02, -0.55], 0.1);
    for (let i = 0; i < 5; i++) { const p = pts[2 + i]; m.sph(i & 1 ? SW.moss : SW.moss2, p[0], p[1] + 0.13, p[2], 0.2, 0.07, 0.17); }
    m.sph(0x4a4238, -0.35, 0.66, 0.12, 0.12, 0.1, 0.12).sph(0x4a4238, 0.5, 0.7, -0.05, 0.1, 0.09, 0.1);
    m.cyl(8, 0xd0b878, 0.3, 0.6, 0.22, 0.13, 0.03).cyl(8, 0xb89a5a, 0.42, 0.5, 0.22, 0.09, 0.025).gsph(SW.toxic, -0.6, 0.62, 0.2, 0.035);
    for (const [x, z, a] of [[-0.75, 0.55, 0.35], [0.7, -0.6, -0.3], [-0.2, -0.65, -0.22]]) m.box(SW.plank, x, 0.1, z, 0.9, 0.06, 0.26, a, 0.15, 0);
    return m.done();
  },
  sw_stakes() {   // a palisade of sharpened stakes leaning at the runner, lashed with rope, a skull on the middle stake, red rags
    const m = new MB();
    for (let k = 0; k < 9; k++) { const x = -1.04 + k * 0.26, h = 0.82 + ((k * 7) % 3) * 0.08; sharpStake(m, x, 0.05 * (k & 1), h, 0.32, k & 1 ? SW.plank2 : SW.dead2); }
    for (const y of [0.3, 0.62]) m.box(SW.rope, 0, y, 0.1 + y * 0.33, 2.25, 0.04, 0.05, 0.32, 0, 0);
    m.beam(SW.plankD, [-1.05, 0.05, -0.35], [1.05, 0.7, -0.35], 0.06).beam(SW.plankD, [-1.05, 0.7, -0.35], [1.05, 0.05, -0.35], 0.06);
    for (const s of [-1, 1]) m.box(SW.plankD, s * 1.0, 0.25, -0.3, 0.1, 0.5, 0.7, 0.4, 0, 0);
    m.sph(SW.bone, 0.0, 0.97, 0.4, 0.13, 0.12, 0.14).box(SW.bone2, 0, 0.88, 0.47, 0.12, 0.06, 0.08).box(0x1b1427, -0.05, 0.99, 0.53, 0.04, 0.04, 0.02).box(0x1b1427, 0.05, 0.99, 0.53, 0.04, 0.04, 0.02);
    for (const x of [-0.65, 0.55]) m.box(SW.red, x, 0.5, 0.28, 0.1, 0.3, 0.01, 0.3, 0, (x > 0 ? 0.2 : -0.2));
    return m.done();
  },
  sw_bones() {   // the bleached skull of a great swamp beast lying across the lane, horns, a broken jaw, a thighbone behind it
    const m = new MB();
    m.sph(SW.bone, 0.15, 0.48, 0.15, 0.72, 0.46, 0.58).sph(SW.bone2, -0.45, 0.36, 0.38, 0.4, 0.28, 0.36);
    m.box(SW.bone2, -0.62, 0.14, 0.42, 0.62, 0.14, 0.4, 0, 0.2, 0).box(SW.bone, 0.2, 0.2, 0.55, 0.9, 0.16, 0.28, 0.2, 0, 0);
    for (let k = 0; k < 5; k++) m.cone(5, 0xe8e0c8, -0.62 + k * 0.12, 0.24, 0.62, 0.035, 0.12, PI, 0, 0);
    for (const x of [0.0, 0.42]) m.sph(0x1b1427, x, 0.6, 0.62, 0.12, 0.1, 0.06);
    m.box(0x1b1427, -0.62, 0.42, 0.72, 0.06, 0.05, 0.02).box(0x1b1427, -0.5, 0.42, 0.72, 0.06, 0.05, 0.02);
    for (const s of [-1, 1]) { m.beam(SW.bone2, [0.15 + s * 0.45, 0.78, 0.0], [0.15 + s * 0.85, 0.96, -0.25], 0.08).beam(SW.bone2, [0.15 + s * 0.85, 0.96, -0.25], [0.15 + s * 1.0, 0.85, -0.6], 0.05); }
    m.cyl(8, SW.bone, 0.1, 0.17, -0.5, 0.13, 2.1, 0, 0, PI / 2).sph(SW.bone2, -0.95, 0.19, -0.5, 0.2, 0.17, 0.2).sph(SW.bone2, 1.05, 0.19, -0.5, 0.2, 0.17, 0.2);
    for (let k = 0; k < 3; k++) m.geo(G.ring, SW.bone2, 0.5 - k * 0.45, 0.02, -0.75, 0.5, 0.5, 0.45, 0, 0, PI / 2 + 0.3);
    m.sph(SW.moss, 0.5, 0.86, 0.0, 0.26, 0.06, 0.2).sph(SW.slime, -0.3, 0.06, -0.2, 0.5, 0.03, 0.35);
    return m.done();
  },
  sw_vines() {   // a curtain of hanging moss and vines from a fallen log between two crooked poles; a twisted vine sags along its lower edge
    const m = new MB(), r = mulberry32(611);
    for (const s of [-1, 1]) m.beam(SW.dead2, [s * 1.12, 0, 0.05], [s * 1.06, 2.3, 0], 0.1).cone(5, SW.dead2, s * 1.06, 2.42, 0, 0.065, 0.26).sph(SW.moss2, s * 1.08, 0.12, 0.05, 0.2, 0.1, 0.2);
    m.cyl(12, SW.dead, 0, 2.08, 0, 0.14, 2.5, 0, 0, PI / 2).sph(SW.moss, 0, 2.2, 0, 1.05, 0.08, 0.17).cyl(8, 0x8a7a5a, 1.25, 2.08, 0, 0.12, 0.02, 0, 0, PI / 2);
    for (let i = 0; i < 6; i++) { const x0 = -1.05 + i * 0.42; m.beam(SW.moss2, [x0, 1.36 + (i & 1) * 0.04, 0.05], [x0 + 0.42, 1.36 + ((i + 1) & 1) * 0.04, 0.05], 0.07); }
    for (let k = 0; k < 26; k++) {   // strands: long and short, two layers, darker at the back
      const x = -1.02 + k * 0.082 + (r() - 0.5) * 0.03, low = 1.24 + r() * 0.16, z = (k & 1 ? 0.06 : -0.04), c = k % 3 === 0 ? SW.moss : k % 3 === 1 ? 0x4e6e34 : 0x6a8a44;
      m.box(c, x, (2.02 + low) / 2, z, 0.07 + r() * 0.04, 2.02 - low, 0.05, 0, 0, (r() - 0.5) * 0.06);
      if (r() < 0.35) m.sph(c, x, low + 0.02, z, 0.06, 0.08, 0.05);
      if (k % 4 === 2) m.gsph(SW.toxic, x, low - 0.02, z + 0.03, 0.035);
    }
    for (let k = 0; k < 7; k++) m.box(0x3a5a2a, -0.9 + k * 0.3, 1.75 + (k & 1) * 0.1, 0.1, 0.18, 0.06, 0.02, 0, 0, (k & 1) ? 0.5 : -0.5);
    for (let k = 0; k < 4; k++) m.sph(SW.violet, -0.7 + k * 0.48, 1.98, 0.12, 0.06, 0.05, 0.06);
    return m.done();
  },
  sw_net() {   // a fishermen's net hung between two poles: heavy weighted bottom rope with cork floats, a coarse mesh, weed and a fish skeleton caught in it
    const m = new MB();
    for (const s of [-1, 1]) { m.beam(SW.plank2, [s * 1.13, 0, 0], [s * 1.1, 2.4, 0], 0.09).cyl(6, SW.rope, s * 1.1, 2.02, 0, 0.1, 0.14).cyl(6, SW.rope, s * 1.11, 1.32, 0, 0.1, 0.12); m.beam(SW.plankD, [s * 1.12, 0.02, 0.5], [s * 1.11, 1.1, 0.02], 0.05); }
    m.beam(SW.rope, [-1.1, 2.02, 0], [1.1, 1.98, 0], 0.04).beam(0xb8a274, [-1.1, 1.32, 0], [1.1, 1.3, 0], 0.07);
    for (let k = 0; k < 10; k++) { const x = -1.0 + k * 0.222; m.beam(0xb8a274, [x, 1.32, 0], [x + 0.11, 1.99, 0], 0.022).beam(0xb8a274, [x + 0.22, 1.32, 0], [x + 0.11, 1.99, 0], 0.022); }
    for (let y = 1.49; y < 1.95; y += 0.16) m.beam(0xb8a274, [-1.08, y, 0.01], [1.08, y + 0.02, 0.01], 0.018);
    for (let k = 0; k < 8; k++) m.cyl(8, 0xd0a060, -0.95 + k * 0.27, 1.27, 0.02, 0.06, 0.12, 0, 0, PI / 2);
    for (let k = 0; k < 5; k++) m.box(SW.iron, -0.8 + k * 0.4, 1.21, 0, 0.06, 0.06, 0.06);
    m.sph(SW.moss2, -0.45, 1.62, 0.04, 0.24, 0.16, 0.06).sph(SW.moss, -0.3, 1.45, 0.05, 0.14, 0.12, 0.05).sph(SW.slime, 0.62, 1.84, 0.04, 0.18, 0.1, 0.05);
    m.box(SW.bone, 0.25, 1.6, 0.05, 0.5, 0.03, 0.02); for (let k = 0; k < 5; k++) m.box(SW.bone2, 0.06 + k * 0.09, 1.6, 0.05, 0.015, 0.16, 0.015); m.cone(5, SW.bone, -0.02, 1.6, 0.05, 0.07, 0.14, 0, 0, PI / 2);
    return m.done();
  },
  sw_toadstool() {   // three poisonous toadstools, red caps with pale warts, a lime glow under the gills
    const m = new MB();
    for (const [x, z, h, rr] of [[-0.22, 0.05, 0.42, 0.24], [0.2, -0.08, 0.3, 0.19], [0.04, 0.2, 0.2, 0.14]]) {
      m.tcyl(8, 0xe0d4b8, x, h / 2, z, 0.05, h).geo(G.hemi, 0xb8302a, x, h, z, rr, rr * 0.6, rr, 0, 0, 0, 0, true).glow(G.ring, SW.toxic, x, h - 0.01, z, rr * 0.75, rr * 0.75, rr * 0.75, PI / 2, 0, 0);
      for (let k = 0; k < 5; k++) { const a = k * 1.3 + x * 9, d = rr * (k & 1 ? 0.55 : 0.25); m.sph(0xf0e8d0, x + Math.cos(a) * d, h + rr * 0.48 - d * 0.4, z + Math.sin(a) * d, 0.03, 0.015, 0.03); }
    }
    m.sph(SW.moss, 0, 0.02, 0, 0.42, 0.04, 0.3);
    return m.done();
  },
  sw_lily() {   // a snapping bog-trap plant: a swollen bulb, a jagged maw lit lime inside, curled leaves
    const m = new MB();
    m.sph(0x5a7a30, 0, 0.18, 0, 0.26, 0.2, 0.26).sph(0x7a3a4a, 0, 0.34, 0.04, 0.2, 0.1, 0.18).gsph(SW.toxic, 0, 0.36, 0.08, 0.1);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; m.cone(5, 0xe8e0c0, Math.cos(a) * 0.17, 0.44, 0.04 + Math.sin(a) * 0.15, 0.025, 0.1, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * PI * 2 + 0.3; m.box(k & 1 ? SW.lily : SW.lily2, Math.cos(a) * 0.32, 0.06, Math.sin(a) * 0.32, 0.34, 0.03, 0.14, 0, -a, 0.3); }
    return m.done();
  },
  ck_gear() {   // a great gear standing on edge across the lane, sunk into a split in the paving, slabs heaved up around it
    const m = new MB();
    gearUp(m, m, 0, -0.08, 0, 0.98, PI / 2, 0, CK.brass2, CK.bronze);
    m.cyl(12, CK.iron, 0, -0.08, 0, 0.12, 0.5, PI / 2, 0, 0);
    for (const [x, z, a, b] of [[-0.8, 0.45, 0.35, 0.2], [0.75, 0.5, -0.3, -0.3], [-0.6, -0.5, -0.3, 0.1], [0.65, -0.45, 0.25, 0.4]]) m.box(a > 0 ? CK.st : CK.st2, x, 0.1, z, 0.7, 0.12, 0.5, a, b, 0, 0.05);
    m.box(0x1b1427, 0, 0.005, 0, 2.2, 0.01, 0.3).rock(1701, CK.st2, -1.0, 0, 0.1, 0.22, 0.16, 0.22).rock(1702, CK.st, 1.0, 0, -0.1, 0.2, 0.14, 0.2);
    return m.done();
  },
  ck_rubble() {   // a heap of fallen masonry: cut blocks, a cornice with a dentil row, a column drum rolled across
    const m = new MB();
    m.cyl(16, CK.st, 0.05, 0.36, 0.25, 0.36, 2.1, 0, 0, PI / 2);
    for (let k = 0; k < 10; k++) m.box(CK.st2, -0.95 + k * 0.21, 0.36, 0.25, 0.04, 0.72, 0.04, 0, 0, 0);
    m.box(CK.sand2, -0.45, 0.25, -0.35, 0.9, 0.5, 0.55, 0, 0.25, 0, 0.05).box(CK.st, 0.5, 0.3, -0.3, 0.8, 0.6, 0.6, 0.1, -0.3, 0.05, 0.05);
    m.box(CK.st2, 0.1, 0.78, -0.25, 1.3, 0.22, 0.5, 0, 0.1, 0.12, 0.04);
    for (let k = 0; k < 7; k++) m.box(CK.st3, -0.45 + k * 0.15, 0.65, -0.02, 0.07, 0.07, 0.06, 0, 0.1, 0.12);
    for (let k = 0; k < 5; k++) m.rock(1710 + k, k & 1 ? CK.st : CK.st2, -1.0 + k * 0.5, 0, 0.6 - (k & 1) * 0.3, 0.16, 0.12, 0.16);
    m.sph(CK.ivy, -0.7, 0.55, -0.3, 0.24, 0.05, 0.2);
    return m.done();
  },
  ck_bell() {   // a fallen bronze bell on its side, mouth to the verge, banded, cracked and green with age; its yoke snapped across it
    const m = new MB();
    m.geo(G.tcyl12, CK.bronze, 0.05, 0.5, 0, 0.5, 1.35, 0.5, 0, 0, PI / 2).geo(G.hemi, CK.bronze, -0.62, 0.5, 0, 0.34, 0.3, 0.34, 0, 0, PI / 2, 0, true);
    m.geo(G.ring, CK.brass2, 0.72, 0.5, 0, 0.5, 0.5, 1.0, 0, PI / 2, 0).geo(G.ring, CK.brass2, -0.2, 0.5, 0, 0.42, 0.42, 0.6, 0, PI / 2, 0).geo(G.ring, CK.verd, 0.3, 0.5, 0, 0.46, 0.46, 0.5, 0, PI / 2, 0);
    m.cyl(16, 0x2a1c14, 0.73, 0.5, 0, 0.44, 0.02, 0, 0, PI / 2).sph(CK.iron, 0.55, 0.28, 0.05, 0.12, 0.12, 0.12);
    m.sph(CK.verd2, -0.1, 0.86, 0.15, 0.28, 0.08, 0.2).box(0x1b1427, 0.2, 0.74, 0.32, 0.4, 0.03, 0.02, 0, 0, 0.5);
    m.box(CK.wood, -0.2, 1.0, -0.15, 2.2, 0.14, 0.18, 0, 0.12, 0.06).box(CK.wood2, 0.9, 0.42, -0.5, 0.2, 0.84, 0.18, 0, 0, -0.25);
    for (let k = 0; k < 4; k++) m.rock(1720 + k, CK.st2, -0.9 + k * 0.6, 0, 0.55 - (k & 1) * 1.1, 0.14, 0.1, 0.14);
    return m.done();
  },
  ck_beam() {   // an iron girder fallen across the lane, resting on two masonry piles; rivets, a dangling chain and hook
    const m = new MB(), y = 1.25;
    for (const s of [-1, 1]) { m.box(CK.st, s * 1.02, 0.36, 0, 0.36, 0.72, 0.6, 0, 0, 0, 0.05).box(CK.st2, s * 1.02, 0.95, 0.02, 0.34, 0.5, 0.56, 0, 0.2, 0, 0.05); m.rock(1730 + (s > 0 ? 1 : 0), CK.st2, s * 1.0, 0, 0.42, 0.22, 0.16, 0.2); }
    m.box(CK.iron, 0, y + 0.03, 0, 2.4, 0.06, 0.34).box(CK.iron, 0, y + 0.42, 0, 2.4, 0.06, 0.34).box(CK.iron2, 0, y + 0.22, 0, 2.4, 0.36, 0.06);
    for (let k = 0; k < 9; k++) { const x = -1.08 + k * 0.27; m.box(CK.iron, x, y + 0.22, 0.04, 0.05, 0.36, 0.05).sph(CK.brass2, x, y + 0.06, 0.13, 0.025, 0.02, 0.025); }
    m.box(CK.red, -0.5, y + 0.22, 0.05, 0.5, 0.2, 0.01).box(CK.amber, 0.3, y + 0.22, 0.05, 0.36, 0.05, 0.012);
    for (let k = 0; k < 5; k++) m.geo(G.ring, CK.iron2, 0.65, y + 0.55 + k * 0.1, 0.0, 0.05, 0.05, 0.4, 0, k & 1 ? PI / 2 : 0, 0);
    m.box(CK.iron, 0.65, y + 1.05, 0, 0.12, 0.08, 0.12);
    return m.done();
  },
  ck_hands() {   // a giant clock hand fallen across the lane: one end on a broken arc of its dial, the other on a rubble heap; the minute hand above it
    const m = new MB(), y = 1.24;
    for (let k = 0; k < 6; k++) { const a = PI * 0.5 + k * 0.16; m.box(k & 1 ? CK.face : CK.face2, -1.0 + Math.cos(a) * 0.3, Math.sin(a) * 1.3 - 0.06, 0, 0.3, 0.25, 0.16, 0, 0, a); }
    m.box(CK.brass2, -1.04, 0.65, 0, 0.12, 1.3, 0.2).box(CK.iron, -1.04, 0.9, 0.11, 0.03, 0.2, 0.02);
    m.box(CK.st, 1.02, 0.3, 0, 0.4, 0.6, 0.55, 0, 0.3, 0, 0.05).box(CK.st2, 1.0, 0.86, 0.05, 0.34, 0.6, 0.42, 0, -0.2, 0, 0.05);
    m.box(CK.iron, 0, y + 0.08, 0, 2.3, 0.14, 0.16).cone(5, CK.iron, 1.28, y + 0.08, 0, 0.16, 0.34, 0, 0, -PI / 2).geo(G.ring, CK.iron, 0.75, y + 0.08, 0, 0.16, 0.16, 0.5, 0, 0, 0);
    for (const x of [-0.4, 0.15]) m.geo(G.ring, CK.iron2, x, y + 0.08, 0, 0.09, 0.09, 0.4, 0, 0, 0);
    m.box(CK.iron2, 0.1, y + 0.62, -0.05, 2.0, 0.09, 0.1, 0, 0, 0.32).cone(5, CK.iron2, 1.02, y + 0.95, -0.05, 0.1, 0.22, 0, 0, -PI / 2 + 0.32);
    m.cyl(12, CK.brass, -0.82, y + 0.08, 0.06, 0.12, 0.08, PI / 2, 0, 0);
    return m.done();
  },
  ck_cog() {   // a spill of small cogs and a sprung coil
    const m = new MB();
    for (const [x, z, R, a] of [[-0.2, 0.05, 0.22, 0.3], [0.22, -0.05, 0.17, -0.4], [0.02, 0.22, 0.12, 0.9]]) gearUp(m, m, x, R * 0.75, z, R, a, 0.3, CK.brass2, CK.bronze);
    for (let k = 0; k < 5; k++) m.geo(G.ring, CK.iron2, 0.3, 0.06 + k * 0.05, 0.22, 0.1, 0.1, 0.4, PI / 2, 0, 0);
    return m.done();
  },
  ck_lamp() {   // a toppled lamp head among bricks, its glass broken, the flame still guttering
    const m = new MB();
    m.box(CK.iron, 0, 0.2, 0, 0.32, 0.32, 0.32, 0, 0.4, 0.5).cone(6, CK.verd2, 0.2, 0.32, 0.08, 0.24, 0.22, 0, 0.4, -1.0).gsph(0xffd890, 0.0, 0.2, 0.02, 0.06);
    for (let k = 0; k < 4; k++) m.box(k & 1 ? CK.red : CK.sand2, -0.3 + k * 0.2, 0.06 + (k & 1) * 0.08, -0.15 + (k % 3) * 0.1, 0.24, 0.1, 0.12, 0, k * 0.7, 0);
    for (let k = 0; k < 5; k++) m.box(CK.glass, (k - 2) * 0.12, 0.012, 0.25 + (k & 1) * 0.06, 0.06, 0.01, 0.04, 0, k, 0);
    return m.done();
  }
});
for (const k of ['sw_root', 'sw_stakes', 'sw_bones', 'sw_vines', 'sw_net', 'sw_toadstool', 'sw_lily', 'ck_gear', 'ck_rubble', 'ck_bell', 'ck_beam', 'ck_hands', 'ck_cog', 'ck_lamp']) OB_GEO_S[k] = [1, 1, 1];
Object.assign(OBK, {
  sw_root: { t: 'low', h1: 1.0, d: 1.3, hw: 1.15 }, sw_stakes: { t: 'low', h1: 1.05, d: 1.0, hw: 1.15 }, sw_bones: { t: 'low', h1: 1.0, d: 1.7, hw: 1.15 },
  sw_mudpit: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, sw_vines: { t: 'high', h0: 1.15, h1: 2.15, d: 0.8, hw: 1.15 }, sw_net: { t: 'high', h0: 1.15, h1: 2.2, d: 0.7, hw: 1.15 },
  sw_toadstool: { t: 'small', h1: 0.5, d: 0.7, hw: 0.5 }, sw_lily: { t: 'small', h1: 0.5, d: 0.7, hw: 0.5 },
  ck_gear: { t: 'low', h1: 1.0, d: 0.9, hw: 1.15 }, ck_rubble: { t: 'low', h1: 1.0, d: 1.5, hw: 1.15 }, ck_bell: { t: 'low', h1: 1.0, d: 1.3, hw: 1.15 },
  ck_crack: { t: 'pit', h1: 0.05, d: 2.99, hw: 1.0 }, ck_beam: { t: 'high', h0: 1.2, h1: 1.9, d: 0.7, hw: 1.15 }, ck_hands: { t: 'high', h0: 1.2, h1: 2.2, d: 0.6, hw: 1.15 },
  ck_cog: { t: 'small', h1: 0.45, d: 0.7, hw: 0.5 }, ck_lamp: { t: 'small', h1: 0.45, d: 0.7, hw: 0.5 }
});
// the canyon's and the colony's kinds leave the game; the canyon crystals move to the crystal core
for (const k of ['rockfall', 'orecrate', 'minecart', 'conveyor', 'orelump', 'cargo', 'barrels', 'shaft', 'drone', 'conduit', 'solararray', 'canister', 'moonrock']) delete OBK[k];
OB_KINDS.low[1] = ['sw_root', 'sw_stakes', 'sw_mudpit', 'sw_bones', 'sw_root', 'sw_stakes'];
OB_KINDS.high[1] = ['sw_vines', 'sw_net'];
OB_KINDS.small[1] = ['sw_toadstool', 'sw_lily'];
OB_KINDS.low[2] = ['ck_gear', 'ck_rubble', 'ck_crack', 'ck_bell', 'ck_rubble', 'ck_gear'];
OB_KINDS.high[2] = ['ck_beam', 'ck_hands'];
OB_KINDS.small[2] = ['ck_cog', 'ck_lamp'];
OB_KINDS.low[3].push('crystals', 'crystals'); OB_KINDS.high[3].push('crystalarch'); OB_KINDS.small[3].push('shard');
ROOF_KINDS.low[1] = ['sw_stakes', 'sw_bones']; ROOF_KINDS.high[1] = ['sw_vines', 'sw_net'];
ROOF_KINDS.low[2] = ['ck_rubble', 'ck_bell']; ROOF_KINDS.high[2] = ['ck_beam', 'ck_hands'];

/* ---------- pits: a broken boardwalk over toxic sludge / a collapsed floor over the clockwork below ---------- */
function buildV6Pit(kind) {
  const sw = kind === 'sw_mudpit', w = 2.2, len = 2.5, dep = 2.6, t = 0.12, inn = new MB(), rim = new MB(), wall = sw ? 0x3a2e22 : 0x4a4452;
  inn.box(wall, 0, -dep / 2, -len / 2 - t / 2, w + 2 * t, dep, t, 0, 0, 0, 0.1);
  for (const s of [-1, 1]) inn.box(shade(wall, 0.8), (w / 2 + t / 2) * s, -dep / 2, 0, t, dep, len, 0, 0, 0, 0.1);
  inn.box(shade(wall, 0.6), 0, -dep / 2, len / 2 + t / 2, w + 2 * t, dep, t);
  if (sw) {
    inn.glow(G.box, 0x9aff4a, 0, -dep + 0.5, 0, w, 0.04, len);
    for (let i = 0; i < 7; i++) inn.gsph(0xd8ff9a, -0.8 + (i % 4) * 0.55, -dep + 0.56, -0.7 + Math.floor(i / 4) * 1.2, 0.07 + hash(i + 40) * 0.07);
    for (let i = 0; i < 4; i++) inn.box(SW.plankD, -0.75 + i * 0.5, -0.3 - (i & 1) * 0.5, -len / 2 + 0.08, 0.1, 0.9, 0.06, 0.2, 0, (hash(i) - 0.5) * 0.4);
    for (let i = 1; i < 4; i++) inn.box(i & 1 ? 0x4a3a2a : 0x2e241a, 0, -i * 0.6, -len / 2 - 0.005, w, 0.12, 0.02);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -1.0 + i * 0.4, l = 0.35 + hash(i * 3 + (s > 0 ? 9 : 0)) * 0.4; rim.box(i & 1 ? SW.plank : SW.plank2, x, 0.03, s * (len / 2 + 0.08), 0.36, 0.07, l, s * 0.12 * (hash(i) - 0.5), 0, 0); }
    for (const s of [-1, 1]) rim.box(SW.plankD, s * 1.12, 0.0, 0, 0.14, 0.12, len + 0.6, 0, 0, s * 0.15);
    for (let i = 0; i < 5; i++) rim.cone(5, SW.reed2, -1.0 + i * 0.5, 0.15, len / 2 + 0.5, 0.04, 0.35, 0.3, 0, (hash(i + 7) - 0.5) * 0.6);
  } else {
    inn.glow(G.box, 0xffa040, 0, -dep - 0.02, 0, w, 0.04, len);
    for (let i = 0; i < 3; i++) gearUp(inn, inn, -0.7 + i * 0.7, -dep + 0.9 + (i & 1) * 0.5, -0.3 + i * 0.25, 0.55, (i & 1) ? 0 : PI / 2, 0, CK.brass2, CK.bronze);
    inn.cylX(8, CK.brass2, 0, -0.8, -len / 2 + 0.2, 0.07, w).cylX(8, CK.iron, 0, -1.6, len / 2 - 0.25, 0.08, w);
    for (let i = 1; i < 4; i++) inn.box(i & 1 ? CK.st2 : CK.st3, 0, -i * 0.6, -len / 2 - 0.005, w, 0.1, 0.02);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) rim.box(i & 1 ? CK.st : CK.st2, -0.88 + i * 0.44, 0.02 - (i & 1) * 0.02, s * (len / 2 + 0.14), 0.4, 0.09, 0.28 + hash(i + (s > 0 ? 20 : 0)) * 0.2, s * 0.15, (hash(i) - 0.5) * 0.4, 0, 0.04);
    for (let i = 0; i < 4; i++) rim.rock(1740 + i, CK.st2, (i & 1 ? 1.25 : -1.25), 0, -0.9 + i * 0.6, 0.18, 0.12, 0.18);
    rim.box(CK.brass2, -1.12, 0.02, 0, 0.06, 0.04, len + 0.3).box(CK.brass2, 1.12, 0.02, 0, 0.06, 0.04, len + 0.3);
  }
  const mask = new THREE.PlaneGeometry(w, len); mask.rotateX(-PI / 2); mask.translate(0, 0.016, 0);
  const d = inn.done();
  return { inner: d.lit, innerGlow: d.glow, rim: rim.done(), mask };
}

/* ---------- blocks (parked) and movers (oncoming): near face z = 0 → z = −L, walkable top BLOCK_H, half-width ≤ 1.15 ---------- */
// ASSET SLOT (blocks and movers, worlds 2 and 3): swamp = overturned barge hulls / covered reed wagons; ruins = a fallen clock-tower
// shaft (its clock face toward the runner) / a clockwork brass tram
function buildV6Block(th, mover, L) {
  const m = new MB(), H = BLOCK_H;
  if (th === 1 && !mover) {
    segs(L - 0.1, 7.5, (zc, l, i) => {
      const z = zc - 0.05, hl = l - 0.45, zf = z + hl / 2;
      m.box(SW.plank2, 0, H / 2, z, 2.16, H - 0.05, hl);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 6; k++) { const y = 0.32 + k * 0.52; m.box((k + i) & 1 ? SW.plank : SW.plank2, s * 1.1, y, z, 0.06, 0.5, hl - 0.08, 0, 0, s * 0.04); m.box(SW.plankD, s * 1.125, y + 0.26, z, 0.035, 0.06, hl - 0.08); }
        m.box(0x4a6a3a, s * 1.13, 0.22, z, 0.04, 0.44, hl - 0.1).sph(SW.slime, s * 1.12, 0.5, z + 0.8, 0.06, 0.2, 0.9);
        for (let k = 0; k < Math.floor(hl / 1.1); k++) m.sph(SW.bone2, s * 1.14, 0.2 + hash(k * 7 + i) * 0.5, z - hl / 2 + 0.5 + k * 1.1, 0.04, 0.035, 0.04);
        if ((i + (s > 0 ? 1 : 0)) % 2 === 0) { const hz = z + (hash(i * 3 + s) - 0.5) * (hl - 2.5); m.box(0x1b1427, s * 1.14, 1.9, hz, 0.02, 0.9, 1.1); for (let k = 0; k < 3; k++) m.box(SW.plankD, s * 1.15, 1.9, hz - 0.35 + k * 0.35, 0.03, 0.95, 0.07); }
      }
      m.box(SW.plank, 0, H - 0.05, z, 2.0, 0.1, hl).box(SW.plankD, 0, H + 0.02, z, 0.24, 0.06, hl + 0.2);
      for (let k = 0; k < Math.floor(hl / 0.9); k++) m.box(SW.plankD, 0, H + 0.005, z - hl / 2 + 0.45 + k * 0.9, 1.9, 0.012, 0.04);
      m.sph(SW.moss, (hash(i) - 0.5) * 0.8, H, z, 0.35, 0.05, 0.6).box(0x1b1427, (hash(i * 3) - 0.5) * 1.0, H + 0.006, z + hl * 0.25, 0.4, 0.008, 0.16);
      if (i % 2 === 0) for (let k = 0; k < 3; k++) m.geo(G.ring, SW.rope, 0.6, H + 0.02 + k * 0.03, z - hl * 0.25, 0.2 - k * 0.03, 0.2 - k * 0.03, 0.5, PI / 2, 0, 0);
      for (const s of [-1, 1]) for (let k = 0; k < Math.floor(hl / 0.7); k++) m.sph(k & 1 ? SW.bone2 : 0x8a8270, s * 1.14, 0.12 + hash(k * 5 + i) * 0.12, z - hl / 2 + 0.35 + k * 0.7, 0.05, 0.04, 0.06);
      for (const s of [-1, 1]) m.box(SW.plank, s * 0.55, H / 2, zf + 0.12, 1.22, H - 0.1, 0.1, 0, s * 0.5, 0);
      m.box(SW.plankD, 0, H / 2, zf + 0.3, 0.2, H, 0.14);
      if (i === 0) { m.sph(SW.bone, 0, 2.55, zf + 0.36, 0.14, 0.12, 0.12).box(SW.bone2, 0, 2.47, zf + 0.42, 0.1, 0.06, 0.06); for (const s of [-1, 1]) m.cone(5, SW.bone2, s * 0.13, 2.68, zf + 0.34, 0.025, 0.15, 0, 0, -s * 1.0); m.cyl(5, SW.rope, 0.3, 2.0, zf + 0.33, 0.01, 0.6).gsph(0xd8ff7a, 0.3, 1.66, zf + 0.33, 0.07); }
    });
  } else if (th === 1) {
    segs(L - 0.5, 4.5, (zc, l, i) => {
      const z = zc - 0.25, wl = l - 0.3;
      m.box(SW.plankD, 0, 0.85, z, 2.1, 0.2, wl).box(SW.plank2, 0, 1.02, z, 2.28, 0.12, wl + 0.05);
      for (const s of [-1, 1]) for (const dz of [-wl * 0.3, wl * 0.3]) {
        m.geo(G.cyl16, SW.plankD, 1.06 * s, 0.62, z + dz, 0.62, 0.14, 0.62, 0, 0, PI / 2, 0, true).geo(G.cyl16, 0x2a2018, 1.08 * s, 0.62, z + dz, 0.64, 0.1, 0.64, 0, 0, PI / 2, 0, true).geo(G.cyl16, SW.plank2, 1.12 * s, 0.62, z + dz, 0.14, 0.06, 0.14, 0, 0, PI / 2, 0, true);
        for (let k = 0; k < 6; k++) { const a = k / 6 * PI; m.box(SW.plank, 1.1 * s, 0.62, z + dz, 0.06, 1.1, 0.06, a, 0, 0); }
        m.sph(SW.mud, 1.08 * s, 0.08, z + dz, 0.08, 0.1, 0.5);
      }
      for (const s of [-1, 1]) { m.box(SW.thatch, s * 1.04, 1.95, z, 0.12, 1.75, wl - 0.1, 0, 0, s * 0.04); for (let k = 0; k < 5; k++) m.box(SW.thatch2, s * 1.1, 1.2 + k * 0.38, z, 0.04, 0.04, wl - 0.12); m.box(SW.thatch2, s * 1.0, 2.95, z, 0.4, 0.18, wl, 0, 0, -s * 0.5); }
      m.box(SW.thatch2, 0, H - 0.1, z, 2.1, 0.2, wl).box(SW.thatch, 0, H - 0.18, z, 2.2, 0.1, wl + 0.1);
      for (let k = 0; k < Math.floor(wl / 0.6); k++) m.box(SW.thatch, 0, H + 0.005, z - wl / 2 + 0.3 + k * 0.6, 2.0, 0.01, 0.05);
      for (const dz of [-wl * 0.32, wl * 0.32]) m.geo(G.ring, SW.plankD, 0, 2.5, z + dz, 1.12, 0.9, 0.5, 0, 0, 0);
      m.tcyl(8, SW.reed2, 0.7, 1.35, z - wl * 0.2, 0.18, 0.55).cyl(6, SW.reed, -0.6, 1.25, z + wl * 0.1, 0.12, 0.6, PI / 2, 0.3, 0);
      m.box(SW.plank, 0, 2.0, z - wl / 2 + 0.04, 2.1, 2.0, 0.08);
      if (i === 0) { m.box(SW.plank, 0, 2.0, z + wl / 2 - 0.04, 2.1, 2.0, 0.08).wbox(0.45, 2.3, z + wl / 2 + 0.01, 0.4, 0.35, 0.02).box(0x1b1427, -0.45, 1.8, z + wl / 2 + 0.01, 0.5, 1.2, 0.02); }
    });
    m.box(SW.plankD, 0, 1.0, 0.25, 0.16, 0.12, 0.6).box(SW.plank2, 0, 1.35, -0.05, 1.6, 0.1, 0.3);
    m.cyl(6, SW.dead2, 0.85, 2.6, 0.12, 0.04, 1.2, 0.3, 0, 0).cyl(5, SW.iron, 0.85, 2.85, 0.42, 0.01, 0.3).box(SW.iron, 0.85, 2.62, 0.42, 0.16, 0.2, 0.16).gsph(0xd8ff7a, 0.85, 2.62, 0.42, 0.08);
    m.sph(SW.bone, -0.6, 2.5, 0.12, 0.16, 0.14, 0.14); for (const s of [-1, 1]) m.cone(5, SW.bone2, -0.6 + s * 0.15, 2.66, 0.1, 0.03, 0.2, 0, 0, -s * 1.0);
  } else if (!mover) {
    segs(L - 0.1, 3.0, (zc, l, i, n) => {
      const z = zc - 0.05;
      m.box((i & 1) ? CK.st2 : shade(CK.st2, 0.92), 0, H / 2, z, 2.3, H, l + 0.01);
      for (let k = 0; k < Math.floor(l / 0.75); k++) m.box(CK.st3, 0, H + 0.004, z - l / 2 + 0.375 + k * 0.75, 2.0, 0.008, 0.03);
      m.box(CK.st3, (hash(i * 13) - 0.5) * 0.6, H + 0.004, z, 0.03, 0.008, l - 0.1);
      if (hash(i * 17) < 0.6) m.box(0x1b1427, (hash(i * 19) - 0.5) * 1.2, H + 0.006, z + (hash(i * 23) - 0.5) * l * 0.5, 0.025, 0.006, 0.9, 0, (hash(i * 29) - 0.5) * 1.2, 0);
      if (hash(i * 31) < 0.5) m.sph(CK.ivy, (hash(i * 37) > 0.5 ? 1 : -1) * 0.75, H, z + (hash(i * 41) - 0.5) * l * 0.6, 0.32, 0.03, 0.5);
      for (let k = 0; k < 3; k++) m.box(CK.st3, (hash(i * 7 + k) - 0.5) * 1.6, H + 0.02, z + (hash(i * 11 + k) - 0.5) * l * 0.8, 0.09, 0.04, 0.07, 0, k, 0);
      for (const s of [-1, 1]) {
        for (let y = 0.55; y < H; y += 0.55) m.box(CK.st3, s * 1.155, y, z, 0.02, 0.03, l);
        m.box(CK.st3, s * 1.155, H / 2, z - l / 2 + 0.02, 0.02, H, 0.03);
        if (i % 2 === 0) { m.box(0x1b1427, s * 1.16, 1.6, z, 0.02, 1.1, 0.5).cyl(8, 0x1b1427, s * 1.16, 2.15, z, 0.25, 0.02, 0, 0, PI / 2).box(CK.sand, s * 1.17, 1.02, z, 0.03, 0.08, 0.66); }
        if (hash(i * 5 + (s > 0 ? 2 : 0)) < 0.35) m.sph(CK.ivy, s * 1.16, 0.9 + hash(i) * 1.5, z + 0.3, 0.06, 0.6, 0.5);
        if (hash(i * 11 + s) < 0.3) m.box(0x1b1427, s * 1.16, 1.0 + hash(i * 3) * 1.6, z - 0.4, 0.02, 0.7, 0.03, 0.6, 0, 0);
      }
      for (const s of [-1, 1]) m.box(CK.st2, s * 1.08, H + 0.04, z, 0.16, 0.08, l);
      if (i === n - 1) for (let k = 0; k < 4; k++) m.rock(1750 + k, CK.st2, (hash(k) - 0.5) * 1.8, 0, z - l / 2 - 0.3, 0.3, 0.25, 0.3);
    });
    m.box(CK.st2, 0, H / 2, 0.02, 2.34, H + 0.04, 0.08);
    m.cyl(24, CK.face, 0, 1.65, 0.1, 1.08, 0.1, PI / 2, 0, 0).geo(G.ring, CK.brass2, 0, 1.65, 0.12, 1.12, 1.12, 1.0, 0, 0, 0).cyl(24, CK.face2, 0, 1.65, 0.155, 0.62, 0.01, PI / 2, 0, 0);
    for (let k = 0; k < 12; k++) { const b = k / 12 * PI * 2; m.box(CK.iron, Math.cos(b) * 0.88, 1.65 + Math.sin(b) * 0.88, 0.16, k % 3 ? 0.05 : 0.09, 0.17, 0.02, 0, 0, b + PI / 2); }
    m.box(CK.iron, 0.05, 2.0, 0.17, 0.08, 0.72, 0.02, 0, 0, -0.15).box(CK.iron, -0.22, 1.75, 0.18, 0.06, 0.5, 0.02, 0, 0, 1.2).cyl(8, CK.brass, 0, 1.65, 0.19, 0.07, 0.03, PI / 2, 0, 0);
    m.box(0x1b1427, 0.5, 1.2, 0.16, 0.02, 0.6, 0.01, 0, 0, 0.7).glow(G.ring, CK.amber, 0, 1.65, 0.13, 1.0, 1.0, 0.3, 0, 0, 0);
    for (const s of [-1, 1]) m.box(CK.sand2, s * 1.05, H / 2, 0.08, 0.24, H, 0.14);
  } else {
    segs(L - 0.6, 4.5, (zc, l, i, n) => {
      const z = zc - 0.4, cl = l - (i < n - 1 ? 0.3 : 0);
      m.box(CK.brass2, 0, 1.75, z, 2.2, 2.3, cl, 0, 0, 0, 0.02).box(CK.iron, 0, 0.55, z, 2.08, 0.55, cl).box(CK.verd2, 0, H - 0.16, z, 2.04, 0.3, cl).box(CK.verd, 0, H - 0.31, z, 2.22, 0.06, cl);
      for (const s of [-1, 1]) {
        m.box(CK.bronze, s * 1.105, 1.0, z, 0.03, 0.12, cl).box(CK.bronze, s * 1.105, 2.55, z, 0.03, 0.12, cl);
        for (let k = 0; k < Math.floor(cl / 1.2); k++) { const wz = z - cl / 2 + 0.6 + k * 1.2; m.wbox(s * 1.11, 1.85, wz, 0.03, 0.55, 0.55); m.geo(G.ring, CK.brass, s * 1.12, 1.85, wz, 0.32, 0.32, 0.5, 0, PI / 2, 0); }
        for (let k = 0; k < Math.floor(cl / 0.3); k++) m.box(CK.brass, s * 1.11, 1.12, z - cl / 2 + 0.15 + k * 0.3, 0.02, 0.03, 0.03);
        m.cylZ(8, CK.brass, s * 1.0, 2.75, z, 0.05, cl * 0.95);
        for (const dz of [-cl * 0.3, cl * 0.3]) gearUp(m, m, s * 1.02, 0.55, z + dz, 0.5, 0, 0, CK.brass2, CK.bronze);
      }
      if (i < n - 1) m.box(0x1b1427, 0, 1.8, z - cl / 2 - 0.15, 1.7, 2.0, 0.34);
    });
    m.sphR(CK.brass2, 0, 1.75, -0.35, 1.1, 1.25, 0.9, 0, 0, 0).box(CK.iron, 0, 0.6, -0.1, 2.0, 0.6, 0.6);
    m.cyl(16, CK.face, 0, 2.15, 0.5, 0.42, 0.05, PI / 2, 0, 0).geo(G.ring, CK.brass, 0, 2.15, 0.52, 0.44, 0.44, 0.6, 0, 0, 0).box(CK.iron, 0, 2.27, 0.54, 0.04, 0.26, 0.02).box(CK.iron, 0.08, 2.15, 0.54, 0.18, 0.04, 0.02);
    m.cylZ(16, CK.iron, 0, 1.25, 0.45, 0.24, 0.16).glow(G.cyl16, 0xffe0a0, 0, 1.25, 0.54, 0.19, 0.03, 0.19, PI / 2, 0, 0);
    for (let k = 0; k < 6; k++) m.beam(CK.iron, [-0.9 + k * 0.36, 0.1, 0.55], [-0.75 + k * 0.3, 0.75, 0.1], 0.04);
    m.cyl(12, CK.iron, 0.6, H + 0.25, -0.9, 0.16, 0.5).cyl(12, CK.brass, 0.6, H + 0.52, -0.9, 0.2, 0.08);
    for (const s of [-1, 1]) m.gbox(0xffd890, s * 0.72, 1.45, 0.42, 0.18, 0.12, 0.04);
  }
  return m.done();
}
function buildBlock(th, mover, L) { return th === 1 || th === 2 ? buildV6Block(th, mover, L) : buildBlock__v5(th, mover, L); }

/* ---------- ramps: a ramp of lashed planks (swamp) / a slab of dressed stone with brass edges (ruins) ---------- */
function buildRamp(th) {
  if (th !== 1 && th !== 2) return buildRamp__v5(th);
  const m = new MB(), w = 2.2, h = BLOCK_H, len = RAMP_LEN, ang = Math.atan2(h, len), sw = th === 1;
  const g = G.box.toNonIndexed(), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) * w, y = p.getY(i), z = (p.getZ(i) - 0.5) * len; p.setXYZ(i, x, y > 0 ? Math.max(0.05, h * (-z) / len) : 0, z); }
  g.deleteAttribute('uv'); g.computeVertexNormals(); setColors(g, sw ? SW.plankD : CK.st3, 0);
  m.raw(g);
  const along = (s, y0) => [-len * s, h * s + (y0 || 0)], n = sw ? 14 : 10;
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n, [z, y] = along(s, 0.03);
    if (sw) { m.box(i % 3 ? SW.plank : SW.plank2, (hash(i) - 0.5) * 0.08, y, z, w + 0.04 - hash(i + 5) * 0.12, 0.06, len / n / Math.cos(ang) * 0.84, ang, (hash(i + 2) - 0.5) * 0.04, 0, 0.06); if (i % 4 === 1) m.sph(SW.moss, (hash(i) - 0.5) * 1.2, y + 0.03, z, 0.3, 0.03, 0.15); }
    else { m.box(i & 1 ? CK.st2 : shade(CK.st2, 0.88), 0, y, z, w * 0.98, 0.05, len / n / Math.cos(ang) * 0.94, ang, 0, 0, 0.04); m.box(CK.st3, 0, y + 0.03, z - len / n * 0.48, w * 0.96, 0.012, 0.03, ang, 0, 0); }
  }
  for (const s of [-1, 1]) {
    m.beam(sw ? SW.dead2 : CK.brass2, [s * (w / 2 + 0.04), 0.05, 0], [s * (w / 2 + 0.04), h + 0.05, -len], sw ? 0.13 : 0.08);
    if (sw) { for (let k = 0; k < 3; k++) m.cyl(6, SW.dead2, s * (w / 2 + 0.1), (h * (k + 1)) / 8, -len * ((k + 1) / 4), 0.09, (h * (k + 1)) / 4); m.box(SW.rope, s * (w / 2 + 0.06), h * 0.45, -len * 0.45, 0.05, 0.12, 0.05); }
    else { for (let k = 1; k < 4; k++) m.box(CK.st3, s * (w / 2 - 0.12), (h * k) / 8, -len * (k / 4), 0.14, (h * k) / 4, 0.14); for (let k = 0; k < 6; k++) { const [z, y] = along((k + 0.5) / 6, 0.1); m.sph(CK.brass, s * (w / 2 + 0.04), y, z, 0.05, 0.05, 0.05); } }
  }
  if (sw) mushroom(m, -0.85, 0.5, -1.3, 0.4, SW.violet, SW.toxic);
  return m.done();
}

/* ---------- the crystal core's crystal obstacles: faceted lit crystals with a dim inner core (the old glowing ones, with a pure white
   satellite crystal each, bloomed to white blobs by day and by night) ---------- */
// ASSET SLOT (crystal obstacles, world 4): NEW_OB.crystals / crystalarch / shard, built from gem()
function gem(m, x, y, z, h, w, c, tilt) {
  const t = tilt || 0;
  m.oct(c, x, y + h * 0.5, z, w, h * 0.5, w, t, x * 2, t * 0.5);
  m.oct(shade(c, 0.62), x, y + h * 0.5, z, w * 1.04, h * 0.3, w * 0.55, t, x * 2 + 0.8, t * 0.5);   // a darker facet band
  m.oct(shade(c, 0.5), x, y + h * 0.48, z, w * 0.32, h * 0.36, w * 0.32, t, x * 2, t * 0.5, true);   // the dim inner core
  if (h > 0.3) { const a = x * 5 + z * 3; for (let k = 0; k < 2; k++) { const b = a + k * 2.4, d = w * 1.1, hh = h * (0.28 + k * 0.1); m.oct(shade(c, k ? 1.18 : 0.85), x + Math.cos(b) * d, y + hh * 0.45, z + Math.sin(b) * d, w * 0.42, hh * 0.5, w * 0.42, Math.cos(b) * 0.6, 0, Math.sin(b) * 0.6); } }
}
const CRY = { cyan: 0x3ab8cc, ice: 0x6acadc, rose: 0xc8489e, violet: 0x8a52cc, rock: 0x4a3a5a, rock2: 0x3a2e48 };
NEW_OB.crystals = () => {
  const m = new MB();
  m.rock(30, CRY.rock, 0, -0.05, 0, 1.0, 0.25, 0.5, true, 0.4, CRY.rock2);
  gem(m, -0.55, 0, 0, 0.95, 0.22, CRY.cyan, -0.25); gem(m, -0.2, 0, 0.1, 1.05, 0.26, CRY.ice, 0.05); gem(m, 0.25, 0, -0.05, 0.85, 0.24, CRY.rose, 0.2);
  gem(m, 0.62, 0, 0.1, 0.7, 0.2, CRY.violet, 0.35); gem(m, 0.05, 0, 0.3, 0.5, 0.15, CRY.cyan, -0.4);
  for (let k = 0; k < 4; k++) m.rock(31 + k, CRY.rock2, -0.8 + k * 0.55, -0.02, 0.4 - (k & 1) * 0.7, 0.14, 0.08, 0.12);
  return m.done();
};
NEW_OB.crystalarch = () => {   // two crystal pillars on rock, a long crystal lintel across the lane (its underside at 1.26 m) — slide under it
  const m = new MB();
  for (const s of [-1, 1]) { m.rock(70 + s, CRY.rock, 1.12 * s, 0, 0, 0.36, 0.38, 0.4, true, 0.4, CRY.rock2); gem(m, 1.12 * s, 0.25, 0, 2.2, 0.28, s > 0 ? CRY.rose : CRY.cyan, -0.08 * s); gem(m, 1.02 * s, 0.2, 0.15, 1.2, 0.16, CRY.violet, 0.2 * s); }
  m.oct(CRY.ice, 0, 1.56, 0, 1.5, 0.3, 0.3).oct(shade(CRY.ice, 0.62), 0, 1.56, 0, 1.54, 0.16, 0.32, 0.6, 0, 0).oct(shade(CRY.cyan, 0.55), 0, 1.56, 0, 1.3, 0.08, 0.08, 0, 0, 0, true);
  m.oct(CRY.rose, 0.25, 1.92, 0.04, 0.8, 0.18, 0.18, 0, 0.3, 0.14).oct(CRY.violet, -0.55, 1.86, -0.05, 0.48, 0.14, 0.14, 0, -0.4, -0.2);
  for (const x of [-0.6, 0.0, 0.6]) m.oct(shade(CRY.ice, 0.8), x, 1.27, 0.02, 0.07, 0.07, 0.07, PI, 0, 0);   // icicle points along the underside
  return m.done();
};
NEW_OB.shard = () => {
  const m = new MB();
  gem(m, 0, 0, 0, 0.55, 0.14, CRY.cyan, 0.2); gem(m, 0.15, 0, 0.05, 0.35, 0.1, CRY.rose, -0.4); m.rock(44, CRY.rock, 0, -0.05, 0, 0.25, 0.1, 0.2);
  return m.done();
};
