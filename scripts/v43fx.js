/* ===================== V43 · A FIGHT YOU CAN READ =====================
   Light and smoke are small solid clusters in the colour of their element, no white fog; whatever comes between the eye and the hero turns thin (fxClr);
   a warning is a plain crimson field with one hard bright edge that fills up until the blow lands; the eye turns to the giant faster when he slips aside.
   ASSET SLOT (fight effects): FX_FRAG.decal the warning, fp the particles ===================== */
FX_FRAG.decal = `void main(){ vec2 p = vU * 2.0 - 1.0; float r = length(p), d, k;
    if (uS.x < 0.5) { d = min(1.0 - r, uS.z > 0.0 ? r - uS.z : 1.0); k = (r - uS.z) / (1.0 - uS.z); }
    else if (uS.x < 1.5) { d = min(min(1.0 - r, r - uS.z), (uS.y - abs(atan(p.x, p.y))) * r); k = r; }
    else { d = min((1.0 - abs(p.x)) * uS.w, 1.0 - abs(p.y)); k = vU.y; }
    if (d < 0.0) discard;
    float e = step(d, uE * 0.9), lit = step(k, uP), fr = step(abs(k - uP), 0.02);
    gl_FragColor = vec4(mix(uC * (0.6 + 0.4 * lit), uD, max(e, fr * 0.7)), (0.3 + 0.22 * lit + 0.6 * max(e, fr * 0.6)) * uA); }`;
const FXV = new THREE.Vector3(), FXH = new THREE.Vector3();
function fxClr(x, y, z, s) {   // 1 in the open, little when it stands between the eye and him
  if (!FG.on || FG.ph !== 'fight') return 1; const c = camera.position; FXH.set(FH.x - c.x, (FH.y || 0) + 0.9 - c.y, FH.z - c.z); const L = FXH.length() || 1; FXH.multiplyScalar(1 / L); FXV.set(x - c.x, y - c.y, z - c.z); const t = FXV.dot(FXH); if (t > L + 0.5 || t < -1) return 1; const q = Math.sqrt(Math.max(0, FXV.lengthSq() - t * t)), w = 0.9 * Math.max(0.2, t / L) + s * 0.7; return t < 2.2 ? 0 : q > w + 0.5 ? 1 : clamp((q - w) / 0.5, 0.14, 1);
}
const _fp__v43 = fp; fp = function (ty, x, y, z, vx, vy, vz, T, s0, s1, c0, c1, o) {
  if (ty === 0) { const m = Math.max(s0, s1), k = m > 0.7 ? 0.7 / m * (0.75 + 0.1 * Math.min(3, m)) : 1; s0 *= k * 0.8; s1 *= k * 0.8; c0 = _c0.set(c0).lerp(_fc1.set(c1 === undefined ? c0 : c1), 0.4).getHex(); o = Object.assign({}, o, { a: 0.8 * (o && o.a !== undefined ? o.a : 1) }); }
  else if (ty === 1) { s0 *= 0.6; s1 = Math.min(1, s1 * 0.6); o = Object.assign({}, o, { a: 0.6 * (o && o.a !== undefined ? o.a : 1) }); } _fp__v43(ty, x, y, z, vx, vy, vz, T, s0, s1, c0, c1, o);
};
const _fxGet__v43 = fxGet; fxGet = function (ty, a, b) { const o = _fxGet__v43(ty, a, b); if (ty === 'cone' || ty === 'wall' || ty === 'pillar' || ty === 'beam') o.u.uD.value.lerp(o.u.uC.value, 0.45); if (ty === 'decal' && a === undefined) { o.u.uC.value.set(0xb8142a); o.u.uD.value.set(0xff5a4a); } return o; };
