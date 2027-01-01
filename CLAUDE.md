# Sid Explains Shorts pipeline (YouTube: @sidexplains)

Hinglish curiosity Shorts ("Duniya ki ek fascinating cheez, 60 second mein"), hosted by Sid, made daily and
reviewed by the channel owner before upload.

## How a Short is made
1. Write `shorts/<NNN-slug>/script.json` (see `shorts/001-aasmaan-blue/script.json` for the format, plus a `shot` note per scene):
   - `tts`: each line in Devanagari with English words spelled in Devanagari (what the voice reads)
   - `caption`: the same line in Roman Hinglish; ALL-CAPS words are highlighted on screen
   - `visual`: the scene component in `remotion/src/scenes.tsx` (add a new one per new idea)
   - `sources`: one entry per factual claim
   - `shot`: what is on screen and what moves (for the script review; the pipeline ignores it)
1b. Script review (REVIEW.md stage A, separate reviewer sub-agent): engagement, visuals, retention. Build scenes only after it passes.
2. Push. GitHub Actions (`.github/workflows/make-short.yml`) then:
   voice (Google AI Studio's Gemini TTS, settings in `voice.json`, retaken once if Whisper finds a garbled line) →
   music + sound effects → Remotion render → loudness normalise → `scripts/qc.py`.
3. Outputs land in `output/shorts/<id>/`: `final.mp4`, `qc.json`, `scene_<n>.jpg`.
4. Do the two-layer visual review in `REVIEW.md` (layer 1 by the builder, layer 2 by a separate reviewer sub-agent). Only then send the Short to the owner.
5. Upload to YouTube only after the owner says OK (through vidIQ, scheduled).

Touch `shorts/<id>/rerender` to re-render a video without regenerating its voice.

## Voice
- `voice.json` sets the model, voice and speaking style for every Short. To change one Short only, add a `"voice"`
  object with the same keys to its `script.json`. `"take": 1` there forces a new recording of unchanged text.
- `tts` lines may use delivery tags in English, such as `<short pause>`, `<laugh>` or `<gasp>`. Never put them in `caption`.
- The key is the `GEMINI_API_KEY` Actions secret. The free tier allows only about 10 requests a day; a Short uses
  one, or two if it is retaken, so don't re-voice for small tweaks.

## Style rules
- Host: **Sid** (`remotion/src/Sid.tsx`), purple hoodie, full hair, trimmed beard. Never speaks on
  screen except mouth flaps with the narration. Poses: idle, wave, point, pointLeft, think, shock, cheer, lookUp.
- Motion (from `.claude/skills/motion-design`): playful personality, signature curves in `remotion/src/fx.tsx`,
  three motion layers in every scene (main action, supporting motion, background life), no linear spatial moves.
- Remotion rules: `.claude/skills/remotion-best-practices`. Drive everything from `useCurrentFrame()`, no CSS animations.
- Script (new format, owner OK 1 Jan 2027; first-24h data: viewers stay ~18 s whatever the length): 6–7 scenes, 70–85 words,
  24–30 s finished (voice.json `playback_speed` 1.1 speeds the final video up). Payoff in the second-to-last scene.
  Every line adds a new fact or question; no filler.
- Hook (lessons from Short 001: 64% swiped away, average watch 11 s):
  - The first line states the shocking number or the what-if in its first 3–5 words (max ~8 words, about 2 s) and opens a loop, e.g. "Mars par sunset BLUE hota hai — par Earth par kyun nahi?". Never open with a slow setup line.
  - Frame 1 already shows motion and the most striking visual of the Short (the payoff image or a bold contrast), not a title card on a plain background.
    The hook title is fully on screen on frame 1 (`start={-1}`), and Sid is big (size ~300) with a shock/excited pose. The audio opens on a thump + whoosh (make_music.py).
  - Keep every line under ~12 words. Something on screen changes every 2–3 s (new element, camera move, Sid pose, label pop), especially around 8–14 s where viewers dropped off.
  - Around the midpoint, re-hook with a concrete question ("Par KITNI? Andaaza lagao!"), not empty filler like "end mein twist hai".
- Ending: no spoken outro. The last scene (under ~4 s) returns to the hook image (`makeLoopEnd`) so the video loops, and its line runs into line 1
  ("…Ab socho, agar…"). Its two numbered next-topic choices sit on screen as cards; the owner gets the same text to pin.
- Topics: what-if chains with a number, space, mystery; series that worked ("Agar ___ gaayab ho jaaye", "Agar Earth ___"). Avoid everyday "why" explainers.
- When viewers vote in comments, open the chosen Short with it ("Aapne kaha 1, toh dekho!").
- No medical advice, no copyrighted characters or logos, no real people.
