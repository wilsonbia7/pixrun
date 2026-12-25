# V41: one pixel for the whole game (270 columns on a 1080 screen), the nearer lens, the air of each land, six giants a land in two sizes
import sys; sys.path.insert(0, 'scripts')
from v38lib import Page
p = Page('mk_p154', dead=True)
# ---- the grid
p.rep("let W = 360, H = 780, SCALE = 3, DPR = 1, GF = 1, GW = 360, GH = 780, GF_MAX = 1;", "let W = 360, H = 780, SCALE = 3, DPR = 1, GF = 1, GW = 540, GH = 1170, GF_MAX = 1, AW = 270, AH = 585;   // AW x AH: the art pixels of the screen")
p.rep("const gfFor = (i) => Math.max(1, Math.min(SCALE, (QLAD[i] && QLAD[i].res) || 1));", "const gfRes = (i) => Math.max(1, Math.min(SCALE, (QLAD[i] && QLAD[i].res) || 1)), gfFor = (i) => gfRes(i) * AW / W;")
p.rep("  GF = gfFor(QUAL.idx); GW = Math.round(W * GF); GH = Math.round(H * GF);\n  const UIK = Math.max(1, Math.min(3, SCALE));   // V36: letters and plates at the screen's own resolution\n  cvs.width = Math.round(W * UIK); cvs.height = Math.round(H * UIK);",
"  const UIK = Math.max(1, Math.min(4, SCALE));   // letters and plates at the screen's own resolution\n  cvs.width = Math.round(W * UIK); cvs.height = Math.round(H * UIK); { const q = APX(); AW = Math.ceil(cvs.width / q); AH = Math.ceil(cvs.height / q); }\n  GF = gfFor(QUAL.idx); GW = AW * gfRes(QUAL.idx); GH = AH * gfRes(QUAL.idx);")
p.rep("if (g !== GF || (RT && RT.samples !== ms)) { GF = g; GW = Math.round(W * GF); GH = Math.round(H * GF); onResizedGL(); }", "if (g !== GF || (RT && RT.samples !== ms) || glc.width !== AW * (idx < 4 ? APX() : 1)) { GF = g; GW = AW * gfRes(idx); GH = AH * gfRes(idx); onResizedGL(); }")
p.rep("function onResizedGL() { const k = QUAL.idx < 4 ? SCALE : 1; renderer.setSize(W * k, H * k, false); camera.aspect = W / H;", "function onResizedGL() { const q = APX(), k = QUAL.idx < 4 ? q : 1, d = q * W * SCALE / cvs.width / DPR; renderer.setSize(AW * k, AH * k, false); glc.style.width = AW * d + 'px'; glc.style.height = AH * d + 'px'; camera.aspect = AW / AH;")
p.rep("PXR = new THREE.WebGLRenderTarget(W, H, {", "PXR = new THREE.WebGLRenderTarget(AW, AH, {")
p.rep("postMat.uniforms.res.value.set(W, H); finMat.uniforms.tPx.value = PXR.texture; finMat.uniforms.art.value.set(W, H);", "postMat.uniforms.res.value.set(AW, AH); finMat.uniforms.tPx.value = PXR.texture; finMat.uniforms.art.value.set(AW, AH);")
p.rep("SKR = new THREE.WebGLRenderTarget(W, H, {", "SKR = new THREE.WebGLRenderTarget(AW, AH, {")
p.rep("skyArt.uniforms.uSRes.value.set(W, H); }", "skyArt.uniforms.uSRes.value.set(AW, AH); }")
p.rep("u.gf.value = GF; u.uRealm.value", "u.gf.value = GW / AW; u.uRealm.value")
p.rep("const fy = (H / 2) / Math.tan(camera.fov * Math.PI / 360);", "const fy = (AH / 2) / Math.tan(camera.fov * Math.PI / 360);")
p.rep("finMat.uniforms.softK.value = QUAL.bloom ? PXK.soft : 0; fsPass(finMat, null);", "fsPass(finMat, null);")
p.rep("const APX = () => Math.max(1, Math.round(cvs.width / 270)), auU = () => APX() / uK();   // an art pixel in screen pixels, in units\nconst snp = (v) => Math.round(v * uK()) / uK();   // onto a whole screen pixel",
"function APX() { return Math.max(1, Math.min(Math.round(cvs.width / 270), Math.floor(cvs.height / 505))); }   // an art pixel in screen pixels\nconst auU = () => APX() / uK();   // … in units\nconst snp = (v) => { const u = auU(); return Math.round(v / u) * u; };   // onto the grid")
p.rep("u = Math.max(1, Math.min(Math.round(w / 270), Math.floor(h / 505))), aw = Math.ceil(w / u), ah = Math.ceil(h / u);", "u = APX() * w / cvs.width, aw = AW, ah = AH;")
p.rep("homeUp.uniforms.a.value.set(HV.u * glc.width / fxc.width, glc.height, HV.w, HV.h);", "homeUp.uniforms.a.value.set(glc.width / AW, glc.height, HV.w, HV.h);")
# ---- letters: big ones always on the grid, small ones on the start page and in the run
p.rep("const n = Math.max(1, Math.round(px * K * 0.078)); return [UFT,", "const A = APX(), n = A * Math.max(1, Math.round(px * K * 0.078 / A - 0.12)); return [UFT,")
p.rep("const n = Math.max(1, Math.ceil(K * 0.66), Math.round(px * K * 0.0735)); return [UFB,", "const A = APX(), n = UIG41() ? A * Math.max(1, Math.round(px * K * 0.0735 / A)) : Math.max(1, Math.ceil(K * 0.66), Math.round(px * K * 0.0735)); return [UFB,")
p.rep("n = Math.max(1, Math.round(px * k * 0.074)), s = n * 8, c = Array.isArray(cols)", "A = APX() * fxc.width / cvs.width, n = A * Math.max(1, Math.round(px * k * 0.074 / A)), s = n * 8, c = Array.isArray(cols)")
p.rep("g.save(); g.translate(Math.round(x), Math.round(y)); if (rot) g.rotate(rot); g.font = s + 'px ' + UFT;", "g.save(); g.translate(Math.round(x / A) * A, Math.round(y / A) * A); if (rot) g.rotate(rot); g.font = s + 'px ' + UFT;")
p.rep("if (K) { x = Math.round(x * K) / K; b = Math.round(b * K) / K; } const B = b + f[4] * s;", "if (K) { if (px > 19 || UIG41()) { x = snp(x); b = snp(b); } else { x = Math.round(x * K) / K; b = Math.round(b * K) / K; } } const B = b + f[4] * s;")
p.rep("q_ = Math.max(1, r * K > 34 ? APX() : Math.round(APX() * 0.62)),", "q_ = Math.max(1, r * K > 34 || UIG41() && r * K > 17 ? APX() : Math.round(APX() * 0.62)),")
p.rep("const u = auU() * (r < 3 ? 0.75 : 1), n = Math.max(1, Math.round(r / u));", "const u = auU(), n = Math.max(1, Math.round(r / u));")
# ---- the lens
p.rep("const fv = menuFov() + (RFX.f || 0) - RFX.punch * 5 + (DASH.t > 0 ? 7 : BOOST.t > 0 ? 4 : 0)", "const fv = menuFov() + (RFX.f || 0) - RFX.punch * 5 + (DASH.t > 0 ? 6 : BOOST.t > 0 ? 4 : 0)")
p.rep("RFX.f = on ? clamp((speed - 14) / 16, 0, 1) * 4.5 : 0;", "RFX.f = on ? FOV41(speed) : 0;")
# ---- the air of the land, set just before the picture is made
p.rep("function renderFrame__h36() { SKIPM = true;", "function renderFrame__h36() { mood41(); SKIPM = true;")
# ---- the horizon: six giants a land, a small picture of each for afar and a large one for near by. Sheet 1728 x 1248
a = p.t.index("        for (int j = 0; j < 4; j++) {\n          float fj = float(j), y = floor(py - (j == 0 ? fY.x"); b = p.t.index("          float u01 = clamp(y / h, 0.0, 1.0), hz = j == 0 ?", a)
p.t = p.t[:a] + """        for (int j = 0; j < 4; j++) {
          float fj = float(j), y = floor(py - (j == 0 ? fY.x : j == 3 ? fY.z : fY.y)), h = j == 0 ? 144.0 : 102.0, x, ls = 1.0, lt4 = 0.0, rr = 1.0; vec2 o41 = vec2(0.0, j == 0 ? 936.0 : 1092.0), z41 = vec2(1024.0, h); bool gi = j == 1 || j == 2;
          if (j == 0) x = floor(w * 0.8 + 6000.0); else if (j == 3) x = floor(fp.x - cx + pan * 0.95 + 9210.0);
          else { vec4 L = j == 1 ? lA : lB; if (L.x < 0.02) continue; ls = L.x; lt4 = L.w; float mr = mod(L.z, 2.0), pc = floor(L.z * 0.5); bool big = ls > 0.62;   // ls: art pixels of the screen to a pixel of the old picture (3 a unit)
            float q41 = big ? 1.5 : 0.5; rr = q41 / ls; z41 = vec2(384.0, 312.0) * q41; o41 = big ? vec2(mod(pc, 3.0) * 576.0, floor(pc / 3.0) * 468.0) : vec2(1024.0 + mod(pc, 3.0) * 192.0, 936.0 + floor(pc / 3.0) * 156.0); h = z41.y;
            y = floor((py - fY.y + 26.0 * L.w * L.w + 0.5) * rr); x = floor((fp.x - cx - L.y) * rr + z41.x * 0.5); if (x < 0.0 || x >= z41.x) continue; if (mr > 0.5) x = z41.x - 1.0 - x; }
          if (y >= h || y < (gi ? 0.0 : -120.0)) continue;
          bool lk = y < 0.0; if (lk) { y = min(-1.0 - y, h - 1.0); x += floor(1.6 * sin(y * 0.9 + time * 1.7) * min(1.0, y * 0.1) + 0.5); }   // below its foot a row lies mirrored in still water, under haze
          if (!gi) x = mod(x, 1024.0);
          vec2 uv = (o41 + vec2(x + 0.5, h - 0.5 - y)) / vec2(1728.0, 1248.0); vec4 q = B ? texture2D(tPB, uv) : texture2D(tPA, uv);
          if (gi && rr > 1.04) { vec3 sc4 = vec3(0.0); float sa4 = 0.0, sg4 = 0.0; for (int m = 0; m < 9; m++) { vec2 of = (vec2(mod(float(m), 3.0), floor(float(m) / 3.0)) - 1.0) * rr / 3.0; vec2 pt = clamp(vec2(x + 0.5, h - 0.5 - y) + of, vec2(0.5), z41 - 0.5); vec4 t4 = B ? texture2D(tPB, (o41 + pt) / vec2(1728.0, 1248.0)) : texture2D(tPA, (o41 + pt) / vec2(1728.0, 1248.0)); float o4 = step(0.5, t4.a); sc4 += t4.rgb * o4; sa4 += o4; sg4 += o4 * step(t4.a, 0.9); } q = vec4(sc4 / max(sa4, 1.0), sa4 < 4.5 ? 0.0 : sg4 > sa4 * 0.4 ? 0.78 : 1.0); }
          if (q.a < 0.5) { if (!lk) continue; q = vec4(skyHor * 0.8, 1.0); }
""" + p.t[b:]
p.rep("fY: { value: new THREE.Vector3(-26, -6, -46) }", "fY: { value: new THREE.Vector3(-44, -5, -56) }")
p.rep("f = (i + rs40()) & 1; return {", "f = pic41(i); return {")
p.rep("function lm40(i) {", """function pic41(i) {   // the six giants of a land in a shuffled round, never one twice running
  const o = (r) => { const a = [0, 1, 2, 3, 4, 5]; for (let j = 5; j > 0; j--) { const k = Math.floor(hash(r * 53 + j * 7 + rs40()) * (j + 1)) % (j + 1), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }, r = Math.floor(i / 6), a = o(r), b = o(r - 1); if (a[0] === b[5]) { a[0] = a[3]; a[3] = b[5]; } return a[((i % 6) + 6) % 6];
}
function lm40(i) {""")
p.rep("S = H / 780, x = L.side * (20 * n + 440 * sl * sl)", "S = AH / 780, x = L.side * (20 * n + 440 * sl * sl)")
p.add(open('scripts/v41grid.js', encoding='utf-8').read())
p.done()
