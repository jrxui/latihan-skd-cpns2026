@echo off
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\GitHub CLI;C:\Program Files\Git\cmd"
title Login GitHub - sekali saja
echo ==================================================
echo   LOGIN GITHUB (sekali saja, tersimpan permanen)
echo ==================================================
echo.
echo Langkah:
echo  1. Tekan ENTER di window ini - browser akan terbuka
echo  2. Pilih "Login with a one-time code"
echo  3. Salin kode, tempel di halaman github.com/login/device
echo  4. Autorisasi - kembali ke sini
echo.
gh auth login --hostname github.com --git-protocol https --web
echo.
if %errorlevel%==0 (
  echo SUKSES - login GitHub tersimpan.
) else (
  echo LOGIN GAGAL - lihat pesan di atas, lalu ulangi.
)
echo.
echo Lanjut chat dengan asisten: bilang "sudah login".
pause
