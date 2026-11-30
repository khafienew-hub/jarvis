@echo off
chcp 65001 >nul
cd /d "%~dp0"
title JARVIS Bridge

echo Membersihkan proses lama di port 8787...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ids = Get-NetTCPConnection -LocalPort 8787 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess; foreach ($id in $ids) { try { Stop-Process -Id $id -Force -ErrorAction Stop; Write-Host ('  Stopped PID ' + $id) } catch {} }"

echo.
echo Menjalankan JARVIS Bridge (engine OpenCode)...
npm run bridge

echo.
echo Bridge berhenti. Tekan tombol apa pun untuk menutup jendela.
pause >nul
