@echo off
chcp 65001 >nul
cd /d "%~dp0"
title JARVIS Stop

echo Menghentikan JARVIS Bridge (8787) dan Web (5173)...

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports = Get-NetTCPConnection -LocalPort 8787,5173 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess; $orphans = Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*bridge\server.mjs*' } | Select-Object -ExpandProperty ProcessId; $all = @($ports) + @($orphans) | Where-Object { $_ } | Sort-Object -Unique; foreach ($id in $all) { try { Stop-Process -Id $id -Force -ErrorAction Stop; Write-Host ('  Stopped PID ' + $id) } catch {} }; if (-not $all) { Write-Host '  Tidak ada proses JARVIS yang berjalan.' }"

echo.
echo Selesai.
ping -n 3 127.0.0.1 >nul
