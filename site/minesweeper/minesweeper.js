/* Minesweeper host: connects the WebAssembly build of the original Windows XP
 * winmine sources to the browser (canvas, mouse/touch, menus, dialogs, sound).
 * Game logic and drawing are entirely in winmine.wasm. */
(function () {
  'use strict';

  var canvas = document.getElementById('ms-canvas');
  var ctx = canvas.getContext('2d');
  var stage = document.getElementById('ms-stage');
  var menubar = document.getElementById('ms-menubar');
  var menuLayer = document.getElementById('ms-menu-layer');
  var popups = document.getElementById('ms-popups');
  var touchbar = document.getElementById('ms-touchbar');

  var M = null;           // wasm module
  var clientW = 168, clientH = 211;
  var scale = 1;
  var menuVisible = true;
  var menuChecks = 0;
  var parentWin = null;

  // ---------- touch detection ----------
  function isTouch() {
    try { if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true; } catch (e) {}
    var t = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    return t && Math.min(screen.width, screen.height) <= 1024 && window.innerWidth <= 1180;
  }
  var touchMode = isTouch();
  if (touchMode) document.body.classList.add('touch');

  function inIframe() { try { return window.parent !== window; } catch (e) { return true; } }

  // ---------- parent window sizing ----------
  function notifyParentSize() {
    if (!inIframe()) return;
    try {
      window.parent.postMessage({
        type: 'winmine-size', w: clientW, h: clientH, menu: menuVisible,
        touch: touchMode
      }, '*');
    } catch (e) {}
  }


  // ---------- popups that extend outside the game window ----------
  // On real Windows, menus and dialogs are separate popups that can extend past the
  // game window. Inside the desktop iframe they would be clipped, so while a menu or
  // dialog is open the parent enlarges the iframe around the window and this page
  // shifts its content by the same offset.
  var popExpanded = false;
  function popupWanted() {
    return openMenuName !== null || popups.children.length > 0;
  }
  function syncPopupLayer() {
    if (!inIframe() || touchMode) return;
    var want = popupWanted();
    if (want === popExpanded) return;
    popExpanded = want;
    try { window.parent.postMessage({ type: 'winmine-popup', open: want }, '*'); } catch (e) {}
  }
  function applyPopupOffset(l, t, w, h) {
    var els = [document.getElementById('ms-root')];
    var on = !!(l || t || w || h);
    els.forEach(function (el) {
      el.style.position = on ? 'absolute' : '';
      el.style.left = on ? l + 'px' : '';
      el.style.top = on ? t + 'px' : '';
      el.style.width = on ? w + 'px' : '';
      el.style.height = on ? h + 'px' : '';
    });
    document.documentElement.classList.toggle('ms-popout', on);
    document.body.classList.toggle('ms-popout', on);
    layout();
    popups.querySelectorAll('.ms-dlg').forEach(function (d) { centerDialog(d); });
    if (openMenuName !== null) positionOpenMenu();
  }

  // ---------- layout / scaling ----------
  function layout() {
    menubar.style.display = menuVisible ? '' : 'none';
    var sw = stage.clientWidth, sh = stage.clientHeight;
    if (sw <= 0 || sh <= 0) return;
    var s = Math.min(sw / clientW, sh / clientH);
    if (!touchMode && s >= 1) s = Math.floor(s);        // crisp integer scaling on desktop
    if (!touchMode && sw >= clientW && sh >= clientH && s < 1) s = 1;
    scale = s;
    var dw = clientW * s, dh = clientH * s;
    canvas.style.width = dw + 'px';
    canvas.style.height = dh + 'px';
    canvas.style.left = Math.floor((sw - dw) / 2) + 'px';
    canvas.style.top = Math.floor((sh - dh) / 2) + 'px';
  }
  window.addEventListener('resize', layout);

  // ---------- audio (original win/lose/tick WAVE resources) ----------
  var audioCtx = null;
  var soundBuffers = {};
  var playing = [];
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }
  ['pointerdown', 'mousedown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, function () { ensureAudio(); }, true);
  });

  // ---------- wasm callbacks ----------
  var ctlValues = {};   // dlgId -> {ctlId: text}
  var host = {
    canvas: canvas,
    onResize: function (w, h) { clientW = w; clientH = h; layout(); notifyParentSize(); },
    dialogOpen: function (dlgId) { openDialog(dlgId, dlgId); },
    dialogClose: function (dlgId) { closeDialog(dlgId); },
    ctlSet: function (dlgId, id, text) { (ctlValues[dlgId] = ctlValues[dlgId] || {})[id] = text; setCtrlText(dlgId, id, text); },
    ctlGet: function (dlgId, id) { var v = ctlValues[dlgId]; return (v && v[id] != null) ? v[id] : ''; },
    menuCheck: function (id, checked) {
      var bit = { 521: 1, 522: 2, 523: 4, 524: 8, 527: 16, 529: 32, 526: 64 }[id] || 0;
      if (checked) menuChecks |= bit; else menuChecks &= ~bit;
      refreshMenuChecks();
    },
    menuVisible: function (vis) {
      var changed = menuVisible !== !!vis;
      menuVisible = !!vis;
      if (changed) { layout(); notifyParentSize(); }
    },
    play: function (id) {
      var names = { 432: 'tick.wav', 433: 'win.wav', 434: 'explode.wav' };
      if (!names[id]) return;
      ensureAudio();
      var a = new Audio(names[id]);
      playing.push(a);
      a.play().catch(function () {});
    },
    stopSound: function () {
      playing.forEach(function (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} });
      playing = [];
    },
    about: function (a, b) { openAbout(null, a, b); },
    help: function (cmd) { openHelp(cmd); },
    msgbox: function (text, title) { openMessageBox(null, text, title); },
    exitGame: function () {
      if (inIframe()) { try { window.parent.postMessage({ type: 'winmine-exit' }, '*'); } catch (e) {} }
    },
    started: function () {}
  };

  // ---------- mouse state ----------
  var btns = 0; // MK_LBUTTON 1, MK_RBUTTON 2, MK_SHIFT 4, MK_CONTROL 8, MK_MBUTTON 0x10
  function mods(e) {
    var m = 0;
    if (e.shiftKey) m |= 4;
    if (e.ctrlKey) m |= 8;
    return m;
  }
  function toClient(e) {
    var r = canvas.getBoundingClientRect();
    var x = Math.floor((e.clientX - r.left) / scale);
    var y = Math.floor((e.clientY - r.top) / scale);
    return { x: x, y: y };
  }
  function send(msg, x, y, e) {
    if (!M) return;
    M._ms_post(msg, btns | (e ? mods(e) : 0), x, y);
  }
  var WM = { MOVE: 0x200, LDOWN: 0x201, LUP: 0x202, RDOWN: 0x204, RUP: 0x205, MDOWN: 0x207, MUP: 0x208 };

  var mouseDownPos = null;

  // Desktop mouse: native mapping, unchanged behaviour.
  canvas.addEventListener('mousedown', function (e) {
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    closeMenus();
    var p = toClient(e);
    var msg;
    if (e.button === 0) { btns |= 1; msg = WM.LDOWN; }
    else if (e.button === 2) { btns |= 2; msg = WM.RDOWN; }
    else if (e.button === 1) { btns |= 0x10; msg = WM.MDOWN; }
    else return;
    e.preventDefault();
    send(msg, p.x, p.y, e);
  });
  window.addEventListener('mousemove', function (e) {
    if (!M) return;
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    var p = toClient(e);
    // keep button state in sync (e.g. released outside the window)
    var b = e.buttons;
    btns = (btns & ~0x13) | ((b & 1) ? 1 : 0) | ((b & 2) ? 2 : 0) | ((b & 4) ? 0x10 : 0);
    send(WM.MOVE, p.x, p.y, e);
  });
  window.addEventListener('mouseup', function (e) {
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
    var p = toClient(e);
    var msg;
    if (e.button === 0) { btns &= ~1; msg = WM.LUP; }
    else if (e.button === 2) { btns &= ~2; msg = WM.RUP; }
    else if (e.button === 1) { btns &= ~0x10; msg = WM.MUP; }
    else return;
    send(msg, p.x, p.y, e);
  });
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---------- touch ----------
  var flagMode = false;
  var touch = null; // active gesture
  var LONG_PRESS_MS = 450;

  function touchClick(kind, x, y) {
    // kind: 'left' or 'right' -- a tap
    if (kind === 'left') {
      btns |= 1; send(WM.LDOWN, x, y); btns &= ~1; send(WM.LUP, x, y);
    } else {
      btns |= 2; send(WM.RDOWN, x, y); btns &= ~2; send(WM.RUP, x, y);
    }
  }

  canvas.addEventListener('touchstart', function (e) {
    if (!M) return;
    e.preventDefault();
    closeMenus();
    if (e.touches.length >= 2) {
      // two-finger tap = chording (both buttons)
      if (touch) { cancelTouch(); }
      var t0 = e.touches[0], t1 = e.touches[1];
      var p = toClient({ clientX: (t0.clientX + t1.clientX) / 2, clientY: (t0.clientY + t1.clientY) / 2 });
      touch = { chord: true, x: p.x, y: p.y, moved: false };
      btns |= 1; send(WM.LDOWN, p.x, p.y);
      btns |= 2; send(WM.RDOWN, p.x, p.y);
      return;
    }
    var t = e.changedTouches[0];
    var p1 = toClient(t);
    touch = { id: t.identifier, x: p1.x, y: p1.y, sx: t.clientX, sy: t.clientY, moved: false, longFired: false, chord: false, flag: flagMode };
    if (!flagMode) {
      // press like a left button so the square is shown pressed (original feedback)
      btns |= 1; send(WM.LDOWN, p1.x, p1.y);
      touch.timer = setTimeout(function () {
        if (!touch || touch.moved || touch.longFired) return;
        touch.longFired = true;
        // drag off the board first (winmine acts on the last tracked square, not the
        // release point), then release left outside the board: cancels the press.
        // Then right-click = flag.
        send(WM.MOVE, -100, -100);
        btns &= ~1; send(WM.LUP, -100, -100);
        touchClick('right', touch.x, touch.y);
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (er) {}
      }, LONG_PRESS_MS);
    }
  }, { passive: false });

  canvas.addEventListener('touchmove', function (e) {
    if (!touch) return;
    e.preventDefault();
    var t = e.changedTouches[0];
    if (Math.abs(t.clientX - touch.sx) > 10 || Math.abs(t.clientY - touch.sy) > 10) touch.moved = true;
    var p = toClient(t);
    if (!touch.chord && !touch.flag && !touch.longFired) {
      touch.x = p.x; touch.y = p.y;
      send(WM.MOVE, p.x, p.y);   // drag with button held, like the original
    } else if (touch.chord) {
      send(WM.MOVE, p.x, p.y);
    }
  }, { passive: false });

  function cancelTouch() {
    if (!touch) return;
    clearTimeout(touch.timer);
    if (touch.chord) { btns &= ~3; send(WM.LUP, -100, -100); }
    else if (!touch.flag && !touch.longFired) { btns &= ~1; send(WM.LUP, -100, -100); }
    touch = null;
  }

  // Board lives in the original winmine array (rgBlk). Locate it by its border
  // of 16s so a touch tap can tell a revealed number from a covered square.
  var boardBase = -1;
  function findBoard() {
    var heap = M && M.HEAPU8;
    if (!heap) return -1;
    if (boardBase >= 0 && heap[boardBase] === 16 && heap[boardBase + 1] === 16 && heap[boardBase + 32] === 16) return boardBase;
    for (var i = 0; i < heap.length - 32 * 26; i++) {
      if (heap[i] !== 16 || heap[i + 1] !== 16 || heap[i + 32] !== 16) continue;
      var w = 0;
      while (w < 32 && heap[i + w] === 16) w++;
      if (w < 10 || w > 32) continue;
      var ht = 0;
      while (ht < 26 && heap[i + (ht << 5)] === 16) ht++;
      if (ht < 10 || ht > 26) continue;
      if (heap[i + 32 + (w - 1)] !== 16) continue;
      if (heap[i + ((ht - 1) << 5) + (w - 1)] !== 16) continue;
      boardBase = i;
      return i;
    }
    return -1;
  }
  function isRevealedNumber(x, y) {
    var heap = M && M.HEAPU8;
    var base = findBoard();
    if (!heap || base < 0) return false;
    var cx = (x + 4) >> 4;
    var cy = (y - 39) >> 4;
    if (cx < 1 || cy < 1 || cx > 30 || cy > 24) return false;
    var v = heap[base + (cy << 5) + cx];
    if ((v & 0x40) === 0) return false;
    var n = v & 0x1f;
    return n >= 1 && n <= 8;
  }
  function chordAt(x, y) {
    // Middle click is the original "clear around this square" action.
    // Posting both buttons back to back does not chord, because the right
    // button only starts a chord after the left button has been held.
    btns |= 0x10; send(WM.MDOWN, x, y);
    btns &= ~0x10; send(WM.MUP, x, y);
  }

  canvas.addEventListener('touchend', function (e) {
    if (!touch) return;
    e.preventDefault();
    var t = e.changedTouches[0];
    var p = toClient(t);
    clearTimeout(touch.timer);
    if (touch.chord) {
      if (e.touches.length === 0) {
        btns &= ~1; send(WM.LUP, touch.x, touch.y);
        btns &= ~2; send(WM.RUP, touch.x, touch.y);
        touch = null;
      }
      return;
    }
    if (touch.flag) {
      // Flag mode still flags covered squares. A revealed number cannot be
      // flagged, so a tap there clears around it, which is what a phone user
      // expects after planting flags.
      if (!touch.moved) {
        if (isRevealedNumber(touch.x, touch.y)) chordAt(touch.x, touch.y);
        else touchClick('right', p.x, p.y);
      }
    } else if (!touch.longFired) {
      btns &= ~1;
      send(WM.LUP, p.x, p.y);
      if (!touch.moved && isRevealedNumber(touch.x, touch.y)) chordAt(touch.x, touch.y);
    }
    touch = null;
  }, { passive: false });
  canvas.addEventListener('touchcancel', function () { cancelTouch(); });

  var flagBtn = document.getElementById('ms-flagmode');
  flagBtn.addEventListener('click', function () {
    flagMode = !flagMode;
    flagBtn.setAttribute('aria-pressed', flagMode ? 'true' : 'false');
  });
  document.getElementById('ms-touchnew').addEventListener('click', function () { if (M) M._ms_command(510); });

  // ---------- keyboard ----------
  var VK = { F1: 0x70, F2: 0x71, F4: 0x73, F5: 0x74, F6: 0x75, Shift: 0x10 };
  function dialogOpen() { return popups.querySelector('.ms-dlg, .ms-help-win') !== null; }
  window.addEventListener('keydown', function (e) {
    if (!M || dialogOpen()) return;
    if (e.key === 'F2') { e.preventDefault(); M._ms_command(510); return; }
    if (e.key === 'F1') { e.preventDefault(); M._ms_command(590); return; }
    var vk = null;
    if (e.key === 'Shift') vk = VK.Shift;
    else if (e.key === 'F4') vk = VK.F4;
    else if (e.key === 'F5') vk = VK.F5;
    else if (e.key === 'F6') vk = VK.F6;
    else if (e.key.length === 1) vk = e.key.toUpperCase().charCodeAt(0);
    if (vk !== null) M._ms_key(vk);
  });
  window.addEventListener('keyup', function (e) {
    if (!M) return;
    
  });

  // ---------- menus ----------
  var MENUS = {
    game: [
      { id: 510, text: '&New', accel: 'F2' },
      { sep: true },
      { id: 521, text: '&Beginner', radio: true, bit: 1 },
      { id: 522, text: '&Intermediate', radio: true, bit: 2 },
      { id: 523, text: '&Expert', radio: true, bit: 4 },
      { id: 524, text: '&Custom...', radio: true, bit: 8 },
      { sep: true },
      { id: 527, text: '&Marks (?)', bit: 16 },
      { id: 529, text: 'Co&lor', bit: 32 },
      { id: 526, text: '&Sound', bit: 64 },
      { sep: true },
      { id: 528, text: 'Best &Times...' },
      { sep: true },
      { id: 512, text: 'E&xit' }
    ],
    help: [
      { id: 590, text: '&Contents', accel: 'F1' },
      { id: 591, text: '&Search for Help on...' },
      { id: 592, text: 'Using &Help' },
      { sep: true },
      { id: 593, text: '&About Minesweeper...' }
    ]
  };
  var openMenuName = null;
  var menuActive = false; // menu loop (mouse pressed on bar)

  function labelHtml(text) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      if (text[i] === '&' && i + 1 < text.length) { out += '<u>' + esc(text[i + 1]) + '</u>'; i++; }
      else out += esc(text[i]);
    }
    return out;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function refreshMenuChecks() {
    menuLayer.querySelectorAll('.ms-menu-row[data-bit]').forEach(function (row) {
      var bit = parseInt(row.getAttribute('data-bit'), 10);
      row.classList.toggle('checked', (menuChecks & bit) !== 0);
    });
  }

  function closeMenus() {
    if (openMenuName !== null) {
      menuLayer.innerHTML = '';
      openMenuName = null;
      menubar.querySelectorAll('.ms-menu-title').forEach(function (t) { t.classList.remove('open'); });
      if (M) M._ms_menu_loop(0);
    }
    menuActive = false;
    syncPopupLayer();
  }

  function showMenu(name) {
    var wasOpen = openMenuName !== null;
    menuLayer.innerHTML = '';
    if (!wasOpen && M) M._ms_menu_loop(1);
    openMenuName = name;
    menubar.querySelectorAll('.ms-menu-title').forEach(function (t) { t.classList.toggle('open', t.getAttribute('data-menu') === name); });
    var title = menubar.querySelector('.ms-menu-title[data-menu="' + name + '"]');
    var menu = document.createElement('div');
    menu.className = 'ms-menu';
    MENUS[name].forEach(function (item) {
      if (item.sep) { var s = document.createElement('div'); s.className = 'ms-menu-sep'; menu.appendChild(s); return; }
      var row = document.createElement('div');
      row.className = 'ms-menu-row' + (item.radio ? ' radio' : '');
      row.setAttribute('data-id', item.id);
      if (item.bit) {
        row.setAttribute('data-bit', item.bit);
        if (menuChecks & item.bit) row.classList.add('checked');
      }
      row.innerHTML = '<span class="check">' + (item.radio ? '<span class="check-mark"></span>' :
        '<svg width="13" height="13" viewBox="0 0 13 13"><path d="M2.5 6.5 L5.5 9.5 L10.5 3" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>') +
        '</span><span>' + labelHtml(item.text) + '</span>' + (item.accel ? '<span class="accel">' + item.accel + '</span>' : '');
      row.addEventListener('mouseenter', function () {
        menu.querySelectorAll('.ms-menu-row').forEach(function (r) { r.classList.remove('hot'); });
        row.classList.add('hot');
      });
      row.addEventListener('mouseup', function (e) {
        e.stopPropagation();
        var id = item.id;
        closeMenus();
        if (M) M._ms_command(id);
      });
      menu.appendChild(row);
    });
    menuLayer.appendChild(menu);
    syncPopupLayer();
    positionOpenMenu();
  }
  function positionOpenMenu() {
    var menu = menuLayer.querySelector('.ms-menu');
    if (!menu || openMenuName === null) return;
    var title = menubar.querySelector('.ms-menu-title[data-menu="' + openMenuName + '"]');
    var tr = title.getBoundingClientRect();
    menu.style.left = tr.left + 'px';
    menu.style.top = tr.bottom + 'px';
    var mr = menu.getBoundingClientRect();
    if (mr.right > window.innerWidth) menu.style.left = Math.max(0, window.innerWidth - mr.width) + 'px';
  }

  menubar.querySelectorAll('.ms-menu-title').forEach(function (t) {
    t.addEventListener('mousedown', function (e) {
      e.preventDefault(); e.stopPropagation();
      var name = t.getAttribute('data-menu');
      if (openMenuName === name) { closeMenus(); return; }
      showMenu(name);
    });
    t.addEventListener('mouseenter', function () {
      var name = t.getAttribute('data-menu');
      if (openMenuName !== null && openMenuName !== name) showMenu(name);
    });
    t.addEventListener('touchstart', function (e) {
      e.preventDefault(); e.stopPropagation();
      var name = t.getAttribute('data-menu');
      if (openMenuName === name) { closeMenus(); return; }
      showMenu(name);
    }, { passive: false });
  });
  document.addEventListener('mousedown', function (e) {
    if (openMenuName !== null && !e.target.closest('.ms-menu') && !e.target.closest('.ms-menu-title')) closeMenus();
  });
  document.addEventListener('touchstart', function (e) {
    if (openMenuName !== null && !e.target.closest('.ms-menu') && !e.target.closest('.ms-menu-title')) closeMenus();
  }, { passive: true });
  // touch: menu rows activate on touchend
  menuLayer.addEventListener('touchend', function (e) {
    var row = e.target.closest('.ms-menu-row');
    if (!row) return;
    e.preventDefault();
    var id = parseInt(row.getAttribute('data-id'), 10);
    closeMenus();
    if (M) M._ms_command(id);
  }, { passive: false });

  // Alt+G / Alt+H and menu mnemonics
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openMenuName !== null) { closeMenus(); return; }
    if (e.altKey && !dialogOpen()) {
      var k = e.key.toLowerCase();
      if (k === 'g') { e.preventDefault(); showMenu('game'); }
      else if (k === 'h') { e.preventDefault(); showMenu('help'); }
    }
  });

  // ---------- dialogs ----------
  var dialogs = {}; // seq -> {el, overlay, id}

  function makeOverlay() {
    var o = document.createElement('div');
    o.className = 'ms-overlay';
    popups.appendChild(o);
    return o;
  }

  function makeDialog(title, closable) {
    var d = document.createElement('div');
    d.className = 'ms-dlg';
    d.innerHTML = '<div class="ms-dlg-title"><span>' + esc(title) + '</span>' +
      (closable ? '<button class="ms-dlg-close" type="button" aria-label="Close">&#10005;</button>' : '') +
      '</div><div class="ms-dlg-body"></div>';
    popups.appendChild(d);
    // drag by title
    var tb = d.querySelector('.ms-dlg-title');
    tb.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.ms-dlg-close')) return;
      var sx = e.clientX, sy = e.clientY, ol = d.offsetLeft, ot = d.offsetTop;
      function mv(ev) { d.style.left = (ol + ev.clientX - sx) + 'px'; d.style.top = (ot + ev.clientY - sy) + 'px'; }
      function up() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
    });
    return d;
  }

  function centerDialog(d) {
    var w = d.offsetWidth, h = d.offsetHeight;
    var s = 1;
    if (w > window.innerWidth - 4) s = (window.innerWidth - 4) / w;
    d.style.left = Math.max(0, Math.floor((window.innerWidth - w * s) / 2)) + 'px';
    d.style.top = Math.max(0, Math.floor((window.innerHeight - h * s) / 2)) + 'px';
    if (s < 1) { d.style.transform = 'scale(' + s + ')'; d.style.transformOrigin = 'top left'; } else { d.style.transform = ''; }
  }

  function openDialog(dlgId, seq) {
    var overlay = makeOverlay();
    var d, body;
    if (dlgId === 80) {
      d = makeDialog('Custom Field', true);
      body = d.querySelector('.ms-dlg-body');
      body.innerHTML =
        '<div class="ms-custom">' +
        '<div class="t" style="left:15px;top:38px"><u>H</u>eight:</div><input class="ms-edit" data-id="141" inputmode="numeric" style="position:absolute;left:60px;top:33px;width:38px">' +
        '<div class="t" style="left:15px;top:62px"><u>W</u>idth:</div><input class="ms-edit" data-id="142" inputmode="numeric" style="position:absolute;left:60px;top:57px;width:38px">' +
        '<div class="t" style="left:15px;top:87px"><u>M</u>ines:</div><input class="ms-edit" data-id="143" inputmode="numeric" style="position:absolute;left:60px;top:81px;width:38px">' +
        '<button class="ms-btn default" data-cmd="1" style="position:absolute;left:120px;top:33px;width:60px;height:26px">OK</button>' +
        '<button class="ms-btn" data-cmd="2" style="position:absolute;left:120px;top:75px;width:60px;height:26px">Cancel</button>' +
        '</div>';
    } else if (dlgId === 700) {
      d = makeDialog('Fastest Mine Sweepers', true);
      body = d.querySelector('.ms-dlg-body');
      body.innerHTML =
        '<div class="ms-best">' +
        '<div class="t" style="left:15px;top:24px">Beginner:</div><div class="t" data-id="701" style="left:90px;top:24px"></div><div class="t" data-id="702" style="left:172px;top:24px"></div>' +
        '<div class="t" style="left:15px;top:41px">Intermediate:</div><div class="t" data-id="703" style="left:90px;top:41px"></div><div class="t" data-id="704" style="left:172px;top:41px"></div>' +
        '<div class="t" style="left:15px;top:57px">Expert:</div><div class="t" data-id="705" style="left:90px;top:57px"></div><div class="t" data-id="706" style="left:172px;top:57px"></div>' +
        '<button class="ms-btn" data-cmd="707" style="position:absolute;left:38px;top:89px;width:75px;height:20px;min-width:0;padding:0;white-space:nowrap"><u>R</u>eset Scores</button>' +
        '<button class="ms-btn default" data-cmd="1" style="position:absolute;left:172px;top:89px;width:45px;height:20px">OK</button>' +
        '</div>';
    } else {
      d = makeDialog('', false);
      d.querySelector('.ms-dlg-title').style.display = 'none';
      d.style.borderRadius = '0';
      d.style.border = '3px solid #0054e3';
      body = d.querySelector('.ms-dlg-body');
      body.innerHTML =
        '<div class="ms-enter">' +
        '<div class="t" data-id="601" style="left:6px;top:7px;width:132px"></div>' +
        '<input class="ms-edit" data-id="602" maxlength="32" style="position:absolute;left:18px;top:83px;width:117px">' +
        '<button class="ms-btn default" data-cmd="100" style="position:absolute;left:48px;top:115px;width:54px;height:26px">OK</button>' +
        '</div>';
    }
    dialogs[seq] = { el: d, overlay: overlay, id: dlgId };
    centerDialog(d);
    syncPopupLayer();
    centerDialog(d);

    function syncInputs() {
      d.querySelectorAll('input[data-id]').forEach(function (inp) {
        (ctlValues[seq] = ctlValues[seq] || {})[parseInt(inp.getAttribute('data-id'), 10)] = inp.value;
      });
    }
    d.querySelectorAll('input[data-id]').forEach(function (inp) {
      inp.addEventListener('input', syncInputs);
    });
    d.querySelectorAll('[data-cmd]').forEach(function (b) {
      b.addEventListener('click', function () {
        syncInputs();
        M._ms_dlg_command(parseInt(b.getAttribute('data-cmd'), 10));
      });
    });
    var close = d.querySelector('.ms-dlg-close');
    if (close) close.addEventListener('click', function () { syncInputs(); M._ms_dlg_command(2); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault(); syncInputs();
        M._ms_dlg_command(dlgId === 600 ? 100 : 1);
      } else if (e.key === 'Escape') {
        e.preventDefault(); syncInputs();
        M._ms_dlg_command(2);
      }
      e.stopPropagation();
    });
    setTimeout(function () {
      var f = d.querySelector('input') || d.querySelector('.ms-btn.default');
      if (f) { f.focus(); if (f.select) f.select(); }
    }, 0);
  }

  function setCtrlText(seq, id, text) {
    var dl = dialogs[seq];
    if (!dl) return;
    var el = dl.el.querySelector('[data-id="' + id + '"]');
    if (!el) return;
    if (el.tagName === 'INPUT') el.value = text;
    else el.textContent = text;
  }

  function closeDialog(seq) {
    var dl = dialogs[seq];
    if (!dl) return;
    dl.el.remove(); dl.overlay.remove();
    delete dialogs[seq];
    syncPopupLayer();
  }

  function openMessageBox(seq, text, title) {
    var overlay = makeOverlay();
    var d = makeDialog(title, true);
    d.querySelector('.ms-dlg-body').innerHTML = '<div style="min-width:180px;max-width:300px;padding:4px 6px 12px">' + esc(text) + '</div><div style="text-align:center"><button class="ms-btn default">OK</button></div>';
    dialogs[seq] = { el: d, overlay: overlay, id: -1 };
    centerDialog(d);
    syncPopupLayer();
    centerDialog(d);
    var done = function () { d.remove(); overlay.remove(); delete dialogs[seq]; syncPopupLayer(); };
    d.querySelector('.ms-btn').addEventListener('click', done);
    d.querySelector('.ms-dlg-close').addEventListener('click', done);
  }

  function openAbout(seq) {
    var overlay = makeOverlay();
    var d = makeDialog('About Minesweeper', true);
    d.querySelector('.ms-dlg-body').innerHTML =
      '<div class="ms-about-body"><img src="icon32.png" alt=""><div><div style="font-weight:bold;margin-bottom:6px">Minesweeper</div>' +
      '<div>by Robert Donner and Curt Johnson</div><div style="margin-top:10px">&copy; Microsoft Corporation</div></div></div>' +
      '<div style="text-align:center;padding-bottom:6px"><button class="ms-btn default">OK</button></div>';
    dialogs[seq] = { el: d, overlay: overlay, id: -2 };
    centerDialog(d);
    syncPopupLayer();
    centerDialog(d);
    var done = function () { d.remove(); overlay.remove(); delete dialogs[seq]; syncPopupLayer(); };
    d.querySelector('.ms-btn').addEventListener('click', done);
    d.querySelector('.ms-dlg-close').addEventListener('click', done);
  }

  // ---------- help (text from the original winmine help source) ----------
  var HELP = {
    index: '<h3>Minesweeper Help Index</h3><hr><p>The Index lists all Minesweeper Help topics.</p><p>To learn how to use Help, choose Using Help from the Help menu, or press F1.</p>' +
      '<p><b>How to Play</b></p><p style="margin-left:20px"><a data-topic="overview">Overview</a><br><a data-topic="playing">Playing the Game</a><br><a data-topic="rules">Rules of the Game</a><br><a data-topic="scoring">Scoring</a><br><a data-topic="strategy">Strategy and Hints</a></p>' +
      '<p><b>Commands</b></p><p style="margin-left:20px"><a data-topic="commands">Game Menu Commands</a></p>',
    overview: '<h3>Overview</h3><hr><p>Minesweeper is a challenging game of strategy and luck. You are presented with a mine field, and your objective is to locate all the mines as quickly as possible. To accomplish this task, you have two tools: one is a mine detector, the other is your foot.</p><p>In order to locate the mines using these limited tools, use the following approach:</p><p style="margin-left:30px">1&nbsp;&nbsp;Step on a square with your foot.<br>2&nbsp;&nbsp;If the square is a mine, you\'re dead.<br>3&nbsp;&nbsp;If the square isn\'t a mine, your mine detector informs you of the number of mines in the surrounding eight squares.</p><p>Continue to step on squares until you either uncover all the squares without mines and win or step on a mine and die.</p><p>You can use the counters at the top of the playing area to keep track of your progress.</p><p>The counter in the upper-left corner of the playing area initially indicates the number of mines hidden in the mine field. Every time you <a data-topic="mark">mark</a> a square, this number decreases by one.</p><p>The counter in the upper-right corner of the playing area is a timer, which displays your playing time in seconds. The faster you find all the mines, the better your score.</p>',
    playing: '<h3>Playing the Game</h3><hr><p>The object of Minesweeper is to clear the board of mines as quickly as possible without stepping on a mine. The following section explains how to play the game.</p><p><b>To Choose a Skill Level:</b></p><p style="margin-left:30px">From the Game menu, choose Beginner, Intermediate, or Expert. The higher the skill level, the larger the mine field.</p><p><b>To Start a New Game:</b></p><p style="margin-left:30px">From the Game menu, choose New, or press F2.</p><p><b>To Step on a Square:</b></p><p style="margin-left:30px">Point to the square, and click the left mouse button.</p><p><b>To Clear Around a Square:</b></p><p style="margin-left:30px">Point to the square, and click both the left and right mouse buttons.</p><p style="margin-left:20px"><b style="color:red">Note:</b> You can only clear around an uncovered square.</p><p><b>To <a data-topic="mark">Mark</a> a Square:</b></p><p style="margin-left:30px">Point to the square, and click the right mouse button.</p><p style="margin-left:20px"><b style="color:red">Note:</b> To remove a mark, point to the square and click the right mouse button again.</p>',
    rules: '<h3>Rules of the Game</h3><hr><p><b>Minesweeper Rules:</b></p><ul><li>The playing area is a mine field, simulated by a grid of squares. Initially, all the squares are covered.</li><li>To uncover a square, you step on it. You continue to uncover squares until only the squares containing mines are covered.</li><li>If you step on a square that contains a mine, the game is over and all the mines are displayed.</li><li>If you step on a square that does not contain a mine, it is replaced by either a number or a blank. If the square is replaced by a number, N, then there are N mines in the surrounding eight squares. If the square is replaced by a blank, there are no mines in the surrounding eight squares.</li><li>If you step on a square, and it is replaced by a blank, the surrounding eight squares are uncovered automatically because there cannot be any mines under them.</li><li>If you know a square is a mine, you can <a data-topic="mark">mark</a> the square. You cannot step on a marked square.</li><li>You can also clear around an uncovered number square. Clearing around an uncovered number square uncovers any of the surrounding eight squares which are unmarked.</li></ul><p><b style="color:red">Note:</b> You are not allowed to clear around a square if you have not marked enough mines in the surrounding eight squares, or if the square is covered.</p><ul><li>If you clear around an uncovered number square, and there is an unmarked mine in the surrounding eight squares, it is uncovered and the game is over.</li><li>Play continues until you either uncover all squares without mines or until you uncover a mine and die.</li></ul>',
    scoring: '<h3>Scoring</h3><hr><p>Minesweeper scoring is simple. The counter in the upper-right corner of the playing area indicates your playing time. The faster you find all the mines, the better your score.</p><p>From the Game menu, choose Best Times to see the best times for each skill level.</p>',
    strategy: '<h3>Strategy and Hints</h3><hr><p>This section contains helpful hints for playing Minesweeper successfully.</p><ul><li>Use the number squares wisely. If a square contains a 2, and there are only two squares in the surrounding eight which are still uncovered, they must be mines.</li><li>Don\'t guess. If you can\'t figure out how to move, try approaching the area from a different direction.</li></ul>',
    commands: '<h3>Commands</h3><hr><p>This section contains information about the Game menu commands in Minesweeper.</p><p><b>New</b><br>Starts a new game of Minesweeper.<br>You can start a new game at any time, even in the middle of a game.</p><p><b>Beginner, Intermediate, or Expert</b><br>Sets the difficulty level of a new game. The higher the skill level, the larger the mine field.</p><p><b>Custom</b><br>Customizes board size and number of mines.</p><p><b>Marks</b><br>Allows you to mark squares with a second type of mark, the question mark. A check mark beside the command indicates it is active.</p><p><b>Color</b><br>Turns color on or off.</p><p><b>Best Times</b><br>Displays best times for all skill levels.</p><p><b>Exit</b><br>Exits Minesweeper.<br>You can exit at any time, even in the middle of a game.</p>',
    mark: '<h3>Marking a Square</h3><p>Use a mine symbol to mark a square when you know it contains a mine.</p><p style="margin-left:30px">Point to the square, and click the right mouse button.<br>A mine symbol is displayed.</p><p>An optional mark is the question mark. You can use this option to mark a square when you think it contains a mine, but are not sure:</p><p style="margin-left:30px">1&nbsp;&nbsp;From the Game menu, choose Marks to display question marks.<br>2&nbsp;&nbsp;Point to a square, and click the right mouse button twice.<br>A question mark is displayed.</p><p><b style="color:red">Note:</b> To remove a mark or change the type of mark on a square, point to the square and click the right mouse button.</p>'
  };
  var helpWin = null;
  function openHelp(cmd) {
    var topic = (cmd === 2) ? 'index' : 'index';
    if (helpWin) { helpWin.remove(); helpWin = null; }
    var w = document.createElement('div');
    w.className = 'ms-help-win';
    var extra = (cmd === 2) ? '<p><i>(Search is not available in this port; the topic index is shown instead.)</i></p>' : '';
    if (file_is_help_on_help(cmd)) extra = '<p>Help on using Help is provided by Windows itself (NTHelp.chm) and is not included.</p>';
    w.innerHTML = '<div class="ms-dlg-title"><span>Minesweeper Help</span><button class="ms-dlg-close" type="button">&#10005;</button></div>' +
      '<div style="background:#ece9d8;padding:3px;border-bottom:1px solid #aca899"><button class="ms-btn" data-topic="index" style="min-width:50px;height:21px">Index</button></div>' +
      '<div class="ms-help-content">' + extra + HELP[topic] + '</div>';
    popups.appendChild(w);
    helpWin = w;
    syncPopupLayer();
    var ww = Math.min(420, window.innerWidth - 8), wh = Math.min(380, window.innerHeight - 8);
    w.style.width = ww + 'px'; w.style.height = wh + 'px';
    w.style.left = Math.max(0, (window.innerWidth - ww) / 2) + 'px';
    w.style.top = Math.max(0, (window.innerHeight - wh) / 2) + 'px';
    w.addEventListener('click', function (e) {
      if (e.target.closest('.ms-dlg-close')) { w.remove(); helpWin = null; syncPopupLayer(); return; }
      var a = e.target.closest('[data-topic]');
      if (a) w.querySelector('.ms-help-content').innerHTML = HELP[a.getAttribute('data-topic')] || HELP.index;
    });
  }
  function file_is_help_on_help(cmd) { return false; }

  // parent messages (minimize/restore -> pause like SC_MINIMIZE/SC_RESTORE)
  // Page reload / navigation: close the game so it saves preferences and best times.
  window.addEventListener('beforeunload', function () { if (M) M._ms_syscommand(0xF060); });
  window.addEventListener('pagehide', function () { if (M) M._ms_syscommand(0xF060); });

  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (!M) return;
    if (d.type === 'winmine-syscommand') M._ms_syscommand(d.sc);
    if (d.type === 'winmine-close') M._ms_syscommand(0xF060);
    if (d.type === 'winmine-relayout') layout();
    if (d.type === 'winmine-popoffset') applyPopupOffset(d.l | 0, d.t | 0, d.w | 0, d.h | 0);
  });

  // ---------- start ----------
  WinMineModule({ msHost: host, noInitialRun: true }).then(function (m) {
    M = m;
    window.WinMine = m;
    layout();
    m._ms_start();
    layout();
    notifyParentSize();
    if (inIframe()) { try { window.parent.postMessage({ type: 'winmine-ready' }, '*'); } catch (e) {} }
  });
  layout();
})();
