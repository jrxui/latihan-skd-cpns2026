# Lepas auto-sync: hapus shortcut Startup + hentikan watcher yang sedang jalan.
$lnk = Join-Path $env:APPDATA "Microsoft\Windows\Start Menu\Programs\Startup\AutoSync-GitHub-SKD.lnk"
if (Test-Path $lnk) {
    Remove-Item $lnk -Force
    Write-Host "OK: shortcut Startup dihapus." -ForegroundColor Green
} else {
    Write-Host "Shortcut Startup tidak ditemukan (mungkin belum terpasang)." -ForegroundColor Yellow
}
$proc = Get-CimInstance Win32_Process -Filter "Name='pythonw.exe'" |
    Where-Object { $_.CommandLine -like "*sync-github.py*" }
if ($proc) {
    $proc | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Write-Host "OK: watcher yang sedang jalan dihentikan." -ForegroundColor Green
} else {
    Write-Host "Tidak ada watcher yang sedang jalan." -ForegroundColor Yellow
}
