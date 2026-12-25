"""patches/0004-mp4-chapter-track.patch, run alongside Vulgarr's own tests."""

import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import pytest

from app.domain import Severity
from app.mux import remux

pytestmark = pytest.mark.skipif(
    shutil.which("ffmpeg") is None or shutil.which("ffprobe") is None,
    reason="ffmpeg and ffprobe are required",
)


def _run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True)


def _probe(path: Path) -> dict:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            "-show_chapters",
            str(path),
        ]
    )
    return json.loads(out)


def _write_chaptered_mp4(path: Path) -> None:
    base = path.with_name("base.mp4")
    meta = path.with_name("chapters.txt")
    _run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "testsrc=size=160x90:rate=5:duration=3",
            "-f",
            "lavfi",
            "-i",
            "sine=frequency=440:duration=3",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-c:a",
            "aac",
            "-shortest",
            str(base),
        ]
    )
    meta.write_text(
        ";FFMETADATA1\n"
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=0\nEND=1500\ntitle=Intro\n"
        "[CHAPTER]\nTIMEBASE=1/1000\nSTART=1500\nEND=3000\ntitle=Main\n"
    )
    _run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-i",
            str(base),
            "-i",
            str(meta),
            "-map_metadata",
            "1",
            "-map_chapters",
            "1",
            "-codec",
            "copy",
            str(path),
        ]
    )


def test_counted_streams_ignores_mp4_chapter_tracks():
    probe = {
        "streams": [
            {"codec_type": "video"},
            {"codec_type": "audio"},
            {"codec_type": "data", "codec_name": "bin_data", "codec_tag_string": "text"},
        ]
    }
    assert [s["codec_type"] for s in remux._counted_streams(probe)] == ["video", "audio"]


def test_verify_output_accepts_an_mp4_chapter_track(monkeypatch, tmp_path):
    original = {
        "format": {"duration": "2"},
        "streams": [
            {"codec_type": "video"},
            {"codec_type": "audio"},
            {"codec_type": "data"},
        ],
        "chapters": [{"id": 0}, {"id": 1}],
    }
    produced = {
        "format": {"duration": "2"},
        "streams": [
            {"codec_type": "video"},
            {"codec_type": "audio"},
            {"codec_type": "audio"},
            {"codec_type": "data"},
        ],
        "chapters": [{"id": 0}, {"id": 1}],
    }

    async def fake_probe(*_):
        return produced

    async def fake_run(*_args, **_kwargs):
        return 0, "", ""

    monkeypatch.setattr(remux, "probe", fake_probe)
    monkeypatch.setattr(remux, "_run", fake_run)
    asyncio.run(
        remux.verify_output(
            ffmpeg_bin="ffmpeg",
            ffprobe_bin="ffprobe",
            original_probe=original,
            tmp_path=tmp_path / "out.mp4",
            new_track_output_indices=[1],
        )
    )


def test_verify_output_still_catches_a_missing_audio_stream(monkeypatch, tmp_path):
    original = {
        "format": {"duration": "2"},
        "streams": [{"codec_type": "video"}, {"codec_type": "audio"}, {"codec_type": "data"}],
        "chapters": [{"id": 0}],
    }
    produced = {
        "format": {"duration": "2"},
        "streams": [{"codec_type": "video"}, {"codec_type": "audio"}, {"codec_type": "data"}],
        "chapters": [{"id": 0}],
    }

    async def fake_probe(*_):
        return produced

    monkeypatch.setattr(remux, "probe", fake_probe)
    with pytest.raises(remux.RemuxError, match="Stream count mismatch"):
        asyncio.run(
            remux.verify_output(
                ffmpeg_bin="ffmpeg",
                ffprobe_bin="ffprobe",
                original_probe=original,
                tmp_path=tmp_path / "out.mp4",
                new_track_output_indices=[1],
            )
        )


def test_verify_output_catches_dropped_chapters(monkeypatch, tmp_path):
    original = {
        "format": {"duration": "2"},
        "streams": [{"codec_type": "video"}, {"codec_type": "audio"}],
        "chapters": [{"id": 0}, {"id": 1}],
    }
    produced = {
        "format": {"duration": "2"},
        "streams": [
            {"codec_type": "video"},
            {"codec_type": "audio"},
            {"codec_type": "audio"},
        ],
        "chapters": [],
    }

    async def fake_probe(*_):
        return produced

    monkeypatch.setattr(remux, "probe", fake_probe)
    with pytest.raises(remux.RemuxError, match="Chapter count mismatch"):
        asyncio.run(
            remux.verify_output(
                ffmpeg_bin="ffmpeg",
                ffprobe_bin="ffprobe",
                original_probe=original,
                tmp_path=tmp_path / "out.mp4",
                new_track_output_indices=[1],
            )
        )


def test_mp4_with_chapters_remuxes_and_keeps_them(tmp_path):
    video = tmp_path / "movie.mp4"
    _write_chaptered_mp4(video)
    source = _probe(video)
    assert len(source.get("chapters") or []) == 2
    assert any(s.get("codec_type") == "data" for s in source["streams"])

    plan = remux.plan_audio_streams(source, "Clean", num_new_tracks=1)
    tmp_out = asyncio.run(
        remux.build_clean_track(
            video_path=video,
            intervals_by_level=[(Severity.child, [])],
            ffmpeg_bin="ffmpeg",
            plan=plan,
            total_duration=float(source["format"]["duration"]),
            clean_track_title="Clean",
            clean_track_language="vol",
            on_progress=None,
        )
    )
    asyncio.run(
        remux.verify_output(
            ffmpeg_bin="ffmpeg",
            ffprobe_bin="ffprobe",
            original_probe=source,
            tmp_path=tmp_out,
            new_track_output_indices=plan.new_track_output_indices,
        )
    )
    output = _probe(tmp_out)
    assert len(output.get("chapters") or []) == 2
    assert [c["tags"]["title"] for c in output["chapters"]] == ["Intro", "Main"]
    data_streams = [s for s in output["streams"] if s.get("codec_type") == "data"]
    assert len(data_streams) == 1
    audio = [s for s in output["streams"] if s.get("codec_type") == "audio"]
    assert len(audio) == 2
