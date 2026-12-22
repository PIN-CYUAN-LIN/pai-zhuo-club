// ===== 德州撲克 =====
(()=>{
const H=Hub;
// ---- 牌力 ----
const CAT=['高牌','一對','兩對','三條','順子','同花','葫蘆','鐵支','同花順'];
function eval5(cs){
  const rs=cs.map(c=>c.r).sort((a,b)=>b-a),fl=cs.every(c=>c.s===cs[0].s);
  const cnt={};for(const r of rs)cnt[r]=(cnt[r]||0)+1;
  const g=Object.entries(cnt).map(([r,n])=>[+r,n]).sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
  let st=0;const u=[...new Set(rs)];if(u.length===5){if(u[0]-u[4]===4)st=u[0];else if(u[0]===14&&u[1]===5)st=5}
  let cat,k;
  if(st&&fl){cat=8;k=[st]}else if(g[0][1]===4){cat=7;k=[g[0][0],g[1][0]]}else if(g[0][1]===3&&g[1][1]===2){cat=6;k=[g[0][0],g[1][0]]}
  else if(fl){cat=5;k=rs}else if(st){cat=4;k=[st]}else if(g[0][1]===3){cat=3;k=g.map(x=>x[0])}else if(g[0][1]===2&&g[1][1]===2){cat=2;k=g.map(x=>x[0])}
  else if(g[0][1]===2){cat=1;k=g.map(x=>x[0])}else{cat=0;k=rs}
  let s=cat;for(let i=0;i<5;i++)s=s*15+(k[i]||0);return s;
}
const C5=[];(function(){for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){const x=[];for(let i=0;i<7;i++)if(i!==a&&i!==b)x.push(i);C5.push(x)}})();
function best5(cs){let m=-1,bx=null;for(const x of C5){const v=eval5(x.map(i=>cs[i]));if(v>m){m=v;bx=x}}return bx?bx.map(i=>cs[i]):[]}
function best(cs){if(cs.length<5)return 0;if(cs.length===5)return eval5(cs);let m=0;
  const idx=cs.length===6?[0,1,2,3,4,5].map(o=>[0,1,2,3,4,5].filter(i=>i!==o)):C5;
  for(const x of idx){const v=eval5(x.map(i=>cs[i]));if(v>m)m=v}return m}
const catOf=v=>Math.floor(v/15**5);
function equity(hole,board,nOpp,sims=220){
  const used=new Set([...hole,...board].map(c=>c.r*4+c.s));const rest=[];for(let r=2;r<=14;r++)for(let s=0;s<4;s++)if(!used.has(r*4+s))rest.push({r,s});
  let win=0;
  for(let i=0;i<sims;i++){
    for(let j=rest.length-1;j>rest.length-1-(5-board.length+2*nOpp);j--){const x=Math.floor(Math.random()*(j+1));[rest[j],rest[x]]=[rest[x],rest[j]]}
    let p=rest.length-1;const bd=board.slice();while(bd.length<5)bd.push(rest[p--]);
    const me=best(hole.concat(bd));let lose=false,tie=0;
    for(let o=0;o<nOpp;o++){const v=best([rest[p--],rest[p--]].concat(bd));if(v>me){lose=true;break}if(v===me)tie++}
    if(!lose)win+=tie?1/(tie+1):1}
  return win/sims}

const css=`
.g-holdem .felt{--f1:#2b4f55;--f2:#1c3539;padding:10px 10px 12px}
.g-holdem .opps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.g-holdem .seat{background:rgba(0,0,0,.18);border-radius:12px;padding:6px;text-align:center;position:relative;min-height:112px}
.g-holdem .seat.on{box-shadow:0 0 0 2px var(--hi)}
.g-holdem .seat.out{opacity:.45}
.g-holdem .seat .n{font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.g-holdem .seat .s{font-size:12px;color:#cfe0dc;font-variant-numeric:tabular-nums}
.g-holdem .seat .hc{display:flex;justify-content:center;gap:2px;margin:4px 0;--cw:30px}
.g-holdem .tag{display:inline-block;font-size:11px;border-radius:6px;padding:0 6px;background:rgba(255,255,255,.14);margin-top:2px;white-space:nowrap}
.g-holdem .bet{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#f3e7c6;font-variant-numeric:tabular-nums}
.g-holdem .btnD{position:absolute;left:6px;top:6px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffaf0,#e6dcc6);color:#2b2622;font:900 11px/22px "Noto Sans TC";text-align:center;box-shadow:0 0 0 2px #b38a3e,0 2px 4px rgba(0,0,0,.45)}
.g-holdem .pc.hl{box-shadow:0 0 0 2.5px #e0b65a,0 0 12px rgba(224,182,90,.65)!important;transform:translateY(-4px)}
.g-holdem .hh{font-size:12px;color:#b9c9c4;margin-top:6px;line-height:1.6}.g-holdem .hh b{color:#e8dcc4;font-weight:600}
.g-holdem .otg{font-size:12px;padding:2px 8px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:transparent;color:#d7e4e0;margin-left:6px}
.g-holdem .nexth{display:flex;gap:8px;margin-top:10px}.g-holdem .nexth .btn{flex:1}
.g-holdem .board{display:flex;justify-content:center;gap:4px;margin:14px 0 6px;--cw:min(13.5vw,56px);min-height:calc(var(--cw)*1.4)}
.g-holdem .slot{width:var(--cw);height:calc(var(--cw)*1.4);border-radius:8px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18)}
.g-holdem .pot{text-align:center;font-size:14px;color:#e8dfc4}.g-holdem .pot b{font:900 22px "Noto Serif TC",serif;color:#f6eedf;font-variant-numeric:tabular-nums}
.g-holdem .me{display:flex;align-items:center;gap:10px;margin-top:10px;background:rgba(0,0,0,.16);border-radius:14px;padding:8px;position:relative}
.g-holdem .me.on{box-shadow:0 0 0 2px var(--hi)}
.g-holdem .me .hc{display:flex;gap:4px;--cw:min(16vw,62px)}
.g-holdem .me .info{flex:1;font-size:14px}.g-holdem .me .info b{font-size:18px;font-variant-numeric:tabular-nums}
.g-holdem .hn{font-size:13px;color:#e8dfc4}
.g-holdem .acts{display:grid;grid-template-columns:1fr 1.4fr 1.2fr;gap:8px;margin-top:10px}
.g-holdem .raise{margin-top:10px}
.g-holdem input[type=range]{width:100%;accent-color:var(--red);height:32px}
.g-holdem .pre{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:6px}
.g-holdem .pre button{min-height:40px;font-size:14px}
.g-holdem .log{font-size:13px;color:var(--mut);margin-top:10px;min-height:40px}
.g-holdem .win{box-shadow:0 0 0 2px #9fd39a!important}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
const BOTN=['阿德','小凱','Joy','老陳','佩佩','阿豪','Ken','小雨','大頭','Mia'];
const STAKES=[[10,20],[50,100],[200,400]];
let root,T=null,alive=false,tok=0;const UI={raise:null,res:null};
const never=()=>new Promise(()=>{});
function newBot(bb,used){const n=BOTN.filter(x=>!used.includes(x));return{name:n[Math.floor(Math.random()*n.length)]||'路人',stack:bb*100,bot:true,aggr:.6+Math.random()*.8,loose:Math.random()*.08,base:4000+Math.random()*6000}}
let ONL=null,NET=null;
function save(){if(ONL)return;if(T)H.store('holdem',{v2:1,sb:T.sb,bb:T.bb,btn:T.btn,seats:T.seats.map(p=>({name:p.name,stack:p.stack,bot:p.bot,aggr:p.aggr,loose:p.loose,base:p.base}))})}
function sitScreen(){
  const s=H.store('holdem');
  root.innerHTML=`<div class="felt" style="text-align:center;padding:24px 14px"><h2 style="font:900 26px 'Noto Serif TC',serif;margin:0 0 6px">入座</h2>
    <p style="color:#cfe0dc;margin:0 0 14px">四人桌（你 + 三家電腦），無限注。每人 100 個大盲上桌，每一手的輸贏直接進出你的籌碼。</p>
    <div class="row" style="justify-content:center">${STAKES.map(([a,b],i)=>`<button class="btn ${i===0?'b4':'b3'}" data-st="${i}">盲注 ${a}/${b}<br><small>桌上 ${H.fmt(b*100)}</small></button>`).join('')}</div></div>
    <p class="mut" style="font-size:13px">桌上籌碼輸光會自動補回 100 個大盲（輸掉的已經從你的籌碼扣過）。電腦輸光會換人上桌。</p><button class="btn b4" data-on style="margin-top:6px">連線對戰（配對或開房）</button>`;
  root.onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.on!=null){tok++;NET.open();return}if(!b||b.dataset.st==null)return;const [sb,bb]=STAKES[+b.dataset.st];if(!H.needChips(bb))return;
const used=[];const seats=[{name:'你',stack:bb*100,bot:false}];for(let i=0;i<3;i++){const n=newBot(bb,used);used.push(n.name);seats.push(n)}
    T={sb,bb,btn:Math.floor(Math.random()*4),seats};save();bindTable();play()};
}
function bindTable(){
  root.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
    if(a==='leave'){leave();return}
    if(a==='nleave'){NET.leave();return}
    if(a==='odds'){UI.odds=!UI.odds;try{localStorage.setItem('club.hOdds',UI.odds?'1':'0')}catch(e){}render();return}
    if(a==='next'){if(UI.next){clearInterval(UI.nextIv);const r=UI.next;UI.next=null;r()}return}
    if(!UI.res)return;
    if(a==='fold')done({t:'fold'});else if(a==='call')done({t:'call'});
    else if(a==='raise'){UI.raise=UI.raise==null?UI.minR:null;render()}
    else if(a==='go')done({t:'raise',to:UI.raise});
    else if(b.dataset.p){const v=b.dataset.p;const me=T.seats[0];const max=me.bet+me.stack;
      UI.raise=Math.min(max,Math.max(UI.minR,v==='min'?UI.minR:v==='all'?max:v[0]==='x'?Math.round(+v.slice(1)*T.bb):T.maxBet+Math.round((T.pot+T.seats.reduce((a,q)=>a+q.bet,0)+T.maxBet-me.bet)*(+v)/T.bb)*T.bb));render()}};
  root.oninput=e=>{if(e.target.id==='rg'){UI.raise=+e.target.value;const l=root.querySelector('#rgv');if(l)l.textContent=H.fmt(UI.raise);const g=root.querySelector('[data-a=go]');if(g)g.textContent=(UI.raise>=T.seats[0].bet+T.seats[0].stack?'全下 ':'加注到 ')+H.fmt(UI.raise)}};
}
// 手牌打到一半離開：已經下到桌上的注算輸，從籌碼扣掉
function settleOpenHand(){if(!T||ONL||!T._inHand)return;const net=T.seats[0].stack-T._start;T._inHand=false;if(net)H.wallet.add(net,'holdem','中途離桌');H.played&&H.played('holdem',net)}
function done(v){const r=UI.res;UI.res=null;UI.raise=null;r(v)}
function leave(){
  if(!T)return;const me=T.seats[0];
  settleOpenHand();H.toast('已離桌');T=null;H.store('holdem',null);tok++;UI.res=null;sitScreen();
}
function render(){
  if(!alive||!T)return;const t=T,me=t.seats[0];
  const seatHTML=i=>{const p=t.seats[i];const show=p.show&&p.hole;
    return `<div class="seat ${t.turn===i?'on':''} ${p.folded||p.out?'out':''} ${p.winner?'win':''}">${t.btn===i?'<span class="btnD">D</span>':''}
      <div class="n">${p.name}</div><div class="s">${H.fmt(p.stack)}</div>
      <div class="hc">${p.hole&&!p.out?(show?p.hole.map(c=>H.card(c,hl(c))).join(''):H.card(null)+H.card(null)):''}</div>
      ${p.bet?`<div class="bet"><span class="chipi"></span>${H.fmt(p.bet)}</div>`:''}
      <div>${p.label?`<span class="tag">${p.label}</span>`:''}${p.think?`<span class="thinking">思考中 ${H.tsec(p.think)} 秒</span>`:''}</div></div>`};
  const tc=UI.res?t.maxBet-me.bet:0;
  let acts='';
  if(UI.res){const canR=me.stack>tc;
    acts=`<div class="acts"><button class="btn b3" data-a="fold">棄牌</button><button class="btn b2" data-a="call">${tc?(tc>=me.stack?'全下跟 ':'跟注 ')+H.fmt(Math.min(tc,me.stack)):'過牌'}</button><button class="btn b1" data-a="raise" ${canR?'':'disabled'}>${t.maxBet?'加注':'下注'}</button></div>`;
    if(UI.raise!=null){const max=me.bet+me.stack;
      acts+=`<div class="raise panel"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${t.maxBet?'加注到':'下注'}</span><b id="rgv">${H.fmt(UI.raise)}</b></div>
        <input type="range" id="rg" min="${UI.minR}" max="${max}" step="${t.bb/2}" value="${UI.raise}">
        <div class="pre">${t.board.length?'<button class="b3" data-p=".33">⅓ 池</button><button class="b3" data-p=".5">½ 池</button><button class="b3" data-p=".75">¾ 池</button><button class="b3" data-p="1">1 池</button>':(t.maxBet<=t.bb?'<button class="b3" data-p="x2.5">2.5 BB</button><button class="b3" data-p="x3">3 BB</button>':'<button class="b3" data-p="min">最小</button><button class="b3" data-p="x'+(t.maxBet*3/t.bb)+'">3 倍</button>')}<button class="b3" data-p="all">全下</button></div>
        <button class="btn b1" data-a="go" style="width:100%;margin-top:8px">${UI.raise>=max?'全下 ':'加注到 '}${H.fmt(UI.raise)}</button></div>`}}
  const myHand=me.hole&&t.board.length>=3?CAT[catOf(best(me.hole.concat(t.board)))]:'';
  let odds='';
  if(me.hole&&!me.folded&&t.street){const opp=t.seats.filter((q,j)=>j&&!q.folded&&!q.out).length;
    if(opp){const key=t.board.length+'-'+opp+'-'+me.hole.map(c=>c.r*4+c.s).join('.');if(!t.eq||t.eq.key!==key)t.eq={key,v:equity(me.hole,t.board,opp,500)};
      const tc2=t.maxBet-me.bet,potAll=t.pot+t.seats.reduce((x,q)=>x+q.bet,0);
      odds=`勝率約 <b>${Math.round(t.eq.v*100)}%</b>（對 ${opp} 家）`;
      if(tc2>0){const need=tc2/(potAll+tc2);odds+=`　跟注需要 <b>${Math.round(need*100)}%</b>，${t.eq.v>=need?'<span style="color:#9fd39a">划算</span>':'<span style="color:#f0a99c">不划算</span>'}`}}}
  root.innerHTML=`<div class="felt"><div class="opps">${[1,2,3].map(seatHTML).join('')}</div>
    <div class="board">${[0,1,2,3,4].map(i=>t.board[i]?H.card(t.board[i],(t.board[i]._n?'deal ':'')+hl(t.board[i])):'<span class="slot"></span>').join('')}</div>
    <div class="ann ${t.ann&&Date.now()-t.ann.k<600?'pop':''}">${t.ann?`<b>${t.ann.who}</b> ${t.ann.what}`:''}</div>
    <div class="pot">底池 <b>${H.fmt(t.pot+t.seats.reduce((a,p)=>a+p.bet,0))}</b>　<span class="hn">${t.street||''}</span>${NET&&NET.on&&UI.res?NET.countdown():''}</div>
    <div class="me ${t.turn===0?'on':''} ${me.winner?'win':''}">${t.btn===0?'<span class="btnD" style="left:auto;right:8px">D</span>':''}<div class="hc">${me.hole?me.hole.map(c=>H.card(c,me.folded?'dim':hl(c))).join(''):''}</div>
      <div class="info"><div>你的籌碼</div><b>${H.fmt(me.stack)}</b>${me.bet?`　<span class="bet"><span class="chipi"></span>${H.fmt(me.bet)}</span>`:''}<div class="hn">${me.folded?'已棄牌':myHand}</div></div></div>
    ${odds?`<div class="ann" style="font-size:13px;color:#d7e4e0">${UI.odds?odds:''}<button class="otg" data-a="odds">${UI.odds?'隱藏勝率':'顯示勝率'}</button></div>`:''}
    <div class="bigban"></div></div>${acts}
    ${t.next?`<div class="nexth"><button class="btn b1" data-a="next">下一手</button></div>`:''}
    <div class="log">${t.log||''}${t.hist&&t.hist.length?`<div class="hh">${t.hist.slice(-8).map(h=>`<span style="opacity:.7">${h[0]}</span> <b>${H.esc(h[1])}</b> ${h[2]}`).join('　')}</div>`:''}</div>
    <div class="row" style="margin-top:8px">${NET&&NET.on?`<button class="b3" data-a="nleave">離開房間</button><span class="mut" style="font-size:13px;align-self:center">房號 <b>${H.esc(NET.code)}</b> · 盲注 ${t.sb}/${t.bb} · 每手輸贏直接進出籌碼${NET.seat<0?' · 觀戰中':''}</span>`:`<button class="b3" data-a="leave">離桌</button><span class="mut" style="font-size:13px;align-self:center">盲注 ${t.sb}/${t.bb}</span>`}</div>`;
  t.board.forEach(c=>delete c._n);
}
const spd=ms=>ms;
function hl(c){return T&&T.hl&&T.hl.includes(c.r*4+c.s)?'hl':''}
async function play(){
  const my=++tok;const live=()=>alive&&my===tok&&T;
  while(live()){
    const t=T,me=t.seats[0];
    if(me.stack<t.bb){me.stack=t.bb*100;t.log='桌上籌碼輸光，自動補回 100 個大盲';}
    if(H.wallet.get()<=0){t.log='籌碼用完了，右上角補籌碼再繼續';render();H.needChips(1);await new Promise(r=>{const iv=setInterval(()=>{if(!live()||H.wallet.get()>0){clearInterval(iv);r()}},500)});if(!live())return}
    // 換掉輸光的電腦
    for(let i=1;i<4;i++)if(t.seats[i].stack<t.bb){const n=newBot(t.bb,t.seats.map(p=>p.name));t.log=`${t.seats[i].name} 輸光離桌，${n.name} 坐下`;t.seats[i]=n}
    await hand(my);if(!live())return;
    t.btn=(t.btn+1)%4;save();
    await H.sleep(300);
  }
}
async function hand(my){
  const live=()=>alive&&my===tok&&T&&(!ONL||!ONL.N.dead(ONL.t));const t=T;const upd=()=>ONL?ONL.pub():render();
  const dk=H.deck();t.board=[];t.pot=0;t.street='翻牌前';t.ann=null;t.eq=null;t.hist=[];t.hl=null;t.next=false;
  for(const p of t.seats){Object.assign(p,{hole:[dk.pop(),dk.pop()],bet:0,folded:false,allin:false,show:false,label:'',winner:false,contrib:0,out:false,think:false})}
  const myStart=t.seats[0].stack;if(!ONL){t._start=myStart;t._inHand=true}
  const n=4,nx=i=>(i+1)%n;
  const post=(i,a)=>{const p=t.seats[i];const x=Math.min(a,p.stack);p.stack-=x;p.bet+=x;p.contrib+=x;if(!p.stack)p.allin=true};
  const sbI=nx(t.btn),bbI=nx(sbI);post(sbI,t.sb);post(bbI,t.bb);t.seats[sbI].label='小盲';t.seats[bbI].label='大盲';
  t.maxBet=t.bb;t.minRaise=t.bb;H.sfx('card');
  const active=()=>t.seats.filter(p=>!p.folded);
  const canAct=()=>t.seats.filter(p=>!p.folded&&!p.allin);
  async function round(start){
    let i=start;const acted=new Set();
    while(true){
      if(active().length===1)return;
      if(canAct().length===0)return;
      if(canAct().length===1&&acted.size>0&&canAct()[0].bet>=t.maxBet)return;
      const p=t.seats[i];
      if(!p.folded&&!p.allin){
        if(acted.has(i)&&p.bet===t.maxBet)return;
        t.turn=i;upd();
        let a;
        // 連線時看座位現在是誰：打到一半有人離開，馬上換電腦代打，不用每輪等到逾時
        if(ONL?ONL.N.isBot(i):p.bot){const tc0=t.maxBet-p.bet,pot0=t.pot+t.seats.reduce((x,q)=>x+q.bet,0);
          let f=tc0===0?(t.board.length?0.8:0.6):(tc0>pot0*0.5?1.6:1.15);if(t.board.length===5)f*=1.2;
          a=botAct(i);if(a.t==='fold'&&tc0>0)f*=0.45;const ff=!ONL&&t.seats[0].folded;
          p.think=Date.now();upd();await H.sleep(ff?H.thinkMs(900,f,500,1600):H.thinkMs(p.base||6500,f,a.t==='fold'?1500:3000,20000));if(!live())return;p.think=false}
        else if(ONL){upd();a=await ONL.ask(i);if(!live())return}
        else{UI.minR=Math.min(p.bet+p.stack,t.maxBet+t.minRaise);const pr=new Promise(r=>UI.res=r);upd();H.sfx('turn');a=await pr;if(!live())return}
        const tc=t.maxBet-p.bet;
        if(a.t==='fold'&&tc>0){p.folded=true;p.label='棄牌'}
        else if(a.t==='raise'&&p.stack>tc){let to=Math.min(a.to,p.bet+p.stack);if(to<t.maxBet+t.minRaise&&to<p.bet+p.stack)to=t.maxBet+t.minRaise;
          const add=to-p.bet;const inc=to-t.maxBet;post(i,add);if(inc>=t.minRaise)t.minRaise=inc;
          p.label=p.allin?'全下':(t.maxBet?'加注':'下注');if(to>t.maxBet){t.maxBet=to;if(inc>=t.minRaise)acted.clear()}H.sfx('chip')}
        else{if(tc>0){post(i,tc);p.label=p.allin?'全下':'跟注';H.sfx('chip')}else p.label='過牌'}
        const amt=p.bet?` ${H.fmt(p.bet)}`:'';t.ann={who:p.name,what:p.label+(['加注','下注','全下','跟注'].includes(p.label)?amt:''),k:Date.now()};
        (t.hist=t.hist||[]).push([t.street,p.name,t.ann.what]);if(t.hist.length>40)t.hist.shift();upd();
        acted.add(i);
      }
      i=nx(i);
    }
  }
  const collect=()=>{for(const p of t.seats){t.pot+=p.bet;p.bet=0}t.maxBet=0;t.minRaise=t.bb};
  await round(nx(bbI));if(!live())return;
  const streets=[['翻牌',3],['轉牌',1],['河牌',1]];
  for(const [nm,k] of streets){
    if(active().length<=1)break;
    collect();t.street=nm;for(const p of t.seats)if(!p.folded&&!p.allin)p.label='';
    for(let j=0;j<k;j++){const c=dk.pop();c._n=1;t.board.push(c)}H.sfx('card');t.turn=-1;upd();await H.sleep(500);if(!live())return;
    if(canAct().length>=2)await round(nx(t.btn));if(!live())return;
  }
  collect();t.turn=-1;
  // 補完公牌（全下時）
  if(active().length>1)while(t.board.length<5){const c=dk.pop();c._n=1;t.board.push(c);upd();await H.sleep(450)}
  // 分池
  const ps=t.seats;const results=[];
  if(active().length===1){const w=active()[0];w.stack+=t.pot;w.winner=true;results.push(`${w.name} 拿下 ${H.fmt(t.pot)}`)}
  else{
    for(const p of ps)if(!p.folded){p.show=true;p.val=best(p.hole.concat(t.board));p.label=CAT[catOf(p.val)]}
    {const top=Math.max(...ps.filter(p=>!p.folded).map(p=>p.val));const w=ps.find(p=>!p.folded&&p.val===top);t.hl=best5(w.hole.concat(t.board)).map(c=>c.r*4+c.s)}
    const levels=[...new Set(ps.filter(p=>!p.folded).map(p=>p.contrib))].sort((a,b)=>a-b);let prev=0;
    for(const L of levels){let amt=0;for(const p of ps)amt+=Math.max(0,Math.min(p.contrib,L)-prev);
      const el=ps.filter(p=>!p.folded&&p.contrib>=L);const top=Math.max(...el.map(p=>p.val));const ws=el.filter(p=>p.val===top);
      const share=Math.floor(amt/ws.length);const refund=el.length===1;ws.forEach((w,j)=>{w.stack+=share+(j===0?amt-share*ws.length:0);if(!refund)w.winner=true});
      if(amt)results.push(refund?`${ws[0].name} 拿回沒人跟的 ${H.fmt(amt)}`:`${ws.map(w=>w.name).join('、')}${levels.length>1?(prev?'（邊池）':'（主池）'):''} 以${CAT[catOf(top)]}拿 ${H.fmt(amt)}`);prev=L}
  }
  t.pot=0;t.log=results.join('；');t.street='';upd();
  if(ONL){await H.sleep(window.__netFast?150:2400);return}
  const me=ps[0],net=me.stack-myStart;t._inHand=false;if(net)H.wallet.add(net,'holdem',net>0?'贏':'輸');H.played&&H.played('holdem',net);
  if(net>0)H.banner(root,'你贏了',H.sgn(net),1500);if(net>0||!me.folded)H.result(net,t.bb*10,{big:net>=t.bb*40});
  save();
  if(me.folded&&!t.hl){await H.sleep(1300);return}
  t.next=true;render();
  await new Promise(r=>{UI.next=r;const until=Date.now()+7000*(H.pace||1);const iv=setInterval(()=>{if(!live()||Date.now()>until){clearInterval(iv);UI.next=null;r()}},250);UI.nextIv=iv});
  t.next=false;
}
function botAct(i){
  const t=T,p=t.seats[i],tc=t.maxBet-p.bet,opp=t.seats.filter(q=>!q.folded&&q!==p).length;
  const eq=equity(p.hole,t.board,Math.max(1,opp));const pot=t.pot+t.seats.reduce((a,q)=>a+q.bet,0);
  const odds=tc/(pot+tc||1),fair=1/(opp+1),r=Math.random();
  const strong=eq>fair+.22*p.aggr,good=eq>fair+.08;
  const size=f=>t.maxBet+Math.max(t.minRaise,Math.round(pot*f/t.bb)*t.bb);
  if(tc===0){if(strong&&r<.75)return{t:'raise',to:size(.5+.4*r)};if((good&&r<.35*p.aggr)||r<p.loose)return{t:'raise',to:size(.5)};return{t:'call'}}
  if(strong&&r<.45*p.aggr&&eq>.5)return{t:'raise',to:size(.7+.5*r)};
  if(eq>odds+.03||(tc<=t.bb&&eq>fair*.7))return{t:'call'};
  if(r<p.loose*.5)return{t:'call'};
  return{t:'fold'};
}
// ---------- 連線 ----------
const encC=cs=>(cs||[]).map(c=>String.fromCharCode(65+(c.r-2)*4+c.s)).join('');
const decC=x=>[...(x||'')].map(ch=>{const v=ch.charCodeAt(0)-65;return{r:Math.floor(v/4)+2,s:v%4}});
function netTable(){return H.netTable({game:'holdem',title:'德州撲克',seats:4,seatLabels:['1','2','3','4'],botNames:['電腦阿德','電腦小凱','電腦Joy','電腦老陳'],
  defaultOpt:{bb:20},optMax:{bb:400},lim:o=>({lose:1000*o.bb,win:3000*o.bb}),
  quit:(g,N)=>{const p=g.s[N.seat];return g.lv&&p&&!p.w?p.c||0:0},quitWhy:'這手已經下的注算輸',root:()=>root,
  optsHTML:(o,host)=>host?`<p class="mut" style="margin:0 0 6px;font-size:14px">盲注（每人 100 個大盲上桌，每手輸贏直接進出自己的籌碼）</p><div class="seg">${[20,100,400].map(b=>`<button data-b="${b}" class="${o.bb===b?'on':''}">${b/2}/${b}</button>`).join('')}</div>`:`<p class="mut" style="margin:0;font-size:14px">盲注 ${o.bb/2}/${o.bb}，每手輸贏直接進出自己的籌碼</p>`,
  optsBind:(el,N)=>{el.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;N.opt.bb=+b.dataset.b;N.publish()}},
  start:hostRun,render:netRender,back:()=>{ONL=null;T=null;UI.res=null;const s=H.store('holdem');if(s&&s.seats){T={...s,board:[],pot:0};T.seats.forEach(p=>{p.hole=null;p.bet=0});bindTable();play()}else sitScreen()}})}
async function hostRun(N,t){
  const bb=N.opt.bb;tok++;const my=tok;let thn=0,st0=null; // st0：這手開始前每家的籌碼，結算後清掉
  T={sb:bb/2,bb,btn:0,board:[],pot:0,seats:N.seats.map((s,i)=>({name:s.nm,stack:bb*100,aggr:.6+Math.random()*.8,loose:Math.random()*.08,base:4000+Math.random()*6000}))};
  const pub=()=>{const x=T;N.gs={lv:st0?1:0,sb:x.sb,bb:x.bb,btn:x.btn,turn:x.turn??-1,bd:encC(x.board),pot:x.pot,sr:x.street||'',mb:x.maxBet||0,mr:x.minRaise||x.bb,log:x.log||'',
    ann:x.ann?{who:x.ann.who,what:x.ann.what,k:x.ann.k}:null,
    s:x.seats.map((p,i)=>{if(p.think&&!p._tn)p._tn=++thn;if(!p.think)p._tn=0;return{n:p.name,c:st0?Math.max(0,st0[i]-p.stack):0,st:p.stack,b:p.bet||0,f:!!p.folded,a:!!p.allin,l:p.label||'',w:!!p.winner,sh:!!p.show,h:encC(p.hole),th:p._tn||0}})};N.publish()};
  const ask=i=>{const p=T.seats[i],tc=T.maxBet-p.bet,minR=Math.min(p.bet+p.stack,T.maxBet+T.minRaise);
    return N.ask(i,'act',{tc,minR,max:p.bet+p.stack},30000,v=>v&&['fold','call','raise'].includes(v.t)&&(v.t!=='raise'||Number.isFinite(v.to)),()=>({t:tc?'fold':'call'}))};
  ONL={N,t,pub,ask};
  while(alive&&!N.dead(t)&&my===tok){
    T.seats.forEach((p,i)=>{p.name=N.seats[i].nm;p.bot=N.isBot(i);if(p.stack<bb)p.stack=bb*100});
    st0=T.seats.map(p=>p.stack);
    await hand(my);if(!alive||N.dead(t)||my!==tok)return;
    N.res={id:++N.rid,pay:T.seats.map((p,i)=>p.stack-st0[i]),log:T.log};st0=null;pub();if(!await N.sleep(1800,t))return;
    T.btn=(T.btn+1)%4;
  }
}
function netRender(S,N){
  if(!alive)return;const g=S.gs;if(!g){root.innerHTML='<div class="panel">發牌中…</div>';return}
  if(N.isHost){ // 房主的畫面直接用牌局本身（房主坐 0 號位），不要覆蓋 T
    if(N.myTurn()){const pd=S.pd;if(!UI.res||UI.pid!==pd.id){UI.pid=pd.id;UI.raise=null;UI.minR=pd.p.minR;UI.res=v=>N.act(v);H.sfx('turn')}}else{UI.res=null;UI.raise=null}
    bindTable();render();const r=S.res;if(r&&N.resSeen!==r.id){N.resSeen=r.id;N.paySeen(r.id,r.pay[0],'德州連線');if(r.pay[0]>0){H.banner(root,'你贏了',H.sgn(r.pay[0]),1500);H.result(r.pay[0],(T&&T.bb||20)*10)}else if(r.pay[0]<0)H.result(r.pay[0],(T&&T.bb||20)*10)}
    return}
  const m=N.seat<0?0:N.seat,rot=j=>(m+j)%4,back=a=>a<0?a:(a-m+4)%4;
  N.th=N.th||{};
  const seats=[0,1,2,3].map(j=>{const p=g.s[rot(j)];if(p.th&&!N.th[p.th])N.th[p.th]=Date.now();
    return{name:j===0&&N.seat>=0?'你':p.n,stack:p.st,bet:p.b,folded:p.f,allin:p.a,label:p.l,winner:p.w,show:p.sh||(j===0&&N.seat>=0),hole:decC(p.h),think:p.th?N.th[p.th]:false,out:false}});
  const prevEq=T&&T.eq;
  T={sb:g.sb,bb:g.bb,btn:back(g.btn),turn:back(g.turn),board:decC(g.bd),pot:g.pot,street:g.sr,maxBet:g.mb,minRaise:g.mr,log:H.esc(g.log).replace(/(^|；)你/g,'$1你'),
    ann:g.ann?{who:H.esc(g.ann.who),what:g.ann.what,k:g.ann.k}:null,seats};
  if(N.seat<0)seats[0].hole=null;
  if(prevEq)T.eq=prevEq;
  if(N.myTurn()){const pd=S.pd;if(!UI.res||UI.pid!==pd.id){UI.pid=pd.id;UI.raise=null;UI.minR=pd.p.minR;UI.res=v=>N.act(v);H.sfx('turn');H.buzz(30)}}
  else{UI.res=null;UI.raise=null}
  if(!root.querySelector('.g-holdem .felt')&&!root.querySelector('.felt'))bindTable();
  bindTable();render();
  const r=S.res;if(r&&N.resSeen!==r.id){N.resSeen=r.id;const amt=N.seat>=0?r.pay[N.seat]:0;N.paySeen(r.id,amt,'德州連線');
    if(N.seat>=0){if(amt>0)H.banner(root,'你贏了',H.sgn(amt),1500);H.result(amt,(T&&T.bb||20)*10)}}
}

H.register({id:'holdem',name:'德州撲克',sub:'無限注，對電腦或開房',felt:['#2b4f55','#1c3539'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:3px;--cw:28px">${[{r:14,s:3},{r:13,s:3},{r:12,s:3},{r:11,s:3},{r:10,s:3}].map(c=>H.card(c)).join('')}</div>`,
  key(e){const k=e.key.toLowerCase(),c=s=>{const b=root.querySelector(s);if(b&&!b.disabled){b.click();return true}};
    if(k==='f')return c('[data-a=fold]');if(k==='c'||k===' ')return c('[data-a=call]')||c('[data-a=next]');if(k==='r')return c('[data-a=go]')||c('[data-a=raise]');if(k==='enter')return c('[data-a=go]')||c('[data-a=next]')},
  mount(el){root=el;alive=true;UI.res=null;UI.raise=null;UI.next=null;try{UI.odds=localStorage.getItem('club.hOdds')!=='0'}catch(e){UI.odds=true}ONL=null;NET=netTable();const s=H.store('holdem');
    // 舊版是買入制：把當時坐在桌上的籌碼退回錢包，之後改成每手結算
    if(s&&s.seats&&!s.v2){const back=s.seats[0].stack||0;if(back>0)H.wallet.add(back,'holdem','舊版桌上籌碼退回');s.v2=1;H.store('holdem',s)}
    if(s&&s.seats){T={...s,board:[],pot:0};T.seats.forEach(p=>{p.hole=null;p.bet=0});bindTable();play()}else sitScreen()},
  online(){tok++;NET.open()},
  unmount(){alive=false;tok++;
    if(NET&&NET.on){NET.leave(true);T=null;ONL=null}
    settleOpenHand();
    if(T){const me=T.seats[0];
      // 牌局中途離開：桌上已下的注算輸，剩下的籌碼保留在座位上（下次回來繼續）
      T.seats.forEach(p=>{p.bet=0});save()}
    UI.res=null;UI.raise=null}
});
if(typeof module!=='undefined')module.exports={eval5,best,equity,CAT,catOf};
})();
