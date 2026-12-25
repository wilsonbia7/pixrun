/* ===================== V41 · DEPTH =====================
   Three layers between the runner and the horizon. SPAN: the land builds over the road (aqueduct, hanging bridge, rock tunnel); it comes, passes overhead and the
   light goes down under it. BOUGH: branches, ropes and banners slip past the upper corners, close to the eye, never over the road. SHADE: the boss of the land
   stands behind the hills from the first step, a small shape that grows until his gate.
   ASSET SLOT (depth): art/v38/land41.py o1 o2 (spans), f1 f2 (boughs) ===== */
const DP41 = { sp: [], k1: -1, dark: 0, box: null, mk: null };
function span41(z) {   // is there a span near z? (story lands and free ones alike, off fights, gates, bridges and caves)
  return !(gateNear(z) || gateNear(z + 24) || inCave(z, 30) || GZ.open && z > GZ.zC0 - 30 && z < GZ.zC1 + 30 || brg38(z) || brg38(z + 14) || brg38(z - 14) || evClear(z, 1) || evClear(z, -1));
}
function put41(th, n, x, y, z, sc, mir) { const M = LSM[th][1]; if (!M[n]) return false; fldPut(th, n, x, y, z, sc, mir); return true; }
function dep41(c) {   // a 20 m stretch of road: what hangs over it
  const z0 = c * FLD.CH, r = mulberry32(c * 6271 + rs40() * 13 + 7), th = propTheme38(z0 + 8, 0.5), K = LSM[th][1];
  const slot = Math.floor(z0 / 260), at = Math.floor((slot * 260 + 60 + hash(slot * 71 + rs40()) * 130) / FLD.CH);
  if (c === at && z0 > 90 && K.o1 && span41(z0 + 8)) {
    const n = hash(slot * 37 + rs40() * 3) < 0.5 ? 'o1' : 'o2', m = hash(slot * 91 + rs40()) < 0.34 ? 3 : 1;   // one by itself, or three in a row: a tunnel
    for (const s of [-1, 1]) fldClear(s, z0 + 1, z0 + 15 + (m - 1) * 6.5, 12);   // first the room, then the span: it stands at x = 0 and would be swept away with the rest
    for (let i = 0; i < m; i++) { const z = z0 + 8 + i * 6.5; put41(th, m > 1 && i === 1 ? (n === 'o1' ? 'o2' : 'o1') : n, 0, -0.05, z, m > 1 ? 1.02 : 1.06, i & 1 ? 1 : 0); }
    DP41.sp.push([z0 + 8, z0 + 8 + (m - 1) * 6.5, m > 1 || K[n][2] > 580 ? 1 : 0.5]); if (DP41.sp.length > 12) DP41.sp.shift(); return;
  }
  if (!K.f1 || z0 < 40 || inCave(z0, 12) || gateNear(z0)) return;
  if (r() < 0.36) { const s = r() < 0.5 ? -1 : 1, n = r() < 0.5 ? 'f1' : 'f2', sc = 0.95 + 0.4 * r(); put41(th, n, s * (3.7 + 0.9 * r()), 5.1 + 0.7 * r(), z0 + 20 * r(), sc, s < 0); }   // its trunk is outside, its tip leans in
}
const fldChunk__v40 = fldChunk;
fldChunk = (c) => { fldChunk__v40(c); if (!stOn() || STATE !== 'menu') dep41(c); };
const fldReset__v40 = fldReset;
fldReset = (z) => { DP41.sp.length = 0; fldReset__v40(z); };
function dark41() {   // 0 … 1: how far he is under a roof
  let k = 0; if (STATE === 'run' || STATE === 'pause' || STATE === 'dying') for (const [a, b, w] of DP41.sp) { const d = dist + 1.5; k = Math.max(k, w * smooth(clamp((d - a + 5) / 4.5, 0, 1)) * smooth(clamp((b + 5 - d) / 4.5, 0, 1))); } return k;
}
// ---- the boss behind the hills
const SHD41 = { tex: {}, k: null, u: { value: new THREE.Vector4() }, t: { value: BLANK38 }, f: 0 };
function shdTex41(k) {   // his portrait cut down to a shape of four tones; what burns in it keeps burning
  if (SHD41.tex[k]) return SHD41.tex[k]; const im = bossImg(k); if (!im) return null; const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n);
  const d = g.getImageData(0, 0, n, n), q = d.data; for (let i = 0; i < q.length; i += 4) { const a = q[i + 3] > 120, mx = Math.max(q[i], q[i + 1], q[i + 2]), mn = Math.min(q[i], q[i + 1], q[i + 2]), l = (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) / 255; q[i] = Math.floor(clamp(l * 1.3, 0, 0.99) * 4) * 64 + 20; q[i + 1] = a && mx > 225 && mx - mn > 110 ? 255 : 0; q[i + 2] = 0; q[i + 3] = a ? 255 : 0; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = false; t.magFilter = t.minFilter = THREE.NearestFilter; return SHD41.tex[k] = t;
}
function road41() {   // [the boss ahead, how far of the way to him is done]
  if (MEY.on || STATE === 'menu') return null; if (stOn()) return STORY.part < 0 ? null : [stBoss(STORY.ch), clamp((STORY.part + clamp((dist - STP.zs) / Math.max(1, (STP.ze || STP.zs + 560) - STP.zs), 0, 1)) / (STP_N + 1), 0, 1)];
  const w = Math.floor(Math.max(0, dist) / WORLD_LEN), k = glNext(); return k ? [k, clamp((dist - w * WORLD_LEN) / lndBs(w), 0, 1)] : null;
}
function shade41() {
  const q = !FG.on && !REALM.on && road41(), S = AH / 780, on = q && shdTex41(q[0]); if (on && SHD41.k !== q[0] && SHD41.f <= 0.01) { SHD41.k = q[0]; SHD41.t.value = SHD41.tex[q[0]]; }
  SHD41.f = clamp(SHD41.f + ((on && SHD41.k === q[0] ? 1 : 0) - SHD41.f) * Math.min(1, (frameDt || 0.016) * 1.4), 0, 1); if (!q || SHD41.f < 0.01) { SHD41.u.value.set(0, 0, 0, 0); return; }
  const k = q[1], s = (0.62 + 0.95 * k * k) * S * 1.33, br = Math.sin(time * 0.7); SHD41.u.value.set(s, (hash(rs40() + 3) < 0.5 ? -1 : 1) * (82 - 58 * k) * S - curve * 40000 * S, (-9 - 60 * (1 - SHD41.f) + 1.5 * br) * S, k);
}
(() => {
  let f = skyArt.fragmentShader; const a = '          float fj = float(j), y = floor(py - (j == 0 ? fY.x'; if (!f.includes(a)) throw new Error('v41 shade');
  f = f.replace(a, `          if (j == 1 && lC.x > 0.01) {
            vec2 sp = floor((vec2(fp.x - cx - lC.y, py - fY.x - lC.z)) / lC.x + vec2(64.0, 0.5));
            if (sp.x >= 0.0 && sp.x < 128.0 && sp.y >= 0.0 && sp.y < 128.0) { vec4 s4 = texture2D(tSh, (vec2(sp.x, 127.0 - sp.y) + 0.5) / 128.0);
              if (s4.a > 0.5) { float hz4 = mix(0.50, 0.18, lC.w) + 0.34 * (1.0 - smoothstep(0.0, 60.0, sp.y)); vec3 bk = skyHor * vec3(0.30, 0.25, 0.38) * (0.75 + 0.55 * s4.r); col = mix(bk, skyHor, clamp(hz4, 0.0, 0.94)); gA *= 0.1;
                if (s4.g > 0.5) { float bl = step(0.06, fract(time * 0.23)); col = mix(col, vec3(1.0, 0.72, 0.32), bl * (0.45 + 0.5 * lC.w)); gA = max(gA, 0.5 * bl * lC.w); } } }
          }
` + a).replace('uniform vec3 liC;', 'uniform vec3 liC; uniform sampler2D tSh; uniform vec4 lC;');
  skyArt.fragmentShader = f; Object.assign(skyArt.uniforms, { tSh: SHD41.t, lC: SHD41.u }); skyArt.needsUpdate = true;
})();
