@echo off
title LinkSeguro
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale a versao 20 ou mais nova em https://nodejs.org e tente de novo.
  pause
  exit /b 1
)
echo Iniciando o LinkSeguro em http://127.0.0.1:4173 ...
start "" http://127.0.0.1:4173
node server.js
pause
