#!/bin/sh
# getfont.sh 字型 粗細 "文字" 輸出.woff2（Google Fonts 子集，OFL 授權）
u=$(curl -s -m 20 -A "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36" -G --data-urlencode "family=$1:wght@$2" --data-urlencode "text=$3" "https://fonts.googleapis.com/css2" | grep -o 'https://fonts.gstatic[^)]*' | head -1); curl -s -m 20 -o "$4" "$u"; ls -l "$4" | awk '{print $5,$9}'
