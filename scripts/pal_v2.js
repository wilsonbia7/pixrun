/* ===== v2 · pixel-art palettes: every world is drawn with a small, hue-shifted palette (shadows lean blue-violet, lights lean warm),
   applied in the post-process through a 32^3 LUT (nearest colour in OKLab, lightness weighted so values survive) ===== */
const PAL = (() => {
  const s2l = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const l2s = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function lab(r, g, b) {
    r = s2l(r); g = s2l(g); b = s2l(b);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function lch(L, C, h) {
    const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => l2s(Math.min(1, Math.max(0, v))));
  }
  const hl = (a, b, t) => { let d = ((b - a + 540) % 360) - 180; return a + d * t; };
  // n steps from dark to light: [L0, L1], hue h0 -> h1, chroma C0 -> peak Cm (middle) -> C1
  function ramp(n, L0, L1, h0, h1, C0, Cm, C1) {
    const out = [];
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5; out.push(lch(L0 + (L1 - L0) * t, t < 0.5 ? C0 + (Cm - C0) * t * 2 : Cm + (C1 - Cm) * (t - 0.5) * 2, hl(h0, h1, t))); }
    return out;
  }
  const hex = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  // shared by every world: ink, warm white, gold (coins), crimson (scarf, hazards), cyan (helpers)
  const COMMON = () => [hex(0x0b0912), hex(0xf6f0e2), ...ramp(4, 0.42, 0.95, 62, 100, 0.11, 0.17, 0.09), ...ramp(4, 0.3, 0.74, 18, 38, 0.1, 0.2, 0.15), ...ramp(3, 0.55, 0.93, 215, 190, 0.11, 0.15, 0.08)];
  const WORLDS = [
    // 0 · forest of the ruins: cold teal stone, deep foliage, amber firelight, a little bioluminescence and violet
    () => [...ramp(7, 0.13, 0.84, 272, 225, 0.035, 0.045, 0.025), ...ramp(5, 0.17, 0.66, 215, 150, 0.05, 0.1, 0.11), ...ramp(3, 0.5, 0.86, 140, 108, 0.12, 0.13, 0.1),
      ...ramp(5, 0.26, 0.88, 35, 82, 0.07, 0.14, 0.09), ...ramp(2, 0.7, 0.93, 190, 175, 0.13, 0.12, 0.09), ...ramp(3, 0.28, 0.64, 300, 335, 0.08, 0.13, 0.12)],
    // 1 · canyon at sunset: plum shadows, maroon to sand rock, orange sky, teal crystals
    () => [...ramp(5, 0.12, 0.52, 295, 335, 0.05, 0.09, 0.08), ...ramp(6, 0.3, 0.86, 28, 70, 0.1, 0.14, 0.07), ...ramp(3, 0.68, 0.93, 55, 92, 0.15, 0.13, 0.08),
      ...ramp(2, 0.55, 0.75, 8, 15, 0.1, 0.1, 0.08), ...ramp(3, 0.35, 0.8, 215, 190, 0.07, 0.12, 0.1), ...ramp(3, 0.2, 0.6, 260, 240, 0.03, 0.04, 0.03)],
    // 2 · moon colony: hard neutral greys from black to white, cold blue, amber lamps, Earth blue and green
    () => [...ramp(8, 0.08, 0.95, 265, 240, 0.012, 0.02, 0.012), ...ramp(3, 0.25, 0.62, 255, 240, 0.06, 0.1, 0.08), ...ramp(3, 0.45, 0.88, 55, 85, 0.1, 0.14, 0.09),
      ...ramp(2, 0.42, 0.62, 250, 235, 0.12, 0.13, 0.11), ...ramp(2, 0.45, 0.68, 150, 140, 0.1, 0.12, 0.1)],
    // 3 · nebula relic world: indigo to violet, magenta, teal, pale lavender highlights
    () => [...ramp(6, 0.1, 0.62, 280, 302, 0.06, 0.13, 0.11), ...ramp(4, 0.4, 0.82, 335, 355, 0.13, 0.2, 0.12), ...ramp(4, 0.3, 0.85, 205, 182, 0.07, 0.13, 0.1),
      ...ramp(2, 0.78, 0.94, 300, 280, 0.06, 0.05, 0.04), ...ramp(3, 0.18, 0.5, 255, 240, 0.04, 0.06, 0.05)]
  ];
  const NW = WORLDS.length, S = 32, data = new Uint8Array(S * S * S * NW * 4), lists = [];
  for (let w = 0; w < NW; w++) {
    const P = [...COMMON(), ...WORLDS[w]()], PL = P.map((c) => lab(c[0], c[1], c[2]));
    lists.push(P);
    for (let g = 0; g < S; g++) for (let b = 0; b < S; b++) for (let r = 0; r < S; r++) {
      const q = lab(r / 31, g / 31, b / 31);
      let best = 0, bd = 1e9;
      for (let i = 0; i < PL.length; i++) { const p = PL[i], dl = (p[0] - q[0]) * 1.35, da = p[1] - q[1], db = p[2] - q[2], d = dl * dl + da * da + db * db; if (d < bd) { bd = d; best = i; } }
      const c = P[best], o = (((w * S + g) * S * S) + b * S + r) * 4;
      data[o] = Math.round(c[0] * 255); data[o + 1] = Math.round(c[1] * 255); data[o + 2] = Math.round(c[2] * 255); data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, S * S, S * NW, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return { tex, NW, lists, lch, ramp, hex };
})();
