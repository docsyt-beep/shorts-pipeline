"""Make a soft background track and sound effects (all synthesized, no licensing issues),
then mix them under the voiceover.

Usage: python scripts/make_music.py <short_id>
Needs remotion/public/<id>/timeline.json and voice.wav. Writes mix.wav there.
"""
import json
import sys

import numpy as np
import soundfile as sf

SR = 44100
short_id = sys.argv[1]
d = f"remotion/public/{short_id}"
with open(f"{d}/timeline.json", encoding="utf-8") as f:
    timeline = json.load(f)
total = timeline["duration"]

rng = np.random.default_rng(7)
t = np.arange(int(total * SR)) / SR


def note(freq, start, length, amp):
    out = np.zeros_like(t)
    m = (t >= start) & (t < start + length)
    tt = t[m] - start
    env = np.minimum(1, tt / 0.6) * np.minimum(1, (length - tt) / 0.8)
    out[m] = amp * env * (np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * 2 * freq * tt))
    return out


# Calm, curious progression: Cmaj7 - Am7 - Fmaj7 - G6, 4 s per chord
chords = [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0],
          [174.6, 220.0, 261.6, 329.6], [196.0, 246.9, 293.7, 329.6]]
music = np.zeros_like(t)
step, k = 4.0, 0
while k * step < total:
    for fq in chords[k % 4]:
        music += note(fq, k * step, step + 0.6, 0.05)
    # soft plucked arpeggio
    for j, fq in enumerate(chords[k % 4]):
        music += note(fq * 2, k * step + j * 0.5, 0.45, 0.025)
        music += note(fq * 2, k * step + 2 + j * 0.5, 0.45, 0.02)
    k += 1
music *= np.minimum(1, t / 1.5) * np.minimum(1, (total - t) / 1.5)
music = music / (np.max(np.abs(music)) or 1) * 0.5

# whoosh: filtered noise sweep, 0.45 s
n = int(0.45 * SR)
tw = np.arange(n) / SR
noise = rng.standard_normal(n)
kernel = np.ones(30) / 30
w = np.convolve(noise, kernel, mode="same") * np.sin(np.pi * tw / 0.45) ** 2
w = w / np.max(np.abs(w)) * 0.6

# ding: bell-like, 1.2 s
n = int(1.2 * SR)
td = np.arange(n) / SR
ding = sum(a * np.sin(2 * np.pi * f * td) for f, a in [(1318.5, 1), (2637, 0.4), (3951, 0.15)])
ding *= np.exp(-td * 4)
ding = ding / np.max(np.abs(ding)) * 0.6

# voice, resampled 24 kHz -> 44.1 kHz
from scipy.signal import resample_poly
voice, vsr = sf.read(f"{d}/voice.wav")
voice = resample_poly(voice, 441, vsr // 100)
n = len(t)
mix = np.zeros(n)
mix[: min(n, len(voice))] += voice[:n]
mix += music * 0.22


def place(clip, at, gain):
    i = int(at * SR)
    j = min(n, i + len(clip))
    if i < n:
        mix[i:j] += clip[: j - i] * gain


scenes = timeline["scenes"]
# frame-1 impact so the Short never opens quietly: low thump + the whoosh
tt = np.arange(int(0.35 * SR)) / SR
thump = np.sin(2 * np.pi * (90 - 50 * tt) * tt) * np.exp(-tt * 12)
place(thump, 0.0, 0.55)
place(w, 0.0, 0.45)
for k, sc in enumerate(scenes[1:], start=1):
    place(w, max(sc["start"] - 0.15, 0), 0.35)
payoff = max(len(scenes) - 2, 0)  # the second-to-last scene holds the payoff
place(ding, scenes[payoff]["start"], 0.4)
mix = mix / (np.max(np.abs(mix)) or 1) * 0.95
sf.write(f"{d}/mix.wav", np.stack([mix, mix], 1), SR)
print("mix written", round(total, 1), "s")
