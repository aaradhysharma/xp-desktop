#!/usr/bin/env bash
# Rebuilds site/pinball/ from the vendored alula/SpaceCadetPinball Emscripten port source
# (commit 0bc12d3ca97a30a61e1e325cfde1eeec379bb9b9) and the original game data.
# Requires Emscripten (tested with emsdk 7.0.5) and CMake. Set EMSDK to your emsdk dir.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
EMSDK="\${EMSDK:-/workspace/emsdk}"
# shellcheck disable=SC1091
source "$EMSDK/emsdk_env.sh" >/dev/null 2>&1
WORK="$(mktemp -d)"
cp -r "$ROOT/vendor/pinball-source/." "$WORK/"
mkdir -p "$WORK/game_resources"
cp -r "$ROOT/vendor/game-data/game_resources/." "$WORK/game_resources/"
cd "$WORK"
mkdir bld && cd bld
emcmake cmake .. -DCMAKE_BUILD_TYPE=Release
emmake make -j"$(nproc)"
cp "$WORK/bin/SpaceCadetPinball.js" "$WORK/bin/SpaceCadetPinball.wasm" "$WORK/bin/SpaceCadetPinball.data" "$ROOT/site/pinball/"
cp "$WORK/bin/SpaceCadetPinball.html" "$ROOT/site/pinball/index.html"
echo "Rebuilt site/pinball/"
