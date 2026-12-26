/* ===================== V46 · EVERYTHING STANDS ON SOMETHING =====================
   No bough hangs in the air: what leans over the road is a whole tree with its trunk in the ground. The trees beside a bridge grow out of the mist
   far below and their feet are lost in it. The cliff at the bridge's end sinks into the same mist. The giants of the horizon grow in steps of whole
   pixels from one large picture and change with the land behind a veil of haze, not in a rain of dots. ===== */
const lean46 = {};
function leanTree46(th) {   // the tree of the land whose crown reaches farthest to one side: [name, does it reach left]
  if (lean46[th]) return lean46[th]; const M = LSM[th][1]; let b = null, bw = -1; for (const n in M) if (n[0] === 't') { const q = M[n], d = Math.abs(q[4] - q[2] / 2) / q[2] + q[2] / q[3] * 0.25; if (d > bw) { bw = d; b = [n, q[4] > q[2] / 2]; } } return (lean46[th] = b);
}
function bough46(th, s, z, r) {
  const L = leanTree46(th); if (!L || brg38(z) || !fldFree(z, s, 8)) return; const q = LSM[th][1][L[0]], sc = 1.05 + 0.25 * r(), w = q[2] / 72 * sc, inn = Math.max(q[4], q[2] - q[4]) / q[2] * w, x = Math.max(6.1, inn + 2.3);
  put41(th, L[0], s * x, hill38(x) - 0.04, z, sc, s > 0 ? !L[1] : L[1]);
}
(() => {   // the sky's program, patched last
  let f = skyArt.fragmentShader; const R = (a, b) => { if (!f.includes(a)) throw new Error('v46 sky ' + a); f = f.replace(a, () => b); };
  R('bool big = ls > 1.24;', 'bool big = ls > 0.90;');
  R('bool B = kM > 0.002 && g21(floor(fp.xy) + 0.5) < kM;', 'bool B = kM > 0.5; float vl46 = kM > 0.002 && kM < 0.998 ? floor((1.0 - abs(2.0 * kM - 1.0)) * 12.0 + 0.5) / 12.0 : 0.0;');
  R('hz *= hzK;', 'hz *= hzK; if (gi) hz = mix(hz, 1.0, 1.0 - smoothstep(0.0, 0.10, lt4)); hz = mix(hz, 1.0, vl46);');
  skyArt.fragmentShader = f; skyArt.needsUpdate = true;
})();
