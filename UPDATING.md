# Updating Vulgarr

## A new Vulgarr release

The **Upstream Check** workflow looks for a new Vulgarr release every day. When it finds one, it
pushes a branch `upstream-<version>` that does steps 2 and 5 below (with placeholder release notes),
resolves the GHCR digest, checks whether the patches still apply, runs `npm run check`, starts Build
on that branch and opens a pull request. If Actions may not open pull requests in this repository, it
opens an issue with a link to open it instead. Pick up from that pull request: the rest of the steps
are still yours. Run it by hand from the Actions tab (**Run workflow**). Nothing merges or releases
by itself.

A branch pushed with `GITHUB_TOKEN` does not start other workflows, so a pull request opened by
Upstream Check does not trigger Build's `pull_request` run. The workflow starts Build with
`workflow_dispatch` instead. Pushing a commit to the branch starts the usual pull-request build.

1. Read the release notes between the old and new versions at
   https://github.com/dpresti/vulgarr/releases. Check that these still hold in Vulgarr's source: the
   settings `startos/main.ts` writes (`auth_mode`, `auth_username`, `auth_password_hash`,
   `setup_wizard_completed`, `webhook_token`, `<app>_url`, `<app>_api_key`), the functions
   `image/startos_setup.py` imports, and the unauthenticated `/static/favicon.svg` the health check
   loads.
2. Change the tag and digest on the first `FROM` line of `Dockerfile` to
   `ghcr.io/dpresti/vulgarr:<version>@sha256:<digest>`. Get the digest of the image index (not a
   single-arch manifest) with
   `docker buildx imagetools inspect ghcr.io/dpresti/vulgarr:<version>` (the top `Digest:` line).
   Pinning the digest means a re-pushed tag can't change what the package installs.
3. If a patch in `patches/` no longer applies, the image build fails. Drop it if the condition at
   its top is met; otherwise regenerate it against the new source.
4. If upstream now publishes an arm64 image, add `aarch64` to `arch` in `startos/manifest/index.ts`
   and `arm` to `ARCHES` in `Makefile`.
5. In `startos/versions/current.ts`, set `version` to `'<upstream>:0'` (Vulgarr's version without
   the `v`) and write `releaseNotes` that link to the upstream notes.
   - If the outgoing version has a migration, first spin it off to
     `startos/versions/v<upstream>_<revision>.ts` (for example `v2.8.1_0.ts`), rename its export
     (for example `v_2_8_1_0`) and add it to `other` in `startos/versions/index.ts`. Then write a
     fresh `current.ts`.
6. Check that new folders under `/data` are kept in or left out of `startos/backups.ts` on purpose.
7. `npm ci && npm run check && make`.
8. Sideload the new `.s9pk` and check: the service starts, the health check goes green, sign-in
   works, and a processed clip still mutes only the listed words.
9. Merge to `main`. **Tag and Release** publishes the new version to the registry in
   the `RELEASE_REGISTRY` repository variable. The git tag is `v<upstream>_<revision>`, for example `v2.8.1_0`.

## A package-only change

Keep the upstream version and bump the revision after the colon (`2.8.1:0` → `2.8.1:1`), following
the same migration rule as above.

## Keeping the SDK current

Compare `npm view @start9labs/start-sdk version` with `package.json` and read the SDK's `CHANGELOG.md`
before bumping.

## Building and sideloading

Every pull request and push builds the x86_64 `.s9pk` in GitHub Actions; download it from the run's
artifacts. To build locally you need Docker, Node 22 and `start-cli`: `npm ci && make` produces
`vulgarr_x86_64.s9pk`.

Install with StartOS → **Sideload**, or `make install` to build and install over the LAN.
