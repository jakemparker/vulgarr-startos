"""patches/0002-swap-survives-shutdown.patch, run alongside Vulgarr's own tests."""

import asyncio
import shutil
import threading
import time

from app.domain import Severity
from app.mux import remux


def test_stop_during_the_move_still_swaps_the_new_file_in(monkeypatch, tmp_path):
    video = tmp_path / "movie.mkv"
    video.write_text("original")
    new = tmp_path / "new.mkv"
    new.write_text("new")
    moving = threading.Event()
    real_move = shutil.move

    def slow_move(src, dst):
        moving.set()
        time.sleep(0.5)
        return real_move(src, dst)

    async def probe(*_):
        return {
            "format": {"duration": "1"},
            "streams": [{"index": 0, "codec_type": "audio", "codec_name": "aac", "channels": 2}],
        }

    async def build(**_):
        return new

    async def verify(**_):
        pass

    monkeypatch.setattr(remux, "probe", probe)
    monkeypatch.setattr(remux, "build_clean_track", build)
    monkeypatch.setattr(remux, "verify_output", verify)
    monkeypatch.setattr(remux.shutil, "move", slow_move)

    async def run_and_stop():
        job = asyncio.create_task(
            remux.remux_with_clean_track(
                video_path=video,
                matches=[],
                intervals_by_level=[(Severity.child, [])],
                media_root=tmp_path,
                backup_root=tmp_path / "backups",
                ffmpeg_bin="ffmpeg",
                ffprobe_bin="ffprobe",
                clean_track_title="Clean",
                clean_track_language="vol",
            )
        )
        while not moving.is_set():
            await asyncio.sleep(0.01)
        job.cancel()

    asyncio.run(run_and_stop())  # closes the loop, as a server stopping does

    assert video.read_text() == "new"
    assert [p.read_text() for p in (tmp_path / "backups").rglob("*.orig")] == ["original"]
