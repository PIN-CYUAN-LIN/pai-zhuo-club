# 牌桌俱樂部

手機優先的牌桌遊戲大廳，原本是 claude.ai 上的 artifact（多檔案網頁）。七個遊戲共用一個籌碼錢包：射龍門、台灣麻將（16 張、無花、南部規則）、百家樂、德州撲克、大老二、二十一點、橋牌。

## 檔案

- `index.html`：大廳外殼。錢包、排行榜、我的紀錄、路由（`#home`、`#rank`、`#me`、`#<遊戲 id>`）、共用工具（`window.Hub`：發牌、音效、背景音樂、輸贏音效 `result()`、橫幅、彈窗、下注列），以及全站樣式。樣式是一層層往後疊的：檔案最後面的「v5 絨布牌室」那段才是目前的視覺，前面幾段被它覆蓋。
- `games/<遊戲>.js`：每個遊戲一支，用 `Hub.register({id, mount, unmount, key})` 註冊，自己注入自己的 CSS。
- `games/mahjong-core.js`：麻將引擎（向聽、AI、台數計算），跟介面 `games/mahjong.js` 分開。
- `games/net.js`：連線對戰共用的牌桌（房主跑引擎，其他人送動作）。
- `games/t3d.js` + `games/three.min.js`：3D 牌桌（射龍門、二十一點、百家樂在用），不支援 WebGL 時自動退回平面版。

## 執行

直接用瀏覽器打開 `index.html` 就能玩單人。連線對戰、排行榜、帳號存檔要靠 claude.ai artifact 提供的 `window.claude`（room、db、user），在本機打開時這些功能會停用，這是正常的。

## 規則

- 不改遊戲規則、機率、結算、存檔格式（localStorage 的 `club.*` 鍵）時，玩家的舊存檔要能繼續讀。
- 麻將電腦思考時間至少 5 秒、最多 20 秒，每家、每輪都不同（玩家指定的）。
- 練習場（單機）可以開提示；比賽場（連線）一律不給提示。
- 介面要在 390px 寬的手機上好用；牌面永遠不透明、看得清楚。
- 測試用的掛鉤：`window.__mjFast`、`window.__netFast` 讓電腦變快，`window.__mjRig(H)` 可以在發牌後改手牌。
