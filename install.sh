#!/bin/bash
set -euo pipefail

REPO="yahya-ahmed102/althivo"
bold=$'\033[1m'; dim=$'\033[2m'; plain=$'\033[0m'
say() { printf '  %s\n' "$1"; }
stop() { printf '\n  %s%s%s\n\n' "$bold" "$1" "$plain" >&2; exit 1; }

value() {
  awk -v want="$1" '
    { line = $0; sub(/^[ \t]+/, "", line); sub(/[ \t\r]+$/, "", line) }
    { first = substr(line, 1, 1); last = substr(line, length(line), 1) }
    first == "}" || first == "]" { depth--; next }
    match(line, /^"[^"]*"[ ]*:/) {
      key = substr(line, 2); sub(/".*/, "", key); rest = substr(line, RLENGTH + 1); sub(/^[ ]+/, "", rest); path[depth] = key
      if (rest == "{" || rest == "[") { depth++; next }
      full = path[1]; for (i = 2; i <= depth; i++) full = full "." path[i]
      if (full == want) { sub(/,$/, "", rest); gsub(/^"|"$/, "", rest); print rest; exit }
      next
    }
    last == "{" || last == "[" { depth++; path[depth] = "" }
  ' "$SRC/althivo.json"
}

fetch() {
  local file="$CACHE/$1"
  if [ -f "$file" ] && [ "$(shasum -a "$3" "$file" | cut -d' ' -f1)" = "$4" ]; then return; fi
  rm -f "$file"
  curl -fL --retry 4 --retry-delay 2 --connect-timeout 20 -C - --progress-bar -o "$file.part" "$2" || { rm -f "$file.part"; curl -fL --retry 4 --retry-delay 2 --connect-timeout 20 --progress-bar -o "$file.part" "$2"; } || stop "The download did not finish. Check your internet connection, then run the same line again."
  if [ "$(shasum -a "$3" "$file.part" | cut -d' ' -f1)" != "$4" ]; then rm -f "$file.part"; stop "A downloaded file was damaged. Run the same line again."; fi
  mv "$file.part" "$file"
}

main() {
  printf '\n  %sA L T H I V O%s\n\n' "$bold" "$plain"

  [ "$(uname -s)" = Darwin ] || stop "This installer is for the Mac. On other computers, follow the steps in the README."
  [ "$(sw_vers -productVersion | cut -d. -f1)" -ge 14 ] || stop "ALTHIVO needs macOS 14 or newer. Update your Mac in System Settings > General > Software Update."
  local arch=x64
  if [ "$(uname -m)" = arm64 ] || [ "$(sysctl -n sysctl.proc_translated 2>/dev/null || echo 0)" = 1 ]; then arch=arm64; fi

  if [ ! -e /Applications/ALTHIVO.app ] && [ ! -e "$HOME/Applications/ALTHIVO.app" ]; then
    printf '  %sPlease read this before you download%s\n\n' "$bold" "$plain"
    say "- ALTHIVO is for learning about AI. Do not use it for anything illegal or harmful."
    say "- AI makes mistakes. Check anything important. Nothing in it is financial, medical or legal advice."
    say "- It downloads 5 to 15 GB of AI models and makes your Mac work hard. It can become warm and use a lot of battery."
    say "- You use it at your own risk. It comes without any warranty, and its owner is not liable for damage."
    say "- You need an access code or an account, and you agree to the full terms when it opens."
    if [ -r /dev/tty ] && [ -w /dev/tty ] && (: </dev/tty) 2>/dev/null; then
      printf '\n  %sPress Return to agree and install, or Control-C to stop.%s ' "$bold" "$plain" >/dev/tty; read -r _ </dev/tty || stop "Nothing was installed."
    fi
    printf '\n'
  fi

  CACHE="$HOME/Library/Caches/Althivo-install"; mkdir -p "$CACHE"
  [ "$(df -Pk "$CACHE" | awk 'NR == 2 { print int($4 / 1048576) }')" -ge 9 ] || stop "ALTHIVO needs about 9 GB of free space for the app and its models. Free some space, then run the same line again."
  WORK="$(mktemp -d "$CACHE/work.XXXXXX")"; trap 'rm -rf "$WORK"' EXIT

  local here=""; if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; fi
  if [ -n "$here" ] && [ -f "$here/althivo.json" ]; then SRC="$here"; else
    say "Getting the newest ALTHIVO"; mkdir "$WORK/src"
    curl -fsSL --retry 4 "https://codeload.github.com/$REPO/tar.gz/refs/heads/main" | tar xz -C "$WORK/src" --strip-components 1 || stop "GitHub could not be reached. Check your internet connection, then run the same line again."
    SRC="$WORK/src"
  fi

  local v url name; v="$(value electron.version)"; url="$(value electron.url)"; url="${url//\{version\}/$v}"; url="${url//\{arch\}/$arch}"
  say "1 of 3  Downloading the app window ${dim}(about 120 MB)${plain}"
  fetch "electron-$v-$arch.zip" "$url" 256 "$(value "electron.sha256.$arch")"

  say "2 of 3  Downloading the voice parts ${dim}(about 15 MB)${plain}"
  v="$(value speech.version)"
  for name in sherpa-onnx-node "sherpa-onnx-darwin-$arch"; do
    url="$(value speech.url)"; url="${url//\{name\}/$name}"; url="${url//\{version\}/$v}"
    fetch "$name-$v.tgz" "$url" 512 "$(value "speech.sha512.$name")"
  done

  say "3 of 3  Putting ALTHIVO together"
  unzip -q "$CACHE/electron-$(value electron.version)-$arch.zip" -d "$WORK/electron"
  local app="$WORK/ALTHIVO.app"; mv "$WORK/electron/Electron.app" "$app"
  local in="$app/Contents"; local res="$in/Resources" kind old new
  mv "$in/MacOS/Electron" "$in/MacOS/ALTHIVO"
  for kind in "" " (Renderer)" " (GPU)" " (Plugin)"; do
    old="Electron Helper$kind"; new="ALTHIVO Helper$kind"
    mv "$in/Frameworks/$old.app" "$in/Frameworks/$new.app"
    mv "$in/Frameworks/$new.app/Contents/MacOS/$old" "$in/Frameworks/$new.app/Contents/MacOS/$new"
    cp "$SRC/mac/Helper$(printf %s "$kind" | tr -d ' ()').plist" "$in/Frameworks/$new.app/Contents/Info.plist"
  done
  cp "$SRC/mac/Info.plist" "$in/Info.plist"; cp "$SRC/mac/Althivo.icns" "$res/Althivo.icns"
  rm -f "$res/electron.icns" "$res/default_app.asar"
  mkdir -p "$res/app/node_modules"; cp -R "$SRC/src" "$SRC/web" "$SRC/althivo.json" "$SRC/package.json" "$SRC/LICENSE" "$SRC/THIRD-PARTY.md" "$res/app/"
  cp "$WORK/electron/LICENSE" "$res/LICENSE.electron.txt"; cp "$WORK/electron/LICENSES.chromium.html" "$res/"
  for name in sherpa-onnx-node "sherpa-onnx-darwin-$arch"; do mkdir "$res/app/node_modules/$name"; tar xzf "$CACHE/$name-$v.tgz" -C "$res/app/node_modules/$name" --strip-components 1; done

  xattr -cr "$app" 2>/dev/null || true
  codesign --force --deep --sign - "$app" 2>/dev/null && codesign --verify --deep "$app" 2>/dev/null || stop "macOS could not sign the app. Run the same line again. If it happens twice, send us what you see here."

  local to=/Applications; [ -w "$to" ] || { to="$HOME/Applications"; mkdir -p "$to"; }
  if pgrep -x ALTHIVO >/dev/null; then osascript -e 'quit app id "app.althivo.desktop"' >/dev/null 2>&1 || true; for _ in 1 2 3 4 5 6 7 8 9 10; do pgrep -x ALTHIVO >/dev/null || break; sleep 1; done; fi
  rm -rf "$to/.ALTHIVO.old"; [ ! -e "$to/ALTHIVO.app" ] || mv "$to/ALTHIVO.app" "$to/.ALTHIVO.old"
  if ! mv "$app" "$to/ALTHIVO.app"; then [ ! -e "$to/.ALTHIVO.old" ] || mv "$to/.ALTHIVO.old" "$to/ALTHIVO.app"; stop "ALTHIVO could not be copied to $to."; fi
  rm -rf "$to/.ALTHIVO.old" "$CACHE"

  open "$to/ALTHIVO.app"
  printf '\n  %sALTHIVO is ready.%s It is in %s, and it is opening now.\n\n' "$bold" "$plain" "$to"
}

main "$@"
