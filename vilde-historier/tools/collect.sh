#!/bin/zsh
# Henter offentlige tal for alle videoer på profilen og gemmer dem med tidsstempel.
# Kører på brugerens Mac (TikTok blokerer cloud-servere). Kræver yt-dlp.
#   tools/collect.sh [tiktok-brugernavn]
USER_TT=${1:-vildehistorier}
OUT="$HOME/Desktop/vilde-historier/stats"
mkdir -p "$OUT"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
YTDLP=$(command -v yt-dlp || echo "$HOME/.local/bin/yt-dlp")
"$YTDLP" --dump-json --skip-download --ignore-errors --quiet \
  "https://www.tiktok.com/@$USER_TT" > "$OUT/tiktok-$STAMP.jsonl" 2> "$OUT/last-error.txt"
echo "$(wc -l < "$OUT/tiktok-$STAMP.jsonl") videoer → $OUT/tiktok-$STAMP.jsonl"
