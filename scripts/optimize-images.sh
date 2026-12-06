#!/usr/bin/env bash
# Generate optimized AVIF + WebP images for the site.
#
#   ./scripts/optimize-images.sh
#
# Reads full-resolution originals from assets/photos-original/ (git-ignored,
# never deployed) and writes responsive versions to assets/img/:
#   <slug>-<width>.avif and <slug>-<width>.webp at 480, 960, 1600 and 2400 px wide.
# Widths larger than the original are skipped, so nothing is ever upscaled.
# If the original falls between two of those widths (e.g. 2048 px), it is also
# encoded at its own full width (<slug>-2048.*) so no resolution is lost.
# It also builds assets/img/og-image.jpg (1200x630) for social sharing and
# downloads the YouTube thumbnails used by the video facades.
#
# Requires Node.js (for npx). sharp-cli is fetched on first run.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/assets/photos-original"
OUT="$ROOT/assets/img"
WIDTHS=(480 960 1600 2400)
AVIF_Q=55
WEBP_Q=76
SHARP=(npx -y sharp-cli@5)

mkdir -p "$OUT"

# "Original file name|output slug". Add a line here when you add a photo.
PHOTOS=(
  "Mount Conducting 1 Original.jpg|conducting-1"
  "Mount Conducting 2 Original.jpg|conducting-2"
  "DCCC Christmas copy.jpg|dccc-christmas"
  "Mount Hands Original.jpg|hands"
  "Mount Hug Original.jpg|hug"
  "Teaching.jpg|teaching"
  "headshot.jpg|headshot"
  "Winter-Concert-1.jpg|winter-concert"
)

# YouTube video IDs (see content/videos.md). Thumbnails are self-hosted so the
# page makes no request to YouTube until a visitor presses play.
VIDEOS=(nUYDUa31pYE WWWx41mn19s Hh9qdllGPTw duqBPQno62M EApwyYMIfh4)

# Pixel width of a JPEG, read from `file` (works on macOS and Linux).
width_of() {
  file -L "$1" | grep -oE '[0-9]{2,5}x[0-9]{2,5}' | tail -1 | cut -dx -f1
}

encode() { # <input> <slug> <width>
  local in="$1" slug="$2" w="$3"
  "${SHARP[@]}" -i "$in" -o "$OUT/$slug-$w.avif" -f avif -q "$AVIF_Q" --effort 6 resize "$w" >/dev/null
  "${SHARP[@]}" -i "$in" -o "$OUT/$slug-$w.webp" -f webp -q "$WEBP_Q" resize "$w" >/dev/null
  echo "  $slug-$w.{avif,webp}"
}

process() { # <input> <slug> [native]
  local in="$1" slug="$2" native="${3:-}" src_w
  src_w="$(width_of "$in")"
  echo "$slug (${src_w}px wide)"
  local largest=0
  for w in "${WIDTHS[@]}"; do
    if (( w <= src_w )); then encode "$in" "$slug" "$w"; largest=$w; fi
  done
  local max_w="${WIDTHS[${#WIDTHS[@]}-1]}"
  if [[ -n "$native" ]] && (( src_w > largest && src_w < max_w )); then
    encode "$in" "$slug" "$src_w"
  fi
}

for entry in "${PHOTOS[@]}"; do
  file_name="${entry%%|*}"
  slug="${entry##*|}"
  if [[ -f "$SRC/$file_name" ]]; then
    process "$SRC/$file_name" "$slug" native
  else
    echo "Missing: $SRC/$file_name (skipped)" >&2
  fi
done

for id in "${VIDEOS[@]}"; do
  thumb="$SRC/video-$id.jpg"
  if [[ ! -f "$thumb" ]]; then
    curl -fsSL -o "$thumb" "https://i.ytimg.com/vi/$id/maxresdefault.jpg" \
      || curl -fsSL -o "$thumb" "https://i.ytimg.com/vi/$id/hqdefault.jpg"
  fi
  process "$thumb" "video-$id"
done

# Delaware County Children's Chorus logo (transparent). dccc-logo.png is the
# visible area of the PNG embedded in dccc-logo-name.svg (a Figma export).
LOGO="$SRC/dccc-logo.png"
if [[ -f "$LOGO" ]]; then
  for w in 360 720; do
    # A flat graphic: a 64-colour palette PNG is several times smaller than WebP here.
    "${SHARP[@]}" -i "$LOGO" -o "$OUT/dccc-logo-$w.png" -f png --colors 64 -c 9 resize "$w" >/dev/null
    echo "  dccc-logo-$w.png"
  done
fi

# 1200x630 share image, cropped around the most salient region of the photo.
"${SHARP[@]}" -i "$SRC/Mount Conducting 1 Original.jpg" -o "$OUT/og-image.jpg" -f jpeg -q 82 --progressive \
  resize 1200 630 --fit cover --position attention >/dev/null
echo "og-image.jpg (1200x630)"
