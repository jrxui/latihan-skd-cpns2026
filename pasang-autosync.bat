@echo off
cd /d "%~dp0"
title Pasang Auto-Sync GitHub
echo Memasang Task Scheduler "AutoSync-GitHub-SKD" (jalan otomatis tiap login Windows)...
schtasks /create /tn "AutoSync-GitHub-SKD" /tr "\"%~dp0sync-github-bg.bat\"" /sc onlogon /f
if %errorlevel%==0 (
  echo Task terpasang. Menjalankan auto-sync sekarang juga...
  call "%~dp0sync-github-bg.bat"
  echo Auto-sync aktif. Log: sync-log.txt
) else (
  echo GAGAL memasang task.
)
pause
