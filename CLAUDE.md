# 再一把就好（原名「牌桌俱樂部」）

手機優先的牌桌遊戲大廳，原本是 claude.ai 上的 artifact（多檔案網頁）。七個遊戲共用一個籌碼錢包：射龍門、台灣麻將（16 張、無花、南部規則）、百家樂、德州撲克、大老二、二十一點、橋牌。

## 檔案

- `index.html`：大廳外殼。錢包、排行榜、我的紀錄、路由（`#home`、`#rank`、`#me`、`#<遊戲 id>`）、共用工具（`window.Hub`：發牌、音效、背景音樂、輸贏音效 `result()`、橫幅、彈窗、下注列），以及全站樣式。樣式是一層層往後疊的：檔案最後面的「v5 絨布牌室」那段才是目前的視覺，前面幾段被它覆蓋。
- `theme-v7.css`：v7「胡桃木私人牌室」整套介面樣式（agy 設計、Claude 整合），在 index.html 所有樣式之後載入，現在的外觀以它為準；最後一段是實測後補的修正。
- `img/`：大廳插畫（遊戲封面 `cover-<id>.jpg`、首頁橫幅 `hero.jpg`）與網站圖示。index.html 的 `COVERS` 陣列列出有封面的遊戲。
- `robots.txt`、`sitemap.xml`、`googlee538defdb201b398.html`：給 Google 搜尋用。最後一個是 Search Console 的擁有權驗證檔，刪掉會失去驗證。
- `games/<遊戲>.js`：每個遊戲一支，用 `Hub.register({id, mount, unmount, key})` 註冊，自己注入自己的 CSS。
- `games/mahjong-core.js`：麻將引擎（向聽、AI、台數計算），跟介面 `games/mahjong.js` 分開。
- `games/net.js`：連線對戰共用的牌桌（房主跑引擎，其他人送動作）。七款都能開房：麻將、大老二、德州、橋牌空位補電腦；射龍門、百家樂、二十一點用 `noBots`（空位空著、中途可入座）和 `N.askMany`（同時問多位玩家，例如一起下注）。
  - 快速配對：`Hub.matcher`（在 net.js；沒有伺服器，各瀏覽器照同一套規則找桌、開桌、併桌），麻將的 `match()` 也用它。配對桌在大廳 presence 帶 `mm:1`。
  - 在線人數：`Hub.online`，靠大廳 presence 的 `at`（人在哪個遊戲）算；有 `data-online` 的元素會自動更新。
- `games/skins.js`：牌背外觀（`window.Skins`），平面牌、3D 牌、外觀頁 `#skins` 共用同一張 canvas 圖。`soon:1` 的款式只能登記「想要」（存 `S.want`，跟著排行榜資料的 `w` 欄上雲端；`sv` 是看過外觀頁）。選用的款式在 `club.skin`。開賣前，擁有紀錄必須改由伺服器寫入。
- `terms.html`、`privacy.html`、`legal.css`：服務條款與隱私權說明。改到蒐集的資料、收費或規則時要一起改；重要變更把 index.html 的 `TERMS` 加 1，玩家會看到一次通知。
- `img/rating-15.png`：輔15級官方標識，登入頁和大廳都要看得到，顯示不能小於 45×45（法規要求）。
- `games/t3d.js` + `games/three.min.js`：3D 牌桌（射龍門、二十一點、百家樂在用），不支援 WebGL 時自動退回平面版。

## 鑽石與伺服器（`diamond` 分支，還沒上線）

- 兩種幣：`gold` 籌碼（打牌）、`dia` 鑽石（買外觀，分成買的 `lots` 和送的 `free`）。價格、儲值包、贈禮、每桌用哪種幣、鑽石換籌碼的開關都在 `server/config.js`，要改經濟設計先改這裡。`exchange.on` 打開等於賣籌碼，要先問過律師。
- `server/core.js`：帳本與所有動作，不綁 Firebase；`fbstore.js` 是正式環境的儲存、`memstore.js` 是本機的。改餘額的請求都要帶 `req` 操作編號，重送只做一次。`admin.*`（入帳、退費、手動送鑽石）不能接到玩家請求。
- `server/games/`：射龍門、百家樂、二十一點的伺服器發牌結算，賠率要跟 `games/*.js` 一致；改任何一邊都要跑 `server/test/parity.test.js`。差別只有一個：射龍門伺服器版要求餘額夠付最壞情況，不會變負數。遊戲畫面還沒接上，網站上的牌局仍是舊的前端結算。
- 刪帳號時帳本只清空不刪掉：領取紀錄和入帳紀錄要留著，否則回來能重領、付款通知重送會重複給。隱私權說明上線前要寫到這點。
- 前端：`games/gem.js`（`window.Gem`）。`index.html` 的 `window.GEM_API` 是 null 就全部關閉。
- 測試：`cd server && node --test`；看畫面：`node server/local.js --pay` 開 http://127.0.0.1:8797（只給本機，不驗證身分）。
- 上線前還缺：Firebase 升級用量計費並部署、金流串接（`admin.paid` 要在驗過簽章後呼叫）、舊籌碼怎麼搬到伺服器、條款更新、紀錄定期清理。

## 執行

網站放在 GitHub Pages：https://cardroom.live （網域在 Name.com，學生方案免費一年；根目錄的 CNAME 檔就是網域設定），推到 main 就會更新。本機測試要用 http 伺服器打開（例如 `python3 -m http.server`），直接開檔案時 Firebase 模組載不進來，只剩單人。

連線對戰、排行榜、雲端存檔原本靠 claude.ai artifact 的 `window.claude`（room、db、user）。現在由 `games/claude-shim.js` 用 Firebase（專案 `pai-zhuo-club`：匿名登入＋Realtime Database，asia-southeast1）模擬同一套介面，遊戲程式不用知道後端換了。設定碼在 `index.html` 的 `window.FIREBASE_CONFIG`，設成 null 就只剩單人。

- 房間：`rooms/<房名>/<uid>_<分頁>` = `{p: presence 的 JSON 字串}`，斷線自動移除。大廳房名是 `lobby`，`room.join(x)` 開的是 `lobby~x`。
- 資料：`db.doc(path)` 對應 `store/<path>` = `{d: JSON 字串}`；排行榜讀 `store/players`。
- 內容一律存成 JSON 字串，因為 Realtime Database 會吃掉空陣列、不收 undefined。
- 別人寫的資料不可信：claude-shim.js 的 `clean()` 會把其他玩家的 presence 和排行榜資料去掉引號、角括號（只留 `<b>`）；連線端用 `Hub.pickHost` 認房主（要跟大廳登記的開桌者一致）、`Hub.clampPay`／`fairLoss` 限制房主送來的輸贏。新遊戲開 `netTable` 時要給 `lim`（對莊家的再給 `stake`），底注選單改了最大值要一起改 `optMax`；對莊家的遊戲每局開頭呼叫 `N.free()`。底注以 `Hub.seeOpt` 記下的 `lockOpt` 為準（大廳亮出來滿 2 秒才算數，房主端 `Hub.optWait` 會等 3 秒再開打）。
- 邀請連結：`#<遊戲>/<四位數房號>`。`route()` 記進 `Hub.invite`，登入後掛載遊戲時呼叫該遊戲的 `online()`，連線入口用 `Hub.takeInvite` 取出後直接 `join`。新遊戲要在 `Hub.register` 給 `online()`。
- 連線打到一半主動離開要扣籌碼：`netTable` 的 `quit(gs, N)` 回傳金額（不超過 `lim`）、`quitWhy` 是確認視窗的說明；麻將在自己的 `quitAmt()`。扣過的那局（快照的 `rid`＋1）記成已結算，回座也不重複算。斷線、關網頁不扣。
- 安全規則在 `database.rules.json`，改了要貼到 Firebase 主控台的 Realtime Database →「規則」發布。
- 帳號：沒登入時，打開網址就先看到登入頁（`loginPage()`），大廳、遊戲都要登入後才看得到（排行榜 `#rank` 例外），Google 或訪客二選一（選擇記在 localStorage 的 `clublogin`）。技術上一打開就先有匿名帳號，訪客登入就是沿用它；之後綁定 Google（`claude.use('account')`）uid 不變、進度留著。
- 起始籌碼：Google 10,000（`START`）、新訪客 2,000（`START_G`）；訪客存檔帶 `S.gs`，綁 Google 時補 8,000 一次。
- 每日籌碼：`store/grants/<uid>` = `{d, n, a, t}`，Google 10,000、訪客 2,000，一天一次（台灣時間換日）和金額都由資料庫規則擋；當天訪客領過再綁 Google 可補差額。還沒領時大廳卡片和「＋」紅點會提醒（`paintDue`）。金額是 index.html 的 `DAILY`，改的時候 `database.rules.json` 要一起改並發布。
- 賽季重設：index.html 的 `SEASON` 加 1，所有人的籌碼、累計投入、紀錄就回到起始值（局數勝率保留，舊值在 `S.old`），排行榜只列同一季的人。
- 刪除帳號：「我的紀錄」最下面，`claude.use('account').remove()` 刪排行榜、存檔、登入帳號；`grants` 規則不准刪，會留著。
- 籌碼輸贏仍在前端算，懂程式的人還是能改自己的籌碼。要賣籌碼或做有價獎勵之前，一定要先把結算搬到伺服器端。

## 規則

- 每次上線前先跑 `./bump.sh`：換掉 index.html 的 `?v=` 並更新 `version.txt`。玩家的頁面每分鐘（切回分頁、回大廳時也會）比對 `version.txt`，不同就在大廳自動重新載入；沒跑的話玩家會停在舊版。
- 不改遊戲規則、機率、結算、存檔格式（localStorage 的 `club.*` 鍵）時，玩家的舊存檔要能繼續讀。
- 麻將電腦思考時間至少 5 秒、最多 20 秒，每家、每輪都不同（玩家指定的）。
- 練習場（單機）可以開提示；比賽場（連線）一律不給提示。
- 介面要在 390px 寬的手機上好用；牌面永遠不透明、看得清楚。
- 測試用的掛鉤：`window.__mjFast`、`window.__netFast` 讓電腦變快，`window.__mjRig(H)` 可以在發牌後改手牌。
- 改完並確認能跑之後，直接 commit 並 push 到 GitHub（origin main），不用先問。推上去 GitHub Pages 就會更新。
