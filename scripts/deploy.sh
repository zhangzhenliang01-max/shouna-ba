#!/usr/bin/env bash
# 打包并发布到 GitHub Pages（gh-pages 分支）。用法：npm run deploy
set -euo pipefail
cd "$(dirname "$0")/.."

NAME=$(git config user.name)
EMAIL=$(git config user.email)
REMOTE=$(git remote get-url origin)

npm run build

TMP=$(mktemp -d)
cp -R dist/. "$TMP"/
touch "$TMP/.nojekyll"

cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$NAME" -c user.email="$EMAIL" commit -qm "deploy $(date '+%Y-%m-%d %H:%M:%S')"
git push -qf "$REMOTE" gh-pages
rm -rf "$TMP"

echo "已发布到 gh-pages 分支，约 1 分钟后生效"
