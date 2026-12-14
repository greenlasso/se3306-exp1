@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1 || goto fail
if not exist lab1-csr\node_modules\vite\bin\vite.js (
  call npm --prefix lab1-csr install --no-audit --no-fund || goto fail
)
if not exist lab1-ssr\node_modules\express\index.js (
  call npm --prefix lab1-ssr install --no-audit --no-fund || goto fail
)
call npm --prefix lab1-csr run build || goto fail
node lab1-ssg\build-ssg.js || goto fail
node verify.mjs --serve
if errorlevel 1 goto fail
exit /b 0
:fail
echo Check Node.js 20+, npm, network and ports 5173, 3000 and 8080.
pause
exit /b 1
