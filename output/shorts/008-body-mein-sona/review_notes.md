# Review notes: 008-body-mein-sona

## Round 1 (render 414c67e -> output 27157d6)
- Automatic checks: passed. 36.1 s (under the 40-50 s target, inside 30-60), -14.0 LUFS. Voice match 0.63-0.91.
  - Lowest: scene 6 "lagbhag 13 HAZAAR rupaye" 0.63 (Whisper wrote "13,000" as digits, "lagbhag" slurred) - owner to listen.
  - Scene 0 hook "Jawab sunke HASOGE!" 0.67 (Whisper heard a stretched ending on "hasoge") - owner to listen.
- Visual check by a separate reviewer sub-agent (new scene types: BodyOutline, GoldBar, Coin, DigitalScale). Hook, captions, ₹ glyph, body silhouettes, pace: pass.
  Found and fixed:
  - Payoff scene: title "TUMHARA SONA" reached past x 940 -> smaller; coin was caught edge-on (a thin sliver) -> it now spins for 1 s and lands face-on showing "₹2-3"; coin moved left out of the right 140 px; "BAS ITNA!" stamp moved off the coin.
  - 0.2 mg scene: scale showed random numbers before "0.2 mg" -> now "0.0" then "0.2 mg"; "1 GRAM ÷ 5000" label slid in from off-screen left -> slides in from the right.
  - 5000 people scene: last column of people sat behind Sid -> 8 per row instead of 9.
  - "Sach mein" scene: KHOON/HADDIYAN labels touched the body's arm -> moved 40 px right.
  - Outro: highlighted choice card grew to x 44 -> smaller highlight pop (shared ChoiceCards).
  - Not changed: reviewer called Sid's arms-up pose "cheer" in scenes 0 and 3; it is the shock pose, which fits.
- Hook check: line 1 open loop ("Tumhari body mein SONA hai! Par kitna? Jawab sunke HASOGE!"); frame 1 = body silhouette filling with glowing gold, coins dropping, rays; title in by 0.5 s; gold drains away to a "KITNA?" stamp at ~2 s.
  Re-hook "TWIST AAGE!" in scene 4; payoff (all your gold = ₹2-3) in scene 7; two numbered choices at the end (chaand / pyaaz).
- Facts: Cambridge University chemistry data (0.2 mg in a 70 kg person; in blood and bone) + 8 Dec 2026 gold rate (StartupTalky); 5000 people and ₹2-3 are arithmetic. Title is a question, 43 chars, ends #shorts; description + 7 tags.
