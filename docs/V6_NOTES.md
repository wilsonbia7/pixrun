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

## V6-F done (build/v6f)
- modules: scripts/v6f_a.js (Tepegöz: face, lid blink, jaw roar, sheepskin, belt, bracers, sandals; tree sweep tg_sweepvis/tg_sweep;
  crFill; new tgPlan/tgUpdate; tgNext offsets 800/1800 per 12 km loop), v6f_b.js (creature framework CR/CR_SLOTS/crPlan/crUpdate/crRel/
  crAct/crSweep*, cr_markvis red danger mark; Evren + Albastı), v6f_c.js (Karakuş + Yelbegen). scripts/mk_p25.py retires buildTepegoz,
  tgPlan, tgUpdate, tgNext, dedups row hints (one hint per row), adds crReset to the spawner reset and prewarms every creature.
- slots: forest Tepegöz at 800/1800 of the world; swamp Evren 800, Albastı 1800; clock Karakuş 800 + 1800; core Yelbegen 800 + 1800.
  Each encounter: intro (name card + cry), 5-6 attacks at 3U spacing (U = max(15, speed)), coins per attack, end bonus 2000 x mult.
  crPlan drops an encounter that would cross the next world boundary (nb - 70).
- attacks (all locked to arrival, standard hitbox kinds): Evren bite = wall (change lane), hump = low (jump), arch = high (slide);
  Albastı claw = wall, hair = low, reach = high; Karakuş dive = wall, bell drop = low, wing sweep = high; Yelbegen fire = wall,
  frost ridge = low, flame jet = high; Tepegöz rock / wave / tree sweep / fists.
- readability fixes from the shots: Evren and Albastı were near invisible at night → bigger, closer to the road, glowing spots, wisps,
  pale robe; Evren's arch coil and Albastı's reach arms were above their hitboxes → lowered; Albastı/Karakuş sweep poses jumped → fade;
  Yelbegen used a frost head for fire → head 4 (fire) / head 2 (frost).
- tests: bot seeds 1-6 to 12500 m: 0 hits; botenc (seeds 3, 5) saw all 8 encounters fire; errs clean. shots: scripts/v6fshots.js
  <build> <out> [prefix]; sheet docs/ekran/v6f_yaratiklar.png

## V6-G done (build/v6g3)
- scripts/v6g.js + scripts/mk_p26.py (theme audit):
  - crystal core sky: cracked crystal moon with glowing veins and a halo instead of the ringed planet (planetCanvas)
  - corecrate: stone reliquary, bronze straps, glowing tamga, crystals through the lid; pickup text 'KRİSTAL SANDIK!'
  - laserbar → crystal eaves (crystals hang to 1.2 m: slide under); lasergate → gate of bronze chains with crystal pendants (the far-off
    flicker removed); gravvent → wind well; gravramp → crystal-veined stone ramp; magpad → Kut stone; springpad → crystal bloom
    (no chevrons / arrows on any helper); neb_pipe → fallen column; neb_sentry → floating guardian crystal; neb_beacon / neb_lamp →
    stone posts with bronze lanterns; the GÖK GEÇİDİ sign is a stone tablet in a bronze frame (no hazard stripes). Hitboxes unchanged.
  - core sign texts (SIGN_TXT[3]), three new tips (red mark, creatures telegraph, Tepegöz tree sweep), asset catalogue names
  - addPU: the Nebula's 18 % extra shields removed (the bag decides in every world); end screen 'JETON' → 'ALTIN'
  - debug PIXRUN.jump clears the opening world card (test shots showed BÖLGE 1 HARABE ORMANI in other worlds; real play was right)
- density (found in the regression): the 8 encounters cover ~40 % of 12 km and had nothing between their attacks (one event per 3U,
  max gap 12 s; they also sat where yards with trains used to be) → crGapFill (v6f_b.js): two static rows between attacks (row 1 never in
  the next attack's coin lane, row 2 never in that lane nor the next attack's lane; 1 obstacle per row at tier 0, 2 from tier 1), and
  crFill's intro uses 'mixed', the outro 'trains'. density2 seed 1: empty 79 % → 70 % (V6-E 62 %), event gap p80 1.0-1.3 s in every
  section, max 4.6 s (was 12.3 s)
- checked and left as is: BÖLGE n card numbering (themeAt switches at the boundary, floor is right), warp rings / star shards (fit the
  falling-star core), PU names (MIKNATIS TAŞI, AK GÜVERCİNLER, KARTAL TÜYÜ), no user-facing 'JETPACK' text left
- shots: scripts/v6gshots.js <build> <out>, scripts/propiso.js <build> <png> (isolated models); sheet docs/ekran/v6g_cekirdek.png

## V6-H done (build/v6h): full check + friends build
- full check on v6g3: bots 1-12 x 12.5 km (seed 9: 2 side hits at 2798 m, forest end, train pattern c..|cBB|LBB..., bot had no plan;
  not reproduced in 5 reruns, a 24-seed forest sweep to 3 km or the v6h regression: runs are not bit-exact because menu frames before the
  bot starts consume Math.random; botdump.js re-seeds at bot start and snapshots the road at the first real hit), botenc 13-14 (8/8),
  errs, smoke, death, revive (all PASS), uistress 360x640 / 412x915, density 1-2, pushots / charshots / moveshots reviewed, 36 km
  longrun: heap 250 -> 271 MB flat, textures 61 -> 89 and flat, geometries 401 -> 939 with shrinking growth (cache filling, no leak)
- mk_p27.py: crystal core warp gates every 500 m threw away a long yard picked in front of them and left 200-270 m of bare road (8-12 s).
  yardEnd() cuts yards to end before the next warp; a pattern dropped for a warp is replaced by crFill(..., 'mixed') up to the gate.
  gaps.js (density + every gap > 3.5 s with the spawner decisions around it) found it
- mk_app.py -> app/www: local three.js, revive rule fixed to Kut (chip removed, pause panel 266 -> 238 px), PWA manifest / icons /
  iOS meta / service worker, __pxBack / __pxSleep / __pxWake hooks; android/: Java WebView shell (assets via appassets.androidplatform.net,
  immersive, portrait, keep screen on, cut-out padding, back = pause/resume/menu/exit); .github/workflows/uygulama.yml: Pages + APK release
