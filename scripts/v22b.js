/* v22b · ANA MENÜ: the twelve menu buttons had grown into one tall stack down the middle of the screen, over the hero, who stood
   small behind it. The buttons now stand in two columns at the sides (five rows each) and the hero in the middle between them,
   larger (the menu camera narrows its view), with HİKAYE as the wide main button under him and YARIŞ beside it. A soft dark band
   behind the columns keeps the text readable over a bright sky, and HİKAYE gets a slow gold glow. */
const MSL_POS = { eq: [0, 0], ch: [1, 0], up: [0, 1], mis: [1, 1], pr: [0, 2], tr: [1, 2], pet: [0, 3], shop: [1, 3], enc: [0, 4], bk: [1, 4] };
function mslCols() {
  const cw = Math.max(120, Math.min(126, Math.floor((W - 20 - 110) / 2)));
  return { cw, xl: 8, xr: W - 8 - cw, y0: Math.round(H * 0.07) + 118, st: 30, h: 24 };
}
function msl(id) {
  if (id === 'st' || id === 'gh') {
    const tw = Math.min(W - 24, 330), gw = Math.round(tw * 0.4), sw = tw - gw - 6, x0 = Math.round(W / 2 - tw / 2), y = Math.round(H - 96) - 92;
    return id === 'st' ? { x: x0, y, w: sw, h: 26 } : { x: x0 + sw + 6, y, w: gw, h: 26 };
  }
  const C = mslCols(), [c, r] = MSL_POS[id];
  return { x: c ? C.xr : C.xl, y: C.y0 + r * C.st, w: C.cw, h: C.h };
}
// the menu's narrower view, so the hero fills the middle of the screen
function menuFov() { const k = smooth(clamp(menuK, 0, 1)); return lerp(BASE_FOV, Math.min(BASE_FOV, 60), k); }
function menuBands() {   // a soft dark band behind each column
  const C = mslCols(), y0 = C.y0 - 6, h = C.st * (1 + Math.max(...Object.values(MSL_POS).map((v) => v[1]))) + 6;
  ctx.globalAlpha = 0.28; R(ctx, C.xl - 4, y0, C.cw + 8, h, 14); R(ctx, C.xr - 4, y0, C.cw + 8, h, 14); ctx.globalAlpha = 1;
  ctx.globalAlpha = 0.55; for (const x of [C.xl - 4, C.xr - 4]) { R(ctx, x + 6, y0, C.cw - 4, 1, 9); R(ctx, x + 6, y0 + h - 1, C.cw - 4, 1, 9); R(ctx, x, y0 + 3, 2, 2, 9); R(ctx, x + C.cw + 6, y0 + 3, 2, 2, 9); } ctx.globalAlpha = 1;   // thin gold edges
}
function drawStoryBtn() {
  const { x, y, w, h } = msl('st'), k = 0.5 + 0.5 * Math.sin(time * 2.4);
  ctx.globalAlpha = 0.25 + 0.35 * k; R(ctx, x - 3, y - 3, w + 6, h + 6, 9); ctx.globalAlpha = 1;
  drawStoryBtn__v29();
}
function drawMenu__v5() { menuBands(); drawMenu__v5__v29(); }
