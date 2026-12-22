@echo off
cd /d "%~dp0"
title Pasang Auto-Sync GitHub
echo Memasang auto-sync di folder Startup (tanpa admin)...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0auto-sync-startup.ps1"
echo.
echo Menjalankan watcher sekarang juga...
call "%~dp0sync-github-bg.bat"
echo.
echo Selesai. Log sinkronisasi: sync-log.txt
pause
