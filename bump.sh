#!/bin/sh
# 每次改完要上線前跑一次：換掉 index.html 裡所有 ?v= 並寫進 version.txt，
# 開著舊版的玩家回到大廳就會自動載入新版。
cd "$(dirname "$0")" || exit 1
# 收款版的條款還有沒填的欄位，就不能上線
if ! grep -q "window.GEM_API = null" index.html && grep -q "【待填" terms.html privacy.html; then echo "條款還有【待填】的欄位，先補完再上線"; exit 1; fi
V=$(date +%Y%m%d%H%M%S)
sed -i '' -E "s/\?v=[0-9a-z]+\"/?v=$V\"/g" index.html && printf '%s' "$V" > version.txt && echo "version $V"
