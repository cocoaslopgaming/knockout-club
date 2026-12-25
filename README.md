# KNOCKOUT CLUB

A single-file HTML5 canvas boxing brawler. Eight fighters, two specials + one super each, four arenas with per-arena chiptune music, a career ladder, local 2P versus, touch controls, and an installable PWA shell. No build step, no dependencies — open `index.html` and fight.

**Live:** https://cocoaslopgaming.github.io/knockout-club/

## Controls

### Player 1 — keyboard + mouse (1P)
| Action | Key |
|---|---|
| Move | `A` / `D` (double-tap = dash) |
| Hop | `W` |
| Block | `S` |
| Throw (unblockable) | `T` |
| Jab | `J` or left mouse |
| Heavy | `K` or right mouse |
| Special 1 | `E` (or `L`) |
| Special 2 | `Q` |
| Super (meter full) | `R` |
| Pause | `P` / `Esc` |
| Mute | `M` |

Arrow keys also drive P1 in 1P mode (move/hop/block aliases).

### Player 2 — keyboard (2P versus, one keyboard)
| Action | Key |
|---|---|
| Move | `←` / `→` (double-tap = dash) |
| Hop | `↑` |
| Block | `↓` |
| Jab | `,` |
| Heavy | `.` |
| Special 1 | `/` |
| Special 2 | `RShift` |
| Super | `Enter` |

### Touch (phone)
- **Left zone:** virtual stick — drag to move, swipe up to hop.
- **Right cluster:** `JAB` `HVY` `BLK` (hold) `SP1` `SP2` `SUP` `THR`.
- Tap the `II` button (top-right) to pause. Landscape only; the game asks you to rotate in portrait.
- Force touch UI on desktop with `?touch=1` in the URL.

## Modes
- **Quick match** — pick your fighter, pick a rival, pick an arena, best of 3 rounds (60s each, KO or time decision). CPU level: EASY / NORMAL / HARD (reaction speed, damage, block rate, super usage).
- **2P versus** — local human vs human, both fighters tracked in the win/loss records.
- **Career ladder** — pick your fighter, face 7 shuffled rivals; each win makes the next rival sharper (faster reactions, more damage). Win all 7 to clear the ladder; best run is saved.
- **Attract mode** — the title screen runs a live AI-vs-AI demo fight behind the logo (toggleable with the ATTRACT button).

## Specials per fighter
| Fighter | SP1 (`E`) | SP2 (`Q`) | Super (`R`) |
|---|---|---|---|
| BULL MACK | BULL RUSH — charging monster hook | STUNNER — close-range daze | MEGA MACK DOWN |
| SWIFT LENA | FLASH FLURRY — 3 fast hard punches | PHANTOM STEP — invincibility backdash | TIME SLIP — enemy slow-mo + flurry |
| IRON IVAN | IRON STANCE — 55% damage reduction 4s | SECOND WIND — heal 16 | METEOR SLAM |
| VIPER XIAO | VENOM FLOW — poison-coated gloves | SERPENT LEECH — life steal | SNAKE STORM |
| CANNON COLE | CANNON SHOT — ranged shockwave fist | OVERHAND — slow guaranteed-KD hook | CANNON BARRAGE |
| MASQUE MITZ | COUNTER FEINT — eat a hit, auto-counter | SMOKE OUT — untouchable reposition | THOUSAND HANDS |
| BRUISER BUD | ADRENALINE — +40% speed/+25% damage 4s | FLOOR SWEEP — low KD sweep | BULL DOZER |
| DISCO DANO | DISCO DAZE — spin stun | HANDS OF STONE — parry stance | DISCO FINALE |

Core mechanics: chip damage on block (guard never fully stops), stun bar → DIZZY window, throws beat blocking but lose to counter/parry stances, combo damage scaling past 3 hits, super meter from hits/blocks/parries, knockdowns and KO slow-mo with punch-cam.

## Deploy notes
- Pushing `main` auto-deploys via GitHub Pages (~60s). Verify a rollout with:
  `curl -sL https://cocoaslopgaming.github.io/knockout-club/ | grep -q "v2.0"`
  (grep the exact version tag as it appears in `index.html`).
- **SW cache bump rule:** every ship that changes `index.html` must bump `BUILD` in `sw.js` (currently `KOCLUB-v2`) and the `sw.js?v=N` query in the registration call, so returning installs purge the old cache instead of sitting on a stale worker.
- The game is a single file: `index.html`. `sw.js`, `manifest.webmanifest`, and the two PNG icons are the only other served assets.

## Dev notes
- `window.GAME` is the debug hook: `screen`, `fight`, `player`, `enemy`, `pickYou/Rival/Arena`, `difficulty` (+`setDifficulty`), `mode2p`, `attract`, `demo`, `records`, `career`, `hits` (live UI hitboxes), `touchBtns` (touch button rects), `tick(dt)` to drive frames manually (headless tabs throttle rAF — never trust the loop), `startFight`, `setPick`, `setTouch`, `careerStart/ladderNext/ladderEnd`, and `errors` (must stay empty).
- Headless verification pattern: extract the `<script>`, `node --check` it, then run it in a Node VM with stubbed DOM/canvas/AudioContext and drive `GAME.tick` — see the night harnesses in the agent scratch dir (`night6_harness.js`, `night7_harness.js`). Probes to keep green: zero-error boot, a scripted full KO match, 2P + career boot paths, touch button rects disjoint from HUD rects.
- Balance probes: AI-vs-AI across all 28 matchups × 3 seeds; watch per-fighter win % (target: nobody ≥72% or ≤28%) and per-round KO time (fun band ~20–45s of clean fighting).
- Storage keys are built from `charCodeAt` arrays (sanitizer-safe); verify written keys numerically, never by echoed strings.