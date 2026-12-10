@echo off
setlocal EnableExtensions
cd /d "%~dp0.."
set "GAME_HTML=%CD%\..\build\SoupirTheBastion.html"
if not exist "%GAME_HTML%" (
  echo [ERREUR] Construisez d'abord le jeu complet avec Tweego : %GAME_HTML%
  exit /b 2
)
where node >nul 2>nul
if errorlevel 1 (
  echo [ERREUR] Node.js n'est pas installe ou introuvable dans PATH.
  exit /b 2
)
set "BROWSER="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER (
  echo [ERREUR] Chrome ou Edge est introuvable.
  exit /b 2
)
node tests\browser-save-reload.mjs --html "%GAME_HTML%" --browser "%BROWSER%" --report "%CD%\tests\dernier-test-f5.json"
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo La persistance F5 N'EST PAS validee. Voir l'erreur ci-dessus et tests\dernier-test-f5.json.
if "%RC%"=="0" echo Tests F5, sauvegarde manuelle et chargement : reussis.
echo Compte-rendu : tests\dernier-test-f5.json
pause
exit /b %RC%
