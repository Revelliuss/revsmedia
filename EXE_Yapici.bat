@echo off
title Revs Media Studio v5.0 Master Edition - EXE Derleyici
cls

echo ======================================================================
echo    REVS MEDIA STUDIO v5.0 MASTER EDITION - HIZLI EXE DERLEYICI
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/4] Python kontrol ediliyor...
set PY_CMD=

REM 1. py launcher
py -3 -c "import sys; print(sys.version)" >nul 2>&1
if not errorlevel 1 (
    set PY_CMD=py -3
    goto FOUND
)

REM 2. PATH python
python -c "import sys; print(sys.version)" >nul 2>&1
if not errorlevel 1 (
    set PY_CMD=python
    goto FOUND
)

REM 3. Python 3.15+ pythoncore konumu
for /d %%D in ("%LOCALAPPDATA%\Python\pythoncore-*") do (
    if exist "%%D\python.exe" (
        "%%D\python.exe" -c "import sys; print(sys.version)" >nul 2>&1
        if not errorlevel 1 (
            set PY_CMD="%%D\python.exe"
            goto FOUND
        )
    )
)

REM 4. Programs Python
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do (
    if exist "%%D\python.exe" (
        "%%D\python.exe" -c "import sys; print(sys.version)" >nul 2>&1
        if not errorlevel 1 (
            set PY_CMD="%%D\python.exe"
            goto FOUND
        )
    )
)

REM 5. Program Files
for /d %%D in ("%ProgramFiles%\Python3*") do (
    if exist "%%D\python.exe" (
        "%%D\python.exe" -c "import sys; print(sys.version)" >nul 2>&1
        if not errorlevel 1 (
            set PY_CMD="%%D\python.exe"
            goto FOUND
        )
    )
)

echo [HATA] Sisteminizde calisabilir bir Python 3 surumu bulunamadi!
pause
exit /b 1

:FOUND
echo [OK] Python bulundu: %PY_CMD%
echo.
echo [2/4] Gerekli derleme paketleri kontrol ediliyor...
%PY_CMD% -m pip install --upgrade --quiet --no-warn-script-location --disable-pip-version-check pyinstaller pywebview yt-dlp pillow mutagen pycryptodomex certifi websockets

echo.
echo [3/4] Gecici derleme dosyalari temizleniyor...
if exist "build" rmdir /s /q "build" >nul 2>&1
if exist "release" rmdir /s /q "release" >nul 2>&1
if exist "Revs_Vi.spec" del /f /q "Revs_Vi.spec" >nul 2>&1

echo.
echo [4/4] Revs_Media_Studio.exe optimize edilerek derleniyor, lutfen bekleyin...
%PY_CMD% -W ignore -m PyInstaller --noconfirm --clean --onefile --windowed --name "Revs_Media_Studio" --icon "app_icon.ico" --distpath "release" --add-data "web;web" --add-data "app_icon.ico;." --add-data "app_icon.png;." --collect-data webview --collect-binaries webview --hidden-import webview.platforms.winforms --hidden-import webview.platforms.edgechromium --hidden-import yt_dlp --hidden-import mutagen --hidden-import Cryptodome --hidden-import PIL --hidden-import certifi --hidden-import websockets --exclude-module webview.platforms.android --exclude-module webview.platforms.cocoa --exclude-module webview.platforms.gtk --exclude-module webview.platforms.qt --exclude-module Cryptodome.SelfTest --exclude-module certifi.tests --exclude-module tkinter "main.py"

if exist "release\Revs_Media_Studio.exe" (
    copy /Y "release\Revs_Media_Studio.exe" "%USERPROFILE%\Desktop\Revs_Media_Studio.exe" >nul 2>&1
    echo.
    echo ======================================================================
    echo  [BASARILI] Optimize Revs_Media_Studio.exe Masaustunuze kopyalandi!
    echo  Konum: %USERPROFILE%\Desktop\Revs_Media_Studio.exe
    echo ======================================================================
) else (
    echo.
    echo [HATA] Derleme tamamlanamadi! Lutfen hata ciktisini kontrol edin.
)

echo.
pause
