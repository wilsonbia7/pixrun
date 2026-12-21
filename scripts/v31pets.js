/* ===== V31 · companions on the HD kit: one continuous body, muscled legs, fur, manes and real flight feathers.
   Same joints and names as before (lf/rf/lh/rh with userData.low, head, skull, tail; wings with userData.out), so every gait fits. */
function qBuild(id) {
  const Q = QSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), L = Q.len, py = Q.py, rc = Q.rc, w = Q.w, R = { g, body, legs: [], kind: 'quad', q2: id, Q, h: py };
  const yb = py + rc * 0.35;
  // the coat: pale underneath, a darker saddle, a little mottling; spots on the leopard
  const coat = (t, a, x, y, z) => {
    let c = mixC(Q.coat, Q.belly, clamp((yb - rc * 0.2 - y) / (rc * 0.35), 0, 1));
    c = mixC(c, Q.coat2, clamp((y - yb - rc * 0.5) / (rc * 0.4), 0, 1) * 0.85);
    if (Q.spots && y > yb - rc * 0.35 && vn3(x * 38, y * 38, z * 38) > 0.66) c = Q.spots;
    return mixC(c, Q.coat2, clamp((vn3(x * 14 + 5, y * 14, z * 14) - 0.55) * 1.4, 0, 0.5));
  };
  const furry = Q.head === 'wolf' || Q.head === 'fox' || Q.head === 'bear';
  body.add(qPart((m) => {
    const tuck = Q.head === 'bear' ? 1.0 : Q.gait === 'gallop' ? 0.9 : 0.76;
    m.tube(coat, [[0, yb - rc * 0.05, -L * 0.66], [0, yb, -L * 0.45], [0, yb + rc * 0.08, -L * 0.12], [0, yb + rc * (1 - tuck) * 0.45, L * 0.12], [0, yb + rc * 0.04, L * 0.4], [0, yb + rc * 0.1, L * 0.62]],
      [w * 0.62, w * 1.12, w * 0.98, w * 0.98 * tuck, w * 1.05, w * 0.45], { seg: 28, sub: 6, flatK: rc / w, n: [1, 0, 0], grain: 0.22, spec: 0.06 });
    if (Q.hump) m.blob(Q.coat2, 0, yb + rc * 0.62, -L * 0.34, w * 0.72, rc * 0.58, rc * 0.8, { det: 3, amp: 0.05 });
    if (furry) {
      m.fur([Q.belly, Q.belly, Q.coat], 0, yb - rc * 0.05, -L * 0.47, w * 1.05, rc * 0.98, rc * 0.85, { n: 150, len: rc * 0.42, w: 0.011, seed: 3, out: 0.06, comb: [0, -0.7, 0.6], filter: (x, y, z) => z < 0.2 && y < 0.35 });
      m.fur([Q.coat, Q.coat2], 0, yb + rc * 0.1, -L * 0.1, w * 0.98, rc * 0.92, L * 0.42, { n: 150, len: rc * 0.34, w: 0.009, seed: 9, out: 0.04, comb: [0, -0.2, 1], filter: (x, y) => y > 0.15 });
    }
    if (Q.tail === 'deer') m.blob(0xfdfaf2, 0, yb + rc * 0.2, L * 0.56, w * 0.6, rc * 0.62, rc * 0.34, { det: 2, amp: 0.06 });
  }));
  const nk = QJ(body, 0, yb + rc * 0.55, -L * 0.5 - rc * 0.2); R.head = nk;
  const dy = Math.sin(Q.nA), dz = -Math.cos(Q.nA);
  nk.add(qPart((m) => {
    m.tube((t, a, x, y, z) => mixC(Q.coat, Q.belly, clamp(-(y - dy * Q.nL * t) / (w * 0.4) - 0.2, 0, 1)),
      [[0, -dy * w * 0.7, -dz * w * 0.7], [0, dy * Q.nL * 0.45, dz * Q.nL * 0.45], [0, dy * (Q.nL + 0.025), dz * (Q.nL + 0.025)]], [w * 0.95, w * 0.66, w * 0.56], { seg: 20, sub: 6, grain: 0.2, spec: 0.06 });
    if (furry) m.fur([Q.belly, Q.coat], 0, dy * Q.nL * 0.35, dz * Q.nL * 0.35, w * 0.9, w * 0.95, w * 0.9, { n: 100, len: w * 0.45, w: 0.01, seed: 5, out: 0.06, comb: [0, -0.6, 0.7] });
    if (Q.mane) for (let i = 0; i < 16; i++) {
      const u = i / 15, p = [(i & 1 ? 0.008 : -0.008), dy * Q.nL * u + w * 0.56, dz * Q.nL * u + 0.025], s = i & 1 ? 1 : -1;
      hdLock(m, i % 3 ? Q.mane : 0x4a3020, [p, [s * w * 0.55, p[1] + 0.012, p[2] + 0.025], [s * w * 0.8, p[1] - 0.055, p[2] + 0.05], [s * w * 0.72, p[1] - 0.115, p[2] + 0.07]], 0.011, 6);
    }
  }));
  const hd = QJ(nk, 0, dy * Q.nL + 0.02, dz * Q.nL - 0.02); R.skull = hd;
  hd.add(qPart((m) => qHead(m, Q)));
  const a = py * 0.48, pawH = Q.paw ? 0.022 : 0.03, b = py - a - pawH, thin = Q.gait === 'gallop';
  for (const [n, sx, sz, front] of [['lf', -1, -1, 1], ['rf', 1, -1, 1], ['lh', -1, 1, 0], ['rh', 1, 1, 0]]) {
    const up = QJ(body, sx * w * 0.62, py, sz * L * 0.42); up.userData.front = front;
    up.add(qPart((m) => {
      if (front) m.tube(Q.coat, [[-sx * w * 0.14, a * 0.22, 0], [0, -a * 0.28, 0.008], [0, -a * 0.66, -0.004], [0, -a - 0.008, 0]], [w * 0.4, w * 0.36, w * 0.21, w * 0.17], { seg: 14, sub: 5, grain: 0.2 });
      else m.tube(Q.coat, [[-sx * w * 0.16, a * 0.2, -0.01], [0, -a * 0.28, 0.0], [0, -a * 0.62, 0.036], [0, -a - 0.008, 0.016]], [w * 0.54, w * 0.45, w * 0.22, w * 0.17], { seg: 14, sub: 5, grain: 0.2 });
    }));
    const lo = QJ(up, 0, -a, front ? 0 : 0.015); up.userData.low = lo;
    lo.add(qPart((m) => {
      const sock = Q.sock && n !== 'rh' ? Q.sock : null;
      m.tube((t) => (sock && t > 0.55 ? sock : mixC(Q.coat, Q.leg, clamp(t * 1.8, 0, 1))), [[0, 0.012, 0], [0, -b * 0.4, 0.006], [0, -b * 0.82, -0.002], [0, -b - 0.004, -0.008]],
        [w * 0.19, w * (thin ? 0.12 : 0.16), w * (thin ? 0.11 : 0.15), w * (thin ? 0.15 : 0.18)], { seg: 12, sub: 5, grain: 0.16 });
      if (Q.paw) {
        m.blob(Q.foot, 0, -b - pawH * 0.35, -w * 0.08, w * 0.25, pawH * 1.15, w * 0.32, { det: 2, amp: 0.02 });
        for (const q of [-1.5, -0.5, 0.5, 1.5]) { m.blob(Q.foot, q * w * 0.095, -b - pawH * 0.55, -w * 0.32, w * 0.065, pawH * 0.7, w * 0.1, { det: 1, amp: 0 }); m.horn(0x2a2220, [[q * w * 0.095, -b - pawH * 0.55, -w * 0.4], [q * w * 0.1, -b - pawH * 0.9, -w * 0.47]], w * 0.022); }
      } else m.loft(Q.foot, [[-b - pawH, w * 0.2, w * 0.23, 0, -0.012], [-b - pawH * 0.4, w * 0.18, w * 0.2, 0, -0.009], [-b + 0.008, w * 0.15, w * 0.16, 0, -0.006]], { seg: 16, sub: 3, spec: 0.35 });
    }));
    R[n] = up; R.legs.push(up);
  }
  const tl = QJ(body, 0, yb + rc * 0.45, L * 0.5 + rc * 0.45); R.tail = tl;
  tl.add(qPart((m) => {
    const c = Q.coat;
    if (Q.tail === 'wolf' || Q.tail === 'fox') {
      const fx = Q.tail === 'fox', P = fx ? [[0, 0, -0.03], [0, -0.05, 0.09], [0, -0.06, 0.19], [0, -0.02, 0.3]] : [[0, 0, -0.03], [0, -0.07, 0.07], [0, -0.14, 0.14], [0, -0.19, 0.2]];
      const col = (t) => (fx ? (t > 0.76 ? 0xf6f0e6 : c) : t > 0.8 ? 0x2a2622 : t > 0.5 ? Q.coat2 : c);
      m.tube(col, P, fx ? [0.028, 0.062, 0.068, 0.012] : [0.028, 0.052, 0.046, 0.012], { seg: 16, sub: 7, grain: 0.35 });
      for (let i = 0; i < 50; i++) {
        const u = hash(i * 11 + 2), k = Math.min(P.length - 2, Math.floor(u * 3)), f = u * 3 - k, an = hash(i * 17) * PI * 2, r = 0.042;
        const p = [lerp(P[k][0], P[k + 1][0], f) + Math.cos(an) * r, lerp(P[k][1], P[k + 1][1], f) + Math.sin(an) * r, lerp(P[k][2], P[k + 1][2], f)];
        m.tube(col(u), [p, [p[0] * 1.15, p[1] - 0.012, p[2] + 0.045], [p[0] * 1.05, p[1] - 0.03, p[2] + 0.085]], [0.011, 0.007, 0.001], { seg: 4, sub: 2, grain: 0.3 });
      }
    } else if (Q.tail === 'cat') m.tube((t, a, x, y, z) => (Math.sin(t * 34) > 0.45 ? Q.spots : c), [[0, 0, -0.03], [0, -0.1, 0.08], [0, -0.13, 0.19], [0, -0.05, 0.3], [0, 0.04, 0.34]], [0.032, 0.03, 0.028, 0.028, 0.022], { seg: 14, sub: 7 });
    else if (Q.tail === 'deer') m.tube((t, a, x, y, z) => (z > 0.02 ? 0xfdfaf2 : c), [[0, -0.01, -0.02], [0, 0.015, 0.035], [0, 0.055, 0.055]], [0.022, 0.028, 0.006], { seg: 12, sub: 5 });
    else if (Q.tail === 'horse') for (let i = 0; i < 22; i++) {
      const x = (hash(i * 7) - 0.5) * 0.07, z = (hash(i * 13) - 0.5) * 0.04;
      hdLock(m, i % 4 ? Q.mane : 0x5a3a24, [[x * 0.2, 0, -0.02], [x * 0.7, 0.0, 0.07 + z], [x, -0.09, 0.12 + z], [x * 1.3, -0.24 - hash(i * 3) * 0.05, 0.11 + z]], 0.01, 5);
    } else m.blob(c, 0, 0, 0.015, 0.03, 0.03, 0.036, { det: 2, amp: 0.12 });
  }));
  noCull(g);
  return R;
}
function bBuild(id, size) {
  const B = BSP[id], g = new THREE.Group(), body = QJ(g, 0, 0, 0), M = { g, body, wings: [], kind: 'bird', b2: id };
  body.scale.setScalar(size || 1);
  body.add(qPart((m) => {
    const plum = (t, a, x, y, z) => {
      let c = mixC(B.body, B.belly, clamp((-0.012 - y) / 0.03, 0, 1));
      c = mixC(c, B.back, clamp((y - 0.04) / 0.035, 0, 1));
      if (B.bar && y < -0.02 && Math.sin(z * 190 + Math.abs(x) * 60) > 0.55) c = B.bar;
      return c;
    };
    m.tube(plum, [[0, 0.04, -0.15], [0, 0.0, -0.09], [0, -0.008, 0.0], [0, 0.005, 0.1], [0, 0.02, 0.19]], [0.048, 0.098, 0.102, 0.066, 0.02], { seg: 26, sub: 6, n: [1, 0, 0], flatK: 0.94, spec: B.sheen ? 0.45 : 0.12, grain: 0.2 });
    const tw = B.wedge ? 0.075 : 0.055;
    for (let i = -3; i <= 3; i++) v31Feather(m, B.wing, B.tip, [i * 0.011, 0.018, 0.13], [i * tw * 0.42, 0.012 - Math.abs(i) * 0.002, 0.3 + (B.wedge ? 0.05 - Math.abs(i) * 0.016 : 0)], 0.028, [1, 0, -i * 0.12], 0.006, 0.2);
    let hy = 0.07, hz = -0.15;
    if (B.neck) {
      m.tube(B.body, [[0, 0.0, -0.1], [0, 0.08, -0.18], [0, 0.2, -0.18], [0, 0.31, -0.13], [0, 0.385, -0.15], [0, 0.395, -0.19]], [0.058, 0.04, 0.028, 0.025, 0.03, 0.034], { seg: 18, sub: 7, grain: 0.06 });
      hy = 0.39; hz = -0.19;
    }
    const hr = B.owl ? 0.088 : B.neck ? 0.044 : 0.064;
    m.blob(B.body, 0, hy, hz, hr, hr * (B.owl ? 0.95 : 0.92), hr * 1.04, { det: 3, amp: B.owl ? 0.045 : 0.015, freq: 5 });
    if (B.owl) {
      for (const q of [-1, 1]) {
        m.sphR(B.belly, q * 0.036, hy - 0.005, hz - 0.066, 0.042, 0.047, 0.022, 0, q * 0.25, 0);
        m.geo(G.ring, B.back, q * 0.037, hy - 0.004, hz - 0.083, 0.042, 0.047, 0.035, 0, q * 0.25, 0, 0, true);
        m.sph(0x14100e, q * 0.034, hy, hz - 0.085, 0.022, 0.022, 0.008); m.sph(B.eye, q * 0.034, hy, hz - 0.09, 0.018, 0.018, 0.006); m.sph(0x0a0806, q * 0.034, hy, hz - 0.095, 0.009, 0.009, 0.004); m.gsph(0xffffff, q * 0.034 + 0.005, hy + 0.006, hz - 0.099, 0.0028);
        for (let k = 0; k < 3; k++) v31Feather(m, B.back, B.tip, [q * (0.046 + k * 0.01), hy + 0.055, hz - 0.01 + k * 0.012], [q * (0.066 + k * 0.016), hy + 0.135 - k * 0.022, hz + 0.01 + k * 0.016], 0.013, [1, 0, q], 0.004, 0.1);
      }
      m.horn(B.beak, [[0, hy - 0.022, hz - 0.082], [0, hy - 0.038, hz - 0.102], [0, hy - 0.06, hz - 0.09]], 0.014);
    } else {
      const bl = B.neck ? 0.075 : B.thick ? 0.08 : 0.055, br = B.thick ? 0.024 : B.neck ? 0.018 : 0.022, z0 = hz - hr * 0.82;
      m.tube(B.beak, [[0, hy - 0.004, z0], [0, hy - 0.006, z0 - bl * 0.55], [0, hy - (B.neck ? 0.02 : 0.034), z0 - bl]], [br, br * 0.72, 0.003], { seg: 12, sub: 6, spec: 0.5 });
      m.tube(shade(B.beak, 0.7), [[0, hy - 0.02, z0 + 0.008], [0, hy - 0.022, z0 - bl * 0.62]], [br * 0.62, 0.003], { seg: 8, sub: 3, spec: 0.4 });
      if (B.knob) m.blob(B.knob, 0, hy + 0.01, z0 - 0.002, 0.016, 0.017, 0.016, { det: 2, amp: 0 });
      if (B.cere) m.blob(B.cere, 0, hy, z0 + 0.002, 0.022, 0.019, 0.016, { det: 2, amp: 0 });
      for (const q of [-1, 1]) {
        m.sph(B.cere || B.back, q * hr * 0.72, hy + 0.012, hz - hr * 0.55, 0.015, 0.015, 0.012); m.sph(B.eye, q * hr * 0.78, hy + 0.012, hz - hr * 0.62, 0.011, 0.012, 0.009); m.sph(0x06050a, q * hr * 0.82, hy + 0.012, hz - hr * 0.7, 0.007, 0.008, 0.006); m.gsph(0xffffff, q * hr * 0.86, hy + 0.017, hz - hr * 0.8, 0.0026);
        if (B.mous) m.tube(0x2a1a12, [[q * hr * 0.76, hy - 0.006, hz - hr * 0.6], [q * hr * 0.82, hy - 0.04, hz - hr * 0.4]], [0.008, 0.002], { seg: 6, sub: 3 });
      }
    }
    for (const q of [-1, 1]) for (let k = -1; k <= 1; k++) m.horn(B.owl ? B.belly : 0x8a6a2a, [[q * 0.035, -0.085, 0.03], [q * 0.035 + k * 0.014, -0.105, 0.0], [q * 0.035 + k * 0.018, -0.102, -0.022]], 0.008);
  }));
  for (const q of [-1, 1]) {
    const w = QJ(body, 0.08 * q, 0.04, -0.03);
    w.add(qPart((m) => {
      m.tube(B.wing, [[-0.02 * q, 0, 0], [0.1 * q, 0.006, -0.022], [0.23 * q, 0, -0.02]], [0.034, 0.025, 0.016], { seg: 12, sub: 5, n: [0, 0, 1], flatK: 0.55, grain: 0.2 });
      for (let i = 0; i < 9; i++) { const u = i / 8; v31Feather(m, i & 1 ? B.back : B.wing, B.tip, [q * (0.01 + u * 0.22), -0.004 - (i & 1) * 0.003, -0.012], [q * (0.015 + u * 0.245), -0.01, 0.11 + Math.sin(u * PI) * 0.018], 0.024, [1, 0, 0], 0.006, B.sheen ? 0.45 : 0.15); }
      for (let i = 0; i < 7; i++) { const u = i / 6; v31Feather(m, B.back, B.wing, [q * (0.01 + u * 0.21), 0.012, -0.024], [q * (0.015 + u * 0.23), 0.008, 0.045], 0.022, [1, 0, 0], 0.008, 0.15); }
    }));
    const o = QJ(w, 0.22 * q, 0, 0); w.userData.out = o;
    o.add(qPart((m) => {
      m.tube(B.wing, [[-0.015 * q, 0, -0.02], [0.07 * q, 0.004, -0.024], [0.13 * q, 0, -0.008]], [0.016, 0.012, 0.005], { seg: 10, sub: 4, n: [0, 0, 1], flatK: 0.6 });
      for (let i = 0; i < 7; i++) v31Feather(m, i < 3 ? B.wing : B.back, B.tip, [q * (0.0 + i * 0.012), -0.002 - i * 0.0012, -0.018 + i * 0.008], [q * (0.25 - i * 0.026), -0.004, -0.044 + i * 0.026], 0.016, [-q * 0.3, 0, 1], 0.005, B.sheen ? 0.45 : 0.15);
    }));
    M.wings.push(w);
  }
  noCull(g);
  return M;
}
