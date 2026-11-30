@echo off
chcp 65001 >nul
cd /d "%~dp0"
title JARVIS Launcher

echo Menyalakan dua terminal JARVIS...
start "JARVIS Bridge" "%~dp0run_bridge.bat"
start "JARVIS Web" "%~dp0run_npm.bat"

echo.
echo   Bridge : http://127.0.0.1:8787
echo   Web    : http://127.0.0.1:5173
echo.
echo Buka http://localhost:5173 di browser, lalu klik INITIALISE.
echo Jalankan stop.bat untuk menghentikan keduanya.
echo.
ping -n 4 127.0.0.1 >nul
