# Review notes: 023-heeron-ki-baarish

## Round 1 (first CI render, commit df1d053)
- qc.json: passed, 42.9 s, -14.0 LUFS. Voice match: 0.95 / 0.75 / 0.86 / 0.90 / **0.55** / 0.75 / 0.80 / 0.74 / 0.70.
- Scene 4 (re-hook "aur end mein ek bada twist aane wala hai") at 0.55, below 0.6: Whisper heard it garbled.
- Frames: all scenes have a clear subject, captions clear of Sid, titles inside the frame, nothing in the bottom 320 / right 140 px.
  - scene_6: the "ICE" label sat on top of the falling diamonds.
  - scene_5: after the methane breaks, the orange glow hides the carbon atom.
- Hook check: line 1 is an open loop ("baarish mein heere... par kaise?"), frame 1 shows Neptune with diamonds already falling, lines under ~12 words (payoff lines 13), re-hook at the midpoint, closing line has 2 numbered choices (= next two todo topics 024, 025).
- Facts: every claim has a source (NASA, SLAC 2017 + 2022, Eos); the diamond rain is called a "theory" on screen and in the voice.
- Fixes: scene 4 line reworded and re-voiced ("Par ruko, end mein ek bada twist hai!"); ICE label moved outside the slice; glow fades after the split.

## Round 2 (CI render, commit 9ccc94a)
- qc.json: passed, 45.5 s, -14.3 LUFS. Voice match: 0.90 / 0.71 / 0.88 / 0.86 / 0.78 / 0.71 / 0.86 / 0.88 / 0.79 (all >= 0.7; the whole voice was re-recorded).
- scene_4 re-hook now clear (0.78). scene_6 ICE label sits outside the slice, no overlap. scene_5 glow fades after the split.
- All boxes in REVIEW.md ticked. Result: Claude review passed (2 rounds).
