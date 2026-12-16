/* Shim for the private NT port1632.h used by the winmine sources. */
#ifndef PORT1632_H
#define PORT1632_H
#include <windows.h>
#ifndef FAR
#define FAR
#endif
#define MMain(hInstance, hPrevInstance, lpCmdLine, nCmdShow) int WINAPI WinMain(HINSTANCE hInstance, HINSTANCE hPrevInstance, LPSTR lpCmdLine, int nCmdShow) {
#define MMoveTo(hdc, x, y) MoveToEx((hdc), (x), (y), NULL)
#endif
#include <windowsx.h>
