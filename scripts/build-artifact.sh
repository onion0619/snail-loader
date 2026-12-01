#!/bin/sh
# 生成发布到 claude.ai Artifact 用的页面：去掉文档外壳（Artifact 会自己包一层 doctype/head/body）
# 用法：scripts/build-artifact.sh <输出目录>
set -e
cd "$(dirname "$0")/.."
out="${1:?需要输出目录}"
mkdir -p "$out"
grep -v -x -E '<!doctype html>|<html lang="zh-CN">|<head>|<meta charset="utf-8">|<meta name="viewport".*|</head>|<body>|</body>|</html>' index.html > "$out/index.html"
cp snail-progress.js "$out/snail-progress.js"
# 组件包：组件文件 + 能直接打开的示例页（Artifact 的下载只允许 zip 等格式，不允许 .js）
rm -f "$out/snail-progress.zip"
zip -q -X -j "$out/snail-progress.zip" snail-progress.js example.html
echo "已生成 $out/index.html、snail-progress.js 与 snail-progress.zip"
