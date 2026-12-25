"""Print the stretches (in seconds) where the second audio track is silent and the
first is not:  muted.py FILE  ->  [[21.2, 22.1]]"""

import array
import json
import subprocess
import sys

RATE = 8000
STEP = RATE // 20  # 50 ms


def loudness(path: str, track: int) -> list[float]:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-map", f"0:a:{track}", "-ac", "1", "-ar", str(RATE), "-f", "s16le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    samples = array.array("h", raw)
    return [max(map(abs, samples[i : i + STEP])) for i in range(0, len(samples) - STEP, STEP)]


spans: list[list[float]] = []
for n, (original, clean) in enumerate(zip(loudness(sys.argv[1], 0), loudness(sys.argv[1], 1))):
    if original > 100 and clean < 10:
        start = n * STEP / RATE
        if spans and start - spans[-1][1] < 0.06:
            spans[-1][1] = round(start + 0.05, 2)
        else:
            spans.append([round(start, 2), round(start + 0.05, 2)])
print(json.dumps(spans))
