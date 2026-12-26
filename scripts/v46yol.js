/* ===== V46 · THE ROADS =====  (ASSET SLOT: road looks)
   The stone under him is cooler and quieter than the gold and the crimson that lie on it. */
{ const Y46 = { 0: { r: [0.74, 0.74, 0.86], b: [0.80, 0.78, 0.86] }, 1: { r: [0.84, 0.86, 0.90] }, 2: { r: [0.80, 0.80, 0.90] }, 7: { r: [0.70, 0.63, 0.70], b: [0.72, 0.64, 0.72] } };
  for (const th in Y46) GMK42[th] = Object.assign({}, GMK42[th] || { r: [1, 1, 1], b: [1, 1, 1], g: [1, 1, 1] }, Y46[th]); }
/* a rhythm in the stone: every sixty metres a carved band of the land across the road and two kerb lights. Flat and
   quiet: gold, brass and stone only, nothing that could be taken for a trap. ASSET SLOT (road): art/v46/hayvan46.py es:<th>, fn:<th>, fa:<th> */
const YS46 = { L: [], zN: 0 };
function ys46(z) {
  const th = themeAt(z), o = poolGet('es46:' + th, () => { const g = new THREE.Group(), b = makeModel(cached('es:' + th), true); b.traverse((m) => { if (m.isMesh) m.castShadow = false; }); g.add(b); g.userData.f = []; for (const s of [-1, 1]) { const l = makeModel(cached('fn:' + th), true), f = makeModel(cached('fa:' + th), false); l.position.x = f.position.x = s * 4.72; f.position.y = 0.58; l.scale.setScalar(1.08); g.add(l); g.add(f); g.userData.f.push(f); } return g; });
  o.position.set(0, 0, zOf(z)); YS46.L.push({ o, z });
}
{ const f = resetSpawner; resetSpawner = function (z0) { for (const q of YS46.L) poolPut(q.o); YS46.L.length = 0; YS46.zN = z0 + 34; f(z0); }; }
{ const f = syncEntities; syncEntities = function () {
  f(); const no = REALM.on || ARN.on; for (let i = YS46.L.length - 1; i >= 0; i--) { const q = YS46.L[i]; if (q.z < dist - 14 || no) { poolPut(q.o); YS46.L.splice(i, 1); continue; } if (q.z > dist - 4 && (DZ.L.some((s) => s.z < q.z + 2 && s.end > q.z - 2) || OBS.some((o) => o.type === 'pit' && !o.gone && o.z1 < q.z + 1 && o.z2 > q.z - 1))) { poolPut(q.o); YS46.L.splice(i, 1); continue; } q.o.position.z = zOf(q.z); q.o.userData.f.forEach((m, k) => { const t = time * 9 + q.z + k * 2; m.scale.set(1 + 0.1 * Math.sin(t), 1.1 + 0.2 * Math.sin(t * 1.37), 1); }); }
  if (STATE === 'menu' || no) return; if (YS46.zN < dist + 20) YS46.zN = dist + 40;
  while (YS46.zN < dist + 125) { const z = YS46.zN; if (brg38(z) || brg38(z + 3) || inCave(z, 6) || gateNear(z) || OBS.some((o) => o.z1 < z + 1.6 && o.z2 > z - 1.6 && !o.gone) || DZ.L.some((s) => s.z < z + 4 && s.end > z - 4)) { YS46.zN += 7; continue; } ys46(z); YS46.zN = z + 58; }
}; }
