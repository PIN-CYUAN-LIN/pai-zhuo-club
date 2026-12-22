// 錢包、鑽石、商店、贈禮、伺服器牌桌。不綁 Firebase：store 只要會 tx／get／set／del，本機測試和正式環境共用這一份。
// 每個玩家一份帳本 acct/<uid>，一次請求只改這一份，所以扣款、給貨、牌局不會只做一半。
const GAMES = { dragon: require('./games/dragon'), baccarat: require('./games/baccarat'), blackjack: require('./games/blackjack') };
const { randomInt, randomBytes } = require('crypto');
const DAY = 86400000, TW = 28800000;
const twDay = t => (t + TW) - (t + TW) % DAY;
class Err extends Error { constructor(m, code = 'no') { super(m); this.code = code; this.user = true } }
const fail = (m, c) => { throw new Err(m, c) };
const isId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{8,40}$/.test(s);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

module.exports = function makeCore({ store, cfg, now = Date.now, rnd = randomInt, newId = () => randomBytes(10).toString('hex') }) {
  const fresh = (u, t) => ({ v: 1, gold: u.google ? cfg.start.google : cfg.start.guest, gs: u.google ? 'google' : 'guest', free: 0, lots: {}, own: {}, gifts: {}, daily: null, rounds: {}, shoes: {}, req: [], log: [], out: [], seq: 0, t });
  const paid = A => Object.values(A.lots).reduce((a, l) => a + l.left, 0);
  const bal = (A, cur) => cur === 'dia' ? A.free + paid(A) : A.gold;
  // 儲值過而且沒有原封不動全退，就算付費玩家
  const everPaid = A => Object.values(A.lots).some(l => !l.back || l.back.dia < l.dia);
  const logIt = (A, cur, n, why) => { A.log.unshift({ t: now(), cur, n, why, b: bal(A, cur) }); A.log.length = Math.min(A.log.length, 60) };
  function takeDia(A, n) {
    let need = n; const f = () => { const k = Math.min(need, A.free); A.free -= k; need -= k };
    if (cfg.spendFreeFirst) f();
    for (const l of Object.values(A.lots).sort((a, b) => a.t - b.t)) { const k = Math.min(need, l.left); l.left -= k; need -= k }
    if (!cfg.spendFreeFirst) f();
  }
  // 所有加減都走這裡：只收正整數、不會扣成負的
  function move(A, cur, n, why) {
    if (!Number.isSafeInteger(n)) fail('金額不對'); if (!n) return;
    if (n < 0 && bal(A, cur) < -n) fail(cur === 'dia' ? '鑽石不夠' : '籌碼不夠', 'poor');
    if (cur === 'dia') n > 0 ? A.free += n : takeDia(A, -n); else if (cur === 'gold') A.gold += n; else fail('沒有這種幣');
    logIt(A, cur, n, why);
  }
  const giftDue = (A, g, t) => {
    if (!g.on || (g.from && t < g.from) || (g.to && t >= g.to) || (g.who === 'free' && everPaid(A))) return false;
    const last = A.gifts[g.id]; return !last || (!g.once && !!g.everyDays && twDay(t) >= twDay(last) + g.everyDays * DAY);
  };
  const dailyDue = (A, u, t) => { const amt = u.google ? cfg.daily.google : cfg.daily.guest, d = twDay(t); return A.daily && A.daily.d >= d ? Math.max(0, amt - A.daily.a) : amt };
  const viewRound = (A, g) => A.rounds[g] ? { id: A.rounds[g].id, ...GAMES[g].view(A.rounds[g].s, A.shoes[g] || [], bal(A, cfg.tables[g].cur)) } : null;
  function view(A, u) {
    const t = now();
    return { seq: A.seq || 0, move: !!cfg.move.on && !A.moved, gold: A.gold, dia: bal(A, 'dia'), diaPaid: paid(A), own: Object.keys(A.own), daily: dailyDue(A, u, t),
      gifts: u.google ? cfg.gifts.filter(g => giftDue(A, g, t)).map(g => ({ id: g.id, name: g.name, dia: g.dia })) : [],
      items: cfg.items.filter(i => i.on).map(({ id, kind, cur, price }) => ({ id, kind, cur, price })),
      tables: Object.fromEntries(Object.entries(cfg.tables).map(([k, x]) => [k, { on: x.on, cur: x.cur, min: x.min, max: x.max, ante: x.ante || 0 }])),
      ex: cfg.exchange.on, pay: cfg.pay.on, packs: cfg.pay.on ? cfg.packs.filter(p => p.on).map(({ id, ntd, dia }) => ({ id, ntd, dia })) : [],
      rounds: Object.fromEntries(Object.keys(GAMES).filter(g => A.rounds[g]).map(g => [g, viewRound(A, g)])) };
  }
  function table(A, name, a, isDeal) {
    if (!own(GAMES, name)) fail('沒有這款遊戲'); const T = cfg.tables[name], G = GAMES[name], cur = A.rounds[name];
    if (isDeal) { if (!T.on) fail('這桌暫停開放'); if (cur) fail('上一局還沒打完', 'open') } else if (!cur || cur.id !== a.round) fail('這局已經結束了', 'gone');
    const x = { shoe: A.shoes[name], rnd, bal: bal(A, T.cur), T, fail,
      bet: n => { if (!Number.isSafeInteger(n) || n < T.min || n % 10) fail(`下注要是 10 的倍數，最少 ${T.min}`); if (n > T.max) fail(`最多下 ${T.max}`); return n } };
    const r = isDeal ? G.deal(x, a) : G.act(x, cur.s, a);
    const id = cur ? cur.id : newId(), give = r.give || 0, inn = (cur ? cur.inn : 0) + r.take;
    if (r.take) move(A, T.cur, -r.take, name); if (give) move(A, T.cur, give, name);
    A.shoes[name] = x.shoe;
    // 賠的部分（射龍門）也算在 inn，所以淨輸贏就是拿回來的減去拿出去的
    if (r.done) { delete A.rounds[name]; A.out.push({ id, t: now(), g: name, cur: T.cur, stake: r.stake, net: give - inn, b: bal(A, T.cur), d: r.detail }) }
    else A.rounds[name] = { id, inn, s: r.round };
    return { round: { id, ...G.view(r.round, x.shoe, bal(A, T.cur)) }, done: !!r.done, net: r.done ? give - inn : 0 };
  }
  // 玩家能呼叫的動作。改到餘額的都要帶 req（每次操作一個新編號），重送同一個編號只會做一次
  const ACT = {
    me: { read: true, run: () => ({}) },
    daily: { run(A, a, u) { const n = dailyDue(A, u, now()); if (!n) fail('今天領過了'); A.daily = { d: twDay(now()), a: (A.daily && A.daily.d >= twDay(now()) ? A.daily.a : 0) + n }; move(A, 'gold', n, 'daily'); return { got: n } } },
    gift: { google: true, run(A, a) { const g = cfg.gifts.find(x => x.id === a.id); if (!g || !giftDue(A, g, now())) fail('這份禮物現在不能領'); A.gifts[g.id] = now(); move(A, 'dia', g.dia, 'gift:' + g.id); return { got: g.dia } } },
    buy: { google: true, run(A, a) { const i = cfg.items.find(x => x.id === a.id && x.on); if (!i) fail('沒有這件商品'); if (own(A.own, i.id)) fail('你已經有了', 'have');
      if (a.price !== i.price) fail('價格剛剛更新了，請重新確認', 'price'); move(A, i.cur, -i.price, 'buy:' + i.id); A.own[i.id] = { t: now(), cur: i.cur, price: i.price }; return { item: i.id } } },
    exchange: { google: true, run(A, a) { if (!cfg.exchange.on) fail('目前沒有開放'); if (!Number.isSafeInteger(a.dia) || a.dia < 1) fail('數量不對'); move(A, 'dia', -a.dia, 'exchange'); const n = a.dia * cfg.exchange.goldPerDia; move(A, 'gold', n, 'exchange'); return { got: n } } },
    // 舊籌碼搬進來：取代起始籌碼，只能做一次
    move: { run(A, a) { if (!cfg.move.on || A.moved) fail('已經搬過了', 'moved'); if (!Number.isSafeInteger(a.gold)) fail('數量不對'); A.moved = now(); const n = Math.max(0, Math.min(a.gold, cfg.move.max)); move(A, 'gold', n - A.gold, 'move'); return { got: n } } },
    // 手機上結算的牌局回報輸贏：輸最多扣到 0，贏有每日上限
    loc: { run(A, a) { const g = String(a.g || ''); if (!/^[a-z0-9]{1,12}(\+[a-z0-9]{1,12}){0,9}$/.test(g) || !Number.isSafeInteger(a.n)) fail('回報內容不對');
      const d = twDay(now()); if (!A.loc || A.loc.d < d) A.loc = { d, n: 0 }; const n = a.n < 0 ? Math.max(a.n, -A.gold) : Math.min(a.n, Math.max(0, cfg.local.dayMax - A.loc.n)); A.loc.n += n; move(A, 'gold', n, 'loc:' + g); return { got: n, cut: a.n > n } } },
    deal: { run: (A, a) => table(A, a.game, a, true) },
    play: { run: (A, a) => table(A, a.game, a, false) }
  };
  const key = uid => { if (typeof uid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) fail('身分不對', 'auth'); return 'acct/' + uid };
  // 牌局明細另外存，方便查詢；寫失敗會留在 out，下次請求再補寫（編號固定，不會重複）
  async function flush(uid, A) {
    if (!A.out.length) return; const done = A.out.map(h => h.id);
    try { for (const h of A.out) await store.set(`hist/${uid}/${h.id}`, h); await store.tx(key(uid), B => { if (B) B.out = B.out.filter(h => !done.includes(h.id)); return { doc: B } }) } catch (e) { }
  }
  async function call(u, name, a) {
    a = a && typeof a === 'object' ? a : {}; const act = own(ACT, name) ? ACT[name] : fail('沒有這個動作');
    if (act.google && !u.google) fail('要用 Google 登入才能使用', 'google');
    if (!act.read && !isId(a.req)) fail('缺少操作編號');
    let last, clean; const r = await store.tx(key(u.uid), A => {
      A = A || fresh(u, now());
      // 訪客後來綁 Google：起始籌碼補差額一次
      if (u.google && A.gs === 'guest') { A.gs = 'google'; move(A, 'gold', cfg.start.google - cfg.start.guest, 'google') }
      let res; const old = !act.read && A.req.find(q => q.id === a.req);
      if (old) { if (old.a !== name) fail('操作編號重複'); res = old.r } else {
        // at：送出這筆時的操作序號。差太多代表紀錄已經被擠掉、查不到做過沒有，寧可不做也不能做兩次
        if (!act.read && a.at != null && !((A.seq || 0) - a.at <= 30)) fail('這筆操作太舊了', 'old');
        res = act.run(A, a, u); if (!act.read) { A.seq = (A.seq || 0) + 1; A.req.unshift({ id: a.req, a: name, r: res }); A.req.length = Math.min(A.req.length, 40) } }
      const td = twDay(now()); clean = A.pd !== td; A.pd = td; last = A; return { doc: A, out: { ...res, me: view(A, u) } };
    });
    await flush(u.uid, last); if (clean) admin.purge(u.uid).catch(() => { }); return r;
  }
  // 玩家的牌局紀錄（法規要求可查詢）
  const history = async u => { key(u.uid); return Object.values(await store.get('hist/' + u.uid) || {}).sort((a, b) => b.t - a.t).slice(0, 500) };
  // ---- 儲值 ----
  const status = async (u, a) => { const o = isId(a.id) && await store.get('orders/' + a.id); if (!o || o.uid !== u.uid) fail('沒有這張訂單'); return { st: o.st, dia: o.dia } };
  async function order(u, a) {
    if (!cfg.pay.on) fail('儲值還沒開放'); if (!u.google) fail('要用 Google 登入才能儲值', 'google');
    const p = cfg.packs.find(x => x.id === a.pack && x.on); if (!p) fail('沒有這個方案');
    const id = newId(), o = { id, uid: u.uid, pack: p.id, ntd: p.ntd, dia: p.dia, t: now(), st: 'new' }; await store.set('orders/' + id, o); return { id, ntd: p.ntd, dia: p.dia, t: o.t };
  }
  // 以下只能由伺服器端呼叫（金流通知、站長工具），不能接到玩家的請求
  // 訂單狀態只會往前走（new → paid → refund），重試時也會把沒寫完的狀態補上
  const RANK = { new: 0, paid: 1, refund: 2 };
  const mark = (id, st, more) => store.tx('orders/' + id, o => ({ doc: o && RANK[o.st] < RANK[st] ? { ...o, st, ...more } : o }));
  const admin = {
    // 金流商確認付款後呼叫；呼叫前要先驗證通知的簽章。同一張單送幾次都只給一次
    async paid(id, ntd, ref) {
      if (!isId(id)) fail('訂單編號不對'); const o = await store.get('orders/' + id); if (!o) fail('沒有這張訂單'); if (o.ntd !== ntd) fail('金額不符');
      const got = await store.tx(key(o.uid), A => { A = A || fresh({ google: true }, now()); if (own(A.lots, id)) return { doc: A, out: false };
        A.lots[id] = { t: now(), ntd: o.ntd, dia: o.dia, left: o.dia }; logIt(A, 'dia', o.dia, 'pay:' + id); return { doc: A, out: true } });
      await mark(id, 'paid', { ref: String(ref || ''), pt: now() }); return got;
    },
    // 退費：只退沒用掉的買來鑽石，照剩餘比例算。這裡只收回鑽石、算出金額，實際退款要在金流後台做
    async refund(id, dry) {
      if (!isId(id)) fail('訂單編號不對'); const o = await store.get('orders/' + id); if (!o) fail('沒有這張訂單');
      const r = await store.tx(key(o.uid), A => { const l = A && own(A.lots, id) && A.lots[id]; if (!l) fail('這張單還沒付款'); if (l.back) return { doc: A, out: { ...l.back, again: true } };
        if (!l.left) fail('這張單的鑽石已經用完，沒有可以退的'); const q = { dia: l.left, ntd: Math.floor(l.ntd * l.left / l.dia) }; if (!dry) { l.left = 0; l.back = q; logIt(A, 'dia', -q.dia, 'refund:' + id) } return { doc: A, out: q } });
      if (!dry) await mark(id, 'refund', { back: r.ntd }); return r;
    },
    // 站長手動送鑽石（活動、補償）：gid 是這次發送的編號，同一人同一編號只會送一次
    gift: (uid, n, gid) => { if (!isId(gid)) fail('發送編號不對'); if (!Number.isSafeInteger(n) || n < 1 || n > 10000) fail('數量不對');
      return store.tx(key(uid), A => { if (!A) fail('沒有這個玩家'); const k = 'm:' + gid; if (own(A.gifts, k)) return { doc: A, out: false }; A.gifts[k] = now(); move(A, 'dia', n, 'manual:' + gid); return { doc: A, out: true } }) },
    async purge(uid) { const t = now() - cfg.historyDays * DAY; let n = 0; for (const h of Object.values(await store.get('hist/' + uid) || {})) if (h.t < t) { await store.del(`hist/${uid}/${h.id}`); n++ } return n }
  };
  // 刪除帳號：還有買來的鑽石就先擋下，請玩家聯絡退費。訂單留著（帳務紀錄）。
  // 帳本清空但不刪掉：領過什麼、哪些訂單入過帳要留著，不然刪帳號再回來就能重領、重複入帳
  async function erase(u) {
    await store.tx(key(u.uid), A => { if (A && paid(A)) fail('你還有沒用完的儲值鑽石，請先寄信給客服辦退費，再刪除帳號', 'paid'); if (!A) return { doc: null };
      return { doc: { ...A, gold: 0, free: 0, own: {}, rounds: {}, shoes: {}, req: [], log: [], out: [] } } });
    await store.del('hist/' + u.uid); return { ok: true };
  }
  return { call, history, order, status, erase, admin };
};
module.exports.Err = Err;
