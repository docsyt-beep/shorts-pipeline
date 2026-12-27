"""Record the voice clips for the मराठी अक्षरे kids app with Google AI Studio's voice.

Usage: python scripts/make_akshar_voice.py
Reads  akshar/lines.json  (id, text, kind: letter | word | phrase)
       akshar/voice.json  (voice + style; anything not set comes from the repo's voice.json)
Writes output/akshar-voice/<id>.wav  and  output/akshar-voice/report.json

The free tier allows only about 10 requests a day, so lines are recorded in a few batches with a
long pause between items, then cut apart at the longest pauses. Word and phrase clips are checked
with Whisper; anything that doesn't match is listed in the report as needing a retake.

Lines that already have a clip in output/akshar-voice are skipped. Each run makes at most
AKSHAR_MAX_REQUESTS new requests (default 7, leaving room for the daily Short); run it again the
next day to continue. Hitting Google's daily limit saves what was recorded and stops cleanly.
"""
import difflib
import json
import os
import re
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from gemini_tts import TTSError, SR, DailyLimit, load_settings, speak  # noqa: E402

OUT = "output/akshar-voice"
BATCH = {"letter": 23, "word": 23, "phrase": 12, "syllable": 36, "en_phrase": 12, "en_word": 23}
MAX_REQUESTS = int(os.environ.get("AKSHAR_MAX_REQUESTS", "7"))
SEP = " <long pause> "
HOP = int(0.01 * SR)


def rms_frames(a):
    n = len(a) // HOP
    return np.sqrt(np.mean(a[: n * HOP].reshape(n, HOP) ** 2, axis=1))


def split(audio, count):
    """Cut a batch recording into `count` clips at its count-1 longest silent gaps."""
    r = rms_frames(audio)
    quiet = r < max(0.012, np.percentile(r, 95) * 0.06)
    gaps, start = [], None
    for i, q in enumerate(quiet):
        if q and start is None:
            start = i
        elif not q and start is not None:
            gaps.append((start, i))
            start = None
    # ignore leading/trailing silence
    gaps = [g for g in gaps if g[0] > 0 and g[1] < len(quiet) - 1]
    if len(gaps) < count - 1:
        raise ValueError(f"found {len(gaps)} pauses, need {count - 1}")
    cuts = sorted(sorted(gaps, key=lambda g: g[1] - g[0], reverse=True)[: count - 1])
    bounds = [0] + [((a + b) // 2) * HOP for a, b in cuts] + [len(audio)]
    return [audio[bounds[i]: bounds[i + 1]] for i in range(count)]


def trim(a, thresh=0.01):
    idx = np.where(np.abs(a) > thresh)[0]
    if not len(idx):
        return a
    a = a[max(idx[0] - int(0.04 * SR), 0): min(idx[-1] + int(0.12 * SR), len(a))]
    fade = int(0.01 * SR)
    a[:fade] *= np.linspace(0, 1, fade)
    a[-fade:] *= np.linspace(1, 0, fade)
    return a


_asr = None


def heard(audio, lang="mr"):
    global _asr
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    if _asr is None:
        _asr = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _asr.transcribe(resample_poly(audio, 2, 3).astype(np.float32), language=lang, beam_size=1)
    return " ".join(s.text for s in segs).strip()


def norm(s):
    return re.sub(r"[\s\.,!?।'\"\-:;—]", "", s)


def main():
    lines = json.load(open("akshar/lines.json", encoding="utf-8"))
    settings = load_settings({"voice": json.load(open("akshar/voice.json", encoding="utf-8"))})
    # English helper lines ("lang": "en") use the same voice with an English speaking style
    settings_en = dict(settings, style=settings.get("style_en", settings.get("style", "")))
    os.makedirs(OUT, exist_ok=True)
    report = {"voice": settings["voice"], "model": settings["model"], "clips": {}, "problems": []}
    if os.path.exists(f"{OUT}/report.json"):
        old = json.load(open(f"{OUT}/report.json", encoding="utf-8"))
        report["clips"] = old.get("clips", {})
        report["problems"] = old.get("problems", [])

    todo = [l for l in lines if not os.path.exists(f"{OUT}/{l['id']}.wav")]
    batches = []
    for kind, size in BATCH.items():
        items = [l for l in todo if l["kind"] == kind]
        batches += [items[i: i + size] for i in range(0, len(items), size)]
    print(f"{len(todo)} of {len(lines)} lines still to record, in {len(batches)} requests; "
          f"this run does up to {MAX_REQUESTS}. Voice {settings['voice']}", flush=True)

    def save():
        json.dump(report, open(f"{OUT}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    for n, batch in enumerate(batches, 1):
        if n > MAX_REQUESTS:
            print(f"stopping after {MAX_REQUESTS} requests; {len(batches) - MAX_REQUESTS} left for the next run", flush=True)
            break
        text = SEP.join(l["text"] for l in batch)
        print(f"batch {n}/{len(batches)}: {len(batch)} lines", flush=True)
        clips = None
        for take in range(2):
            try:
                audio = speak(text, settings_en if batch[0].get("lang") == "en" else settings, take)
                clips = split(audio, len(batch))
                break
            except DailyLimit:
                save()
                print("Google's daily limit reached: saved what was recorded; run again tomorrow", flush=True)
                return
            except TTSError as e:
                if any(k in str(e) for k in ("API_KEY_INVALID", "API key not valid", "PERMISSION_DENIED", "is not set")):
                    save()
                    print(f"The Gemini key was refused ({str(e)[:120]}); fix the secret and run again", flush=True)
                    raise SystemExit(1)
                # e.g. a SAFETY block on a long list of bare syllables: split the batch and try the
                # halves later in this run; a single line that still fails is skipped and flagged
                if len(batch) > 1:
                    half = len(batch) // 2
                    batches[n:n] = [batch[:half], batch[half:]]
                    print(f"  refused ({e}); splitting into {half} + {len(batch) - half}", flush=True)
                else:
                    report["problems"].append({"id": batch[0]["id"], "why": f"refused by TTS: {e}"})
                    print(f"  refused for {batch[0]['id']}; skipped", flush=True)
                clips = "skip"
                break
            except ValueError as e:
                print(f"  could not split ({e}); recording again", flush=True)
        if clips == "skip":
            continue
        if clips is None:
            report["problems"] += [{"id": l["id"], "why": "batch could not be split"} for l in batch]
            continue
        ids = {l["id"] for l in batch}
        report["problems"] = [p for p in report["problems"] if p["id"] not in ids]
        for line, clip in zip(batch, clips):
            clip = trim(clip)
            sf.write(f"{OUT}/{line['id']}.wav", clip, SR)
            entry = {"text": line["text"], "seconds": round(len(clip) / SR, 2)}
            if not (0.12 if line["kind"] in ("syllable", "en_word") else 0.2) < entry["seconds"] < 6:
                report["problems"].append({"id": line["id"], "why": f"odd length {entry['seconds']}s"})
            if line.get("check"):
                got = heard(clip, line.get("lang", "mr"))
                score = difflib.SequenceMatcher(None, norm(line["check"]), norm(got)).ratio()
                entry.update(heard=got, score=round(score, 2))
                if score < 0.45:
                    report["problems"].append({"id": line["id"], "why": f"Whisper heard '{got}'"})
            report["clips"][line["id"]] = entry

        save()
    save()
    left = len([l for l in lines if not os.path.exists(f"{OUT}/{l['id']}.wav")])
    print(f"done: {len(report['clips'])} clips, {len(report['problems'])} to check, {left} still to record", flush=True)


if __name__ == "__main__":
    main()
