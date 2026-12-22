"""Voice test, run by .github/workflows/voice-test.yml.

python scripts/voice_test.py cuts      Joins the scenes of finished Shorts and checks that make_voice cuts
                                       them apart in the right places. Needs no API key.
python scripts/voice_test.py samples   Records the same line in each voice in VOICES, to choose by ear.
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

from gemini_tts import SR, TTSError, load_settings, speak
from make_voice import heard_words, split

VOICES = ["Puck", "Achird", "Sadachbia"]
TEXT = (
    "शर्मा जी, आपका ग्रैविटी रिचार्ज आज रात बारह बजे खत्म हो रहा है! <short pause> "
    "रिचार्ज नहीं किया? तो कल सुबह चाय कप में नहीं, छत पर मिलेगी!"
)


def cuts():
    worst = 0.0
    for short_id in sorted(os.listdir("remotion/public"))[-10:]:
        with open(f"shorts/{short_id}/script.json", encoding="utf-8") as f:
            lines = [s["tts"] for s in json.load(f)["scenes"]]
        with open(f"remotion/public/{short_id}/timeline.json", encoding="utf-8") as f:
            true = [s["speech"] for s in json.load(f)["scenes"]]
        voice, _ = sf.read(f"remotion/public/{short_id}/voice.wav", dtype="float32")
        pieces, scores = split(voice, lines)
        errors = [abs(len(p) / SR - s) for p, s in zip(pieces, true)]
        worst = max(worst, *errors)
        if max(errors) > 0.25:
            print("heard:", [(w, round(float(a), 1)) for w, a, _ in heard_words(voice)])
        print(f"{short_id}: scene length errors {np.round(errors, 2).tolist()}, match {np.round(scores, 2).tolist()}")
    if worst > 0.25:
        sys.exit(f"A cut is off by {worst:.2f}s")


def samples():
    os.makedirs("output/voice_test", exist_ok=True)
    settings = load_settings()
    for name in VOICES:
        audio = speak(TEXT, {**settings, "voice": name})
        path = f"output/voice_test/{name.lower()}.mp3"
        sf.write("/tmp/sample.wav", audio / (np.max(np.abs(audio)) or 1) * 0.9, SR)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "/tmp/sample.wav", "-b:a", "128k", path], check=True)
        print(f"{name}: {len(audio) / SR:.1f}s -> {path}", flush=True)


if __name__ == "__main__":
    try:
        {"cuts": cuts, "samples": samples}[sys.argv[1]]()
    except TTSError as e:
        sys.exit(f"Voice test failed: {e}")
