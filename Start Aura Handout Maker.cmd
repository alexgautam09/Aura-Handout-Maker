@echo off
setlocal
title Aura Handout Maker
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" goto packages
where py >nul 2>nul
if errorlevel 1 (
  python -m venv .venv
) else (
  py -3 -m venv .venv
)
if errorlevel 1 goto failed
:packages
".venv\Scripts\python.exe" -c "import fastapi,uvicorn,pypdf" >nul 2>nul
if errorlevel 1 (
  ".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements.txt
  if errorlevel 1 goto failed
)
".venv\Scripts\python.exe" start.py
if errorlevel 1 goto failed
exit /b 0
:failed
echo Please check Python 3.11 or newer and the setup steps in README.md.
pause
exit /b 1
