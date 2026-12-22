// 請求入口：POST {do, ...}。who(req) 由外面給，負責確認身分
// checkout(訂單) 回傳付款表單；沒給就代表還沒接金流
module.exports = (core, who, checkout) => async (body, req) => {
  try {
    const u = await who(req); if (!u) return [401, { err: '請重新登入', code: 'auth' }];
    const a = body && typeof body === 'object' ? body : {};
    if (a.do === 'history') return [200, { list: await core.history(u) }];
    if (a.do === 'order') { const o = await core.order(u, a); return [200, { ...o, go: checkout ? checkout(o) : null }] }
    if (a.do === 'status') return [200, await core.status(u, a)];
    if (a.do === 'erase') return [200, await core.erase(u)];
    return [200, await core.call(u, a.do, a)];
  } catch (e) { if (e && e.user) return [400, { err: e.message, code: e.code }]; console.error(e); return [500, { err: '伺服器忙線，等一下再試', code: 'server' }] }
};
