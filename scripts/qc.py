"""Automatic first-pass checks for one finished Short.

Usage: python scripts/qc.py <short_id>
Reads  shorts/<id>/script.json, remotion/public/<id>/voice.wav + timeline.json, output/shorts/<id>/final.mp4
Writes output/shorts/<id>/qc.json and one preview frame per scene (scene_<n>.jpg)

Checks:
  voice    - transcribes each scene with Whisper and compares it with the script line
  length   - finished duration (after the playback_speed in voice.json) in the 20-45 s range (target 24-30 s)
  loudness - integrated loudness near YouTube's -14 LUFS
  frames   - saves the middle frame of every scene for the visual review
"""
import difflib
import json
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

from gemini_tts import strip_tags

short_id = sys.argv[1]
script = json.load(open(f"shorts/{short_id}/script.json", encoding="utf-8"))
tl = json.load(open(f"remotion/public/{short_id}/timeline.json", encoding="utf-8"))
final = f"output/shorts/{short_id}/final.mp4"
SPEED = float(json.load(open("voice.json", encoding="utf-8")).get("playback_speed", 1))
out_dir = f"output/shorts/{short_id}"


def norm(s: str) -> str:
    return re.sub(r"[\s\.,!?।'\"\-:;]", "", strip_tags(s).lower())


def similarity(a: str, b: str) -> float:
    return round(difflib.SequenceMatcher(None, norm(a), norm(b)).ratio(), 2)


_model = None


def transcribe(audio: np.ndarray, sr: int) -> str:
    global _model
    from faster_whisper import WhisperModel
    if _model is None:
        _model = WhisperModel("small", device="cpu", compute_type="int8")
    if sr != 16000:
        from scipy.signal import resample_poly
        audio = resample_poly(audio, 16000, sr)
    segs, _ = _model.transcribe(audio.astype(np.float32), language="hi", beam_size=1)
    return " ".join(s.text.strip() for s in segs)


def main():
    report = {"id": short_id, "checks": {}, "problems": []}

    # voice: per-scene transcript vs script
    voice, sr = sf.read(f"remotion/public/{short_id}/voice.wav")
    scenes = []
    for i, (sc, st) in enumerate(zip(script["scenes"], tl["scenes"])):
        a = voice[int(st["start"] * sr): int((st["start"] + st["speech"]) * sr)]
        heard = transcribe(a, sr)
        score = similarity(sc["tts"], heard)
        scenes.append({"scene": i, "visual": sc["visual"], "score": score, "heard": heard})
        if score < 0.45:
            report["problems"].append(f"scene {i} ({sc['visual']}): voice may be garbled or mispronounced (match {score})")
    report["checks"]["voice"] = scenes

    # length
    dur = round(tl["duration"] / SPEED, 3)
    report["checks"]["duration_s"] = dur
    report["checks"]["playback_speed"] = SPEED
    report["checks"]["est_watched_pct"] = round(min(100, 19 / dur * 100))  # viewers stay ~19 s on average (Performance notes)
    if not 20 <= dur <= 45:
        report["problems"].append(f"length {dur:.1f}s is outside 20-45 s")
    elif not 24 <= dur <= 30:
        report["checks"]["length_note"] = f"{dur:.1f}s (target 24-30 s)"

    # loudness of the finished file
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", final, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d\.]+) LUFS", r.stderr)
    lufs = float(m[-1]) if m else None
    report["checks"]["loudness_lufs"] = lufs
    if lufs is not None and not -17 <= lufs <= -11:
        report["problems"].append(f"loudness {lufs} LUFS is far from -14")

    # one frame from the middle of each scene, for the visual review
    for i, st in enumerate(tl["scenes"]):
        mid = (st["start"] + st["speech"] * 0.6) / SPEED
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{mid:.2f}", "-i", final, "-frames:v", "1", "-vf", "scale=540:-1", f"{out_dir}/scene_{i}.jpg"])

    # script rules
    banned = ["cure", "ilaaj", "dawai", "dose", "guaranteed"]
    text = " ".join(s["caption"].lower() for s in script["scenes"])
    hits = [w for w in banned if w in text]
    if hits:
        report["problems"].append(f"possible health or claim words in script: {hits}")
    if not script.get("sources"):
        report["problems"].append("no sources listed in script.json")

    report["passed"] = not report["problems"]
    json.dump(report, open(f"{out_dir}/qc.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(json.dumps({k: report[k] for k in ("passed", "problems")}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
