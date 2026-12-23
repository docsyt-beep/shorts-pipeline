"""Make the voiceover for one Short or long video with Google AI Studio's voice, and write its timeline.

Usage: python scripts/make_voice.py <id>
Reads  shorts/<id>/script.json (or longform/<id>/script.json) and voice.json
Writes remotion/public/<id>/voice.wav and remotion/public/<id>/timeline.json

Google limits requests per day, so scenes are recorded together in sections of about a minute
(a Short is one section) and then cut apart at the pauses, using Whisper to find each line.

Long videos can have characters: a scene with "speaker": "<name>" is read in the voice that
script.json's "speakers" gives that name, and all of one speaker's lines are recorded together.
A scene with "beep": <seconds> and no "tts" becomes a censor beep of that length.
"""
import difflib
import json
import os
import re
import sys
import time

import numpy as np
import soundfile as sf

from gemini_tts import SR, TTSError, load_settings, speak, strip_tags

GAP = 0.30  # seconds of silence between scenes
TAIL = 0.8
SECTION_CHARS = int(os.environ.get("SECTION_CHARS", "900"))  # about a minute of Hindi
MAX_TAKES = int(os.environ.get("MAX_TAKES", "2"))
GOOD_SCORE = 0.6
HOP = 0.01


def trim(a, thresh=0.01):
    idx = np.where(np.abs(a) > thresh)[0]
    if len(idx) == 0:
        return a
    start = max(idx[0] - int(0.03 * SR), 0)
    end = min(idx[-1] + int(0.08 * SR), len(a))
    return a[start:end]


def chunks(caption, max_words=4):
    words = caption.split()
    out, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= max_words or w.endswith((".", "?", "!", ",")):
            out.append(" ".join(cur))
            cur = []
    if cur:
        out.append(" ".join(cur))
    return out


def norm(s):
    return re.sub(r"[\s\.,!?।'\"\-:;]", "", strip_tags(s).lower())


def sections(lines, limit=SECTION_CHARS):
    """Group consecutive lines so that each group stays under the limit."""
    out, size = [], 0
    for i, line in enumerate(lines):
        if not out or size + len(line) > limit:
            out.append([])
            size = 0
        out[-1].append(i)
        size += len(line)
    return out


_asr = None


def heard_words(audio):
    """Transcribe with Whisper: [(text, start, end), ...]"""
    global _asr
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    if _asr is None:
        _asr = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _asr.transcribe(resample_poly(audio, 2, 3).astype(np.float32), language="hi",
                              beam_size=1, word_timestamps=True, condition_on_previous_text=False)
    return [(w.word, w.start, w.end) for s in segs for w in s.words]


def expected_cuts(lines, words, dur):
    """Estimate when each line but the last one ends, by matching the transcript to the script."""
    texts = [norm(x) for x in lines]
    chars, times = "", []
    for w, a, b in words:
        w = norm(w)
        chars += w
        times += [a + (b - a) * k / len(w) for k in range(len(w))]
    script = "".join(texts)
    # Whisper can skip a stretch, so the ends are tied to the recording and gaps are filled in evenly
    xs, ys = [0], [0.0]
    for m in difflib.SequenceMatcher(None, script, chars, autojunk=False).get_matching_blocks():
        if m.size >= 3:
            for k in range(m.size):
                if m.a + k > xs[-1]:
                    xs.append(m.a + k)
                    ys.append(times[m.b + k])
    if len(script) > xs[-1]:
        xs.append(len(script))
        ys.append(dur)
    return np.interp(np.cumsum([len(x) for x in texts])[:-1], xs, ys)


def find_cuts(audio, expected, min_len=0.4):
    """Pick one quiet moment near each expected cut, keeping the cuts in order."""
    if len(expected) == 0:
        return []
    hop = int(HOP * SR)
    power = np.add.reduceat(audio.astype(np.float64) ** 2, np.arange(0, len(audio), hop)) / hop
    rms = np.sqrt(np.convolve(power, np.ones(25) / 25, mode="same"))  # 0.25 s window favours real pauses
    loud = rms / (np.sqrt(np.mean(power)) or 1)
    n, gap = len(loud), int(min_len / HOP)
    t = np.arange(n) * HOP
    best, back = None, []
    for e in expected:
        cost = loud + 0.5 * np.abs(t - e)
        prev = np.full(n, np.inf)
        frm = np.zeros(n, dtype=int)
        if best is None:
            prev[gap:] = 0
        elif n > gap:
            low = np.minimum.accumulate(best)
            at = np.maximum.accumulate(np.where(best <= low, np.arange(n), 0))
            prev[gap:], frm[gap:] = low[:-gap], at[:-gap]
        best = cost + prev
        back.append(frm)
    best[max(n - gap, 0):] = np.inf
    if not np.isfinite(best).any():
        raise TTSError("the recording is too short for its script")
    k = int(np.argmin(best))
    cuts = [k]
    for frm in reversed(back[1:]):
        k = int(frm[k])
        cuts.append(k)
    return [c * HOP for c in reversed(cuts)]


def split(audio, lines):
    """Cut a recording into one piece per line. Returns the pieces and how well each matches (0-1)."""
    dur = len(audio) / SR
    words = heard_words(audio)
    edges = [0.0, *find_cuts(audio, expected_cuts(lines, words, dur)), dur]
    pieces, scores = [], []
    for line, a, b in zip(lines, edges, edges[1:]):
        pieces.append(trim(audio[int(a * SR): int(b * SR)]))
        # listen to the piece on its own: this catches a wrong cut as well as a garbled line
        heard = "".join(norm(w) for w, _, _ in heard_words(pieces[-1]))
        scores.append(difflib.SequenceMatcher(None, norm(line), heard, autojunk=False).ratio())
    return pieces, scores


def record(lines, settings):
    """Record one section, retaking it when a line comes out garbled."""
    best, best_scores = None, None
    for take in range(MAX_TAKES):
        try:
            audio = speak("\n\n".join(lines), settings, take)
            # same loudness for every section, so joins are not audible
            audio = audio * (0.1 / (np.sqrt(np.mean(audio ** 2)) or 1))
            pieces, scores = split(audio, lines)
        except TTSError as e:
            if best is None:
                raise
            print(f"  retake failed, keeping the earlier take: {e}", flush=True)
            break
        if best is None or min(scores) > min(best_scores):
            best, best_scores = pieces, scores
        if min(scores) >= GOOD_SCORE:
            break
        print(f"  take {take + 1}: weakest line scored {min(scores):.2f}", flush=True)
    return best, best_scores


def beep(seconds, freq=1000):
    t = np.arange(int(seconds * SR)) / SR
    env = np.minimum(1, np.minimum(t, seconds - t) / 0.01)  # 10 ms fades, no clicks
    return (0.3 * np.sin(2 * np.pi * freq * t) * env).astype(np.float32)


def script_path(vid):
    for folder in ("shorts", "longform"):
        if os.path.exists(f"{folder}/{vid}/script.json"):
            return f"{folder}/{vid}/script.json"
    sys.exit(f"No script.json for {vid} in shorts/ or longform/")


def main(short_id):
    with open(script_path(short_id), encoding="utf-8") as f:
        script = json.load(f)
    narrator = load_settings(script)
    limit = SECTION_CHARS if script.get("format") != "long" else int(os.environ.get("LONG_SECTION_CHARS", "1800"))
    out_dir = f"remotion/public/{short_id}"
    os.makedirs(out_dir, exist_ok=True)

    scenes_in = script["scenes"]
    audio, scores = [None] * len(scenes_in), [1.0] * len(scenes_in)
    by_speaker = {}
    for i, sc in enumerate(scenes_in):
        if "tts" in sc:
            by_speaker.setdefault(sc.get("speaker"), []).append(i)
        else:
            audio[i] = beep(sc.get("beep", 0.4))
    for who, idx in by_speaker.items():
        settings = dict(narrator, **script.get("speakers", {}).get(who, {})) if who else narrator
        groups = sections([scenes_in[i]["tts"] for i in idx], limit)
        for n, group in enumerate(groups):
            t0 = time.time()
            print(f"{who or 'narrator'} section {n + 1} of {len(groups)}: {len(group)} lines, voice {settings['voice']}", flush=True)
            pieces, sc = record([scenes_in[idx[g]]["tts"] for g in group], settings)
            for g, a, s_ in zip(group, pieces, sc):
                audio[idx[g]], scores[idx[g]] = a, s_
            print(f"  done in {time.time() - t0:.0f}s", flush=True)
        # "redo": true re-records just those lines together, keeping the saved sections as they are
        redo = [i for i in idx if scenes_in[i].get("redo")]
        if redo:
            print(f"{who or 'narrator'} redo: {len(redo)} lines", flush=True)
            pieces, sc = record([scenes_in[i]["tts"] for i in redo], settings)
            for i, a, s_ in zip(redo, pieces, sc):
                audio[i], scores[i] = a, s_

    pieces, scenes, t = [], [], 0.0
    for i, (sc, a) in enumerate(zip(script["scenes"], audio)):
        dur = len(a) / SR
        cs = chunks(sc["caption"])
        total_chars = sum(len(c) for c in cs)
        ct, caps = t, []
        for c in cs:
            d = dur * len(c) / total_chars
            caps.append({"text": c, "start": round(ct, 3), "end": round(ct + d, 3)})
            ct += d
        gap = GAP if not (sc.get("speaker") or "beep" in sc) else 0.12  # outbursts run together
        scenes.append({"visual": sc["visual"], "speaker": sc.get("speaker"), "start": round(t, 3),
                       "speech": round(dur, 3), "end": round(t + dur + gap, 3), "captions": caps})
        pieces += [a, np.zeros(int(gap * SR), dtype=np.float32)]
        t += dur + gap
        print(f"scene {i} ({sc['visual']}): {dur:.1f}s, voice match {scores[i]:.2f}", flush=True)

    pieces.append(np.zeros(int(TAIL * SR), dtype=np.float32))
    voice = np.concatenate(pieces)
    voice = voice / (np.max(np.abs(voice)) or 1.0) * 0.9
    sf.write(f"{out_dir}/voice.wav", voice, SR)
    total = len(voice) / SR
    with open(f"{out_dir}/timeline.json", "w", encoding="utf-8") as f:
        json.dump({"id": short_id, "category": script["category"], "format": script.get("format", "short"),
                   "duration": round(total, 3),
                   "scenes": scenes}, f, ensure_ascii=False, indent=1)
    print(f"total {total:.1f}s")


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except TTSError as e:
        sys.exit(f"Voiceover failed: {e}")
