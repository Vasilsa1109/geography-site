#!/bin/sh
# Локальный запуск Геотренажёра: http://localhost:8080
cd "$(dirname "$0")"
echo "Запускаю Геотренажёр на http://localhost:8080 (Ctrl+C — остановить)"
( sleep 1; xdg-open http://localhost:8080 2>/dev/null || open http://localhost:8080 2>/dev/null ) &
python3 -m http.server 8080
