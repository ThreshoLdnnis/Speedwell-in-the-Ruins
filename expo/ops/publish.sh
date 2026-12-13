#!/bin/bash
# Upload the reviewed static build and atomically select it. No model or public API.
set -euo pipefail
cd "$(dirname "$0")/.."
PUBLIC="$PWD/build"
test -s "$PUBLIC/index.html"
test -z "$(find "$PUBLIC" ! -type d ! -type f -print)"
test -z "$(cd "$PUBLIC" && find . -mindepth 1 -print | grep -Ei '/(\.|(docs|scripts|src|node_modules|ai-log|t3-visual|dist)(/|$)|package(-lock)?\.json$)|\.(map|md|log|env|zip|py|db)$' || :)"
if LC_ALL=C grep -rIEq '127\.0\.0\.1|localhost|0\.0\.0\.0|\[::1\]|file://|/Users/|/api/(design|status)|api\.openai-next\.com|sk-[a-zA-Z0-9_-]{17,}' "$PUBLIC"; then exit 1; fi
(cd build && shasum -a 256 -c ../qa/site.sha256 >/dev/null)
count=$(wc -l < qa/site.sha256 | xargs)
test "$count" -eq "$(cd build && find . -type f|wc -l)"
version=$(date -u +%Y%m%dT%H%M%SZ)
host=(ssh -T -o RemoteCommand=none -o BatchMode=yes -o StrictHostKeyChecking=yes yycore)
old=$("${host[@]}" 'readlink /var/www/speedwell/current')
[[ "$old" =~ ^releases/(ready|[0-9]{8}T[0-9]{6}Z)$ ]]
if [ "${1:-}" != "$old" ];then echo "Active release: $old. Check before replacing.";exit 1;fi
echo "Uploading releases/$version ($count files) over $old"
COPYFILE_DISABLE=1 tar --no-xattrs -C "$PUBLIC" -cf - . |
 "${host[@]}" "set -eu
 cd /var/www/speedwell
 sudo -n mkdir releases/$version
 sudo -n tar --no-same-owner -xf - -C releases/$version
 sudo -n chmod -R u=rwX,go=rX releases/$version
 sudo -n -u www-data test -s releases/$version/index.html
 test -z \"\$(find releases/$version ! -type d ! -type f)\"
 test \$(find releases/$version -type f | wc -l) -eq $count"
"${host[@]}" "cd /var/www/speedwell/releases/$version && sudo -n -u www-data sha256sum --quiet -c -" <qa/site.sha256
select_static_release(){
  local from="$1" target="$2"
  "${host[@]}" "set -eu
    cd /var/www/speedwell
    test -s '$target/index.html'
    test \"\$(readlink current)\" = '$from'
    sudo -n ln -s '$target' .next.$version
    sudo -n mv -Tf .next.$version current
    readlink current"
}
select_static_release "$old" "releases/$version"
check_static_release(){
  for key in index.html make/desk.js box/box.js work/work.js gallery/wall.js;do
    local actual expected
    actual=$(curl --compressed --retry 1 -fsS --max-time 22 "https://speedwell.yaobii.com/$key"|shasum -a256 |awk '{print $1}') || return 1
    expected=$(shasum -a256 "build/$key"|awk '{print $1}')
    test "$actual" = "$expected" || return 1
  done
  test "$(curl -sS --max-time 10 https://speedwell.yaobii.com/api/status -o /dev/null -w '%{http_code}')" = 503
}
if ! check_static_release;then
  echo 'Static check failed. Rolling back.'
  select_static_release "releases/$version" "$old"
  exit 1
fi
cp qa/site.sha256 "qa/$version.sha256"
echo "Verified $version, previous $old" |tee -a qa/releases.log
