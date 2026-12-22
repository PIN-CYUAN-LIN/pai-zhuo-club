// 請求入口：POST {do, ...}。who(req) 由外面給，負責確認身分
module.exports = (core, who) => async (body, req) => {
  try {
    const u = await who(req); if (!u) return [401, { err: '請重新登入', code: 'auth' }];
    const a = body && typeof body === 'object' ? body : {};
    if (a.do === 'history') return [200, { list: await core.history(u) }];
    if (a.do === 'order') return [200, await core.order(u, a)];
    if (a.do === 'erase') return [200, await core.erase(u)];
    return [200, await core.call(u, a.do, a)];
  } catch (e) { if (e && e.user) return [400, { err: e.message, code: e.code }]; console.error(e); return [500, { err: '伺服器忙線，等一下再試', code: 'server' }] }
};
