#!/bin/sh
# Builds Annie.app into ~/Applications. Needs Apple's command line tools and Claude Code.
set -eu
cd "$(dirname "$0")"
APP="$HOME/Applications/Annie.app"
DATA="$HOME/.claude/annie-desktop"
mkdir -p "$APP/Contents/MacOS" "$DATA" "$HOME/.claude/waifu-sprites"
cp Info.plist "$APP/Contents/"
swiftc -O Annie.swift -o "$APP/Contents/MacOS/Annie"
mkdir -p "$APP/Contents/Resources"
cp Annie.icns "$APP/Contents/Resources/"
# A developer certificate keeps macOS permissions across rebuilds; without one they are asked for again.
ID=$(security find-identity -v -p codesigning | awk '/Apple Development|Developer ID/ {print $2; exit}')
codesign -s "${ID:--}" --force "$APP"
# Your own frames and music list are never overwritten.
for f in ../sprites/*.webp; do
  [ -e "$HOME/.claude/waifu-sprites/$(basename "$f")" ] || cp "$f" "$HOME/.claude/waifu-sprites/"
done
for d in ../sprites/outfits/*/; do
  [ -d "$d" ] || continue
  o="$HOME/.claude/waifu-sprites/outfits/$(basename "$d")"
  [ -e "$o" ] || { mkdir -p "$o"; cp "$d"*.webp "$o/"; }
done
for f in ../sprites/characters/*/sounds-like.txt; do
  o="$HOME/.claude/waifu-sprites/characters/$(basename "$(dirname "$f")")"
  [ -e "$o/sounds-like.txt" ] || { [ -f "$f" ] && mkdir -p "$o" && cp "$f" "$o/"; }
done
for d in ../sprites/characters/*/*/; do
  o="$HOME/.claude/waifu-sprites/characters/$(basename "$(dirname "$d")")/$(basename "$d")"
  [ -e "$o" ] || { mkdir -p "$o"; cp "$d"*.webp "$o/"; }
done
[ -e "$DATA/music.json" ] || printf '{\n  "artist name": "spotify:artist:ID"\n}\n' > "$DATA/music.json"
# Her voice: Kokoro on the GPU (Apple silicon, about 1.3 GB). Without uv she uses the Mac's own voice.
if command -v uv >/dev/null; then
  mkdir -p "$DATA/tts"
  cp voice.py "$DATA/tts/"
  [ -d "$DATA/tts/.venv-mlx" ] || uv venv --python 3.12 "$DATA/tts/.venv-mlx"
  uv pip install --python "$DATA/tts/.venv-mlx/bin/python" mlx-audio==0.6.10 "misaki[en]==0.9.4" soundfile \
    https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
  # The first run downloads the model; after that she works offline.
  "$DATA/tts/.venv-mlx/bin/python" -I "$DATA/tts/voice.py" </dev/null >/dev/null
else
  echo "uv not found: skipping the Kokoro voice."
fi
open "$APP"
