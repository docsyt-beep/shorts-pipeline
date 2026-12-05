"""Voice test: makes a few Hindi sample voices with OmniVoice on CPU so one can be picked."""
import os
import time

import soundfile as sf
import torch
from omnivoice import OmniVoice

TEXT = (
    "क्या आपने कभी सोचा है कि आसमान नीला क्यों होता है? "
    "इसका जवाब छुपा है सूरज की रोशनी में। चलिए, तीस सेकंड में समझते हैं!"
)

SAMPLES = {
    "auto": None,
    "male_calm": "male, middle-aged, low pitch",
    "male_energetic": "male, young adult, moderate pitch",
    "female_friendly": "female, young adult, moderate pitch",
}

os.makedirs("output/voice_test", exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)

t0 = time.time()
model = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cpu", dtype=torch.float32)
print(f"model loaded in {time.time() - t0:.0f}s")

for name, instruct in SAMPLES.items():
    t = time.time()
    kwargs = {"text": TEXT, "num_step": 16}
    if instruct:
        kwargs["instruct"] = instruct
    audio = model.generate(**kwargs)
    path = f"output/voice_test/{name}.wav"
    sf.write(path, audio[0], 24000)
    secs = len(audio[0]) / 24000
    print(f"{name}: {secs:.1f}s of audio made in {time.time() - t:.0f}s -> {path}")
