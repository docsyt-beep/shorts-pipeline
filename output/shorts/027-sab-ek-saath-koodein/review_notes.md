# Review notes: 027-sab-ek-saath-koodein

(Rounds 1-2 below were the old 44 s version, not published. The owner skipped it on 1 Jan and asked for the new 25-30 s format with script review + two-layer visual review; the remake starts at "Remake".)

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

## Remake (new format, 1 Jan evening)
### Script review (stage A, separate reviewer sub-agent)
- Round 1: FAIL on 3 boxes. Line 1 was 9 words (~4 s spoken). Lines 2 and 4 were 13 words. Line 6 said "100th hisse se bhi KAM", but the source says *about* a hundredth of a hydrogen atom's radius.
- Fixes: shorter lines 1, 2 and 4; line 6 now "ek ATOM ke radius ka bas 100th hissa"; payoff title "ATOM KA 1/100!"; Sid's pose "laughs" changed to "cheer".
- Round 2: PASS on every engagement, visuals, retention and facts box. 68 words, estimated 25.6 s finished, estimated watched ~74%.
### Visual layer 1 (builder, local stills before push)
- Frame 1: hook title fully on screen, big Sid visible (Sid.tsx now skips the fade-in when enter="none"). Sid raised to y 1100 so the captions stay clear.
- Loop scene: next-topic cards first overlapped the "Comment: 1 ya 2" pill; pill moved down and the backdrop made taller.

### Round 1 (CI render 147ee81, new voice)
- qc.json: passed, 25.4 s finished (1.1x), -14.7 LUFS, est. watched 75%, voice match 0.78-0.90.
- Visual layer 1: frame 1 shows full title + big Sid + crowd mid-jump; loop scene cards clear. FAIL: hook, Newton, "EARTH KE SAAMNE" and atom titles reach past x 940 into YouTube's right 140 px. Fix: smaller title sizes; re-render keeping the voice (layer 2 runs on that render).

### Round 2 (CI render 5e7ba2b, voice kept)
- qc.json: passed, 25.4 s, est. watched 75%, voice match 0.70-0.90 (same audio).
- Visual layer 1: FAIL. The smaller titles still end right at x 940 (hook "JUMP!", "HALKE!"). Centred titles can't clear the right 140 px, so the Title box now spans x 60-920 for every Short (fx.tsx). Re-render keeping the voice.

### Round 3 (CI render 03ff0b3, voice kept)
- qc.json: passed, 25.4 s finished, -14.7 LUFS, est. watched 75%, voice match 0.68-0.89. Scene 0 scored 0.68 (Whisper heard "Earth" as "aurat"); owner to listen.
- Visual layer 1 (builder): PASS. All titles inside x 60-920, captions clear of Sid, loop cards readable, frame 1 = full title + big shocked Sid + crowd mid-jump.
- Visual layer 2 (separate reviewer, did not see these notes): PASS on every box in sections 1, 2, 2b and 3. Nits, not failures: Sid cheers where shock might land better in the payoff; the "BARABAR!" badge sits right at the safe edge. It also noted leftover scene_7/8.jpg files from the old version (deleted).
- Result: script review + visual layers 1 and 2 passed.
