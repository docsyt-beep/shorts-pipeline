"""Record the dialogue for a पाटी reel: one request per character, cut apart at the pauses.

Usage: python scripts/make_paati_reel_voice.py [reel-id ...]   (default: every reel in paati-reels/)
Reads  paati-reels/<id>/script.json  ({cast: {who: {voice, style}}, lines: [{id, who, text}]})
Writes output/paati-reels/<id>/<line id>.wav, dur.json and report.json (Whisper check per line)
Lines that already have a clip are skipped; delete a clip (or bump "take" on the line) to retake it.
"""
import json
import os
import sys

import soundfile as sf

sys.path.insert(0, os.path.dirname(__file__))
from gemini_tts import TTSError, SR, DailyLimit, load_settings, speak  # noqa: E402
from make_akshar_voice import SEP, split, trim, heard, norm  # noqa: E402
import difflib  # noqa: E402


def reel(rid):
    src = f"paati-reels/{rid}/script.json"
    sc = json.load(open(src, encoding="utf-8"))
    out = f"output/paati-reels/{rid}"
    os.makedirs(out, exist_ok=True)
    report = {"lines": {}, "problems": []}
    by = {}
    for ln in sc["lines"]:
        if not os.path.exists(f"{out}/{ln['id']}.wav"):
            by.setdefault(ln["who"], []).append(ln)
    for who, lines in by.items():
        settings = load_settings({"voice": sc["cast"][who]})
        text = SEP.join(l["text"] for l in lines)
        print(f"{rid} · {who} ({settings['voice']}): {len(lines)} lines", flush=True)
        try:
            audio = speak(text, settings, take=max(l.get("take", 0) for l in lines))
        except DailyLimit:
            print("Google's daily limit reached; run again tomorrow", flush=True)
            raise SystemExit(1)
        except TTSError as e:
            print(f"  failed: {str(e)[:200]}", flush=True)
            if any(k in str(e) for k in ("API_KEY_INVALID", "API key not valid", "is not set")):
                raise SystemExit(1)
            continue
        try:
            clips = split(audio, len(lines)) if len(lines) > 1 else [audio]
        except ValueError as e:
            report["problems"].append({"who": who, "why": str(e)})
            continue
        for l, c in zip(lines, clips):
            sf.write(f"{out}/{l['id']}.wav", trim(c), SR)
    dur = {}
    for l in sc["lines"]:
        p = f"{out}/{l['id']}.wav"
        if os.path.exists(p):
            a, _ = sf.read(p, dtype="float32")
            dur[l["id"]] = round(len(a) / SR, 3)
            try:
                h = heard(a)
                score = difflib.SequenceMatcher(None, norm(h), norm(l["text"])).ratio()
                report["lines"][l["id"]] = {"heard": h, "match": round(score, 2)}
                if score < .6:
                    report["problems"].append({"id": l["id"], "why": f"heard “{h}”"})
            except Exception as e:  # the check is a help, never a blocker
                report["lines"][l["id"]] = {"check": f"skipped: {e}"}
    json.dump(dur, open(f"{out}/dur.json", "w"), ensure_ascii=False, indent=1)
    json.dump(report, open(f"{out}/report.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{rid}: {len(dur)}/{len(sc['lines'])} lines, {len(report['problems'])} to check", flush=True)


if __name__ == "__main__":
    ids = sys.argv[1:] or sorted(os.listdir("paati-reels"))
    for rid in ids:
        reel(rid)
