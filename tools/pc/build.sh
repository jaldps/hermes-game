#!/usr/bin/env bash
# Brawl Girls Fashion Life + Modeling as one Windows program. Usage: tools/pc/build.sh out.exe [commit]
set -e; here=$(cd "$(dirname "$0")" && pwd); root=$(cd "$here/../.." && pwd); out=$(realpath -m "$1"); W=$(mktemp -d); trap 'rm -rf "$W"' EXIT; w() { cygpath -w "$1"; }
mkdir "$W/web"; git -C "$root" archive "${2:-HEAD}" web/lib web/shared web/games/fashionlife web/games/runway web/games/archer web/games/downhill | tar xf - -C "$W/web" --strip-components=1
# the two games borrow bodies, hair and clothes from archer and downhill; those games themselves stay out
rm -rf "$W"/web/games/{archer,downhill}/{index.html,main.js,meta.json,thumb.jpg,dev} "$W"/web/games/{fashionlife,runway}/dev
cp "$here/menu.html" "$W/web/index.html"; java "$(w "$here/Icon.java")" "$(w "$W/i.ico")" "$(w "$W/web/icon.png")"
jar --create --no-manifest --file "$(w "$W/web.zip")" -C "$(w "$W/web")" .
C=/c/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe
MSYS2_ARG_CONV_EXCL='*' "$C" /nologo /codepage:65001 /target:winexe /optimize /out:"$(w "$out")" /win32icon:"$(w "$W/i.ico")" /resource:"$(w "$W/web.zip")",web.zip /r:System.IO.Compression.dll /r:System.Windows.Forms.dll "$(w "$here/Launcher.cs")"
ls -la "$out"
