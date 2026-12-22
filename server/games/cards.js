// 牌：0～51，r=2..14（14 是 A）、s=0..3，跟前端 {r,s} 對得起來。洗牌用密碼學等級的亂數
const { randomInt } = require('crypto');
const card = n => ({ r: n % 13 + 2, s: Math.floor(n / 13) });
function shoe(decks, rnd = randomInt) {
  const a = []; for (let k = 0; k < decks; k++) for (let n = 0; n < 52; n++) a.push(n);
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]] }
  return a;
}
module.exports = { card, shoe, r: n => n % 13 + 2 };
