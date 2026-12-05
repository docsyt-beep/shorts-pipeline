"""Voice test: clones the Cricwizz voice with OmniVoice on CPU and speaks a sample Hindi line."""
import os
import time

import soundfile as sf
import torch
from omnivoice import OmniVoice

TEXT = (
    "क्या आपने कभी सोचा है कि आसमान नीला क्यों होता है? "
    "इसका जवाब छुपा है सूरज की रोशनी में। चलिए, तीस सेकंड में समझते हैं!"
)
REF_AUDIO = "voice_ref/cricwizz_voice.wav"
with open("voice_ref/cricwizz_voice.txt", encoding="utf-8") as f:
    REF_TEXT = f.read().strip()

os.makedirs("output/voice_test", exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)

t0 = time.time()
model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
print(f"model loaded in {time.time() - t0:.0f}s")

for name, steps in {"cricwizz_clone_fast": 16, "cricwizz_clone_quality": 32}.items():
    t = time.time()
    audio = model.generate(text=TEXT, ref_audio=REF_AUDIO, ref_text=REF_TEXT, num_step=steps)
    path = f"output/voice_test/{name}.wav"
    sf.write(path, audio[0], 24000)
    print(f"{name}: {len(audio[0]) / 24000:.1f}s of audio made in {time.time() - t:.0f}s -> {path}")
