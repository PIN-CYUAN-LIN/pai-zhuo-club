// 射龍門：發兩柱（付底注）→ 射／猜大小／不射。賠率跟前端 games/dragon.js 相同：
// 進門 +1、門外 −1、撞柱 −2、兩柱同點猜中 +1／猜錯 −1／三條 −3
const C = require('./cards');
const val = n => C.r(n) === 14 ? 1 : C.r(n);
const draw = x => { if (!x.shoe || x.shoe.length < 3) x.shoe = C.shoe(1, x.rnd); return x.shoe.pop() };
function odds(rd, shoe) {
  const [lo, hi] = rd.posts.map(val).sort((a, b) => a - b), o = { n: shoe.length, inn: 0, hit: 0, ab: 0, be: 0, sm: 0 };
  for (const c of shoe) { const r = val(c); if (r > lo && r < hi) o.inn++; if (r === lo || r === hi) o.hit++; if (r > lo) o.ab++; if (r < lo) o.be++; if (r === lo) o.sm++ }
  return o;
}
module.exports = {
  // x：{shoe, rnd, bal, T(這桌設定), fail, bet(金額檢查)}；回傳 {round, take, give, done, detail}
  deal(x) { const posts = [draw(x), draw(x)]; return { round: { posts }, take: x.T.ante } },
  act(x, rd, a) {
    const [lo, hi] = rd.posts.map(val).sort((p, q) => p - q), pair = lo === hi, all = x.T.ante;
    if (a.a === 'pass') return { round: { ...rd, a: 'pass' }, take: 0, give: 0, done: true, stake: all, detail: { posts: rd.posts, a: 'pass' } };
    if (pair ? a.a !== 'hi' && a.a !== 'lo' : a.a !== 'shoot') x.fail('這個動作現在不能用');
    const bet = x.bet(a.bet), worst = (pair ? 3 : 2) * bet;
    if (x.bal < worst) x.fail(`最多可能賠 ${worst}，餘額不夠`);
    const t = draw(x), r = val(t); let m;
    if (pair) m = r === lo ? -3 : (a.a === 'hi') === (r > lo) ? 1 : -1;
    else m = r > lo && r < hi ? 1 : r === lo || r === hi ? -2 : -1;
    const d = m * bet;
    return { round: { ...rd, a: a.a, bet, third: t, m }, take: d < 0 ? -d : 0, give: d > 0 ? d : 0, done: true, stake: all + bet, detail: { posts: rd.posts, a: a.a, bet, third: t, m } };
  },
  view(rd, shoe) { return { posts: rd.posts.map(C.card), a: rd.a, bet: rd.bet, m: rd.m, third: rd.third == null ? null : C.card(rd.third), odds: rd.a ? null : odds(rd, shoe) } }
};
