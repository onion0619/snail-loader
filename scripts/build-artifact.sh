#!/bin/sh
# 生成发布到 claude.ai Artifact 用的页面：去掉文档外壳（Artifact 会自己包一层 doctype/head/body）
# 用法：scripts/build-artifact.sh <输出目录>
set -e
cd "$(dirname "$0")/.."
out="${1:?需要输出目录}"
mkdir -p "$out"
grep -v -x -E '<!doctype html>|<html lang="zh-CN">|<head>|<meta charset="utf-8">|<meta name="viewport".*|</head>|<body>|</body>|</html>' index.html > "$out/index.html"
cp snail-progress.js "$out/snail-progress.js"
mkdir -p "$out/icons" && cp icons/* "$out/icons/"
echo "已生成 $out/index.html 与 snail-progress.js"
