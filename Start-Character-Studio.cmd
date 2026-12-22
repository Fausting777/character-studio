@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 20 or newer from https://nodejs.org/ & pause & exit /b 1)
where npm >nul 2>nul || (echo npm is required. & pause & exit /b 1)
node -e "if(+process.versions.node.split('.')[0]<20)process.exit(1)" || (echo Node.js 20 or newer is required. & pause & exit /b 1)
if not exist "node_modules\three\build\three.module.js" (
  echo Installing pinned Three.js dependency...
  call npm ci --ignore-scripts --no-audit --no-fund || (echo Dependency installation failed. & pause & exit /b 1)
)
echo Open http://127.0.0.1:8787/ in your browser. Close this window to stop the server.
call npm start
pause
