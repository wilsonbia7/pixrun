/* ===== V34 · the chaser: a beast of the land it runs in (art/chase.py), galloping at the runner's heels, arms clawing by turns.
   When it catches the runner it throws both arms over them. The Shadow keeps its smoke, now with a body inside it. ===== */
const CHB = {};
const CH_TR = [null, [0x4a5a2a, 0.08, -8, 0], [0xffb040, 0.045, -9, 1], [0xc8a8ff, 0.055, -5, 1], [0xff8a2a, 0.06, 3, 1], [0x3a2650, 0.1, 1, 0], [0xf4fbff, 0.07, -3, 0], [0xe8c088, 0.08, 1.5, 0], [0xffe9a8, 0.05, 0.6, 1]];
function chBeast(v) {
  if (CHB[v]) return CHB[v];
  const root = new THREE.Group(), b = makeModel(cached('ch' + v + 'b'), true), hd = new THREE.Group(), hm = makeModel(cached('ch' + v + 'h'), true), arm = [];
  hd.position.set(0, 1.07, -0.72); hd.add(hm); root.add(b, hd);
  for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * 0.62, 1.06, -0.3); g.scale.x = s; g.add(makeModel(cached('ch' + v + 'a'), true)); root.add(g); arm.push(g); }
  root.rotation.order = 'YXZ'; root.visible = false; scene.add(root); return (CHB[v] = { root, hd, arm });
}
// the Shadow's smoke: small puffs torn off its back and shoulders, thin enough to see the body
function chSmoke(vis, on) {
  glMesh.visible = on; glEyes.visible = false; if (!on) return; if (!glMesh.userData.sm) { glMesh.userData.sm = 1; glMesh.geometry = new THREE.IcosahedronGeometry(0.62, 1); }
  const hit = STATE === 'dying' && deathReason === 'caught' ? clamp(dyingT / 0.45, 0, 1) : 0, cx = GL.x * 0.9, vs = vis * vis * (3 - 2 * vis), gr = PL.ground || 0, n = 72; _gq.identity();
  for (let i = 0; i < n; i++) { const v = GLV[i], a = hash2(i, 3), u = (time * (0.7 + a * 0.7) + hash2(i, 9)) % 1, s = (0.1 + a * 0.17) * vs * Math.sin(Math.min(1, u * 1.25) * PI) * (1 + u * 0.6), sd = v[0] < 0 ? -1 : 1; _gp.set(cx + v[0] * 0.55 + sd * (0.12 + u * 0.55) + Math.sin(time * 3 + i) * 0.06, gr + 0.25 + (v[1] + 1) * 0.42 + u * 0.75 - (1 - vs), Math.min(camera.position.z - 1.9, 2.6 + v[2] * 0.6 + u * 0.7 - hit * 1.5)); _gs.set(s, s, s * 1.25); _gm.compose(_gp, _gq, _gs); glMesh.setMatrixAt(i, _gm); const k = 0.6 + u * 0.9; _gc.setRGB(0.07 * k, 0.045 * k, 0.12 * k); glMesh.setColorAt(i, _gc); }
  glMesh.count = n; glMesh.instanceMatrix.needsUpdate = true; glMesh.instanceColor.needsUpdate = true;
}
function syncGlitch(force) {
  const v = chaserV(), vis = Math.max(force || 0, GL.vis), on = vis > 0.02 && STATE !== 'menu' && !!BLM['ch' + v + 'b'];
  for (const k in CHB) CHB[k].root.visible = false;
  if (!BLM['ch' + v + 'b']) { syncGlitch__v33(force); return; }
  if (v) { glMesh.visible = glEyes.visible = false; } else chSmoke(vis, on);
  if (!on) return;
  const R = chBeast(v), hit = STATE === 'dying' && deathReason === 'caught', L = hit ? clamp(dyingT / 0.45, 0, 1) : 0, e = L * L * (3 - 2 * L), vs = vis * vis * (3 - 2 * vis), p = time * 9.6, q = Math.sin(p), gr = PL.ground || 0;
  R.root.visible = true; R.root.position.set(GL.x * 0.9 + Math.sin(time * 1.7) * 0.12, gr - 1.25 * (1 - vs) + Math.abs(q) * 0.13 * (1 - e) + e * 0.35, 3.05 + (1 - vs) * 1.3 - e * 1.75);
  R.root.rotation.set(Math.sin(p * 2) * 0.05 + e * 0.32, clamp((PL.x - GL.x) * -0.25, -0.4, 0.4), q * 0.08 * (1 - e)); R.root.scale.setScalar(0.82 + 0.18 * vs);
  const chop = hit ? clamp((dyingT - 0.3) / 0.22, 0, 1) : 0;
  R.arm.forEach((a, i) => { const w = Math.sin(p + (i ? PI : 0)); a.rotation.set(lerp(0.2 + w * 0.72, 1.25 - chop * 1.75, e), 0, lerp(w * 0.12, 0.2, e)); });
  R.hd.rotation.set(Math.sin(p * 2 + 0.8) * 0.09 + e * 0.3, Math.sin(time * 2.3) * 0.16 * (1 - e), Math.sin(time * 1.4) * 0.08);
  const T = CH_TR[v]; if (T && STATE !== 'pause' && Math.random() < 0.75 * vs) { const s = Math.random() < 0.5 ? -1 : 1; addPart(R.root.position.x + s * rnd(0.2, 0.85), gr + rnd(0.1, 1.3), dist - R.root.position.z - rnd(-0.3, 0.9), rnd(-0.6, 0.6), rnd(0.4, 2.2), rnd(-1, 0.5), rnd(0.45, 0.8), T[0], T[1], T[2], !!T[3]); }
}
