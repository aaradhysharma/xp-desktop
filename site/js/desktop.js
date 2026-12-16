/* Windows XP Desktop - vanilla JS */
(() => {
  'use strict';

  // ---------- SVG Icons (inline, original simple XP-style recreations) ----------
  const ICONS = {
    mycomputer: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="mc-bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f3f3ef"/><stop offset="100%" stop-color="#c9c9bf"/></linearGradient>
        <linearGradient id="mc-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5aa8f2"/><stop offset="100%" stop-color="#1a56b0"/></linearGradient>
        <linearGradient id="mc-stand" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8d8d2"/><stop offset="100%" stop-color="#a8a8a0"/></linearGradient>
      </defs>
      <rect x="3" y="6" width="30" height="22" rx="2" fill="url(#mc-bezel)" stroke="#7a7a72" stroke-width="1"/>
      <rect x="5.5" y="8.5" width="25" height="16" rx="1" fill="url(#mc-screen)" stroke="#2a4f86" stroke-width="0.8"/>
      <path d="M8 20c4-4 8-6 12-6 3 0 6 1 8 3" fill="none" stroke="#9fd0ff" stroke-width="1.2" opacity="0.7"/>
      <rect x="14" y="28" width="8" height="4" rx="0.5" fill="url(#mc-stand)" stroke="#8a8a82" stroke-width="0.7"/>
      <rect x="10" y="32" width="16" height="3" rx="1" fill="#deded8" stroke="#8a8a82" stroke-width="0.7"/>
      <rect x="27" y="20" width="18" height="22" rx="2" fill="url(#mc-bezel)" stroke="#7a7a72" stroke-width="1"/>
      <rect x="29.5" y="23" width="13" height="9" rx="0.8" fill="url(#mc-screen)" stroke="#2a4f86" stroke-width="0.7"/>
      <line x1="29.5" y1="34.5" x2="42.5" y2="34.5" stroke="#b5b5ad" stroke-width="0.8"/>
      <rect x="30.5" y="36" width="3.5" height="1.8" rx="0.4" fill="#3f8a3f"/>
      <rect x="35.5" y="36" width="3.5" height="1.8" rx="0.4" fill="#4a78c8"/>
      <rect x="30.5" y="39" width="8" height="1.2" rx="0.3" fill="#9a9a92"/>
    </svg>`,
    mydocuments: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="doc-folder" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe28a"/><stop offset="100%" stop-color="#e6b24a"/></linearGradient>
        <linearGradient id="doc-folder2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffde78"/><stop offset="100%" stop-color="#f0c45a"/></linearGradient>
      </defs>
      <path d="M4 10h14l3 3h23v23a3 3 0 01-3 3H7a3 3 0 01-3-3V10z" fill="url(#doc-folder)" stroke="#c9972a" stroke-width="1"/>
      <path d="M4 16h40v20a3 3 0 01-3 3H7a3 3 0 01-3-3V16z" fill="url(#doc-folder2)" stroke="#d2a43a" stroke-width="0.8"/>
      <rect x="12" y="20" width="14" height="16" rx="1" fill="#fff" stroke="#b8b8b8" stroke-width="0.8"/>
      <path d="M23 20l3 3h-3z" fill="#e6eef8" stroke="#b8b8b8" stroke-width="0.5"/>
      <line x1="14.5" y1="26" x2="23.5" y2="26" stroke="#5f93d8" stroke-width="0.9"/>
      <line x1="14.5" y1="29" x2="23.5" y2="29" stroke="#5f93d8" stroke-width="0.9"/>
      <line x1="14.5" y1="32" x2="20.5" y2="32" stroke="#5f93d8" stroke-width="0.9"/>
    </svg>`,
    recyclebin: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rb-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f2f8ff"/><stop offset="45%" stop-color="#d6e8f8"/><stop offset="100%" stop-color="#9fc0de"/></linearGradient>
        <linearGradient id="rb-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#eef7ff"/><stop offset="100%" stop-color="#aecdE8"/></linearGradient>
      </defs>
      <path d="M12 16h24l-2.5 24a2 2 0 01-2 1.8H16.5a2 2 0 01-2-1.8L12 16z" fill="url(#rb-body)" stroke="#6d8fa8" stroke-width="1"/>
      <path d="M14.5 18.5h19l-2 20.5H16.5z" fill="none" stroke="#eaf4ff" stroke-width="0.8" opacity="0.8"/>
      <path d="M10 12.5h28v4H10z" rx="1" fill="url(#rb-lid)" stroke="#6d8fa8" stroke-width="0.9"/>
      <rect x="19" y="9" width="10" height="3.5" rx="1" fill="#d7e8f6" stroke="#6d8fa8" stroke-width="0.8"/>
      <path d="M18 20l1.2 17M24 20v17M30 20l-1.2 17" stroke="#7ea3c2" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M23 3l3.5 2.2-1.2.4 2.2 3.2-2.2 1.4-2.2-3.2-1.2.8z" fill="#5aa85a" stroke="#3f7a3f" stroke-width="0.5"/>
      <path d="M34 8l-1-4 1.2.4 2-2.6 2 1.5-2 2.6 1.2.6z" fill="#5aa85a" stroke="#3f7a3f" stroke-width="0.5"/>
    </svg>`,
    ie: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="ie-globe" cx="35%" cy="30%" r="75%"><stop offset="0%" stop-color="#a6e6ff"/><stop offset="60%" stop-color="#2f90e0"/><stop offset="100%" stop-color="#1560b8"/></radialGradient>
      </defs>
      <circle cx="24" cy="24" r="18" fill="url(#ie-globe)" stroke="#155ea8" stroke-width="1.2"/>
      <ellipse cx="24" cy="24" rx="17" ry="8.5" fill="none" stroke="#d8f4ff" stroke-width="1.4" transform="rotate(-20 24 24)"/>
      <path d="M10 23c4-2 10-2 18 1 6 2 9 1 12-1" fill="none" stroke="#d8f4ff" stroke-width="1" opacity="0.9"/>
      <path d="M8 28c6-3 15-3 22 0 6 2.5 9 7 7 10-2.5 3.5-11 1.5-15-1" fill="none" stroke="#ffd24f" stroke-width="5" stroke-linecap="round"/>
      <path d="M8 28c6-3 15-3 22 0 6 2.5 9 7 7 10-2.5 3.5-11 1.5-15-1" fill="none" stroke="#ffe78a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="5.5" fill="#1e88d8" stroke="#c6ebff" stroke-width="1"/>
    </svg>`,
    pinball: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="pb-case" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a4e86"/><stop offset="100%" stop-color="#121c3e"/></linearGradient>
        <radialGradient id="pb-ball" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#f2f2f2"/><stop offset="100%" stop-color="#8a8a8a"/></radialGradient>
      </defs>
      <rect x="7" y="3" width="28" height="42" rx="3" fill="url(#pb-case)" stroke="#7b8fc0" stroke-width="1.2"/>
      <rect x="10" y="6" width="22" height="34" rx="1.5" fill="#15224e"/>
      <path d="M12 14h18" stroke="#3a5ea8" stroke-width="1"/>
      <circle cx="19" cy="13" r="3" fill="#ff5a5a" stroke="#ffb0b0" stroke-width="0.7"/>
      <circle cx="27" cy="18" r="2.5" fill="#56d4ff" stroke="#b4ecff" stroke-width="0.7"/>
      <circle cx="16" cy="23" r="2.2" fill="#ffe060" stroke="#fff2a0" stroke-width="0.7"/>
      <path d="M13 34l6-4 1.5 1.5-6 4z" fill="#e0a84a" stroke="#ffd07a" stroke-width="0.6"/>
      <path d="M31 34l-6-4-1.5 1.5 6 4z" fill="#e0a84a" stroke="#ffd07a" stroke-width="0.6"/>
      <circle cx="23" cy="29" r="3.5" fill="url(#pb-ball)" stroke="#bdbdbd" stroke-width="0.8"/>
      <circle cx="29" cy="10" r="1.3" fill="#8aff8a"/>
      <path d="M14 8c3-1 9-1 12 0" stroke="#5a7ad0" stroke-width="1" fill="none"/>
    </svg>`,
    minesweeper_svg_unused: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="ms1" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#888"/><stop offset="100%" stop-color="#222"/></radialGradient></defs>
      <rect x="3" y="3" width="26" height="26" rx="2" fill="#c0c0c0" stroke="#808080" stroke-width="1"/>
      <circle cx="16" cy="16" r="7" fill="url(#ms1)"/>
      <circle cx="13.5" cy="13.5" r="2" fill="#aaa"/>
      <line x1="16" y1="5" x2="16" y2="27" stroke="#333" stroke-width="2"/>
      <line x1="5" y1="16" x2="27" y2="16" stroke="#333" stroke-width="2"/>
      <line x1="8" y1="8" x2="24" y2="24" stroke="#333" stroke-width="2"/>
      <line x1="24" y1="8" x2="8" y2="24" stroke="#333" stroke-width="2"/>
      <rect x="14.5" y="3.5" width="3" height="3" fill="#e04040" rx="0.5"/>
    </svg>`,
    folder: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="fo1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe08a"/><stop offset="100%" stop-color="#e8b84a"/></linearGradient></defs>
      <path d="M3 7h10l2 2h14v16a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" fill="url(#fo1)" stroke="#c89a2a" stroke-width="1"/>
      <path d="M3 11h26v14a2 2 0 01-2 2H5a2 2 0 01-2-2V11z" fill="#ffd86a" stroke="#d4a83a" stroke-width="0.8"/>
    </svg>`,
    controlpanel: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="cp1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5aa0f0"/><stop offset="100%" stop-color="#2a60b8"/></linearGradient></defs>
      <rect x="3" y="6" width="26" height="20" rx="2" fill="#e8e8e0" stroke="#888" stroke-width="1"/>
      <rect x="5" y="8" width="22" height="4" rx="1" fill="url(#cp1)"/>
      <circle cx="10" cy="18" r="3" fill="#f0c040" stroke="#c09020" stroke-width="0.8"/>
      <rect x="16" y="15" width="8" height="2" rx="1" fill="#6ab86a"/>
      <rect x="16" y="19" width="8" height="2" rx="1" fill="#d06050"/>
    </svg>`,
    user: `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="u1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7ec8ff"/><stop offset="100%" stop-color="#3a80c8"/></linearGradient></defs>
      <rect width="48" height="48" fill="url(#u1)"/>
      <circle cx="24" cy="18" r="9" fill="#ffe0b8"/>
      <ellipse cx="24" cy="48" rx="18" ry="16" fill="#e07030"/>
      <circle cx="21" cy="17" r="1.2" fill="#4a3020"/>
      <circle cx="27" cy="17" r="1.2" fill="#4a3020"/>
      <path d="M21 22c2 1.5 4 1.5 6 0" fill="none" stroke="#a06040" stroke-width="1" stroke-linecap="round"/>
    </svg>`,
    warning: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff080"/><stop offset="100%" stop-color="#f0a020"/></linearGradient></defs>
      <path d="M16 3L29 27H3L16 3z" fill="url(#w1)" stroke="#c08010" stroke-width="1.2" stroke-linejoin="round"/>
      <rect x="14.5" y="11" width="3" height="9" rx="1" fill="#403010"/>
      <circle cx="16" cy="23" r="1.6" fill="#403010"/>
    </svg>`,
    info: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <defs><radialGradient id="i1" cx="35%" cy="35%" r="65%"><stop offset="0%" stop-color="#80c8ff"/><stop offset="100%" stop-color="#2060c8"/></radialGradient></defs>
      <circle cx="16" cy="16" r="13" fill="url(#i1)" stroke="#1850a0" stroke-width="1"/>
      <rect x="14" y="14" width="4" height="10" rx="1" fill="#fff"/>
      <circle cx="16" cy="9.5" r="2" fill="#fff"/>
    </svg>`
  };

  function icon(name, size) {
    if (name === 'minesweeper') {
      const px = (size && size >= 32) ? 32 : (size && size <= 16 ? 16 : 32);
      return `<img src="minesweeper/winmine_16.png" width="16" height="16" alt="" draggable="false" style="image-rendering:pixelated;display:block">`;
    }
    // return SVG string (optionally we could scale, but viewBox handles it)
    return ICONS[name] || ICONS.folder;
  }

  function placeIcon(targetId, name) {
    const el = document.getElementById(targetId);
    if (el) el.innerHTML = (name === 'minesweeper' && targetId === 'icon-minesweeper')
      ? '<img src="minesweeper/winmine_48.png" width="48" height="48" alt="" draggable="false" style="image-rendering:pixelated;display:block">'
      : icon(name);
  }

  // ---------- State ----------
  const state = {
    windows: [],
    zCounter: 100,
    activeWindowId: null,
    pinballWindowId: null,
    bootDone: false
  };

  const desktop = document.getElementById('desktop');
  const windowsLayer = document.getElementById('windows-layer');
  const taskbarTasks = document.getElementById('taskbar-tasks');
  const startMenu = document.getElementById('start-menu');
  const startButton = document.getElementById('start-button');
  const allProgramsBtn = document.getElementById('all-programs-btn');
  const allProgramsMenu = document.getElementById('all-programs-menu');

  // ---------- Boot ----------
  function finishBoot() {
    if (state.bootDone) return;
    state.bootDone = true;
    const boot = document.getElementById('boot-screen');
    boot.classList.add('fade-out');
    setTimeout(() => { boot.style.display = 'none'; }, 700);
  }
  function setupBoot() {
    const boot = document.getElementById('boot-screen');
    boot.addEventListener('click', finishBoot);
    document.addEventListener('keydown', function onKey(e) {
      if (!state.bootDone) {
        finishBoot();
      }
    }, { capture: false });
    // auto-dismiss so automated screenshots aren't blocked
    setTimeout(finishBoot, 2200);
  }

  // ---------- Clock ----------
  function updateClock() {
    const el = document.getElementById('tray-clock');
    const d = new Date();
    let h = d.getHours();
    const m = d.getMinutes().toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    el.textContent = h + ':' + m + ' ' + ampm;
  }

  // ---------- Start Menu ----------
  function openStartMenu() {
    startMenu.classList.add('open');
    startMenu.setAttribute('aria-hidden', 'false');
    startButton.classList.add('active');
    startButton.setAttribute('aria-expanded', 'true');
    allProgramsMenu.classList.remove('open');
    document.querySelectorAll('.ap-has-sub.sub-open').forEach(el => el.classList.remove('sub-open'));
  }
  function closeStartMenu() {
    startMenu.classList.remove('open');
    startMenu.setAttribute('aria-hidden', 'true');
    startButton.classList.remove('active');
    startButton.setAttribute('aria-expanded', 'false');
    allProgramsMenu.classList.remove('open');
    document.querySelectorAll('.ap-has-sub.sub-open').forEach(el => el.classList.remove('sub-open'));
  }
  function toggleStartMenu() {
    if (startMenu.classList.contains('open')) closeStartMenu();
    else openStartMenu();
  }

  // ---------- Window Manager ----------
  function getWindow(id) { return state.windows.find(w => w.id === id); }
  function getWindowEl(id) { return document.getElementById('win-' + id); }

  function bringToFront(id) {
    const w = getWindow(id);
    if (!w) return;
    state.zCounter += 1;
    w.z = state.zCounter;
    const el = getWindowEl(id);
    if (el) el.style.zIndex = String(w.z);
    setActiveWindow(id);
    if (w.onFocus) w.onFocus();
  }

  function setActiveWindow(id) {
    state.activeWindowId = id;
    state.windows.forEach(w => {
      const el = getWindowEl(w.id);
      if (!el) return;
      const isActive = w.id === id && !w.minimized;
      el.classList.toggle('active', isActive);
      el.classList.toggle('inactive', !isActive);
      const taskBtn = document.getElementById('task-' + w.id);
      if (taskBtn) taskBtn.classList.toggle('active', isActive);
    });
  }

  function focusTopWindow() {
    const visible = state.windows.filter(w => !w.minimized);
    if (visible.length === 0) {
      setActiveWindow(null);
      return;
    }
    visible.sort((a,b) => b.z - a.z);
    bringToFront(visible[0].id);
  }

  function createWindow(opts) {
    const id = 'w' + Date.now() + '-' + Math.random().toString(36).slice(2,7);
    const w = {
      id,
      title: opts.title || 'Window',
      icon: opts.icon || 'folder',
      x: opts.x != null ? opts.x : 80 + (state.windows.length % 10) * 28,
      y: opts.y != null ? opts.y : 40 + (state.windows.length % 10) * 24,
      width: opts.width || 420,
      height: opts.height || 320,
      minWidth: opts.minWidth || 260,
      minHeight: opts.minHeight || 160,
      minimized: false,
      maximized: false,
      restoreRect: null,
      resizable: opts.resizable !== false,
      noMargin: !!opts.noMargin,
      menuBar: opts.menuBar || null,
      statusBar: opts.statusBar || null,
      onClose: opts.onClose || null,
      onFocus: opts.onFocus || null,
      isPinball: !!opts.isPinball,
      zoomable: !!opts.zoomable,
      z: ++state.zCounter
    };
    state.windows.push(w);

    const el = document.createElement('div');
    el.className = 'xp-window active';
    el.id = 'win-' + id;
    el.style.left = w.x + 'px';
    el.style.top = w.y + 'px';
    el.style.width = w.width + 'px';
    el.style.height = w.height + 'px';
    el.style.zIndex = String(w.z);
    el.tabIndex = -1;

    const menuHtml = w.menuBar ? `<div class="win-menubar">${w.menuBar.map(m => `<span class="win-menu-item">${escapeHtml(m)}</span>`).join('')}</div>` : '';
    const statusHtml = w.statusBar ? `<div class="win-statusbar">${escapeHtml(w.statusBar)}</div>` : '';
    const resizeHtml = w.resizable ? `
      <div class="resize-handle resize-n" data-dir="n"></div>
      <div class="resize-handle resize-s" data-dir="s"></div>
      <div class="resize-handle resize-e" data-dir="e"></div>
      <div class="resize-handle resize-w" data-dir="w"></div>
      <div class="resize-handle resize-ne" data-dir="ne"></div>
      <div class="resize-handle resize-nw" data-dir="nw"></div>
      <div class="resize-handle resize-se" data-dir="se"></div>
      <div class="resize-handle resize-sw" data-dir="sw"></div>` : '';

    el.innerHTML = `
      <div class="win-titlebar">
        <span class="win-title-icon">${icon(w.icon)}</span>
        <span class="win-title">${escapeHtml(w.title)}</span>
        <div class="win-controls">
          <button class="win-btn win-btn-min" aria-label="Minimize" title="Minimize">
            <svg viewBox="0 0 13 13"><rect x="2" y="8" width="7" height="2" fill="#fff"/></svg>
          </button>
          <button class="win-btn win-btn-max" aria-label="Maximize" title="Maximize">
            <svg viewBox="0 0 13 13"><rect x="2" y="2" width="9" height="9" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="2" y="2" width="9" height="2.5" fill="#fff"/></svg>
          </button>
          <button class="win-btn win-btn-zoom" type="button" aria-label="Make fullscreen" title="Make fullscreen"><span class="win-btn-zoom-text">Fullscreen</span></button>
          <button class="win-btn win-btn-close" aria-label="Close" title="Close">
            <svg viewBox="0 0 13 13"><path d="M2.5 2.5 L10.5 10.5 M10.5 2.5 L2.5 10.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>
          </button>
        </div>
      </div>
      <div class="win-body">
        ${menuHtml}
        <div class="win-content ${w.noMargin ? 'no-margin' : ''}" id="win-content-${id}"></div>
        ${statusHtml}
      </div>
      ${resizeHtml}
    `;

    windowsLayer.appendChild(el);
    if (w.zoomable) el.classList.add('zoomable');
    updateZoomButton(w);

    // Titlebar actions
    const titlebar = el.querySelector('.win-titlebar');
    el.querySelector('.win-btn-min').addEventListener('click', (e) => { e.stopPropagation(); minimizeWindow(id); });
    el.querySelector('.win-btn-max').addEventListener('click', (e) => { e.stopPropagation(); if (w.noMaximize) return; toggleMaximize(id); });
    el.querySelector('.win-btn-zoom').addEventListener('click', (e) => { e.stopPropagation(); toggleMaximize(id); });
    el.querySelector('.win-btn-close').addEventListener('click', (e) => { e.stopPropagation(); closeWindow(id); });
    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.win-controls')) return;
      if (w.noMaximize) return;
      toggleMaximize(id);
    });

    // Focus on mouse/touch press
    el.addEventListener('mousedown', () => bringToFront(id));
    el.addEventListener('pointerdown', () => bringToFront(id));

    setupDrag(el, id, titlebar);
    if (w.resizable) setupResize(el, id);

    // Taskbar button
    createTaskButton(w);

    bringToFront(id);
    return { id, el, content: el.querySelector('#win-content-' + id) };
  }

  function createTaskButton(w) {
    const btn = document.createElement('button');
    btn.className = 'taskbar-task active';
    btn.id = 'task-' + w.id;
    btn.innerHTML = `<span class="taskbar-task-icon">${icon(w.icon)}</span><span class="taskbar-task-label">${escapeHtml(w.title)}</span>`;
    btn.addEventListener('click', () => {
      const win = getWindow(w.id);
      if (!win) return;
      if (win.minimized) {
        restoreWindow(w.id);
        setTimeout(() => { if (win.onFocus) win.onFocus(); }, 50);
      } else if (state.activeWindowId === w.id) {
        minimizeWindow(w.id);
      } else {
        bringToFront(w.id);
      }
    });
    taskbarTasks.appendChild(btn);
  }

  function minimizeWindow(id) {
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el) return;
    w.minimized = true;
    el.classList.add('minimized');
    if (w.isMinesweeper) {
      const f = document.getElementById('minesweeper-iframe-' + id);
      try { f && f.contentWindow.postMessage({ type: 'winmine-syscommand', sc: 0xF020 }, '*'); } catch (e) {}
    }
    const taskBtn = document.getElementById('task-' + id);
    if (taskBtn) taskBtn.classList.remove('active');
    if (state.activeWindowId === id) focusTopWindow();
  }

  function restoreWindow(id) {
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el) return;
    w.minimized = false;
    el.classList.remove('minimized');
    if (w.isMinesweeper) {
      const f = document.getElementById('minesweeper-iframe-' + id);
      try { f && f.contentWindow.postMessage({ type: 'winmine-syscommand', sc: 0xF120 }, '*'); } catch (e) {}
    }
    bringToFront(id);
  }

  function updateZoomButton(w) {
    const el = getWindowEl(w.id);
    const btn = el && el.querySelector('.win-btn-zoom');
    if (!btn) return;
    const label = w.maximized ? 'Restore' : 'Fullscreen';
    const tip = w.maximized ? 'Restore window size' : 'Make window fullscreen';
    const text = btn.querySelector('.win-btn-zoom-text');
    if (text) text.textContent = label;
    btn.setAttribute('aria-label', tip);
    btn.title = tip;
    btn.classList.toggle('is-full', !!w.maximized);
  }

  // A restored game window must fit a phone screen: the old native window sizes
  // (or the 600x440 pinball table) hang off a 390px display. Keep the restored
  // geometry ready so leaving fullscreen always lands somewhere usable.
  function fitGameWindow(w) {
    const el = getWindowEl(w.id);
    if (!w || !el) return;
    const bounds = desktop.getBoundingClientRect();
    if (w.isMinesweeper) {
      const cw = Math.max(168, Math.min(320, bounds.width - 24));
      const ch = Math.max(211, Math.min(430, bounds.height - 130));
      setWindowContentSize(w.id, cw, ch);
    } else {
      w.width = Math.max(w.minWidth, Math.min(360, bounds.width - 24));
      w.height = Math.max(w.minHeight, Math.min(560, bounds.height - 60));
      el.style.width = w.width + 'px';
      el.style.height = w.height + 'px';
    }
    w.x = Math.max(0, Math.floor((bounds.width - w.width) / 2));
    w.y = Math.max(0, Math.floor((bounds.height - w.height) / 2));
    el.style.left = w.x + 'px';
    el.style.top = w.y + 'px';
    if (w.onResize) w.onResize();
  }

  function toggleMaximize(id) {
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el) return;
    if (!w.maximized) {
      w.restoreRect = { x: w.x, y: w.y, width: w.width, height: w.height };
      const bounds = desktop.getBoundingClientRect();
      w.x = 0; w.y = 0; w.width = bounds.width; w.height = bounds.height;
      el.style.left = '0px';
      el.style.top = '0px';
      el.style.width = bounds.width + 'px';
      el.style.height = bounds.height + 'px';
      el.classList.add('maximized');
      w.maximized = true;
    } else {
      const r = w.restoreRect || { x: 80, y: 40, width: 420, height: 320 };
      w.x = r.x; w.y = r.y; w.width = r.width; w.height = r.height;
      el.style.left = w.x + 'px';
      el.style.top = w.y + 'px';
      el.style.width = w.width + 'px';
      el.style.height = w.height + 'px';
      el.classList.remove('maximized');
      w.maximized = false;
    }
    updateZoomButton(w);
    if (w.onResize) w.onResize();
    bringToFront(id);
  }

  function closeWindow(id) {
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el) return;
    if (w.onClose) w.onClose();
    if (w.isMinesweeper) {
      // Keep the (hidden) iframe alive briefly so the game can process SC_CLOSE and save.
      el.style.display = 'none';
      setTimeout(() => el.remove(), 400);
    } else {
      el.remove();
    }
    const taskBtn = document.getElementById('task-' + id);
    if (taskBtn) taskBtn.remove();
    state.windows = state.windows.filter(x => x.id !== id);
    if (state.pinballWindowId === id) state.pinballWindowId = null;
    if (state.activeWindowId === id) focusTopWindow();
  }

  function setWindowContentSize(id, contentW, contentH) {
    // Adjust window outer size so content area is exactly contentW x contentH
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el) return;
    const body = el.querySelector('.win-body');
    const content = el.querySelector('.win-content');
    const titlebar = el.querySelector('.win-titlebar');
    // compute chrome
    const titleH = titlebar.offsetHeight;
    const bodyStyle = getComputedStyle(body);
    const borderV = (parseFloat(bodyStyle.borderTopWidth) || 0) + (parseFloat(bodyStyle.borderBottomWidth) || 0);
    const borderH = (parseFloat(bodyStyle.borderLeftWidth) || 0) + (parseFloat(bodyStyle.borderRightWidth) || 0);
    let extraV = borderV;
    let extraH = borderH;
    // menu/status bars
    const menubar = el.querySelector('.win-menubar');
    const statusbar = el.querySelector('.win-statusbar');
    if (menubar) extraV += menubar.offsetHeight;
    if (statusbar) extraV += statusbar.offsetHeight;
    // content margins
    const cs = getComputedStyle(content);
    extraV += (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
    extraH += (parseFloat(cs.marginLeft) || 0) + (parseFloat(cs.marginRight) || 0);
    // window padding/borders
    const wStyle = getComputedStyle(el);
    extraH += (parseFloat(wStyle.paddingLeft) || 0) + (parseFloat(wStyle.paddingRight) || 0);
    extraV += (parseFloat(wStyle.paddingTop) || 0) + (parseFloat(wStyle.paddingBottom) || 0);
    const totalW = contentW + extraH;
    const totalH = contentH + extraV + titleH;
    w.width = totalW;
    w.height = totalH;
    el.style.width = totalW + 'px';
    el.style.height = totalH + 'px';
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ---------- Drag (mouse, pen and finger) ----------
  function setupDrag(el, id, handle) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (e.target.closest('.win-controls')) return;
      const w = getWindow(id);
      if (!w || w.maximized) return;
      bringToFront(id);
      const pointerId = e.pointerId;
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = w.x;
      const origY = w.y;

      function onMove(ev) {
        if (ev.pointerId !== pointerId) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const bounds = desktop.getBoundingClientRect();
        let nx = origX + dx;
        let ny = origY + dy;
        if (isTouchLayout()) {
          // On a phone the whole restored window, not just part of it, stays visible.
          nx = Math.max(0, Math.min(bounds.width - w.width, nx));
          ny = Math.max(0, Math.min(bounds.height - w.height, ny));
        } else {
          // Desktop: keep at least 80px visible horizontally and the titlebar on screen.
          const maxX = bounds.width - 80;
          const minX = -(w.width - 80);
          const maxY = bounds.height - 40;
          nx = Math.max(minX, Math.min(maxX, nx));
          ny = Math.max(0, Math.min(maxY, ny));
        }
        w.x = nx; w.y = ny;
        el.style.left = nx + 'px';
        el.style.top = ny + 'px';
      }
      function onUp(ev) {
        if (ev.pointerId !== pointerId) return;
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
        try { handle.releasePointerCapture(pointerId); } catch (err) {}
        document.body.style.cursor = '';
      }
      try { handle.setPointerCapture(pointerId); } catch (err) {}
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
      document.body.style.cursor = 'move';
      e.preventDefault();
    });
  }

  // ---------- Resize (mouse, pen and finger) ----------
  function setupResize(el, id) {
    el.querySelectorAll('.resize-handle').forEach(handle => {
      handle.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const w = getWindow(id);
        if (!w || w.maximized) return;
        e.stopPropagation();
        e.preventDefault();
        bringToFront(id);
        const pointerId = e.pointerId;
        const dir = handle.dataset.dir;
        const startX = e.clientX;
        const startY = e.clientY;
        const orig = { x: w.x, y: w.y, width: w.width, height: w.height };
        const bounds = desktop.getBoundingClientRect();

        function onMove(ev) {
          if (ev.pointerId !== pointerId) return;
          let dx = ev.clientX - startX;
          let dy = ev.clientY - startY;
          let nx = orig.x, ny = orig.y, nw = orig.width, nh = orig.height;
          if (dir.includes('e')) nw = Math.max(w.minWidth, orig.width + dx);
          if (dir.includes('s')) nh = Math.max(w.minHeight, orig.height + dy);
          if (dir.includes('w')) {
            nw = Math.max(w.minWidth, orig.width - dx);
            nx = orig.x + (orig.width - nw);
          }
          if (dir.includes('n')) {
            nh = Math.max(w.minHeight, orig.height - dy);
            ny = orig.y + (orig.height - nh);
            if (ny < 0) { nh = nh + ny; ny = 0; }
          }
          // constrain to desktop
          if (nx < 0) { nw += nx; nx = 0; }
          if (ny < 0) { nh += ny; ny = 0; }
          if (nx + nw > bounds.width) nw = bounds.width - nx;
          if (ny + nh > bounds.height) nh = bounds.height - ny;
          nw = Math.max(w.minWidth, nw);
          nh = Math.max(w.minHeight, nh);
          w.x = nx; w.y = ny; w.width = nw; w.height = nh;
          el.style.left = nx + 'px';
          el.style.top = ny + 'px';
          el.style.width = nw + 'px';
          el.style.height = nh + 'px';
          if (w.onResize) w.onResize();
        }
        function onUp(ev) {
          if (ev.pointerId !== pointerId) return;
          handle.removeEventListener('pointermove', onMove);
          handle.removeEventListener('pointerup', onUp);
          handle.removeEventListener('pointercancel', onUp);
          try { handle.releasePointerCapture(pointerId); } catch (err) {}
          document.body.style.cursor = '';
        }
        try { handle.setPointerCapture(pointerId); } catch (err) {}
        handle.addEventListener('pointermove', onMove);
        handle.addEventListener('pointerup', onUp);
        handle.addEventListener('pointercancel', onUp);
        document.body.style.cursor = getComputedStyle(handle).cursor;
        e.preventDefault();
      });
    });
  }

  // ---------- Window content builders ----------
  function openPlaceholderWindow(title, iconName, heading, message) {
    const { content } = createWindow({
      title,
      icon: iconName,
      width: 420,
      height: 300,
      x: 140 + Math.random() * 60,
      y: 80 + Math.random() * 40,
      statusBar: 'Ready'
    });
    content.innerHTML = `
      <div class="placeholder-content">
        <div class="placeholder-icon-row">
          ${icon(iconName)}
          <div>
            <h2>${escapeHtml(heading)}</h2>
            <p>${escapeHtml(message)}</p>
          </div>
        </div>
        <p style="color:#555;font-size:11px;">This is a static recreation of the Windows XP desktop for demonstration purposes.</p>
      </div>
    `;
  }

  function openMyComputer() {
    const existing = state.windows.find(w => w.title === 'My Computer' && !w.isPinball);
    if (existing) { if (existing.minimized) restoreWindow(existing.id); else bringToFront(existing.id); return; }
    const { content } = createWindow({
      title: 'My Computer',
      icon: 'mycomputer',
      width: 520,
      height: 360,
      x: 120,
      y: 70,
      menuBar: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
      statusBar: '3 object(s)'
    });
    content.innerHTML = `
      <div class="placeholder-content">
        <div class="placeholder-icon-row">
          ${icon('mycomputer')}
          <div>
            <h2>My Computer</h2>
            <p>View information about your computer and access local drives.</p>
          </div>
        </div>
        <div style="display:flex; gap:24px; padding:10px 4px; flex-wrap:wrap;">
          <div style="text-align:center; width:90px;">
            <div style="width:32px;height:32px;margin:0 auto 6px;">${icon('folder')}</div>
            <div style="font-size:11px;">Local Disk (C:)</div>
          </div>
          <div style="text-align:center; width:90px;">
            <div style="width:32px;height:32px;margin:0 auto 6px;">${icon('controlpanel')}</div>
            <div style="font-size:11px;">Control Panel</div>
          </div>
          <div style="text-align:center; width:90px;">
            <div style="width:32px;height:32px;margin:0 auto 6px;">${icon('mydocuments')}</div>
            <div style="font-size:11px;">Shared Documents</div>
          </div>
        </div>
      </div>`;
  }

  function openMyDocuments() {
    const existing = state.windows.find(w => w.title === 'My Documents' && !w.isPinball);
    if (existing) { if (existing.minimized) restoreWindow(existing.id); else bringToFront(existing.id); return; }
    const { content } = createWindow({
      title: 'My Documents',
      icon: 'mydocuments',
      width: 500,
      height: 340,
      x: 150,
      y: 90,
      menuBar: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
      statusBar: '0 object(s)'
    });
    content.innerHTML = `
      <div class="placeholder-content">
        <div class="placeholder-icon-row">
          ${icon('mydocuments')}
          <div>
            <h2>My Documents</h2>
            <p>This folder is empty.</p>
          </div>
        </div>
        <p style="color:#666; font-size:11px;">Store your documents, pictures, and other files here.</p>
      </div>`;
  }

  function openRecycleBin() {
    const existing = state.windows.find(w => w.title === 'Recycle Bin' && !w.isPinball);
    if (existing) { if (existing.minimized) restoreWindow(existing.id); else bringToFront(existing.id); return; }
    const { content } = createWindow({
      title: 'Recycle Bin',
      icon: 'recyclebin',
      width: 460,
      height: 320,
      x: 170,
      y: 110,
      menuBar: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
      statusBar: '0 object(s)'
    });
    content.innerHTML = `
      <div class="placeholder-content">
        <div class="placeholder-icon-row">
          ${icon('recyclebin')}
          <div>
            <h2>Recycle Bin</h2>
            <p>The Recycle Bin is empty.</p>
          </div>
        </div>
        <p style="color:#666; font-size:11px;">Deleted items will appear here.</p>
      </div>`;
  }

  function openIE() {
    const existing = state.windows.find(w => w.title === 'Internet Explorer' && !w.isPinball);
    if (existing) { if (existing.minimized) restoreWindow(existing.id); else bringToFront(existing.id); return; }
    const { content } = createWindow({
      title: 'Internet Explorer',
      icon: 'ie',
      width: 620,
      height: 420,
      x: 110,
      y: 60,
      menuBar: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'],
      statusBar: 'Done'
    });
    content.innerHTML = `
      <div style="background:#f1f1f1; border-bottom:1px solid #c8c8c8; padding:4px 8px; display:flex; align-items:center; gap:6px; font-size:11px;">
        <span style="color:#444;">Address</span>
        <div style="flex:1; background:#fff; border:1px solid #7f9db9; padding:2px 6px; color:#000;">http://www.msn.com/</div>
        <span style="color:#444;">Go</span>
      </div>
      <div class="placeholder-content" style="background:#fff;">
        <div class="placeholder-icon-row">
          ${icon('ie')}
          <div>
            <h2>Internet Explorer</h2>
            <p>This is a static demo desktop. External browsing is not enabled in this window.</p>
          </div>
        </div>
        <p>You can still enjoy <strong>3D Pinball for Windows - Space Cadet</strong> from the desktop icon or Start menu.</p>
      </div>`;
  }

  function openControlPanel() {
    openPlaceholderWindow('Control Panel', 'controlpanel', 'Control Panel',
      'Control Panel is not available in this demo.');
  }

  function openMinesweeper() {
    // Windows XP Minesweeper: the original winmine sources compiled to WebAssembly,
    // running in an iframe inside a fixed-size XP window (original has no resize/maximize).
    if (state.minesweeperWindowId) {
      const existing = getWindow(state.minesweeperWindowId);
      if (existing) {
        if (existing.minimized) restoreWindow(existing.id);
        else bringToFront(existing.id);
        return;
      }
      state.minesweeperWindowId = null;
    }
    const touch = isTouchLayout();
    const win = createWindow({
      title: 'Minesweeper',
      icon: 'minesweeper',
      width: 186,
      height: 272,
      x: 200,
      y: 60,
      // Original XP has a fixed window; phones get a resizable one so the board
      // can be shrunk to fit and scaled with the window.
      resizable: touch,
      minWidth: touch ? 280 : 260,
      minHeight: touch ? 260 : 160,
      noMargin: true,
      zoomable: true
    });
    state.minesweeperWindowId = win.id;
    const w = getWindow(win.id);
    w.isMinesweeper = true;
    w.noMaximize = true;
    // Original XP Minesweeper has minimize and close only on desktop. On a phone
    // the labelled zoom button in the title bar replaces that disabled caption button.
    const maxBtn = win.el.querySelector('.win-btn-max');
    if (!touch && maxBtn) { maxBtn.disabled = true; maxBtn.classList.add('win-btn-disabled'); maxBtn.title = ''; }
    win.el.classList.add('minesweeper-window');

    const iframe = document.createElement('iframe');
    iframe.src = 'minesweeper/index.html';
    iframe.title = 'Minesweeper';
    iframe.id = 'minesweeper-iframe-' + win.id;
    iframe.className = 'minesweeper-iframe';
    iframe.setAttribute('scrolling', 'no');
    win.content.appendChild(iframe);

    const applySize = (cw, ch, menu, touchPage) => {
      w.msClient = { cw, ch, menu };
      if (touch || touchPage) return;
      if (w.maximized) return;
      setWindowContentSize(win.id, cw, ch + (menu ? 19 : 0));
      const bounds = desktop.getBoundingClientRect();
      if (w.x + w.width > bounds.width) { w.x = Math.max(0, bounds.width - w.width); win.el.style.left = w.x + 'px'; }
      if (w.y + w.height > bounds.height) { w.y = Math.max(0, bounds.height - w.height); win.el.style.top = w.y + 'px'; }
    };
    w.msApplySize = applySize;

    const post = (msg) => { try { iframe.contentWindow.postMessage(msg, '*'); } catch (e) {} };
    w.onResize = () => post({ type: 'winmine-relayout' });
    w.onClose = () => {
      if (state.minesweeperWindowId === win.id) state.minesweeperWindowId = null;
      // Tell the game it is closing (SC_CLOSE) so the original code saves its
      // preferences and best times, as it does when the real window is closed.
      post({ type: 'winmine-close' });
    };

    iframe.addEventListener('load', () => {
      try {
        const idoc = iframe.contentDocument;
        if (idoc) idoc.addEventListener('mousedown', () => bringToFront(win.id), true);
        if (idoc) idoc.addEventListener('touchstart', () => bringToFront(win.id), true);
      } catch (e) {}
      try { iframe.contentWindow.focus(); } catch (e) {}
    });
    w.onFocus = () => { try { iframe.contentWindow.focus(); } catch (e) {} };

    if (touch) {
      fitGameWindow(w);
      toggleMaximize(win.id);
    } else {
      applySize(168, 211, true, false);
    }
  }

  // Messages from the Minesweeper iframe
  window.addEventListener('message', (e) => {
    const d = e.data || {};
    if (!d || typeof d.type !== 'string' || d.type.indexOf('winmine-') !== 0) return;
    const w = state.windows.find(x => {
      if (!x.isMinesweeper) return false;
      const f = document.getElementById('minesweeper-iframe-' + x.id);
      return f && f.contentWindow === e.source;
    });
    if (!w) return;
    if (d.type === 'winmine-size' && w.msApplySize) w.msApplySize(d.w, d.h, d.menu, d.touch);
    if (d.type === 'winmine-exit') closeWindow(w.id);
    if (d.type === 'winmine-popup') setMinesweeperPopout(w, !!d.open);
  });

  // While a Minesweeper menu or dialog is open, let it extend past the game window
  // like the real Windows popups: enlarge the iframe around the window.
  function setMinesweeperPopout(w, open) {
    const el = getWindowEl(w.id);
    const f = document.getElementById('minesweeper-iframe-' + w.id);
    if (!el || !f) return;
    const reply = (msg) => { try { f.contentWindow.postMessage(msg, '*'); } catch (e) {} };
    if (!open || w.maximized || isTouchLayout()) {
      el.classList.remove('ms-popout');
      f.classList.remove('ms-popout');
      f.style.left = f.style.top = f.style.width = f.style.height = '';
      reply({ type: 'winmine-popoffset', l: 0, t: 0, w: 0, h: 0 });
      return;
    }
    const PAD = 240;
    const cw = f.clientWidth, ch = f.clientHeight;
    el.classList.add('ms-popout');
    f.classList.add('ms-popout');
    f.style.left = -PAD + 'px';
    f.style.top = -PAD + 'px';
    f.style.width = (cw + 2 * PAD) + 'px';
    f.style.height = (ch + 2 * PAD) + 'px';
    reply({ type: 'winmine-popoffset', l: PAD, t: PAD, w: cw, h: ch });
  }

  function showSystemDialog(title, message, action) {
    const { content, id } = createWindow({
      title,
      icon: 'info',
      width: 380,
      height: 170,
      x: 260,
      y: 180,
      resizable: false
    });
    content.innerHTML = `
      <div class="xp-dialog">
        <div class="xp-dialog-row">
          <div class="xp-dialog-icon">${icon('info')}</div>
          <div class="xp-dialog-text">${escapeHtml(message)}</div>
        </div>
        <div class="xp-dialog-actions">
          <button class="xp-btn default" id="dlg-ok-${id}">OK</button>
          <button class="xp-btn" id="dlg-cancel-${id}">Cancel</button>
        </div>
      </div>`;
    content.querySelector('#dlg-ok-' + id).addEventListener('click', () => {
      closeWindow(id);
      if (action === 'logoff' || action === 'shutdown') {
        // Show boot screen again as a harmless effect
        const boot = document.getElementById('boot-screen');
        boot.style.display = 'flex';
        // force reflow
        void boot.offsetHeight;
        boot.classList.remove('fade-out');
        state.bootDone = false;
        setTimeout(finishBoot, 1800);
      }
    });
    content.querySelector('#dlg-cancel-' + id).addEventListener('click', () => closeWindow(id));
    setTimeout(() => {
      const ok = content.querySelector('#dlg-ok-' + id);
      if (ok) ok.focus();
    }, 0);
  }

  // ---------- Pinball Integration ----------
  function openPinball() {
    // Only one instance
    if (state.pinballWindowId) {
      const existing = getWindow(state.pinballWindowId);
      if (existing) {
        if (existing.minimized) restoreWindow(existing.id);
        else { bringToFront(existing.id); focusPinball(existing.id); }
        return;
      }
      state.pinballWindowId = null;
    }

    const win = createWindow({
      title: '3D Pinball for Windows - Space Cadet',
      icon: 'pinball',
      width: 640, // temporary, will be adjusted
      height: 520,
      x: 90,
      y: 30,
      minWidth: 300,
      minHeight: isTouchLayout() ? 280 : 200,
      resizable: true,
      noMargin: true,
      isPinball: true,
      zoomable: true
    });
    state.pinballWindowId = win.id;
    const w = getWindow(win.id);

    // Build host and iframe
    const host = document.createElement('div');
    host.className = 'pinball-host';
    host.id = 'pinball-host-' + win.id;
    const iframe = document.createElement('iframe');
    iframe.src = 'pinball/index.html';
    iframe.title = '3D Pinball for Windows - Space Cadet';
    iframe.id = 'pinball-iframe-' + win.id;
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('allow', 'autoplay; fullscreen');
    iframe.tabIndex = 0;
    host.appendChild(iframe);
    const shell = buildPinballShell(win.id, host, iframe);
    win.content.appendChild(shell);

    // Size window to exactly fit 600x440 content
    // Use requestAnimationFrame to let layout settle
    requestAnimationFrame(() => {
      setWindowContentSize(win.id, 600, 440);
      // Re-center a bit if offscreen
      const bounds = desktop.getBoundingClientRect();
      if (w.x + w.width > bounds.width) { w.x = Math.max(0, bounds.width - w.width); win.el.style.left = w.x + 'px'; }
      if (w.y + w.height > bounds.height) { w.y = Math.max(0, bounds.height - w.height); win.el.style.top = w.y + 'px'; }
      if (isTouchLayout()) {
        fitGameWindow(w);
        toggleMaximize(win.id);
      }
      applyTouchLayout(win.id);
      applyPinballScale(win.id);
    });

    iframe.addEventListener('load', () => {
      try {
        injectPinballStyles(iframe);
      } catch (e) {
        console.warn('Could not inject pinball styles:', e);
      }
      // Ensure clicks inside iframe bring window to front (same-origin)
      try {
        const idoc = iframe.contentDocument || iframe.contentWindow.document;
        if (idoc) {
          idoc.addEventListener('mousedown', () => bringToFront(win.id), true);
        }
        if (iframe.contentWindow) {
          iframe.contentWindow.addEventListener('focus', () => bringToFront(win.id));
        }
      } catch (e) {}
      focusPinball(win.id);
      // also nudge after a moment (emscripten may refocus)
      setTimeout(() => focusPinball(win.id), 300);
      setTimeout(() => focusPinball(win.id), 1000);
    });

    // Focus management
    host.addEventListener('mousedown', () => {
      bringToFront(win.id);
      focusPinball(win.id);
    });

    w.onFocus = () => focusPinball(win.id);
    w.onResize = () => applyPinballScale(win.id);
    w.onClose = () => {
      // Removing iframe stops the game/audio
      try {
        iframe.src = 'about:blank';
      } catch (e) {}
      iframe.remove();
      if (state.pinballWindowId === win.id) state.pinballWindowId = null;
    };
  }


  // ---------- Touch controls (phones / coarse pointers) ----------
  // Sends the same keyboard inputs the original game reads (winmain.cpp / options.cpp):
  // left flipper Z, right flipper /, plunger Space (held = pull, release = launch), F2 new game, F3 pause.
  const PINBALL_KEYS = {
    left:    { key: 'z',     code: 'KeyZ',   keyCode: 90 },
    right:   { key: '/',     code: 'Slash',  keyCode: 191 },
    plunger: { key: ' ',     code: 'Space',  keyCode: 32 },
    newgame: { key: 'F2',    code: 'F2',     keyCode: 113 },
    pause:   { key: 'F3',    code: 'F3',     keyCode: 114 },
    lnbump:  { key: 'x',     code: 'KeyX',   keyCode: 88 },
    rnbump:  { key: '.',     code: 'Period', keyCode: 190 },
    bump:    { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }
  };

  function isTouchLayout() {
    try {
      if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    } catch (e) {}
    const touch = (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in window;
    return touch && Math.min(window.innerWidth, window.innerHeight) <= 820;
  }

  function sendPinballKey(iframe, type, k) {
    try {
      const win = iframe.contentWindow;
      const doc = iframe.contentDocument || win.document;
      const KE = win.KeyboardEvent || KeyboardEvent;
      const e = new KE(type, { key: k.key, code: k.code, bubbles: true, cancelable: true });
      // keyCode/which are not settable through the constructor in all browsers; SDL reads them.
      try { Object.defineProperty(e, 'keyCode', { get: () => k.keyCode }); } catch (err) {}
      try { Object.defineProperty(e, 'which', { get: () => k.keyCode }); } catch (err) {}
      // SDL registers its keyboard handler on the canvas; events bubble up from there.
      const target = doc.getElementById('canvas') || doc.body;
      target.dispatchEvent(e);
    } catch (err) {}
  }

  function buildPinballShell(id, host, iframe) {
    const shell = document.createElement('div');
    shell.className = 'pinball-shell';
    shell.id = 'pinball-shell-' + id;

    const mkBtn = (action, label, cls, title) =>
      `<button type="button" class="pb-btn ${cls}" data-pb="${action}" title="${title}" aria-label="${title}">${label}</button>`;

    const left = document.createElement('div');
    left.className = 'pinball-pad pinball-pad-left';
    left.innerHTML =
      mkBtn('lnbump', 'Nudge', 'pb-small', 'Nudge left (X)') +
      mkBtn('left', '&#9664; Left<br>Flipper', 'pb-flip pb-flip-left', 'Left flipper (Z)');

    const right = document.createElement('div');
    right.className = 'pinball-pad pinball-pad-right';
    right.innerHTML =
      mkBtn('right', 'Right<br>Flipper &#9654;', 'pb-flip pb-flip-right', 'Right flipper (/)') +
      mkBtn('plunger', 'Plunger<br><small>hold &amp; release</small>', 'pb-plunger', 'Plunger (Space): hold to pull, release to launch') +
      `<div class="pb-row">` +
      mkBtn('newgame', 'New Game', 'pb-small', 'New game (F2)') +
      mkBtn('pause', 'Pause', 'pb-small', 'Pause (F3)') +
      `</div>` +
      mkBtn('rnbump', 'Nudge', 'pb-small', 'Nudge right (.)');

    shell.appendChild(left);
    shell.appendChild(host);
    shell.appendChild(right);

    const held = new Map(); // pointerId -> {action, btn}
    const activeCount = {};
    const down = (action) => {
      activeCount[action] = (activeCount[action] || 0) + 1;
      if (activeCount[action] === 1) sendPinballKey(iframe, 'keydown', PINBALL_KEYS[action]);
    };
    const up = (action) => {
      if (!activeCount[action]) return;
      activeCount[action]--;
      if (activeCount[action] === 0) sendPinballKey(iframe, 'keyup', PINBALL_KEYS[action]);
    };

    shell.querySelectorAll('.pb-btn').forEach(btn => {
      const action = btn.dataset.pb;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        try { btn.setPointerCapture(e.pointerId); } catch (err) {}
        held.set(e.pointerId, { action, btn });
        btn.classList.add('pb-pressed');
        down(action);
      });
      const release = (e) => {
        const h = held.get(e.pointerId);
        if (!h) return;
        held.delete(e.pointerId);
        h.btn.classList.remove('pb-pressed');
        up(h.action);
        e.preventDefault();
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('lostpointercapture', release);
      btn.addEventListener('contextmenu', (e) => e.preventDefault());
      // Keyboard activation (accessibility) for tap-style buttons
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); sendPinballKey(iframe, 'keydown', PINBALL_KEYS[action]); }
      });
      btn.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); sendPinballKey(iframe, 'keyup', PINBALL_KEYS[action]); }
      });
    });
    // Swallow compatibility mouse events so the desktop's click handlers don't steal focus oddly
    shell.querySelectorAll('.pinball-pad').forEach(pad => {
      pad.addEventListener('mousedown', (e) => e.preventDefault());
    });
    return shell;
  }

  function applyTouchLayout(id) {
    const w = getWindow(id);
    const el = getWindowEl(id);
    if (!w || !el || !w.isPinball) return;
    el.classList.toggle('pinball-touch-mode', isTouchLayout());
  }

  function injectPinballStyles(iframe) {
    const doc = iframe.contentDocument || (iframe.contentWindow && iframe.contentWindow.document);
    if (!doc) return;
    const style = doc.createElement('style');
    style.id = 'xp-host-overrides';
    style.textContent = `
      /* Hide the game's own HTML titlebar to avoid double chrome */
      .titlebar { display: none !important; }
      /* Remove the outer window border/padding from the emscripten page */
      html, body {
        margin: 0 !important;
        padding: 0 !important;
        background: #000 !important;
        overflow: hidden !important;
        text-align: left !important;
        height: 100% !important;
      }
      .window {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
        margin: 0 !important;
        display: block !important;
        background: #000 !important;
      }
      .window.active { border: none !important; }
      /* Keep canvas at native size, aligned top-left; do not force display to avoid breaking emscripten load */
      #canvas, canvas.emscripten {
        margin: 0 !important;
        position: relative !important;
        left: 0 !important;
        top: 0 !important;
      }
      #status { margin: 20px !important; color: #ccc; }
      .emscripten { margin: 0; }
    `;
    doc.head.appendChild(style);
    // Also ensure body doesn't center
    doc.body.style.margin = '0';
    doc.body.style.padding = '0';
    doc.body.style.background = '#000';
    doc.body.style.textAlign = 'left';
    doc.body.style.overflow = 'hidden';
  }

  function focusPinball(windowId) {
    const id = windowId || state.pinballWindowId;
    if (!id) return;
    const iframe = document.getElementById('pinball-iframe-' + id);
    if (!iframe) return;
    if (desktop.scrollTop || desktop.scrollLeft) { desktop.scrollTop = 0; desktop.scrollLeft = 0; }
    try {
      iframe.focus();
      if (iframe.contentWindow) {
        iframe.contentWindow.focus();
        const doc = iframe.contentDocument || iframe.contentWindow.document;
        if (doc) {
          const canvas = doc.getElementById('canvas');
          if (canvas) {
            canvas.focus();
          } else {
            // Canvas might be hidden during loading; focus body
            doc.body && doc.body.focus && doc.body.focus();
          }
        }
      }
    } catch (e) {
      // ignore cross-origin issues (should not happen, same-origin)
    }
  }

  function applyPinballScale(windowId) {
    const w = getWindow(windowId);
    const el = getWindowEl(windowId);
    if (!w || !el) return;
    const host = document.getElementById('pinball-host-' + windowId);
    const iframe = document.getElementById('pinball-iframe-' + windowId);
    if (!host || !iframe) return;

    const hostW = host.clientWidth;
    const hostH = host.clientHeight;
    const baseW = 600;
    const baseH = 440;

    if (hostW <= 0 || hostH <= 0) return;

    // When maximized or when window is larger than native, scale proportionally.
    // When at native-ish size, use 1:1.
    const scale = Math.min(hostW / baseW, hostH / baseH);
    // Use exact scale (including > 1 when maximized) but never blur by fractional transform in a bad way;
    // CSS transform is fine.
    const useScale = scale;
    const scaledW = baseW * useScale;
    const scaledH = baseH * useScale;
    const offsetX = Math.floor((hostW - scaledW) / 2);
    const offsetY = Math.floor((hostH - scaledH) / 2);

    iframe.style.width = baseW + 'px';
    iframe.style.height = baseH + 'px';
    iframe.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${useScale})`;
    iframe.style.transformOrigin = 'top left';
    // when 1:1 and no offset, keep it crisp
    if (Math.abs(useScale - 1) < 0.01 && offsetX === 0 && offsetY === 0) {
      iframe.style.transform = 'none';
    }
  }

  // ---------- Desktop icon wiring ----------
  function setupDesktopIcons() {
    const icons = Array.from(document.querySelectorAll('.desktop-icon'));
    let lastClickTime = 0;
    let lastClickIcon = null;

    function clearSelection() {
      icons.forEach(i => i.classList.remove('selected'));
    }

    icons.forEach(btn => {
      btn.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        clearSelection();
        btn.classList.add('selected');
        btn.focus();
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const now = Date.now();
        const name = btn.dataset.icon;
        // double click detection
        if (lastClickIcon === name && (now - lastClickTime) < 450) {
          openIcon(name);
          lastClickTime = 0;
          lastClickIcon = null;
        } else {
          lastClickTime = now;
          lastClickIcon = name;
        }
      });

      btn.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openIcon(btn.dataset.icon);
      });

      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          openIcon(btn.dataset.icon);
        }
      });

    });

    // Single-tap open for touch
    icons.forEach(btn => {
      let lastTouch = 0;
      btn.addEventListener('touchend', (e) => {
        const now = Date.now();
        // debounce ghost clicks
        if (now - lastTouch < 700) return;
        lastTouch = now;
        e.preventDefault(); // prevent synthetic click/dblclick
        clearSelection();
        btn.classList.add('selected');
        openIcon(btn.dataset.icon);
      }, { passive: false });
    });

    // clicking desktop clears selection
    desktop.addEventListener('mousedown', (e) => {
      if (e.target === desktop || e.target === windowsLayer) {
        clearSelection();
      }
    });
  }

  function openIcon(name) {
    closeStartMenu();
    switch (name) {
      case 'mycomputer': openMyComputer(); break;
      case 'mydocuments': openMyDocuments(); break;
      case 'recyclebin': openRecycleBin(); break;
      case 'ie': openIE(); break;
      case 'pinball': openPinball(); break;
      case 'minesweeper': openMinesweeper(); break;
      default: break;
    }
  }

  // ---------- Start menu wiring ----------
  function setupStartMenu() {
    startButton.addEventListener('mousedown', (e) => {
      e.stopPropagation();
    });
    startButton.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleStartMenu();
    });

    // Close start menu when clicking elsewhere
    document.addEventListener('mousedown', (e) => {
      if (!startMenu.classList.contains('open')) return;
      if (startMenu.contains(e.target) || startButton.contains(e.target)) return;
      closeStartMenu();
    });

    // All Programs toggle (hover + click)
    allProgramsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      allProgramsMenu.classList.toggle('open');
    });
    allProgramsBtn.addEventListener('mouseenter', () => {
      allProgramsMenu.classList.add('open');
    });
    const apWrap = allProgramsBtn.closest('.start-all-programs-wrap');
    if (apWrap) {
      apWrap.addEventListener('mouseleave', () => {
        // keep open if user moved into submenu; small delay to allow crossing gap
        setTimeout(() => {
          if (!apWrap.matches(':hover') && !allProgramsMenu.matches(':hover')) {
            // don't force close; hover CSS handles; but keep state consistent
          }
        }, 150);
      });
    }

    // Games flyout: open on click/touch too
    const gamesItem = document.getElementById('ap-games');
    if (gamesItem) {
      gamesItem.addEventListener('click', (e) => {
        if (e.target.closest('[data-action]')) return;
        e.stopPropagation();
        gamesItem.classList.toggle('sub-open');
      });
      gamesItem.addEventListener('mouseenter', () => gamesItem.classList.add('sub-open'));
      gamesItem.addEventListener('mouseleave', () => gamesItem.classList.remove('sub-open'));
    }

    // Actions
    startMenu.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.action;
      handleAction(action);
    });

    // Keyboard: Escape closes
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (startMenu.classList.contains('open')) {
          closeStartMenu();
          startButton.focus();
        }
      }
    });
  }

  function handleAction(action) {
    closeStartMenu();
    switch (action) {
      case 'open-pinball': openPinball(); break;
      case 'open-ie': openIE(); break;
      case 'open-mydocuments': openMyDocuments(); break;
      case 'open-mycomputer': openMyComputer(); break;
      case 'open-controlpanel': openControlPanel(); break;
      case 'open-minesweeper': openMinesweeper(); break;
      case 'logoff':
        showSystemDialog('Log Off Windows', 'Do you want to log off?', 'logoff');
        break;
      case 'shutdown':
        showSystemDialog('Turn Off Computer', 'Do you want to turn off the computer?', 'shutdown');
        break;
      default: break;
    }
  }

  // ---------- Keyboard handling ----------
  function setupKeyboard() {
    // Prevent desktop from swallowing game keys when pinball is active.
    // The iframe will naturally receive keys when focused. We just need to make
    // sure our desktop doesn't do weird things and that Space/arrows don't scroll.
    document.addEventListener('keydown', (e) => {
      const activePinball = isPinballActive();
      const keys = [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (keys.includes(e.key)) {
        const tag = (document.activeElement && document.activeElement.tagName) || '';
        // When pinball is active, prevent page scrolling/handling so keys reach the iframe/game.
        if (activePinball && tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
        // Also prevent space from scrolling page when focus is on desktop/body.
        if (!activePinball && (document.activeElement === document.body || document.activeElement === desktop) && e.key === ' ') {
          e.preventDefault();
        }
      }
    }, { passive: false });

    // When user clicks anywhere on the pinball window, refocus iframe.
    document.addEventListener('mousedown', (e) => {
      if (!state.pinballWindowId) return;
      const winEl = getWindowEl(state.pinballWindowId);
      if (winEl && winEl.contains(e.target)) {
        // Defer to let focus settle, then force iframe focus
        setTimeout(() => focusPinball(state.pinballWindowId), 0);
      }
    });
  }

  function isPinballActive() {
    if (!state.pinballWindowId) return false;
    const w = getWindow(state.pinballWindowId);
    if (!w || w.minimized) return false;
    return state.activeWindowId === state.pinballWindowId;
  }

  // ---------- Icon placement ----------
  function placeIcons() {
    placeIcon('icon-mycomputer', 'mycomputer');
    placeIcon('icon-mydocuments', 'mydocuments');
    placeIcon('icon-recyclebin', 'recyclebin');
    placeIcon('icon-ie', 'ie');
    placeIcon('icon-pinball', 'pinball');
    placeIcon('icon-minesweeper', 'minesweeper');

    // start menu icons
    placeIcon('sm-ie', 'ie');
    placeIcon('sm-pinball', 'pinball');
    placeIcon('smr-docs', 'mydocuments');
    placeIcon('smr-comp', 'mycomputer');
    placeIcon('smr-cp', 'controlpanel');
    placeIcon('ap-games-icon', 'folder');
    placeIcon('ap-pinball-icon', 'pinball');
    placeIcon('ap-mine-icon', 'minesweeper');
    placeIcon('ap-ie-icon', 'ie');
    placeIcon('start-user-icon', 'user');
  }

  // ---------- Window focus observer for pinball ----------
  function setupFocusTracking() {
    window.addEventListener('blur', () => {
      // If we left the page entirely, nothing to do.
    });
    window.addEventListener('focus', () => {
      // When returning to page, if pinball is active, refocus it
      if (isPinballActive()) {
        setTimeout(() => focusPinball(state.pinballWindowId), 50);
      }
    });
  }

  // ---------- Prevent context menu on desktop for nicer feel (optional, mild) ----------
  function setupContextMenu() {
    desktop.addEventListener('contextmenu', (e) => {
      // allow default in iframes etc; just prevent on desktop background
      if (e.target.closest('#windows-layer')) return;
      e.preventDefault();
    });
  }

  // ---------- Handle viewport changes ----------
  function updateTouchLayoutClass() {
    const touch = isTouchLayout();
    document.documentElement.classList.toggle('touch-layout', touch);
    return touch;
  }

  function fitMaximizedWindows() {
    const bounds = desktop.getBoundingClientRect();
    state.windows.forEach(w => {
      if (!w.maximized) return;
      const el = getWindowEl(w.id);
      if (!el) return;
      w.x = 0; w.y = 0;
      w.width = bounds.width; w.height = bounds.height;
      el.style.left = '0px'; el.style.top = '0px';
      el.style.width = bounds.width + 'px';
      el.style.height = bounds.height + 'px';
      if (w.onResize) w.onResize();
    });
  }

  function clampRestoredWindows() {
    const bounds = desktop.getBoundingClientRect();
    const touch = isTouchLayout();
    state.windows.forEach(w => {
      if (w.maximized || w.minimized) return;
      const el = getWindowEl(w.id);
      if (!el) return;
      let changed = false;
      let nx = w.x, ny = w.y;
      if (touch) {
        nx = Math.max(0, Math.min(Math.max(0, bounds.width - w.width), nx));
        ny = Math.max(0, Math.min(Math.max(0, bounds.height - w.height), ny));
      } else {
        if (nx + 80 > bounds.width) nx = Math.max(0, bounds.width - 80);
        if (ny + 40 > bounds.height) ny = Math.max(0, bounds.height - 40);
      }
      if (nx !== w.x) { w.x = nx; changed = true; }
      if (ny !== w.y) { w.y = ny; changed = true; }
      if (changed) { el.style.left = w.x + 'px'; el.style.top = w.y + 'px'; }
    });
  }

  function refitGamesForRotation() {
    state.windows.forEach(w => {
      if (w.minimized || w.maximized || !(w.isMinesweeper || w.isPinball)) return;
      fitGameWindow(w);
    });
  }

  function setupGlobalResize() {
    updateTouchLayoutClass();
    const onViewportChange = (evt) => {
      updateTouchLayoutClass();
      if (state.pinballWindowId) applyTouchLayout(state.pinballWindowId);
      // Never change maximized state here: address-bar and visualViewport changes
      // must not undo a user's restore.
      fitMaximizedWindows();
      clampRestoredWindows();
      if (evt && evt.type === 'orientationchange') refitGamesForRotation();
      // Mobile browsers report the new size slightly late after rotation
      setTimeout(() => {
        updateTouchLayoutClass();
        if (state.pinballWindowId) applyTouchLayout(state.pinballWindowId);
        fitMaximizedWindows();
        clampRestoredWindows();
      }, 350);
    };
    window.addEventListener('orientationchange', onViewportChange);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onViewportChange);
    window.addEventListener('resize', () => {
      updateTouchLayoutClass();
      fitMaximizedWindows();
      clampRestoredWindows();
    });
  }

  // ---------- Init ----------
  function init() {
    placeIcons();
    setupBoot();
    setupDesktopIcons();
    setupStartMenu();
    setupKeyboard();
    setupFocusTracking();
    setupContextMenu();
    setupGlobalResize();
    updateClock();
    setInterval(updateClock, 15000);
    // initial clock alignment to minute
    setTimeout(() => { updateClock(); setInterval(updateClock, 30000); }, (60 - new Date().getSeconds()) * 1000);

    // expose for debugging
    window._xp = { openPinball, openMinesweeper, state };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
