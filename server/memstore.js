// 本機用的儲存：放在記憶體，行為照 Firebase 的規矩（內容存成 JSON、交易可能重跑）
module.exports = function mem(opt = {}) {
  const m = new Map(), copy = v => v == null ? null : JSON.parse(JSON.stringify(v)), wait = () => new Promise(r => setImmediate(r));
  return {
    m,
    async tx(k, fn) { for (; ;) { const s = m.has(k) ? m.get(k) : null; await wait(); let r, err;
      if (opt.stale) try { fn(null) } catch (e) { } // Firebase 第一次常會先給 null，再用真的資料重跑
      try { r = fn(s && JSON.parse(s)) } catch (e) { err = e }
      await wait(); if ((m.has(k) ? m.get(k) : null) !== s) continue; if (err) throw err;
      if (r.doc == null) m.delete(k); else m.set(k, JSON.stringify(r.doc)); return copy(r.out) } },
    async get(k) { if (m.has(k)) return JSON.parse(m.get(k)); const o = {}; for (const [q, v] of m) if (q.startsWith(k + '/')) o[q.slice(k.length + 1)] = JSON.parse(v); return Object.keys(o).length ? o : null },
    async set(k, v) { m.set(k, JSON.stringify(v)) },
    async del(k) { for (const q of [...m.keys()]) if (q === k || q.startsWith(k + '/')) m.delete(q) }
  };
};
