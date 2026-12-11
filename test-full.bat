@echo off
setlocal
rem Suite complete (environ 1 minute en parallele), puis les 3 tests dans un vrai Chrome.
rem A lancer avant une sortie. Le jeu doit etre compile (build-game.bat).
cd /d "%~dp0"
node "src\build\validate-javascript.mjs"
if errorlevel 1 goto :fail
node "src\tests\run-tests-parallel.mjs" %*
if errorlevel 1 goto :fail

if "%CHROMIUM_BIN%"=="" if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROMIUM_BIN=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if "%CHROMIUM_BIN%"=="" (
    echo Chrome introuvable : tests navigateur ignores. Definissez CHROMIUM_BIN pour les lancer.
    goto :ok
)
if not exist "build\SoupirTheBastion.html" (
    echo build\SoupirTheBastion.html absent : lancez build-game.bat avant les tests navigateur.
    goto :fail
)
pushd src
node "tests\browser-smoke.mjs"
if errorlevel 1 (popd & goto :fail)
node "tests\browser-smoke-isolated.mjs"
if errorlevel 1 (popd & goto :fail)
node "tests\browser-save-reload.mjs" --html "..\build\SoupirTheBastion.html"
if errorlevel 1 (popd & goto :fail)
popd
:ok
echo.
echo Suite complete : OK
if not "%NO_PAUSE%"=="1" pause
exit /b 0
:fail
echo.
echo Suite complete : ECHEC
if not "%NO_PAUSE%"=="1" pause
exit /b 1
