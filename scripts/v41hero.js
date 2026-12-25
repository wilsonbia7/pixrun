/* ===== V41 · the hero drawn by hand: 24 flat colours a picture (art/v38/flat41.py), a tamga on every cape, something of his own on the back
   (art/back41.py), four key poses a step that are held (contact, down, push, air) and three gaits: trot, run, sprint.
   ASSET SLOT (back gear a hero): BK41 ===== */
const BK41 = { kipcak: 'quiver', hun: 'quiver', alpkiz: 'quiver', kam: 'drum', kaan: 'blades', bedevi: 'shield', ingiliz: 'quiver', viking: 'axe', hashashi: 'blades', korsan: 'pack', cin: 'pack', agojie: 'oval', firavun: 'oval', alman: 'pack', mim: 'pack', can: 'pack' };
const BKP41 = { quiver: [0.02, 0.215, 0.165, 0.66], blades: [0, 0.2, 0.165, 0], axe: [0, 0.2, 0.17, 0], shield: [0, 0.2, 0.15, 0], drum: [0, 0.2, 0.15, 0], oval: [0, 0.16, 0.15, 0], pack: [0, 0.17, 0.14, 0] };
{ const f = h3Body; h3Body = function (R, id) {
  f(R, id); const k = BK41[id]; if (!k || !BLM['bk41:' + k]) return R;
  const g = makeModel(cached('bk41:' + k), true, MAT.vc), p = BKP41[k], cape = HM3[id][1] ? 0.03 : 0; g.position.set(p[0], p[1], p[2] + cape); g.rotation.set(0, 0, p[3]); g.scale.setScalar(k === 'quiver' ? 1.02 : 1.15); g.userData.bk41 = 1;
  g.traverse((o) => { if (o.isMesh) { o.userData.base = o.material; o.userData.ghost = h3Mats(id)[3]; o.frustumCulled = false; R.meshes.push(o); } }); R.torso.add(g); R.bk = g; return R;
}; }
// ---- gaits: [stride, bob, knee lift, lean, arms]
const GAIT41 = [[0.86, 1.30, 0.90, 0.13, 0.84], [1.06, 1.45, 1.10, 0, 1.08], [1.20, 1.20, 1.20, -0.17, 1.30]], G41K = { v: GAIT41[1].slice(), g: 1 };
const KEY41 = [[0, 0], [0.17, 0.21], [0.45, 0.55], [0.74, 0.84], [1, 1]];   // [share of the step's time, pose]: contact, down, push, air, the next contact
function key41(a) {
  const s = (a - V29_CONTACT) / PI, n = Math.floor(s), f = s - n; let i = 0; while (i < 3 && f >= KEY41[i + 1][0]) i++;
  const A = KEY41[i], B = KEY41[i + 1], u = (f - A[0]) / (B[0] - A[0]), k = u < 0.5 ? 0.06 * u : smooth((u - 0.5) / 0.5) * 0.97 + 0.03;   // held, then quickly on to the next
  return V29_CONTACT + (n + A[1] + (B[1] - A[1]) * k) * PI;
}
{ const f = runPose; runPose = function (a, sf) {
  if (FG.on || arnStill() || RIDE.on) return f(a, sf);
  const sp = speed || 14, g = DASH.t > 0 || sp > 23 ? 2 : sp < 14.6 ? 0 : 1, T = GAIT41[g], k = Math.min(1, (frameDt || 1 / 60) * 3.2); G41K.g = g; for (let i = 0; i < 5; i++) G41K.v[i] += (T[i] - G41K.v[i]) * k;
  const v = G41K.v, o = f(key41(a), sf), m = 0.26; o.sL = m + (o.sL - m) * v[4]; o.sR = m + (o.sR - m) * v[4]; o.torsoX += v[3]; o.neckX -= v[3] * 0.8; o.wind += v[3] * 0.6; return o;
}; }
