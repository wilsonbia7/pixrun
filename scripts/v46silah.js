/* ===================== V46 · THE WEAPON IS AS BIG AS A WEAPON =====================
   In a run it hangs on his back and both hands are free; a tap draws it, the blow lands, and it goes back over the shoulder. In a fight it stays
   in the hand. Every family has the length of the real thing next to a man of 1.6 (BOY46) and its head no wider than it could carry.
   ASSET SLOT (weapon size): BOY46 = [length, widest head, turn on the back, how high on the back] ===== */
const BOY46 = { kilic: [0.84, 0.24, 2.62, 0.06], hancer: [0.46, 0.17, 2.6, -0.02], cift: [0.68, 0.19, 2.6, 0.04], topuz: [0.76, 0.27, -0.62, 0.06], balta: [0.86, 0.42, -0.6, 0.08], balyoz: [0.92, 0.42, -0.6, 0.06], mizrak: [1.52, 0.27, -0.42, 0.10], tirpan: [1.22, 0.62, -0.45, 0.12],
  kamci: [0.46, 0.32, -0.7, -0.08], asa: [1.36, 0.36, -0.42, 0.10], yay: [0.92, 0.38, -0.62, 0.05], arbalet: [0.66, 0.48, -0.5, 0.05], sapan: [0.40, 0.26, -0.7, -0.05], bumerang: [0.36, 0.52, 0.5, 0.05] };
const WB46 = { t: 9, k: 0, on: true };
function wepScale46(g, fam, r) {   // [x, y, z] of the model, in the body's own measure
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, B = BOY46[fam] || [0.9, 0.4], L = B[0] * (0.95 + 0.035 * r) / RIG_S, y = L / (b.max.y - b.min.y), w = Math.max(Math.abs(b.max.x), Math.abs(b.min.x)) + Math.min(Math.abs(b.max.x), Math.abs(b.min.x)), x = Math.min(y, B[1] * (0.92 + 0.05 * r) / RIG_S / w); return [x, y, Math.min(y, x * 1.3)];
}
function eqHeld(R) {
  const fam = EQS.fam; if (!fam || !R || !R.elR) return;
  const r = EQS.wr, H = WHOLD[fam], key = BLM['it:' + EQS.wid] ? 'it:' + EQS.wid : itKey(fam, r); if (!H || !BLM[key]) { eqHeld__v32(R); return; }
  const G_ = cached(key), S = wepScale46(G_.lit, fam, r), B = BOY46[fam] || [0.9, 0.4, -0.6, 0.06], lit = itSkin(G_.lit, r), mk = () => { const q = new THREE.Group(), me = new THREE.Mesh(lit, MAT.vcRig); me.castShadow = true; q.add(me); R.meshes.push(me); if (G_.glow) q.add(new THREE.Mesh(G_.glow, MAT.glow)); q.scale.set(S[0], S[1], S[2]); return q; };
  const put = (el, left) => { const g = new THREE.Group(), q = mk(), t = new THREE.Group(); t.rotation.y = left ? -H[1] : H[1]; t.add(q); g.add(t); g.rotation.x = H[0]; g.position.set(0, -0.214, -0.016); el.add(g); return g; };
  R.eqW = put(R.elR, false); if (fam === 'cift') R.eqW2 = put(R.elL, true);
  const bx = G_.lit.boundingBox, my = (bx.min.y + bx.max.y) / 2 * S[1], bk = R.eqB = new THREE.Group(), side = fam === 'cift' ? [1, -1] : [1];
  for (const s of side) { const t = new THREE.Group(), q = mk(); q.position.y = -my; q.rotation.y = s < 0 ? PI : 0; t.add(q); t.rotation.z = s * B[2]; t.position.z = s < 0 ? 0.02 : 0; bk.add(t); }
  bk.position.set(0, 0.20 + B[3], 0.245); bk.visible = false; R.torso.add(bk);
}
function wepTick46(dt) {
  const R = RIG; if (!R || !R.eqW || !R.eqB) return; const run = (STATE === 'run' || STATE === 'pause' || STATE === 'count' || STATE === 'dying' || STATE === 'revive' || STATE === 'over' || STATE === 'story') && !FG.on && !ARN.on && !REALM.on;
  if (STK.st >= 0) WB46.t = 0; else WB46.t += dt; const hand = !run || WB46.t < 0.34 || (RIDE.on === 'horse' && RIDE.v === 1);
  if (hand !== WB46.on) { WB46.on = hand; if (run) { WB46.k = 1; if (!hand) sfx('click'); } }
  R.eqW.visible = hand; if (R.eqW2) R.eqW2.visible = hand; R.eqB.visible = !hand; if (R.bk && !(R.wn && R.wn.bez && PEL45[R.wn.bez])) R.bk.visible = hand;
}
{ const f = poseRig; poseRig = function (dt) { f(dt); wepTick46(Math.min(0.05, dt || 1 / 60)); }; }
{ const f = stkPose; stkPose = function (P) {   // the hand reaches over the shoulder and lays it back
  f(P); if (STK.st >= 0 || FG.on || STATE !== 'run' || !RIG.eqB || WB46.t > 0.52) return; const u = clamp((WB46.t - 0.06) / 0.46, 0, 1), w = Math.sin(u * PI); P.sR = lerp(P.sR, 2.7, w); P.eR = lerp(P.eR, 2.1, w); P.sRz = lerp(P.sRz, -0.25, w); P.torsoY += 0.16 * w;
}; }
