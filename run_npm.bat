@echo off
chcp 65001 >nul
cd /d "%~dp0"
title JARVIS Web

echo Membersihkan proses lama di port 5173...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ids = Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess; foreach ($id in $ids) { try { Stop-Process -Id $id -Force -ErrorAction Stop; Write-Host ('  Stopped PID ' + $id) } catch {} }"

echo.
echo Menjalankan Vite dev server...
npm run dev -- --host 127.0.0.1

echo.
echo Web server berhenti. Tekan tombol apa pun untuk menutup jendela.
pause >nul
