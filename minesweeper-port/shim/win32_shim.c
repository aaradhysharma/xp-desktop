
/* Win32 emulation layer that lets the original Windows XP SP1 winmine sources
   run in the browser (canvas + DOM), compiled with Emscripten + Asyncify. */
#include <windows.h>
#include <emscripten.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>
#include "res.h"

/* ---------------- strings ---------------- */
static int tlen(LPCTSTR s) { int n = 0; while (s[n]) n++; return n; }
static void t2utf8(LPCTSTR s, char *out, int max) {
  int o = 0;
  if (!s) { out[0] = 0; return; }
  for (int i = 0; s[i] && o < max - 4; i++) {
    unsigned c = (unsigned short)s[i];
    if (c < 0x80) out[o++] = c;
    else if (c < 0x800) { out[o++] = 0xC0 | (c >> 6); out[o++] = 0x80 | (c & 63); }
    else { out[o++] = 0xE0 | (c >> 12); out[o++] = 0x80 | ((c >> 6) & 63); out[o++] = 0x80 | (c & 63); }
  }
  out[o] = 0;
}
static void utf82t(const char *in, LPTSTR out, int max) {
  int o = 0;
  for (int i = 0; in[i] && o < max - 1;) {
    unsigned char c = in[i];
    unsigned cp;
    if (c < 0x80) { cp = c; i++; }
    else if ((c & 0xE0) == 0xC0) { cp = ((c & 31) << 6) | (in[i+1] & 63); i += 2; }
    else { cp = ((c & 15) << 12) | ((in[i+1] & 63) << 6) | (in[i+2] & 63); i += 3; }
    out[o++] = (TCHAR)cp;
  }
  out[o] = 0;
}
static char *tbuf(LPCTSTR s) { static char bufs[8][1024]; static int bi = 0; char *b = bufs[bi = (bi + 1) & 7]; t2utf8(s, b, 1024); return b; }

LPTSTR lstrcpy(LPTSTR d, LPCTSTR s) { LPTSTR r = d; while ((*d++ = *s++)); return r; }
int wsprintf(LPTSTR out, LPCTSTR fmt, ...) {
  char f[256], tmp[512];
  t2utf8(fmt, f, sizeof f);
  va_list ap; va_start(ap, fmt);
  vsnprintf(tmp, sizeof tmp, f, ap);
  va_end(ap);
  utf82t(tmp, out, 512);
  return tlen(out);
}

/* ---------------- objects ---------------- */
enum { K_WINDOW = 1, K_DIALOG, K_DC, K_BITMAP, K_PEN, K_BRUSH, K_MENU, K_RES, K_ICON, K_CTL, K_KEY };

typedef struct Obj { int kind; } Obj;
typedef struct Surface { int w, h; unsigned char *px; /* RGBA */ int screen; } Surface;
typedef struct DC { Obj o; Surface *surf; int rop2; COLORREF penColor; int penStock; int cx, cy; } DC;
typedef struct Bitmap { Obj o; Surface s; } Bitmap;
typedef struct Pen { Obj o; COLORREF color; } Pen;
typedef struct Brush { Obj o; COLORREF color; } Brush;

static WNDPROC g_wndProc = NULL;
static HWND g_hwndMain = NULL;
static HMENU g_menu = NULL;
static int g_menuVisible = 1;
static int g_clientW = 168, g_clientH = 211;

typedef struct Ctl { Obj o; int id; HWND dlg; LPTSTR text; int maxlen; } Ctl;
typedef struct Dlg { Obj o; int resId; WNDPROC proc; int ended; int result; Ctl *ctls[16]; int nctls; } Dlg;

#define MAXQ 256
static MSG g_q[MAXQ]; static int g_qh = 0, g_qn = 0;
static int g_quit = 0, g_quitCode = 0;
static HWND g_capture = NULL;
static int g_needPaint = 0;
static int g_timerOn = 0;
static double g_timerNext = 0;

static void qpush(HWND h, UINT m, WPARAM w, LPARAM l) {
  if (g_qn >= MAXQ) return;
  MSG *p = &g_q[(g_qh + g_qn) % MAXQ]; g_qn++;
  memset(p, 0, sizeof *p); p->hwnd = h; p->message = m; p->wParam = w; p->lParam = l;
  if (m >= WM_MOUSEFIRST && m <= WM_MOUSELAST) { p->pt.x = (short)LOWORD(l); p->pt.y = (short)HIWORD(l); }
}
static int qfind(HWND h, UINT mn, UINT mx, int remove, LPMSG out) {
  for (int i = 0; i < g_qn; i++) {
    MSG *p = &g_q[(g_qh + i) % MAXQ];
    if (h && p->hwnd != h && p->hwnd != NULL) {
      /* accept messages for child controls of a dialog too */
    }
    if (mn || mx) { if (p->message < mn || p->message > mx) continue; }
    *out = *p;
    if (remove) {
      for (int j = i; j < g_qn - 1; j++) g_q[(g_qh + j) % MAXQ] = g_q[(g_qh + j + 1) % MAXQ];
      g_qn--;
    }
    return 1;
  }
  return 0;
}

/* JS imports */
static void js_sleep(int ms) { emscripten_sleep(ms); }
EM_JS(void, js_present, (const unsigned char *px, int w, int h), {
  const host = Module.msHost; if (!host) return;
  const c = host.canvas;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; host.onResize(w, h); }
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  img.data.set(HEAPU8.subarray(px, px + w * h * 4));
  ctx.putImageData(img, 0, 0);
});
EM_JS(void, js_dialog_open, (int id), { if (Module.msHost) Module.msHost.dialogOpen(id); });
EM_JS(void, js_dialog_close, (int id), { if (Module.msHost) Module.msHost.dialogClose(id); });
EM_JS(void, js_ctl_set, (int dlgId, int ctlId, const char *utf8), { if (Module.msHost) Module.msHost.ctlSet(dlgId, ctlId, UTF8ToString(utf8)); });
EM_JS(int, js_ctl_get, (int dlgId, int ctlId, char *out, int max), {
  const v = Module.msHost ? String(Module.msHost.ctlGet(dlgId, ctlId)) : '';
  return stringToUTF8(v, out, max);
});
EM_JS(void, js_menu_check, (int id, int checked), { if (Module.msHost) Module.msHost.menuCheck(id, checked); });
EM_JS(void, js_menu_visible, (int vis), { if (Module.msHost) Module.msHost.menuVisible(vis); });
EM_JS(void, js_play, (int id), { if (Module.msHost) Module.msHost.play(id); });
EM_JS(void, js_stop_sound, (), { if (Module.msHost) Module.msHost.stopSound(); });
EM_JS(void, js_about, (const char *a, const char *b), { if (Module.msHost) Module.msHost.about(UTF8ToString(a), UTF8ToString(b)); });
EM_JS(void, js_help, (int cmd), { if (Module.msHost) Module.msHost.help(cmd); });
EM_JS(void, js_msgbox, (const char *a, const char *b), { if (Module.msHost) Module.msHost.msgbox(UTF8ToString(a), UTF8ToString(b)); });
EM_JS(void, js_exit, (), { if (Module.msHost) Module.msHost.exitGame(); });
EM_JS(int, js_reg_get_int, (const char *name, int def), {
  try { const v = localStorage.getItem('winmine.' + UTF8ToString(name)); if (v === null) return def; const n = parseInt(v, 10); return isNaN(n) ? def : n; } catch (e) { return def; }
});
EM_JS(void, js_reg_set_int, (const char *name, int v), { try { localStorage.setItem('winmine.' + UTF8ToString(name), String(v)); } catch (e) {} });
EM_JS(int, js_reg_get_sz, (const char *name, char *out, int max), {
  try { const v = localStorage.getItem('winmine.' + UTF8ToString(name)); if (v === null) return 0; stringToUTF8(v, out, max); return 1; } catch (e) { return 0; }
});
EM_JS(void, js_reg_set_sz, (const char *name, const char *v), { try { localStorage.setItem('winmine.' + UTF8ToString(name), UTF8ToString(v)); } catch (e) {} });
EM_JS(double, js_now, (), { return performance.now(); });
EM_JS(void, js_started, (), { if (Module.msHost) Module.msHost.started(); });

/* ---------------- resources ---------------- */
extern unsigned char res_blocks[], res_blocksbw[], res_led[], res_ledbw[], res_button[], res_buttonbw[];
extern unsigned int res_blocks_len, res_blocksbw_len, res_led_len, res_ledbw_len, res_button_len, res_buttonbw_len;
typedef struct Res { Obj o; unsigned char *data; } Res;
static Res g_res[6];

HRSRC FindResource(HMODULE m, LPCTSTR name, LPCTSTR type) {
  int id = (int)(ULONG_PTR)name;
  int idx;
  switch (id) {
    case ID_BMP_BLOCKS: idx = 0; break; case ID_BAW_BLOCKS: idx = 1; break;
    case ID_BMP_LED: idx = 2; break; case ID_BAW_LED: idx = 3; break;
    case ID_BMP_BUTTON: idx = 4; break; case ID_BAW_BUTTON: idx = 5; break;
    default: return NULL;
  }
  g_res[idx].o.kind = K_RES;
  g_res[idx].data = idx == 0 ? res_blocks : idx == 1 ? res_blocksbw : idx == 2 ? res_led : idx == 3 ? res_ledbw : idx == 4 ? res_button : res_buttonbw;
  return &g_res[idx];
}
HGLOBAL LoadResource(HMODULE m, HRSRC r) { return r; }
LPVOID LockResource(HGLOBAL r) { Res *x = r; return x ? x->data + 14 /* skip BITMAPFILEHEADER */ : NULL; }
BOOL UnlockResource(HGLOBAL r) { return 1; }

/* strings.inc */
int LoadString(HINSTANCE h, UINT id, LPTSTR buf, int max) {
  const char *s = "";
  switch (id) {
    case ID_GAMENAME: s = "Minesweeper"; break;
    case ID_ERR_TITLE: s = "Minesweeper Error"; break;
    case ID_ERR_TIMER: s = "Unable to allocate a timer.  Please exit some of your applications and try again."; break;
    case ID_ERR_UNKNOWN: s = "Error: %d"; break;
    case ID_ERR_MEM: s = "Out of Memory"; break;
    case ID_NAME_DEFAULT: s = "Anonymous"; break;
    case ID_MSG_SEC: s = "%d seconds"; break;
    case ID_MSG_BEGIN: s = "You have the fastest time\rfor beginner level.\rPlease enter your name."; break;
    case ID_MSG_INTER: s = "You have the fastest time\rfor intermediate level.\rPlease enter your name."; break;
    case ID_MSG_EXPERT: s = "You have the fastest time\rfor expert level.\rPlease enter your name."; break;
    case ID_MSG_VERSION: s = "Minesweeper"; break;
    case ID_MSG_CREDIT: s = "by Robert Donner and Curt Johnson"; break;
    default: buf[0] = 0; return 0;
  }
  utf82t(s, buf, max);
  return tlen(buf);
}

/* ---------------- GDI ---------------- */
static Surface g_screen = { 0, 0, NULL, 1 };
static DC g_screenDC = { { K_DC }, NULL, R2_COPYPEN, 0, 0, 0, 0 };
static int g_dirty = 0;

static void surf_alloc(Surface *s, int w, int h) {
  free(s->px); s->w = w; s->h = h; s->px = calloc(w * h, 4);
  for (int i = 0; i < w * h; i++) { s->px[i*4] = 0xC0; s->px[i*4+1] = 0xC0; s->px[i*4+2] = 0xC0; s->px[i*4+3] = 255; }
}
static void putpx(DC *dc, int x, int y, int r, int g, int b) {
  Surface *s = dc->surf;
  if (!s || x < 0 || y < 0 || x >= s->w || y >= s->h) return;
  unsigned char *p = s->px + (y * s->w + x) * 4;
  if (dc->rop2 == R2_WHITE) { p[0] = p[1] = p[2] = 255; }
  else { p[0] = r; p[1] = g; p[2] = b; }
  p[3] = 255;
  if (s->screen) g_dirty = 1;
}
static void present(void) {
  if (g_dirty && g_screen.px) { js_present(g_screen.px, g_screen.w, g_screen.h); g_dirty = 0; }
}

HDC GetDC(HWND h) {
  if (!g_screen.px) surf_alloc(&g_screen, g_clientW, g_clientH);
  g_screenDC.surf = &g_screen;
  return &g_screenDC;
}
int ReleaseDC(HWND h, HDC dc) { present(); return 1; }
HDC BeginPaint(HWND h, LPPAINTSTRUCT ps) { memset(ps, 0, sizeof *ps); ps->hdc = GetDC(h); g_needPaint = 0; return ps->hdc; }
BOOL EndPaint(HWND h, const PAINTSTRUCT *ps) { g_needPaint = 0; present(); return 1; }
HDC CreateCompatibleDC(HDC dc) { DC *d = calloc(1, sizeof *d); d->o.kind = K_DC; d->rop2 = R2_COPYPEN; return d; }
BOOL DeleteDC(HDC dc) { if (dc && dc != &g_screenDC) free(dc); return 1; }
HBITMAP CreateCompatibleBitmap(HDC dc, int w, int h) { Bitmap *b = calloc(1, sizeof *b); b->o.kind = K_BITMAP; surf_alloc(&b->s, w, h); return b; }
HGDIOBJ SelectObject(HDC hdc, HGDIOBJ obj) {
  DC *d = hdc; Obj *o = obj;
  if (!d || !o) return NULL;
  if (o->kind == K_BITMAP) { d->surf = &((Bitmap *)o)->s; }
  else if (o->kind == K_PEN) { d->penColor = ((Pen *)o)->color; d->penStock = 0; }
  return NULL;
}
BOOL DeleteObject(HGDIOBJ obj) {
  Obj *o = obj; if (!o) return 0;
  if (o->kind == K_BITMAP) { free(((Bitmap *)o)->s.px); free(o); }
  else if (o->kind == K_PEN || o->kind == K_BRUSH) free(o);
  return 1;
}
HPEN CreatePen(int style, int w, COLORREF c) { Pen *p = calloc(1, sizeof *p); p->o.kind = K_PEN; p->color = c; return p; }
HBRUSH CreateSolidBrush(COLORREF c) { Brush *b = calloc(1, sizeof *b); b->o.kind = K_BRUSH; b->color = c; return b; }
static Brush g_ltgray = { { K_BRUSH }, 0xC0C0C0 };
static Pen g_blackpen = { { K_PEN }, 0 };
HGDIOBJ GetStockObject(int i) { if (i == LTGRAY_BRUSH) return &g_ltgray; if (i == BLACK_PEN) return &g_blackpen; return &g_ltgray; }
int SetROP2(HDC hdc, int rop) { DC *d = hdc; int old = d->rop2; d->rop2 = rop; return old; }
BOOL MoveToEx(HDC hdc, int x, int y, LPPOINT p) { DC *d = hdc; d->cx = x; d->cy = y; return 1; }
BOOL LineTo(HDC hdc, int x, int y) {
  DC *d = hdc; COLORREF c = d->penColor;
  int r = GetRValue(c), g = GetGValue(c), b = GetBValue(c);
  /* GDI draws up to but not including the end point */
  int x0 = d->cx, y0 = d->cy;
  if (x0 == x) { int a = y0 < y ? y0 : y, e = y0 < y ? y : y0; for (int yy = a; yy < e; yy++) putpx(d, x0, yy, r, g, b); }
  else if (y0 == y) { int a = x0 < x ? x0 : x, e = x0 < x ? x : x0; for (int xx = a; xx < e; xx++) putpx(d, xx, y0, r, g, b); }
  else {
    int dx = abs(x - x0), dy = -abs(y - y0), sx = x0 < x ? 1 : -1, sy = y0 < y ? 1 : -1, err = dx + dy;
    int xx = x0, yy = y0;
    while (!(xx == x && yy == y)) { putpx(d, xx, yy, r, g, b); int e2 = 2 * err; if (e2 >= dy) { err += dy; xx += sx; } if (e2 <= dx) { err += dx; yy += sy; } }
  }
  d->cx = x; d->cy = y;
  return 1;
}
BOOL BitBlt(HDC dst, int x, int y, int w, int h, HDC src, int sx, int sy, DWORD rop) {
  DC *d = dst, *s = src;
  if (!d->surf || !s || !s->surf) return 0;
  for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) {
    int ax = sx + i, ay = sy + j;
    if (ax < 0 || ay < 0 || ax >= s->surf->w || ay >= s->surf->h) continue;
    unsigned char *p = s->surf->px + (ay * s->surf->w + ax) * 4;
    int save = d->rop2; d->rop2 = R2_COPYPEN;
    putpx(d, x + i, y + j, p[0], p[1], p[2]);
    d->rop2 = save;
  }
  if (d->surf->screen) present();
  return 1;
}
int SetDIBitsToDevice(HDC hdc, int x, int y, DWORD w, DWORD h, int sx, int sy, UINT start, UINT lines, const void *bits, const BITMAPINFO *bmi, UINT usage) {
  DC *d = hdc;
  const BITMAPINFOHEADER *bh = &bmi->bmiHeader;
  int bpp = bh->biBitCount, bw = bh->biWidth, bhgt = bh->biHeight;
  const RGBQUAD *pal = (const RGBQUAD *)((const unsigned char *)bmi + bh->biSize);
  const unsigned char *src = bits;
  int stride = (((bw * bpp) + 31) / 32) * 4;
  for (UINT j = 0; j < h; j++) {
    int srcRow = start + j;          /* rows counted from bottom of DIB */
    int dstY = y + h - 1 - j;        /* top-down dest */
    if (srcRow >= bhgt) continue;
    const unsigned char *row = src + srcRow * stride;
    for (UINT i = 0; i < w; i++) {
      int px = sx + i, idx = 0;
      if (bpp == 4) { unsigned char bb = row[px >> 1]; idx = (px & 1) ? (bb & 15) : (bb >> 4); }
      else if (bpp == 1) { idx = (row[px >> 3] >> (7 - (px & 7))) & 1; }
      else if (bpp == 8) idx = row[px];
      const RGBQUAD *q = &pal[idx];
      int save = d->rop2; d->rop2 = R2_COPYPEN;
      putpx(d, x + i, dstY, q->rgbRed, q->rgbGreen, q->rgbBlue);
      d->rop2 = save;
    }
  }
  if (d->surf && d->surf->screen) present();
  return h;
}
int FillRect(HDC hdc, const RECT *r, HBRUSH br) {
  DC *d = hdc; Brush *b = br; COLORREF c = b ? b->color : 0;
  int save = d->rop2; d->rop2 = R2_COPYPEN;
  for (int y = r->top; y < r->bottom; y++) for (int x = r->left; x < r->right; x++) putpx(d, x, y, GetRValue(c), GetGValue(c), GetBValue(c));
  d->rop2 = save;
  if (d->surf && d->surf->screen) present();
  return 1;
}
DWORD GetLayout(HDC h) { return 0; }
DWORD SetLayout(HDC h, DWORD l) { return 0; }
int GetDeviceCaps(HDC h, int i) { return -1; }
COLORREF SetPixel(HDC h, int x, int y, COLORREF c) { return c; }

/* ---------------- windows / messages ---------------- */
typedef struct Win { Obj o; } Win;
static Win g_mainWin = { { K_WINDOW } };
static Win g_desktop = { { K_WINDOW } };

BOOL InitCommonControlsEx(const INITCOMMONCONTROLSEX *i) { return 1; }
HICON LoadIcon(HINSTANCE h, LPCTSTR n) { static Obj ic = { K_ICON }; return &ic; }
HCURSOR LoadCursor(HINSTANCE h, LPCTSTR n) { return NULL; }
BOOL RegisterClass(const WNDCLASS *wc) { g_wndProc = wc->lpfnWndProc; return 1; }
HMENU LoadMenu(HINSTANCE h, LPCTSTR n) { static Obj m = { K_MENU }; g_menu = &m; return g_menu; }
HACCEL LoadAccelerators(HINSTANCE h, LPCTSTR n) { static Obj a = { K_MENU }; return &a; }
HWND CreateWindow(LPCTSTR cls, LPCTSTR title, DWORD style, int x, int y, int w, int h, HWND parent, HMENU menu, HINSTANCE inst, LPVOID param) {
  g_hwndMain = &g_mainWin; return g_hwndMain;
}
BOOL ShowWindow(HWND h, int cmd) {
  if (cmd == SW_HIDE && h == g_hwndMain) { js_exit(); }
  return 1;
}
static void call_paint(void) {
  if (g_needPaint && g_wndProc) { g_needPaint = 0; g_wndProc(g_hwndMain, WM_PAINT, 0, 0); }
}
BOOL UpdateWindow(HWND h) { call_paint(); present(); return 1; }
BOOL InvalidateRect(HWND h, const RECT *r, BOOL erase) { g_needPaint = 1; return 1; }

static Dlg *g_modal = NULL;

/* deliver timers */
static void check_timer(void) {
  if (!g_timerOn) return;
  double now = js_now();
  if (now >= g_timerNext) {
    g_timerNext += 1000;
    if (g_timerNext < now) g_timerNext = now + 1000;
    qpush(g_hwndMain, WM_TIMER, 1, 0);
  }
}

BOOL GetMessage(LPMSG msg, HWND h, UINT mn, UINT mx) {
  for (;;) {
    if (g_quit) { msg->message = WM_QUIT; msg->wParam = g_quitCode; return 0; }
    check_timer();
    if (qfind(NULL, 0, 0, 1, msg)) return 1;
    if (g_needPaint && !g_modal) { call_paint(); continue; }
    present();
    js_sleep(8);
  }
}
BOOL PeekMessage(LPMSG msg, HWND h, UINT mn, UINT mx, UINT flags) {
  for (;;) {
    if (qfind(h, mn, mx, flags & PM_REMOVE, msg)) return 1;
    if (g_quit) return 0;
    /* Yield to the browser: the smiley-button tracking loop spins on PeekMessage. */
    js_sleep(8);
  }
}
BOOL TranslateMessage(const MSG *m) { return 1; }
LRESULT DispatchMessage(const MSG *m) {
  if (m->hwnd && ((Obj *)m->hwnd)->kind == K_DIALOG) {
    Dlg *d = m->hwnd; return d->proc(m->hwnd, m->message, m->wParam, m->lParam);
  }
  if (g_wndProc) return g_wndProc(m->hwnd ? m->hwnd : g_hwndMain, m->message, m->wParam, m->lParam);
  return 0;
}
int TranslateAccelerator(HWND h, HACCEL a, LPMSG m) {
  if (m->message == WM_KEYDOWN) {
    int id = 0;
    if (m->wParam == VK_F2) id = IDM_NEW;
    else if (m->wParam == VK_F1) id = IDM_HELP;
    if (id) { if (g_wndProc) g_wndProc(h, WM_COMMAND, id, 0); return 1; }
  }
  return 0;
}
LRESULT DefWindowProc(HWND h, UINT m, WPARAM w, LPARAM l) {
  if (m == WM_SYSCOMMAND && (w & 0xFFF0) == SC_CLOSE) { SendMessage(h, WM_CLOSE, 0, 0); return 0; }
  if (m == WM_CLOSE) {
    /* Windows DefWindowProc destroys the window on WM_CLOSE -> WM_DESTROY -> quit,
       so the original code saves its preferences/best times on exit. */
    if (g_wndProc) g_wndProc(h, WM_DESTROY, 0, 0);
    js_exit();
    return 0;
  }
  return 0;
}
LRESULT SendMessage(HWND h, UINT m, WPARAM w, LPARAM l) {
  if (h && ((Obj *)h)->kind == K_CTL) {
    Ctl *c = h;
    if (m == EM_SETLIMITTEXT) { c->maxlen = (int)w; }
    return 0;
  }
  if (h && ((Obj *)h)->kind == K_DIALOG) { Dlg *d = h; return d->proc(h, m, w, l); }
  if (m == WM_SYSCOMMAND && (w & 0xFFF0) == SC_CLOSE) {
    if (g_wndProc) g_wndProc(h, WM_SYSCOMMAND, w, l);
    /* original calls DestroyWindow; emulate destruction */
    if (g_wndProc) g_wndProc(h, WM_DESTROY, 0, 0);
    js_exit();
    return 0;
  }
  if (g_wndProc) return g_wndProc(h, m, w, l);
  return 0;
}
BOOL PostMessage(HWND h, UINT m, WPARAM w, LPARAM l) { qpush(h, m, w, l); return 1; }
void PostQuitMessage(int c) { g_quit = 1; g_quitCode = c; }
HWND SetCapture(HWND h) { HWND old = g_capture; g_capture = h; return old; }
BOOL ReleaseCapture(void) { g_capture = NULL; return 1; }
UINT_PTR SetTimer(HWND h, UINT_PTR id, UINT ms, void *p) { g_timerOn = 1; g_timerNext = js_now() + 1000; return id; }
BOOL KillTimer(HWND h, UINT_PTR id) { g_timerOn = 0; return 1; }

extern INT dxWindow;
extern INT dyWindow;
BOOL MoveWindow(HWND h, int x, int y, int w, int hh, BOOL repaint) {
  if (dxWindow > 0 && dyWindow > 0 && (dxWindow != g_clientW || dyWindow != g_clientH)) {
    g_clientW = dxWindow; g_clientH = dyWindow;
    surf_alloc(&g_screen, g_clientW, g_clientH);
    g_dirty = 1;
  }
  g_needPaint = 1;
  return 1;
}
BOOL SetRect(LPRECT r, int l, int t, int rr, int b) { r->left = l; r->top = t; r->right = rr; r->bottom = b; return 1; }
BOOL PtInRect(const RECT *r, POINT p) { return p.x >= r->left && p.x < r->right && p.y >= r->top && p.y < r->bottom; }
int MapWindowPoints(HWND a, HWND b, LPPOINT p, UINT n) {
  /* captured mouse messages are in screen coords; the client is at the canvas origin
     in our coordinate model, so keep them unchanged */
  return 0;
}
int GetSystemMetrics(int i) {
  switch (i) {
    case SM_CXBORDER: case SM_CYBORDER: return 1;
    case SM_CYCAPTION: return 25;  /* XP Luna caption */
    case SM_CYMENU: return 19;
    case SM_CXSCREEN: case SM_CXVIRTUALSCREEN: return 4096;
    case SM_CYSCREEN: case SM_CYVIRTUALSCREEN: return 4096;
  }
  return 0;
}
HWND GetDesktopWindow(void) { return &g_desktop; }
HWND GetFocus(void) { return g_hwndMain; }
BOOL SetMenu(HWND h, HMENU m) { g_menuVisible = m ? 1 : 0; js_menu_visible(g_menuVisible); return 1; }
DWORD CheckMenuItem(HMENU m, UINT id, UINT f) { js_menu_check(id, (f & MF_CHECKED) ? 1 : 0); return 0; }
BOOL GetMenuItemRect(HWND h, HMENU m, UINT i, LPRECT r) { SetRect(r, i * 40, 0, i * 40 + 40, 19); return 1; }

/* ---------------- dialogs ---------------- */
static int ctl_ids_pref[] = { 141, 142, 143 };
static Dlg *dlg_find(HWND h) { return (h && ((Obj *)h)->kind == K_DIALOG) ? (Dlg *)h : g_modal; }
static Ctl *ctl_find(Dlg *d, int id) { if (!d) return NULL; for (int i = 0; i < d->nctls; i++) if (d->ctls[i]->id == id) return d->ctls[i]; return NULL; }

INT_PTR DialogBox(HINSTANCE inst, LPCTSTR name, HWND parent, WNDPROC proc) {
  int id = (int)(ULONG_PTR)name;
  Dlg *d = calloc(1, sizeof *d);
  d->o.kind = K_DIALOG; d->resId = id; d->proc = proc;
  static const int ids_pref[] = { 141, 142, 143, 1, 2 };
  static const int ids_enter[] = { 601, 602, 100 };
  static const int ids_best[] = { 701, 702, 703, 704, 705, 706, 1, 707 };
  const int *ids = id == ID_DLG_PREF ? ids_pref : id == ID_DLG_ENTER ? ids_enter : ids_best;
  int n = id == ID_DLG_PREF ? 5 : id == ID_DLG_ENTER ? 3 : 8;
  for (int i = 0; i < n; i++) { Ctl *c = calloc(1, sizeof *c); c->o.kind = K_CTL; c->id = ids[i]; c->dlg = d; c->text = calloc(256, sizeof(TCHAR)); c->maxlen = 255; d->ctls[d->nctls++] = c; }
  Dlg *prev = g_modal;
  g_modal = d;
  js_dialog_open(id);
  proc(d, WM_INITDIALOG, 0, 0);
  MSG msg;
  while (!d->ended) {
    check_timer();
    if (qfind(NULL, 0, 0, 1, &msg)) {
      /* The window is being closed while this modal dialog is open: dismiss the
         dialog (as Windows does when the owner is destroyed) and hand the close
         back to the main window so the original code saves its preferences. */
      if (msg.message == WM_SYSCOMMAND && (msg.wParam & 0xFFF0) == SC_CLOSE && msg.hwnd == g_hwndMain) {
        d->ended = 1; d->result = 2;
        js_dialog_close(id);
        qpush(g_hwndMain, WM_SYSCOMMAND, SC_CLOSE, 0);
        break;
      }
      /* route to dialog proc if addressed to dialog or its controls */
      Dlg *target = d;
      msg.hwnd = d;
      DispatchMessage(&msg);
    } else {
      present();
      js_sleep(8);
    }
    if (g_quit) break;
  }
  js_dialog_close(id);
  int res = d->result;
  for (int i = 0; i < d->nctls; i++) { free(d->ctls[i]->text); free(d->ctls[i]); }
  free(d);
  g_modal = prev;
  return res;
}
BOOL EndDialog(HWND h, INT_PTR r) { Dlg *d = dlg_find(h); if (d) { d->ended = 1; d->result = r; } return 1; }
BOOL SetDlgItemInt(HWND h, int id, UINT v, BOOL sgn) {
  Dlg *d = dlg_find(h); char b[32]; snprintf(b, sizeof b, "%u", v);
  js_ctl_set(d ? d->resId : 0, id, b); return 1;
}
UINT GetDlgItemInt(HWND h, int id, BOOL *ok, BOOL sgn) {
  Dlg *d = dlg_find(h); char b[64]; js_ctl_get(d ? d->resId : 0, id, b, sizeof b);
  if (ok) *ok = 1;
  return (UINT)strtoul(b, NULL, 10);
}
BOOL SetDlgItemText(HWND h, int id, LPCTSTR s) {
  Dlg *d = dlg_find(h); Ctl *c = ctl_find(d, id);
  if (c) lstrcpy(c->text, s);
  js_ctl_set(d ? d->resId : 0, id, tbuf(s)); return 1;
}
UINT GetDlgItemText(HWND h, int id, LPTSTR s, int max) {
  Dlg *d = dlg_find(h); char b[512]; js_ctl_get(d ? d->resId : 0, id, b, sizeof b);
  utf82t(b, s, max);
  Ctl *c = ctl_find(d, id);
  if (c && c->maxlen > 0 && tlen(s) > c->maxlen) s[c->maxlen] = 0;
  return tlen(s);
}
HWND GetDlgItem(HWND h, int id) { Dlg *d = dlg_find(h); return ctl_find(d, id); }

int MessageBox(HWND h, LPCTSTR text, LPCTSTR title, UINT f) { js_msgbox(tbuf(text), tbuf(title)); return 1; }
DWORD GetCurrentTime(void) { return (DWORD)js_now(); }
void OutputDebugStringA(LPCSTR s) {}
DWORD GetModuleFileNameA(HMODULE m, LPSTR buf, DWORD n) { const char *p = "C:\\WINDOWS\\system32\\winmine.exe"; strncpy(buf, p, n); return strlen(buf); }
UINT GetPrivateProfileInt(LPCTSTR a, LPCTSTR k, INT def, LPCTSTR f) { return def; }
DWORD GetPrivateProfileString(LPCTSTR a, LPCTSTR k, LPCTSTR def, LPTSTR out, DWORD n, LPCTSTR f) { lstrcpy(out, def); return tlen(out); }

/* registry -> localStorage */
static Obj g_regkey = { K_KEY };
LONG RegCreateKeyEx(HKEY k, LPCTSTR sub, DWORD r, LPTSTR c, DWORD o, DWORD sam, void *sa, HKEY *out, DWORD *disp) { *out = &g_regkey; if (disp) *disp = 1; return ERROR_SUCCESS; }
LONG RegQueryValueEx(HKEY k, LPCTSTR name, DWORD *r, DWORD *type, LPBYTE data, DWORD *size) {
  char n[128]; t2utf8(name, n, sizeof n);
  if (*size == sizeof(INT)) {
    int sentinel = -123456789;
    int v = js_reg_get_int(n, sentinel);
    if (v == sentinel) return 2;
    memcpy(data, &v, sizeof(INT));
    return ERROR_SUCCESS;
  }
  char b[512];
  if (!js_reg_get_sz(n, b, sizeof b)) return 2;
  TCHAR t[256]; utf82t(b, t, 256);
  DWORD bytes = (tlen(t) + 1) * sizeof(TCHAR);
  if (bytes > *size) bytes = *size;
  memcpy(data, t, bytes);
  *size = bytes;
  return ERROR_SUCCESS;
}
LONG RegSetValueEx(HKEY k, LPCTSTR name, DWORD r, DWORD type, const BYTE *data, DWORD size) {
  char n[128]; t2utf8(name, n, sizeof n);
  if (type == REG_DWORD || size == sizeof(INT)) { INT v; memcpy(&v, data, sizeof v); js_reg_set_int(n, v); }
  else { js_reg_set_sz(n, tbuf((LPCTSTR)data)); }
  return ERROR_SUCCESS;
}
LONG RegCloseKey(HKEY k) { return ERROR_SUCCESS; }

BOOL ShellAbout(HWND h, LPCTSTR a, LPCTSTR b, HICON i) { js_about(tbuf(a), tbuf(b)); return 1; }
BOOL WinHelp(HWND h, LPCTSTR f, UINT cmd, ULONG_PTR d) { js_help(cmd); return 1; }
HWND HtmlHelpA(HWND h, LPCSTR f, UINT cmd, ULONG_PTR d) { js_help(cmd); return NULL; }
BOOL PlaySound(LPCTSTR snd, HMODULE m, DWORD flags) {
  if (!snd) { if (flags & SND_PURGE) js_stop_sound(); return 1; }
  js_play((int)(ULONG_PTR)snd);
  return 1;
}

/* ---------------- entry points from JS ---------------- */
int WinMain(HINSTANCE, HINSTANCE, LPSTR, int);

EMSCRIPTEN_KEEPALIVE void ms_start(void) {
  js_started();
  WinMain((HINSTANCE)1, NULL, "", SW_SHOWNORMAL);
}
EMSCRIPTEN_KEEPALIVE void ms_post(int msg, int wp, int x, int y) {
  int cx = x, cy = y;
  /* While captured, Win32 delivers screen coordinates; FLocalButton compares them
     against a rect mapped with MapWindowPoints (identity here), so pass client coords. */
  qpush(g_hwndMain, msg, wp, MAKELONG(cx, cy));
}
EMSCRIPTEN_KEEPALIVE void ms_command(int id) { qpush(g_hwndMain, WM_COMMAND, id, 0); }
EMSCRIPTEN_KEEPALIVE void ms_key(int vk) { qpush(g_hwndMain, WM_KEYDOWN, vk, 0); }
EMSCRIPTEN_KEEPALIVE void ms_syscommand(int sc) { qpush(g_hwndMain, WM_SYSCOMMAND, sc, 0); }
EMSCRIPTEN_KEEPALIVE void ms_dlg_command(int id) { if (g_modal) qpush(g_modal, WM_COMMAND, id, 0); }
EMSCRIPTEN_KEEPALIVE void ms_menu_loop(int enter) { qpush(g_hwndMain, enter ? WM_ENTERMENULOOP : WM_EXITMENULOOP, 0, 0); }
EMSCRIPTEN_KEEPALIVE void ms_activate(int state) { qpush(g_hwndMain, WM_ACTIVATE, state, 0); }
EMSCRIPTEN_KEEPALIVE int ms_client_w(void) { return g_clientW; }
EMSCRIPTEN_KEEPALIVE int ms_client_h(void) { return g_clientH; }

int lstrlen(LPCTSTR s) { int n = 0; while (s[n]) n++; return n; }
