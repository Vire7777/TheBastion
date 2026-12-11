@echo off
setlocal
rem Compile le jeu en version minifiee, puis prepare le zip a distribuer (itch.io ou site web).
rem Resultat : dist\SoupirTheBastion-vX.Y.Z-web.zip (et dist\web\ pour tester).
rem La premiere fois, lancez "npm install" dans ce dossier (installe esbuild pour la minification).
rem Pour emballer le build existant sans recompiler : package-game.bat --no-build
cd /d "%~dp0"

if /I "%~1"=="--no-build" goto :package

if not exist "node_modules\esbuild" (
    echo Installation de l'outil de minification ^(esbuild^)...
    call npm install --no-fund --no-audit
    if errorlevel 1 goto :fail
)
set "BASTION_MINIFY=1"
call "%~dp0build-game.bat" --no-open
if errorlevel 1 goto :fail
set "BASTION_MINIFY="

:package
node "src\build\package-game.mjs"
if errorlevel 1 goto :fail
if not "%NO_PAUSE%"=="1" pause
exit /b 0

:fail
echo.
echo La preparation du paquet a echoue.
if not "%NO_PAUSE%"=="1" pause
exit /b 1
