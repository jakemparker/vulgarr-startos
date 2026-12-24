# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

- `startos/password.ts` must produce the format Vulgarr's `verify_password` reads. An empty hash matches no password, which keeps the UI closed until Set Admin Password runs.
- `image/startos_setup.py` is the only thing that writes Vulgarr's database from outside, and it does so through Vulgarr's own functions. Run it through `/entrypoint.sh`, or the files it creates belong to root.
- Never change `sharedVolumePath`: Radarr and Sonarr mount each shared volume at the same path, and Vulgarr opens files by the path they report.
- The Clean track language (`vol`) must stay a language Jellyfin lists and movies don't use. `instructions.md` names it.
- `tests/smoke.sh IMAGE` runs the image as `startos/main.ts` does and processes a generated clip. Keep the two in step. CI runs it on every push.
