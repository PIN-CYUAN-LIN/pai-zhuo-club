// ===== 台灣十六張麻將核心（無花）=====
const NUMS=['一','二','三','四','五','六','七','八','九'];
const SUITS=['萬','筒','條'];
const HONS=['東','南','西','北','中','發','白'];
const WINDS=['東','南','西','北'];
const tName=k=>k<27?NUMS[k%9]+SUITS[(k/9)|0]:HONS[k-27];
const isHonor=k=>k>=27;
const cnt=arr=>{const c=new Array(34).fill(0);for(const k of arr)c[k]++;return c};

// ---- 向聽數（每花色分開計算後合併，附快取）----
const memo=new Map();
function groupOpts(a,honor){
  const key=(honor?'h':'s')+a.join('');
  let r=memo.get(key);if(r)return r;
  const res=new Set();const c=a.slice();const n=c.length;
  (function dfs(i,m,t){
    while(i<n&&!c[i])i++;
    if(i>=n){res.add(m*100+t);return}
    if(c[i]>=3){c[i]-=3;dfs(i,m+1,t);c[i]+=3}
    if(!honor&&i<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;dfs(i,m+1,t);c[i]++;c[i+1]++;c[i+2]++}
    if(c[i]>=2){c[i]-=2;dfs(i,m,t+1);c[i]+=2}
    if(!honor&&i<=7&&c[i+1]){c[i]--;c[i+1]--;dfs(i,m,t+1);c[i]++;c[i+1]++}
    if(!honor&&i<=6&&c[i+2]){c[i]--;c[i+2]--;dfs(i,m,t+1);c[i]++;c[i+2]++}
    c[i]--;dfs(i,m,t);c[i]++;
  })(0,0,0);
  let list=[...res].map(v=>[(v/100)|0,v%100]);
  list=list.filter(([m,t])=>!list.some(([m2,t2])=>(m2>=m&&t2>=t)&&(m2>m||t2>t)));
  memo.set(key,list);return list;
}
function noHead(c,need){
  const L=[groupOpts(c.slice(0,9)),groupOpts(c.slice(9,18)),groupOpts(c.slice(18,27)),groupOpts(c.slice(27),true)];
  let best=0;
  for(const a of L[0])for(const b of L[1])for(const d of L[2])for(const e of L[3]){
    const M=Math.min(a[0]+b[0]+d[0]+e[0],need),T=a[1]+b[1]+d[1]+e[1];
    const v=2*M+Math.min(T,need-M);if(v>best)best=v;
  }
  return 2*need-best;
}
function shanten(c,need){
  let s=noHead(c,need);
  for(let k=0;k<34;k++)if(c[k]>=2){c[k]-=2;const v=noHead(c,need)-1;c[k]+=2;if(v<s)s=v}
  return s;
}
const isWin=(c,need)=>c.reduce((a,b)=>a+b,0)===3*need+2&&shanten(c,need)===-1;
function waits(c,need){const w=[];for(let k=0;k<34;k++){if(c[k]>=4)continue;c[k]++;if(isWin(c,need))w.push(k);c[k]--}return w}

// ---- 拆解胡牌（台數用）----
function decomps(c){
  const out=[];
  for(let h=0;h<34;h++){if(c[h]<2)continue;c[h]-=2;
    (function rec(i,sets){
      while(i<34&&!c[i])i++;
      if(i>=34){out.push({head:h,sets:sets.slice()});return}
      if(c[i]>=3){c[i]-=3;sets.push({t:'tri',k:i});rec(i,sets);sets.pop();c[i]+=3}
      if(i<27&&i%9<=6&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;sets.push({t:'seq',k:i});rec(i,sets);sets.pop();c[i]++;c[i+1]++;c[i+2]++}
    })(0,[]);
    c[h]+=2}
  return out;
}

// ---- 台數 ----
// x: {hand(含胡的那張), melds, win, tsumo, seat(門風0-3), round(圈風0-3), waitN, rinshan, haitei, houtei, chankan, tenhou, chihou, opt}
function scoreHand(x){
  const c=cnt(x.hand);let best=null;
  for(const d of decomps(c)){
    const it=[];const add=(n,t)=>it.push([n,t]);
    const menq=x.melds.every(m=>m.t==='akan');
    if(x.tenhou)add('天胡',16);else if(x.chihou)add('地胡',16);
    else{
      if(menq&&x.tsumo){if(x.opt.mmzm3)add('門清一摸三',3);else{add('門清',1);add('自摸',1)}}
      else if(menq)add('門清',1);else if(x.tsumo)add('自摸',1);
    }
    const sets=d.sets.map(s=>({...s,open:false}));
    for(const m of x.melds)sets.push({t:m.t==='chi'?'seq':'tri',k:m.t==='chi'?Math.min(...m.tiles):m.tiles[0],open:m.t!=='akan',kong:m.t!=='chi'&&m.t!=='pon'});
    const tris=sets.filter(s=>s.t==='tri').map(s=>s.k);
    const windT=tris.filter(k=>k>=27&&k<=30).length,dragT=tris.filter(k=>k>=31).length;
    const hw=d.head>=27&&d.head<=30,hd=d.head>=31;
    if(windT===4)add('大四喜',16);else if(windT===3&&hw)add('小四喜',8);
    else{if(tris.includes(27+x.round))add('圈風 '+WINDS[x.round],1);if(tris.includes(27+x.seat))add('門風 '+WINDS[x.seat],1)}
    if(dragT===3)add('大三元',8);else if(dragT===2&&hd)add('小三元',4);
    else for(const k of tris)if(k>=31)add('三元牌 '+HONS[k-27],1);
    const all=x.hand.concat(...x.melds.map(m=>m.tiles));
    const suits=new Set(all.filter(k=>k<27).map(k=>(k/9)|0)),hon=all.some(isHonor);
    if(!suits.size)add('字一色',16);
    else if(suits.size===1)add(hon?'混一色':'清一色',hon?4:8);
    if(tris.length===5&&suits.size)add('碰碰胡',4);
    // 暗刻
    let an=0;
    for(const s of sets){if(s.t!=='tri'||s.open)continue;
      if(!x.tsumo&&s.k===x.win&&!d.sets.some(q=>q.t==='seq'&&x.win>=q.k&&x.win<=q.k+2)&&d.head!==x.win){continue}
      an++}
    if(an>=5)add('五暗刻',8);else if(an===4)add('四暗刻',5);else if(an===3)add('三暗刻',2);
    const allSeq=sets.every(s=>s.t==='seq');
    // 平胡要「兩面聽」：胡的那張在自己手上的順子頭或尾，且不是邊張。
    // 2344 胡 4 看成 23 聽、44 當眼，一樣是兩面聽；真的單吊（例如 2345 胡 5）順子頭尾對不上，自然不算
    const ryanmen=d.sets.some(q=>q.t==='seq'&&((x.win===q.k&&q.k%9!==6)||(x.win===q.k+2&&q.k%9!==0)));
    if(allSeq&&!hon&&!x.tsumo&&x.waitN>=2&&ryanmen)add('平胡',2);
    const qqr=x.melds.length===5&&x.melds.every(m=>m.t!=='akan')&&!x.tsumo;
    if(qqr)add('全求人',2);
    if(x.waitN===1&&!qqr)add('獨聽',1);
    if(x.rinshan)add('槓上開花',1);
    if(x.haitei&&x.tsumo)add('海底撈月',1);
    if(x.houtei&&!x.tsumo)add('河底撈魚',1);
    if(x.chankan)add('搶槓',1);
    const tai=it.reduce((a,b)=>a+b[1],0);
    if(!best||tai>best.tai)best={tai,items:it};
  }
  return best;
}

// ---- 電腦 ----
function unseen(H,i){
  const u=new Array(34).fill(4);
  for(const k of H.P[i].hand)u[k]--;
  for(const p of H.P){for(const k of p.discards)u[k]--;for(const m of p.melds)if(m.t!=='akan'||p===H.P[i])for(const k of m.tiles)u[k]--}
  return u.map(v=>Math.max(0,v));
}
function ukeire(c,need,s,u){let n=0;for(let k=0;k<34;k++){if(!u[k])continue;c[k]++;if(shanten(c,need)<s)n+=u[k];c[k]--}return n}
function bestDiscard(H,i){
  const P=H.P[i],c=cnt(P.hand),need=5-P.melds.length,u=unseen(H,i);
  const others=new Set();for(let j=0;j<4;j++)if(j!==i)for(const k of H.P[j].discards)others.add(k);
  let best=null;
  for(const k of new Set(P.hand)){
    c[k]--;const s=shanten(c,need);const uk=ukeire(c,need,s,u);c[k]++;
    // 孤張價值：字牌、邊張較先丟；別家丟過的牌較安全
    let iso=isHonor(k)?(c[k]===1?3:0):(k%9===0||k%9===8?1:0);
    if(others.has(k))iso+=1;
    const v=-s*10000+uk*10+iso;
    if(!best||v>best.v)best={k,v,s};
  }
  return best;
}
const valueHonor=(k,seat,round)=>k>=31||k===27+seat||k===27+round;
function aiClaim(H,i,tile,o){
  if(o.ron)return{type:'ron'};
  const P=H.P[i],c=cnt(P.hand),need=5-P.melds.length;
  const s0=shanten(c,need);
  const after=(rm)=>{const cc=c.slice();for(const k of rm)cc[k]--;let b=99;for(let k=0;k<34;k++)if(cc[k]){cc[k]--;b=Math.min(b,shanten(cc,need-1));cc[k]++}return b};
  if(o.mkan){const cc=c.slice();cc[tile]-=3;if(shanten(cc,need-1)<=s0)return{type:'mkan'}}
  if(o.pon){const a=after([tile,tile]);
    if(valueHonor(tile,H.seatWind(i),H.round)&&a<=s0)return{type:'pon'};
    if(a<s0&&(a<=1||s0>=3))return{type:'pon'}}
  for(const q of o.chi||[]){const rm=q.filter(k=>k!==tile);if(rm.length!==2)continue;const a=after(rm);if(a<s0&&(a<=1||s0>=3))return{type:'chi',seq:q}}
  return null;
}
function aiSelf(H,i,o){
  if(o.tsumo)return{type:'tsumo'};
  const P=H.P[i],c=cnt(P.hand),need=5-P.melds.length,s0=shanten(c,need);
  for(const g of o.kongs||[]){
    if(g.kind==='kakan')return{type:'kong',...g};
    const cc=c.slice();cc[g.k]-=4;let b=99;for(let k=0;k<34;k++)if(cc[k]){cc[k]--;b=Math.min(b,shanten(cc,need-1));cc[k]++}
    if(b<=s0)return{type:'kong',...g};
  }
  return{type:'discard',k:bestDiscard(H,i).k};
}

// ---- 一局 ----
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function chiOptions(hand,t){
  if(t>=27)return[];const c=cnt(hand),r=t%9,out=[];
  for(const st of[t-2,t-1,t]){const sr=st-(t-r);if(sr<0||sr>6)continue;const need=[st,st+1,st+2].filter(k=>k!==t);if(need.every(k=>c[k]))out.push([st,st+1,st+2])}
  return out;
}
function sortHand(h){h.sort((a,b)=>a-b)}
const RESERVE=16;
async function runHand(G,agents,ui){
  const wall=[];for(let k=0;k<34;k++)for(let n=0;n<4;n++)wall.push(k);shuffle(wall);
  const H={wall,reserve:RESERVE,round:G.round,dealer:G.dealer,P:[0,1,2,3].map(()=>({hand:[],melds:[],discards:[],taken:[],drew:0})),last:null,called:false,kongs:0};
  H.seatWind=i=>(i-H.dealer+4)%4;
  for(let r=0;r<16;r++)for(let i=0;i<4;i++)H.P[(H.dealer+i)%4].hand.push(wall.shift());
  H.P[H.dealer].hand.push(wall.shift());H.P[H.dealer].drew=1;
  if(typeof window!=='undefined'&&window.__mjRig)window.__mjRig(H);
  H.P.forEach(p=>sortHand(p.hand));
  ui.ev('start',H);
  let cur=H.dealer,mode='first',drawn=H.P[cur].hand[H.P[cur].hand.length-1];
  const finish=async(res)=>{res.H=H;await ui.ev('end',H,res);return res};
  const ctxFor=(i,win,tsumo,extra)=>{
    const P=H.P[i];const hand=tsumo?P.hand.slice():P.hand.concat(win);
    const before=cnt(hand);before[win]--;
    return{hand,melds:P.melds,win,tsumo,seat:H.seatWind(i),round:H.round,waitN:waits(before,5-P.melds.length).length,opt:G.opt,...extra};
  };
  const settle=(w,loser,x)=>{
    const sc=scoreHand(x);const dt=1+2*G.lian;const pay=[0,0,0,0];
    const payers=loser==null?[0,1,2,3].filter(j=>j!==w):[loser];
    for(const j of payers){const extraT=(w===H.dealer||j===H.dealer)?dt:0;const amt=G.opt.base+(sc.tai+extraT)*G.opt.per;pay[j]-=amt;pay[w]+=amt}
    return{type:'win',winner:w,loser,tsumo:loser==null,tile:x.win,tai:sc.tai,items:sc.items,dealerTai:dt,pay};
  };
  while(true){
    const P=H.P[cur];
    if(mode==='draw'||mode==='kong'){
      if(H.wall.length<=H.reserve)return finish({type:'draw',pay:[0,0,0,0]});
      drawn=mode==='kong'?H.wall.pop():H.wall.shift();P.hand.push(drawn);P.drew++;
      await ui.ev('draw',H,{i:cur,k:drawn,kong:mode==='kong'});
    }
    const free=mode!=='called';
    const need=5-P.melds.length;
    const canT=free&&isWin(cnt(P.hand),need);
    const kongs=[];
    if(free&&H.wall.length>H.reserve){const c=cnt(P.hand);for(let k=0;k<34;k++)if(c[k]===4)kongs.push({k,kind:'akan'});
      for(const m of P.melds)if(m.t==='pon'&&c[m.tiles[0]])kongs.push({k:m.tiles[0],kind:'kakan'})}
    const act=await agents[cur].self(H,cur,{tsumo:canT,kongs,drawn:free?drawn:null});
    if(act.type==='tsumo'){
      const x=ctxFor(cur,drawn,true,{rinshan:mode==='kong',haitei:H.wall.length<=H.reserve,tenhou:mode==='first'&&cur===H.dealer,chihou:!H.called&&cur!==H.dealer&&P.drew===1&&mode==='draw'});
      return finish(settle(cur,null,x));
    }
    if(act.type==='kong'){
      const k=act.k;
      if(act.kind==='akan'){P.hand=P.hand.filter(t=>t!==k);P.melds.push({t:'akan',tiles:[k,k,k,k]})}
      else{P.hand.splice(P.hand.indexOf(k),1);const m=P.melds.find(m=>m.t==='pon'&&m.tiles[0]===k);m.t='kakan';m.tiles.push(k);
        await ui.ev('call',H,{i:cur,type:'kakan',k});
        for(let d=1;d<4;d++){const j=(cur+d)%4;const Q=H.P[j];const c=cnt(Q.hand);c[k]++;
          if(isWin(c,5-Q.melds.length)){const a=await agents[j].claim(H,j,k,cur,{ron:true});
            if(a&&a.type==='ron'){m.t='pon';m.tiles.pop();return finish(settle(j,cur,ctxFor(j,k,false,{chankan:true})))}}}
      }
      if(act.kind==='akan')await ui.ev('call',H,{i:cur,type:'akan',k});
      H.reserve++;H.kongs++;mode='kong';continue;
    }
    // 打牌
    const k=act.k;P.hand.splice(P.hand.indexOf(k),1);sortHand(P.hand);P.discards.push(k);H.last={k,from:cur};
    await ui.ev('discard',H,{i:cur,k});
    const houtei=H.wall.length<=H.reserve;
    // 收集各家可做的動作
    const cands=[];
    for(let d=1;d<4;d++){const j=(cur+d)%4,Q=H.P[j],c=cnt(Q.hand);const o={};
      c[k]++;if(isWin(c,5-Q.melds.length))o.ron=true;c[k]--;
      if(!houtei){if(c[k]>=2)o.pon=true;if(c[k]===3)o.mkan=true;if(d===1){const ch=chiOptions(Q.hand,k);if(ch.length)o.chi=ch}}
      if(Object.keys(o).length)cands.push({j,d,o});}
    const prio=(type,d)=>type==='ron'?100-d:type==='pon'||type==='mkan'?50:type==='chi'?10:0;
    let win=null;
    for(const c of cands)if(agents[c.j].ai){const a=await agents[c.j].claim(H,c.j,k,cur,c.o);if(a){const p=prio(a.type,c.d);if(!win||p>win.p)win={...a,j:c.j,p}}}
    const hp=c=>c.o.ron?prio('ron',c.d):(c.o.pon||c.o.mkan)?50:c.o.chi?10:0;
    for(const c of cands.filter(c=>!agents[c.j].ai).sort((a,b)=>hp(b)-hp(a))){
      const floor=win?win.p:0,o={};
      if(c.o.ron&&prio('ron',c.d)>floor)o.ron=true;
      if(c.o.pon&&50>floor)o.pon=true;if(c.o.mkan&&50>floor)o.mkan=true;
      if(c.o.chi&&10>floor)o.chi=c.o.chi;
      if(Object.keys(o).length){const a=await agents[c.j].claim(H,c.j,k,cur,o);if(a)win={...a,j:c.j,p:prio(a.type,c.d)}}
    }
    if(win){
      const j=win.j,Q=H.P[j];
      if(win.type==='ron')return finish(settle(j,cur,ctxFor(j,k,false,{houtei})));
      P.discards.pop();P.taken.push(k);H.called=true;
      if(win.type==='chi'){const rm=win.seq.filter(t=>t!==k);for(const t of rm)Q.hand.splice(Q.hand.indexOf(t),1);Q.melds.push({t:'chi',tiles:win.seq.slice(),got:k,from:cur})}
      else{const n=win.type==='mkan'?3:2;for(let x=0;x<n;x++)Q.hand.splice(Q.hand.indexOf(k),1);Q.melds.push({t:win.type,tiles:new Array(n+1).fill(k),from:cur})}
      await ui.ev('call',H,{i:j,type:win.type,k,from:cur});
      cur=j;
      if(win.type==='mkan'){H.reserve++;H.kongs++;mode='kong'}else{mode='called';drawn=null}
      continue;
    }
    cur=(cur+1)%4;mode='draw';
  }
}
function nextState(G,res){
  if(res.type==='draw'||res.winner===G.dealer){G.lian++}
  else{G.dealer=(G.dealer+1)%4;G.lian=0;G.hand++;if(G.hand>=4){G.hand=0;G.round++}}
  G.handsPlayed++;
  G.over=G.round>=G.opt.rounds;
}
const AI={ai:true,self:async(H,i,o)=>aiSelf(H,i,o),claim:async(H,i,t,f,o)=>aiClaim(H,i,t,o)};
if(typeof module!=='undefined')module.exports={tName,cnt,shanten,isWin,waits,decomps,scoreHand,bestDiscard,aiClaim,aiSelf,runHand,nextState,AI,chiOptions,unseen,WINDS};
