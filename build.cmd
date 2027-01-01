@echo off
setlocal
cd /d "%~dp0"
set "NODE_BIN=node.exe"
where node.exe >nul 2>nul
if errorlevel 1 (
  set "NODE_BIN="
  if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\selected-framework" (
    set /p "FRAMEWORK="<"%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\selected-framework"
  )
)
if not defined NODE_BIN if defined FRAMEWORK set "NODE_BIN=%FRAMEWORK%\dependencies\node\bin\node.exe"
if not defined NODE_BIN (
  echo Please install Node.js 22 or newer.
  pause
  exit /b 1
)
"%NODE_BIN%" tools\build.mjs %*
if errorlevel 1 (
  pause
  exit /b 1
)
