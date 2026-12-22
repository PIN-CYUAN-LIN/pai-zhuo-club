// 鑽石與伺服器錢包的前端。window.GEM_API 是 null 就整個不出現，網站照舊。
// 這裡只負責顯示和送出請求；餘額、價格、買了什麼都以伺服器回來的為準。
(function(){
const H=()=>window.Hub,GEM='<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#7fc4d6"/><path d="M6 3l3 6h6l3-6M2 9h20M9 9l3 12 3-12" fill="none" stroke="#eafaff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const G=window.Gem={on:!!window.GEM_API,me:null,icon:GEM,err:''};
let who='',busy=false;const subs=new Set();G.sub=f=>{subs.add(f);return()=>subs.delete(f)};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
async function post(body,tries=1){
  const ac=await window.claude.use('account'),h={'content-type':'application/json'};
  if(window.GEM_DEV)h['x-dev-user']=ac.uid()+':'+(window.GEM_DEV_GOOGLE||ac.google()?1:0);else h.authorization='Bearer '+await ac.token();
  for(;;){let r;try{r=await fetch(window.GEM_API,{method:'POST',headers:h,body:JSON.stringify(body)})}catch(e){}
    // 斷線或伺服器忙：用同一個操作編號重送，伺服器只會做一次
    if((!r||r.status>=500)&&tries-->0){await new Promise(s=>setTimeout(s,900));continue}
    if(!r)throw Object.assign(new Error('連不上伺服器，等一下再試'),{code:'net'});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.err||'沒有完成，等一下再試'),{code:j.code});return j}}
function took(me){G.me=me;G.err='';window.Skins&&Skins.setOwned(me.own);subs.forEach(f=>{try{f()}catch(e){}})}
G.load=async()=>{if(!G.on)return;try{took((await post({do:'me'})).me)}catch(e){G.err=e.message;subs.forEach(f=>f())}};
G.do=async(name,a)=>{const j=await post({do:name,req:rid(),...a},2);if(j.me)took(j.me);return j};
// 一次只做一件事，避免連按
async function once(f){if(busy)return;busy=true;try{await f()}catch(e){H().toast(e.message);if(e.code==='price'||e.code==='have')G.load()}finally{busy=false}}
G.gift=id=>once(async()=>{const r=await G.do('gift',{id});H().sfx('chip');H().toast(`收到 ${r.got} 顆鑽石`)});
G.buy=s=>once(async()=>{const i=G.item(s.id);if(!i)return;const cur=i.cur==='dia'?'鑽石':'籌碼',left=(i.cur==='dia'?G.me.dia:G.me.gold)-i.price;
  if(left<0){H().toast(`${cur}不夠，還差 ${H().fmt(-left)}`);return}
  if(!await H().ask(`買「${s.name}」？`,`花 <b>${H().fmt(i.price)}</b> ${cur}，買完剩 ${H().fmt(left)}。買了就一直是你的，換裝置登入同一個 Google 帳號也在。`,'購買'))return;
  await G.do('buy',{id:i.id,price:i.price});H().store('skin',s.id);Skins.apply();H().sfx('win');H().toast(`買到「${s.name}」，已經換上`);subs.forEach(f=>f())});
G.pay=id=>once(async()=>{const o=await post({do:'order',pack:id});
  if(!window.GEM_DEV){H().toast('付款頁還沒接上');return}
  if(!await H().ask('模擬付款',`本機測試，不會真的收錢。模擬付 NT$${o.ntd}，拿 ${o.dia} 顆鑽石。`,'模擬付款成功'))return;
  await fetch('/dev/pay',{method:'POST',body:JSON.stringify({id:o.id,ntd:o.ntd})});await G.load();H().sfx('chip');H().toast(`已入帳 ${o.dia} 顆鑽石`)});
G.erase=()=>G.on?post({do:'erase'},2):Promise.resolve();
G.item=id=>G.me&&G.me.items.find(i=>i.id===id);
G.price=i=>`${i.cur==='dia'?GEM:''}${H().fmt(i.price)}${i.cur==='dia'?'':' 籌碼'}`;
// 外觀頁最上面那塊：餘額、可以領的禮物、儲值
G.panel=()=>{if(!G.on)return '';const m=G.me;if(!m)return `<div class="gemp"><p class="mut">${G.err||'讀取鑽石中…'}</p></div>`;
  const google=window.GEM_DEV_GOOGLE||(window.Hub&&H().google);
  return `<div class="gemp"><div class="gemb">${GEM}<b>${H().fmt(m.dia)}</b><span>鑽石</span></div><p class="mut">鑽石用來買外觀，${m.ex?'':'不能換籌碼，也'}不能換現金。</p>
    ${google?m.gifts.map(g=>`<button class="due-card" data-gift="${g.id}"><span>${g.name} <b>${g.dia}</b> 顆鑽石</span><i>領取</i></button>`).join(''):'<p>用 Google 登入，就能領免費鑽石和購買外觀。</p>'}
    ${google&&m.pay?`<div class="packs">${m.packs.map(p=>`<button data-pack="${p.id}">${GEM}<b>${H().fmt(p.dia)}</b><span>NT$${p.ntd}</span></button>`).join('')}</div>`:''}</div>`};
G.bind=v=>{v.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>G.gift(b.dataset.gift));v.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>G.pay(b.dataset.pack))};
})();
