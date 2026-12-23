// 鑽石與伺服器錢包的前端。window.GEM_API 是 null 就整個不出現，網站照舊。
// 這裡只負責顯示和送出請求；餘額、價格、買了什麼都以伺服器回來的為準。
(function(){
const H=()=>window.Hub,GEM='<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12l4 6-10 12L2 9z" fill="#7fc4d6"/><path d="M6 3l3 6h6l3-6M2 9h20M9 9l3 12 3-12" fill="none" stroke="#eafaff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const G=window.Gem={on:!!window.GEM_API,me:null,icon:GEM,err:'',held:false,canMove:()=>true};
let busy=false;const subs=new Set();G.sub=f=>{subs.add(f);return()=>subs.delete(f)};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
async function post(body,tries=1){
  const ac=await window.claude.use('account'),h={'content-type':'application/json'};
  if(window.GEM_DEV)h['x-dev-user']=ac.uid()+':'+(window.GEM_DEV_GOOGLE||ac.google()?1:0);else h.authorization='Bearer '+await ac.token();
  for(;;){let r;try{r=await fetch(window.GEM_API,{method:'POST',headers:h,body:JSON.stringify(body)})}catch(e){}
    // 斷線或伺服器忙：用同一個操作編號重送，伺服器只會做一次
    if((!r||r.status>=500)&&tries-->0){await new Promise(s=>setTimeout(s,900));continue}
    if(!r||r.status>=500)throw Object.assign(new Error('連不上伺服器，等一下再試'),{code:'net'});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.err||'沒有完成，等一下再試'),{code:j.code});return j}}
function took(me){G.me=me;G.err='';window.Skins&&Skins.setOwned(me.own);G.apply();subs.forEach(f=>{try{f()}catch(e){}})}

// ---- 籌碼：伺服器的餘額為準 ----
// q.cur 是正在回報的一筆（編號固定，重送不會重複），q.acc 是還沒送的各遊戲輸贏。
// 依帳號分開存；名稱不用 club. 開頭，才不會跟著存檔同步到別台裝置重複送。
let uid='';const early={}; // early：還沒連上、不知道帳號前的輸贏，先記著
const rd=k=>{try{return JSON.parse(localStorage.getItem(k+':'+uid))}catch(e){return null}},wr=(k,v)=>{try{v?localStorage.setItem(k+':'+uid,JSON.stringify(v)):localStorage.removeItem(k+':'+uid)}catch(e){}};
const setUid=async()=>{const ac=await window.claude.use('account');uid=ac.uid()||'';if(uid)for(const [g,n] of Object.entries(early)){delete early[g];G.report(n,g)}};
const Q=()=>rd('gemq')||{cur:null,acc:{}},sumQ=q=>(q.cur?q.cur.n:0)+Object.values(q.acc).reduce((a,b)=>a+b,0);
const lost=e=>e.code==='net'||e.code==='server'||e.code==='auth'; // 不知道做成沒有：編號留著，之後再送
// 畫面上的籌碼＝伺服器餘額＋還沒回報的輸贏。牌還沒翻完（held）先不更新，免得提前知道結果
G.apply=()=>{if(!G.on||!G.me||G.me.move||G.held)return;H().wallet.srv(Math.max(0,G.me.gold+sumQ(Q())))};
let rt=null;
// 手機上結算的牌局（麻將、大老二、德州、橋牌、所有連線桌）回報輸贏
G.report=(n,g)=>{if(!G.on||!n)return;if(!uid){early[g]=(early[g]||0)+n;return}const q=Q();q.acc[g]=(q.acc[g]||0)+n;wr('gemq',q);clearTimeout(rt);rt=setTimeout(()=>G.flush(),1500)};
let tail=Promise.resolve();const serial=f=>{const p=tail.then(f);tail=p.catch(()=>{});return p};
async function flushQ(){for(;;){const q=Q();
  if(!q.cur){const ks=Object.keys(q.acc);if(!ks.length)return;const n=sumQ(q);q.acc={};q.cur=n?{req:rid(),at:G.me?G.me.seq:null,n,g:ks.sort().join('+')}:null;wr('gemq',q);if(!n)return}
  const c=q.cur;let r=null;try{r=await post({do:'loc',...c},1)}catch(e){if(lost(e))throw e}
  const q2=Q();if(q2.cur&&q2.cur.req===c.req){q2.cur=null;wr('gemq',q2)}
  if(r){took(r.me);if(r.cut)H().toast('今天其他牌局贏的籌碼已經到上限')}}}
G.flush=()=>serial(flushQ).catch(()=>{});
setInterval(()=>{if(G.on&&uid&&sumQ(Q()))G.flush()},30000);
// ---- 伺服器牌桌 ----
// gemp 是送出去、但畫面還沒演完的一步。斷線或重新整理後用同一個編號補問結果，不會重複下注。
// done 之後要叫 release()，錢包才會更新、這一步才算看過。
let live='';
async function settlePend(){const p=rd('gemp');if(!p||p.req===live)return;let r;
  try{r=await post(p,1)}catch(e){if(lost(e))throw e;wr('gemp',null);return}
  wr('gemp',null);took(r.me);if(r.done){const n=r.net+(p.rec||0);H().wallet.add(n,p.game,'斷線後補結算',{done:1});H().played(p.game,r.net);H().toast(`剛才沒看完的那局已結算：${H().sgn(r.net)}`)}}
G.table=(name,a)=>serial(async()=>{await settlePend();await flushQ();const p={do:name,req:rid(),at:G.me?G.me.seq:null,...a};wr('gemp',p);live=p.req;
  try{const r=await post(p,2);G.held=true;took(r.me);return r}catch(e){live='';if(!lost(e))wr('gemp',null);throw e}});
G.release=()=>{live='';wr('gemp',null);G.held=false;G.apply()};
// 牌桌記錄輸贏用：演出中先改畫面上的數字；已經離開那桌的只補紀錄
G.opt=open=>G.held?{open,srv:1}:{open,done:1};
// 牌桌打開時先等這個。回傳空字串代表可以玩，不然是要顯示的原因
G.ready=async()=>{if(!G.me||G.me.move||rd('gemp'))await G.load();return !G.me||G.me.move||rd('gemp')&&!live?(G.err||'連不上伺服器，確認網路後再試'):''};
G.gate=(root,msg,retry)=>{root.innerHTML=`<div class="panel gemw"><p>${msg||'連線到牌桌…'}</p>${msg?'<button class="btn b2" data-gre style="width:100%">重試</button>':''}</div>`;const b=root.querySelector('[data-gre]');if(b)b.onclick=e=>{e.stopPropagation();retry()}};
G.load=()=>!G.on?Promise.resolve():serial(async()=>{try{await setUid();if(!uid)return;let me=(await post({do:'me'})).me;
  // 第一次連上：把這台裝置（或雲端存檔）裡的舊籌碼搬進伺服器，之後就以伺服器為準
  if(me.move){if(!G.canMove()){G.err='正在讀取你的進度，等一下再試';return}wr('gemq',null);const now=Math.round(H().wallet.get());me=(await post({do:'move',req:rid(),gold:now},2)).me;if(me.gold<now)H().toast(`籌碼已搬到伺服器，上限 ${H().fmt(me.gold)}`)}
  if(!live)G.held=false;took(me);await settlePend();await flushQ()}catch(e){G.err=e.message}finally{subs.forEach(f=>{try{f()}catch(e){}})}});
G.do=(name,a)=>serial(async()=>{const j=await post({do:name,req:rid(),...a},2);if(j.me)took(j.me);return j});
G.history=async()=>(await post({do:'history'},1)).list;
// 一次只做一件事，避免連按
async function once(f){if(busy)return;busy=true;try{await f()}catch(e){H().toast(e.message);if(e.code==='price'||e.code==='have')G.load()}finally{busy=false}}
G.gift=id=>once(async()=>{const r=await G.do('gift',{id});H().sfx('chip');H().toast(`收到 ${r.got} 顆鑽石`)});
G.buy=s=>once(async()=>{const i=G.item(s.id);if(!i)return;const cur=i.cur==='dia'?'鑽石':'籌碼',left=(i.cur==='dia'?G.me.dia:G.me.gold)-i.price;
  if(left<0){H().toast(`${cur}不夠，還差 ${H().fmt(-left)}`);return}
  if(!await H().ask(`買「${s.name}」？`,`花 <b>${H().fmt(i.price)}</b> ${cur}，買完剩 ${H().fmt(left)}。買了就一直是你的，換裝置登入同一個 Google 帳號也在。按下購買會馬上啟用，之後不能退換。`,'購買'))return;
  await G.do('buy',{id:i.id,price:i.price});H().store('skin',s.id);Skins.apply();H().sfx('win');H().toast(`買到「${s.name}」，已經換上`);subs.forEach(f=>f())});
G.pay=id=>once(async()=>{const p=G.me.packs.find(x=>x.id===id);if(!p)return;
  if(!await H().ask(`買 ${H().fmt(p.dia)} 顆鑽石？`,`付款金額 <b>NT$${p.ntd}</b>，付款成功後鑽石會自動入帳。鑽石只能買外觀，不能換現金、籌碼，也不能轉給別人。沒用完的可以申請退費，辦法寫在<a href="terms.html#pay" target="_blank" rel="noopener">服務條款</a>。未滿 18 歲要先經家長或監護人同意。`,'前往付款'))return;
  const o=await post({do:'order',pack:id});
  if(o.go){try{localStorage.setItem('gemorder',o.id)}catch(e){}const f=document.createElement('form');f.method='POST';f.action=o.go.url;for(const [k,v] of Object.entries(o.go.fields)){const i=document.createElement('input');i.type='hidden';i.name=k;i.value=v;f.append(i)}document.body.append(f);f.submit();return}
  if(!window.GEM_DEV){H().toast('付款頁還沒接上');return}
  if(!await H().ask('模擬付款',`本機測試，不會真的收錢。模擬付 NT$${o.ntd}，拿 ${o.dia} 顆鑽石。`,'模擬付款成功'))return;
  await fetch('/dev/pay',{method:'POST',body:JSON.stringify({id:o.id,ntd:o.ntd})});await G.load();H().sfx('chip');H().toast(`已入帳 ${o.dia} 顆鑽石`)});
// 從付款頁回來：問幾次有沒有入帳
let polling=false;G.checkOrder=async()=>{let id;try{id=localStorage.getItem('gemorder')}catch(e){}if(!G.on||!id||polling)return;polling=true;
  try{for(let i=0;i<8;i++){const o=await post({do:'status',id}).catch(e=>e.code==='no'?{st:'gone'}:null);if(o&&o.st!=='new'){try{localStorage.removeItem('gemorder')}catch(e){}if(o.st==='paid'){await G.load();H().sfx('chip');H().toast(`已入帳 ${o.dia} 顆鑽石`)}return}await new Promise(s=>setTimeout(s,3000))}
    try{localStorage.removeItem('gemorder')}catch(e){}H().toast('還沒收到付款結果。有付款的話，晚點會自動入帳')}finally{polling=false}};
G.erase=()=>G.on?serial(async()=>{await setUid();await post({do:'erase'},2);wr('gemq',null);wr('gemp',null);try{localStorage.removeItem('gemorder')}catch(e){}}):Promise.resolve();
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
