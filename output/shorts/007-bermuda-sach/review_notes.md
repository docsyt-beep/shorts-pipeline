# Review notes: 007-bermuda-sach

## Round 0 (render 12beecb) - run failed
- Render step crashed: `EASE_SOFT is not defined` in the new MapShape part (missing import in kit.tsx). Fixed (added the import), full run re-started by hand (voice + render).

## Round 1 (full run -> output fbb39c6)
- Automatic checks: passed. 37.2 s (under the 40-50 s target, inside 30-60), -14.0 LUFS. Voice match 0.66-0.88.
  - Lowest: scene 1 "1945 mein Navy ke PAANCH plane yahaan se GAAYAB ho gaye the" 0.66 (Whisper heard "paaj") - owner to listen.
  - Scene 3 "Par scientists ne sach CHECK kiya..." 0.72; scene 6 "NOAA kehta hai ... haadse yahaan NAHI hote" 0.76 (Whisper garbled "haadse") - owner to listen.
- Visual check (self, 1 fps contact sheet of the whole video + 4 fps sheet of the first 3 s):
  - Flight 19 scene: "GAAYAB!" badge only appeared during the cut -> now pops 0.5 s after the planes vanish.
  - NOAA scene: "NAHI!" badge came very late -> earlier.
  - Gulf Stream scene: big empty band between labels and sea -> sea, current, ship and rocks moved up.
  - Everything else clean: titles inside x 60-940, captions clear of Sid, Sid's feet above y 1300, nothing in the bottom 320 px.
- Hook check: line 1 open loop ("jahaaz GAAYAB hote hain? Asli SACH bilkul ulta hai!"); frame 1 = stormy sea, red triangle drawing in, ship sinking, lightning; title in by 0.25 s.
  Re-hook "TWIST AAGE!" in scene 3; payoff (no official name on maps) in scene 7; two numbered choices at the end (sona / chaand).
- Facts: NOAA Ocean Service + National Geographic for every claim (see script.json sources). Title is a question, 48 chars, ends #shorts; description + 7 tags.

## Round 2 (render 2f6d874 -> output 250a2fa, voice kept)
- Automatic checks: passed. 37.2 s, -14.0 LUFS, voice match unchanged 0.66-0.88.
- Visual check by a separate reviewer sub-agent (this Short has new scene types). Hook, captions, poses, subjects: pass. Round 1 fixes confirmed.
  Found and fixed:
  - NOAA scene title "HAADSE ZYAADA?" and hook title "BERMUDA TRIANGLE" reached into the right 140 px -> smaller font.
  - Storm scene: second hurricane reached the right edge and hid the Puerto Rico corner -> moved inside the triangle.
  - Outro: about 7 s of a still card -> each choice card now pops and glows while its option is read (generic, reusable for later outros).
  - Not changed: caption-to-Sid gap is tight (40-60 px) in scenes 1, 2, 6 but nothing touches; same layout as earlier approved Shorts.

## Round 3 check (render 973a149 -> output cf22867, voice kept)
- Automatic checks: passed. 37.2 s, -14.0 LUFS, voice match 0.66-0.88. Lowest: scene 1 "PAANCH plane" 0.66, scene 3 0.72 - owner to listen.
- Visual check (self, frames of every changed scene): both titles now inside x 60-940; second hurricane sits inside the triangle; outro cards pop and glow one after the other with the narration. Unchanged scenes were passed by the reviewer in round 2.
- Facts and rules: every claim backed in sources (NOAA, National Geographic); title is a question, 48 chars, ends #shorts; description + 7 tags.
- Result: Claude review passed (2 fix rounds, after one failed run fixed).
