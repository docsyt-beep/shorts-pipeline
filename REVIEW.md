# Review process (done by Claude before the owner sees a Short)

Owner's rule (1 Jan 2027): every Short goes through a SCRIPT REVIEW (engagement, visuals, retention)
before any scene code is written, and, once the video is rendered, through TWO LAYERS of visual review.
A Short goes to the owner only when all three reviews pass (or, after 3 rounds, marked "needs your call").

| Stage | When | Who |
|---|---|---|
| A. Script review | after script.json is written, before scene code and before pushing | a separate reviewer sub-agent (gets only script.json, the last 3 scripts and this file) |
| B. Visual layer 1 | local Remotion stills before pushing, then the CI scene_<n>.jpg frames and qc.json | the builder (Claude) |
| C. Visual layer 2 | after layer 1 passes on the CI render | a separate reviewer sub-agent that did not build the video and does not see layer 1's notes |

Record every stage and round in `output/shorts/<id>/review_notes.md` (Script review, Visual layer 1, Visual layer 2).

## A. Script review — `shorts/<id>/script.json` (before building)
Each scene in script.json has a `shot` note: what is on screen and what moves or changes (the pipeline ignores it).
The reviewer scores every box PASS / FAIL with a one-line reason and rewrites any failed line.

Engagement (stayed to watch: decided in the first 1–2 s)
- [ ] Line 1 states the shocking number or the what-if in its first 3–5 words. No setup line, no question-only opener.
- [ ] Line 1 is at most ~8 words (about 2 s of voice).
- [ ] Topic is a what-if chain, a surprising number, space or a mystery, not an everyday "why" explainer (those got 31–38% watched).
- [ ] The two next-topic choices (on-screen cards in the last scene) are concrete and the same as the next two todo topics.

Visuals (shot notes)
- [ ] Shot 1 shows the payoff image or the boldest contrast, already moving on frame 1.
- [ ] Every line has something concrete to draw (an object, a number, a before/after); no line that is only words.
- [ ] Something new appears or moves every 2–3 s; at least 2 different Sid poses across the Short.
- [ ] Scenes do not repeat the last 3 Shorts' layouts.

Retention (% watched: viewers stay about 18 s on average)
- [ ] Every line adds a new fact or raises a new question; cut filler ("ruko", "jawab chaunka dega") that says nothing.
- [ ] The open loop from line 1 is paid off only in the second-to-last scene; the middle re-hook teases something concrete.
- [ ] Each line at most ~12 words.
- [ ] Estimated watched % = 19 s ÷ estimated length (words ÷ 2.7 per second + 3 s). Write it in the notes; flag anything under 55%.
- [ ] The closing scene is short (under ~5 s) and the last line can flow back into the first (loop).

Facts
- [ ] Every factual claim is backed by an entry in `sources`; disputed science says "scientists ki do theories hain".

Any FAIL → fix script.json and run stage A again (up to 3 rounds) before writing scene code.

## 1. Automatic checks — read `output/shorts/<id>/qc.json`
- [ ] `passed` is true. If not, fix each item in `problems`:
  - voice match below 0.45 → re-generate that scene's voice (edit or simplify the line, push script.json again)
  - length outside 20–45 s → lengthen or cut the script (target 24–30 s finished, about 70–85 Hinglish words)
  - loudness far from −14 LUFS → check mix.wav levels in scripts/make_music.py
  - health or claim words → rewrite the line; this channel explains how things work, never gives medical advice
- [ ] Every scene's voice match is ≥ 0.6, or the lower ones were listened to by ear before sending.

## 2. Visual check (layers B and C) — look at every `scene_<n>.jpg`
Layer B (builder) and layer C (separate reviewer) each tick every box in sections 1, 2, 2b and 3 on their own.
- [ ] No text is cut off at the frame edge or overlaps other text.
- [ ] Captions sit clear of Sid and of scene titles.
- [ ] Every scene has a clear main subject; no empty or broken scene.
- [ ] Sid's pose fits the line (pointing at what is being explained, shocked at the payoff).
- [ ] Nothing important sits in YouTube's covered zones: bottom 320 px, right 140 px.
- [ ] Each scene looks different from the last Short's version of the same idea (no repeated template).

## 2b. Hook check
- [ ] Line 1 is an open loop teasing the payoff (not a slow setup).
- [ ] scene_0 shows a striking moving visual, not a title on a plain background.
- [ ] No line longer than ~12 words; something visibly changes every 2–3 s.
- [ ] Last scene returns to the hook image (loop) and shows the two numbered choices as cards.

## 3. Facts and rules — read `shorts/<id>/script.json`
- [ ] Every factual claim in the captions is backed by an entry in `sources`.
- [ ] Disputed science says so ("scientists ki do theories hain").
- [ ] Title is a question, under 60 characters, ends with #shorts.
- [ ] Description and 5–8 tags are filled in.

## Rework loop
- Any failed box in layer B or C → fix it (script, scene code or voice), re-render (touch `shorts/<id>/rerender`
  if the voice is fine), then run layers B and C again, layer C with a fresh reviewer sub-agent.
- Up to 3 rounds. If something still fails after round 3, stop and send the Short to the owner anyway,
  marked "needs your call", with the open problem described in one line. Never hide a failed check.
- Record what was fixed in each round in `output/shorts/<id>/review_notes.md`.

## 4. Hand-off message to the owner
Send the MP4 plus three lines:
1. What the Short explains, in one sentence.
2. Review result: script review + visual layers 1 and 2 passed, and anything that was fixed.
3. Anything the owner should listen for (lowest voice-match scene, if under 0.7).
