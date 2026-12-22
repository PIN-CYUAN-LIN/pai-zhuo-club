// 經濟設定：價格、贈送、開關都在這裡改，不用動其他程式。
// gold＝籌碼（打牌用），dia＝鑽石（買外觀用）。兩種都只有伺服器能改餘額。
module.exports = {
  // 收款總開關。金流合約、稅籍、條款都準備好之前維持 false
  pay: { on: false },
  // 儲值包：ntd 是台幣、dia 是拿到的鑽石（含加贈，退費照剩餘比例算）
  packs: [
    { id: 'p60', ntd: 60, dia: 60, on: true },
    { id: 'p150', ntd: 150, dia: 165, on: true },
    { id: 'p300', ntd: 300, dia: 345, on: true }
  ],
  // 商品：cur 可以是 dia 或 gold，之後要改用籌碼買也行
  items: [
    { id: 'xuan', kind: 'skin', cur: 'dia', price: 60, on: true },
    { id: 'ink', kind: 'skin', cur: 'dia', price: 80, on: true },
    { id: 'plum', kind: 'skin', cur: 'dia', price: 80, on: true }
  ],
  // 送鑽石：玩家自己按領取。who：'free' 只給沒儲值過的人、'all' 所有人
  // once 一人一次；everyDays 每幾天一次；from／to 是活動期間（毫秒，可不填）
  gifts: [
    { id: 'welcome', name: '見面禮', dia: 20, once: true, who: 'all', on: true },
    { id: 'weekly', name: '每週贈禮', dia: 5, everyDays: 7, who: 'free', on: true }
  ],
  // 每日籌碼（跟現在的網站一樣）
  daily: { google: 10000, guest: 2000 },
  start: { google: 10000, guest: 2000 },
  // 鑽石換籌碼：打開就等於賣籌碼，開之前要先問過律師
  exchange: { on: false, goldPerDia: 100 },
  // 伺服器牌桌：cur 是這桌用哪種幣
  tables: {
    dragon: { on: true, cur: 'gold', min: 10, max: 20000, ante: 10 },
    baccarat: { on: true, cur: 'gold', min: 10, max: 20000 },
    blackjack: { on: true, cur: 'gold', min: 10, max: 20000 }
  },
  // 花鑽石時先扣哪種：先扣送的，買的就留得比較久，退費對玩家有利
  spendFreeFirst: true,
  historyDays: 60 // 法規要求至少 30 天
};
