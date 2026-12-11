// v6-E: density per course section. Drives the spawner (no rendering), then groups obstacles by the section plan
// (copied from v6e_a.js SEC_PLANS) and reports, per section type: empty %, obstacles per 100 m, and the median / 80th percentile
// time between "events" (obstacle clusters, in seconds at the speed of that distance)
// usage: node scripts/density2.js <build> [seed] [toMeters]
const { open } = require('./lib');
const SEC_PLANS = [
  [['warm', 150], ['rhythm', 330], ['yard', 300], ['trap', 300], ['rest', 110], ['rhythm', 300], ['trap', 320], ['yard', 320], ['rest', 110], ['rhythm', 250], ['trap', 250]],
  [['warm', 150], ['trap', 260], ['rhythm', 300], ['yard', 340], ['rest', 110], ['trap', 320], ['rhythm', 300], ['rest', 110], ['yard', 300], ['trap', 300], ['rhythm', 200]],
  [['warm', 150], ['rhythm', 280], ['trap', 300], ['rest', 110], ['yard', 360], ['rhythm', 300], ['trap', 320], ['rest', 110], ['yard', 300], ['trap', 260], ['rhythm', 250]]
];
const planFile = require('fs').readFileSync(require('path').join(__dirname, 'v6e_a.js'), 'utf8');
const m = planFile.match(/const SEC_PLANS = (\[[\s\S]*?\n\]);/); const PL = m ? eval(m[1]) : SEC_PLANS;
function secAt(z) { const w = Math.floor(z / 3000), u = z - w * 3000, plan = PL[w % PL.length]; let a = 0; for (const [t, L] of plan) { if (u < a + L) return t; a += L; } return 'final'; }
const speedFor = (d) => 14 + 16 * (1 - Math.exp(-d / 2600));
(async () => {
  const root = process.argv[2] || 'build/dbg', seed = +(process.argv[3] || 1), to = +(process.argv[4] || 3000);
  const { page, close } = await open(root, { init: `(() => { let s = ${seed} >>> 0; Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();` });
  const L = await page.evaluate((to) => {
    window.requestAnimationFrame = () => 0;
    const X = window.__px(); PIXRUN.god(true); PIXRUN.start();
    const seen = new Map();
    for (let i = 0; i < 60 * 60 * 30 && X.dist < to; i++) { X.update(1 / 60); if (i % 20 === 0) for (const o of X.OBS) if (!seen.has(o) && o.type !== 'deco') seen.set(o, { z1: o.z1, z2: o.z2, lane: o.lane, type: o.type, kind: o.kind || '' }); }
    return [...seen.values()].filter((o) => o.z1 > 40 && o.z1 < to && o.type !== 'small');
  }, to);
  await close();
  const bins = new Uint8Array(Math.ceil(to)); for (const o of L) for (let z = Math.max(0, Math.floor(o.z1)); z < Math.min(to, Math.ceil(o.z2)); z++) bins[z] = 1;
  const st = {};
  for (let z = 40; z < to; z++) { const t = secAt(z); const s = st[t] || (st[t] = { m: 0, e: 0, n: 0, gaps: [] }); s.m++; if (!bins[z]) s.e++; }
  for (const o of L) st[secAt(o.z1)].n++;
  // events: sort by z1, merge obstacles whose z ranges are within 2.5 m
  const ev = []; for (const o of [...L].sort((a, b) => a.z1 - b.z1)) { const l = ev[ev.length - 1]; if (l && o.z1 < l.z2 + 2.5) l.z2 = Math.max(l.z2, o.z2); else ev.push({ z1: o.z1, z2: o.z2 }); }
  for (let i = 1; i < ev.length; i++) { const g = (ev[i].z1 - ev[i - 1].z2) / speedFor(ev[i].z1); st[secAt(ev[i].z1)].gaps.push(g); }
  const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
  let tm = 0, te = 0;
  for (const t of Object.keys(st)) { const s = st[t]; tm += s.m; te += s.e; console.log(`${t.padEnd(7)} ${String(s.m).padStart(5)} m  empty ${String(Math.round(s.e / s.m * 100)).padStart(2)}%  obs/100m ${(s.n / s.m * 100).toFixed(1).padStart(5)}  gap s med ${q(s.gaps, 0.5).toFixed(2)} p80 ${q(s.gaps, 0.8).toFixed(2)} max ${q(s.gaps, 0.999).toFixed(2)}`); }
  console.log(`all     ${tm} m  empty ${Math.round(te / tm * 100)}%  seed ${seed}`);
})();
