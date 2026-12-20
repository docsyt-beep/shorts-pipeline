# Review notes — 022 pyaaz aansu

## Round 1 (20 Dec, first render) — FAILED (voice)
- qc.json: passed, 35.7 s, -14.1 LUFS. Voice match 0.51–0.94. Scene 7 (payoff, enzyme + Ig Nobel + tearless onion) 0.51: most of the long line came out garbled. Scene 4 re-hook 0.64.
- Before pushing, Claude rendered local preview stills and softened the gas wisps (blur) so they read as gas, not grass.
- Visual check of all 9 frames (Claude itself): no cut-off or overlapping text, captions clear of Sid, nothing in bottom 320 px / right 140 px. Frame 1 = watering red eye over an onion being chopped, gas rising, title in by 0.5 s.
- Hook: line 1 open loop ("andar wo gas hai hi nahi!"); re-hook scene 4; payoff scene 7; closing 1) Heeron ki baarish 2) Dinosaur ka chhota din.
- Facts: every claim in sources (RSC, Library of Congress, NPR, Nature 2002, Improbable Research, Scientific American). Title is a question, 48 chars, ends with #shorts; description + 7 tags.
- Fix: payoff line shortened to one sentence ("Is enzyme ki khoj par mila IG NOBEL prize, aur bana BINA AANSU wala pyaaz!"), trophy now pops first to match, re-voiced.

## Round 2 (20 Dec, re-voice + re-render) — PASSED
- qc.json: passed, 34.1 s, -14.3 LUFS, voice match 0.71–0.96. Payoff scene 7 now 0.76 (Whisper heard "एक नोवेल प्राइज" for "इग नोबेल" — words are clear). Lowest: scene 4 re-hook 0.71.
- All 9 frames re-checked (Claude itself): trophy pops first ("IG NOBEL 2013"), then "NO AANSU" badge; no overlaps, safe zones clear.
