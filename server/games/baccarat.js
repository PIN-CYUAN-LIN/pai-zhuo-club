// 百家樂：下注就直接算完整局，前端再慢慢翻。補牌與賠率跟前端 games/baccarat.js 相同
const C = require('./cards');
const pv = n => { const r = C.r(n); return r >= 10 && r <= 13 ? 0 : r === 14 ? 1 : r };
const tot = h => h.reduce((a, c) => a + pv(c), 0) % 10;
const KEYS = ['P', 'B', 'T', 'PP', 'BP'];
function play(dr) {
  const p = [], b = []; p.push(dr(), dr()); b.push(dr(), dr());
  if (tot(p) < 8 && tot(b) < 8) {
    let p3 = null; if (tot(p) <= 5) { const c = dr(); p.push(c); p3 = pv(c) }
    const bt = tot(b), bd = p3 === null ? bt <= 5 : bt <= 2 || (bt === 3 && p3 !== 8) || (bt === 4 && p3 >= 2 && p3 <= 7) || (bt === 5 && p3 >= 4 && p3 <= 7) || (bt === 6 && (p3 === 6 || p3 === 7));
    if (bd) b.push(dr());
  }
  return { p, b };
}
function payback({ p, b }, bets) {
  const P = tot(p), B = tot(b), w = P > B ? 'P' : B > P ? 'B' : 'T', hits = [w];
  if (C.r(p[0]) === C.r(p[1])) hits.push('PP'); if (C.r(b[0]) === C.r(b[1])) hits.push('BP');
  const g = k => bets[k] || 0; let back = 0;
  if (w === 'P') back += g('P') * 2; if (w === 'B') back += g('B') * 2 - Math.floor(g('B') * .05); if (w === 'T') back += g('T') * 9 + g('P') + g('B');
  if (hits.includes('PP')) back += g('PP') * 12; if (hits.includes('BP')) back += g('BP') * 12;
  return { w, hits, back };
}
module.exports = {
  play, payback, tot,
  deal(x, a) {
    const src = a.bets; if (!src || typeof src !== 'object' || Array.isArray(src)) x.fail('沒有下注');
    const bets = {}; let sum = 0;
    for (const k of Object.keys(src)) { if (!KEYS.includes(k)) x.fail('沒有這個下注位置'); bets[k] = x.bet(src[k]); sum += bets[k] }
    if (!sum) x.fail('沒有下注'); if (sum > x.T.max) x.fail(`每局最多下 ${x.T.max}`);
    if (!x.shoe || x.shoe.length < 14) x.shoe = C.shoe(8, x.rnd);
    const h = play(() => x.shoe.pop()), r = payback(h, bets);
    return { round: { ...h, bets, w: r.w, hits: r.hits }, take: sum, give: r.back, done: true, stake: sum, detail: { ...h, bets, w: r.w } };
  },
  view(rd, shoe) { return { n: shoe.length, p: rd.p.map(C.card), b: rd.b.map(C.card), Pt: tot(rd.p), Bt: tot(rd.b), w: rd.w, hits: rd.hits, bets: rd.bets } }
};
