@echo off
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\Git\cmd"
title Push manual ke GitHub
echo === PUSH MANUAL ===
git add -A
git commit -m "update manual %date% %time%"
git push origin HEAD
echo.
echo Selesai - lihat pesan di atas (lihat juga sync-log.txt).
pause
