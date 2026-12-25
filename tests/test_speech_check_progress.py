"""patches/0003-speech-check-progress-race.patch, run alongside Vulgarr's own tests."""

import asyncio

from app.audio import speech_check
from app.audio.source import AudioSource


def test_progress_updates_finish_before_the_transcript_is_returned(monkeypatch, tmp_path):
    monkeypatch.setattr(speech_check, "transcript_cache_path", lambda _: tmp_path / "t.json")

    def transcribe(_ffmpeg, _path, _source, _duration, report, _cancelled):
        report(0.5)
        report(1.0)
        return []

    monkeypatch.setattr(speech_check, "_transcribe_blocking", transcribe)
    running = 0
    finished = []

    async def on_progress(fraction):
        nonlocal running
        running += 1
        assert running == 1
        await asyncio.sleep(0.2)
        running -= 1
        finished.append(fraction)

    async def run():
        await speech_check.get_transcript(
            title_id=1,
            video_path=tmp_path / "movie.mkv",
            source=AudioSource(stream_index=1, channels=2),
            duration=10.0,
            ffmpeg_bin="ffmpeg",
            on_progress=on_progress,
        )
        assert finished == [0.5, 1.0]

    asyncio.run(run())
