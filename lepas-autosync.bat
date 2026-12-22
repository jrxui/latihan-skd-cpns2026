@echo off
title Lepas Auto-Sync GitHub
schtasks /delete /tn "AutoSync-GitHub-SKD" /f
echo.
echo Auto-sync dilepas dari Task Scheduler.
echo (Watcher yang sedang jalan akan berhenti saat PC di-restart/logoff.)
pause
