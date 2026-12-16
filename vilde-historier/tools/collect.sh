#!/bin/zsh
# Henter offentlige tal for alle videoer på profilen og gemmer dem med tidsstempel.
# Kører på brugerens Mac (TikTok blokerer cloud-servere). Kræver yt-dlp.
#   tools/collect.sh [tiktok-brugernavn]
USER_TT=${1:-vildehistorier}
OUT="$HOME/vilde-historier/stats"
mkdir -p "$OUT"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
YTDLP=$(command -v yt-dlp || echo "$HOME/.local/bin/yt-dlp")
"$YTDLP" --dump-json --skip-download --ignore-errors --quiet \
  "https://www.tiktok.com/@$USER_TT" 2> "$OUT/last-error.txt" \
  | /usr/bin/jq -c '{id,description,timestamp,view_count,like_count,comment_count,repost_count,save_count,duration,webpage_url}' \
  > "$OUT/tiktok-$STAMP.jsonl"
echo "$(wc -l < "$OUT/tiktok-$STAMP.jsonl") videoer → $OUT/tiktok-$STAMP.jsonl"
