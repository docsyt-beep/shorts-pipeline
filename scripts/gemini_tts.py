"""Google AI Studio (Gemini API) text-to-speech for the pipeline.

Settings: voice.json at the repo root. A Short can override any of them with a "voice" object
in its script.json, e.g. "voice": {"voice": "Kore", "style": "..."}.
Key:      the GEMINI_API_KEY environment variable (a GitHub Actions secret).

Every finished recording is kept in TTS_CACHE, so running again after a failure does not spend
the daily request limit twice. Add "take": 1 (2, 3...) to the settings to force a new recording
of unchanged text.
"""
import base64
import hashlib
import json
import os
import re
import time
import urllib.error
import urllib.request

import numpy as np
import soundfile as sf

SR = 24000
API = "https://generativelanguage.googleapis.com/v1beta/models"
CACHE = os.environ.get("TTS_CACHE", os.path.expanduser("~/.cache/gemini-tts"))
ATTEMPTS = 3
TAG = re.compile(r"<([a-z][a-z ]*)>|\[([a-z][a-z ]*)\]")

_retired = set()


class TTSError(RuntimeError):
    pass


class DailyLimit(TTSError):
    pass


def load_settings(script=None):
    with open("voice.json", encoding="utf-8") as f:
        settings = json.load(f)
    settings.update((script or {}).get("voice", {}))
    return settings


def strip_tags(text):
    """Remove delivery tags such as <short pause>, which are acted out and not spoken."""
    return re.sub(r"\s+", " ", TAG.sub(" ", text)).strip()


def request_body(text, model, settings):
    """3.1 takes the style inside the prompt and [tags]; newer models take a style field and <tags>."""
    style = settings.get("style", "")
    if model.startswith("gemini-3.1"):
        spoken = TAG.sub(lambda m: f"[{m[1] or m[2]}]", text)
        prompt = f"Style: {style}\nRead ONLY the following transcript, word for word.\n\n{spoken}" if style else spoken
        part = {"text": prompt}
    else:
        part = {"text": TAG.sub(lambda m: f"<{m[1] or m[2]}>", text)}
        if style:
            part["speechMetadata"] = {"style": style}
    return {
        "contents": [{"role": "user", "parts": [part]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": settings["voice"]}}},
        },
    }


def decode_audio(data, mime):
    if data[:4] == b"RIFF":
        i = data.index(b"data") + 8  # header sizes can be wrong, so read the samples directly
        rate = int.from_bytes(data[24:28], "little")
        data = data[i:]
    else:
        m = re.search(r"rate=(\d+)", mime or "")
        rate = int(m[1]) if m else SR
    if rate != SR:
        raise TTSError(f"unexpected sample rate {rate}")
    return np.frombuffer(data[: len(data) // 2 * 2], dtype="<i2").astype(np.float32) / 32768


def parse_limit(body):
    """Return (is_daily, seconds_to_wait) from a 429 reply."""
    wait = re.search(r'"retryDelay":\s*"([\d.]+)s"', body)
    return "PerDay" in body, min(float(wait[1]) + 1 if wait else 30, 70)


def _call(text, model, settings):
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        raise TTSError("GEMINI_API_KEY is not set. Add it in the GitHub repo under "
                       "Settings > Secrets and variables > Actions.")
    body = json.dumps(request_body(text, model, settings)).encode()
    problem = ""
    for attempt in range(ATTEMPTS):
        req = urllib.request.Request(f"{API}/{model}:generateContent", data=body,
                                     headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                reply = json.load(r)
        except urllib.error.HTTPError as e:
            detail = e.read().decode(errors="replace")
            if e.code == 429:
                daily, wait = parse_limit(detail)
                if daily:
                    raise DailyLimit(f"Google's daily request limit for {model} is used up. Run this again "
                                     f"after it resets, or turn on billing in AI Studio.\n{detail[:600]}")
                problem = "per-minute limit"
            elif e.code >= 500:
                problem, wait = f"HTTP {e.code}", 10 * (attempt + 1)
            else:
                err = TTSError(f"{model}: HTTP {e.code} {detail[:600]}")
                err.code = e.code
                raise err
        except (urllib.error.URLError, TimeoutError) as e:
            problem, wait = f"network: {e}", 10 * (attempt + 1)
        else:
            cand = (reply.get("candidates") or [{}])[0]
            parts = [p["inlineData"] for p in cand.get("content", {}).get("parts", []) if "inlineData" in p]
            reason = cand.get("finishReason")
            if parts and reason in (None, "STOP"):
                return np.concatenate([decode_audio(base64.b64decode(p["data"]), p.get("mimeType")) for p in parts])
            # a stopped recording is cut off mid-script, so never use it
            problem, wait = f"no complete audio (finishReason {reason})", 5
        print(f"  {model}: {problem}, attempt {attempt + 1} of {ATTEMPTS}", flush=True)
        if attempt + 1 < ATTEMPTS:
            time.sleep(wait)
    raise TTSError(f"{model}: gave up after {ATTEMPTS} attempts, last problem: {problem}")


def speak(text, settings, take=0):
    """Return the text spoken as mono float audio at SR."""
    model, spare = settings["model"], settings.get("model_if_retired")
    if model in _retired:
        model = spare
    take += settings.get("take", 0)
    ident = json.dumps([model, settings["voice"], settings.get("style", ""), text, take], ensure_ascii=False)
    path = os.path.join(CACHE, hashlib.sha256(ident.encode()).hexdigest()[:24] + ".wav")
    if os.path.exists(path):
        print("  using the saved recording", flush=True)
        return sf.read(path, dtype="float32")[0]
    try:
        audio = _call(text, model, settings)
    except TTSError as e:
        if getattr(e, "code", None) != 404 or not spare or model == spare:
            raise
        print(f"  WARNING: Google no longer offers {model}. Using {spare} instead.", flush=True)
        _retired.add(model)
        return speak(text, settings, take - settings.get("take", 0))
    os.makedirs(CACHE, exist_ok=True)
    sf.write(path, audio, SR)
    return audio
