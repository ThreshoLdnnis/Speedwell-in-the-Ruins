#!/bin/zsh
# Both launchers live in the demo folder and use the same local-only check.
set -eu
cd "${0:A:h}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
folder=现场文件
case "${0:t}" in
  01*) port=4374; name=speedwell-expo-presenter; site=site
       command_args=(python3 -I -B "$PWD/$folder/server/design.py" --site "$PWD/$folder/$site") ;;
  02*) port=4372; name=speedwell-expo-public; site=offline
       command_args=(python3 -I -B -m http.server "$port" --bind 127.0.0.1 --directory "$PWD/$folder/$site") ;;
  *) print -r -- '请打开「01」或「02」开头的启动文件。';exit 1 ;;
esac
base="http://127.0.0.1:$port/"
function speedwell_site_ready() {
  /usr/bin/curl --noproxy '*' -fsS --max-time 2 "${base}make/desk.js" 2>/dev/null | /usr/bin/cmp -s - "$folder/$site/make/desk.js"
}
if ! speedwell_site_ready; then
  if /usr/bin/curl --noproxy '*' --max-time 2 -s "$base" -o /dev/null; then
    print -r -- "端口 $port 已在使用。请先关闭之前的演示，或使用另一个启动文件。"
    exit 1
  fi
  if (( $+commands[yy] )); then
    yy resource start "$name" --task speedwell-expo --ttl 46800 -- "${command_args[@]}"
  else
    "${command_args[@]}" &
    pid=$!
    trap 'kill "$pid" 2>/dev/null || true' EXIT
  fi
  for attempt in {1..24}; do
    if speedwell_site_ready;then break;fi
    sleep 0.35
  done
fi
if ! speedwell_site_ready; then
  print -r -- '本机站点没有打开，请用另一个启动文件。公网地址 https://speedwell.yaobii.com/'
  exit 1
fi
print -r -- "已核对本机页面 $base"
if [[ "${1:-}" != --check ]]; then
  /usr/bin/open -a "Google Chrome" "$base" || /usr/bin/open "$base"
fi
if [[ -n "${pid:-}" ]]; then
  print -r -- '请保留这个窗口，按 Control-C 结束。'
  wait "$pid"
fi
