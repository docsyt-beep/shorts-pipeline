# Review notes — 017-saturn-tairega

## Round 1 (run 50208451039) — visual check by a separate reviewer sub-agent (both Shorts together)
- qc.json: FAILED. Scene 4 (re-hook) voice garbled, match 0.31. Others 0.80–0.87. Length 36.8 s, loudness -13.9 LUFS.
- Hook: line 1 open loop ("9 guna chauda planet, par paani mein tair jaayega! Kaise?"); scene 0 opens on Saturn dropping into a glass tub with a splash. Re-hook scene 4, payoff (bathtub mein tairega) scene 7, 2 numbered choices (next queue topics 018/019).
- Facts: all from NASA Science, 'Saturn: Facts'.
- Found and fixed:
  - Scene 4: re-voiced with a simpler line ("Asli KAMAAL toh iske WAZAN mein hai").
  - Scene 1: rings ran off both edges, VOLLEYBALL pill sat on Sid's head, coin label unreadable. Saturn smaller, pill moved above the planet, coin replaced by a small spinning Earth with "EARTH = SIKKA".
  - Scene 2: caption wrapped to 3 lines into the bottom zone. Line shortened ("HYDROGEN-HELIUM").
  - Scene 3: ring cut at the left edge. Saturn moved right.
  - Scene 5: title "=SIZE KA WAZAN" cramped. Now "DENSITY / KITNA BHAARI?".
  - Scene 6: Saturn not marked as the one. Glowing yellow ring + faster crosses.
  - Scene 7: tub touched Sid. Tub moved left and narrowed.
  - Scene 8: lone "8" caption chunk. Now "8-min".
- Re-voice + re-render (script changed).

## Round 2 (run 50216432448) — checked by Claude itself (reviewer sub-agent already used in round 1)
- qc.json passed: 36.5 s, -13.7 LUFS, voice match 0.74–0.92 (all ≥ 0.6).
- All round-1 fixes visible in the frames; nothing cut off, captions clear of Sid and titles, nothing in the covered zones. Review passed.
