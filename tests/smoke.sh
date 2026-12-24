#!/usr/bin/env bash
# Runs the built image the way startos/main.ts does and processes a made-up clip.
# Needs docker, ffmpeg, espeak-ng, jq, curl and Node 22.18 or later.
#   tests/smoke.sh IMAGE
set -euo pipefail

image=$1
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
net=vulgarr-smoke
clip="$work/media/Sample (2020)/Sample.mkv"
password=smoke-test-password

cleanup() {
  status=$?
  if [ $status -ne 0 ]; then docker logs vulgarr-smoke 2>&1 | tail -60 || true; fi
  docker rm -f vulgarr-smoke radarr-smoke >/dev/null 2>&1 || true
  docker volume rm vulgarr-smoke >/dev/null 2>&1 || true
  docker network rm $net >/dev/null 2>&1 || true
  exit $status
}
trap cleanup EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
same() { [ "$2" = "$3" ] && echo "ok: $1" || fail "$1: expected '$3', got '$2'"; }

# --- A 50 s clip: three spoken lines over a quiet hum, English audio track. Only
# the second line holds the phrase, and the third has "damn" on its own.
mkdir -p "$(dirname "$clip")"
espeak-ng -v en-us -s 130 -w "$work/1.wav" "Good morning everyone. The weather is lovely today."
espeak-ng -v en-us -s 130 -w "$work/2.wav" "I went down to the river, and god dammit, the old boat was gone again."
espeak-ng -v en-us -s 130 -w "$work/3.wav" "Damn, what a beautiful evening."
ffmpeg -v error -y -f lavfi -i testsrc=size=320x180:rate=10:duration=50 \
  -f lavfi -i "sine=frequency=120:duration=50" -i "$work/1.wav" -i "$work/2.wav" -i "$work/3.wav" \
  -filter_complex "[1]volume=0.2[h];[2]adelay=5000[a];[3]adelay=20000[b];[4]adelay=38000[c];[h][a][b][c]amix=inputs=4:normalize=0:duration=first[out]" \
  -map 0:v -map "[out]" -c:v libx264 -preset ultrafast -c:a aac -metadata:s:a:0 language=eng -disposition:a:0 default "$clip"
line2=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$work/2.wav")
line2_end=$(awk "BEGIN{print 20 + $line2}")
stamp() { awk "BEGIN{t=$1; printf \"00:00:%06.3f\", t}" | tr . ,; }
cat > "${clip%.mkv}.en.srt" <<SRT
1
00:00:05,000 --> 00:00:09,000
Good morning everyone. The weather is lovely today.

2
00:00:20,000 --> $(stamp "$line2_end")
I went down to the river, and god dammit,
the old boat was gone again.

3
00:00:38,000 --> 00:00:41,000
Damn, what a beautiful evening.
SRT
chmod -R a+rwX "$work"
original_audio=$(ffmpeg -v error -i "$clip" -map 0:a:0 -c copy -f md5 -)

# --- Start as StartOS does: the setup one-shot, then the server.
docker network create $net >/dev/null
docker run -d --name radarr-smoke --network $net -v "$here:/tests:ro" \
  --entrypoint python "$image" /tests/fake_radarr.py >/dev/null
run() {
  local input=$1; shift
  docker run --rm -e PUID=1000 -e PGID=1000 -e TZ=Etc/UTC -e STARTOS_INPUT="$input" \
    -v vulgarr-smoke:/data "$image" "$@"
}
setup() { run "$2" python startos_setup.py "$1"; }

hash=$(node --input-type=module -e "
  const { hashPassword } = await import('$here/../startos/password.ts')
  console.log(hashPassword('$password'))")
settings=$(jq -nc --arg hash "$hash" '{auth_username: "admin", auth_password_hash: $hash,
  setup_wizard_completed: true, webhook_token: "smoke-token"}')
radarr='{"radarr":{"url":"http://radarr-smoke:7878","api_key":"test-key"}}'
apply() { setup apply "{\"settings\":$1,\"apps\":$2}"; }
setting() {
  run null python -c 'import json, sqlite3, sys
row = sqlite3.connect("/data/app.db").execute("select value from app_settings where key = ?", (sys.argv[1],)).fetchone()
value = json.loads(row[0])
print(value if isinstance(value, str) else json.dumps(value))' "$1"
}

apply "$settings" "$radarr"
same "sign-in is on" "$(setting auth_mode)" password
same "Clean track language" "$(setting clean_track_language)" vol
same "Radarr address" "$(setting radarr_url)" http://radarr-smoke:7878
apply "$settings" '{}'
same "disconnecting clears the address" "$(setting radarr_url)" ""
same "disconnecting keeps the key" "$(setting radarr_api_key)" test-key
apply "$settings" "$radarr"

# --- The Word List action.
words='["god damn","goddamn","god dammit","goddammit","god damnit","goddamnit","goddamned","god damned"]'
[ "$(setup words-get null | jq length)" -gt 50 ] || fail "default word list is missing"
version=$(setting wordlist_version)
setup words-set "$words"
same "word list replaced" "$(setup words-get null | jq -c sort)" "$(jq -c sort <<<"$words")"
[ "$(setting wordlist_version)" -gt "$version" ] || fail "word list version did not move"
setup apply '{"settings":{"speech_check_enabled":false,"default_precise_mode":"estimate"},"apps":'"$radarr"'}'

docker run -d --name vulgarr-smoke --network $net -p 127.0.0.1:8000:8000 \
  -e PUID=1000 -e PGID=1000 -e TZ=Etc/UTC \
  -v vulgarr-smoke:/data -v "$work/media:/mnt/volumes/Media" "$image" >/dev/null
url=http://127.0.0.1:8000
curl -fsS --retry 60 --retry-delay 1 --retry-all-errors -o /dev/null $url/static/favicon.svg
status() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
same "settings without a password" "$(status $url/settings)" 401
same "setup wizard without a password" "$(status $url/setup)" 401
same "settings with a wrong password" "$(status -u admin:wrong $url/settings)" 401
same "settings with the password" "$(status -u "admin:$password" $url/settings)" 200
same "word list survives a start" "$(setup words-get null | jq length)" 8

# --- Process the clip.
wait_for_job() {
  local state
  for _ in $(seq 1 "$1"); do
    state=$(docker exec vulgarr-smoke python -c 'import sqlite3
row = sqlite3.connect("/data/app.db").execute("select state, coalesce(error, progress_message) from processing_jobs order by id desc limit 1").fetchone()
print("|".join(map(str, row or ("none", ""))))')
    case $state in
      done* | success* | completed*) return ;;
      failed* | cancelled*) fail "job: $state" ;;
    esac
    sleep 2
  done
  fail "job did not finish: $state"
}
check_clip() {
  same "$1: audio languages" "$(ffprobe -v error -select_streams a -show_entries stream_tags=language -of json "$clip" | jq -r '[.streams[].tags.language] | join(" ")')" "eng vol"
  same "$1: default track" "$(ffprobe -v error -select_streams a -show_entries stream_disposition=default -of json "$clip" | jq -r '[.streams[].disposition.default] | join(" ")')" "1 0"
  same "$1: original audio untouched" "$(ffmpeg -v error -i "$clip" -map 0:a:0 -c copy -f md5 -)" "$original_audio"
  same "$1: file owner" "$(stat -c %u "$clip")" 1000
  local muted
  muted=$(python3 "$here/muted.py" "$clip")
  echo "$1: muted $muted (line 2 runs 20.0 to $line2_end)"
  jq -e --argjson end "$line2_end" --argjson max "$2" 'length > 0 and all(.[]; .[0] >= 19.5 and .[1] <= $end + 0.5)
    and (map(.[1] - .[0]) | add) > 0.4 and (map(.[1] - .[0]) | add) < $max' <<<"$muted" >/dev/null || fail "$1: wrong stretch muted"
}

same "library sync" "$(status -u "admin:$password" -X POST $url/library/sync)" 303
same "process request" "$(status -u "admin:$password" -X POST $url/library/1/process)" 200
wait_for_job 60
check_clip estimate 2.5

# --- Again through Radarr's webhook, with the options that download models.
post() { status -X POST -H 'Content-Type: application/json' -d "$2" "$url/webhooks/radarr?token=$1"; }
same "webhook with a wrong token" "$(post wrong '{"eventType":"Test"}')" 401
setup apply '{"settings":{"speech_check_enabled":true},"apps":'"$radarr"'}'
same "set whisper" "$(status -u "admin:$password" -d precise_mode=whisper $url/library/1/set-precise-mode)" 200
import=$(jq -nc '{eventType:"Download",
  movie:{id:1,title:"Sample",year:2020}, movieFile:{path:"/mnt/volumes/Media/Sample (2020)/Sample.mkv"}}')
same "webhook import" "$(post smoke-token "$import")" 200
sleep 2
wait_for_job 240
check_clip whisper 2.5

echo "All smoke tests passed."
