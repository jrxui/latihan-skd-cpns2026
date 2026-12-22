@echo off
cd /d "%~dp0"
title Lepas Auto-Sync GitHub
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0auto-sync-stop.ps1"
pause
