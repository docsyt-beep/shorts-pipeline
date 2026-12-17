# Review notes — 015-bijli-garam

## Build (run 49958099084) — failed
- Render step failed: two constants (NIGHT_TOP / NIGHT_BOT) clashed with an earlier Short's names. Voice was saved. Renamed, re-rendered with the same voice.

## Round 1 (run 49962287072)
- qc.json: passed. Voice match 0.79–0.96 (lowest: scenes 2 and 3 at 0.79; closing line 0.82, Whisper heard "number one" twice — owner to listen to the "number two" choice). Length 36.7 s (inside 30–60 s, a bit under the 40–50 s target), loudness -14.1 LUFS.
- Hook: line 1 is an open loop ("5 guna garam! Par garmi aati kahan se?"); scene 0 opens on a bolt strike with flash, shake and sun-vs-bijli bars. Re-hook in scene 4, payoff (fulgurite glass) in scene 7, 2 numbered choices at the end.
- Facts: every claim backed in sources (NWS, NOAA NSSL, NPS). Charge build-up is said as "scientists ki do theories hain".
- Visual check (separate reviewer sub-agent) found:
  - Scenes 0, 3, 5: "SID EXPLAINS" label touched the titles. Fixed: all titles moved down (y 140 / 260).
  - Scene 1: "2 THEORIES" text spilled out of its badge. Fixed: bigger badge, smaller text.
  - Scene 2: hail too small to read. Fixed: bigger ice blocks with white outline.
  - Scene 3: bolt cut through the title; "5x" pill still sliding in mid-scene. Fixed: bolt starts below the title, pill comes in earlier.
  - Scene 4: bolt ran through the title. Fixed: bolt starts below the title.
  - Scene 5: BOOM badge tiny at mid-scene. Fixed: pops earlier, bigger, next to the strike.
  - Scene 6: bolt faint; pill on top of the tree. Fixed: thicker, brighter bolt; pill moved up-right, clear of the tree.
  - Sid's raised hand reached into the right 140 px. Fixed: Sid moved 18 px left in all 015 scenes.
  - Minor, left as is: a few +/− charges overlap in scene 1 (they jostle, so it changes every frame).
- Re-render with the same voice (rerender touched).

## Round 2 (run 49963643036) — checked by Claude itself
- qc.json passed (36.7 s, same voice, scores unchanged).
- All round-1 fixes confirmed: titles clear of the "SID EXPLAINS" label, "2 THEORIES" inside its badge, hail readable, bolts start below titles in scenes 3–4, BOOM badge big and readable, pill clear of the tree, Sid clear of the right zone.
- Minor, left as is: in scene 5 the bolt passes behind "= GARAJ!" (title stays on top and readable).
- Review passed. No further re-render.

## Round 3 (run 49983878129) — owner asked for new closing choices; voice re-made, checked by Claude itself
- New last line: "1) Ek chammach jo pahaad se bhaari? Ya 2) Saturn paani mein tairega?" (next two queue topics 016/017). Whisper now hears "number ek / number do" correctly.
- qc.json passed (36.4 s). New voice: scene 2 at 0.69 (owner asked to listen), others 0.78–0.95.
- Minor, left as is (no time before 12 pm): end card 1 text "Chammach pahaad jaisa?" touches the card's right edge.
