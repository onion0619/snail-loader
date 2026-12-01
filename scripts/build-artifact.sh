#!/bin/sh
# 生成发布到 claude.ai Artifact 用的页面：去掉文档外壳（Artifact 会自己包一层 doctype/head/body）
# 用法：scripts/build-artifact.sh <输出目录>
set -e
cd "$(dirname "$0")/.."
out="${1:?需要输出目录}"
mkdir -p "$out"
grep -v -x -E '<!doctype html>|<html lang="zh-CN">|<head>|<meta charset="utf-8">|<meta name="viewport".*|</head>|<body>|</body>|</html>' index.html > "$out/index.html"
cp snail-progress.js "$out/snail-progress.js"
# 示例页：页面上点“下载组件包”时，和 snail-progress.js 一起在浏览器里现场打成 zip（Artifact 不能附带 zip）
cp example.html "$out/example.html"
echo "已生成 $out/index.html、snail-progress.js 与 example.html"
