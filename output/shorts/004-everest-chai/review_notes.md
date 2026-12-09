# Review notes: 004-everest-chai

## Round 1 (render 31a31c0 -> output a9cb62c)
- Automatic checks: passed (37.2 s, -14.0 LUFS). Voice match 0.57-0.90.
- Voice: scene 5 only 0.57 ("aur end mein ek jugaad hai" heard garbled). Numbers garbled: scene 3 "8,849" (heard "aab jaaza uchaas"),
  scene 4 and 6 "68" (heard "arsh"/"aur sad"), scene 6 also repeated "poora".
  Fix: scene 3 says "lagbhag 9,000 meter" (counter on screen still shows 8,849), scene 4 says "sixty-eight degree",
  scene 5 re-hook "par aakhir mein ek JUGAAD hai!", scene 6 "itni kam GARMI mein..." (no number). Full re-voice.
- Visual review (self, all frames; new scene types, reviewer sub-agent skipped to keep usage low):
  - Hook: title wrapped to 2 lines and the "UBAL RAHA HAI" label covered "CHAI?" -> smaller title, labels moved.
  - Air scene: title "HAWA DABAATI HAI" ran past x 940 -> smaller.
  - Everest height: air arrows crossed the "8,849" title; "HAWA PATLI" label touched the right edge -> arrows lower, label left.
  - 68 C scene: the "100" mark label sat off-screen left -> moved to the right of the thermometer.
  - Weak chai: Sid touched the "68 C" bar label -> bars moved left.
  - Cooker: "ZYADA GARAM" text overlapped the cooker lid, "ANDAR DABAAV" label overlapped Sid -> cooker right/smaller, both as labels on the left.
- Hook check: line 1 open loop ("ubal raha hai, phir bhi chai PHEEKI! Kyun?"), frame 1 = boiling pot on a snowy, windy Everest with pale chai and camera push-in,
  title by 0.5 s, re-hook "JUGAAD AAGE!" badge + line in scene 5 (of 9), two numbered choices at the end.
- Facts: Live Science/LPI (8,849 m, ~68 C), USDA FSIS (lower pressure -> lower boiling point; pressure cooker raises it), Univ. of Melbourne (black tea 98-100 C).

## Round 2 (render 32a5614 -> output 56e315f)
- Automatic checks: passed (36.9 s, -14.0 LUFS). Voice match 0.73-0.95 (all >= 0.7). Numbers now heard right ("9,000", "sixty-eight"), re-hook clear.
- Voice: scene 6 stuttered ("poora nahi poora nahi poora nahi") even though it scored 0.77 -> simpler line "Itni kam GARMI mein FLAVOUR kam nikalta hai. Chai PHEEKI!". Full re-voice.
- Visual check (self, all frames): round-1 fixes confirmed (hook title on one line, labels apart, air title inside the frame, arrows below the 8,849 title,
  "100" mark visible, bars clear of Sid, cooker scene uncluttered).
  New: "PRESSURE COOKER!" now on one line ran to about x 1000 -> smaller; hook title right edge ~x 950 -> slightly smaller; cooker labels nudged left away from Sid.

## Round 3 (render b83272f -> output d81af34, re-voiced)
- Automatic checks: passed. 36.2 s (under the 40-50 s target, inside 30-60), -14.0 LUFS. Voice match 0.71-0.93 (all >= 0.7).
  Lowest: scene 5 "Par aakhir mein ek JUGAAD hai" 0.71 and scene 3 "lagbhag 9,000 meter" 0.75 - Whisper spelling, words heard right.
- Voice: scene 6 stutter gone ("itni kam garmi mein flavour kam nikalta hai").
- Visual check (self, all frames): hook and cooker titles now end at about x 930 (inside 940); cooker labels clear of Sid and the lid;
  other scenes unchanged since round 2 and clean. Captions clear of Sid, Sid's feet above y 1300, nothing important in the bottom 320 px / right 140 px.
- Hook check passed; facts backed (Live Science/LPI, USDA FSIS, Univ. of Melbourne); title is a question, 49 chars, ends #shorts; 7 tags.
- Result: Claude review passed (3 rounds).
