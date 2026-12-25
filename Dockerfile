# The digest pins what is built; it moves with the tag (see UPDATING.md).
FROM ghcr.io/dpresti/vulgarr:2.8.1@sha256:4b238ab3daf810d281e4fc0b318c62efc235aa5ac3d908b2ab676c8640daaece AS upstream

FROM upstream AS patched
RUN apt-get update && apt-get install -y --no-install-recommends patch
COPY patches /patches
# --fuzz=0 fails the build if upstream's code has moved under a patch.
RUN set -e; for p in /patches/*.patch; do \
      patch -d /app -p1 --fuzz=0 --no-backup-if-mismatch < "$p"; \
    done

FROM upstream
COPY --from=patched /app/app /app/app
COPY image/startos_setup.py /app/startos_setup.py
# SPF_MEDIA_ROOT only shapes the folder names under /data/backups. The two
# language variables are explained in patches/0001-clean-track-language.patch.
ENV SPF_MEDIA_ROOT=/mnt \
    SPF_CLEAN_TRACK_LANGUAGE=vol \
    SPF_CLEAN_TRACK_LANGUAGE_FORCED=true
