
/* Adapter: lets the Minesweeper page host (minesweeper.js) drive the wasm build.
   The wasm shim calls Module.msHost.* callbacks; the page host expects
   wm* callbacks and _wm_* exports. This maps one onto the other. */
(function () {
  var Real = window.WinMineModule;
  var CHECK_BITS = { 521: 1, 522: 2, 523: 4, 524: 8, 527: 16, 529: 32, 526: 64 };
  window.WinMineModule = function (opts) {
    opts = opts || {};
    return Real({ locateFile: function (p) { return p; } }).then(function (M) {
      var checks = 0, visible = true;
      var canvas = document.getElementById('ms-canvas');
      M.msHost = {
        canvas: canvas,
        onResize: function (w, h) { if (opts.wmClientSize) opts.wmClientSize(w, h); },
        dialogOpen: function (id) { opts.wmDialogOpen && opts.wmDialogOpen(id, id); },
        dialogClose: function (id) { opts.wmDialogClose && opts.wmDialogClose(id); },
        ctlSet: function (dlg, ctl, v) { opts.wmCtrlText && opts.wmCtrlText(dlg, ctl, v); },
        ctlGet: function (dlg, ctl) {
          var d = document.querySelector('#ms-popups [data-id="' + ctl + '"]');
          if (!d) return '';
          return d.tagName === 'INPUT' ? d.value : d.textContent;
        },
        menuCheck: function (id, c) {
          var bit = CHECK_BITS[id]; if (!bit) return;
          if (c) checks |= bit; else checks &= ~bit;
          opts.wmMenuState && opts.wmMenuState(visible ? 1 : 0, checks);
        },
        menuVisible: function (v) { visible = !!v; opts.wmMenuState && opts.wmMenuState(visible ? 1 : 0, checks); },
        play: function (id) {
          var f = { 432: 'tick.wav', 433: 'win.wav', 434: 'explode.wav' }[id];
          if (!f || !opts.wmSound) return;
          fetch(f).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
            var bytes = new Uint8Array(buf);
            var ptr = M._malloc(bytes.length);
            M.HEAPU8.set(bytes, ptr);
            opts.wmSound(M.HEAPU8, ptr, bytes.length, id);
            M._free(ptr);
          }).catch(function () {});
        },
        stopSound: function () { opts.wmSoundStop && opts.wmSoundStop(); },
        about: function (a, b) { opts.wmAbout && opts.wmAbout(0); },
        help: function (cmd) { opts.wmHelp && opts.wmHelp('', cmd); },
        msgbox: function (text, title) { opts.wmMessageBox && opts.wmMessageBox(0, text, title); },
        exitGame: function () { opts.wmQuit && opts.wmQuit(); },
        started: function () {}
      };
      // present: route through the page host's painter
      M.msHost.present = null;
      M._wm_mouse = function (msg, x, y, wp) { M._ms_post(msg, wp, x, y); };
      M._wm_command = function (id) { M._ms_command(id); };
      M._wm_key = function (msg, vk) { if (msg === 0x100) M._ms_key(vk); };
      M._wm_menuloop = function (v) { M._ms_menu_loop(v); };
      M._wm_syscommand = function (sc) { M._ms_syscommand(sc); };
      M._wm_close = function () { M._ms_command(512); };
      M._wm_dlg_command = function (seq, cmd) { M._ms_dlg_command(cmd); };
      M._wm_dlg_settext = function () {};
      setTimeout(function () { M._ms_start(); }, 0);
      return M;
    });
  };
})();
