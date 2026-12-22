# Buat shortcut auto-sync di folder Startup Windows (tanpa admin).
# Watcher jalan otomatis setiap login, di background (pythonw, tanpa window).
$ErrorActionPreference = "Stop"
$folder = Split-Path -Parent $MyInvocation.MyCommand.Path
$pyw = "C:\Users\astut\AppData\Local\Python\pythoncore-3.14-64\pythonw.exe"
if (-not (Test-Path $pyw)) {
    $cmd = Get-Command pythonw -ErrorAction SilentlyContinue
    if ($cmd) { $pyw = $cmd.Source } else { Write-Host "pythonw.exe tidak ditemukan." -ForegroundColor Red; exit 1 }
}
$lnk = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs\Startup\AutoSync-GitHub-SKD.lnk"
$ws = New-Object -ComObject WScript.Shell
$sc = $ws.CreateShortcut($lnk)
$sc.TargetPath = $pyw
$sc.Arguments = '"' + $folder + '\sync-github.py"'
$sc.WorkingDirectory = $folder
$sc.Description = "Auto-sync GitHub - Latihan SKD CPNS 2026"
$sc.Save()
Write-Host "OK: auto-sync akan jalan otomatis tiap login Windows." -ForegroundColor Green
Write-Host "Shortcut: $lnk"
