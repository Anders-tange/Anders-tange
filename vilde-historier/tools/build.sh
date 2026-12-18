#!/usr/bin/env bash
# Build a finished video + posting kit for one story.
# usage: tools/build.sh <slug> [--audio-only]   e.g. tools/build.sh el-chapo
# Output: stories/<slug>/out/{<slug>.mp4, cover.jpg, subtitles.srt, POSTING.md}
set -euo pipefail
slug=${1:?usage: tools/build.sh <slug>}
root=$(cd "$(dirname "$0")/.." && pwd)
dir="$root/stories/$slug"
[ -f "$dir/story.js" ] || { echo "Ingen story: $dir/story.js"; exit 1; }
if [ "${2:-}" = "--audio-only" ] && [ -f "$dir/build/video_silent.mp4" ]; then
  echo "▶ 1/4 Springer render over (--audio-only)"
else
  echo "▶ 1/4 Renderer animation ($slug)…"
  node "$root/tools/render.js" "$slug"
fi
echo "▶ 2/4 Laver lyd (musik + effekter + speak)…"
python3 "$root/tools/audio.py" "$dir"
echo "▶ 3/4 Samler video…"
mkdir -p "$dir/out"
ffmpeg -loglevel error -y -i "$dir/build/video_silent.mp4" -i "$dir/build/audio.wav" \
  -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$dir/out/$slug.mp4"
echo "▶ 4/4 Laver posting-kit…"
python3 "$root/tools/kit.py" "$dir"
echo "✅ Færdig: $dir/out/"
