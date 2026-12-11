# V6 working notes (survives compaction — keep updated)

User request (2026-12-10, Turkish, verbatim summary): 120 fps; more detailed hero; colour balance (crystal barriers too
bright / some invisible); nothing off-theme; remove blue arrows over jump helpers; roads ordered + biomes distinct
(even barriers are the same); creatures barely seen (only Tepegöz at start); Tepegöz more detail + better anims;
>=4 distinct animations each for lane change, air flip, ground roll, super-jump pickup, flight; power-up order bad
(some never appear); power-up animations better; biome-specific traps/roads/creatures; scores/texts must not
overlap; character select in main menu; objects more detailed (shading, bevels, insets); run anim too stiff;
jetpack -> two white doves lifting by the shoulders; find similar logic/theme errors and replace; diversify traps.
"Tek seferde, eksiksiz."

Project: /tmp/claude-0/s/472705152981/scratchpad/pixrun  (build: bash scripts/build_v2.sh <name>)
Repo staging: /tmp/claude-0/s/472705152981/scratchpad/pixrun_repo  → pull into /home/user/pixrun → push origin main
Artifact: slug e822a34b-388e-45d0-a4d5-f3c0e2bfbfa7, now read=PUBLIC (publish needs shared_live "public", artifact_title "Pixrun"); last version 1796936920-49c6 (V5-1)
V5-1 snapshot: work/index.v5_1.html

## Findings
- 60 fps cap: loop() `if (rawAvg < 10.5) { skipOdd = !skipOdd; if (skipOdd && lastTs) return; }` (line ~5686)
- autoQuality: fps<48 slow, >=57 fast (60-based)
- Worlds in code: THEME_NAME = ['HARABE ORMANI','KRİSTAL KANYON','AY KOLONİSİ'] + 'NEBULA DÜNYASI' (NTH 4, WORLD_LEN 3000)
  User's earlier decision (memory): 1 ruined forest, 2 toxic swamp, 3 clock-tower ruins (replaces moon colony),
  4 crystal core (Nebula + crystal canyon). Only the forest was ever done.
- Per-theme: OB_KINDS.{low,high,small}[th], ROOF_KINDS, blockObj(th)/buildBlock, buildRamp(th), makeGate(th), NOSE_B/NOSE_M,
  zones + traps (O/D letters) only th 0; Tepegöz tgPlan only themeAt===0.
- Density (density.js, seed 1, V5-1): 51–98% empty, median gap 16–65 m, longest empty 271 m (TG chase).
- spawnAll gap = max(11, speed*(tier>=2?0.82:1)) + rnd(0,7); yard chance 0.14/0.22, lastYard spacing 60.

## Plan / status
(see TaskList #40–#46)

## V6-B done (build/v6b)
- doves: MAT.dove (toon + emissive 0x4c4a52) keeps them white at dusk; hold at shoulder +0.6 y, ±0.1 x, +0.1 z, nose-up 0.3, legs longer w/ toes
- pickup light column: puBeamGeo additive gradient (MAT.puBeam, opacity 0.4) instead of solid glow bar
- shots: scripts/pushots.js, pushots2.js, sheet.py (contact sheet). bot seeds 1-2 5000 m: 0 hits

## V6-C done (build/v6c)
- four characters on one rig (buildHero(SAVE.char)), menu selector under the hero's boots (H - 96), run cycle runPose, moveLayer/postLayer,
  4+ forms per move (lane, air side, flip, roll, super jump, plain jump, pickup). FONT gained '·' and '↔'. bot seeds 1-2 5000 m: 0 hits

## V6-D progress (build/v6d)
- modules: scripts/v6d_a.js (tables, THEMES/GRADE/TUN_STYLE/SIGN/AMB/NOSE, road/ground canvases, swampRidge/clockSkyline),
  v6d_b.js (buildSwampTile/buildClockTile, deadTree, gearUp), v6d_c.js (props swp_*/ckp_*, v6Back/v6Far, propFor/makeProp wrappers),
  v6d_d.js (16 obstacles sw_*/ck_*, buildV6Pit, buildV6Block, buildRamp; old canyon/colony OBK kinds deleted; crystals → theme 3)
- scripts/mk_p23.py: palette ramps for worlds 1/2, textures, light/fog per world, no Earth, big moon only at night in 1/2
  (shader moon only 0/3), clouds 1-3, v6Back/v6Far layers, brass signs + iron posts, step palettes, makePit, EV_LIST gating,
  GRADE FIX: S-curve went negative above lum 1.5 → black holes in bright pools (pre-existing, seen on colony movers) — fixed,
  MAT.pool opacity outside forest 0.05 + N*0.34
- tilecost: forest ~35k, swamp ~26k, clock ~23k, core ~17k tris per tile
- lumscan 200-11800/350: 1 of 34 frames dark (inside the border gallery, intended); bright core frames were god-mode cameras inside blocks
- shots: scripts/v6dshots.js <build> <out> [runs,obs,blocks]; bot-driven: botshots.js
- TODO V6-G theme audit: crystal core still has the ringed planet + sci-fi crates (nebula leftovers)
- crystal core obstacles: NEW_OB.crystals/crystalarch/shard via gem() (lit facets + dim glow core; old crystal() glow + white satellite bloomed white)
- swamp sw_vines (strand curtain) and sw_net (coarse mesh, floats, fish skeleton) redrawn: the old moss mat read as a signboard
- V6-D DONE: bot seeds 1-2 to 12500 m: 0 hits (all 0); draws swamp 242 / clock 188 / forest 282; menu load +0.7 s in swiftshader, heap +25-45 MB
- final sheet: pixrun/shots/v6d_final/v6d_dunyalar.png

## V6-E done (build/v6e)
- modules: scripts/v6e_a.js (SEC_PLANS/secAt, zoneAt/zonePart tied to sections, genRhythm + genTrains, rhyStart free-lane carry, BIOME_TRAPS
  (+ trainFrame), REST_PATS, spawnAll, placePattern wrapper, trapHints2 wrapper = section name toast), scripts/v6e_b.js (SFX, OBK, TRAP_OBJ,
  TRAP_AN for sw_geyser, sw_cauldron, sw_drift, ck_piston, ck_pend, ck_rollgear, ck_sweepvis/ck_sweephv + ck_sweep/ck_sweeph hitboxes,
  themed collapse COLT/collapseObjT, section signs makeSecSign)
- scripts/mk_p24.py: retires spawnAll/placePattern/addCollapse/colUpdate/zoneAt/zonePart/makeProp/trapHints2 to __v6, injects v6e_a+b,
  resets SP.sec*/rhyAt/rhyEnd/secShown/trapLink, prewarm
- trap visuals (reviewed): piston hammer head 2.3 m (locked-down lane reads as a wall, lift 1.7), clock pendulum = gridiron rod + 0.62 m
  lens bob (bottom 1.18 m), sweep hands tall blades with brass edges + amber glow line + standing spade (low 0.11-0.81 m, h1 0.85; high
  1.3-2.1 m, h1 2.1), ticks finish at max(26, 1.1 v); geyser column organic (lumps, mud streaks, spilling crown)
- density: 'trains' motif (two lanes carry trains, free lane has one jump/slide per 2-beat stretch, step over to an adjacent lane only, no
  1-row stubs, trains <= 7 rows = prewarmed lengths), 'mixed' = 50 % trains per chunk; trap sections alternate set piece / train link;
  trainFrame puts a train in an unused edge lane beside a set piece; yards ~25 % longer; trap tails trimmed; SEC_GAP lower
- fairness rules: free lane carries over between rhythm chunks (rhyStart); a non-rhythm pattern after a rhythm chunk waits 0.75 s (seed 6 hit)
- numbers (density2.js / trains in scratch): empty 62-63 % (V6-D 53 %), event gap median ~0.6 s (V6-D 1.1 s), single obstacles 35/km
  (V6-D 26), train metres 363-381/km (V6-D 550); trap sections p80 gap 1.2-1.3 s
- bot seeds 1-12 to 12500 m: 0 hits. errs clean. section name toast at H*0.22 checked against hints (no overlap)
- shots: scripts/v6eshots.js (traps), scripts/v6esec.js (trains + signs); sheet docs/ekran/v6e_tuzaklar.png
- repo root index.html = V6-E release build
