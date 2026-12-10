@echo off
rem Локальный запуск Геотренажёра: http://localhost:8080
cd /d "%~dp0"
echo Запускаю Геотренажёр на http://localhost:8080 ...
start "" http://localhost:8080
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8080
  goto :eof
)
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8080
  goto :eof
)
echo Python не найден. Установите Python с python.org или просто откройте index.html двойным кликом.
pause
