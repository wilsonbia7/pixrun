/* ===================== V50 · THE CLEAR PICTURE =====================
   No grid of big pixels any more: everything is drawn at the screen's own resolution, light runs softly over things, edges are smooth, lines thin. The pictures
   are the full renders (art/v50/paket50.py, yer50.py), the letters of the title keep their pixels.
   One table (NET50.sub) takes the bands and the grid out of every program at the moment it is handed to the machine.
   ASSET SLOT (look 50): LSU where a picture lies in its sheet; LSM still says how large it is ===== */
const NET50 = { k: () => Math.max(1, Math.min(Math.round(cvs.width / 580), Math.round(cvs.height / 1180))), sub: [
  ['s += uLc42[i] * floor(a * 5.0 + 0.5) / 5.0;', 's += uLc42[i] * a;'],
  ['b42 = floor(l42 * 5.0 + 0.5) / 5.0;', 'b42 = l42;'],
  ['float hf42 = floor(clamp(dot(normalize(normal), normalize(vec3(-0.45, 0.55, 0.75))), 0.0, 1.0) * 3.0 + 0.5) / 3.0, hr42 = step(0.80, 1.0 - abs(normalize(normal).z));', 'float hf42 = clamp(dot(normalize(normal), normalize(vec3(-0.45, 0.55, 0.75))), 0.0, 1.0), hr42 = smoothstep(0.58, 0.98, 1.0 - abs(normalize(normal).z));'],
  ['diffuseColor.a = q38.a > 0.42 ? 1.0 : 0.0; float fw38 = length(fwidth(vMapUv)), self38 = step(q38.a, 0.84) * step(0.73, q38.a) * step(fw38, 0.006); own38 = self38 * 0.5 * step(fw38, 0.0022);', 'float a50 = q38.a * 1.25; diffuseColor.a = a50 > 0.45 ? 1.0 : 0.0; diffuseColor.rgb /= 1.0; float self38 = smoothstep(0.86, 0.98, q38.a); own38 = self38 * 0.5;'],
  ['floor(vM46 * 6.0 + 0.5) / 6.0', 'vM46'], ['v = floor(v * 7.0 + h38(floor(gl_FragCoord.xy)) * 0.8) / 7.0;', ''], ['floor(smoothstep(-13.0, -0.5, vC46) * 7.0 + 0.5) / 7.0', 'smoothstep(-13.0, -0.5, vC46)'],
  ['q = floor(w * 72.0) / 72.0;', 'q = w;'], ['floor(tn * 3.0)', '(tn * 3.0 - 0.4)'], ['vec2 p = (floor(vOP.xz * 72.0) + 0.5) / 72.0;', 'vec2 p = vOP.xz;'], ['vec2 c = floor(vOP.xy * 72.0 + 0.5) / 72.0;', 'vec2 c = vOP.xy;']] };
{ const gl = renderer.getContext(), f = gl.shaderSource.bind(gl); gl.shaderSource = (o, s) => { for (const [a, b] of NET50.sub) if (s.includes(a)) s = s.split(a).join(b); f(o, s); }; }
function APX() { return 1; }
const gfRes = (i) => { const a = Math.max(320, AW), q = [1, 1, 1, 0.85, 0.7, 0.55][i] ?? 1; return a < 600 ? Math.min(SCALE, 2) : Math.min(1, 1200 / a) * q; }, gfFor = (i) => gfRes(i) * AW / W;   // never more than 1200 dots across; a slow phone draws fewer and the last pass makes them large softly
function setupPX() {
  const w = GW < AW ? GW : AW, h = GW < AW ? GH : AH; if (PXR) PXR.dispose(); PXR = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  postMat.uniforms.res.value.set(w, h); finMat.uniforms.tPx.value = PXR.texture; finMat.uniforms.art.value.set(w, h);
}
function skySetup() { if (SKR) SKR.dispose(); const k = NET50.k(); SKR = new THREE.WebGLRenderTarget(Math.min(AW, GW), GW < AW ? GH : AH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, type: THREE.HalfFloatType }); skyMat.uniforms.tSky.value = SKR.texture; skyArt.uniforms.uSRes.value.set(AW / k, AH / k); skyArt.uniforms.uK50.value = k * SKR.width / AW; }
/* ---------- pictures ---------- */
function fldPut(th, n, x, y, z, sc, mir, F0) {
  const F = F0 || fldMesh(th), q = LSM[th][1][n]; if (!q) return; const [SZ, M] = LSU[th] || LSM[th], u = M[n], i = F.head = (F.head + 1) % F.P.count, w = q[2] / 72 * sc, h = q[3] / 72 * sc, off = (mir ? q[4] - q[2] / 2 : q[2] / 2 - q[4]) / q[2], soft = n[0] === 't' ? 0.07 : /^s/.test(n) ? 0.05 : 0;
  F.P.setXYZW(i, x, y, z, 0); F.S.setXYZW(i, w, h, off, soft * sc); F.U.setXYZW(i, (mir ? u[0] + u[2] : u[0]) / SZ[0], u[1] / SZ[1], (mir ? -u[2] : u[2]) / SZ[0], u[3] / SZ[1]); F.meta[i] = { x, z, s: x < 0 ? -1 : 1 }; F.dirty = true;
}
/* ---------- light: it turns softly from bright to dark ---------- */
{ const D = toonRamp.image.data; for (let i = 0; i < 64; i++) { const t = i / 63, s = (a, b) => smooth(clamp((t - a) / (b - a), 0, 1)); D[i] = Math.round(255 * (0.27 + 0.33 * s(0.30, 0.62) + 0.40 * s(0.52, 1.0))); } toonRamp.minFilter = toonRamp.magFilter = THREE.LinearFilter; toonRamp.needsUpdate = true; }
renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.needsUpdate = true;
/* ---------- the sky ---------- */
(() => {
  let f = skyArt.fragmentShader; const R = (a, b) => { if (!f.includes(a)) throw new Error('v50 sky ' + a); f = f.replace(a, () => b); }, cut = (a, b, w) => { const i = f.indexOf(a), k = f.indexOf(b, i); if (i < 0 || k < 0) throw new Error('v50 sky ' + a); f = f.slice(0, i) + w + f.slice(k); };
  cut('      float w = sin(uv.x * 5.0 + 1.3)', '    if (nebX > 0.0)', `      // the band of the milky way: clouds of far stars with dark dust before them
      vec2 mp = vec2(fp.x + pan * 0.12, fp.y); float w = 0.10 * sin(uv.x * 2.1 + 0.6) + 0.22 * (uv.x - 0.5), dn = vn(mp * 0.011 + 3.0) * 0.52 + vn(mp * 0.027 + 11.0) * 0.28 + vn(mp * 0.063) * 0.13 + vn(mp * 0.15 + 5.0) * 0.07, du = vn(mp * vec2(0.016, 0.022) + 40.0) * 0.6 + vn(mp * 0.052 + 21.0) * 0.4;
      float bd = (uv.y - 0.74 - w) * 4.6, band = exp(-bd * bd), nb = band * smoothstep(0.26, 0.86, dn + 0.16 * band) * (1.0 - 0.62 * smoothstep(0.52, 0.76, du) * smoothstep(0.35, 1.0, band));
      col = mix(col, vec3(0.50, 0.27, 0.70), neb * nb * 0.50); col = mix(col, vec3(0.42, 0.58, 0.95), neb * smoothstep(0.42, 0.95, nb) * 0.42);
    }
`);
  R('uniform float gf;', 'uniform float gf; uniform float uK50;'); R('fc = gl_FragCoord.xy;', 'fc = gl_FragCoord.xy / uK50;'); R('const float pxs = 1.0;', 'const float pxs = 0.6;'); R('fp = fc / pxs;', 'fp = fc;');
  R('tb = clamp((floor(tb) + smoothstep(0.90, 1.0, fract(tb))) / 18.0, 0.0, 1.0);', 'tb = clamp(tb / 18.0, 0.0, 1.0);'); R('floor(clamp(rays * exp(-sd / (sunP.z * 7.0)), 0.0, 1.0) * 7.0) / 7.0 * 0.24', 'clamp(rays * exp(-sd / (sunP.z * 7.0)), 0.0, 1.0) * 0.22'); R('floor(exp(-max(0.0, sd - sunP.z) / (sunP.z * 1.0)) * 6.0 + 0.3) / 6.0 * 0.55', 'exp(-max(0.0, sd - sunP.z) / (sunP.z * 1.0)) * 0.55'); R('floor(g * 4.0) / 4.0', 'g');
  cut('        float fj = float(j), S = uSRes.y / 780.0', '      }\n      // under the ground', `
        float fj = float(j), S = uSRes.y / 780.0, h = j == 0 ? 112.0 : j == 1 ? 184.0 : 300.0, r0 = j == 0 ? 0.0 : j == 1 ? 112.0 : 296.0, y = py - ((j == 0 ? 96.0 : j == 1 ? 176.0 : 268.0) + (j == 0 ? ck.y : j == 1 ? ck.z : ck.w)) * S, x = ck.x * 2.0 + fp.x - cx + pan * (0.3 + 0.12 * fj) + time * (1.6 + 2.2 * fj) + 1954.0 * fj + 10000.0;
        if (y < 0.5 || y >= h - 0.5) continue; vec4 q = texture2D(tC, vec2(x / 2048.0, (r0 + h - y) / 596.0)); if (q.a < 0.01) continue;
        float ne = exp(-abs(fp.x - lx) / 220.0), up = fj * 0.5, v = clamp(q.r + ne * 0.10 - 0.02, 0.0, 1.0);
        vec3 dk = mix(cl42[0], cl42[4], up), md = mix(cl42[1], cl42[5], up), lt = mix(cl42[2], cl42[6], up), hi = mix(cl42[3], cl42[7], up);
        vec3 cl = v < 0.55 ? mix(dk, md, smoothstep(0.24, 0.55, v)) : v < 0.76 ? mix(md, lt, (v - 0.55) / 0.21) : mix(lt, hi, clamp((v - 0.76) / 0.22, 0.0, 1.0)); col = mix(col, cl, mix(0.66, 0.92, up) * q.a); gA *= 1.0 - 0.8 * q.a;
`);
  cut('      { bool B = kM > 0.5;', '      // stone teeth hang', `
      { bool B = kM > 0.5; float vl46 = kM > 0.002 && kM < 0.998 ? 1.0 - abs(2.0 * kM - 1.0) : 0.0; float w = fp.x - cx + pan * 0.55; const vec2 SH = vec2(4096.0, 2856.0);
        for (int j = 0; j < 4; j++) {
          if (j == 1 && lC.x > 0.01) {
            vec2 sp = (vec2(fp.x - cx - lC.y, py - fY.x - lC.z)) / lC.x + vec2(64.0, 0.5);
            if (sp.x >= 0.0 && sp.x < 128.0 && sp.y >= 0.0 && sp.y < 128.0) { vec4 s4 = texture2D(tSh, vec2(sp.x, 128.0 - sp.y) / 128.0); float a4 = smoothstep(0.35, 0.65, s4.a);
              if (a4 > 0.0) { float hz4 = mix(0.50, 0.18, lC.w) + 0.34 * (1.0 - smoothstep(0.0, 60.0, sp.y)); vec3 bk = skyHor * vec3(0.30, 0.25, 0.38) * (0.75 + 0.55 * s4.r); col = mix(col, mix(bk, skyHor, clamp(hz4, 0.0, 0.94)), a4); gA *= 1.0 - 0.9 * a4;
                float e4 = smoothstep(0.3, 0.8, s4.g) * a4; if (e4 > 0.0) { float bl = step(0.06, fract(time * 0.23)) * e4; col = mix(col, vec3(1.0, 0.72, 0.32), bl * (0.45 + 0.5 * lC.w)); gA = max(gA, 0.5 * bl * lC.w); } } }
          }
          float fj = float(j), y = py - (j == 0 ? fY.x : j == 3 ? fY.z : fY.y), h = j == 0 ? 288.0 : 204.0, x, ls = 1.0, lt4 = 0.0, rr = 2.0; vec2 o41 = vec2(0.0, j == 0 ? 1872.0 : 2448.0), z41; bool gi = j == 1 || j == 2;
          if (j == 0) x = w * 0.8 + 12000.0; else if (j == 3) x = fp.x - cx + pan * 0.95 + 18420.0;
          else { vec4 L = j == 1 ? lA : lB; if (L.x < 0.02) continue; ls = L.x; lt4 = L.w; float mr = mod(L.z, 2.0), pc = floor(L.z * 0.5); bool big = ls > 0.90;
            float q41 = big ? 3.0 : 1.0; rr = q41 / ls; z41 = vec2(384.0, 312.0) * q41; o41 = big ? vec2(mod(pc, 3.0) * 1152.0, floor(pc / 3.0) * 936.0) : vec2(3456.0, pc * 312.0); h = z41.y;
            y = (py - fY.y + 52.0 * L.w * L.w + 0.5) * rr; x = (fp.x - cx - L.y) * rr + z41.x * 0.5; if (x < 0.5 || x >= z41.x - 0.5) continue; if (mr > 0.5) x = z41.x - x; }
          if (y >= h - 0.5 || y < (gi ? 0.0 : -240.0)) continue;
          bool lk = y < 0.0; if (lk) { y = min(-y, h - 1.0); x += 3.0 * sin(y * 0.45 + time * 1.7) * min(1.0, y * 0.05); }   // below its foot a row lies mirrored in still water, under haze
          vec4 q; float gw = 0.0;
          if (gi) { vec3 sc4 = vec3(0.0); float sa4 = 0.0, st4 = rr / uK50 * 0.5; for (int m = 0; m < 4; m++) { vec2 of = (vec2(mod(float(m), 2.0), floor(float(m) * 0.5)) - 0.5) * st4, pt = clamp(vec2(x, h - y) + of, vec2(0.5), z41 - 0.5); vec4 t4 = B ? texture2D(tPB, (o41 + pt) / SH) : texture2D(tPA, (o41 + pt) / SH); float o4 = min(t4.a * 1.25, 1.0); sc4 += t4.rgb * o4; sa4 += o4; gw += o4 * smoothstep(0.86, 0.98, t4.a); } q = vec4(sc4 / max(sa4, 0.001), sa4 * 0.25); gw /= max(sa4, 0.001); }
          else { vec2 uv = vec2(x * 2.0 / SH.x, (o41.y + clamp((h - y) * 2.0, 0.5, h * 2.0 - 0.5)) / SH.y); q = B ? texture2D(tPB, uv) : texture2D(tPA, uv); gw = smoothstep(0.86, 0.98, q.a); q.a = min(q.a * 1.25, 1.0); }
          if (lk) { q.rgb = mix(skyHor * 0.8, q.rgb, q.a); q.a = 1.0; } if (q.a < 0.01) continue;
          float u01 = clamp(y / h, 0.0, 1.0), hz = j == 0 ? mix(0.66, 0.34, smoothstep(0.0, 0.8, u01)) : j == 3 ? mix(0.42, 0.08, smoothstep(0.05, 0.55, u01)) : mix(0.56, 0.13, smoothstep(0.0, 0.42, u01)); if (gi) hz *= 1.2 - 1.05 * smoothstep(0.1, 0.85, lt4); if (lk) hz = max(hz, 0.58); hz *= hzK; if (gi) hz = mix(hz, 1.0, 1.0 - smoothstep(0.0, 0.10, lt4)); hz = mix(hz, 1.0, vl46);
          vec3 c3 = q.rgb * tint; float lit = exp(-abs(fp.x - lx) / 260.0) * smoothstep(0.35, 0.8, dot(q.rgb, vec3(0.4, 0.5, 0.2))); c3 = mix(c3, c3 * liC * 1.7, 0.30 + 0.35 * lit); c3 = mix(c3, mix(q.rgb, c3, 0.25), gw); if (gi) c3 += (skyHor * 0.42 + vec3(0.03, 0.05, 0.10)) * (0.12 + 0.55 * dot(q.rgb, vec3(0.35, 0.5, 0.15))) * nightF * nightF;   // a trunk still stands out at night
          if (gi) { float l5 = dot(c3, vec3(0.3, 0.5, 0.2)); c3 *= (1.0 - 0.18 * nightF * (1.0 - gw)) / (1.0 + 0.95 * max(l5 - 0.22, 0.0) * (1.0 - 0.7 * gw)); }   // pale stone keeps its drawing
          col = mix(col, mix(c3, skyHor, hz), q.a); gA = mix(gA, (0.18 + 0.42 * nightF) * (1.0 - hz) * gw, q.a);
        } }
`);
  skyArt.uniforms.uK50 = { value: 2 }; skyArt.fragmentShader = f; skyArt.needsUpdate = true;
})();
/* ---------- the drawing pass: a thin soft line where a near thing ends, no steps in the tones; then the edges are made smooth ---------- */
(() => {
  let f = postMat.fragmentShader; const R = (a, b) => { if (!f.includes(a)) throw new Error('v50 post ' + a); f = f.replace(a, () => b); }, cut = (a, b, w) => { const i = f.indexOf(a), k = f.indexOf(b, i); if (i < 0 || k < 0) throw new Error('v50 post ' + a); f = f.slice(0, i) + w + f.slice(k); };
  cut('  vec2 rp = 1.0 / res, uv = vUv, h = rp * 0.25;', '  col += (texture2D(tBloom1', `
  vec2 uv = vUv, rp = 1.0 / res, r1 = rp * max(1.0, res.x / 760.0); vec4 cc = texture2D(tColor, uv); float d = iz(uv); vec3 col = cc.rgb; float gl = clamp(cc.a, 0.0, 1.0), z = 1.0 / d;
  float dl = iz(uv - vec2(r1.x, 0.0)), dr = iz(uv + vec2(r1.x, 0.0)), dd = iz(uv - vec2(0.0, r1.y)), du = iz(uv + vec2(0.0, r1.y));
  float far = min(min(dl, dr), min(dd, du)), sil = smoothstep(0.93, 0.80, (far + 0.0008) / d) * step(z, 60.0) * smoothstep(60.0, 14.0, z), vex = 0.0;
  float cur = z * (d - (dl + dr + dd + du) * 0.25) * res.y * 0.5, cav = smoothstep(0.25, 1.1, -cur) * (1.0 - sil) * (1.0 - step(d * 1.06, max(max(dl, dr), max(dd, du)))) * smoothstep(30.0, 10.0, z);
`);
  R('sil * lineK *', 'sil * 0.62 * lineK *'); cut('if (z < 200.0 && gl < 0.5) { float L4', '\n', '');
  postMat.fragmentShader = f; postMat.needsUpdate = true;
  f = finMat.fragmentShader; R('vec3 c = texture2D(tPx, (floor(vUv * art) + 0.5) / art).rgb;', `vec2 px = 1.0 / art; vec3 c = texture2D(tPx, vUv).rgb; const vec3 W = vec3(0.299, 0.587, 0.114);   // FXAA
  { float m = dot(c, W), nw = dot(texture2D(tPx, vUv + vec2(-0.75, 0.75) * px).rgb, W), ne = dot(texture2D(tPx, vUv + vec2(0.75, 0.75) * px).rgb, W), sw = dot(texture2D(tPx, vUv + vec2(-0.75, -0.75) * px).rgb, W), se = dot(texture2D(tPx, vUv + vec2(0.75, -0.75) * px).rgb, W), mx = max(m, max(max(nw, ne), max(sw, se))), mn = min(m, min(min(nw, ne), min(sw, se)));
    if (mx - mn > max(0.05, mx * 0.14)) { vec2 v = vec2(sw + se - nw - ne, nw + sw - ne - se); float k = max((nw + ne + sw + se) * 0.03, 0.008); v = clamp(v / (min(abs(v.x), abs(v.y)) + k), -6.0, 6.0) * px; vec3 a = 0.5 * (texture2D(tPx, vUv - v / 6.0).rgb + texture2D(tPx, vUv + v / 6.0).rgb), b = a * 0.5 + 0.25 * (texture2D(tPx, vUv - v * 0.5).rgb + texture2D(tPx, vUv + v * 0.5).rgb); float l = dot(b, W); c = l < mn || l > mx ? a : b; } }`);
  finMat.fragmentShader = f; finMat.needsUpdate = true;
})();
// the ladder: a fast screen may cost shadows and corner smoothing (steps 0-2), never the sharpness; below that only a real stutter (under 48 a second) counts
function autoQuality() {
  if (SAVE.quality !== 'auto' || !(STATE === 'run' || (STATE === 'menu' && !IDLEQ.length))) { qSlow = 0; qFast = 0; return; }
  const hz = fpsTarget(), lo = QUAL.idx >= 2 ? Math.min(60, hz) : hz, up = QUAL.idx > 2 ? Math.min(60, hz) : hz, now = performance.now();
  if (fps < lo * 0.8) { qSlow++; qFast = 0; } else { qSlow = Math.max(0, qSlow - 1); if (fps >= up * 0.94) qFast++; else qFast = 0; }
  if (qSlow >= 2 && QUAL.idx < QLAD.length - 1) { if (now - qLastUp < 20000) qBlockUntil = now + 120000; setQuality(QUAL.idx + 1, true); qSlow = 0; qFast = 0; }
  else if (qFast >= 12 && QUAL.idx > 0 && now > qBlockUntil) { qLastUp = now; setQuality(QUAL.idx - 1, true); qFast = 0; }
}
// the first evening of the net picture begins on the middle step and climbs when the phone is quick enough
if (!SAVE.q50) { SAVE.q50 = 1; SAVE.qAuto = 2; if (SAVE.quality === 'auto') applyQualitySetting(); }
