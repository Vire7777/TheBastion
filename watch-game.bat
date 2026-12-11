@echo off
setlocal
cd /d "%~dp0"

if not exist build mkdir build

echo.
echo ==========================================
echo   SOUPIR: The Bastion - Development Mode
echo ==========================================
echo.

echo Compilation initiale...
call "%~dp0build-game.bat" --no-open
if errorlevel 1 exit /b 1

echo.
echo Ouverture du jeu...
start "" "build\SoupirTheBastion.html"

echo.
echo Surveillance de src...
echo Chaque sauvegarde relance le build complet :
echo - validation JavaScript
echo - injection de src\version.json
echo - bundle JavaScript deterministe
echo - copie des assets
echo - compilation Tweego
echo.
echo Rafraichissez ensuite le navigateur avec F5.
echo CTRL+C pour arreter.
echo.

call :GetFingerprint
set "LAST_FINGERPRINT=%FINGERPRINT%"

:WatchLoop
timeout /t 1 /nobreak >nul
call :GetFingerprint
if "%FINGERPRINT%"=="%LAST_FINGERPRINT%" goto WatchLoop

set "LAST_FINGERPRINT=%FINGERPRINT%"
echo.
echo Modification detectee - recompilation...
call "%~dp0build-game.bat" --no-open
if errorlevel 1 (
    echo Le build a echoue. Corrigez le probleme puis sauvegardez de nouveau un fichier.
) else (
    echo Build termine. Rafraichissez le navigateur avec F5.
)
goto WatchLoop

:GetFingerprint
set "FINGERPRINT=0|0"
for /f "usebackq delims=" %%T in (`powershell -NoProfile -Command "$paths=@('src'); $files=Get-ChildItem -Path $paths -Recurse -File -ErrorAction SilentlyContinue; if($files){$max=($files ^| Measure-Object LastWriteTimeUtc -Maximum).Maximum; '{0}|{1}' -f $files.Count,$max.Ticks}else{'0|0'}"`) do set "FINGERPRINT=%%T"
exit /b 0
