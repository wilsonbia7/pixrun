import json
sec=open('patches/hazards_section.js').read()
P=[]
marker="/* ===== Pixrun 3D · player (logic + articulated astronaut), power-ups, Glitch ===== */"
P.append([marker, sec+marker])
P.append(["  const d = cached('pit:' + kind, () => buildPit(kind));",
          "  const d = cached('pit:' + kind, () => (kind === 'plankgap' || kind === 'spikepit' || kind === 'deeppool' ? buildZonePit : buildPit)(kind));"])
P.append(["  if (OBK[kind].t === 'pit') return poolGet('ob:' + kind, () => makePit(kind));",
          "  if (OBK[kind].t === 'pit') return poolGet('ob:' + kind, () => makePit(kind));\n  if (kind === 'roller') return poolGet('ob:roller', makeRoller);"])
P.append(["    const g = makeModel(cached(key, () => v === 'plat' ? buildPlatform(rows * ROW) : buildBlock(th, mover, rows * ROW)), true, MAT.vcBlk);",
          "    const g = makeModel(cached(key, () => v === 'plat' ? buildPlatform(rows * ROW) : v === 'ruin' ? buildRuinWall(rows * ROW) : buildBlock(th, mover, rows * ROW)), true, MAT.vcBlk);"])
P.append(["  const kL = pick(OB_KINDS.low[th]), kH = pick(OB_KINDS.high[th]), kS = pick(OB_KINDS.small[th]);\n  for (let l = 0; l < 3; l++) {",
          "  const kL = pick(OB_KINDS.low[th]), kH = pick(OB_KINDS.high[th]), kS = pick(OB_KINDS.small[th]);\n"
          "  // forest ground zones swap in their own hazards where each obstacle actually stands (one pick per zone and pattern, so a pattern stays readable)\n"
          "  const zk = {}, kAt = (base, slot, zc) => { if (th !== 0) return base; const zn = zoneAt(zc), zl = ZONE_KINDS[zn]; if (!zl || !zl[slot]) return zonePit(base, zc); const key = zn + slot; return zonePit(zk[key] || (zk[key] = pick(zl[slot])), zc); };\n"
          "  for (let l = 0; l < 3; l++) {"])
P.append(["        const plat = th !== 2 && Math.random() < 0.45; o.plat = plat; o.obj = blockObj(th, false, nr, plat ? 'plat' : ''); o.obj.position.set(laneX(lane), 0, zOf(blk));",
          "        const ruin = th === 0 && zoneAt(blk + 0.5) === Z_RUIN, plat = !ruin && th !== 2 && Math.random() < 0.45; o.plat = plat; o.obj = blockObj(th, false, nr, ruin ? 'ruin' : plat ? 'plat' : ''); o.obj.position.set(laneX(lane), 0, zOf(blk));"])
P.append(["        case 'L': addObs(kL, lane, z + RR / 2, th); break;\n        case 'J': addObs(kL, lane, z + RR / 2, th); coinArc(lane, z + RR / 2, k); break;\n        case 'H': addObs(kH, lane, z + RR / 2, th); break;",
          "        case 'L': addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); break;\n        case 'J': addObs(kAt(kL, 'low', z + RR / 2), lane, z + RR / 2, th); coinArc(lane, z + RR / 2, k); break;\n        case 'H': addObs(kAt(kH, 'high', z + RR / 2), lane, z + RR / 2, th); break;"])
P.append(["      o.obj.position.x = o.sh.x;\n    }\n  }",
          "      o.obj.position.x = o.sh.x;\n    }\n    else if (o.kind === 'roller') { const w = o.obj.userData.wheel; if (w) w.rotation.x += dt * 2.4; }\n  }"])
P.append(["  for (const th of [0, 1]) for (let r = 1; r <= 14; r++) IDLEQ.push(() => poolPut(blockObj(th, false, r, 'plat')));",
          "  for (const th of [0, 1]) for (let r = 1; r <= 14; r++) IDLEQ.push(() => poolPut(blockObj(th, false, r, 'plat')));\n  for (let r = 1; r <= 14; r++) IDLEQ.push(() => poolPut(blockObj(0, false, r, 'ruin')));"])
json.dump(P, open('patches/p3.json','w'))
print(len(P))
