# First-level review (done by Claude before the owner sees a Short)

A Short goes to the owner only when every box below is ticked. Do the visual check
with a separate reviewer (a sub-agent that did not build the video), so the work is not grading itself.

## 1. Automatic checks — read `output/shorts/<id>/qc.json`
- [ ] `passed` is true. If not, fix each item in `problems`:
  - voice match below 0.45 → re-generate that scene's voice (edit or simplify the line, push script.json again)
  - length outside 30–60 s → lengthen or cut the script (target 40–50 s, about 110–130 Hinglish words)
  - loudness far from −14 LUFS → check mix.wav levels in scripts/make_music.py
  - health or claim words → rewrite the line; this channel explains how things work, never gives medical advice
- [ ] Every scene's voice match is ≥ 0.6, or the lower ones were listened to by ear before sending.

## 2. Visual check — look at every `scene_<n>.jpg`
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
- [ ] Closing line gives viewers two numbered choices to comment.

## 3. Facts and rules — read `shorts/<id>/script.json`
- [ ] Every factual claim in the captions is backed by an entry in `sources`.
- [ ] Disputed science says so ("scientists ki do theories hain").
- [ ] Title is a question, under 60 characters, ends with #shorts.
- [ ] Description and 5–8 tags are filled in.

## Rework loop
- Any failed box → fix it (script, scene code or voice), re-render (touch `shorts/<id>/rerender`
  if the voice is fine), then run the whole review again, including a fresh visual reviewer.
- Up to 3 rounds. If something still fails after round 3, stop and send the Short to the owner anyway,
  marked "needs your call", with the open problem described in one line. Never hide a failed check.
- Record what was fixed in each round in `output/shorts/<id>/review_notes.md`.

## 4. Hand-off message to the owner
Send the MP4 plus three lines:
1. What the Short explains, in one sentence.
2. Review result: "Claude review passed" and anything that was fixed.
3. Anything the owner should listen for (lowest voice-match scene, if under 0.7).
