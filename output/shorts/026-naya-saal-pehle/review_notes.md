# Review notes: 026-naya-saal-pehle

## Round 1 (CI render 82dae01)
- qc.json: passed, 43.4 s, -15.1 LUFS, voice match 0.69-0.90 (lowest: scene 4 re-hook 0.69, scene 2 clocks 0.71).
- Hook: line 1 is an open loop ("India mein dopahar 3:30, aur kahin NAYA SAAL aa gaya! Kahan?"); scene_0 opens on fireworks already bursting over a night island, India clock spinning to 3:30.
- Lines <= 13 words; re-hook at scene 4; payoff (Kiritimati is almost below Hawaii but a whole day ahead) in scene 7; closing line gives 1/2 choices (027, 028).
- Facts: every claim in sources (National Geographic, IANA time zone database).
- Local Remotion stills were checked before pushing (calendar labels, 1995 badge, twist title moved).
- Failed: scene 5 PHOENIX and LINE labels touch (fix was pushed after the render started: 4a56462). Twist title edge also tightened in that commit.
- Fix: re-render keeping the voice.

## Round 2 (CI render ffc3dbd, voice kept)
- qc.json: passed, 43.4 s, -15.1 LUFS, voice match 0.69-0.90 (lowest scene 4 re-hook 0.69: owner asked to listen).
- Scene 5 PHOENIX and LINE labels now apart; scene 7 title inside the safe zone.
- All boxes in REVIEW.md ticked. Result: Claude review passed.
