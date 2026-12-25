@echo off
rem Startar Blissverktyget2 pa den har datorn och oppnar det i webblasaren.
rem Stang fonstret "Blissverktyget2 - server" nar du ar klar.
start "Blissverktyget2 - server" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\serve.ps1" -Port 8771
timeout /t 2 /nobreak >nul
start "" http://localhost:8771/start.html
