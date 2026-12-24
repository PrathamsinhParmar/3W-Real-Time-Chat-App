@echo off
title 3W Chat App - Launcher
echo Starting 3W Chat App (Backend + Frontend)...

start "3W Chat Server" cmd /k "cd /d "%~dp0server" && npm start"
timeout /t 2 /nobreak >nul
start "3W Chat Client" cmd /k "cd /d "%~dp0client" && npm start"

echo Both servers are starting in separate windows.
