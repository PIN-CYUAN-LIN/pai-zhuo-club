// 跟網站現有的單人遊戲逐局比對：同一副牌、同樣的動作，輸贏要一模一樣
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const C = require('../games/cards'), cfg = require('../config');
const G = { dragon: require('../games/dragon'), baccarat: require('../games/baccarat'), blackjack: require('../games/blackjack') };
const tick = () => new Promise(r => setImmediate(r));
function front(name, state) {
  let def; const w = { n: 1e9, done: 0 }, el = new Proxy(function () { }, { get: (t, k) => k === 'classList' ? { add() { }, remove() { }, toggle() { } } : k === 'querySelector' ? () => el : k === 'querySelectorAll' ? () => [] : t[k], set: (t, k, v) => { t[k] = v; return true } });
  const Hub = { deck: () => { throw new Error('不該重洗') }, shuffle: a => a, fmt: String, sgn: String, card: () => '', betBar: () => '', toast() { }, sfx() { }, buzz() { }, banner() { }, result() { }, esc: String, netTable: () => ({ on: false }), tsec: () => '',
    betChip() { }, needChips: () => true, sleep: () => tick(), store: (k, v) => v === undefined ? state : undefined, played: () => { w.done++ }, wallet: { get: () => w.n, add: n => { w.n += Math.round(n) } }, register: d => { def = d }, SUIT: '♣♦♥♠' };
  let first = true; Hub.deck = () => first ? [] : (() => { throw new Error('不該重洗') })();
  const ctx = { Hub, window: {}, document: { createElement: () => ({}), head: { appendChild() { } } }, setTimeout: f => setImmediate(f), console, Math, Date, Object, Array };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../games', name + '.js'), 'utf8'), ctx); def.mount(el); first = false;
  const click = d => el.onclick({ target: { closest: s => s === 'button' ? { id: '', dataset: {}, ...d } : null } });
  return { w, click, async idle(n) { for (let i = 0; i < 4000 && w.done < n; i++) await tick(); assert.equal(w.done, n, '前端沒有打完') }, async settle() { for (let i = 0; i < 12; i++) await tick() } };
}
const x = (shoe, T, bal = 1e9) => ({ shoe, bal, T, rnd: () => { throw new Error('不該重洗') }, bet: n => n, fail: m => { throw new Error(m) } });
const pick = a => a[Math.floor(Math.random() * a.length)];
test('射龍門 3000 局', async () => {
  const seen = new Set(); for (let i = 0; i < 3000; i++) {
    const s = C.shoe(1); if (i % 4 === 0) { const j = s.findIndex((c, k) => k < 50 && C.r(c) === C.r(s[51])); if (j >= 0) [s[j], s[50]] = [s[50], s[j]] }
    if (i % 12 === 0) { const j = s.findIndex((c, k) => k < 49 && C.r(c) === C.r(s[51])); if (j >= 0) [s[j], s[49]] = [s[49], s[j]] }
    const st = { deck: s.map(C.card), posts: [], third: null, phase: 'idle', bet: 70, log: [], odds: true, msg: '' }, f = front('dragon', st);
    const X = x(s.slice(), cfg.tables.dragon), d = G.dragon.deal(X), v = G.dragon.view(d.round, X.shoe), pair = v.posts[0].r === v.posts[1].r, a = pick(pair ? ['pass', 'hi', 'lo'] : ['pass', 'shoot', 'shoot']);
    f.click({ id: 'deal' }); a === 'pass' ? f.click({ id: 'pass' }) : a === 'shoot' ? f.click({ id: 'shoot' }) : f.click({ dataset: { g: a } }); if (a !== 'pass') f.click({ id: 'flipB' });
    const r = G.dragon.act(X, d.round, { a, bet: 70 }); seen.add(r.detail.m); assert.equal(r.give - r.take - d.take, f.w.n - 1e9);
  } assert.deepEqual([...seen].filter(n => n != null).sort((a, b) => a - b), [-3, -2, -1, 1]);
});
test('百家樂 3000 局', async () => {
  const seen = {}; for (let i = 0; i < 3000; i++) {
    const s = C.shoe(8), bets = {}; for (const k of ['P', 'B', 'T', 'PP', 'BP']) if (Math.random() < .6) bets[k] = 10 * (1 + Math.floor(Math.random() * 30)); if (!Object.keys(bets).length) bets.B = 50;
    const f = front('baccarat', { shoe: s.map(C.card), bets, sq: false, road: [], last: {} }); f.click({ id: 'go' }); await f.idle(1);
    const r = G.baccarat.deal(x(s.slice(), cfg.tables.baccarat), { bets }); r.round.hits.forEach(h => seen[h] = 1); assert.equal(r.give - r.take, f.w.n - 1e9);
  } assert.equal(Object.keys(seen).length, 5);
});
test('二十一點 4000 局', async () => {
  const seen = {}; for (let i = 0; i < 4000; i++) {
    const s = C.shoe(6), top = s.length - 1; if (i % 3 === 0) { const j = s.findIndex((c, k) => k < top - 4 && C.r(c) === C.r(s[top])); [s[j], s[top - 2]] = [s[top - 2], s[j]] }
    const f = front('blackjack', { shoe: s.map(C.card), bet: 70 }), X = x(s.slice(), cfg.tables.blackjack), B = G.blackjack;
    let r = B.deal(X, { bet: 70 }), net = -r.take + (r.give || 0); f.click({ id: 'deal' }); await f.settle();
    while (!r.done) { const can = B.view(r.round, X.shoe, 1e9).can, a = can.split ? 'split' : pick(Object.keys(can).filter(k => can[k] && (k !== 'sur' || Math.random() < .3))); seen[a] = 1; r = B.act(X, r.round, { a }); net += (r.give || 0) - r.take; f.click({ dataset: { a } }); await f.settle() }
    await f.idle(1); r.round.hands.forEach(h => seen[h.res] = 1); seen['手' + r.round.hands.length] = 1; assert.equal(net, f.w.n - 1e9, JSON.stringify(r.detail));
  } for (const k of ['split', 'dbl', 'sur', 'hit', '手4', 'Blackjack！', '平手', '莊家 BJ', '爆了']) assert.ok(seen[k], '沒測到 ' + k);
});
