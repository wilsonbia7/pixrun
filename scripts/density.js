// obstacle density: drive the spawner over a stretch of road (no rendering) and measure how full the road is
// usage: node scripts/density.js <build> [seed] [toMeters]
const { open } = require('./lib');
(async () => {
  const root = process.argv[2] || 'build/dbg', seed = +(process.argv[3] || 1), to = +(process.argv[4] || 3000);
  const { page, close } = await open(root, { init: `(() => { let s = ${seed} >>> 0; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();` });
  const out = await page.evaluate((to) => {
    window.requestAnimationFrame = () => 0;
    const X = window.__px();
    PIXRUN.god(true); PIXRUN.start();
    const seen = new Map();
    for (let i = 0; i < 60 * 60 * 20 && X.dist < to; i++) {
      X.update(1 / 60);
      if (i % 20 === 0) for (const o of X.OBS) if (!seen.has(o) && o.type !== 'deco') seen.set(o, { z1: o.z1, z2: o.z2, lane: o.lane, type: o.type, kind: o.kind || '' });
    }
    const L = [...seen.values()].filter((o) => o.z1 > 40 && o.z1 < to);
    // 1 m bins: how many lanes hold something that blocks or must be handled
    const bins = new Int8Array(Math.ceil(to));
    const lanes = [new Uint8Array(Math.ceil(to)), new Uint8Array(Math.ceil(to)), new Uint8Array(Math.ceil(to))];
    for (const o of L) { if (o.type === 'small') continue; const li = Math.round(o.lane) + 1; if (li < 0 || li > 2) continue; for (let z = Math.max(0, Math.floor(o.z1)); z < Math.min(to, Math.ceil(o.z2)); z++) lanes[li][z] = 1; }
    for (let z = 0; z < to; z++) bins[z] = lanes[0][z] + lanes[1][z] + lanes[2][z];
    const seg = [];
    for (let a = 100; a < to; a += 500) {
      const b = Math.min(to, a + 500); let empty = 0, run = 0, maxRun = 0, gaps = [], filled = 0;
      for (let z = a; z < b; z++) { if (bins[z] === 0) { empty++; run++; } else { if (run > 0) gaps.push(run); run = 0; filled += bins[z]; } maxRun = Math.max(maxRun, run); }
      gaps.sort((x, y) => x - y);
      const n = L.filter((o) => o.z1 >= a && o.z1 < b).length;
      seg.push({ from: a, emptyPct: Math.round(empty / (b - a) * 100), laneFill: +(filled / (b - a) / 3).toFixed(2), maxEmpty: maxRun, medGap: gaps[gaps.length >> 1] || 0, obsPer100: +(n / (b - a) * 100).toFixed(1) });
    }
    const types = {}; for (const o of L) types[o.type] = (types[o.type] || 0) + 1;
    return { dist: Math.round(X.dist), n: L.length, types, seg };
  }, to);
  console.log(`seed ${seed} → ${out.dist} m, ${out.n} obstacles`, JSON.stringify(out.types));
  for (const s of out.seg) console.log(`  ${String(s.from).padStart(5)} m  empty ${String(s.emptyPct).padStart(2)}%  lane fill ${s.laneFill}  longest empty ${s.maxEmpty} m  median gap ${s.medGap} m  obstacles/100m ${s.obsPer100}`);
  await close();
})();
