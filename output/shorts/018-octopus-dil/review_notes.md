# Review notes — 018-octopus-dil

## Round 1 (run 50208451039) — visual check by a separate reviewer sub-agent (both Shorts together)
- qc.json: passed, but scene 1 voice match 0.53 (stutter "to to to") — below 0.6. Others 0.77–0.93. Length 35.8 s, loudness -13.7 LUFS.
- Hook: line 1 open loop ("3 dil hain, aur khoon NEELA! Kaun?"); scene 0 opens on a waving octopus with three beating hearts and a falling blue drop. Re-hook scene 4, payoff (tairte waqt dil ruk jaata hai) scene 7, 2 numbered choices (next queue topics 019/020).
- Facts: all from Smithsonian Magazine, 'Ten Wild Facts About Octopuses'.
- Found and fixed:
  - Scene 1: re-voiced with a simpler line ("Iske do dil, bas GILLS tak khoon pahunchaate hain").
  - Scene 2: pill covered the head, heart and lines over the eyes. Pill moved up, heart higher, lines start below the eyes.
  - Scene 4: octopus ran into the title; grey ink disc looked broken. Octopus lower; ink is now a soft dark cloud.
  - Scene 6: arm tip touched the left edge. Octopus moved right.
  - Scene 7: Sid cheered at "dil ruk jaata hai"; crawling not shown. Sid now shocked then points; octopus sinks and crawls sideways.
  - Scene 8: lone "8" caption chunk. Now "8-min".
- Re-voice + re-render (script changed).

## Round 2 (run 50216432448) — checked by Claude itself (reviewer sub-agent already used in round 1)
- qc.json passed: 35.0 s, -14.1 LUFS, voice match 0.81–0.96 (all ≥ 0.6).
- All round-1 fixes visible in the frames; nothing cut off, captions clear of Sid and titles, nothing in the covered zones. Review passed.
