// the four corners of every noise cell, worked out once with the very numbers the programs used
const NOISE51 = (() => {
  const N = 512, D = new Uint8Array(N * N * 4), f = Math.fround, fr = (x) => f(x - Math.floor(x)), h = (x, y) => { let a = fr(f(x * f(123.34))), b = fr(f(y * f(456.21))); const d = f(f(a * f(a + f(45.32))) + f(b * f(b + f(45.32)))); a = f(a + d); b = f(b + d); return fr(f(a * b)); };
  const H = new Uint8Array((N + 1) * (N + 1)); for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) H[y * (N + 1) + x] = Math.round(h(x, y) * 255);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, q = y * (N + 1) + x; D[i] = H[q]; D[i + 1] = H[q + 1]; D[i + 2] = H[q + N + 1]; D[i + 3] = H[q + N + 2]; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = false; t.needsUpdate = true; return t;
})();
const NFN51 = (n) => 'float ' + n + '(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 h = texelFetch(uNw51, ivec2(i) & 511, 0); return mix(mix(h.r, h.g, f.x), mix(h.b, h.a, f.x), f.y); }';
