@echo off
title Revs Media Studio v5.0 Master Edition - Baslatici
cls

echo ======================================================================
echo    REVS MEDIA STUDIO v5.0 MASTER EDITION - BASLATICI
echo ======================================================================
echo.

cd /d "%~dp0"

echo [1/2] Python kontrol ediliyor...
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

REM 6. C kok dizini
for /d %%D in ("C:\Python3*") do (
    if exist "%%D\python.exe" (
        "%%D\python.exe" -c "import sys; print(sys.version)" >nul 2>&1
        if not errorlevel 1 (
            set PY_CMD="%%D\python.exe"
            goto FOUND
        )
    )
)

echo [HATA] Sisteminizde calisabilir bir Python 3 surumu bulunamadi!
echo Lutfen python.org adresinden Python kurarken "Add Python to PATH" secenegini isaretleyin.
pause
exit /b 1

:FOUND
echo [OK] Python bulundu: %PY_CMD%
echo.

echo [2/2] Gerekli modern kutuphaneler kontrol ediliyor...
%PY_CMD% -c "import webview" >nul 2>&1
if errorlevel 1 (
    echo [BILGI] Eksik kutuphaneler yukleniyor, lutfen bekleyin...
    %PY_CMD% -m pip install --quiet --no-warn-script-location --disable-pip-version-check --trusted-host pypi.org --trusted-host files.pythonhosted.org pywebview
) else (
    echo [OK] Kutuphaneler hazir.
)

echo.
echo Uygulama baslatiliyor, lutfen bekleyin...
%PY_CMD% main.py
if errorlevel 1 (
    echo.
    echo ======================================================================
    echo [HATA] Uygulama beklenmedik bir sekilde sonlandi.
    echo ======================================================================
    pause
)
