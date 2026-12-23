#!/usr/bin/env python3
# V38-E · the nine lands as pixel art (scripts/v38land.js, pictures v38landart.js)
import sys; sys.path.insert(0, 'scripts'); from v38lib import Page
p = Page('mk_p138'); rd = lambda f: open('scripts/' + f, encoding='utf-8').read()
p.add(rd('v38landart.js') + rd('v38land.js'))
p.rep('  fsPass(skyArt, SKR);\n', '  sky38(a, b, k); fsPass(skyArt, SKR);\n')
# the roadside: pictures in place of the old props (creatures and signs of events stay)
p.swap('spawnProps', 'function spawnProps(ahead) { fldStep(Math.min(ahead, 230)); nebPosts(dist + ahead); }')
p.old('resetProps', 'v38'); p.add('function resetProps(z0) { resetProps__v38(z0); BR38.clear(); fldReset(z0); }')
p.old('syncProps', 'v38'); p.add('function syncProps() { syncProps__v38(); fldDraw(); brgDraw(); }')
p.old('clearProps', 'v38'); p.add('function clearProps(side, z0, z1, xmax) { clearProps__v38(side, z0, z1, xmax); if (xmax > 7.6) brgOff(z0, z1); else EV_CLEAR[EV_CLEAR.length - 1].lo = 1; fldClear(side, z0, z1, xmax); }')
# road and ground
p.old('syncTiles', 'v38')
p.rep("const wz0 = k * TILE, th = themeAt(wz0 + 1), v = Math.floor(hash(k * 7 + 3) * 4), zone = zoneAt(wz0 + 1), part = zone ? zonePart(wz0 + 1) : 0, key = th + ':' + v + ':' + zone + ':' + part;",
      "const wz0 = k * TILE, th = themeAt(wz0 + 1), v = Math.floor(hash(k * 7 + 3) * 4), br = brg38(wz0 + 1), z_ = zoneAt(wz0 + 1), zone = z_ === Z_BRIDGE ? 0 : z_, part = zone ? zonePart(wz0 + 1) : 0, key = th + ':' + v + ':' + zone + ':' + part + ':' + br;")
p.rep("""      const g = tileGeo(th, v);
      t.road.geometry = g.road; t.road.material = zone ? MAT_ROAD_Z[zone] : MAT_ROAD[th];
      t.ground.geometry = g.ground; t.ground.material = MAT_GROUND[th];""", """      const g = tile38(th, v), D = br ? deck38(th) : null; g.deco = g.decoGlow = null;
      t.road.geometry = g.road; t.road.material = gmat38(th, br ? 'b' : 'r');
      t.ground.geometry = g.ground; t.ground.material = gmat38(th, 'g'); t.ground.visible = !br && !REALM.on; t.D = D;""")
p.rep("    if (d) { t.deco.geometry = d; t.deco.visible = true; } else t.deco.visible = false;", "    if (t.D && !REALM.on) { t.deco.geometry = t.D.lit; t.deco.visible = true; if (t.D.glow) { t.glow.geometry = t.D.glow; t.glow.visible = true; } else t.glow.visible = false; continue; }\n    if (d) { t.deco.geometry = d; t.deco.visible = true; } else t.deco.visible = false;")
p.add('function syncTiles() { syncTiles__v38(); }')
p.rep("  if (themeAt(wz) === 0 && zoneAt(wz) !== Z_STONE) return false;   // the forest's", "  if (brg38(wz)) return false;\n  if (themeAt(wz) === 0 && zoneAt(wz) !== Z_STONE) return false;   // the forest's")
# nothing is built any more that nobody sees: of the old props only signs, camps, crossings and creatures are left
p.rep("  for (let th = 0; th < NTH; th++) for (let v = 0; v < 4; v++) tileGeo(th, v);", "  const L38 = land38Warm();")
p.rep("  for (const n of PROP_NAMES) tmp.push(poolGet('p:' + n, () => makeProp(n)));", "  for (const n of PROP_NAMES) if (/^(cr|sec|sign|ayr|gz|kmp):/.test(n)) tmp.push(poolGet('p:' + n, () => makeProp(n)));")
p.rep("  for (const n of NEB_PROPS) tmp.push(poolGet('p:' + n, () => makeProp(n)));", "  for (const n of NEB_PROPS) if (/resonator|dpost|arch/.test(n)) tmp.push(poolGet('p:' + n, () => makeProp(n)));")
p.rep("...MAT_ROAD, ...MAT_ROAD_Z.filter(Boolean), ...MAT_GROUND, ...Object.values(GATE_MATS)]", "...L38, ...Object.values(GATE_MATS)]")
# nights with light in them: calm, not gloomy
p.old('lightFor', 'v38'); p.add('function lightFor(th) { lightFor__v38(th); hemi.intensity *= 1 + 0.42 * nightF; sunL.intensity *= 1 + 0.34 * nightF; }')
p.done()
