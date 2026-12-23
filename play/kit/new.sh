#!/bin/sh
# 產生一款遊戲的 index.html：new.sh slug 標題 描述 [3d]
[ -n "$1" ] || { echo "缺少 slug"; exit 1; }
d="$(dirname "$0")/../$1"; mkdir -p "$d"
imp=""; [ "$4" = 3d ] && imp='
  <script type="importmap">{ "imports": { "three": "../../lib/three.module.min.js" } }</script>'
cat > "$d/index.html" <<H
<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
  <meta name="theme-color" content="#12131c">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <title>$2 // NEON LAB</title>
  <meta name="description" content="$3">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@500;700;900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../kit/kit.css">$imp
</head>
<body>
  <canvas id="c"></canvas>
  <script type="module" src="main.js"></script>
</body>
</html>
H
