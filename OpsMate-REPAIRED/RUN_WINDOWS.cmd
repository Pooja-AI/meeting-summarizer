@echo off
cd /d "%~dp0"
echo Installing clean Angular 19 dependencies...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del /q package-lock.json
call npm install --no-audit
if errorlevel 1 (echo INSTALL FAILED & pause & exit /b 1)
call npm ls @angular/core @angular/cli @angular-devkit/build-angular
call npm run build
if errorlevel 1 (echo BUILD FAILED & pause & exit /b 1)
call npm start
pause
