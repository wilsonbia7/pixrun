/* ===================== V41 · ONE PIXEL =====================
   The whole game is drawn on one grid: AW x AH art pixels, each APX() screen pixels wide (4 on a 1080 screen). World, sky, plates, signs, titles and
   the words of the start page and of the run all sit on it. Only the reading text of the inner pages keeps finer letters: at this size it would not fit.
   ASSET SLOT (pixel size): APX. The closer lens: CAMV. The air of each land: MOOD41 ===== */
const UIG41 = () => STATE !== 'menu' ? STATE !== 'over' && !OBA.open && !(FG.on && FG.ph === 'loot') : homePlain() && !CHO.on;   // where the small words sit on the grid too
//             light  colour vignette haze  bloom   what the land should feel like
const MOOD41 = [[1.05, 1.06, 0.22, 0.92, 1.00],   // forest: calm, warm
  [0.95, 1.00, 0.36, 1.12, 1.15],   // swamp: close, sick
  [1.00, 0.98, 0.32, 1.00, 1.00],   // clock tower: smoke of the evening
  [1.02, 1.14, 0.28, 0.90, 1.30],   // crystal: a dream
  [0.97, 1.08, 0.38, 1.05, 1.20],   // ash: heat
  [0.86, 1.06, 0.50, 1.10, 1.35],   // underworld: the dark
  [1.08, 0.94, 0.18, 0.95, 0.90],   // ice: wide and silent
  [1.08, 1.05, 0.22, 1.05, 0.95],   // desert: glare
  [0.95, 1.12, 0.36, 0.85, 1.40]];  // star valley: a holy night
const MD41 = { v: [1, 1, 0.3, 1, 1] };
function mood41() {   // after the lights of the frame are set
  const u = postMat.uniforms, B = worldBlend(dist), a = MOOD41[STATE === 'menu' ? curTheme : B.a % 9] || MOOD41[0], b = MOOD41[B.b % 9] || a, k = STATE === 'menu' ? 0 : B.k, m = MD41.v; for (let i = 0; i < 5; i++) m[i] = lerp(a[i], b[i], k);
  u.expo.value *= m[0]; u.vigK.value = m[2]; finMat.uniforms.softK.value = (QUAL.bloom ? PXK.soft : 0) * m[4]; const s = m[1]; if (u.satK) u.satK.value = SAT41 * s;
}
const SAT41 = postMat.uniforms.satK ? postMat.uniforms.satK.value : 1;
// ---- the lens: nearer to the runner, and the faster he goes the wider it opens
CAMV = Object.assign(camv(), { half: 0.455, y: 3.62, z: 4.35, ly: 1.12, lz: -9.2, min: 56, max: 96 });
const FOV41 = (s) => 11 * smooth(clamp((s - 11) / 19, 0, 1));
