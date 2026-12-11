@echo off
title Bodegas Unidas
cd /d "%~dp0"
if not exist node_modules call npm install
call npm run build || (echo Fallo la compilacion & pause & exit /b 1)
start "" http://localhost:5173/
call npm run preview
