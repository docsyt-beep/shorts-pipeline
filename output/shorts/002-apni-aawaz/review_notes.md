# Review notes: 002-apni-aawaz

## Round 1 (render 5e4b3fb)
- Automatic checks: passed (38.4 s, -14.2 LUFS, voice match 0.62-0.93).
- Voice: closing line only 0.62 - Whisper heard "agar to agar to" for "Next: ek, earth". Rewritten as "Agla Short: number 1 ... number 2 ..." and re-voiced.
- Visual review (self, frame by frame): mostly good; fixed:
  - Hook: file name "meri_aawaz.m4a" cut off inside the phone.
  - Hook and bone scenes: Sid pointed away from the subject (flipped + pointLeft).
  - Mismatch: title "DIMAAG: YEH KAUN?" ran past x 940 into YouTube's right-side buttons.
- Hook check: line 1 is an open loop, frame 1 shows the moving phone/waveform (first scene no longer fades in from black - Short.tsx fix), titles land by 0.5 s, re-hook badge "TWIST AAGE!" in scene 6, two numbered choices at the end.

## Round 2 (render e7d5fd2)
- Automatic checks: FAILED - scene 7 (study twist) voice came out garbled (match 0.07) after 3 takes; it was 0.83 in round 1, so the voice model slipped.
  Closing line now clear (0.84). Length 39.5 s, -14.1 LUFS.
- Fix: simplified the line (dropped the leading "Twist:" pause; the TWIST! title still shows it) and re-voiced.
- Visual round-1 fixes to be checked in round 3 frames.

## Round 3 (render 70a30b1)
- Automatic checks: passed. Voice match 0.74-0.93 (all >= 0.7), 39.3 s (just under the 40-50 s target, inside 30-60), -13.9 LUFS.
- Visual check (self; frames scene_0-8 plus frame 1): round-1 fixes confirmed (file name fits, Sid points at phone/head, titles inside x 60-940). Captions clear of Sid, nothing in bottom 320 px / right 140 px.
- Hook check: passed - frame 1 already shows the moving phone and waveform; titles land by 0.5 s.
- Facts: every claim backed in sources (Scientific American, Wonderopolis, ScienceDaily/Albright College 2013 study). Title is a question under 60 chars ending #shorts; 7 tags.
- Result: Claude review passed.
