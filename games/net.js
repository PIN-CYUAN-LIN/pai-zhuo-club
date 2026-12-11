// ===== 共用連線桌（Claude 頁面的 room presence）=====
// 房主的 presence 放整桌狀態 S；玩家的 presence 放 {want, act}。只用 presence，所以只要能打開頁面就能玩。
(()=>{
const H=Hub;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clip=x=>String(x||'').replace(/[\u0000-\u001f<>&"'`]/g,'').slice(0,10);
async function getRoom(){try{if(window.__mockRoom)return window.__mockRoom;if(!window.claude||!window.claude.use)return null;return await window.claude.use('room')}catch(e){return null}}
H.esc=esc;H.clip=clip;H.getRoom=getRoom;
H.nick=v=>{try{if(v!==undefined){localStorage.setItem('club.nick',clip(v));return clip(v)}return localStorage.getItem('club.nick')||''}catch(e){return v||''}};
const W4=['東','南','西','北'];
// cfg: {game, title, seats(4), seatLabels, botNames, defaultOpt, optsHTML(opt,isHost), optsBind(el,N), start(N), render(S,N), back(), fast}
// noBots: 對莊家的遊戲用。空位不補電腦，中途也能入座（下一局開始算），離開就空出座位。
H.netTable=function(cfg){
  const N={on:false,isHost:false,seat:-1,S:null,code:'',token:0,opt:{...cfg.defaultOpt}};
  const root=()=>cfg.root();
  N.dead=t=>!N.on||t!==N.token;
  N.open=async()=>{
    N.on=true;N.phase='entry';root().innerHTML='<div class="panel"><p class="mut" style="margin:0">連線中…</p></div>';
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
    const r=root(),vN=H.nick(),vC='';const tables=listTables();
    r.innerHTML=`<div class="panel"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0 0 4px">${esc(cfg.title)}連線對戰</h3>
      <p class="mut" style="margin:0 0 10px;font-size:14px">一個人開房，其他人輸入房號加入。空位由電腦補，每個人的輸贏進自己的籌碼。</p>
      <label class="mut" style="font-size:14px">你的暱稱</label>
      <input id="ntNick" maxlength="10" value="${esc(vN)}" placeholder="例如：品全" style="width:100%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px;margin:4px 0 12px">
      <button class="btn b1" data-nh style="width:100%">開新房間</button>
      <div style="display:flex;gap:8px;margin-top:10px"><input id="ntCode" inputmode="numeric" maxlength="4" value="${esc(vC)}" placeholder="四位數房號" style="flex:1;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:0 12px"><button class="btn b2" data-nj>加入</button></div>
      <div id="ntTables">${tablesHTML(tables)}</div>
      <button class="b3" data-nb style="margin-top:12px">回到單人</button>
      <p class="mut" style="font-size:12px;margin:10px 0 0">把網址和房號傳給朋友，打開網址輸入房號就能進來，不用註冊。</p></div>`;
    const nk=()=>H.nick(r.querySelector('#ntNick').value.trim());
    r.querySelector('[data-nh]').onclick=()=>{const n=nk();if(!n){H.toast('先填暱稱');return}host(n)};
    r.querySelector('[data-nj]').onclick=()=>{const n=nk(),c=r.querySelector('#ntCode').value.trim();if(!n){H.toast('先填暱稱');return}if(!/^\d{4}$/.test(c)){H.toast('房號是四位數字');return}join(n,c)};
    bindTables(r);
    r.querySelector('[data-nb]').onclick=()=>N.leave();
  }
  async function joinNamed(code){try{return await N.room.join(cfg.game+'-'+code)}catch(e){H.toast('連不上房間，等一下再試');return null}}
  // ---------- 房主 ----------
  async function host(nm){
    const code=String(1000+Math.floor(Math.random()*9000));const R=await joinNamed(code);if(!R||!N.on)return;
    Object.assign(N,{R,code,isHost:true,phase:'room',nm,seat:0,pid:0,rid:0,acks:{},waiter:null,st:'lobby',gs:null,pd:null,res:null,
      seats:[{k:'h',nm},...Array.from({length:cfg.seats-1},()=>({k:'o'}))]});
    N.unsub=R.onPeers(hostPeers);N.publish();
  }
  function hostPeers(ch){
    if(!N.isHost)return;let changed=false;
    for(const p of ch.peers){if(p.sameTab)continue;const pr=p.presence||{};if(pr.app!==cfg.game)continue;
      let seat=N.seats.findIndex(s=>s.peer===p.peer);
      if(seat<0&&pr.want){let idx=N.st==='lobby'||cfg.noBots?N.seats.findIndex(s=>s.k==='o'):N.seats.findIndex(s=>s.k==='b'&&s.left&&s.was===clip(pr.nm));
        if(idx>=0){N.seats[idx]={k:'p',peer:p.peer,nm:clip(pr.nm)||'玩家'};seat=idx;changed=true;if(N.st!=='lobby')H.toast(`${clip(pr.nm)} 回到座位`)}}
      if(seat>=0&&pr.act)handleAct(seat,pr.act);}
    for(const p of ch.left){const i=N.seats.findIndex(s=>s.peer===p.peer);if(i<0)continue;const was=N.seats[i].nm;
      N.seats[i]=N.st==='lobby'||cfg.noBots?{k:'o'}:{k:'b',nm:was+'（電腦代打）',left:true,was};changed=true;if(N.waiter&&N.waiter.s===i)autoResolve();multiGive(i)}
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
  N.snap=()=>({v:1,g:cfg.game,st:N.st,seats:N.seats.map(s=>({k:s.k,nm:s.k==='o'?'':s.nm,peer:s.k==='p'?s.peer:undefined})),opt:N.opt,gs:N.gs,
    pd:N.pd?{...N.pd,rem:Math.max(0,N.pd.until-Date.now())}:null,res:N.res,
    rd:N.res&&N.res.id!=null?[N.humans().filter(i=>N.acks[i]===N.res.id).length,N.humans().length]:null});
  N.publish=()=>{if(!N.on||!N.isHost)return;const S=N.snap();
    N.R.presence({app:cfg.game,host:1,nm:N.nm,S}).catch(()=>{});
    N.room.presence({tbl:{g:cfg.game,c:N.code,nm:N.nm,n:N.humans().length,s:N.st}}).catch(()=>{});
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
  N.askMany=(seats,kind,p,lim,validate,auto)=>{const id=++N.pid;
    return new Promise(res=>{N.multi={id,ss:seats.slice(),got:{},validate,auto,res,tm:setTimeout(()=>{if(N.multi&&N.multi.id===id){multiEnd();N.publish()}},lim)};
      N.pd={id,ss:seats.slice(),done:[],k:kind,p,until:Date.now()+lim};if(!seats.length)multiEnd();N.publish()}).then(v=>{N.publish();return v})};
  N.waitAcks=async(id,ms,t)=>{const t0=Date.now();while(Date.now()-t0<ms){if(N.humans().every(i=>N.acks[i]===id))return true;await H.sleep(400);if(N.dead(t))return false}return true};
  N.sleep=async(ms,t)=>{await H.sleep(window.__netFast?Math.min(ms,150):ms);return !N.dead(t)};
  // ---------- 玩家 ----------
  async function join(nm,code){
    const R=await joinNamed(code);if(!R||!N.on)return;
    Object.assign(N,{R,code,isHost:false,phase:'room',nm,seat:-1,S:null,me:null,lastS:null});
    R.presence({app:cfg.game,nm,want:1}).catch(()=>{});
    root().innerHTML=`<div class="panel"><p class="mut" style="margin:0">找房主中…（房號 ${esc(code)}）</p></div>`;
    N.unsub=R.onPeers(ch=>{if(!N.on||N.isHost)return;const meP=ch.peers.find(p=>p.sameTab);if(meP)N.me=meP.peer;
      const h=ch.peers.find(p=>!p.sameTab&&p.presence&&p.presence.app===cfg.game&&p.presence.host&&p.presence.S);
      if(!h){if(N.S){N.S=null;gone()}return}
      if(h.presence.S!==N.lastS){N.lastS=h.presence.S;apply(h.presence.S)}});
    setTimeout(()=>{if(N.on&&!N.isHost&&!N.S&&N.code===code){root().innerHTML=`<div class="panel"><p>找不到房號 ${esc(code)} 的房間。確認房號，或請房主開著頁面。</p><button class="btn b2" data-re>重新輸入</button></div>`;
      root().querySelector('[data-re]').onclick=()=>{cleanup();N.open()}}},8000);
  }
  function gone(){H.closeModal();root().innerHTML=`<div class="panel"><h3 style="margin:0 0 6px">房主離開了</h3><p>這桌結束，已經結算的輸贏都算進你的籌碼。</p><button class="btn b2" data-re>回連線選單</button></div>`;
    root().querySelector('[data-re]').onclick=()=>{cleanup();N.open()}}
  N.act=v=>{const pd=N.S&&N.S.pd;if(!pd)return;(N.answered||(N.answered=new Set())).add(pd.id);
    if(N.isHost)handleAct(0,{id:pd.id,v});else N.R.presence({act:{id:pd.id,v,z:Date.now()}}).catch(()=>{})};
  N.ack=id=>{if(N.isHost)handleAct(0,{nx:id});else N.R.presence({act:{nx:id,z:Date.now()}}).catch(()=>{})};
  // 這個問題是不是在等我回答
  N.myTurn=()=>{const pd=N.S&&N.S.pd;if(!pd||N.seat<0||(N.answered&&N.answered.has(pd.id)))return false;return pd.ss?pd.ss.includes(N.seat)&&!pd.done.includes(N.seat):pd.s===N.seat};
  N.paySeen=(id,amt,note)=>{const key='club.net.'+cfg.game+'.'+N.code+'.'+id;let done=false;try{done=!!sessionStorage.getItem(key);sessionStorage.setItem(key,'1')}catch(e){}
    if(!done&&amt&&N.seat>=0)H.wallet.add(amt,cfg.game,note||`連線 ${N.code}`);if(!done&&N.seat>=0)H.played&&H.played(cfg.game,amt||0)};
  function apply(S){if(!N.on)return;N.S=S;readyBadge(S);N.seat=N.isHost?0:S.seats.findIndex(s=>s.peer&&s.peer===N.me);
    if(S.st==='lobby'){lobby(S);return}cfg.render(S,N)}
  function lobby(S){
    const r=root(),m=N.seat,L=cfg.seatLabels||W4;
    r.innerHTML=`<div class="panel"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="font:900 22px 'Noto Serif TC',serif;margin:0">房號 <span style="letter-spacing:.08em">${esc(N.code)}</span></h3><button class="b3" data-ncp style="min-height:34px;padding:0 12px;font-size:13px">複製房號</button></div>
      <div style="display:grid;gap:6px;margin:12px 0">${S.seats.map((s,i)=>`<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px;background:var(--bg);border:1px solid var(--line)"><span style="display:inline-grid;place-items:center;min-width:26px;height:26px;padding:0 4px;border-radius:7px;background:#2f4c45;color:#dfe7df;font-weight:900;font-size:13px">${esc(L[i])}</span>
        <b>${s.k==='o'?`<span class="mut" style="font-weight:400">${cfg.noBots?'空位':'等人加入（開始時由電腦補）'}</span>`:esc(s.nm)}</b>${s.k==='h'?'<span class="mut" style="font-size:12px">房主</span>':''}${i===m?'<span style="color:var(--red);font-size:12px;font-weight:700">你</span>':''}</div>`).join('')}</div>
      <div id="ntOpt">${cfg.optsHTML(S.opt,N.isHost)}</div>
      ${N.isHost?`<button class="btn b1" data-ns style="width:100%;margin-top:12px">開始（${N.humans().length} 人${cfg.noBots?'':'＋電腦'}）</button>`:`<p style="margin:8px 0">${m>=0?'已入座，等房主開始…':'座位滿了，開始後你可以觀戰。'}</p>`}
      <button class="b3" data-nl style="margin-top:10px">離開房間</button></div>`;
    r.querySelector('[data-nl]').onclick=()=>N.leave();
    r.querySelector('[data-ncp]').onclick=()=>{const t=N.code;const ok=()=>H.toast('已複製房號 '+t+'，貼給朋友');
      try{navigator.clipboard.writeText(t).then(ok,()=>H.toast('房號是 '+t))}catch(e){H.toast('房號是 '+t)}};
    if(N.isHost){cfg.optsBind&&cfg.optsBind(r.querySelector('#ntOpt'),N);
      r.querySelector('[data-ns]').onclick=()=>N.start()}
  }
  N.start=()=>{if(!cfg.noBots)for(let i=0;i<N.seats.length;i++)if(N.seats[i].k==='o')N.seats[i]={k:'b',nm:cfg.botNames[i]};
    N.st='play';N.res=null;N.gs=null;N.token++;N.publish();Promise.resolve(cfg.start(N,N.token)).catch(e=>console.error(e))};
  N.toLobby=()=>{N.token++;N.seats=N.seats.map(s=>s.k==='b'?{k:'o'}:s);N.st='lobby';N.gs=null;N.res=null;N.pd=null;if(N.waiter){clearTimeout(N.waiter.tm);N.waiter=null}if(N.multi){clearTimeout(N.multi.tm);N.multi=null}N.publish()};
  function cleanup(){N.token++;if(N.waiter){clearTimeout(N.waiter.tm);N.waiter=null}if(N.multi){clearTimeout(N.multi.tm);N.multi=null}try{N.R&&N.R.leave()}catch(e){}try{N.unsub&&N.unsub()}catch(e){}
    readyBadge(null);try{N.room&&N.room.presence({tbl:null})}catch(e){}Object.assign(N,{R:null,isHost:false,S:null,seat:-1,code:'',lastS:null,answered:null})}
  N.leave=(silent)=>{cleanup();if(N.lobbySub){N.lobbySub();N.lobbySub=null}N.on=false;H.closeModal();if(!silent)cfg.back()};
  return N;
};
})();
