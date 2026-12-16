# Windows XP Desktop (static web recreation)

A static, dependency-free Windows XP Luna-style desktop demo that hosts the real **3D Pinball for Windows - Space Cadet** web port.

## What's inside

- `site/` — deployable static site root
  - `index.html`, `css/xp.css`, `js/desktop.js` — XP desktop UI (boot screen, icons, draggable/resizable windows, taskbar, Start menu)
  - `assets/Bliss.bmp` — original Windows XP Bliss wallpaper (800x600 bitmap), stretched to fill the desktop (XP "Stretch" mode)
  - `pinball/` — prebuilt Emscripten build of SpaceCadetPinball (game binary/data; not modified)
  - `licenses/` — upstream license copies and project notice
- `vendor/` — upstream source/license references kept with the workspace (not required for deployment)

## Run locally

From the repository root:

```bash
python3 -m http.server -d site 8080
```

Then open http://localhost:8080/.

## Deploy

Deploy the `site/` directory as a static site (e.g. Vercel project root / output directory set to `site`). No build step is required.

## Notes

- The pinball game is loaded in a same-origin iframe (`site/pinball/index.html`). The host desktop hides the pinball page's own HTML title bar to avoid double window chrome, while keeping the in-game menu bar rendered by the game.
- The pinball window is sized to the native game area (600x440) at 1:1 by default. When maximized, the game is scaled proportionally with letterboxing.
- Desktop icons open on double-click (and single tap on touch). The taskbar, Start menu, and window controls are implemented in plain JS/CSS.

## Credits / licenses

- **SpaceCadetPinball** (decompilation): https://github.com/k4zmu2a/SpaceCadetPinball (MIT)
- **SpaceCadetPinball Emscripten/web port**: https://github.com/alula/SpaceCadetPinball (MIT)
- The bundled pinball web build in `site/pinball/` is from the alula/SpaceCadetPinball project (commit `0bc12d3` as provided in this workspace).

The game data files packaged with the build (e.g. `SpaceCadetPinball.data`) originate from the original "3D Pinball for Windows - Space Cadet" game and are not covered by the MIT source license. See `site/licenses/NOTICE.txt` and the license files in `site/licenses/`.

The desktop wallpaper is the original Windows XP "Bliss" image (`site/assets/Bliss.bmp`, 800x600), used as a stretched desktop background (XP "Stretch" mode). "Bliss" is a copyrighted photograph by Charles O'Rear, widely known as the Windows XP default wallpaper; it remains the property of its respective rights holders.

## Pinball provenance (port, not a rewrite)

- Engine source: **alula/SpaceCadetPinball** (Emscripten port of the MIT-licensed decompilation
  **k4zmu2a/SpaceCadetPinball**), commit `0bc12d3ca97a30a61e1e325cfde1eeec379bb9b9`.
  Vendored in `vendor/pinball-source/` (unmodified except one build-only change: the obsolete
  Emscripten linker flag `-s DEMANGLE_SUPPORT=1` was removed from `CMakeLists.txt` because
  Emscripten 7 no longer accepts it; it only affected debug symbol demangling).
- Game data: the original game files (PINBALL.DAT, FONT.DAT, table.bmp, 60 SOUND*.WAV, PINBALL.MID,
  PINBALL2.MID, wavemix.inf; 67 files total), extracted from the prebuilt `SpaceCadetPinball.data`
  package published on the `gh-pages` branch of alula/SpaceCadetPinball (commit
  `a93547299a2ed7bd602630c0be3a43648e25a886`). Stored in `vendor/game-data/game_resources/`.
  PINBALL.DAT SHA-1: `c1a616edb0985cf8aadfb2a1029dadae16cdfcc5`.
- `site/pinball/` is the Emscripten 7.0.5 build of that source with that data
  (rebuild with `scripts/build-pinball.sh`). No game code, art, physics or sound was reimplemented.
- The XP desktop shell (HTML/CSS/JS) was written for this project; the pinball runs unmodified
  inside an iframe, with only the port's own HTML title bar hidden so the XP window chrome is used.

## Minesweeper provenance (port, not a rewrite)

- Game source: the original **Windows XP SP1 Minesweeper (winmine)** C sources
  (`winmine.c`, `rtns.c`, `grafix.c`, `pref.c`, `util.c`, `sound.c` and headers), taken from
  https://github.com/AapplemadeanAccount/minesweeper-platformer, which publishes the XP SP1
  Entertainment Pack `winmine` tree. That repository adds a "platformer miner" mode; those
  additions were removed so the vendored copy in `vendor/winmine-xp/` is the unmodified
  original game code (only CRLF/EOF bytes are normalised at build time).
- Original assets: `vendor/winmine-xp/bmp/` holds the original `blocks`, `led` and `button`
  bitmaps (colour and B/W), the `winmine.ico` icon and the `tick`, `win` and `explode` WAV
  sounds. The board, counters and smiley are drawn by the original `grafix.c` from these bitmaps.
- `minesweeper-port/shim/` is a small Win32 emulation layer (window, GDI blits, timers,
  registry mapped to localStorage, dialogs, menus, sound) so the original code compiles with
  Emscripten to WebAssembly. Rebuild with `scripts/build-minesweeper.sh`.
- `site/minesweeper/minesweeper.js` is the browser host: it shows the canvas, forwards mouse
  and keyboard input as Win32 messages, and renders the XP-style menu bar, drop-down menus and
  dialogs (Custom Field, Fastest Mine Sweepers, About) from the original dialog templates.
  Touch adds tap-to-reveal, long-press-to-flag, a Flag mode button and two-finger tap for chording.
