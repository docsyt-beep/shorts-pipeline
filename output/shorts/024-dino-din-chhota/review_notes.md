# Review notes: 024-dino-din-chhota

## Round 1 (first CI render, commit 4ca243d)
- qc.json: passed, 45.2 s, -14.2 LUFS. Voice match: **0.69** / 0.87 / 0.83 / 0.81 / 0.90 / 0.84 / 0.88 / 0.73 / 0.88 (all >= 0.6).
- Scene 0 (hook, "saadhe teis ghante") at 0.69: Whisper blurred the number; passes the 0.6 bar, so the voice is kept (no extra Gemini request) and the owner is asked to listen to it.
- Frames: titles inside the frame, captions clear of Sid, nothing in the bottom 320 / right 140 px, every scene has a clear subject.
  - scene_1: "SEEP = CLAM SHELL" pill was still sliding in at the left edge (cut off).
  - scene_2: "PED KE RINGS" pill slid in from the right behind Sid.
  - scene_7: the burst glow covered the "18 GHANTE" clock as it popped.
- Hook check: line 1 is an open loop ("din sirf 23.5 ghante ka tha! Par kyun?"), frame 1 shows a dinosaur on a spinning Earth with a whizzing clock, lines up to 13 words (two payoff lines), re-hook at the midpoint, closing line has 2 numbered choices (= next two todo topics 025, 026).
- Facts: every claim has a source (AGU / Winter et al. 2020, UW-Madison / Meyers & Malinverno 2018, Space.com); no disputed science.
- Fixes: both pills come in earlier and from the left; clock drawn above the burst. Re-render only (voice kept).

## Round 2 (CI re-render, commit 917bb28, voice kept)
- qc.json: passed, 45.2 s, -14.2 LUFS. Voice match unchanged: 0.69 / 0.87 / 0.83 / 0.81 / 0.90 / 0.87 / 0.88 / 0.73 / 0.89.
- scene_1: "SEEP = CLAM SHELL" pill fully inside the frame. scene_2: "PED KE RINGS" pill readable beside Sid, tree rings drawn. scene_7: "18 GHANTE" clock clear above the burst.
- All boxes in REVIEW.md ticked. Result: Claude review passed (2 rounds). Owner asked to listen to scene 0 (0.69).
