# Review notes: 027-sab-ek-saath-koodein

## Round 1 (CI render d02a946)
- qc.json: passed, 44.3 s, -14.8 LUFS, voice match 0.68-0.94 (lowest: scene 5 "bahut halke" 0.68 -> owner to listen).
- Hook: line 1 is an open loop ("820 CRORE log ek saath KOODEIN, toh kya Earth HIL jaayegi?"); scene_0 opens on a crowd already mid-jump on a huge curved Earth, frame shakes on every landing.
- Lines <= 13 words; re-hook at scene 4; payoff (Earth moves less than 1/100 of an atom in a second) in scene 7; closing line gives 1/2 choices (028, 029).
- Facts: every claim in sources (US Census, West Texas A&M University, Live Science).
- Local Remotion stills checked before pushing (pills moved clear of Sid and the right edge).
- Failed: the CI font renders wider than the local preview: scene 1 title wrapped to 3 lines and touched the jumper's head; scene 2 "BARABAR!" badge text clipped; scene 7 title wrapped and covered the HYDROGEN ATOM label.
- Fix: shorter titles (scene 1 "ZAMEEN KO / DHAKKA!", scene 7 "ATOM SE KAM!"), lower jump, smaller badge text, label moved down. Re-render keeping the voice.

## Round 2 (CI render f4239f2, voice kept)
- qc.json: passed, 44.3 s, -14.8 LUFS, voice match 0.74-0.94 (same audio; scene 5 now scored 0.82, lowest scene 0 at 0.74).
- Scene 1 title on 2 lines, clear of the jumper; scene 2 BARABAR! fits its badge; scene 7 title clear of the HYDROGEN ATOM label.
- All other frames re-checked: captions clear of Sid, nothing in the bottom 320 px / right 140 px, each scene has a clear subject.
- All boxes in REVIEW.md ticked. Result: Claude review passed.
