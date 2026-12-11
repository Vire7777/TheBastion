@echo off
setlocal
cd /d "%~dp0"

if not exist build mkdir build

echo Compilation de SOUPIR: The Bastion...
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo ERREUR : Node.js est introuvable dans le PATH.
    echo Le nouveau systeme de build en a besoin pour injecter la version et construire le bundle JavaScript.
    pause
    exit /b 1
)

if not exist "tools\tweego\tweego.exe" (
    echo ERREUR : tools\tweego\tweego.exe est introuvable.
    pause
    exit /b 1
)

if not exist "src\build\build-story.mjs" (
    echo ERREUR : src\build\build-story.mjs est introuvable.
    pause
    exit /b 1
)

rem Les images et sons viennent uniquement de src\assets.
node "src\build\build-story.mjs" ^
    --tweego "tools\tweego\tweego.exe" ^
    --output "build\SoupirTheBastion.html"

if errorlevel 1 (
    echo.
    echo La compilation a echoue.
    pause
    exit /b 1
)

echo.
echo Compilation terminee.
echo La version de src\version.json a ete injectee dans le jeu.

if /I not "%~1"=="--no-open" (
    start "" "build\SoupirTheBastion.html"
)

exit /b 0
