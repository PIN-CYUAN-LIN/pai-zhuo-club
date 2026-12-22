// Firebase Realtime Database 版的儲存。全部放在 srv/ 底下：database.rules.json 沒有列它，所以玩家讀不到也寫不到
module.exports = function fb(db) {
  const ref = k => db.ref('srv/' + k), dec = v => v == null ? null : typeof v === 'string' ? JSON.parse(v) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]));
  return {
    // 交易函式可能先拿到 null（還沒讀到資料），那次的錯誤不算數：原樣寫回去，Firebase 會發現不一致再重跑
    async tx(k, fn) { let out, err; const r = await ref(k).transaction(cur => { err = null; try { const x = fn(dec(cur)); out = x.out; return x.doc == null ? null : JSON.stringify(x.doc) } catch (e) { err = e; return cur } }, undefined, false);
      if (err) throw err; if (!r.committed) throw new Error('交易沒有完成'); return out },
    get: async k => dec((await ref(k).get()).val()),
    set: (k, v) => ref(k).set(JSON.stringify(v)),
    del: k => ref(k).remove()
  };
};
