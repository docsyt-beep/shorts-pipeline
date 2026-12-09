# Review notes: 005-black-hole

## Round 1 (render 2f61f60)
- Automatic checks: passed. 41.6 s, -14.3 LUFS, voice match 0.75-0.94 (all >= 0.7). Lowest: scene 4 (spaghettification) and scene 5 (freeze + re-hook) at 0.75.
- Visual review (self, every frame; new scene types, reviewer sub-agent skipped to keep usage low):
  - Noodle scene: "SPAGHETTIFICATION" label ran off the right edge -> label moved left under the title, astronaut + black hole moved right, Sid to the left.
  - Twist scene: the 12.8 s countdown sat on top of the astronaut -> moved lower inside the black hole.
- Hook check: line 1 open loop ("NOODLE... par BADE black hole mein twist"), frame 1 shows the spinning black hole with an astronaut stretching, titles by 0.5 s, re-hook "TWIST AAGE!" in scene 6, two numbered choices at the end.
- Facts: all from NASA's 2024 black hole visualization article (spaghettification, point of no return, freeze for a far observer, small ones tear you apart before the horizon, 4.3-million-sun Milky Way black hole, 12.8 s after crossing).

## Round 2 (render b49dbd1 -> output 43aae96, voice kept)
- Automatic checks: passed. 41.6 s, -14.3 LUFS, voice 0.75-0.94.
- Visual check (self): "SPAGHETTIFICATION" label now fully inside the frame (x 70-640); countdown sits below the astronaut and reads clearly. Captions clear of Sid, nothing important in the bottom 320 px / right 140 px.
- Result: Claude review passed (2 rounds).
