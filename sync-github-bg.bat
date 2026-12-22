@echo off
rem Menjalankan watcher auto-sync di background (tanpa window).
cd /d "%~dp0"
set "PYW=C:\Users\astut\AppData\Local\Python\pythoncore-3.14-64\pythonw.exe"
if exist "%PYW%" (
  start "" "%PYW%" "%~dp0sync-github.py"
) else (
  where pythonw >nul 2>nul
  if not errorlevel 1 (
    start "" pythonw "%~dp0sync-github.py"
  ) else (
    start "" /min python "%~dp0sync-github.py"
  )
)
