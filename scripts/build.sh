#!/bin/sh
# Empacota só os arquivos que a extensão usa em dist/history-blocker-<versão>.zip.
set -e
cd "$(dirname "$0")/.."
v=$(node -p "require('./manifest.json').version")
mkdir -p dist && rm -f "dist/history-blocker-$v.zip"
zip -q "dist/history-blocker-$v.zip" manifest.json background.js match.js options.html options.css options.js icons/icon-16.png icons/icon-32.png icons/icon-48.png icons/icon-128.png
echo "dist/history-blocker-$v.zip"
