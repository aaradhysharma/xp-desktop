#!/usr/bin/env bash
# Builds the WebAssembly port of the original Windows XP SP1 winmine sources
# (vendor/winmine-xp) with the Win32 browser shim in minesweeper-port/shim,
# and installs it into site/minesweeper/. Requires Emscripten (tested: 7.0.5).
# The output is functionally equivalent to the committed build (byte output can
# differ slightly between Emscripten builds).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="$ROOT/minesweeper-port"
source "${EMSDK:-/workspace/emsdk}/emsdk_env.sh" >/dev/null 2>&1 || true
python3 "$PORT/gen_resources.py"
B="$PORT/build"
mkdir -p "$B/src"
# The original sources use CRLF line endings; normalise for the compiler.
for f in "$ROOT"/vendor/winmine-xp/*; do
  [ -f "$f" ] && sed "s/\r//g; s/\x1a//g" "$f" > "$B/src/$(basename "$f")"
done
cd "$B"
FLAGS="-std=gnu99 -fcommon -O2 -I../shim -Isrc -Wno-everything"
for f in winmine grafix rtns pref util sound; do emcc $FLAGS -c "src/$f.c" -o "$f.o"; done
emcc $FLAGS -c ../shim/win32_shim.c -o shim.o
emcc -O2 -c ../shim/resources.c -o resources.o
emcc -O2 winmine.o grafix.o rtns.o pref.o util.o sound.o shim.o resources.o \
  -sASYNCIFY -sASYNCIFY_STACK_SIZE=65536 -sMODULARIZE=1 -sEXPORT_NAME=WinMineModule \
  -sEXPORTED_FUNCTIONS=_ms_start,_ms_post,_ms_command,_ms_key,_ms_menu_loop,_ms_syscommand,_ms_dlg_command \
  -sEXPORTED_RUNTIME_METHODS=HEAPU8,stringToUTF8 -sALLOW_MEMORY_GROWTH=1 -sENVIRONMENT=web \
  -o winmine.js
cp winmine.js winmine.wasm "$ROOT/site/minesweeper/"
ls -la "$ROOT/site/minesweeper/winmine.js" "$ROOT/site/minesweeper/winmine.wasm"
