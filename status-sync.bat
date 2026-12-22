@echo off
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd"
title Status Auto-Sync GitHub
echo ==========================================
echo   STATUS AUTO-SYNC GITHUB - LATIHAN SKD
echo ==========================================
echo.
echo [1] Watcher berjalan sekarang?
tasklist /FI "IMAGENAME eq pythonw.exe" /FO CSV | find /i "pythonw" >nul 2>&1
if %errorlevel%==0 (
  echo     YA - perubahan file akan tersinkron otomatis
) else (
  echo     TIDAK - dobel-klik "sync-github-bg.bat" untuk menyalakan
)
echo.
echo [2] Shortcut Startup (auto-nyala tiap login Windows)?
if exist "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\AutoSync-GitHub-SKD.lnk" (
  echo     ADA - setelah laptop nyala dan login, sync jalan sendiri
) else (
  echo     TIDAK ADA - dobel-klik "pasang-autosync.bat"
)
echo.
echo [3] Log sinkronisasi 5 terakhir:
if exist sync-log.txt (
  powershell -NoProfile -Command "Get-Content '%~dp0sync-log.txt' -Tail 5"
) else (
  echo     (belum ada log)
)
echo.
echo [4] Kondisi repo lokal:
git status -sb
echo.
echo --------------------------------------------------
echo INGAT:
echo - Laptop mati = HP tetap bisa buka aplikasi di GitHub
echo   Pages (versi terakhir yang tersinkron), 24 jam.
echo - Laptop nyala + login Windows = watcher hidup sendiri,
echo   tidak perlu login ulang, tidak perlu klik apa pun.
echo - ragu? jalankan file ini kapan saja.
echo --------------------------------------------------
pause
