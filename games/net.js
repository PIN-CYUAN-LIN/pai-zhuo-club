// ===== 共用連線桌（Claude 頁面的 room presence）=====
// 房主的 presence 放整桌狀態 S；玩家的 presence 放 {want, act}。只用 presence，所以只要能打開頁面就能玩。
(()=>{
const H=Hub;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clip=x=>String(x||'').replace(/[\u0000-\u001f<>&"'`]/g,'').slice(0,10);
async function getRoom(){try{if(window.__mockRoom)return window.__mockRoom;if(!window.claude||!window.claude.use)return null;return await window.claude.use('room')}catch(e){return null}}
H.esc=esc;H.clip=clip;H.getRoom=getRoom;
H.nick=v=>{try{if(v!==undefined){localStorage.setItem('club.nick',clip(v));return clip(v)}return localStorage.getItem('club.nick')||''}catch(e){return v||''}};
// ---------- 在線人數 ----------
// 大廳 presence 的 at 是「人在哪個遊戲」；同一個帳號開好幾個分頁只算一人
const ON={n:0,by:{},room:null,at:null};
H.online=ON;
H.here=id=>{ON.at=id||null;if(ON.room)ON.room.presence({at:ON.at}).catch(()=>{})};
H.paintOnline=()=>{document.querySelectorAll('[data-online]').forEach(e=>{const id=e.dataset.online,n=id?ON.by[id]||0:ON.n;e.textContent=n?(id?`${n} 人在這`:`${n} 人在線上`):'';e.hidden=!n})};
(async()=>{const room=await getRoom();if(!room)return;ON.room=room;H.here(ON.at);
  room.onPeers(()=>{const seen={},by={};for(const p of room.peers()||[]){const id=String(p.peer),u=id.includes('_')?id.slice(0,id.lastIndexOf('_')):id;seen[u]=1;const g=p.presence&&p.presence.at;if(g)(by[g]=by[g]||{})[u]=1}
    ON.n=Object.keys(seen).length;ON.by={};for(const g in by)ON.by[g]=Object.keys(by[g]).length;H.paintOnline()})})().catch(()=>{});
// ---------- 快速配對 ----------
// 沒有配對伺服器，由每個人的瀏覽器照同一套規則協調：先找有空位的配對桌，沒有就自己開一桌等。
// 兩個人同時開桌時，還是一個人的桌主會併到人多的桌（一樣多就併到房號小的），所以不會互相等。
// a: {seats,noBots, on(), busyOK, tables(), info()→{idle,host,st,n,seat,S,code}, host(), join(code), drop(), start(), go(時間|null)}
H.matcher=a=>{let busy=false,bad={},t0=0,noSeat=0,seated=false,go=null;
  const setGo=v=>{if(go===v)return;go=v;a.go(v)};
  const open=()=>a.tables().filter(t=>t.mm&&(+t.n||1)<a.seats&&(a.noBots||t.s==='lobby')&&!(bad[t.c]>Date.now()))
    .sort((x,y)=>y.n-x.n||(x.c<y.c?-1:1));
  const run=async f=>{busy=true;try{await f()}catch(e){console.error(e)}finally{busy=false}};
  const enter=t=>{t0=Date.now();noSeat=0;seated=false;go=null;return run(()=>a.join(t.c))};
  const seek=()=>{const t=open()[0];if(t)return enter(t);go=null;return run(()=>a.host())};
  const reject=code=>{bad[code]=Date.now()+30000;a.drop()};
  const tick=()=>{if(!a.on()){clearInterval(tm);return}if(busy)return;const i=a.info(),now=Date.now();
    if(i.idle){seek();return}
    if(i.host){
      if(i.st!=='lobby'){go=null;return}
      if(i.n<2){setGo(null);const t=open().find(t=>t.n>1||t.s!=='lobby'||t.c<i.code);if(t){a.drop();enter(t)}return}
      const want=now+(i.n>=a.seats?3000:a.noBots?6000:15000);
      if(go==null||(i.n>=a.seats&&go>want))setGo(want);
      if(now>=go){go=null;a.start()}
      return}
    if(!i.S){if(now-t0>7000)reject(i.code);return}
    if(i.seat>=0){noSeat=0;seated=true}else if(!seated){noSeat=noSeat||now;if(now-noSeat>3500)reject(i.code)}};
  const tm=setInterval(tick,700);tick()};
// 配對中的等候畫面（各遊戲共用）：seats 是座位清單，goAt 是開打時間
H.matchHTML=(S,seat,o)=>{const n=S.seats.filter(s=>s.k==='h'||s.k==='p').length;
  return `<div class="panel mmp"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0">${n>1?'找到對手了':'配對中…'}</h3>
    <p class="mut" style="margin:4px 0 0;font-size:14px">${o.goAt?`<span class="tleft" data-t1="${o.goAt}">${Math.max(0,Math.ceil((o.goAt-Date.now())/1000))}</span> 秒後開打${n<S.seats.length?(o.noBots?'，之後還會有人加入':'，空位由電腦補'):''}`:o.host?'正在等其他玩家，有人來就會自動開打。':'已入座，馬上開始。'}</p>
    <div style="display:grid;gap:6px;margin:12px 0">${S.seats.map((s,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--line)"><span style="display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 4px;border-radius:7px;background:#2f4c45;color:#dfe7df;font-weight:900;font-size:13px">${esc(o.labels[i])}</span>
      <b>${s.k==='o'?'<span class="mut" style="font-weight:400">找人中…</span>':esc(s.nm)}</b>${i===seat?'<span style="color:var(--red);font-size:12px;font-weight:700">你</span>':''}</div>`).join('')}</div>
    ${o.note?`<p class="mut" style="margin:0 0 6px;font-size:14px">${esc(o.note)}</p>`:''}
    ${o.host?`<button class="btn ${n>1?'b1':'b2'}" data-mgo style="width:100%;margin-top:6px">${n>1?'現在就開始':o.noBots?'先開始，別人會中途加入':'不等了，先跟電腦打'}</button>`:''}
    <button class="b3" data-mno style="width:100%;margin-top:8px">取消配對</button></div>`};
// 認房主：別人也能在房間裡自稱房主，所以要跟大廳登記的開桌者對得上，認定之後就不換人
H.pickHost=(N,app,peers,code)=>{const hs=peers.filter(p=>!p.sameTab&&p.presence&&p.presence.app===app&&p.presence.host&&p.presence.S);
  if(N.hostPeer)return hs.find(p=>p.peer===N.hostPeer);if(!hs.length)return;
  const own=(N.room.peers()||[]).filter(p=>{const x=p.presence||{},t=app==='mj'?x.mjt:x.tbl;return t&&String(t.c)===String(code)&&(app==='mj'||t.g===app)}).map(p=>p.peer);
  const ok=window.__mockRoom?hs:hs.filter(p=>own.includes(p.peer));if(ok.length!==1)return;N.hostPeer=ok[0].peer;return ok[0]};
// 房主送來的輸贏不能照單全收：超過這桌最多可能的金額就截掉
H.clampPay=(n,l)=>Number.isFinite(n)?Math.max(-l.lose,Math.min(l.win,n)):0;
// 防連發假結算：上次結算後自己沒做過任何動作（出牌、下注、按下一局都算）、又不到 20 秒，就不扣。
// 每間房的第一次結算不擋（可能還沒輪到我就有人自摸）；房主自己跑引擎，不用防
H.fairLoss=(N,amt)=>{const ok=amt>=0||N.isHost||N.acted||!N.payT||Date.now()-N.payT>20000;N.acted=false;N.payT=Date.now();return ok?amt:0};
// 這桌說好的底注：進房第一次看到的算數；之後在大廳改過，要亮出來滿 2 秒才算，不到就只能往低改；開打後改的不算
H.seeOpt=(N,S)=>{const o={...S.opt},k=JSON.stringify(o),now=Date.now();if(!N.lockOpt)N.lockOpt=o;
  if(S.st==='lobby'){N.acted=false;if(k===JSON.stringify(N.lockOpt))N.newOpt=null;else if(!N.newOpt||N.newOpt.k!==k)N.newOpt={o,k,t:now};return}
  const w=N.newOpt;N.newOpt=null;if(!w)return;if(now-w.t>=2000){N.lockOpt=w.o;return}
  for(const x in N.lockOpt)if(typeof N.lockOpt[x]==='number'&&+w.o[x]<N.lockOpt[x])N.lockOpt[x]=+w.o[x]};
// 房主剛改完底注就按開始：等大家看得到 3 秒再開打，回傳還要等多久
H.optWait=N=>N.newOpt&&!N.mm?Math.max(0,3000-(Date.now()-N.newOpt.t)):0;
// 邀請連結：網址長這樣 …/#bigtwo/1234，點開登入後直接入座
H.takeInvite=g=>{const v=H.invite;if(!v||v.g!==g)return null;H.invite=null;try{history.replaceState(null,'','#'+g)}catch(e){}return v.c};
H.inviteAsk=(root,g,title,c,go,no)=>{const hash=h=>{try{history.replaceState(null,'','#'+h)}catch(e){}};hash(g+'/'+c); // 還沒入座前網址留著房號，重新整理也不會丟
  root.innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 4px">朋友邀你打${esc(title)}</h3><p class="mut" style="margin:0 0 10px;font-size:14px">房號 <b>${esc(c)}</b>，填個暱稱就入座。</p>
    <input id="ivNick" maxlength="10" placeholder="你的暱稱，例如：品全" style="width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px;margin:0 0 12px">
    <button class="btn b1" data-ivgo style="width:100%">入座</button><button class="b3" data-ivno style="margin-top:10px">先不要</button></div>`;
  root.querySelector('[data-ivgo]').onclick=()=>{const v=root.querySelector('#ivNick').value.trim();if(!v){H.toast('先填暱稱');return}hash(g);go(H.nick(v))};
  root.querySelector('[data-ivno]').onclick=()=>{hash(g);no()}};
H.inviteBtn='<button class="btn b2" data-share style="width:100%;margin-top:10px">邀請朋友（傳連結）</button>';
H.shareRoom=async(g,title,c)=>{const url=location.origin+location.pathname+'#'+g+'/'+c,text=`來打${title}！房號 ${c}，點連結直接入座`;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text,url});return}catch(e){if(e&&e.name==='AbortError')return}}
  try{await navigator.clipboard.writeText(text+'\n'+url);H.toast('已複製邀請連結，貼給朋友')}
  catch(e){H.modal(`<h3>邀請連結</h3><p style="font-size:14px">長按複製，傳給朋友。</p><p style="word-break:break-all;user-select:all;-webkit-user-select:all">${esc(url)}</p><div class="btnrow"><button class="btn b2 full" data-close>關閉</button></div>`)}};
// 牌打到一半離開：確認要扣多少
H.askQuit=(amt,why)=>H.ask('現在離開？',`這局還沒打完，${why}，會扣 <b>${H.fmt(amt)}</b> 籌碼。`,'離開');
H.seekHTML='<div class="panel"><p class="mut" style="margin:0">幫你找桌中…</p></div>';
const W4=['東','南','西','北'];
// cfg: {game, title, seats(4), seatLabels, botNames, defaultOpt, optsHTML(opt,isHost), optsBind(el,N), start(N), render(S,N), back(), fast}
// noBots: 對莊家的遊戲用。空位不補電腦，中途也能入座（下一局開始算），離開就空出座位。
H.netTable=function(cfg){
  const FRESH={bet:0,acted:false,payT:0,lockOpt:null,newOpt:null,resSeen:null,acked:null,lastAsk:null,dlId:null,dl:0,lastAnn:null,thSeen:null,thT0:0,lastTk:null,th:null,hostPeer:null}; // 只屬於一間房的狀態，換房要歸零
  const N={on:false,isHost:false,seat:-1,S:null,code:'',token:0,opt:{...cfg.defaultOpt}};
  const root=()=>cfg.root();
  N.dead=t=>!N.on||t!==N.token;
  N.open=async()=>{
    N.on=true;N.mm=false;N.phase='entry';root().innerHTML='<div class="panel"><p class="mut" style="margin:0">連線中…</p></div>';
    const room=await getRoom();if(!N.on)return;
    if(!room){root().innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 6px">這裡沒辦法連線</h3><p>現在連不上連線伺服器。確認網路正常後重新整理，或先玩單人。</p><button class="btn b2" data-nb>回到單人</button></div>`;
      root().querySelector('[data-nb]').onclick=()=>N.leave();return}
    N.room=room;if(N.lobbySub)N.lobbySub();N.lobbySub=room.onPeers(()=>{if(N.on&&N.phase==='entry')tablesOnly()});entry();
  };
  const listTables=()=>(N.room.peers()||[]).filter(p=>!p.sameTab&&p.presence&&p.presence.tbl&&p.presence.tbl.g===cfg.game&&/^\d{4}$/.test(String(p.presence.tbl.c))).map(p=>p.presence.tbl);
  const tablesHTML=tables=>tables.length?`<h4 style="margin:14px 0 6px">現在開著的桌</h4>${tables.map(t=>`<button class="b3" data-code="${esc(t.c)}" style="width:100%;text-align:left;margin-bottom:6px">房號 <b>${esc(t.c)}</b>　${esc(clip(t.nm))} 開的　${+t.n||1}/${cfg.seats} 人${t.s!=='lobby'?'（進行中，可觀戰）':''}</button>`).join('')}`:'';
  function bindTables(r){r.querySelectorAll('[data-code]').forEach(b=>b.onclick=()=>{const n=H.nick(r.querySelector('#ntNick').value.trim());if(!n){H.toast('先填暱稱');return}join(n,b.dataset.code)})}
  function tablesOnly(){const r=root(),box=r.querySelector('#ntTables');if(!box){entry();return}box.innerHTML=tablesHTML(listTables());bindTables(r)}
  function entry(){
    const iv=H.takeInvite(cfg.game);if(iv){const nk0=H.nick();if(nk0){join(nk0,iv);return}
      N.phase='invite';H.inviteAsk(root(),cfg.game,cfg.title,iv,v=>join(v,iv),()=>{N.phase='entry';entry()});return}
    const r=root(),vN=H.nick(),vC='';const tables=listTables();
    r.innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 4px">${esc(cfg.title)}連線對戰</h3>
      <p class="mut" style="margin:0 0 10px;font-size:14px">快速配對會幫你找其他正在線上的玩家；想跟朋友打就開房，把房號給他們。${cfg.noBots?'':'空位由電腦補，'}輸贏進各自的籌碼。</p>
      <label class="mut" style="font-size:14px">你的暱稱</label>
      <input id="ntNick" maxlength="10" value="${esc(vN)}" placeholder="例如：品全" style="width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px;margin:4px 0 12px">
      <button class="btn b1" data-nm style="width:100%">快速配對</button>
      <button class="btn b2" data-nh style="width:100%;margin-top:10px">開新房間（跟朋友）</button>
      <div style="display:flex;gap:8px;margin-top:10px"><input id="ntCode" inputmode="numeric" maxlength="4" value="${esc(vC)}" placeholder="四位數房號" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px"><button class="btn b2" data-nj>加入</button></div>
      <div id="ntTables">${tablesHTML(tables)}</div>
      <button class="b3" data-nb style="margin-top:12px">回到單人</button>
      <p class="mut" style="font-size:12px;margin:10px 0 0">開房後按「邀請朋友」傳連結，朋友點開、登入就直接入座。</p></div>`;
    const nk=()=>H.nick(r.querySelector('#ntNick').value.trim());
    r.querySelector('[data-nm]').onclick=()=>{const n=nk();if(!n){H.toast('先填暱稱');return}match(n)};
    r.querySelector('[data-nh]').onclick=()=>{const n=nk();if(!n){H.toast('先填暱稱');return}host(n)};
    r.querySelector('[data-nj]').onclick=()=>{const n=nk(),c=r.querySelector('#ntCode').value.trim();if(!n){H.toast('先填暱稱');return}if(!/^\d{4}$/.test(c)){H.toast('房號是四位數字');return}join(n,c)};
    bindTables(r);
    r.querySelector('[data-nb]').onclick=()=>N.leave();
  }
  // ---------- 快速配對 ----------
  function match(nm){
    N.mm=true;N.phase='match';N.nm=nm;N.goAt=null;N.opt={...cfg.defaultOpt,...cfg.matchOpt};root().innerHTML=H.seekHTML;
    H.matcher({seats:cfg.seats,noBots:!!cfg.noBots,on:()=>N.on&&N.mm,tables:listTables,
      info:()=>({idle:!N.R,host:N.isHost,st:N.isHost?N.st:N.S&&N.S.st,n:N.isHost?N.humans().length:0,seat:N.seat,S:N.S,code:N.code}),
      host:()=>host(nm),join:c=>join(nm,c),drop:()=>{cleanup();N.phase='match';root().innerHTML=H.seekHTML},
      start:()=>{N.goAt=null;N.start()},go:t=>{N.goAt=t;N.publish()}});
  }
  async function joinNamed(code){try{return await N.room.join(cfg.game+'-'+code)}catch(e){H.toast('連不上房間，等一下再試');return null}}
  // ---------- 房主 ----------
  async function host(nm){
    const used=listTables().map(t=>String(t.c));let code;do code=String(1000+Math.floor(Math.random()*9000));while(used.includes(code));const R=await joinNamed(code);if(!R)return;if(!N.on){R.leave();return}
    Object.assign(N,{R,code,isHost:true,phase:'room',nm,seat:0,...FRESH,rn:Math.random().toString(36).slice(2,8),pid:0,rid:0,acks:{},waiter:null,st:'lobby',gs:null,pd:null,res:null,
      seats:[{k:'h',nm},...Array.from({length:cfg.seats-1},()=>({k:'o'}))]});
    N.unsub=R.onPeers(hostPeers);N.publish();
  }
  function hostPeers(ch){
    if(!N.isHost)return;let changed=false;
    for(const p of ch.peers){if(p.sameTab)continue;const pr=p.presence||{};if(pr.app!==cfg.game)continue;
      let seat=N.seats.findIndex(s=>s.peer===p.peer);
      if(seat<0&&pr.want){let idx=N.st==='lobby'||cfg.noBots?N.seats.findIndex(s=>s.k==='o'&&s.hold===p.peer):-1;
        if(idx<0)idx=N.st==='lobby'||cfg.noBots?N.seats.findIndex(s=>s.k==='o'&&!s.hold):N.seats.findIndex(s=>s.k==='b'&&s.left&&s.was===clip(pr.nm));
        if(idx>=0){N.seats[idx]={k:'p',peer:p.peer,nm:clip(pr.nm)||'玩家'};seat=idx;changed=true;if(N.st!=='lobby')H.toast(`${clip(pr.nm)} 回到座位`)}}
      if(seat>=0&&pr.act)handleAct(seat,pr.act);}
    for(const p of ch.left){const i=N.seats.findIndex(s=>s.peer===p.peer);if(i<0)continue;const was=N.seats[i].nm;
      // 對莊家的遊戲：這局的下注還掛在這個座位上，先保留到下一局，免得新來的人替他付帳
      N.seats[i]=N.st==='lobby'?{k:'o'}:cfg.noBots?{k:'o',hold:p.peer}:{k:'b',nm:was+'（電腦代打）',left:true,was};changed=true;if(N.waiter&&N.waiter.s===i)autoResolve();multiGive(i)}
    if(changed)N.publish();
  }
  N.isBot=i=>N.seats[i].k==='b';
  // 輪到自己時的倒數（各遊戲直接塞進提示列）
  N.countdown=()=>{const pd=N.S&&N.S.pd;if(!N.on||!pd||!N.myTurn()||pd.rem==null)return '';if(N.dlId!==pd.id){N.dlId=pd.id;N.dl=Date.now()+pd.rem}
    return `<span class="ntcd">剩 <span class="tleft" data-t1="${N.dl}">${Math.max(0,Math.ceil((N.dl-Date.now())/1000))}</span> 秒</span>`};
  function readyBadge(S){let b=document.getElementById('ntReady');const rd=S&&S.st!=='lobby'&&S.res&&S.rd&&S.rd[1]>1?S.rd:null;
    if(!rd){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='ntReady';document.body.appendChild(b)}
    b.textContent=`準備好下一局 ${rd[0]}/${rd[1]} 人`}
  N.humans=()=>N.seats.map((s,i)=>s.k==='h'||s.k==='p'?i:-1).filter(i=>i>=0);
  N.snap=()=>({v:1,rn:N.rn,rid:N.rid,g:cfg.game,st:N.st,mm:N.mm?1:undefined,go:N.mm&&N.goAt?Math.max(0,N.goAt-Date.now()):undefined,seats:N.seats.map(s=>({k:s.k,nm:s.k==='o'?'':s.nm,peer:s.k==='p'?s.peer:undefined})),opt:N.opt,gs:N.gs,
    pd:N.pd?{...N.pd,rem:Math.max(0,N.pd.until-Date.now())}:null,res:N.res,
    rd:N.res&&N.res.id!=null?[N.humans().filter(i=>N.acks[i]===N.res.id).length,N.humans().length]:null});
  N.publish=()=>{if(!N.on||!N.isHost)return;const S=N.snap();
    N.R.presence({app:cfg.game,host:1,nm:N.nm,S}).catch(()=>{});
    N.room.presence({tbl:{g:cfg.game,c:N.code,nm:N.nm,n:N.seats.filter(s=>s.k==='h'||s.k==='p'||s.hold).length,s:N.st,mm:N.mm?1:undefined}}).catch(()=>{});
    apply(S)};
  function handleAct(seat,a){
    if(!a||typeof a!=='object')return;if(a.nx!=null){N.acks[seat]=a.nx;return}
    const m=N.multi;if(m&&a.id===m.id){if(!m.ss.includes(seat)||seat in m.got)return;let ok=false;try{ok=m.validate(a.v,seat)}catch(e){}if(!ok)return;
      m.got[seat]=a.v;N.pd.done.push(seat);if(m.ss.every(s=>s in m.got))multiEnd();else N.publish();return}
    const w=N.waiter;if(!w||w.s!==seat||a.id!==w.id)return;
    let ok=false;try{ok=w.validate(a.v)}catch(e){}if(!ok)return;finish(a.v)}
  function finish(v){const w=N.waiter;if(!w)return;clearTimeout(w.tm);N.waiter=null;N.pd=null;w.res(v)}
  function autoResolve(){const w=N.waiter;if(!w)return;finish(w.auto())}
  // 問某個真人玩家：kind 是動作種類，p 是給他的資料，lim 毫秒後由電腦代打
  N.ask=(i,kind,p,lim,validate,auto)=>{const id=++N.pid;
    return new Promise(res=>{N.waiter={id,s:i,res,validate,auto,tm:setTimeout(()=>{if(N.waiter&&N.waiter.id===id){autoResolve();N.publish()}},lim)};
      N.pd={id,s:i,k:kind,p,until:Date.now()+lim};N.publish()}).then(v=>{N.publish();return v})};
  // 同時問好幾位真人（例如大家一起下注）：回傳 {座位: 回答}；時間到或有人離開，沒回答的用 auto(座位) 補
  function multiEnd(){const m=N.multi;if(!m)return;clearTimeout(m.tm);for(const s of m.ss)if(!(s in m.got))m.got[s]=m.auto(s);N.multi=null;N.pd=null;m.res(m.got)}
  function multiGive(i){const m=N.multi;if(!m||!m.ss.includes(i)||i in m.got)return;m.got[i]=m.auto(i);N.pd&&N.pd.done.push(i);if(m.ss.every(s=>s in m.got))multiEnd()}
  // 每局開始前呼叫：上一局保留的空位開放入座
  N.free=()=>{if(!N.R||!N.seats.some(s=>s.hold))return;N.seats.forEach(s=>{delete s.hold});hostPeers({peers:N.R.peers(),left:[]});N.publish()};
  N.askMany=(seats,kind,p,lim,validate,auto)=>{const id=++N.pid;
    return new Promise(res=>{N.multi={id,ss:seats.slice(),got:{},validate,auto,res,tm:setTimeout(()=>{if(N.multi&&N.multi.id===id){multiEnd();N.publish()}},lim)};
      N.pd={id,ss:seats.slice(),done:[],k:kind,p,until:Date.now()+lim};if(!seats.length)multiEnd();N.publish()}).then(v=>{N.publish();return v})};
  N.waitAcks=async(id,ms,t)=>{const t0=Date.now();while(Date.now()-t0<ms){if(N.humans().every(i=>N.acks[i]===id))return true;await H.sleep(400);if(N.dead(t))return false}return true};
  N.sleep=async(ms,t)=>{await H.sleep(window.__netFast?Math.min(ms,150):ms);return !N.dead(t)};
  // ---------- 玩家 ----------
  async function join(nm,code){
    const R=await joinNamed(code);if(!R)return;if(!N.on){R.leave();return}
    Object.assign(N,{R,code,isHost:false,phase:'room',nm,seat:-1,S:null,me:null,lastS:null,...FRESH});
    R.presence({app:cfg.game,nm,want:1}).catch(()=>{});
    root().innerHTML=`<div class="panel"><p class="mut" style="margin:0">找房主中…（房號 ${esc(code)}）</p></div>`;
    const onCh=ch=>{if(!N.on||N.isHost||N.R!==R)return;const meP=ch.peers.find(p=>p.sameTab);if(meP)N.me=meP.peer;
      const h=H.pickHost(N,cfg.game,ch.peers,code);
      if(!h){if(N.S){const was=N.S;N.S=null;gone(was)}return}
      if(h.presence.S!==N.lastS){N.lastS=h.presence.S;apply(h.presence.S)}};
    const o1=R.onPeers(onCh),o2=N.room.onPeers(()=>{if(!N.hostPeer)onCh({peers:R.peers()})});N.unsub=()=>{o1();o2()};
    setTimeout(()=>{if(N.on&&!N.mm&&!N.isHost&&!N.S&&N.code===code){root().innerHTML=`<div class="panel"><p>找不到房號 ${esc(code)} 的房間。確認房號，或請房主開著頁面。</p><button class="btn b2" data-re>重新輸入</button></div>`;
      root().querySelector('[data-re]').onclick=()=>{cleanup();N.open()}}},8000);
  }
  function gone(was){H.closeModal();
    // 還在等人的配對桌散了：直接幫他找下一桌
    if(N.mm&&was.st==='lobby'){cleanup();N.phase='match';root().innerHTML=H.seekHTML;return}
    N.mm=false;root().innerHTML=`<div class="panel"><h3 style="margin:0 0 6px">房主離開了</h3><p>這桌結束，已經結算的輸贏都算進你的籌碼。</p><button class="btn b2" data-re>回連線選單</button></div>`;
    root().querySelector('[data-re]').onclick=()=>{cleanup();N.open()}}
  N.act=v=>{const pd=N.S&&N.S.pd;if(!pd)return;N.acted=true;if(cfg.stake){const b=+cfg.stake(v);if(b>0)N.bet=b}(N.answered||(N.answered=new Set())).add(pd.id);
    if(N.isHost)handleAct(0,{id:pd.id,v});else N.R.presence({act:{id:pd.id,v,z:Date.now()}}).catch(()=>{})};
  N.ack=id=>{N.acted=true;if(N.isHost)handleAct(0,{nx:id});else N.R.presence({act:{nx:id,z:Date.now()}}).catch(()=>{})};
  // 這個問題是不是在等我回答
  N.myTurn=()=>{const pd=N.S&&N.S.pd;if(!pd||N.seat<0||(N.answered&&N.answered.has(pd.id)))return false;return pd.ss?pd.ss.includes(N.seat)&&!pd.done.includes(N.seat):pd.s===N.seat};
  // 這桌一局最多輸贏多少：對莊家的遊戲看自己這局真的押了多少（stake）；
  // 其他的看底注設定，配對桌用標準設定、開房用房主的設定（不超過選單裡的最大值）
  const agreed=()=>{const o={...cfg.defaultOpt,...(N.mm?cfg.matchOpt:null)};if(!N.mm)for(const k in cfg.optMax){const v=+(N.lockOpt||{})[k];if(v>0)o[k]=Math.min(v,cfg.optMax[k])}return o};
  N.agreed=k=>agreed()[k];
  const limits=()=>cfg.lim(agreed(),N.bet||0);
  const payKey=id=>'club.net.'+cfg.game+'.'+N.code+'.'+(N.S&&N.S.rn||'')+'.'+id;
  // 這局打到一半離開要付多少（cfg.quit 給金額，不超過這桌上限）；離開過的這局記成已結算，再回來也不會重複算
  const quitAmt=()=>{const S=N.S;if(!N.R||!S||N.seat<0||S.st!=='play'||!S.gs||S.gs.ph==='done'||!cfg.quit)return 0; // done：這局已經開完，等下一局
    try{if(S.rid!=null&&sessionStorage.getItem(payKey(S.rid+1)))return 0}catch(e){}
    let a=0;try{a=+cfg.quit(S.gs,N)||0}catch(e){}return Math.round(Math.max(0,Math.min(a,limits().lose)))};
  const payQuit=()=>{const a=quitAmt();if(!a)return;try{if(N.S.rid!=null)sessionStorage.setItem(payKey(N.S.rid+1),'1')}catch(e){}
    H.wallet.add(-a,cfg.game,'連線中途離開');H.played&&H.played(cfg.game,-a);H.toast(`中途離開，扣 ${H.fmt(a)}`)};
  N.betting=()=>!!(N.S.pd&&N.answered&&N.answered.has(N.S.pd.id));
  N.paySeen=(id,amt,note)=>{if(N.seat<0)return;const key=payKey(id);let done=false;try{done=!!sessionStorage.getItem(key);sessionStorage.setItem(key,'1')}catch(e){}
    if(done)return;amt=H.fairLoss(N,H.clampPay(amt,limits()));N.bet=0;if(amt)H.wallet.add(amt,cfg.game,note||`連線 ${N.code}`);H.played&&H.played(cfg.game,amt||0)};
  function apply(S){if(!N.on)return;N.S=S;if(S.st==='lobby')N.bet=0;
    H.seeOpt(N,S);
    readyBadge(S);N.seat=N.isHost?0:S.seats.findIndex(s=>s.peer&&s.peer===N.me);
    if(S.st==='lobby'){lobby(S);return}cfg.render(S,N)}
  function lobby(S){
    const r=root(),m=N.seat,L=cfg.seatLabels||W4;
    if(S.mm){r.innerHTML=H.matchHTML(S,m,{labels:L,host:N.isHost,noBots:cfg.noBots,goAt:N.isHost?N.goAt:S.go!=null?Date.now()+S.go:null});
      r.querySelector('[data-mno]').onclick=()=>{cleanup();N.open()};const g=r.querySelector('[data-mgo]');if(g)g.onclick=()=>{N.goAt=null;N.start()};return}
    r.innerHTML=`<div class="panel"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0">房號 <span style="letter-spacing:.08em">${esc(N.code)}</span></h3><button class="b3" data-ncp style="min-height:34px;padding:0 12px;font-size:13px">複製房號</button></div>
      <div style="display:grid;gap:6px;margin:12px 0">${S.seats.map((s,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--line)"><span style="display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 4px;border-radius:7px;background:#2f4c45;color:#dfe7df;font-weight:900;font-size:13px">${esc(L[i])}</span>
        <b>${s.k==='o'?`<span class="mut" style="font-weight:400">${cfg.noBots?'空位':'等人加入（開始時由電腦補）'}</span>`:esc(s.nm)}</b>${s.k==='h'?'<span class="mut" style="font-size:12px">房主</span>':''}${i===m?'<span style="color:var(--red);font-size:12px;font-weight:700">你</span>':''}</div>`).join('')}</div>
      <div id="ntOpt">${cfg.optsHTML(S.opt,N.isHost)}</div>
      ${N.isHost?`<button class="btn b1" data-ns style="width:100%;margin-top:12px">開始（${N.humans().length} 人${cfg.noBots?'':'＋電腦'}）</button>`:`<p style="margin:8px 0">${m>=0?'已入座，等房主開始…':'座位滿了，開始後你可以觀戰。'}</p>`}
      ${H.inviteBtn}<button class="b3" data-nl style="margin-top:10px">離開房間</button></div>`;
    r.querySelector('[data-nl]').onclick=()=>N.leave();r.querySelector('[data-share]').onclick=()=>H.shareRoom(cfg.game,cfg.title,N.code);
    r.querySelector('[data-ncp]').onclick=()=>{const t=N.code;const ok=()=>H.toast('已複製房號 '+t+'，貼給朋友');
      try{navigator.clipboard.writeText(t).then(ok,()=>H.toast('房號是 '+t))}catch(e){H.toast('房號是 '+t)}};
    if(N.isHost){cfg.optsBind&&cfg.optsBind(r.querySelector('#ntOpt'),N);
      r.querySelector('[data-ns]').onclick=()=>N.start()}
  }
  N.start=()=>{const w=H.optWait(N),R=N.R;if(w){H.toast('底注剛改過，等大家看一下就開打');setTimeout(()=>{if(N.R===R&&N.isHost&&N.st==='lobby')N.start()},w);return}
    if(!cfg.noBots)for(let i=0;i<N.seats.length;i++)if(N.seats[i].k==='o')N.seats[i]={k:'b',nm:cfg.botNames[i]};
    N.st='play';N.res=null;N.gs=null;N.token++;N.publish();Promise.resolve(cfg.start(N,N.token)).catch(e=>console.error(e))};
  N.toLobby=()=>{N.token++;N.seats=N.seats.map(s=>s.k==='b'||s.k==='o'?{k:'o'}:s);N.st='lobby';N.gs=null;N.res=null;N.pd=null;if(N.waiter){clearTimeout(N.waiter.tm);N.waiter=null}if(N.multi){clearTimeout(N.multi.tm);N.multi=null}N.publish()};
  function cleanup(){N.token++;if(N.waiter){clearTimeout(N.waiter.tm);N.waiter=null}if(N.multi){clearTimeout(N.multi.tm);N.multi=null}try{N.R&&N.R.leave()}catch(e){}try{N.unsub&&N.unsub()}catch(e){}
    readyBadge(null);try{N.room&&N.room.presence({tbl:null})}catch(e){}Object.assign(N,{R:null,isHost:false,S:null,seat:-1,code:'',lastS:null,answered:null,...FRESH})}
  N.leave=async(silent)=>{// 確認視窗開著時可能已經換到下一局，局次變了就用新的金額再問一次
    if(!silent){const R=N.R;let asked=null;for(let a;(a=quitAmt())&&asked!==(N.S.rid||0);){asked=N.S.rid||0;if(!(await H.askQuit(a,cfg.quitWhy)&&N.R===R))return}}
    payQuit();cleanup();if(N.lobbySub){N.lobbySub();N.lobbySub=null}N.on=false;N.mm=false;H.closeModal();if(!silent)cfg.back()};
  return N;
};
})();
