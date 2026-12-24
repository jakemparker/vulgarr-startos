"""patches/0001-clean-track-language.patch, run alongside Vulgarr's own tests."""

import asyncio
from types import SimpleNamespace

import pytest

from app.domain import Severity
from app.mux import remux


@pytest.mark.parametrize(
    ("forced", "source_language", "expected"),
    [
        (False, "eng", "eng"),  # upstream's behaviour, kept as the default
        (False, "und", "vol"),
        (True, "eng", "vol"),
        (True, "und", "vol"),
        (True, None, "vol"),
    ],
)
def test_clean_track_language(monkeypatch, tmp_path, forced, source_language, expected):
    commands = []

    async def fake_run(cmd, **_):
        commands.append(cmd)
        return 0, ""

    monkeypatch.setattr(remux, "_run_with_progress", fake_run)
    monkeypatch.setattr(remux.app_settings, "clean_track_language_forced", forced)
    probe = {
        "format": {"duration": "10"},
        "streams": [
            {"index": 0, "codec_type": "video", "codec_name": "h264"},
            {
                "index": 1,
                "codec_type": "audio",
                "codec_name": "aac",
                "channels": 2,
                "tags": {"language": source_language} if source_language else {},
            },
        ],
    }
    video = tmp_path / "movie.mkv"
    video.touch()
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
    assert [a for a in commands[0] if a.startswith("language=")] == [f"language={expected}"]


def test_env_variable(monkeypatch):
    from app.config import Settings

    monkeypatch.delenv("SPF_CLEAN_TRACK_LANGUAGE_FORCED", raising=False)
    assert Settings().clean_track_language_forced is False
    monkeypatch.setenv("SPF_CLEAN_TRACK_LANGUAGE_FORCED", "true")
    assert Settings().clean_track_language_forced is True
