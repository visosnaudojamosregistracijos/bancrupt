@echo off
chcp 65001 >nul
cd /d "%~dp0"
set SERVER=root@185.34.52.222
echo ================================================
echo   BANCRUPT zaidimo atnaujinimas serveryje
echo   https://www.bankrotuoju.lt  ir  https://www.bankro.lt
echo ================================================
echo.
echo Zaideju duomenu baze serveryje NELIECIAMA.
echo /netoride, /bendrija, /daiva, /pinigai NELIECIAMI.
echo.

echo [1/3] Issaugau pakeitimus kompiuteryje - git...
git add -A
git diff --cached --quiet
if errorlevel 1 goto commit
echo        Nauju pakeitimu nera - siunciu tai, kas jau issaugota.
goto push

:commit
git commit -q -m "Atnaujinimas %date% %time:~0,5%"
if errorlevel 1 goto klaida_git

:push
echo [2/3] Siunciu i GitHub...
git push -q origin master
if errorlevel 1 goto klaida_push

echo [3/3] Atnaujinu serveri - paklaus SERVERIO slaptazodzio...
ssh %SERVER% "cd /var/www/bancrupt && git pull -q origin master --no-rebase && (git diff --name-only HEAD@{1} HEAD 2>/dev/null | grep -q package.json && npm install --omit=dev --no-audit --no-fund || true) && pm2 restart bancrupt --update-env >/dev/null && echo && echo '  OK - zaidimas atnaujintas ir perkrautas.' && pm2 list | grep -E 'name|bancrupt'"
if errorlevel 1 goto klaida_serveris

echo.
echo  Narsykleje paspausk Ctrl+F5:  https://www.bankrotuoju.lt
echo.
pause
exit /b

:klaida_git
echo.
echo  KLAIDA - nepavyko issaugoti pakeitimu. Nukopijuok sio lango teksta ir atsiusk Claude.
echo.
pause
exit /b

:klaida_push
echo.
echo  KLAIDA - nepavyko issiusti i GitHub. Nukopijuok sio lango teksta ir atsiusk Claude.
echo.
pause
exit /b

:klaida_serveris
echo.
echo  KLAIDA - serveris neatnaujintas. Nukopijuok sio lango teksta ir atsiusk Claude.
echo.
pause
exit /b
