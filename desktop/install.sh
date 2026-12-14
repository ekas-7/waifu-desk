#!/bin/sh
# Builds Annie.app into ~/Applications. Needs Apple's command line tools and Claude Code.
set -eu
cd "$(dirname "$0")"
APP="$HOME/Applications/Annie.app"
DATA="$HOME/.claude/annie-desktop"
mkdir -p "$APP/Contents/MacOS" "$DATA" "$HOME/.claude/waifu-sprites"
cp Info.plist "$APP/Contents/"
swiftc -O Annie.swift -o "$APP/Contents/MacOS/Annie"
codesign -s - --force "$APP"
# Your own frames and music list are never overwritten.
for f in ../sprites/*.webp; do
  [ -e "$HOME/.claude/waifu-sprites/$(basename "$f")" ] || cp "$f" "$HOME/.claude/waifu-sprites/"
done
[ -e "$DATA/music.json" ] || printf '{\n  "artist name": "spotify:artist:ID"\n}\n' > "$DATA/music.json"
open "$APP"
