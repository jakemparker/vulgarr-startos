<p align="center">
  <img src="icon.svg" alt="Vulgarr Logo" width="21%">
</p>

# Vulgarr on StartOS

> Everything not listed in this document should behave the same as upstream Vulgarr.
> If a feature, setting, or behavior is not mentioned here, the upstream
> documentation is accurate and fully applicable — see the Documentation section of
> `instructions.md` for links.

[Vulgarr](https://github.com/dpresti/vulgarr) is a self-hosted profanity and nudity filter for a Plex or Jellyfin library. Its audio filter adds a second audio track with the words on a configurable list muted, and its video filter writes a separate copy with nudity and explicit scenes blurred. This package turns on Vulgarr's sign-in, connects it to Radarr and Sonarr on the same server with the API keys they publish, mounts media at the same paths they use, and carries five patches: one gives the muted track its own language, so that a media player can pick it per user, and four fix upstream bugs that can lose a file or fail a job.

- **Upstream repo:** <https://github.com/dpresti/vulgarr>
- **Wrapper repo:** <https://github.com/jakemparker/vulgarr-startos>

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

The upstream image with the files in `patches/` applied to its Python source and one script added, run through its own entrypoint.

| Property      | Value                                                                |
| ------------- | -------------------------------------------------------------------- |
| Image         | `ghcr.io/dpresti/vulgarr`, rebuilt by `Dockerfile`                   |
| Architectures | x86_64                                                               |
| Command       | The image's `/entrypoint.sh` and default command                     |
| Environment   | `PUID=1000`, `PGID=1000`, `TZ=Etc/UTC`, and those in the table below |

| Variable baked into the image     | Value  | Effect                                                                                 |
| --------------------------------- | ------ | -------------------------------------------------------------------------------------- |
| `SPF_MEDIA_ROOT`                  | `/mnt` | Shapes the folder names under `/data/backups`                                          |
| `SPF_CLEAN_TRACK_LANGUAGE`        | `vol`  | First-run value of Vulgarr's **Clean track language tag** setting (Volapük)            |
| `SPF_CLEAN_TRACK_LANGUAGE_FORCED` | `true` | Added by the patch: use that setting even when the original audio track has a language |

| Subcontainer  | Purpose                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| `vulgarr-sub` | The `configure` oneshot and the `primary` daemon — `attach` to this one |
| `word-list`   | Short-lived; the Word List action                                       |

Vulgarr runs as uid 1000, the uid Radarr, Sonarr and the file managers use for media.

**The patches.** Upstream labels the muted track with the language of the track it was made from, whatever the setting says, so both tracks of an English title are English and no player can tell them apart by language. `patches/0001-clean-track-language.patch` makes the setting win. Without the variable, behaviour is upstream's. `patches/0002-swap-survives-shutdown.patch` stops a file from going missing when Vulgarr is stopped while it swaps the new file in. `patches/0003-speech-check-progress-race.patch` stops the speech check from failing a job as it finishes. `patches/0004-mp4-chapter-track.patch` lets an MP4 with chapters finish processing. `patches/0005-aac-unsupported-layout.patch` lets the Clean track be made from 8-channel layouts the AAC encoder rejects, including the Atmos bed `FL+FR+FC+LFE+SL+SR+TFL+TFR`.

## Volume and Data Layout

Two volumes of its own, plus a read-write mount of each file manager the user selects, every shared volume granted to it, and a read-only mount of the `public` volume of Radarr and Sonarr while connected and installed.

| Volume                | Mount Point           | Purpose                                                                               |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------- |
| `main`                | `/data`               | `app.db`, the session key, transcripts, original files, downloaded models, work files |
| `startos`             | not mounted           | `store.json`                                                                          |
| `filebrowser` `data`  | `/mnt/filebrowser`    | Media, when FileBrowser Quantum is selected                                           |
| `nextexplorer` `data` | `/mnt/nextexplorer`   | Media, when NextExplorer is selected                                                  |
| shared volumes        | `/mnt/volumes/<name>` | Media; every shared volume granted to Vulgarr                                         |
| `radarr` `public`     | `/mnt/radarr`         | Read-only, while connected; Radarr's API key, `api-key`                               |
| `sonarr` `public`     | `/mnt/sonarr`         | Read-only, while connected; Sonarr's API key, `api-key`                               |

**The media mount points are a contract with Radarr, Sonarr and Jellyfin.** They mount the same volumes at the same paths, so a file path Radarr reports is the path Vulgarr opens.

**Space.** The audio filter writes a complete new copy of the file next to the original, then moves the original to `/data/backups`, a different filesystem, before swapping the new file in. The second copy is made even with Vulgarr's backups turned off, and deleted straight after.

## File Models

One model. Vulgarr keeps its own settings in its database, which the package writes through a script instead.

| File         | Format | Modelled                | Written by                |
| ------------ | ------ | ----------------------- | ------------------------- |
| `store.json` | JSON   | Yes — `FileHelper.json` | Install init, the actions |

| `store.json` key    | Set by             | Notes                                              |
| ------------------- | ------------------ | -------------------------------------------------- |
| `adminPasswordHash` | Set Admin Password | Salted PBKDF2, Vulgarr's format; no plaintext kept |
| `webhookToken`      | Install            | Random                                             |
| `mediaSources`      | Media Storage      | Zero or more of `filebrowser` and `nextexplorer`   |
| `connectedApps`     | Connect Apps       | Zero or more of `radarr`, `sonarr` and `bazarr`    |

Before every start, the `configure` oneshot runs `image/startos_setup.py`, which writes these of Vulgarr's settings through Vulgarr's own code:

| Setting                                                 | When                                 | Value                                          |
| ------------------------------------------------------- | ------------------------------------ | ---------------------------------------------- |
| `auth_mode`                                             | Every start, unless `sso`            | `password`                                     |
| `auth_username`, `auth_password_hash`                   | Every start                          | `admin`, and the hash from `store.json`        |
| `setup_wizard_completed`                                | Every start                          | `true`                                         |
| `webhook_token`                                         | Every start                          | From `store.json`                              |
| `radarr_url`, `radarr_api_key`, and the same for Sonarr | Every start, while connected         | The app's bridge address and published API key |
| `bazarr_url`                                            | Every start, while connected         | Bazarr's bridge address                        |
| An app's URL                                            | First start after it is disconnected | Empty                                          |

**Upstream ships with no sign-in, and shows API keys in its settings.** An empty password hash matches no password, so the UI stays locked until Set Admin Password runs. Every other setting is the user's.

## Dependencies

Five, all optional.

| Dependency     | Kind                              | Declared while            |
| -------------- | --------------------------------- | ------------------------- |
| `radarr`       | `running`, health check `primary` | Selected in Connect Apps  |
| `sonarr`       | `running`, health check `primary` | Selected in Connect Apps  |
| `bazarr`       | `running`, health check `primary` | Selected in Connect Apps  |
| `filebrowser`  | `exists`                          | Selected in Media Storage |
| `nextexplorer` | `exists`                          | Selected in Media Storage |

Addresses are resolved with `getBridgeAddress`, and Radarr's and Sonarr's API keys are read from `/mnt/<app>/api-key` and watched, so a change to either restarts Vulgarr with the new values. Bazarr publishes no API key; the user enters it in Vulgarr's settings. While a selected app or file manager is uninstalled, Vulgarr mounts nothing of it and starts anyway.

## Network Access and Interfaces

One HTTP interface, serving the web UI and the webhooks.

| Interface | Id   | Type | Port | Masked | Description               |
| --------- | ---- | ---- | ---- | ------ | ------------------------- |
| Web UI    | `ui` | ui   | 8000 | No     | The Vulgarr web interface |

The UI uses HTTP Basic sign-in. `/webhooks` is exempt and requires the webhook token in the URL instead.

Vulgarr connects out to download speech models from Hugging Face and PyTorch when a feature first needs them, and to the optional services the user configures in its settings. Speech is processed on the server.

## Installation and First-Run Flow

Install seeds `store.json` with a webhook token. Vulgarr cannot start until the admin password and media storage are configured. Its setup wizard is skipped, because the package has already set up what it asks for.

Changing the mute precision before the first sync matters: Vulgarr applies its default only to titles added afterwards. `instructions.md` walks through it.

## Actions

Five actions, all available whether or not Vulgarr is running. A restart interrupts a title being processed.

### Set Admin Password / Reset Admin Password

- **When:** once at setup; again to replace a lost or shared password.
- **What it changes:** `adminPasswordHash` in `store.json`, applied on the restart.
- **Cost:** a restart.
- **Repeat safety:** safe; each run replaces the password, after a confirmation once one exists.
- **Outputs:** username `admin` and the password, shown this once.

### Media Storage

- **When:** at setup, and whenever you add or drop a file manager.
- **What it changes:** `mediaSources` in `store.json`, which decides the mounts and dependencies.
- **Cost:** a restart.
- **Repeat safety:** safe.
- **Shared volumes** are not chosen here. The selection may be left empty once Vulgarr has access to one.

### Connect Apps

- **When:** at setup, and whenever you add or drop Radarr, Sonarr or Bazarr.
- **What it changes:** `connectedApps` in `store.json`, which declares the dependencies and fills in or clears the connections.
- **Cost:** a restart.
- **Repeat safety:** safe. Titles already synced stay in Vulgarr.

### Word List

- **When:** to review or replace the list in one go. Upstream's page removes words one at a time.
- **What it changes:** Vulgarr's word list, directly in its database. Titles already processed are marked outdated, not reprocessed.
- **Cost:** seconds; no restart.
- **Repeat safety:** safe. The box starts with the current enabled words, and whatever is not in it is deleted. Words the list already had keep their severity; new ones are marked teen, which is muted at every severity.
- **Outputs:** the saved list.

### Show Webhook Addresses

- **When:** to have Radarr or Sonarr start processing on import.
- **What it changes:** nothing.
- **Cost:** none.
- **Repeat safety:** safe.
- **Outputs:** one address each for Radarr and Sonarr, containing the webhook token.

## Tasks

| Task               | Raised when                                           | Severity  | Cleared by                                           |
| ------------------ | ----------------------------------------------------- | --------- | ---------------------------------------------------- |
| Set Admin Password | No password in `store.json`                           | critical  | Running the action                                   |
| Media Storage      | No file manager selected and no shared volume granted | critical  | Selecting a file manager or granting a shared volume |
| Connect Apps       | No app selected                                       | important | Running the action                                   |

## Health Checks

| Check          | Probes                                                                                      | Failure means                                                  |
| -------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Web Interface  | `GET /static/favicon.svg` on port 8000                                                      | Vulgarr is starting or has crashed                             |
| Shared Volumes | Whether each granted shared volume is mounted read-write; present only while one is granted | A granted volume is offline or read-only; the message names it |

## Backups and Restore

The `startos` and `main` volumes, excluding `backups/` (Vulgarr's copies of original files), `whisper_models/` and `torch_cache/` (downloaded again when needed), and `scan_work/`, `blur_work/` and `scrub_proxy/` (work files). Vulgarr is stopped during the backup, so its database is copied quiescent.

Media files are backed up with the storage that holds them. A restore brings back settings, word list, history, transcripts and the sign-in; the next start reconnects the apps. A separately restored shared volume has no grants.

## Limitations and Differences

1. **x86_64 only.** Upstream publishes no ARM image.
2. **Sign-in returns on every start.** It can be turned off in Vulgarr's settings, but only until the next restart. Single sign-on set up there is left alone.
3. **The Radarr and Sonarr connections, Bazarr's address and the webhook token are managed.** They are reset on every start.
4. **Basic sign-in does not protect against cross-site requests**, as upstream documents. Don't expose the interface to the public internet.
5. **Kept originals are not reachable from outside the container.** They are deleted after the number of days set in Vulgarr.
6. **The Clean track is labelled Volapük by default**, instead of with the original track's language, so that a player can select it by language. **Clean track language tag** in Vulgarr's settings changes the label for titles processed afterwards.

---

## Quick Reference for AI Consumers

```yaml
package_id: 'vulgarr'
image: 'ghcr.io/dpresti/vulgarr (rebuilt with patches/)'
architectures: [x86_64]
subcontainers: [vulgarr-sub, word-list]
volumes:
  main: '/data'
  startos: 'store.json (not mounted)'
dependency_mounts:
  filebrowser: '/mnt/filebrowser (read-write)'
  nextexplorer: '/mnt/nextexplorer (read-write)'
  radarr: '/mnt/radarr (public, read-only)'
  sonarr: '/mnt/sonarr (public, read-only)'
shared_volumes: '/mnt/volumes/<name>, every granted one, read-write or read-only as granted'
file_models: [store.json]
startos_managed_env_vars:
  - PUID
  - PGID
  - TZ
  - SPF_MEDIA_ROOT
  - SPF_CLEAN_TRACK_LANGUAGE
  - SPF_CLEAN_TRACK_LANGUAGE_FORCED
dependencies:
  - { id: radarr, kind: running, optional: true }
  - { id: sonarr, kind: running, optional: true }
  - { id: bazarr, kind: running, optional: true }
  - { id: filebrowser, kind: exists, optional: true }
  - { id: nextexplorer, kind: exists, optional: true }
interfaces:
  ui: { host_id: ui-multi, port: 8000, type: ui, protocol: http }
actions:
  [
    set-admin-password,
    media-storage,
    connect-apps,
    word-list,
    webhook-addresses,
  ]
tasks:
  - { action: set-admin-password, severity: critical }
  - { action: media-storage, severity: critical }
  - { action: connect-apps, severity: important }
health_checks: [primary, shared-volumes]
```
