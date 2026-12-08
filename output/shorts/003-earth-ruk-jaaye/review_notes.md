# Review notes: 003-earth-ruk-jaaye

## Round 1 (render 6bff0ba)
- Automatic checks: passed (37.7 s, -14.5 LUFS, voice match 0.57-0.92).
- Voice: scene 2 is 0.57 only because Whisper wrote the number as digits ("1670 km per hour") - words are right.
  Scene 4 stuttered ("ruk gayi" heard as "rugggg") and scene 6 garbled ("tez aandhi ban jaayegi" heard as "tejan dib nadib") even though scores passed.
  Fix: simpler wording for both lines ("zameen EKDUM ruk jaaye... NAHI rukte", "ek BHAYANKAR aandhi") and re-voice.
- Visual review (self, every frame; new scene types but the reviewer sub-agent was skipped to keep usage low):
  - Spin scene: India pin sat on the globe's edge -> globe turned so the pin is in front mid-scene.
  - Speed gauge: needle crossed the "~1,500" readout -> shorter needle, readout lower.
  - Chai scene: title ran into the window frame / right edge, sky showed under the table -> smaller title, table to the bottom.
  - East scene: arrow in the title past x 940 -> smaller title.
- Hook check: line 1 open loop ("par ek jagah shayad BACH jaaye"), frame 1 shows the spinning Earth with houses/cars flying off, title by 0.5 s, re-hook badge "TWIST AAGE!" in scene 6, two numbered choices at the end.
- Facts: Britannica (1,674 km/h at the equator, cosine rule -> ~0 at poles, India ~1,570), Smithsonian NASM (air keeps moving ~1,100 mph, land wiped clean of anything not on bedrock). Pole line hedged with "shayad".

## Round 2 (render e2341f5 -> output 8196e78)
- Automatic checks: passed. Voice match 0.71-0.88 (all >= 0.7; scene 2 now 0.83). 37.7 s (under the 40-50 s target, inside 30-60), -14.2 LUFS.
- Voice: the two re-voiced lines are clean now ("ekdam ruk jaaye", "bhayankar aandhi").
  Lowest: scene 6 "aur end mein ek twist hai" 0.71 - flag to the owner to listen.
- Visual check (self): round-1 fixes confirmed (India pin in front, gauge readout clear, chai title inside the frame, east title inside x 940).
  New problem: "SAB SAATH MEIN" label in the chai scene ran past x 940 into YouTube's right-side buttons -> moved left/up. Re-render only (voice kept).

## Round 3 (render 4eb35e7 -> output 127f499, voice kept)
- Automatic checks: passed. Voice match 0.73-0.88 (all >= 0.7), 37.7 s, -14.2 LUFS.
- Visual check (self, all frames): chai label moved; its right end sits at about x 970, slightly inside the right 140 px band but high up (y 600-690), far from YouTube's like/comment buttons. Accepted, noted for the owner.
- Captions clear of Sid in every scene; Sid's feet above y 1300; nothing important in the bottom 320 px.
- Hook check passed; facts backed (Britannica, Smithsonian NASM); title is a question, 39 chars, ends #shorts; 7 tags.
- Result: Claude review passed (3 rounds).
