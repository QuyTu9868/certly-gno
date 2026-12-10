# Reads video/subtitles.srt, voices each line with edge-tts, places it at its timestamp, and muxes onto the silent video.
import asyncio, re, subprocess, sys
from pathlib import Path

import edge_tts

DIR = Path(__file__).parent
VOICE = "en-US-AndrewNeural"
SAY = {"Gno.land": "Gno land", "SHA-256": "SHA two fifty six", "HasCert": "Has Cert", "DAO": "DAO", "gnoweb": "gno web", "Certly. Live": "Certly! ... Live"}  # spoken forms

def cues():
    text = (DIR / "subtitles.srt").read_text(encoding="utf-8").replace("\r", "")
    t = lambda h, m, s, ms: int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000
    for block in text.strip().split("\n\n"):
        lines = block.split("\n")
        a = re.findall(r"(\d+):(\d+):(\d+),(\d+)", lines[1])
        yield t(*a[0]), t(*a[1]), " ".join(lines[2:])

def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]))

async def main():
    tmp = DIR / "voice_tmp"; tmp.mkdir(exist_ok=True)
    parts = []
    for i, (start, end, line) in enumerate(cues()):
        spoken = line
        for k, v in SAY.items():
            spoken = spoken.replace(k, v)
        raw = tmp / f"{i:02}.mp3"
        await edge_tts.Communicate(spoken, VOICE).save(str(raw))
        slot = end - start - 0.3
        speed = max(1.0, dur(raw) / slot)  # speed up only when the line is longer than its scene
        if speed > 1.25:
            print(f"warning: line {i + 1} needs {speed:.2f}x to fit", file=sys.stderr)
        fit = tmp / f"{i:02}.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", f"atempo={min(speed, 1.6):.3f}", str(fit)], check=True)
        parts.append((start + 0.15, fit))
        print(f"{i + 1:2} {start:6.1f}s slot {slot:4.1f}s voice {dur(fit):4.1f}s  {line[:60]}")
    inputs, chains = [], []
    for j, (at, f) in enumerate(parts):
        inputs += ["-i", str(f)]
        ms = int(at * 1000)
        chains.append(f"[{j}]adelay={ms}|{ms}[a{j}]")
    mix = "".join(f"[a{j}]" for j in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11[out]"
    track = DIR / "voice.m4a"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(chains) + ";" + mix, "-map", "[out]", "-c:a", "aac", "-b:a", "160k", str(track)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(DIR / "certly-demo-nosound.mp4"), "-i", str(track), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "copy", "-shortest", str(DIR / "certly-demo.mp4")], check=True)
    print("done:", DIR / "certly-demo.mp4")

asyncio.run(main())
