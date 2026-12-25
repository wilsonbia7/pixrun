/* ===================== V42 · THE START PAGE AND THE INNER PLACES, TWICE AS FINE =====================
   Everything keeps its place on the picture (still counted in units of the old grid, 270 to 340 across); a unit is now two by two art pixels, and the sheets,
   the hero and the 3D body are drawn at that finer grid.
   ASSET SLOT (menu scene 42): CLFP, HSHB, LPN (art/v42/menupack42.py, menuhero42.py, pack42.py), ROOMS (art/v42/rooms42.py) ===== */
(() => {
  let f = homeMat.fragmentShader; const R = (a, b, all) => { if (!f.includes(a)) throw new Error('v42 home ' + a); f = all ? f.split(a).join(b) : f.replace(a, () => b); };
  R('return texture2D(t, (p + 0.5) / s); }', 'return texture2D(t, (p + 0.25) / s); }');
  R('x < 0.0 ? -1.0 - x : x > 339.0 ? 679.0 - x : x', 'x < 0.0 ? -0.5 - x : x > 339.5 ? 679.5 - x : x');
  R('floor(time * sp)', 'floor(time * sp * 2.0) * 0.5'); R('0.0, 319.0)); col', '0.0, 319.5)); col'); R('(q + 0.5) / vec2(340.0, 320.0)', '(q + 0.25) / vec2(340.0, 320.0)');
  R('vec2 p = vec2(floor(vUv.x * res.x), res.y - 1.0 - floor(vUv.y * res.y)), b', 'vec2 p = vec2(floor(vUv.x * res.x), res.y - 1.0 - floor(vUv.y * res.y)) * 0.5, b');
  R('vec2 r = res * 2.0; vec4 a', 'p = floor(p * 2.0 + 0.25); vec2 r = res * 2.0; vec4 a'); R(', dth = (mod(p.x + p.y, 2.0) - 0.5) * 0.22, q = (floor(l * k + 0.5 + dth)) / k', ', q = (floor(l * k + 0.5)) / k');
  R('d = floor(b - o); float f = floor(mod(time * 5.0', 'd = floor((b - o) * 2.0); float f = floor(mod(time * 5.0'); R('w = i < 6 ? 2.0 : 1.0', 'w = i < 6 ? 4.0 : 3.0'); R('f < 0.5 ? -ax : f < 1.5 ? (ax > 1.5 ? -1.0 : 0.0) - 0.0 : ax - 1.0', 'f < 0.5 ? -ax : f < 1.5 ? (ax > 1.5 ? -1.0 : 0.0) : floor(ax * 0.6) - 1.0');
  R('(gF.xy + q + 0.5) /', '(gF.xy + q + 0.25) /'); R('(gB.xy + q + 0.5) /', '(gB.xy + q + 0.25) /');
  R('clamp(q.x - o, 0.0, 339.0)', 'clamp(q.x - o, 0.0, 339.5)'); R('q.y = min(q.y, z.y - 1.0)', 'q.y = min(q.y, z.y - 0.5)'); R('* 2.4 * (0.6 + 0.4 * sin(q.y * 0.9 + time * 2.1)) + 0.35)', '* 4.8 * (0.6 + 0.4 * sin(q.y * 0.9 + time * 2.1)) + 0.35) * 0.5'); R('? r : q) + 0.5) / z)', '? r : q) + 0.25) / z)');
  R('vec2(hf.x * hs.z, hf.y * hs.w) + 0.5) /', 'vec2(hf.x * hs.z, hf.y * hs.w) + 0.25) /');
  R('vec2(floor(res.x * 0.5), 478.0', 'vec2(floor(res.x * 0.25), 478.0'); R('q = floor((p - gc - go.xy) / go.z + 0.5) + gc;', 'q = floor((p - gc - go.xy) / go.z * 2.0 + 0.5) * 0.5 + gc;');
  R('n0 = b3(q + vec2(1.0, 0.0)), n1 = b3(q - vec2(1.0, 0.0)), n2 = b3(q + vec2(0.0, 1.0)), n3 = b3(q - vec2(0.0, 1.0))', 'n0 = b3(q + vec2(0.5, 0.0)), n1 = b3(q - vec2(0.5, 0.0)), n2 = b3(q + vec2(0.0, 0.5)), n3 = b3(q - vec2(0.0, 0.5))');
  R('d = b - o; float z = i < 5 ? 2.0 : 1.0;', 'd = b - o; float z = i < 7 ? 1.5 : i < 20 ? 1.0 : 0.5;'); R('float y = (p.y + 0.5) / res.y;', 'float y = 1.0 - vUv.y;');
  R('q.y = q.y < 0.0 ? -1.0 - q.y : q.y; q.x = q.x < 0.0 ? -1.0 - q.x : q.x > 299.0 ? 599.0 - q.x : q.x; q.y = q.y > 649.0 ? 1299.0 - q.y : q.y; col = texture2D(tRm, (q + 0.5) /', 'q.y = q.y < 0.0 ? -0.5 - q.y : q.y; q.x = q.x < 0.0 ? -0.5 - q.x : q.x > 299.5 ? 599.5 - q.x : q.x; q.y = q.y > 649.5 ? 1299.5 - q.y : q.y; col = texture2D(tRm, (q + 0.25) /');
  // the painted hero stands on his own pages too, smaller: each screen pixel is the mean of the picture pixels under it
  R('uniform vec4 hf, hs, rm;', 'uniform vec4 hf, hs, rm, hw;'); homeMat.uniforms.hw = { value: new THREE.Vector4(0, 0, 1, 0) }; R('* step(1.5, mode); }', '* step(0.5, mode); }'); R('q = b - hs.xy - L; float up = hf.z;', 'q = hw.w > 0.5 ? (p + 0.25 - hw.xy) / hw.z : b - hs.xy - L; float up = hf.z;');
  R('if (q.x >= 0.0 && q.y >= 0.0 && q.x < hs.z && q.y < hs.w) { c =', 'if (hw.w > 0.5) { vec3 m3 = vec3(0.0); float a3 = 0.0; for (int j = 0; j < 9; j++) { vec2 r = q + (vec2(mod(float(j), 3.0), floor(float(j) / 3.0)) - 1.0) * 0.1667 / hw.z; if (r.x < 0.0 || r.y < 0.0 || r.x >= hs.z || r.y >= hs.w) continue; vec4 k = texture2D(tH, (floor(r * 2.0) * 0.5 + vec2(hf.x * hs.z, hf.y * hs.w) + 0.25) / vec2(hs.z * 4.0, hs.w * 3.0)); float o = step(0.5, k.a); m3 += k.rgb * o; a3 += o; } if (a3 > 4.5) col = m3 / a3; } else if (q.x >= 0.0 && q.y >= 0.0 && q.x < hs.z && q.y < hs.w) { c =');
  R('floor(k * 16.0 + 0.5) / 16.0', 'floor(k * 20.0 + 0.5) / 20.0'); homeMat.fragmentShader = f; homeMat.needsUpdate = true;
})();
function homeSize() {   // a unit of the page is as large as a pixel of the plates (UPX), the picture has two pixels in each: about 540 across on every screen
  const w = fxc.width, u = UPX() * w / cvs.width, aw = cvs.width / UPX(), ah = cvs.height / UPX(); if (HV.u === u && HV.w === aw && HV.h === ah && HOME.R) return; HV.u = u; HV.w = aw; HV.h = ah; HV.ox = Math.round((aw - CLF.w) / 2); HV.oy = Math.round(ah * 2) / 2 - 620;
  if (HOME.R) { HOME.R.dispose(); HOME.B.dispose(); HOME.B.depthTexture.dispose(); } const a = Math.ceil(aw * 2), b = Math.ceil(ah * 2); HOME.R = new THREE.WebGLRenderTarget(a, b, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); HOME.B = new THREE.WebGLRenderTarget(a * 2, b * 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(a * 2, b * 2) }); HOME.B.depthTexture.type = THREE.UnsignedIntType; const q = homeMat.uniforms; q.res.value.set(a, b); q.t3.value = HOME.B.texture; q.d3.value = HOME.B.depthTexture; homeUp.uniforms.t.value = HOME.R.texture;
}

function heroPut42(sh) {   // where he stands on the page that is open: crown and soles come to its window
  const v = homeMat.uniforms.hw.value, w = !homePlain() && sh ? heroWin() : null; if (!w) { v.w = 0; return; } const k = HV.u / (fxc.height / H), z = clamp((w[1] - w[0]) / k / 283, 0.3, 1); v.set(Math.round((HV.w - HSPR.w * z) / 2 * 2) / 2, Math.round((w[1] / k - (511 - HSPR.y) * z) * 2) / 2, z, 1);
}
function heroSoon42() { const c = CHARS[SAVE.char || 0] || CHARS[0]; return !meOn() && !!HSHB[c.id] && HM41.go <= 0.10; }   // his picture is on its way: no stand-in for that blink
