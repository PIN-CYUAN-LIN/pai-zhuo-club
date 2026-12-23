#!/bin/sh
# 每次改完要上線前跑一次：換掉 index.html 裡所有 ?v= 並寫進 version.txt，
# 開著舊版的玩家回到大廳就會自動載入新版。
cd "$(dirname "$0")" || exit 1
python3 fonts.py # 有新字才會重做標題字型
V=$(date +%Y%m%d%H%M%S)
sed -i '' -E "s/\?v=[0-9a-z]+\"/?v=$V\"/g" index.html && printf '%s' "$V" > version.txt && echo "version $V"
