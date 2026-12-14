"""Annie's voice: Kokoro on the Mac's GPU. Reads JSON lines, writes a JSON header then float32 samples."""
import json, os, queue, sys, threading

out = os.fdopen(os.dup(1), "wb")
os.dup2(2, 1)  # Anything a library prints goes to stderr, never into the audio.

import numpy as np
from mlx_audio.tts.utils import load_model

VOICE = os.environ.get("ANNIE_VOICE", "af_heart")
model = load_model("mlx-community/Kokoro-82M-bf16")
jobs, current = queue.Queue(), 0


def send(header, data=b""):
    out.write(json.dumps(header).encode() + b"\n" + data)
    out.flush()


def speak(text):
    parts = [np.array(r.audio, dtype=np.float32).reshape(-1)
             for r in model.generate(text=text, voice=VOICE, speed=1.0, lang_code=VOICE[0])]
    return np.concatenate(parts) if parts else np.zeros(0, np.float32)


def listen():
    global current
    for line in sys.stdin:
        job = json.loads(line)
        current = job["id"]
        if "text" in job:
            jobs.put(job)
    os._exit(0)  # Annie has quit.


speak("Hello there. I am ready when you are.")
send({"ready": True})
threading.Thread(target=listen, daemon=True).start()
while True:
    job = jobs.get()
    if job["id"] != current:
        continue  # She was stopped before getting to this one.
    try:
        audio = speak(job["text"])
    except Exception as error:
        print(error, file=sys.stderr)
        audio = np.zeros(0, np.float32)
    send({"id": job["id"], "bytes": audio.nbytes}, audio.tobytes())
