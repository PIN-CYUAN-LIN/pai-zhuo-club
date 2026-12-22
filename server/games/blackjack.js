// 二十一點：6 副牌、莊家 17 點停、BJ 賠 3:2、最多分 4 手、A 分牌各補一張、投降退一半。跟前端 games/blackjack.js 相同
const C = require('./cards');
const v = n => { const r = C.r(n); return r === 14 ? 11 : Math.min(r, 10) };
function total(cs) { let t = 0, a = 0; for (const c of cs) { t += v(c); if (C.r(c) === 14) a++ } while (t > 21 && a) { t -= 10; a-- } return t }
const isBJ = h => h.c.length === 2 && total(h.c) === 21 && !h.split;
const draw = x => { if (!x.shoe || x.shoe.length < 60) x.shoe = C.shoe(6, x.rnd); return x.shoe.pop() };
function can(rd, bal) {
  const h = rd.hands[rd.cur]; if (!h) return {}; const two = h.c.length === 2;
  return { hit: true, stand: true, dbl: two && !h.sa && bal >= h.bet, split: two && v(h.c[0]) === v(h.c[1]) && rd.hands.length < 4 && bal >= h.bet, sur: two && rd.hands.length === 1 };
}
function finish(x, rd, dBJ, sur) {
  const d = total(rd.dl); let give = 0;
  for (const h of rd.hands) {
    const t = total(h.c); let b = 0, r;
    if (sur) { b = Math.floor(h.bet / 2); r = '投降' } else if (dBJ) { b = isBJ(h) ? h.bet : 0; r = isBJ(h) ? '平手' : '莊家 BJ' }
    else if (isBJ(h)) { b = Math.floor(h.bet * 2.5); r = 'Blackjack！' } else if (t > 21) r = '爆了'
    else if (d > 21 || t > d) { b = h.bet * 2; r = '贏' } else if (t === d) { b = h.bet; r = '平手' } else r = '輸';
    h.res = r; h.net = b - h.bet; give += b;
  }
  rd.end = true;
  return { round: rd, take: 0, give, done: true, stake: rd.hands.reduce((a, h) => a + h.bet, 0), detail: { dl: rd.dl, hands: rd.hands.map(h => ({ c: h.c, bet: h.bet, net: h.net })) } };
}
// 換到下一手還能打的牌；都打完了就輪莊家
function advance(x, rd) {
  for (; rd.cur < rd.hands.length; rd.cur++) {
    const h = rd.hands[rd.cur]; if (h.done) continue;
    if (h.c.length === 1) { h.c.push(draw(x)); if (h.sa || total(h.c) === 21) { h.done = true; continue } }
    return { round: rd, take: 0, give: 0 };
  }
  if (rd.hands.some(h => total(h.c) <= 21)) while (total(rd.dl) < 17) rd.dl.push(draw(x));
  return finish(x, rd, false);
}
module.exports = {
  total, isBJ,
  deal(x, a) {
    const bet = x.bet(a.bet), h = { c: [], bet }, dl = [];
    for (const t of [h.c, dl, h.c, dl]) t.push(draw(x));
    const rd = { hands: [h], dl, cur: 0 }, dBJ = total(dl) === 21;
    if (dBJ || isBJ(h)) return { ...finish(x, rd, dBJ), take: bet };
    return { round: rd, take: bet };
  },
  act(x, rd, a) {
    const h = rd.hands[rd.cur], ok = can(rd, x.bal); let take = 0;
    if (!Object.prototype.hasOwnProperty.call(ok, a.a) || !ok[a.a]) x.fail(a.a === 'dbl' || a.a === 'split' ? '現在不能這樣做，或餘額不夠' : '這個動作現在不能用');
    if (a.a === 'sur') return finish(x, rd, false, true);
    if (a.a === 'stand') h.done = true;
    if (a.a === 'hit') { h.c.push(draw(x)); if (total(h.c) >= 21) h.done = true }
    if (a.a === 'dbl') { take = h.bet; h.bet *= 2; h.c.push(draw(x)); h.done = true }
    if (a.a === 'split') {
      take = h.bet; const sa = C.r(h.c[0]) === 14; rd.hands.splice(rd.cur + 1, 0, { c: [h.c.pop()], bet: h.bet, split: true, sa });
      h.split = true; h.sa = sa; h.c.push(draw(x)); if (sa || total(h.c) === 21) h.done = true;
    }
    return { ...advance(x, rd), take };
  },
  // 莊家的底牌在結束前絕對不能送出去
  view(rd, shoe, bal) {
    // 再要一張爆掉的機率：沒看過的牌（牌靴加莊家底牌）一起算，不會透露底牌
    const h = !rd.end && rd.hands[rd.cur], pool = h ? shoe.concat(rd.dl[1]) : [], bust = h ? Math.round(pool.filter(c => total(h.c.concat(c)) > 21).length / pool.length * 100) : 0;
    return { dl: rd.end ? rd.dl.map(C.card) : [C.card(rd.dl[0]), null], cur: rd.cur, bust, can: rd.end ? {} : can(rd, bal),
      hands: rd.hands.map(h => ({ c: h.c.map(C.card), t: total(h.c), bet: h.bet, res: h.res || '', net: h.net || 0, done: !!h.done, split: !!h.split, sa: !!h.sa })) };
  }
};
