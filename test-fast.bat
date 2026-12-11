@echo off
setlocal
rem Tests rapides (environ 40 secondes) : validateur + suite sans les tests lents.
rem A lancer apres chaque modification.
cd /d "%~dp0"
node "src\build\validate-javascript.mjs"
if errorlevel 1 goto :fail
node "src\tests\run-tests-parallel.mjs" --fast %*
if errorlevel 1 goto :fail
echo.
echo Tests rapides : OK
if not "%NO_PAUSE%"=="1" pause
exit /b 0
:fail
echo.
echo Tests rapides : ECHEC
if not "%NO_PAUSE%"=="1" pause
exit /b 1
