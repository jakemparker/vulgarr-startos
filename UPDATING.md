# Updating Vulgarr

## Determining the upstream version

Upstream is the image `ghcr.io/dpresti/vulgarr`, pinned by tag and digest on the first `FROM` line of `Dockerfile`. The latest release:

```bash
gh release view -R dpresti/vulgarr --json tagName --jq .tagName
```

Its digest:

```bash
docker buildx imagetools inspect ghcr.io/dpresti/vulgarr:<version> --format '{{.Manifest.Digest}}'
```

## Applying the bump

1. Read the release notes between the old and new versions. Check that these still hold in Vulgarr's source: the settings `startos/main.ts` writes (`auth_mode`, `auth_username`, `auth_password_hash`, `setup_wizard_completed`, `webhook_token`, `<app>_url`, `<app>_api_key`), the functions `image/startos_setup.py` imports, and the unauthenticated `/static/favicon.svg` the health check loads.
2. Edit the tag and digest in `Dockerfile`.
3. If a patch in `patches/` no longer applies, the image build fails. Drop it if the condition at its top is met; otherwise regenerate it against the new source.
4. If upstream now publishes an arm64 image, add `aarch64` to `arch` in `startos/manifest/index.ts` and `arm` to `ARCHES` in `Makefile`.
5. Edit `startos/versions/current.ts`: the version is Vulgarr's without the `v`, with `:0` appended. A change to this package alone raises the number after the colon instead.
6. Check that new folders under `/data` are kept in or left out of `startos/backups.ts` on purpose.
