import glob, os, wave

OUT = os.path.join(os.path.dirname(__file__), "Video_Project_2_旁白.wav")
SEGDIR = os.path.join(os.path.dirname(__file__), "voice_segments")
starts = [0, 7, 9.75, 16.5, 20, 23, 36, 48, 60, 68, 78, 93, 108, 116]
length = 120.0
paths = sorted(glob.glob(os.path.join(SEGDIR, "voice_*.wav")))
if len(paths) != len(starts):
    raise RuntimeError(f"Expected {len(starts)} voice segments, found {len(paths)}")
with wave.open(paths[0], "rb") as first:
    params = first.getparams()
    fr = first.getframerate()
    nch = first.getnchannels()
    sw = first.getsampwidth()
total = int(round(length * fr))
mix = bytearray(total * nch * sw)
for i, path in enumerate(paths):
    with wave.open(path, "rb") as src:
        if (src.getnchannels(), src.getsampwidth(), src.getframerate()) != (nch, sw, fr):
            raise RuntimeError(f"Inconsistent audio format: {path}")
        data = src.readframes(src.getnframes())
    start = int(round(starts[i] * fr))
    end = start + len(data) // (nch * sw)
    if end > total:
        raise RuntimeError(f"Voice segment {i+1} exceeds video duration")
    mix[start * nch * sw:end * nch * sw] = data
with wave.open(OUT, "wb") as dst:
    dst.setnchannels(nch)
    dst.setsampwidth(sw)
    dst.setframerate(fr)
    dst.writeframes(mix)
print(OUT)
