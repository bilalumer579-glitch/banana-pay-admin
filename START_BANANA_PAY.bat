@echo off
title BANANA PAY Demo Server
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:5500/index.html
  py -m http.server 5500
  goto end
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:5500/index.html
  python -m http.server 5500
  goto end
)
echo Python was not found.
echo Install VS Code Live Server extension, then right-click index.html and choose Open with Live Server.
pause
:end
