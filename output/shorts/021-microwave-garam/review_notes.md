# Review notes — 021 microwave garam

## Round 1 (20 Dec, first render) — FAILED (voice)
- qc.json: passed, 37.5 s, -14.4 LUFS. Voice match 0.51–0.95. Scene 7 (payoff, chocolate story) 0.51: Whisper heard garbled repeats ("बद्वाद बद्वाद") for the first half — the voice broke on a long line with the year spelled out. Scene 4 re-hook 0.62 (English "end"/"twist").
- Before pushing, Claude rendered local preview stills and fixed: "PIGHAL GAYI" pill hidden behind the oven, pocket left visible under the oven.
- Visual check of all 9 frames (Claude itself): no cut-off or overlapping text, captions clear of Sid, nothing in bottom 320 px / right 140 px. Frame 1 = glowing, spinning microwave with steaming food and a crossed-out flame, title in by 0.5 s.
- Hook: line 1 open loop ("na aag, na coil — phir garam kaise?"); re-hook scene 4; payoff (melted chocolate → first microwave) scene 7; closing 1) Pyaaz 2) Heeron ki baarish.
- Facts: every claim in sources (FDA, EPA, McGill OSS, Lemelson-MIT, IEEE Spectrum, APS). Title is a question, 56 chars, ends with #shorts; description + 7 tags.
- Fix: payoff line shortened (year moved to on-screen only, magnetron word dropped from that line) and re-voiced.

## Round 2 (20 Dec, re-voice + re-render) — PASSED
- qc.json: passed, 35.1 s, -14.4 LUFS, voice match 0.62–0.93. Payoff scene 7 now 0.82 (clean). Lowest: scene 4 re-hook 0.62 ("end"/"twist" English words) — above 0.6, flagged for the owner to listen.
- All 9 frames re-checked (Claude itself): payoff now shows the melting chocolate, then the oven pops up with "PEHLA MICROWAVE!"; no overlaps, safe zones clear.
