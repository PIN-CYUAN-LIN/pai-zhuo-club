const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const make = require('../core'), mem = require('../memstore'), base = require('../config');
const DAY = 86400000; let q = 0; const req = () => 'req-' + String(++q).padStart(8, '0');
function env(patch = {}, opt = {}) { const store = mem(opt), cfg = { ...structuredClone(base), ...patch }, clk = { t: Date.UTC(2027, 0, 5, 4) }; const core = make({ store, cfg, now: () => clk.t }); return { store, cfg, clk, core, do: (u, name, a = {}) => core.call(u, name, { req: req(), ...a }) } }
const g = { uid: 'goog1', google: true }, v = { uid: 'guest1', google: false }, bad = (p, re) => assert.rejects(p, e => e.user && (!re || re.test(e.message)));
const payOn = { pay: { on: true } };
test('起始與每日籌碼、訪客綁 Google 補差額', async () => {
  const e = env(); assert.equal((await e.do(v, 'me')).me.gold, 2000); assert.equal((await e.do(v, 'daily')).me.gold, 4000); await bad(e.do(v, 'daily'), /領過/);
  const up = { ...v, google: true }; assert.equal((await e.do(up, 'me')).me.gold, 12000); assert.equal((await e.do(up, 'me')).me.gold, 12000);
  assert.equal((await e.do(up, 'daily')).got, 8000); await bad(e.do(up, 'daily')); e.clk.t += DAY; assert.equal((await e.do(up, 'daily')).got, 10000);
});
test('贈禮：一次、每週、只給 Google、儲值過就沒有每週禮', async () => {
  const e = env(payOn); await bad(e.do(v, 'gift', { id: 'welcome' }), /Google/); assert.equal((await e.do(g, 'gift', { id: 'welcome' })).me.dia, 20); await bad(e.do(g, 'gift', { id: 'welcome' }));
  await e.do(g, 'gift', { id: 'weekly' }); e.clk.t += 6 * DAY; await bad(e.do(g, 'gift', { id: 'weekly' })); e.clk.t += DAY; assert.equal((await e.do(g, 'gift', { id: 'weekly' })).me.dia, 30);
  const o = await e.core.order(g, { pack: 'p60' }); await e.core.admin.paid(o.id, 60); e.clk.t += 8 * DAY; await bad(e.do(g, 'gift', { id: 'weekly' }));
  assert.equal(await e.core.admin.gift('goog1', 7, 'xmas-2027'), true); assert.equal(await e.core.admin.gift('goog1', 7, 'xmas-2027'), false); assert.equal((await e.do(g, 'me')).me.dia, 97);
});
test('買外觀：不夠、買到、重複、價格變動、用籌碼買', async () => {
  const e = env(payOn); await e.do(g, 'me'); await bad(e.do(g, 'buy', { id: 'xuan', price: 60 }), /不夠/); await e.core.admin.gift('goog1', 100, 'give-0001');
  await bad(e.do(g, 'buy', { id: 'xuan', price: 1 }), /價格/); const r = await e.do(g, 'buy', { id: 'xuan', price: 60 }); assert.deepEqual([r.me.dia, r.me.own], [40, ['xuan']]);
  await bad(e.do(g, 'buy', { id: 'xuan', price: 60 }), /已經有/); await bad(e.do(g, 'buy', { id: '__proto__', price: 60 }));
  e.cfg.items[1].cur = 'gold'; e.cfg.items[1].price = 500; assert.equal((await e.do(g, 'buy', { id: 'ink', price: 500 })).me.gold, 9500);
});
test('同一個操作編號重送、同時連按，只做一次', async () => {
  const e = env({}, { stale: true }); await e.do(g, 'me'); await e.core.admin.gift('goog1', 100, 'give-0001'); const id = req();
  const rs = await Promise.all(Array.from({ length: 8 }, () => e.core.call(g, 'buy', { req: id, id: 'xuan', price: 60 }))); assert.ok(rs.every(r => r.me.dia === 40));
  const two = await Promise.allSettled(Array.from({ length: 6 }, () => e.do(g, 'daily'))); assert.equal(two.filter(r => r.status === 'fulfilled').length, 1); await bad(e.core.call(g, 'daily', { req: id }), /重複/); await bad(e.core.call(g, 'daily', {}), /編號/);
  const d = await Promise.allSettled(Array.from({ length: 6 }, () => e.do(g, 'deal', { game: 'dragon' }))); assert.equal(d.filter(r => r.status === 'fulfilled').length, 1); assert.equal((await e.do(g, 'me')).me.gold, 19990);
});
test('儲值：只入帳一次、金額要對；退費照剩餘比例；玩家碰不到', async () => {
  const off = env(); await bad(off.core.order(g, { pack: 'p150' }), /還沒開放/);
  const e = env(payOn); await e.do(g, 'gift', { id: 'welcome' }); await bad(e.core.order(v, { pack: 'p150' })); const o = await e.core.order(g, { pack: 'p150' });
  await bad(e.core.admin.paid(o.id, 1), /金額/); const n = await Promise.all([1, 2, 3].map(() => e.core.admin.paid(o.id, 150, 'x'))); assert.equal(n.filter(Boolean).length, 1);
  let m = (await e.do(g, 'me')).me; assert.deepEqual([m.dia, m.diaPaid], [185, 165]); m = (await e.do(g, 'buy', { id: 'ink', price: 80 })).me; assert.deepEqual([m.dia, m.diaPaid], [105, 105]);
  assert.deepEqual(await e.core.admin.refund(o.id, true), { dia: 105, ntd: 95 }); await bad(e.core.erase(g), /退費/);
  assert.equal((await e.core.admin.refund(o.id)).ntd, 95); assert.equal((await e.core.admin.refund(o.id)).again, true); assert.equal((await e.do(g, 'me')).me.dia, 0); assert.equal(await e.core.admin.paid(o.id, 150), false);
  for (const a of ['paid', 'refund', 'admin', 'constructor', '__proto__', 'toString']) await bad(e.do(g, a), /沒有這個動作/); await e.core.erase(g); assert.equal((await e.store.get('orders/' + o.id)).st, 'refund');
});
test('鑽石換籌碼預設關閉', async () => { const e = env(); await bad(e.do(g, 'exchange', { dia: 1 }), /沒有開放/); e.cfg.exchange.on = true; await e.do(g, 'gift', { id: 'welcome' }); assert.equal((await e.do(g, 'exchange', { dia: 3 })).me.gold, 10300); await bad(e.do(g, 'exchange', { dia: -5 })) });
test('亂下注、亂動作都擋下', async () => {
  const e = env(); for (const bet of [-100, 0, 5, 15, 1.5, 1e9, '100', null, NaN, Infinity, {}, [100]]) { await bad(e.do(g, 'deal', { game: 'blackjack', bet })); await bad(e.do(g, 'deal', { game: 'baccarat', bets: { P: bet } })) }
  for (const bets of [null, [], {}, { X: 100 }, { P: 20000, B: 10 }]) await bad(e.do(g, 'deal', { game: 'baccarat', bets })); for (const game of ['mahjong', '__proto__', undefined]) await bad(e.do(g, 'deal', { game }));
  assert.equal((await e.do(g, 'me')).me.gold, 10000); const r = (await e.do(g, 'deal', { game: 'dragon' })).round; await bad(e.do(g, 'play', { game: 'dragon', round: 'nope', a: 'pass' }), /結束/); await bad(e.do(g, 'play', { game: 'dragon', round: r.id, a: 'constructor', bet: 100 })); await bad(e.do(g, 'play', { game: 'dragon', round: r.id, a: 'pass2' }));
  await bad(e.do({ uid: '../x', google: true }, 'me')); await bad(e.do({ uid: '', google: true }, 'me'));
});
test('隨機打 3000 局：餘額對得上紀錄、不會變負、看不到底牌', async () => {
  const e = env({}, {}); let gold = 10000, n = 0; const u = { uid: 'play1', google: true }; await e.do(u, 'me'); const pick = a => a[Math.floor(Math.random() * a.length)];
  for (let i = 0; i < 3000; i++) { const game = pick(['dragon', 'baccarat', 'blackjack']); let r;
    try { r = await e.do(u, 'deal', { game, bet: 10 * (1 + (i % 40)), bets: { [pick(['P', 'B', 'T', 'PP'])]: 10 * (1 + (i % 30)) } }) } catch (x) { assert.equal(x.code, 'poor'); e.clk.t += DAY; gold += (await e.do(u, 'daily')).got; continue }
    while (!r.done) { const s = JSON.stringify(r); assert.ok(!/shoe/.test(s)); if (game === 'blackjack') assert.equal(r.round.dl[1], null);
      const o = r.round.posts, a = game === 'blackjack' ? pick(Object.keys(r.round.can).filter(k => r.round.can[k])) : o[0].r === o[1].r ? pick(['hi', 'lo', 'pass']) : pick(['shoot', 'pass']);
      try { r = await e.do(u, 'play', { game, round: r.round.id, a, bet: 10 * (1 + i % 20) }) } catch (x) { assert.ok(x.user); r = await e.do(u, 'play', { game, round: r.round.id, a: 'pass' }) } }
    gold += r.net; n++; assert.equal(r.me.gold, gold); assert.ok(gold >= 0) }
  const h = Object.values(await e.store.get('hist/play1')); assert.equal(h.length, n); assert.ok((await e.core.history(u)).length <= 500); assert.equal(await e.core.admin.purge('play1'), h.filter(x => x.t < e.clk.t - 60 * DAY).length);
  assert.ok(JSON.stringify(await e.store.get('acct/play1')).length < 60000);
});
test('刪帳號再回來：不能重領、付款通知重送不會再給、退費不能洗成無課', async () => {
  const e = env(payOn); await e.do(g, 'daily'); await e.do(g, 'gift', { id: 'welcome' }); await e.do(g, 'gift', { id: 'weekly' });
  const o = await e.core.order(g, { pack: 'p60' }); await e.core.admin.paid(o.id, 60); await e.do(g, 'buy', { id: 'ink', price: 80 }); assert.equal((await e.core.admin.refund(o.id, true)).dia, 5);
  e.clk.t += 8 * DAY; await e.core.admin.refund(o.id); await bad(e.do(g, 'gift', { id: 'weekly' })); await e.do(g, 'daily'); await e.core.erase(g);
  const m = (await e.do(g, 'me')).me; assert.deepEqual([m.gold, m.dia, m.own], [0, 0, []]); await bad(e.do(g, 'daily')); await bad(e.do(g, 'gift', { id: 'welcome' })); await bad(e.do(g, 'gift', { id: 'weekly' }));
  assert.equal(await e.core.admin.paid(o.id, 60), false); assert.equal((await e.do(g, 'me')).me.dia, 0); assert.equal((await e.store.get('orders/' + o.id)).st, 'refund');
  const o2 = await e.core.order(g, { pack: 'p60' }); await e.core.admin.paid(o2.id, 60); await e.core.admin.gift('goog1', 20, 'give-0009'); e.cfg.spendFreeFirst = false; await e.do(g, 'buy', { id: 'xuan', price: 60 }); await bad(e.core.admin.refund(o2.id), /用完/);
});
test('入帳到一半當掉，重送會補上訂單狀態', async () => {
  const e = env(payOn), o = await e.core.order(g, { pack: 'p60' }), tx = e.store.tx; let n = 0; e.store.tx = (k, f) => k.startsWith('orders/') && !n++ ? Promise.reject(new Error('crash')) : tx(k, f);
  await assert.rejects(e.core.admin.paid(o.id, 60)); assert.equal((await e.store.get('orders/' + o.id)).st, 'new'); assert.equal(await e.core.admin.paid(o.id, 60, 'r1'), false);
  const x = await e.store.get('orders/' + o.id); assert.deepEqual([x.st, x.ref, (await e.do(g, 'me')).me.dia], ['paid', 'r1', 60]);
});
test('舊籌碼搬一次、其他牌局回報有上限、太舊的重送不做', async () => {
  const e = env(); await bad(e.do(g, 'move', { gold: 1.5 })); assert.equal((await e.do(g, 'move', { gold: 34560 })).me.gold, 34560); await bad(e.do(g, 'move', { gold: 9 }), /搬過/);
  assert.equal((await e.do(v, 'move', { gold: -500 })).me.gold, 0); assert.equal((await e.do({ uid: 'c', google: true }, 'move', { gold: 9e9 })).me.gold, 1000000); await e.core.erase(g); await bad(e.do(g, 'move', { gold: 9 }));
  assert.equal((await e.do(v, 'loc', { g: 'mahjong+bigtwo', n: 300000 })).me.gold, 300000); let r = await e.do(v, 'loc', { g: 'holdem', n: 300000 }); assert.deepEqual([r.got, r.cut, r.me.gold], [200000, true, 500000]);
  assert.equal((await e.do(v, 'loc', { g: 'holdem', n: -9999999 })).me.gold, 0); e.clk.t += DAY; assert.equal((await e.do(v, 'loc', { g: 'x', n: 5 })).got, 5); await bad(e.do(v, 'loc', { g: 'A<b>', n: 5 })); await bad(e.do(v, 'loc', { g: 'x', n: 1e99 })); await bad(e.do(v, 'loc', { g: 'x', n: '5' }));
  const at = (await e.do(v, 'me')).me.seq, id = req(); await e.core.call(v, 'loc', { req: id, at, g: 'x', n: 7 }); for (let i = 0; i < 45; i++) await e.do(v, 'loc', { g: 'x', n: 1 }); await bad(e.core.call(v, 'loc', { req: id, at, g: 'x', n: 7 }), /太舊/); assert.equal((await e.do(v, 'me')).me.gold, 57);
});
test('資料庫規則：玩家碰不到 srv', () => { const r = JSON.parse(fs.readFileSync(path.join(__dirname, '../../database.rules.json'))).rules; assert.deepEqual(Object.keys(r).sort(), ['rooms', 'store']) });
test('Firebase 儲存層：先給 null 再重跑', async () => {
  const data = { 'srv/acct/goog1': null }; const db = { ref: k => ({ async transaction(fn) { fn(null); const n = fn(data[k] ?? null); data[k] = n; return { committed: true } }, async get() { const o = {}; for (const q in data) if (q.startsWith(k + '/')) o[q.slice(k.length + 1)] = data[q]; return { val: () => data[k] ?? (Object.keys(o).length ? o : null) } }, async set(x) { data[k] = x }, async remove() { delete data[k] } }) };
  const core = make({ store: require('../fbstore')(db), cfg: structuredClone(base) }); await core.call(g, 'gift', { req: req(), id: 'welcome' }); await core.admin.gift('goog1', 60, 'give-0001'); const r = await core.call(g, 'buy', { req: req(), id: 'xuan', price: 60 }); assert.equal(r.me.dia, 20); await bad(core.call(g, 'buy', { req: req(), id: 'ink', price: 80 }), /不夠/);
  const b = await core.call(g, 'deal', { req: req(), game: 'baccarat', bets: { P: 100 } }); assert.equal((await core.history(g))[0].id, b.round.id);
});
