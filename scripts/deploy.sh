#!/usr/bin/env bash
# 打包并发布到 GitHub Pages（gh-pages 分支）。用法：npm run deploy
set -euo pipefail
cd "$(dirname "$0")/.."

npm run build
REMOTE=$(git remote get-url origin)
TMP=$(mktemp -d)
cp -R dist/. "$TMP"/
touch "$TMP/.nojekyll"
cd "$TMP"
git init -q -b gh-pages
git config user.name "$(git -C - config user.name 2>/dev/null || echo deploy)"
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -qm "deploy $(date '+%Y-%m-%d %H:%M:%S')"
git push -qf "$REMOTE" gh-pages
rm -rf "$TMP"
echo "已发布：等待约 1 分钟生效"
