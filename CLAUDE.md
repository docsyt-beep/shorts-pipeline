# Sid Explains Shorts pipeline (YouTube: @sidexplains)

Hinglish curiosity Shorts ("Duniya ki ek fascinating cheez, 60 second mein"), hosted by Sid, made daily and
reviewed by the channel owner before upload.

## How a Short is made
1. Write `shorts/<NNN-slug>/script.json` (see `shorts/001-aasmaan-blue/script.json` for the format):
   - `tts`: each line in Devanagari with English words spelled in Devanagari (what the voice reads)
   - `caption`: the same line in Roman Hinglish; ALL-CAPS words are highlighted on screen
   - `visual`: the scene component in `remotion/src/scenes.tsx` (add a new one per new idea)
   - `sources`: one entry per factual claim
2. Push. GitHub Actions (`.github/workflows/make-short.yml`) then:
   voice (OmniVoice, cloned Cricwizz voice, retakes until Whisper matches the script) →
   music + sound effects → Remotion render → loudness normalise → `scripts/qc.py`.
3. Outputs land in `output/shorts/<id>/`: `final.mp4`, `qc.json`, `scene_<n>.jpg`.
4. Do the first-level review in `REVIEW.md`. Only then send the Short to the owner.
5. Upload to YouTube only after the owner says OK (through vidIQ, scheduled).

Touch `shorts/<id>/rerender` to re-render a video without regenerating its voice.

## Style rules
- Host: **Sid** (`remotion/src/Sid.tsx`), purple hoodie, full hair, trimmed beard. Never speaks on
  screen except mouth flaps with the narration. Poses: idle, wave, point, pointLeft, think, shock, cheer, lookUp.
- Motion (from `.claude/skills/motion-design`): playful personality, signature curves in `remotion/src/fx.tsx`,
  three motion layers in every scene (main action, supporting motion, background life), no linear spatial moves.
- Remotion rules: `.claude/skills/remotion-best-practices`. Drive everything from `useCurrentFrame()`, no CSS animations.
- Script: 110–130 words, hook in the first 3 s, payoff saved for the end, closing question.
- No medical advice, no copyrighted characters or logos, no real people.
