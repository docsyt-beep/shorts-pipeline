"""Make the voiceover for one Short, scene by scene, and write its timeline.

Usage: python scripts/make_voice.py <short_id>
Reads  shorts/<id>/script.json
Writes remotion/public/<id>/voice.wav and remotion/public/<id>/timeline.json
"""
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
import torch
from omnivoice import OmniVoice

SR = 24000
GAP = 0.30  # seconds of silence between scenes
NUM_STEP = int(os.environ.get("NUM_STEP", "32"))

short_id = sys.argv[1]
with open(f"shorts/{short_id}/script.json", encoding="utf-8") as f:
    script = json.load(f)
with open("voice_ref/cricwizz_voice.txt", encoding="utf-8") as f:
    ref_text = f.read().strip()

out_dir = f"remotion/public/{short_id}"
os.makedirs(out_dir, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)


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


import difflib
import re

_asr = None


def heard_score(audio, text):
    """Transcribe a take with Whisper and score it against the script line (0-1)."""
    global _asr
    try:
        from faster_whisper import WhisperModel
        from scipy.signal import resample_poly
    except ImportError:
        return 1.0
    if _asr is None:
        _asr = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = _asr.transcribe(resample_poly(audio, 16000, SR).astype(np.float32), language="hi", beam_size=1)
    heard = " ".join(x.text for x in segs)
    n = lambda x: re.sub(r"[\s\.,!?।'\"\-:;]", "", x.lower())
    return difflib.SequenceMatcher(None, n(text), n(heard)).ratio()


MAX_TAKES = int(os.environ.get("MAX_TAKES", "3"))
pieces, scenes, t = [], [], 0.0
for i, sc in enumerate(script["scenes"]):
    t0 = time.time()
    best, best_score = None, -1.0
    for take in range(MAX_TAKES):
        a = model.generate(text=sc["tts"], ref_audio="voice_ref/cricwizz_voice.wav",
                           ref_text=ref_text, num_step=NUM_STEP)[0]
        a = trim(np.asarray(a, dtype=np.float32))
        score = heard_score(a, sc["tts"])
        if score > best_score:
            best, best_score = a, score
        if score >= 0.6:
            break
        print(f"scene {i}: take {take + 1} scored {score:.2f}, retrying", flush=True)
    audio = best
    dur = len(audio) / SR
    cs = chunks(sc["caption"])
    total_chars = sum(len(c) for c in cs)
    ct, caps = t, []
    for c in cs:
        d = dur * len(c) / total_chars
        caps.append({"text": c, "start": round(ct, 3), "end": round(ct + d, 3)})
        ct += d
    scenes.append({"visual": sc["visual"], "start": round(t, 3), "speech": round(dur, 3),
                   "end": round(t + dur + GAP, 3), "captions": caps})
    pieces += [audio, np.zeros(int(GAP * SR), dtype=np.float32)]
    t += dur + GAP
    print(f"scene {i} ({sc['visual']}): {dur:.1f}s, voice match {best_score:.2f}, {time.time() - t0:.0f}s", flush=True)

tail = 0.8
pieces.append(np.zeros(int(tail * SR), dtype=np.float32))
voice = np.concatenate(pieces)
peak = np.max(np.abs(voice)) or 1.0
voice = voice / peak * 0.9
sf.write(f"{out_dir}/voice.wav", voice, SR)
total = len(voice) / SR
with open(f"{out_dir}/timeline.json", "w", encoding="utf-8") as f:
    json.dump({"id": short_id, "category": script["category"], "duration": round(total, 3),
               "scenes": scenes}, f, ensure_ascii=False, indent=1)
print(f"total {total:.1f}s")
