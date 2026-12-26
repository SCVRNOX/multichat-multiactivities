@echo off
cd /d "%~dp0"
start "" http://localhost:8420
py -m http.server 8420 --bind 127.0.0.1 || python -m http.server 8420 --bind 127.0.0.1
pause
