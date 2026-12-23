/* ===================== V39 · THE ROAD CHANGES =====================
   One road picture repeated every 12.5 m. Over it, in the shader and at the picture's own pixel size, each stretch (~55 m) wears something of its
   land: standing water with the sky in it, drifts of its soil, wheel ruts, a darker or lighter paving. No light edges and nothing crimson: only traps wear those. */
const WAY39 = [ // [puddle colour, how much sky in it, cover, cover 2]
  [0x2a4450, 0.55, 0x3f5a2a, 0xa8602c], [0x3a5a30, 0.4, 0x4a6a20, 0x86a040], [0x3a2c4a, 0.55, 0x6a3a34, 0x9a5a3a], [0x3a4a9a, 0.6, 0x3a4a88, 0x8aa0e0], [0x2a1a1c, 0.18, 0x4a3c3c, 0x7a6660],
  [0x3a1838, 0.35, 0x3a1c3a, 0x5c2c4c], [0xa8d0ec, 0.45, 0xe4f0fa, 0xb8d4ea], [0xb88a4c, 0.05, 0xc89a58, 0xe0b878], [0x4a4ac8, 0.6, 0x2c2c80, 0x6a6ad8]];
const WAY_FN = `
float hw39(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nw39(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); i = mod(i, 512.0); return mix(mix(hw39(i), hw39(i + vec2(1.0, 0.0)), f.x), mix(hw39(i + vec2(0.0, 1.0)), hw39(i + 1.0), f.x), f.y); }
`;
const WAY_FS = `
{ vec2 w = vec2(vW39.x, uDst - vW39.z); vec2 q = floor(w * 26.0) / 26.0; float st = floor(q.y / 55.0), fr = fract(q.y / 55.0), k = hw39(vec2(st, 7.0)), in39 = smoothstep(0.0, 0.16, fr) * smoothstep(1.0, 0.84, fr);
  float n = nw39(q * vec2(0.55, 0.4)) * 0.62 + nw39(q * vec2(1.7, 1.3) + 9.0) * 0.27 + nw39(q * 5.3 + 3.0) * 0.11, n2 = nw39(q * vec2(0.42, 0.3) + 31.0) * 0.6 + nw39(q * vec2(2.1, 1.6) + 17.0) * 0.28 + nw39(q * 7.0) * 0.12;
  diffuseColor.rgb *= 1.0 + (hw39(vec2(st, 3.0)) - 0.5) * 0.22 * in39 + (nw39(q * vec2(0.3, 0.16) + 50.0) - 0.5) * 0.3;
  float ed = smoothstep(2.3, 4.3, abs(q.x)), cv = n2 + ed * 0.2 + (k > 0.62 ? 0.13 : (k < 0.3 ? -0.06 : 0.0)) * in39, c1 = step(0.68, cv) * step(0.12, hw39(floor(w * 26.0) + 5.0));
  if (c1 > 0.5) { diffuseColor.rgb = mix(diffuseColor.rgb, mix(uWy[1], uWy[2], step(0.74, n2 + 0.12 * hw39(floor(w * 13.0)))) * (0.75 + 0.4 * n), 0.72); diffuseColor.a = 1.0; }
  float rt = min(abs(q.x - 0.95 + 0.12 * sin(q.y * 0.21)), abs(q.x + 0.95 + 0.12 * sin(q.y * 0.21))); if (k > 0.3 && k < 0.62) diffuseColor.rgb *= 1.0 - 0.3 * in39 * step(rt + 0.1 * n, 0.24) * step(0.25, nw39(q * vec2(3.0, 0.6)));
  float pd = n + (k < 0.42 ? 0.065 * in39 : -0.1); float wt = step(0.66, pd) * (1.0 - step(4.2, abs(q.x)));
  if (wt > 0.5) { float rp = nw39(vec2(q.x * 2.2 + uT38 * 0.35, q.y * 7.0 - uT38 * 0.5)); vec3 wc = mix(uWy[0], uMA, uWs * (0.55 + 0.45 * smoothstep(6.0, 40.0, -vW39.z))); wc *= 0.86 + 0.2 * step(0.6, rp); wc += uMA * uWs * 0.55 * step(0.86, rp); diffuseColor.rgb = mix(diffuseColor.rgb, wc, 0.82); diffuseColor.a = 1.0; }
  else diffuseColor.rgb *= 1.0 - 0.32 * step(0.63, pd) * step(abs(q.x), 4.2); }
`;
function way39(m, th) {
  const o = m.onBeforeCompile, W = WAY39[th] || WAY39[0], U = { value: [W[0], W[2], W[3]].map((c) => new THREE.Color(c)) }, S = { value: W[1] };
  m.onBeforeCompile = (sh) => { o(sh); Object.assign(sh.uniforms, { uDst: FLD.dist, uT38: FLD.t, uMA: { value: SKYH }, uWy: U, uWs: S });
    sh.vertexShader = 'varying vec3 vW39;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW39 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vW39;\nuniform float uDst, uT38, uWs;\nuniform vec3 uMA, uWy[3];\n' + WAY_FN + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + WAY_FS); };
  return m;
}
