@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "" /min cmd /c "timeout /t 2 /nobreak >nul && start http://127.0.0.1:3000/index.html"
node server.js
