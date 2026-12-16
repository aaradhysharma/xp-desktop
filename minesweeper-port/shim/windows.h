/* Minimal Win32 declarations for building the Windows XP SP1 winmine sources
   with Emscripten. Implemented in win32_shim.c. */
#ifndef _WINDOWS_H_SHIM
#define _WINDOWS_H_SHIM
#include <stddef.h>
#include <stdarg.h>

#ifdef UNICODE
typedef unsigned short TCHAR;
typedef unsigned short WCHAR;
#else
typedef char TCHAR;
typedef unsigned short WCHAR;
#endif
typedef TCHAR *LPTSTR, *PTSTR;
typedef const TCHAR *LPCTSTR;
typedef char *LPSTR, *PSTR;
typedef const char *LPCSTR;
typedef WCHAR *LPWSTR;
typedef const WCHAR *LPCWSTR;
#ifdef TEXT
#undef TEXT
#endif
#ifdef UNICODE
#define TEXT(q) ((const TCHAR*)u##q)
#else
#define TEXT(q) q
#endif

typedef int BOOL, INT;
typedef unsigned int UINT;
typedef unsigned short WORD;
typedef unsigned long DWORD;
typedef long LONG;
typedef unsigned char BYTE;
typedef char CHAR;
typedef BYTE *LPBYTE;
typedef void *LPVOID;
typedef const void *LPCVOID;
typedef void VOID;
typedef unsigned int UINT_PTR;
typedef long LONG_PTR;
typedef unsigned long ULONG_PTR;
typedef UINT_PTR WPARAM;
typedef LONG_PTR LPARAM;
typedef int LRESULT;
typedef void *HANDLE, *HWND, *HDC, *HBITMAP, *HPEN, *HBRUSH, *HGDIOBJ, *HMENU,
             *HICON, *HCURSOR, *HINSTANCE, *HKEY, *HACCEL, *HRSRC, *HGLOBAL;
typedef HANDLE HMODULE;
typedef DWORD COLORREF;
typedef int INT_PTR_D;
#define INT_PTR INT

#define WINAPI
#define APIENTRY
#define CALLBACK
#define PASCAL
#define WINAPIV
#define CONST const

#define TRUE 1
#define FALSE 0
#define NULL_HANDLE ((void*)0)

#define LOWORD(l) ((WORD)(((ULONG_PTR)(l)) & 0xffff))
#define HIWORD(l) ((WORD)((((ULONG_PTR)(l)) >> 16) & 0xffff))
#define MAKELONG(a,b) ((LONG)(((WORD)(a)) | ((DWORD)((WORD)(b))) << 16))
#define MAKEINTRESOURCE(i) ((LPTSTR)((ULONG_PTR)((WORD)(i))))
#define RGB(r,g,b) ((COLORREF)(((BYTE)(r)|((WORD)((BYTE)(g))<<8))|(((DWORD)(BYTE)(b))<<16)))
#define GetRValue(c) ((BYTE)(c))
#define GetGValue(c) ((BYTE)(((WORD)(c))>>8))
#define GetBValue(c) ((BYTE)((c)>>16))

#ifndef max
#define max(a,b) (((a) > (b)) ? (a) : (b))
#endif
#ifndef min
#define min(a,b) (((a) < (b)) ? (a) : (b))
#endif

typedef struct tagPOINT { LONG x; LONG y; } POINT, *LPPOINT;
typedef struct tagRECT { LONG left, top, right, bottom; } RECT, *LPRECT;
typedef struct tagMSG { HWND hwnd; UINT message; WPARAM wParam; LPARAM lParam; DWORD time; POINT pt; } MSG, *LPMSG;
typedef struct tagWINDOWPOS { HWND hwnd, hwndInsertAfter; int x, y, cx, cy; UINT flags; } WINDOWPOS, *LPWINDOWPOS;
typedef struct tagPAINTSTRUCT { HDC hdc; BOOL fErase; RECT rcPaint; BOOL fRestore; BOOL fIncUpdate; BYTE rgbReserved[32]; } PAINTSTRUCT, *LPPAINTSTRUCT;
typedef INT_PTR (CALLBACK *WNDPROC)(HWND, UINT, WPARAM, LPARAM);
typedef struct tagWNDCLASS { UINT style; WNDPROC lpfnWndProc; int cbClsExtra, cbWndExtra; HINSTANCE hInstance; HICON hIcon; HCURSOR hCursor; HBRUSH hbrBackground; LPCTSTR lpszMenuName; LPCTSTR lpszClassName; } WNDCLASS;
typedef struct { DWORD dwSize; DWORD dwICC; } INITCOMMONCONTROLSEX;
typedef struct tagBITMAPINFOHEADER { DWORD biSize; LONG biWidth, biHeight; WORD biPlanes, biBitCount; DWORD biCompression, biSizeImage; LONG biXPelsPerMeter, biYPelsPerMeter; DWORD biClrUsed, biClrImportant; } BITMAPINFOHEADER;
typedef struct tagRGBQUAD { BYTE rgbBlue, rgbGreen, rgbRed, rgbReserved; } RGBQUAD;
typedef struct tagBITMAPINFO { BITMAPINFOHEADER bmiHeader; RGBQUAD bmiColors[1]; } BITMAPINFO, *LPBITMAPINFO;
typedef struct tagHELPINFO { UINT cbSize; int iContextType, iCtrlId; HANDLE hItemHandle; DWORD dwContextId; POINT MousePos; } HELPINFO, *LPHELPINFO;

/* messages */
#define WM_NULL 0x0000
#define WM_DESTROY 0x0002
#define WM_PAINT 0x000F
#define WM_CLOSE 0x0010
#define WM_QUIT 0x0012
#define WM_ACTIVATE 0x0006
#define WM_SETFOCUS 0x0007
#define WM_KILLFOCUS 0x0008
#define WM_KEYDOWN 0x0100
#define WM_KEYUP 0x0101
#define WM_CHAR 0x0102
#define WM_SYSCOMMAND 0x0112
#define WM_TIMER 0x0113
#define WM_COMMAND 0x0111
#define WM_INITDIALOG 0x0110
#define WM_HELP 0x0053
#define WM_CONTEXTMENU 0x007B
#define WM_WINDOWPOSCHANGED 0x0047
#define WM_ENTERMENULOOP 0x0211
#define WM_EXITMENULOOP 0x0212
#define WM_MOUSEFIRST 0x0200
#define WM_MOUSEMOVE 0x0200
#define WM_LBUTTONDOWN 0x0201
#define WM_LBUTTONUP 0x0202
#define WM_LBUTTONDBLCLK 0x0203
#define WM_RBUTTONDOWN 0x0204
#define WM_RBUTTONUP 0x0205
#define WM_RBUTTONDBLCLK 0x0206
#define WM_MBUTTONDOWN 0x0207
#define WM_MBUTTONUP 0x0208
#define WM_MBUTTONDBLCLK 0x0209
#define WM_MOUSELAST 0x0209
#define EM_SETLIMITTEXT 0x00C5
#define MK_LBUTTON 0x0001
#define MK_RBUTTON 0x0002
#define MK_SHIFT 0x0004
#define MK_CONTROL 0x0008
#define MK_MBUTTON 0x0010
#define PM_NOREMOVE 0x0000
#define PM_REMOVE 0x0001
#define SC_CLOSE 0xF060
#define SC_MINIMIZE 0xF020
#define SC_RESTORE 0xF120
#define VK_SHIFT 0x10
#define VK_CONTROL 0x11
#define VK_F1 0x70
#define VK_F2 0x71
#define VK_F4 0x73
#define VK_F5 0x74
#define VK_F6 0x75
#define IDOK 1
#define IDCANCEL 2
#define SW_HIDE 0
#define SW_SHOWNORMAL 1
#define SW_SHOWMINIMIZED 2
#define SW_SHOWMINNOACTIVE 7
#define WS_OVERLAPPED 0
#define WS_MINIMIZEBOX 0x00020000L
#define WS_CAPTION 0x00C00000L
#define WS_SYSMENU 0x00080000L
#define MF_CHECKED 0x0008
#define MF_UNCHECKED 0x0000
#define MB_OK 0
#define MB_ICONHAND 0x10
#define MB_ICONINFORMATION 0x40
#define SM_CXSCREEN 0
#define SM_CYSCREEN 1
#define SM_CXBORDER 5
#define SM_CYBORDER 6
#define SM_CYCAPTION 4
#define SM_CYMENU 15
#define SM_CXVIRTUALSCREEN 78
#define SM_CYVIRTUALSCREEN 79
#define SRCCOPY 0x00CC0020
#define R2_COPYPEN 13
#define R2_WHITE 16
#define PS_SOLID 0
#define BLACK_PEN 7
#define LTGRAY_BRUSH 1
#define DIB_RGB_COLORS 0
#define NUMCOLORS 24
#define RT_BITMAP ((LPTSTR)2)
#define LAYOUT_RTL 1
#define HELP_WM_HELP 0x000c
#define HELP_CONTEXTMENU 0x000a
#define SND_ASYNC 1
#define SND_PURGE 0x40
#define SND_RESOURCE 0x00040004L
#define HKEY_CURRENT_USER ((HKEY)(ULONG_PTR)0x80000001)
#define KEY_READ 0x20019
#define KEY_WRITE 0x20006
#define ERROR_SUCCESS 0
#define REG_DWORD 4
#define REG_SZ 1
#define IDC_ARROW ((LPTSTR)32512)
#define ICC_ANIMATE_CLASS 0x80
#define ICC_BAR_CLASSES 4
#define ICC_COOL_CLASSES 0x400
#define ICC_HOTKEY_CLASS 0x40
#define ICC_LISTVIEW_CLASSES 1
#define ICC_PAGESCROLLER_CLASS 0x1000
#define ICC_PROGRESS_CLASS 0x20
#define ICC_TAB_CLASSES 8
#define ICC_UPDOWN_CLASS 0x10
#define ICC_USEREX_CLASSES 0x200

BOOL InitCommonControlsEx(const INITCOMMONCONTROLSEX *);
HICON LoadIcon(HINSTANCE, LPCTSTR);
HCURSOR LoadCursor(HINSTANCE, LPCTSTR);
HGDIOBJ GetStockObject(int);
BOOL RegisterClass(const WNDCLASS *);
HMENU LoadMenu(HINSTANCE, LPCTSTR);
HACCEL LoadAccelerators(HINSTANCE, LPCTSTR);
HWND CreateWindow(LPCTSTR cls, LPCTSTR title, DWORD style, int x, int y, int w, int h, HWND parent, HMENU menu, HINSTANCE inst, LPVOID param);
BOOL ShowWindow(HWND, int);
BOOL UpdateWindow(HWND);
BOOL GetMessage(LPMSG, HWND, UINT, UINT);
BOOL PeekMessage(LPMSG, HWND, UINT, UINT, UINT);
BOOL TranslateMessage(const MSG *);
LRESULT DispatchMessage(const MSG *);
int TranslateAccelerator(HWND, HACCEL, LPMSG);
LRESULT DefWindowProc(HWND, UINT, WPARAM, LPARAM);
LRESULT SendMessage(HWND, UINT, WPARAM, LPARAM);
BOOL PostMessage(HWND, UINT, WPARAM, LPARAM);
void PostQuitMessage(int);
HWND SetCapture(HWND);
BOOL ReleaseCapture(void);
UINT_PTR SetTimer(HWND, UINT_PTR, UINT, void *);
BOOL KillTimer(HWND, UINT_PTR);
BOOL MoveWindow(HWND, int, int, int, int, BOOL);
BOOL InvalidateRect(HWND, const RECT *, BOOL);
BOOL SetRect(LPRECT, int, int, int, int);
BOOL PtInRect(const RECT *, POINT);
int MapWindowPoints(HWND, HWND, LPPOINT, UINT);
int GetSystemMetrics(int);
HWND GetDesktopWindow(void);
HWND GetFocus(void);
BOOL SetMenu(HWND, HMENU);
DWORD CheckMenuItem(HMENU, UINT, UINT);
BOOL GetMenuItemRect(HWND, HMENU, UINT, LPRECT);
INT_PTR DialogBox(HINSTANCE, LPCTSTR, HWND, WNDPROC);
BOOL EndDialog(HWND, INT_PTR);
BOOL SetDlgItemInt(HWND, int, UINT, BOOL);
UINT GetDlgItemInt(HWND, int, BOOL *, BOOL);
BOOL SetDlgItemText(HWND, int, LPCTSTR);
UINT GetDlgItemText(HWND, int, LPTSTR, int);
HWND GetDlgItem(HWND, int);
int LoadString(HINSTANCE, UINT, LPTSTR, int);
int MessageBox(HWND, LPCTSTR, LPCTSTR, UINT);
int wsprintf(LPTSTR, LPCTSTR, ...);
LPTSTR lstrcpy(LPTSTR, LPCTSTR);
DWORD GetCurrentTime(void);
void OutputDebugStringA(LPCSTR);
DWORD GetModuleFileNameA(HMODULE, LPSTR, DWORD);
UINT GetPrivateProfileInt(LPCTSTR, LPCTSTR, INT, LPCTSTR);
DWORD GetPrivateProfileString(LPCTSTR, LPCTSTR, LPCTSTR, LPTSTR, DWORD, LPCTSTR);
LONG RegCreateKeyEx(HKEY, LPCTSTR, DWORD, LPTSTR, DWORD, DWORD, void *, HKEY *, DWORD *);
LONG RegQueryValueEx(HKEY, LPCTSTR, DWORD *, DWORD *, LPBYTE, DWORD *);
LONG RegSetValueEx(HKEY, LPCTSTR, DWORD, DWORD, const BYTE *, DWORD);
LONG RegCloseKey(HKEY);
BOOL ShellAbout(HWND, LPCTSTR, LPCTSTR, HICON);
BOOL WinHelp(HWND, LPCTSTR, UINT, ULONG_PTR);
HWND HtmlHelpA(HWND, LPCSTR, UINT, ULONG_PTR);

HDC GetDC(HWND);
int ReleaseDC(HWND, HDC);
HDC BeginPaint(HWND, LPPAINTSTRUCT);
BOOL EndPaint(HWND, const PAINTSTRUCT *);
HDC CreateCompatibleDC(HDC);
BOOL DeleteDC(HDC);
HBITMAP CreateCompatibleBitmap(HDC, int, int);
HGDIOBJ SelectObject(HDC, HGDIOBJ);
BOOL DeleteObject(HGDIOBJ);
HPEN CreatePen(int, int, COLORREF);
HBRUSH CreateSolidBrush(COLORREF);
int SetROP2(HDC, int);
BOOL MoveToEx(HDC, int, int, LPPOINT);
BOOL LineTo(HDC, int, int);
BOOL BitBlt(HDC, int, int, int, int, HDC, int, int, DWORD);
int SetDIBitsToDevice(HDC, int, int, DWORD, DWORD, int, int, UINT, UINT, const void *, const BITMAPINFO *, UINT);
int FillRect(HDC, const RECT *, HBRUSH);
DWORD GetLayout(HDC);
DWORD SetLayout(HDC, DWORD);
int GetDeviceCaps(HDC, int);
COLORREF SetPixel(HDC, int, int, COLORREF);

HRSRC FindResource(HMODULE, LPCTSTR, LPCTSTR);
HGLOBAL LoadResource(HMODULE, HRSRC);
LPVOID LockResource(HGLOBAL);
BOOL UnlockResource(HGLOBAL);
BOOL PlaySound(LPCTSTR, HMODULE, DWORD);
#endif
#ifndef HELP_INDEX
#define HELP_INDEX 0x0003
#define HELP_CONTEXT 0x0001
#define HELP_HELPONHELP 0x0004
#define HH_DISPLAY_TOPIC 0x0000
#define HH_DISPLAY_INDEX 0x0002
#endif
