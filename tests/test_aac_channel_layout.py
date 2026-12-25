"""patches/0005-aac-unsupported-layout.patch, run alongside Vulgarr's own tests."""

import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import pytest

from app.domain import Severity
from app.mux import remux

ATMOS_LAYOUT = "FL+FR+FC+LFE+SL+SR+TFL+TFR"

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
            str(path),
        ]
    )
    return json.loads(out)


def _write_movie(path: Path, layout: str, codec: str = "flac") -> None:
    _run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "lavfi",
            "-i",
            "testsrc=size=160x90:rate=5:duration=1",
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=channel_layout={layout}:sample_rate=48000:duration=1",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-c:a",
            codec,
            "-shortest",
            str(path),
        ]
    )


def test_aac_layout_for_supported_and_atmos_beds():
    assert remux._clean_track_aac_layout({"channel_layout": "7.1", "channels": 8}) is None
    assert remux._clean_track_aac_layout({"channel_layout": "5.1(side)", "channels": 6}) is None
    assert remux._clean_track_aac_layout({"channel_layout": "stereo", "channels": 2}) is None
    assert (
        remux._clean_track_aac_layout(
            {"channel_layout": "8 channels (FL+FR+FC+LFE+SL+SR+TFL+TFR)", "channels": 8}
        )
        == "7.1"
    )
    assert remux._clean_track_aac_layout({"channel_layout": "5.1.2", "channels": 8}) == "7.1"
    assert remux._clean_track_aac_layout({"channel_layout": "unknown", "channels": 10}) == "7.1"


def test_build_clean_track_remaps_only_unsupported_layouts(monkeypatch, tmp_path):
    commands = []

    async def fake_run(cmd, **_):
        commands.append(cmd)
        return 0, ""

    monkeypatch.setattr(remux, "_run_with_progress", fake_run)
    video = tmp_path / "movie.mkv"
    video.touch()

    def build(layout, channels):
        commands.clear()
        probe = {
            "format": {"duration": "10"},
            "streams": [
                {"index": 0, "codec_type": "video", "codec_name": "h264"},
                {
                    "index": 1,
                    "codec_type": "audio",
                    "codec_name": "eac3",
                    "channels": channels,
                    "channel_layout": layout,
                },
            ],
        }
        asyncio.run(
            remux.build_clean_track(
                video_path=video,
                intervals_by_level=[(Severity.child, [])],
                ffmpeg_bin="ffmpeg",
                plan=remux.plan_audio_streams(probe, "Clean", num_new_tracks=1),
                total_duration=10,
                clean_track_title="Clean",
                clean_track_language="vol",
                on_progress=None,
            )
        )
        return commands[0][commands[0].index("-filter_complex") + 1]

    atmos = build("8 channels (FL+FR+FC+LFE+SL+SR+TFL+TFR)", 8)
    assert "aformat=channel_layouts=7.1" in atmos
    standard = build("7.1", 8)
    assert "aformat=" not in standard


def test_atmos_layout_clean_track_encodes_and_original_is_copied(tmp_path):
    video = tmp_path / "movie.mkv"
    _write_movie(video, ATMOS_LAYOUT)
    source = _probe(video)
    source_audio = next(s for s in source["streams"] if s["codec_type"] == "audio")
    assert source_audio["channels"] == 8
    assert "TFL+TFR" in (source_audio.get("channel_layout") or "")

    original_md5 = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(video), "-map", "0:a:0", "-c", "copy", "-f", "md5", "-"]
    )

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
    audio = [s for s in output["streams"] if s["codec_type"] == "audio"]
    assert audio[0]["codec_name"] == "flac"
    assert audio[0]["channels"] == 8
    assert "TFL+TFR" in (audio[0].get("channel_layout") or "")
    assert audio[1]["codec_name"] == "aac"
    assert audio[1]["channel_layout"] == "7.1"
    copied_md5 = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(tmp_out), "-map", "0:a:0", "-c", "copy", "-f", "md5", "-"]
    )
    assert copied_md5 == original_md5


def test_standard_71_clean_track_keeps_71(tmp_path):
    video = tmp_path / "movie.mkv"
    _write_movie(video, "7.1")
    source = _probe(video)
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
    output = _probe(tmp_out)
    clean = [s for s in output["streams"] if s["codec_type"] == "audio"][1]
    assert clean["codec_name"] == "aac"
    assert clean["channel_layout"] == "7.1"
