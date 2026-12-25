# KNOCKOUT CLUB — overnight progress log

Single-file game: `index.html` in this repo. Live: https://cocoaslopgaming.github.io/knockout-club/
Version tag shows in the title screen bottom-right corner.

## Overnight iteration protocol (for the night-shift agent)
1. Pick the next UNDONE batch in the Backlog below (or a polish pass if all done).
2. Implement it in `index.html` (single file, no new dependencies, keep touch controls + `window.GAME` debug hook working).
3. Verify before shipping:
   - extract the `<script>` and `node --check` it
   - headless smoke: load `http://127.0.0.1:8899/` (server may need relaunching: `python3 -m http.server 8899` in this dir, background), probe `window.GAME.errors` empty, tick frames, run a 2-3 probe test of the new feature through the GAME hook or synthetic input
   - if anything fails: `git revert` the commit (or checkout the file back), log the failure under Backlog, move on
4. `git add -A && git commit -m "night-N: <summary>" && git push` — GitHub Pages auto-rebuilds (~60s).
5. Update THIS file: mark the batch DONE with a one-line summary + date.
6. Final response = 2-4 line changelog entry for the morning digest. Keep it punchy.

Guard: if `/Users/vinnie/boxing-game/.nightlock` exists and is <20 min old, another run is active — reply "skipped (lock)" and do nothing. Otherwise create the lock at start, delete at end.

## DONE
- **night-4 (2026-12-24):** 4th arena MIDNIGHT SUBWAY (tiled wall, tunnel mouth, flickering fluorescents, yellow safety line, train every ~20s of fight time with headlight sweep + low-noise rumble + ring light-flash; arena-select grid extended 3→4 cards) + CAREER LADDER mode (title button → pick your fighter → 7 shuffled rivals, AI reaction trim step*0.12 (floor 0.45) + damage bump step*0.08 per win, interstitial between fights with next-opponent portrait + CONTINUE, LADDER CLEARED / LADDER ENDED + RETRY screens, best run persisted in localStorage under a chr()-built key verified numerically). Verified headless via Node VM harness (browser_exec blocked in unattended session): 47/47 checks — zero-error boot, 4-card grid hitboxes, subway fight + train schedule (fires ≤21s, ends, re-fires ~20s later), full ladder flow incl. loss-ends-run and 7-win clear, storage key charCodes verified in-page, record survives simulated reload, losing run never clobbers best. Found + fixed mid-verification: CONTINUE didn't re-arm ladder.active (win #2 fell through to normal result screen). v1.7.
- **night-3 (2026-12-24):** per-arena chiptune music (16-step WebAudio sequencer, square lead + triangle bass + noise hats, one note-table per ARENAS[] entry at 122-136bpm, look-ahead scheduling on the AC clock, starts/resumes via initAudio, ducks ~40% during KO slow-mo + round-end banners), mute toggle (title SOUND button + M key, silences music+SFX via master gain), crowd hype meter (0-100, rises on landed hits/combos/supers/KD/KO, decays 5/s, HUD bar under round pips, crowd dots bob faster+harder and ambient bed gain rises with hype, 'oooh' noise stings on big hits at hype>55), KO punch-cam (camera eases to ~1.25x toward the falling fighter during slowmoT, eases back after; HUD outside the transform). Verified headless via Node VM harness running the real script: 22/22 checks (AC-null guards, mute via M+button, scheduler keeps scheduling w/ advancing clock, hype rise/decay, KO slowmo + camZoom >1.05 during and back to 1 after, zero errors). v1.6.
- **night-2 (2026-12-24):** throws/grabs (`T` key + THR touch button, 0.5s windup, ~80px, unblockable — beats blocking, countered by counter/parry stances — 10-14 dmg + guaranteed knockdown; AI throws when player turtles), per-fighter stun bar (thin strip above HP bars; clean hits +8/+16 heavy, chip +dmg*0.6, cools 5/s; full bar = 1.5s free 'stun' dizzy window w/ stars + reset), double-tap A/D or arrows within 0.25s = 0.18s dash burst (~120px, speed-line particles, blocked while punching/hurt/stunned). Verified headless: throw beats block w/ KD, dash dx=121px, stun→dizzy→reset, touch THR fires throw, 0 errors. v1.5.
- **night-1 (2026-12-24, pre-night session):** super meter (builds on hits/blocks/perfect parries), 8 cinematic supers on `R`/SUP button (MEGA MACK DOWN, TIME SLIP enemy-slow-mo, METEOR SLAM, SNAKE STORM, CANNON BARRAGE 3-projectile stagger, THOUSAND HANDS, BULL DOZER super-dash KD, DISCO FINALE), KO slow-mo (global time scale 0.3 for 1.1s), perfect-parry window (first 0.2s = +20 meter + longer stun), combo damage scaling past 3 hits, AI uses supers when meter full. v1.4.

## Backlog (next overnight batches, in order)
- **night-5:** local 2-player VERSUS mode (P2: arrows move, `,` jab `.` heavy `/` special, right-Shift block) + difficulty select on title (AI reaction time + damage multipliers).
- **night-6:** attract mode on title (AI vs AI demo fight behind the logo) + win/loss record on character cards + PWA (manifest, hand-rolled icons, network-first service worker so installs self-update).
- **night-7:** balance pass using probe data (hit damage/duration tables), bughunt sweep across all 8x8 matchups, touch layout tuning for small phones, README.md.
- **polish passes:** anything still buggy or flat after the backlog; consider hit-stop feel, ring-corner drama, announcer-style SFX stings, more trunks patterns, palette swaps.

## Notes for the night agent
- The `window.GAME` hook exposes: screen, fight, player, enemy, pickYou/Rival/Arena, pickMode, result, slowmo, camZoom, muted, hype, charIdx, arenaIdx, career, bestLadder, careerPending, trainT, trainFlash, hits, tick(dt), startFight, setPick, setTouch, careerStart/ladderNext/ladderEnd, errors.
- Headless tabs throttle rAF: drive frames with `GAME.tick(dt)`, never trust the loop.
- Synthetic input recipes + canvas-game QA pitfalls: load the `html5-canvas-game-qa` skill.
- Sanitizer trap: never trust echoed identifiers; verify written strings numerically.
- Deploy check: `curl -sL https://cocoaslopgaming.github.io/knockout-club/ | grep -q "v1.<N>"` after bumping the version tag.