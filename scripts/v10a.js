/* ===== V10-A · GENİŞ KAMERA: a wider, airier view. The horizontal half-view grows (0.41 -> CAMV.half at the hero's depth), the
   camera sits a little higher and further back and looks further down the road, so more of the road and its sides is in view
   while the three lanes still fill the screen. Dash / turbo FOV kicks, camLift, shake and the menu camera are kept. ===== */
var CAMV;   // var + camv(): onResized can run before this line
function camv() { return CAMV || (CAMV = { half: 0.5, y: 3.9, z: 4.9, ly: 1.15, lz: -9.5, min: 58, max: 92 }); }
function onResized() {
  onResizedGL();
  const C = camv();
  BASE_FOV = clamp((2 * Math.atan(C.half / (W / H)) * 180) / Math.PI, C.min, C.max);
  camera.fov = BASE_FOV;
  camera.updateProjectionMatrix();
}
function updateCamera(dt) {
  const k = smooth(clamp(menuK, 0, 1)), C = camv();
  if (camKick > 0) camKick = Math.max(0, camKick - dt * 1.5);
  const rx = camX, ry = C.y + camLift + camKick * 0.8, rz = C.z;
  const lx = camX * 0.5, ly = C.ly + camLift * 0.8 + camKick * 0.5, lz = C.lz;
  const sw = Math.sin(time * 0.25) * 0.4;
  const mx = 1.45 + sw, my = 1.0, mz = -2.95, mlx = 0.12, mly = 0.84, mlz = 0;
  camera.position.set(lerp(rx, mx, k) + shakeX * 0.03, lerp(ry, my, k) + shakeY * 0.03, lerp(rz, mz, k));
  _look.set(lerp(lx, mlx, k), lerp(ly, mly, k), lerp(lz, mlz, k));
  camera.lookAt(_look);
  if (k < 0.5) camera.rotation.z += -curve * 120 - (PL.x - camX) * 0.004;
}

/* ===== V10 · HER ŞEY AÇIK: in the development build (test mode on) everything that is added is open to try: every outfit, every
   trail; later phases (items, chests, companions, creator parts) ask allOpen() too. The friends build (test mode off) keeps the
   normal unlocks. ===== */
function allOpen() { return !!SAVE.testRev; }
function ofOwned(id, k) { return allOpen() || ofOwned__v10(id, k); }
function trState(T) { const r = trState__v10(T); if (allOpen() && T) r.own = true; return r; }
if (allOpen()) for (const T of TRAILS) trGive(T.k, true);
