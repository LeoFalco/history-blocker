#!/bin/sh
# Renderiza as capturas da loja (1280x800) com dados de exemplo de store/mock.js.
set -e
cd "$(dirname "$0")/.."
python3 -m http.server 8765 >/dev/null 2>&1 & srv=$!
trap 'kill $srv' EXIT
sleep 1
chrome="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
prof=$(mktemp -d)
for scene in list block; do
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$prof" --window-size=1280,800 \
    --virtual-time-budget=4000 --screenshot="store/screenshot-$scene.png" "http://localhost:8765/preview.html#$scene" 2>/dev/null
done
