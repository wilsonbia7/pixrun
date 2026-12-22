/* ===== V35 · HD-2D: the world is lit and shaded in 3D, then drawn on a grid of art pixels (W x H, three screen pixels each on a phone).
   1. the scene, twice as fine as the grid (RT)   2. the pixel pass (PXR, one texel = one art pixel): the nearer thing owns the pixel, dark
   coloured outlines on silhouettes, a light line on convex edges, a crease on concave ones, then the land's own small palette
   3. the screen pass: the grid enlarged with hard edges, and over it what the old machines could not do: soft bloom, light shafts, haze, a calm vignette.
   ASSET SLOT (look): PXK, the palettes in PAL ===== */
const PXK = { line: 1, hi: 1, crease: 1, dith: 0.016, soft: 0.8, shaft: 1 };
let PXR = null;
postMat.uniforms.lineK = { value: PXK.line }; postMat.uniforms.hiK = { value: PXK.hi }; postMat.uniforms.dith = { value: PXK.dith }; postMat.uniforms.lutK = { value: 0.75 };   // three parts palette, one part light: full palette jumps between dark tones while the road moves
postMat.fragmentShader = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 res; uniform float cNear; uniform float cFar; uniform sampler2D tBloom1; uniform sampler2D tBloom2; uniform float bloomK;
uniform float flash; uniform vec3 inkCol; uniform sampler2D tLut; uniform float lutA; uniform float lutB; uniform float lutMix; uniform float dith; uniform float gradeK; uniform float satK; uniform vec3 shTint; uniform vec3 liTint; uniform float expo; uniform vec3 liftCol; uniform float lineK; uniform float hiK; uniform float lutK;
varying vec2 vUv;
float ld(float d){ float z = d * 2.0 - 1.0; return 2.0 * cNear * cFar / (cFar + cNear - z * (cFar - cNear)); }
float bay2(vec2 a){ a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bay4(vec2 a){ return bay2(0.5 * a) * 0.25 + bay2(a); }
vec3 lut(vec3 c, float w){ vec3 i = floor(clamp(c, 0.0, 1.0) * 31.0 + 0.5); return texture2D(tLut, vec2((i.b * 32.0 + i.r + 0.5) / 1024.0, (w * 32.0 + i.g + 0.5) / (32.0 * NW))).rgb; }
float iz(vec2 uv){ return 1.0 / ld(texture2D(tDepth, uv).x); }
void main(){
  vec2 rp = 1.0 / res, uv = vUv, h = rp * 0.25;
  // the pixel belongs to the nearer thing when it covers half of it; no smeared edges
  vec2 o1 = uv + vec2(-h.x, -h.y), o2 = uv + vec2(h.x, -h.y), o3 = uv + vec2(-h.x, h.y), o4 = uv + vec2(h.x, h.y);
  vec4 D = vec4(iz(o1), iz(o2), iz(o3), iz(o4)); float mx = max(max(D.x, D.y), max(D.z, D.w)), mn = min(min(D.x, D.y), min(D.z, D.w));
  vec4 C1 = texture2D(tColor, o1), C2 = texture2D(tColor, o2), C3 = texture2D(tColor, o3), C4 = texture2D(tColor, o4);
  vec4 ne = step(vec4(mx * 0.93), D); float nn = dot(ne, vec4(1.0)); vec4 wt = mn < mx * 0.88 ? (nn >= 2.0 ? ne : 1.0 - ne) : vec4(1.0);
  vec4 cc = (C1 * wt.x + C2 * wt.y + C3 * wt.z + C4 * wt.w) / dot(wt, vec4(1.0));
  float d = nn >= 2.0 || mn >= mx * 0.88 ? mx : mn; vec3 col = cc.rgb; float gl = clamp(cc.a, 0.0, 1.0), z = 1.0 / d;
  // lines: inverse depth is straight across any flat face, so what bends is an edge
  vec2 cs = nn >= 2.0 || mn >= mx * 0.88 ? (D.x == mx ? o1 : D.y == mx ? o2 : D.z == mx ? o3 : o4) : (D.x == mn ? o1 : D.y == mn ? o2 : D.z == mn ? o3 : o4);   // always from the middle of a texel, or rows would flicker between two
  float dl = iz(cs - vec2(rp.x, 0.0)), dr = iz(cs + vec2(rp.x, 0.0)), dd = iz(cs - vec2(0.0, rp.y)), du = iz(cs + vec2(0.0, rp.y));
  float far = min(min(dl, dr), min(dd, du)), sil = step(far, d * 0.9 - 0.0008) * step(z, 90.0);
  float cur = z * (d - (dl + dr + dd + du) * 0.25) * res.y * 0.5; float flatN = 1.0 - step(d * 1.06, max(max(dl, dr), max(dd, du)));
  float vex = smoothstep(0.22, 0.5, cur) * (1.0 - sil) * flatN * smoothstep(42.0, 16.0, z), cav = smoothstep(0.25, 0.6, -cur) * (1.0 - sil) * flatN * smoothstep(42.0, 16.0, z);
  col += (texture2D(tBloom1, uv).rgb + texture2D(tBloom2, uv).rgb) * bloomK * 0.45;
  col *= expo; float lum0 = dot(col, vec3(0.299, 0.587, 0.114)); col += liftCol * (1.0 - smoothstep(0.0, 0.24, lum0));
  float lum = dot(col, vec3(0.299, 0.587, 0.114)), lc = min(lum, 1.0), l2 = mix(lum, lc * lc * (3.0 - 2.0 * lc) + (lum - lc), gradeK * smoothstep(0.1, 0.34, lum));
  col *= l2 / max(lum, 0.001); col *= mix(shTint, liTint, smoothstep(0.08, 0.72, l2)); col = mix(vec3(dot(col, vec3(0.299, 0.587, 0.114))), col, satK);
  col *= 1.0 + hiK * vex * 0.42 * (1.0 - gl); col += hiK * vex * vec3(0.03, 0.028, 0.02); col *= 1.0 - cav * 0.3 * lineK;
  vec3 ink = col * vec3(0.3, 0.24, 0.36) + inkCol * 0.35; col = mix(col, ink, sil * lineK * (1.0 - gl * 0.85) * smoothstep(90.0, 26.0, z));
  col = mix(col, 0.76 + 0.235 * (1.0 - exp(-max(col - 0.76, 0.0) * 2.4)), step(0.76, col)); col += flash;
  vec3 q = col + (bay4(gl_FragCoord.xy) - 0.47) * dith * (z > 300.0 ? 2.2 : 1.0);
  vec3 pc = mix(lut(q, lutA), lut(q, lutB), step(bay4(gl_FragCoord.xy + 1.0) + 0.03, lutMix));
  gl_FragColor = vec4(mix(col, pc, lutK), clamp(gl + smoothstep(120.0, 400.0, z) * 0.0, 0.0, 1.0));
}`;
postMat.needsUpdate = true;
const finMat = new THREE.ShaderMaterial({
  uniforms: { tPx: { value: null }, tBloom1: postMat.uniforms.tBloom1, tBloom2: postMat.uniforms.tBloom2, art: { value: new THREE.Vector2(360, 780) }, softK: { value: 0.8 }, vigK: postMat.uniforms.vigK, sunP: postMat.uniforms.sunP, time: postMat.uniforms.time },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', depthTest: false, depthWrite: false,
  fragmentShader: `uniform sampler2D tPx; uniform sampler2D tBloom1; uniform sampler2D tBloom2; uniform vec2 art; uniform float softK; uniform float vigK; uniform float time; varying vec2 vUv;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec3 c = texture2D(tPx, (floor(vUv * art) + 0.5) / art).rgb;
  vec3 b = (texture2D(tBloom1, vUv).rgb * 0.55 + texture2D(tBloom2, vUv).rgb * 1.15) * softK;
  c = 1.0 - (1.0 - c) * (1.0 - clamp(b, 0.0, 1.0) * 0.75);
  vec2 q = vUv - 0.5; c *= 1.0 - vigK * pow(clamp(length(q * vec2(1.25, 1.0)) * 1.3, 0.0, 1.0), 2.4);
  gl_FragColor = vec4(c + (h21(gl_FragCoord.xy + fract(time)) - 0.5) / 255.0, 1.0);
}` });
function setupPX() {
  if (PXR) PXR.dispose(); PXR = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  postMat.uniforms.res.value.set(W, H); finMat.uniforms.tPx.value = PXR.texture; finMat.uniforms.art.value.set(W, H);
}
function onResizedGL() { const k = QUAL.idx < 4 ? SCALE : 1; renderer.setSize(W * k, H * k, false); camera.aspect = W / H; camera.updateProjectionMatrix(); setupRT(); setupBloom(); setupPX(); skySetup(); }
function renderFrame__v37() {
  renderer.info.reset(); renderer.setClearColor(scene.fog.color, 1);
  skyPaint();
  renderer.setRenderTarget(RT); renderer.render(scene, camera);
  renderBloom();
  renderer.setRenderTarget(PXR); renderer.render(postScene, postCam);
  finMat.uniforms.softK.value = QUAL.bloom ? PXK.soft : 0; fsPass(finMat, null);
}
