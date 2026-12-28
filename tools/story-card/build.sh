#!/usr/bin/env bash
# Compile film/main.blood in a Bloodshot checkout and put card_mono.exe in ~/.cache/story-card.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SHOT="${BLOODSHOT_DIR:-$HOME/Documents/bloodshot-src/bloodshot}"
export BLOOD_CC="${BLOOD_CC:-$(cygpath -m "$HOME/scoop/apps/llvm/current/bin/clang.exe")}"
mkdir -p "$SHOT/src/examples/studies/card_mono" "$HOME/.cache/story-card"
cp "$HERE/film/main.blood" "$SHOT/src/examples/studies/card_mono/main.blood"
cd "$SHOT"
./scripts/bloodshot build card_mono
cp target/card_mono.exe "$HOME/.cache/story-card/card_mono.exe"
