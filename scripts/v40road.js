/* ===================== V40 · THE LAND PASSES BY =====================
   The giants of the horizon are places, not a picture: each one rises far away, grows as the runner nears it, slides past on its own side and the
   next one is already coming. The road winds and dips by a plan of its own (only in the picture: lanes and hits know nothing of it), and the
   roadside changes its character every 110 m, laid anew every run. */
const LM40 = { step: 300, len: 480, d0: -180, s0: 0.34 };
const rs40 = () => (typeof RUN8 === 'object' && RUN8.seed ? RUN8.seed % 9973 : 0);
function lm40(i) { const h = hash(i * 17 + rs40() * 3 + 5), f = (i + rs40()) & 1; return { z: i * LM40.step + LM40.d0, side: i & 1 ? 1 : -1, mir: h < 0.5 ? 1 : 0, pic: f, k: 0.86 + 0.3 * hash(i * 29 + rs40()) }; }   // the two giants take turns, each time from its other side
function lmSet40(v, i) {
  const L = lm40(i), t = (dist - L.z) / LM40.len; if (t < 0 || t >= 1) { v.set(0, 0, 0, 0); return; }
  const n = 1 / (1 - 0.82 * t), sl = smooth(clamp((t - 0.7) / 0.3, 0, 1)), S = H / 780, x = L.side * (20 * n + 440 * sl * sl) - (FG.on ? 0 : curve * 52000);
  v.set(LM40.s0 * n * L.k * smooth(clamp(t / 0.05, 0, 1) * 0.5 + 0.5) * S, x * S, L.mir + 2 * L.pic, t);
}
const lmA40 = { value: new THREE.Vector4() }, lmB40 = { value: new THREE.Vector4() };
const ck40 = { value: new THREE.Vector4() };   // the clouds: how far they have gone, and how high each bank stands here
Object.assign(skyArt.uniforms, { lA: lmA40, lB: lmB40, ck: ck40 });
const _sky38__v40 = sky38;
sky38 = (a, b, k) => { if (FG.on) U.uBend.value = 0.0003;   /* a fight stands on level ground */ const i = Math.floor((dist - LM40.d0) / LM40.step); lmSet40(lmA40.value, i); lmSet40(lmB40.value, i - 1); const r = rs40(); ck40.value.set((dist * 0.14 + r * 137) % 1024, 16 * Math.sin(dist / 310 + r), 34 * Math.sin(dist / 430 + r * 1.3 + 1), 74 * Math.sin(dist / 520 + r * 0.7 + 2) + 30); return _sky38__v40(a, b, k); };
// ---- the road's own line: long bends, short ones, straights between; away from a giant as he goes by
function bend40(d) {
  const s = rs40() * 0.37, a = Math.sin(d / 71 + s) * 0.55 + Math.sin(d / 37 + s * 1.7 + 1.3) * 0.45, q = Math.sign(a) * smooth(clamp((Math.abs(a) - 0.16) / 0.62, 0, 1)) * 0.0018; let e = 0;
  const i = Math.floor((d - LM40.d0) / LM40.step); for (let j = i - 1; j <= i; j++) { const L = lm40(j), t = (d - L.z) / LM40.len; if (t > 0.6 && t < 1) e -= L.side * Math.sin((t - 0.6) / 0.4 * PI) * 0.0011; }
  return clamp(q * smooth(clamp(d / 60, 0, 1)) + e, -0.0022, 0.0022);
}
const dip40 = (d) => 0.0003 + 0.00026 * Math.sin(d / 58 + rs40()) * smooth(clamp(d / 80, 0, 1));   // over a rise, into a hollow
updateCurve = function (dt, v) {
  curveTimer -= dt; const calm = curveTimer > 0 && curveTarget === 0 && curveTimer < 90, on = STATE === 'run' && !FG.on && !REALM.on;
  curve = lerp(curve, on && !calm ? bend40(dist) : 0, damp(calm ? 1.6 : 1.1, dt)); U.uCurve.value = curve; U.uBend.value = lerp(U.uBend.value, on ? dip40(dist) : 0.0003, damp(1.2, dt)); skPan += curve * v * dt * 0.55;
  if (curveTimer <= 0) curveTarget = 1;
};
// ---- the roadside: five characters, never the same twice running, each with its own few trees and stones
const ST40 = [   // [trees near, trees far, middle, small, how close, size]
  { n: 'cadde', t: 1.7, f: 0.5, m: 0.35, s: 0.8, x: -3.2, z: 1.5 }, { n: 'açıklık', t: 0.12, f: 0.4, m: 0.3, s: 1.5, x: 4, z: 0.9 }, { n: 'yıkıntı', t: 0.4, f: 0.8, m: 2.3, s: 0.6, x: 0, z: 1.12 },
  { n: 'çalılık', t: 0.7, f: 1.4, m: 0.8, s: 1.25, x: 0, z: 0.85 }, { n: 'koru', t: 1.3, f: 1.5, m: 0.6, s: 0.55, x: -1, z: 1.2 }];
function st40(z) { const i = Math.floor(Math.max(0, z) / 110), h = (j) => Math.floor(hash(j * 13 + rs40() * 7 + 3) * 4); let a = 0; for (let j = Math.max(0, i - 6); j <= i; j++) a = (a + 1 + h(j)) % 5; return { q: ST40[a], i }; }
function pick40(K, i, r, n) { if (K.length <= n) return K[Math.floor(r() * K.length)]; const o = Math.floor(hash(i * 41 + K.length + rs40()) * K.length); return K[(o + Math.floor(r() * n) * (K.length % 2 ? 2 : 1)) % K.length]; }
