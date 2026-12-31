@echo off
cd /d "%~dp0"
call npm install || goto fail
call npm run dist || goto fail
echo Done. Your app is in the dist folder.
explorer dist
pause
exit /b
:fail
echo Build failed. Copy the messages above and send them to Claude.
pause
