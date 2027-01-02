#!/bin/sh
# 打包 skill：tools/pack-skill.sh v1.2.3 [輸出資料夾]，預設輸出到 dist/
# 安裝程式依賴 zip 的檔名 curiobox-skill-<標籤>.zip 與最上層資料夾 curiobox/，不能改
set -eu
tag=$1 here=$(cd "$(dirname "$0")/.." && pwd)
printf '%s\n' "$tag" | grep -Eqx 'v[0-9]+\.[0-9]+\.[0-9]+' || { echo "標籤要寫成 v1.2.3" >&2; exit 1; }
mkdir -p "${2:-$here/dist}"
out=$(cd "${2:-$here/dist}" && pwd) work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
CURIOBOX_VERSION=$tag node "$here/tools/build-skill.mjs" "$work/curiobox"
rm -f "$out/curiobox-skill-$tag.zip"
cd "$work" && zip -qr "$out/curiobox-skill-$tag.zip" curiobox
