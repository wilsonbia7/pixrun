/* ===== V33 · breakables: every "small" thing in the lane wears a gold seal, breaks on contact and leaves material. It never trips the runner.
   Breaking it on purpose (roll, dash, landing on it) doubles the find. Materials: 0 DEMİR, 1 KUT TAŞI, 2 PATRON ÖZÜ → the smithy (V33 gear) ===== */
Object.assign(OBK, { fo_urn: { t: 'small', h1: 0.85, d: 0.8, hw: 0.5 } });
OB_KINDS.small[0] = ['crate', 'fo_urn', 'crate'];
const MAT_N = ['DEMİR', 'KUT TAŞI', 'PATRON ÖZÜ'], MAT_C = ['#d8dce8', '#8ae0ff', '#ff9a5a'], MAT_X = [0xb8bcc8, 0x8ae0ff, 0xff7a3a];
const isBrk = (o) => o.type === 'small' && o.kind !== 'beartrap';
const mats = () => (Array.isArray(SAVE.mat) && SAVE.mat.length === 3 ? SAVE.mat : (SAVE.mat = [0, 0, 0]));
const RUNM = [0, 0, 0];   // found in this run
function matAdd(i, n) { if (!(n > 0)) return; mats()[i] += n; RUNM[i] += n; if (typeof saveSoon === 'function') saveSoon(); }
const BRK_C = [[0xc08850, 0x7a4a2e, 0xb06a3a], [0xb8a060, 0x6a5228, 0xe0c878], [0xb08040, 0x7a4e22, 0xe8d8b0], [0x9a78c8, 0x5a3a88, 0xe0b0ff], [0x4a4248, 0xff8a30, 0xffc050], [0xd8ccb0, 0x6a5a7a, 0x3a3048], [0xc0e8fa, 0x6aaad0, 0xc8a884], [0x3a8a94, 0xc87e4c, 0xb0703c], [0xd8dcec, 0x3a4a8a, 0xfff0c0]];
const BRKQ = [];   // material tokens flying to the hero
function crateBreak(o, reward) {
  if (o.gone) return;
  o.gone = true; o.hitOnce = true;
  const x = laneX(o.lane), wz = (o.z1 + o.z2) / 2, th = o.theme ?? themeAt(wz), hard = PL.roll > 0 || DASH.t > 0 || PL.air, C = BRK_C[th % BRK_C.length];
  for (let i = 0; i < 18; i++) addPart(x + rnd(-0.35, 0.35), rnd(0.15, 0.9), wz + rnd(-0.2, 0.3), rnd(-4.2, 4.2), rnd(2.5, 7), rnd(2, 9), rnd(0.45, 0.95), pick(C), rnd(0.08, 0.2), -17);
  for (let i = 0; i < 5; i++) addPart(x + rnd(-0.3, 0.3), rnd(0.3, 0.9), wz, rnd(-2, 2), rnd(3, 6), rnd(4, 9), 0.7, 0xffd23a, 0.1, -12);
  if (o.obj) { poolPut(o.obj); o.obj = null; }
  sfx('crate'); addShake(hard ? 2.2 : 1.2);
  if (!reward) return;
  if (hard) hitStop = Math.max(hitStop, 0.04);
  const n = (hard ? 2 : 1), kut = Math.random() < (hard ? 0.3 : 0.15) ? 1 : 0;
  for (let i = 0; i < 3 + (hard ? 3 : 0); i++) COINS.push({ lane: o.lane, z: wz, y: 0.6, taken: false, mag: 0.001 + i * 0.05, mx: x + rnd(-0.9, 0.9), my: rnd(0.8, 2.4), mz: wz + rnd(0.2, 1.6), x, yy: 0.6 });
  matAdd(0, n); if (kut) matAdd(1, 1);
  sparks(x, 0.6, wz, 12, [0xffd23a, 0xffe98a, 0xffffff], 4.5, 0.45, 0.08, 2);
  score += 30 * mult(); if (o.kind === 'corecrate') coreShards(o, x, wz);
  floatText('+' + n + ' ' + MAT_N[0] + (kut ? '   +1 ' + MAT_N[1] : ''), W / 2, H * 0.42, 1, 0.7, kut ? MAT_C[1] : '#ffe9a8');
}
