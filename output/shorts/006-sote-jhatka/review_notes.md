# Review notes: 006-sote-jhatka

## Round 1 (render 94c805b -> output ee634f5)
- Automatic checks: passed. 36.9 s (under the 40-50 s target, inside 30-60), -13.8 LUFS. Voice match 0.66-0.92.
  Lowest: scene 3 "Scientists ki DO theories hain. Pehli: brain ise GIRNA samajh leta hai" 0.66 (>= 0.6; Whisper misspells, words mostly heard right) - owner to listen.
- Visual review (self, every frame + a 1 fps contact sheet of 18-34 s; reviewer sub-agent skipped to keep usage low):
  - Payoff scene: "DHAMAAKA!" badge ran off the right edge (inside the covered right 140 px) -> moved to x 640, bigger, fully inside.
  - Payoff scene looked too calm between flashes -> extra flash on the bang + "ROSHNI!" label.
  - Everything else clean: titles inside x 60-940, captions clear of Sid, Sid's feet above y 1300, nothing in the bottom 320 px.
- Hook check: line 1 open loop ("GIRNE jaisa jhatka? ... BRAIN confuse ho jaata hai"), frame 1 = bed falling through stars with a jolt + "NEEND MEIN JHATKA?!" by 0.2 s,
  re-hook "AJEEB BAAT AAGE!" in scene 5, two numbered choices at the end (Bermuda / sona).
- Facts: Sleep Foundation + Cleveland Clinic (definition, ~70%, two theories, caffeine/stress/less sleep, flashes and bangs). Disputed cause said as "Scientists ki DO theories hain".

## Round 2 (render f642eec -> output 2ae9cf6, voice kept)
- Automatic checks: passed. 36.9 s, -13.8 LUFS. Voice match now 0.76-0.92 (all >= 0.7; scene 3 re-scored 0.84).
- Visual check (self, 2 fps contact sheets of the hook and payoff): hook shows the falling bed + two jolts with flashes in the first 3 s - good.
  Payoff: "ROSHNI!" label and extra flash work, but the badge word "DHAMAAKA!" is wider than the starburst, so its outer letters vanish on the dark sky ->
  shorter word "DHAM!" (caption still says DHAMAAKA).

## Round 3 check (render 693c967 -> output bdac552, voice kept)
- Automatic checks: passed. 36.9 s, -13.8 LUFS, voice match 0.76-0.92 (all >= 0.7). Lowest: scene 5 "BRAINSTEM ki nason mein MISFIRE" 0.76.
- Visual check (self): "DHAM!" badge now fully readable inside the frame, clear of the title, "ROSHNI!" label and Sid. Other scenes unchanged since round 1 and clean.
- Facts and rules: every claim backed in sources; title is a question, 44 chars, ends #shorts; description + 7 tags.
- Result: Claude review passed (2 fix rounds).
