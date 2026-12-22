// 綠界全方位金流（AioCheckOut V5）。文件：https://developers.ecpay.com.tw/2862/ 、檢查碼 /2902/ 、付款通知 /2878/
// 金鑰只放在 Firebase 的 Secret，不能寫進程式或推到 GitHub（下面 TEST 是綠界公開給大家測試用的）
const { createHash, timingSafeEqual } = require('crypto');
const HOST = { stage: 'https://payment-stage.ecpay.com.tw', live: 'https://payment.ecpay.com.tw' };
const TEST = { id: '3002607', key: 'pwFHCqoQZGmho4w6', iv: 'EkRm7iFT261dpevs', mode: 'stage' };
// 綠界用 .NET 的網址編碼：空白變 +，- _ . ! * ( ) 不編碼，~ 和 ' 要編碼，全部轉小寫
const enc = s => encodeURIComponent(s).replace(/%20/g, '+').replace(/~/g, '%7e').replace(/'/g, '%27').toLowerCase();
function mac(p, { key, iv }) {
  const s = Object.keys(p).filter(k => k !== 'CheckMacValue').sort((a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); return a < b ? -1 : a > b ? 1 : 0 }).map(k => `${k}=${p[k]}`).join('&');
  return createHash('sha256').update(enc(`HashKey=${key}&${s}&HashIV=${iv}`)).digest('hex').toUpperCase();
}
const twTime = t => new Date(t + 28800000).toISOString().slice(0, 19).replace('T', ' ').replace(/-/g, '/');
// 給瀏覽器送出的付款表單
function form(o, sh) {
  const f = { MerchantID: sh.id, MerchantTradeNo: o.id, MerchantTradeDate: twTime(o.t), PaymentType: 'aio', TotalAmount: String(o.ntd), TradeDesc: 'cardroom', ItemName: `鑽石 ${o.dia} 顆`, ReturnURL: sh.notify, ClientBackURL: sh.back, ChoosePayment: sh.method || 'Credit', EncryptType: '1' };
  f.CheckMacValue = mac(f, sh); return { url: HOST[sh.mode] + '/Cashier/AioCheckOut/V5', fields: f };
}
function valid(p, sh) {
  if (!p || typeof p !== 'object' || typeof p.CheckMacValue !== 'string' || p.MerchantID !== sh.id || Object.values(p).some(v => typeof v !== 'string')) return false;
  const a = Buffer.from(mac(p, sh)), b = Buffer.from(p.CheckMacValue); return a.length === b.length && timingSafeEqual(a, b);
}
// 綠界通知付款結果。回 1|OK 代表收到了；回別的，綠界會再送
async function notify(core, sh, p) {
  if (!valid(p, sh)) return '0|CheckMacValue Error';
  // 沒付成功，或是從綠界後台按的模擬付款：收下但不給鑽石（測試環境才認模擬付款）
  if (p.RtnCode !== '1' || (p.SimulatePaid === '1' && sh.mode === 'live')) return '1|OK';
  try { await core.admin.paid(p.MerchantTradeNo, Number(p.TradeAmt), p.TradeNo); return '1|OK' } catch (e) { console.error('ecpay notify', p.MerchantTradeNo, e.message); return '0|Order Error' }
}
module.exports = { mac, form, valid, notify, TEST };
