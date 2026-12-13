#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p dist/talk
cp -R ../../expo/public/. dist/
cp index.html *.js *.css *.svg dist/talk/
yy resource start speedwell-chat-study --task speedwell-chat-study --ttl 43200 -- python3 -I -B -m http.server 4396 --bind 127.0.0.1 --directory "$PWD/dist"
