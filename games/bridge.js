// ===== 橋牌（合約橋牌，你坐南，北家是電腦搭檔）=====
(()=>{
const H=Hub;
// 座位：0 南(你) 1 西 2 北(搭檔) 3 東；出牌順序 南→西→北→東
const SN=['南','西','北','東'],PN=['你','西家','北家（搭檔）','東家'];
const STR=['♣','♦','♥','♠','NT'],STRN=['梅花','方塊','紅心','黑桃','無王'];
const side=s=>s%2; // 0=南北 1=東西
// 連線時畫面會轉成「自己在下」，方位名稱和隊名要轉回真正的座位
const sn=v=>SN[(v+(B&&B.online?B.m:0))%4];
const TM=i=>((B&&B.online?B.m%2:0)+i)%2?'東西':'南北';
const bidIdx=(l,s)=>l*5+s, bL=b=>Math.floor(b/5), bS=b=>b%5;
const bidTxt=b=>typeof b==='number'?bL(b)+STR[bS(b)]:b==='P'?'Pass':b==='X'?'加倍':'再加倍';
// ---- 手牌評估 ----
const hcpOf=h=>h.reduce((a,c)=>a+(c.r>10?c.r-10:0),0);
const lens=h=>[0,1,2,3].map(s=>h.filter(c=>c.s===s).length);
const balanced=h=>{const l=lens(h);return l.every(x=>x>=2)&&l.filter(x=>x===2).length<=1};
const ptsOf=h=>hcpOf(h)+lens(h).reduce((a,x)=>a+Math.max(0,x-4),0);
// ---- 叫牌推論：某家叫過什麼代表什麼 ----
function infer(calls,p){
  const info={min:0,len:[0,0,0,0],nt:false};let partnerBid=false,oppBid=false,mine=0;
  for(const c of calls){
    if(c.seat===p&&typeof c.c==='number'){
      const l=bL(c.c),s=bS(c.c);mine++;
      if(mine===1){
        if(!partnerBid&&!oppBid){ // 開叫
          if(s===4){info.min=Math.max(info.min,l===1?15:l===2?20:25);info.nt=true}
          else if(l===1){info.min=12;info.len[s]=Math.max(info.len[s],s>=2?5:3)}
          else{info.min=6;info.len[s]=l===2?6:7}}
        else if(partnerBid){ // 回答
          const pb=calls.filter(x=>x.seat===(p+2)%4&&typeof x.c==='number');const ps=pb.length?bS(pb[0].c):-1;
          if(s===ps){info.min=l<=2?6:l===3?10:12;info.len[s]=Math.max(info.len[s],3)}
          else if(s===4){info.min=l===1?6:l===2?11:13;info.nt=true}
          else{info.min=l===1?6:10;info.len[s]=Math.max(info.len[s],l===1?4:5)}}
        else{ // 爭叫
          if(s===4){info.min=15;info.nt=true}else{info.min=8;info.len[s]=Math.max(info.len[s],5)}}
      }else{if(s<4)info.len[s]=Math.max(info.len[s],info.len[s]?info.len[s]+1:4);else info.nt=true}
    }
    if(c.seat===p&&c.c==='X'&&mine===0){info.min=Math.max(info.min,12);info.tox=true}
    if(typeof c.c==='number'){if(side(c.seat)===side(p)&&c.seat!==p)partnerBid=true;if(side(c.seat)!==side(p))oppBid=true}
  }
  // 搭檔支持了我的花色：在那個花色上記成有 3 張支持
  return info;
}
function auctionState(calls){
  let last=null,lastSeat=-1,dbl=0,lastNonPass=null;
  for(const c of calls){if(typeof c.c==='number'){last=c.c;lastSeat=c.seat;dbl=0}else if(c.c==='X')dbl=1;else if(c.c==='XX')dbl=2;if(c.c!=='P')lastNonPass=c}
  return{last,lastSeat,dbl,lastNonPass};
}
function legalCalls(calls,seat){
  const a=auctionState(calls);const out=['P'];
  if(a.last!=null&&side(a.lastSeat)!==side(seat)&&a.dbl===0)out.push('X');
  if(a.last!=null&&side(a.lastSeat)===side(seat)&&a.dbl===1)out.push('XX');
  return{calls:out,min:a.last==null?5:a.last+1};
}
function aiBid(calls,seat,hand){
  const A=auctionState(calls),min=A.last==null?5:A.last+1;
  const hcp=hcpOf(hand),L=lens(hand),bal=balanced(hand),pts=ptsOf(hand);
  const pt=(seat+2)%4,pi=infer(calls,pt);
  const myBids=calls.filter(c=>c.seat===seat&&typeof c.c==='number');
  const ptBids=calls.filter(c=>c.seat===pt&&typeof c.c==='number');
  const oppBids=calls.filter(c=>side(c.seat)!==side(seat)&&typeof c.c==='number');
  const ok=b=>b>=min&&b<=39?b:null;
  const cheapest=s=>{for(let l=1;l<=7;l++){const b=bidIdx(l,s);if(b>=min)return b}return null};
  const longest=()=>{let s=3;for(const x of[3,2,1,0])if(L[x]>L[s])s=x;return s};
  // 搭檔加倍（要求我叫）
  const ptX=calls.filter(c=>c.seat===pt&&c.c==='X').length&&!myBids.length&&!ptBids.length;
  if(ptX&&A.lastNonPass&&A.lastNonPass.seat!==seat&&side(A.lastSeat)!==side(seat)){
    const opS=bS(A.last);let best=-1;for(const s of[3,2,1,0])if(s!==opS&&(best<0||L[s]>L[best]))best=s;
    return cheapest(best)??'P';
  }
  // 開叫
  if(!myBids.length&&!ptBids.length&&!oppBids.length){
    if(bal&&hcp>=15&&hcp<=17)return ok(bidIdx(1,4))??'P';
    if(bal&&hcp>=20&&hcp<=21)return ok(bidIdx(2,4))??'P';
    if(pts>=13||hcp>=12){let s;if(L[3]>=5||L[2]>=5)s=L[3]>=L[2]?3:2;else s=L[1]>L[0]?1:L[0]>L[1]?0:(L[0]===3?0:1);return ok(bidIdx(1,s))??'P'}
    for(const s of[3,2,1,0])if(hcp>=5&&hcp<=10&&L[s]>=7)return ok(bidIdx(3,s))??'P';
    for(const s of[3,2,1])if(hcp>=5&&hcp<=10&&L[s]===6)return ok(bidIdx(2,s))??'P';
    return 'P';
  }
  // 回答搭檔開叫（第一次叫）
  if(!myBids.length&&ptBids.length===1&&calls.findIndex(c=>c.seat===pt&&typeof c.c==='number')<(calls.findIndex(c=>side(c.seat)!==side(seat)&&typeof c.c==='number')+1||999)){
    const pb=ptBids[0].c,ps=bS(pb),pl=bL(pb);
    if(ps===4&&pl===1){if(pts<8)return'P';for(const s of[3,2])if(L[s]>=6&&hcp>=10)return ok(bidIdx(4,s))??'P';if(hcp<=9)return ok(bidIdx(2,4))??'P';if(hcp<=17)return ok(bidIdx(3,4))??'P';return ok(bidIdx(6,4))??'P'}
    if(pl>=2&&ps<4){if(pts>=16&&L[ps]>=3)return ok(bidIdx(ps>=2?4:5,ps))??'P';return'P'}
    if(ps===4)return pts>=5&&pl===2?ok(bidIdx(3,4))??'P':'P';
    if(pts<6)return'P';
    const sup=(ps>=2&&L[ps]>=3)||(ps<2&&L[ps]>=5);
    if(sup){if(pts<=9)return ok(bidIdx(2,ps))??'P';if(pts<=12)return ok(bidIdx(3,ps))??'P';return ps>=2?ok(bidIdx(4,ps))??'P':(bal?ok(bidIdx(3,4)):ok(bidIdx(5,ps)))??'P'}
    for(const s of[3,2,1,0]){if(s===ps||L[s]<4)continue;const b=cheapest(s);if(b==null)continue;if(bL(b)===1)return b;if(bL(b)===2&&pts>=10&&L[s]>=5)return b}
    if(pts<=10)return ok(bidIdx(1,4))??'P';if(pts<=12)return ok(bidIdx(2,4))??'P';return ok(bidIdx(3,4))??'P';
  }
  // 爭叫（對方先開叫、我方還沒叫）
  if(!myBids.length&&!ptBids.length&&oppBids.length){
    const opS=bS(oppBids[0].c);
    if(bal&&hcp>=15&&hcp<=18&&L[opS<4?opS:0]>=2&&ok(bidIdx(1,4)))return bidIdx(1,4);
    let s=longest();
    if(L[s]>=5&&hcp>=8&&hcp<=17){const b=cheapest(s);if(b!=null&&(bL(b)===1||(bL(b)===2&&hcp>=10)))return b}
    if(hcp>=12&&opS<4&&L[opS]<=2&&[0,1,2,3].every(x=>x===opS||L[x]>=3)&&legalCalls(calls,seat).calls.includes('X')&&oppBids.length===1)return'X';
    return'P';
  }
  // 之後：估合約
  const comb=pts+pi.min;
  let strain=-1;
  for(const s of[3,2,1,0]){const tot=L[s]+pi.len[s];if(tot>=8){strain=s;break}}
  if(strain<0){if(bal||pi.nt||comb>=25)strain=4;else{const s=longest();strain=L[s]>=6?s:4}}
  let lvl;
  if(strain===4)lvl=comb>=37?7:comb>=33?6:comb>=25?3:comb>=23?2:1;
  else lvl=comb>=37?7:comb>=33?6:comb>=26?(strain>=2?4:(comb>=29?5:3)):comb>=23?3:2;
  if(strain<2&&lvl===5&&comb<29){strain=4;lvl=3}
  const want=bidIdx(lvl,strain);
  if(A.last!=null&&side(A.lastSeat)===side(seat)&&A.last>=want)return'P';
  if(want>=min)return want;
  // 對方叫得比我們目標高：有配合就在目標階內往上一階競叫，否則可能加倍
  if(A.last!=null&&side(A.lastSeat)!==side(seat)){
    const b=cheapest(strain);if(b!=null&&bL(b)<=lvl&&strain<4)return b;
    if(bL(A.last)>=3&&comb>=24&&A.dbl===0&&(bS(A.last)===4||L[bS(A.last)]>=3))return'X';
  }
  return'P';
}
// ---- 打牌 ----
const legalPlays=(hand,trick)=>{if(!trick.length)return hand;const ls=trick[0].c.s;const f=hand.filter(c=>c.s===ls);return f.length?f:hand};
function winner(trick,trump){let w=trick[0];for(const t of trick.slice(1)){const a=t.c,b=w.c;if(a.s===b.s?a.r>b.r:a.s===trump)w=t}return w.seat}
function aiCard(B,seat){
  const hand=B.hands[seat],tr=B.trick,trump=B.trump,L=legalPlays(hand,tr);
  if(L.length===1)return L[0];
  const played=B.played,partner=(seat+2)%4;
  const isMaster=c=>{for(let r=c.r+1;r<=14;r++){if(!played.some(x=>x.s===c.s&&x.r===r)&&!hand.some(x=>x.s===c.s&&x.r===r))return false}return true};
  const low=a=>a.slice().sort((x,y)=>(x.s===trump)-(y.s===trump)||x.r-y.r)[0];
  const high=a=>a.slice().sort((x,y)=>y.r-x.r)[0];
  const decl=B.declarer,isDeclSide=side(seat)===side(decl);
  if(!tr.length){ // 領牌
    if(isDeclSide&&trump>=0){const outT=13-played.filter(c=>c.s===trump).length-hand.filter(c=>c.s===trump).length-B.hands[partner].filter(c=>c.s===trump).length;
      const myT=hand.filter(c=>c.s===trump);if(outT>0&&myT.length){const m=myT.find(isMaster);return m||high(myT)}}
    const masters=L.filter(c=>isMaster(c)&&c.s!==trump);if(masters.length&&(isDeclSide||B.tricksDone>0))return masters[0];
    // 防守：領搭檔叫過的花色，否則最長花色
    const ls=lens(hand);let best=-1;
    const pb=B.calls.filter(c=>c.seat===partner&&typeof c.c==='number'&&bS(c.c)<4).map(c=>bS(c.c));
    for(const s of pb)if(ls[s]&&s!==trump){best=s;break}
    if(best<0)for(const s of[3,2,1,0])if(s!==trump&&ls[s]&&(best<0||ls[s]>ls[best]))best=s;
    if(best<0)return low(L);
    const cs=hand.filter(c=>c.s===best).sort((a,b)=>b.r-a.r);
    if(cs.length>=2&&cs[0].r-cs[1].r===1&&cs[0].r>=11)return cs[0];
    return cs.length>=4?cs[3]:cs[cs.length-1];
  }
  const curW=winner(tr,trump),curC=tr.find(t=>t.seat===curW).c;
  const beat=c=>c.s===curC.s?c.r>curC.r:(c.s===trump&&curC.s!==trump);
  const partnerWinning=curW===partner&&(tr.length===3||isMaster(curC)||curC.r>=13);
  if(partnerWinning)return low(L);
  const winners=L.filter(beat);
  if(!winners.length)return low(L);
  if(tr.length===1&&winners.every(c=>!isMaster(c))&&L[0].s===tr[0].c.s)return low(L); // 二家小
  return winners.sort((a,b)=>(a.s===trump)-(b.s===trump)||a.r-b.r)[0];
}
// ---- 計分 ----
const VULS=[[0,0],[1,0],[0,1],[1,1],[1,0],[0,1],[1,1],[0,0],[0,1],[1,1],[0,0],[1,0],[1,1],[0,0],[1,0],[0,1]]; // [南北,東西]
function score(level,strain,dbl,vul,tricks){
  const need=level+6,m=dbl===2?4:dbl===1?2:1;
  if(tricks>=need){
    const per=strain<2?20:30;let cp=(strain===4?40+30*(level-1):per*level)*m;
    let s=cp+(cp>=100?(vul?500:300):50);
    if(level===6)s+=vul?750:500;if(level===7)s+=vul?1500:1000;
    if(dbl)s+=dbl===2?100:50;
    const over=tricks-need;s+=over*(dbl?(vul?200:100)*(dbl===2?2:1):per);
    return s;
  }
  const u=need-tricks;let s=0;
  if(!dbl)s=u*(vul?100:50);
  else{for(let i=1;i<=u;i++)s+=vul?(i===1?200:300):(i===1?100:i<=3?200:300);if(dbl===2)s*=2}
  return -s;
}
// ---- 狀態與介面 ----
let root,B=null,alive=false,tok=0;
const cfg=()=>H.store('bridge')||{board:1,rate:1};
const css=`
.g-bridge .felt{--f1:#5a4632;--f2:#3c2e21;padding:10px}
.g-bridge .info{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#e6dac4;flex-wrap:wrap}
.g-bridge .info b{color:#fbf3e3}
.g-bridge .vul{color:#f0a99c}
.g-bridge .auc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px 6px;text-align:center;margin-top:10px;font-size:15px;background:rgba(0,0,0,.16);border-radius:12px;padding:8px}
.g-bridge .auc .h{font-size:12px;color:#d9ccb5}
.g-bridge .auc>span:nth-child(8n+5),.g-bridge .auc>span:nth-child(8n+6),.g-bridge .auc>span:nth-child(8n+7),.g-bridge .auc>span:nth-child(8n+8){background:rgba(255,255,255,.05)}
.g-bridge .auc .nw{outline:1.5px solid #e0b65a;border-radius:6px;background:rgba(224,182,90,.18)}
.g-bridge .hand.act{border-radius:12px;box-shadow:0 0 0 1.5px rgba(224,182,90,.7),0 0 18px rgba(224,182,90,.3);padding-bottom:4px}
.g-bridge .hand .pc.pk{transform:translateY(-12px);box-shadow:0 0 0 2.5px #e0b65a!important}
.g-bridge .cfm{width:100%;margin-top:8px}
.g-bridge .lt{display:flex;justify-content:center;gap:6px;--cw:52px;margin:8px 0}.g-bridge .lt div{text-align:center;font-size:12px}
.g-bridge .auc .r{color:#f0a99c}
.g-bridge .bb{margin-top:10px}
.g-bridge .lv{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.g-bridge .sts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin-top:6px}
.g-bridge .lv button,.g-bridge .sts button{min-height:44px;padding:0;background:var(--bg);border:1px solid var(--line);font-weight:700;font-size:17px}
.g-bridge .lv button.on{background:#2f4c45;color:#eef3ee}
.g-bridge .sts .rd{color:var(--red)}
.g-bridge .calls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:6px}
.g-bridge .hand{display:flex;justify-content:center;--cw:min(calc((100vw - 64px)/7.9),58px);padding-top:14px}
.g-bridge .hand .pc{margin-left:calc(var(--cw)*-.5)}
.g-bridge .hand .pc:first-child{margin-left:0}
.g-bridge .hand .pc.ok{cursor:pointer}
.g-bridge .hand.act .pc:not(.ok){filter:brightness(.7)}
.g-bridge .hand .gp{margin-left:calc(var(--cw)*-.36)!important}
.g-bridge .lbl{font-size:12px;color:#e6dac4;text-align:center;margin-top:4px}
.g-bridge .lbl.on{color:var(--hi);font-weight:700}
.g-bridge .mid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:6px;align-items:center;margin:8px 0}
.g-bridge .tk{display:grid;grid-template-columns:repeat(3,calc(var(--cw)*1.1));grid-template-rows:repeat(3,calc(var(--cw)*1.05));--cw:min(10vw,40px);place-items:center}
.g-bridge .tk>div{display:grid;place-items:center;height:100%}
.g-bridge .side{font-size:13px;color:#e6dac4;text-align:center}
.g-bridge .dm{font-size:14px;color:#fbf3e3;text-align:left;line-height:1.55;background:rgba(0,0,0,.16);border-radius:10px;padding:4px 6px}
.g-bridge .dm .r,.g-bridge .hinfo .r{color:#f0a99c}
.g-bridge .hinfo b{color:#fbf3e3}`;
{const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
function sortHand(h){return h.slice().sort((a,b)=>{const o=[3,2,0,1];return o.indexOf(a.s)-o.indexOf(b.s)||b.r-a.r})}
function newBoard(){
  const c=cfg();const n=c.board;const d=H.deck();const hands=[[],[],[],[]];d.forEach((x,i)=>hands[i%4].push(x));
  const dealer=[2,3,0,1][(n-1)%4];const v=VULS[(n-1)%16];
  B={n,hands,dealer,vul:v,calls:[],phase:'bid',turn:dealer,lvl:null,trick:[],played:[],tricks:[0,0],tricksDone:0,trump:-1,last:null,msg:'',rate:c.rate};
  run();
}
let NET=null;
const humanSeats=()=>B.online?(B.phase==='play'&&B.declarer===0?[0,2]:[0]):(B.phase==='play'&&side(B.declarer)===0?[0,2]:[0]);
const visible=s=>s===0||(B.phase==='play'&&(s===B.dummy&&B.tricksDone+B.trick.length>0||humanSeats().includes(s)))||B.phase==='done';
async function run(){
  const my=++tok;const live=()=>alive&&my===tok;render();
  while(live()&&B.phase==='bid'){
    const s=B.turn;
    if(s===0){await new Promise(r=>B.wait=r);B.wait=null;if(!live())return}
    else{const c=aiBid(B.calls,s,B.hands[s]);B.think={s,t0:Date.now()};render();await H.sleep(H.thinkMs([0,4500,5500,5000][s],c==='P'?0.75:1.25,3000,12000));if(!live())return;B.think=null;doCall(s,c)}
  }
  while(live()&&B.phase==='play'){
    const s=B.turn;
    if(humanSeats().includes(s)){const L=legalPlays(B.hands[s],B.trick);
      if(L.length===1&&B.trick.length){render();await H.sleep(800);if(!live())return;playCard(s,L[0])}
      else{B.pick=null;render();H.sfx('turn');await new Promise(r=>B.wait=r);B.wait=null;if(!live())return}}
    else{const c=aiCard(B,s);const n=legalPlays(B.hands[s],B.trick).length;B.think={s,t0:Date.now()};render();await H.sleep((n===1?700+Math.random()*700:H.thinkMs([0,4000,4500,4200][s],B.trick.length===0?1.3:1,2500,10000)));if(!live())return;B.think=null;playCard(s,c)}
    if(B.trick.length===4){render();await H.sleep(900);if(!live())return;closeTrick()}
  }
  render();
}
function doCall(s,c){
  B.calls.push({seat:s,c});H.sfx(c==='P'?'turn':'chip');
  const n=B.calls.length,A=auctionState(B.calls);
  const passesTail=()=>{let k=0;for(let i=n-1;i>=0&&B.calls[i].c==='P';i--)k++;return k};
  if(A.last==null&&n===4){B.msg='四家都 Pass，重新發牌';render();{const my=tok;setTimeout(()=>{if(alive&&my===tok&&!(NET&&NET.on)){const c=cfg();c.board++;H.store('bridge',c);newBoard()}},1300)}B.phase='redeal';return}
  if(A.last!=null&&passesTail()===3){
    const st=bS(A.last),sd=side(A.lastSeat);const decl=B.calls.find(x=>typeof x.c==='number'&&bS(x.c)===st&&side(x.seat)===sd).seat;
    Object.assign(B,{phase:'play',contract:A.last,dbl:A.dbl,declarer:decl,dummy:(decl+2)%4,trump:st<4?st:-1,turn:(decl+1)%4});
    H.banner(root,bidTxt(A.last)+(A.dbl===2?' XX':A.dbl?' X':''),`${SN[decl]}家主打`,1300);render();return}
  B.turn=(s+1)%4;render();
}
function playCard(s,c){B.hands[s]=B.hands[s].filter(x=>!(x.r===c.r&&x.s===c.s));B.trick.push({seat:s,c});B.played.push(c);B.turn=(s+1)%4;H.sfx('card');render()}
function closeTrick(){
  const w=winner(B.trick,B.trump);B.tricks[side(w)]++;B.tricksDone++;B.last=B.trick;B.trick=[];B.turn=w;
  if(B.tricksDone===13)finish();else render();
}
function finish(){
  B.phase='done';const decl=B.declarer,ds=side(decl);const lv=bL(B.contract),st=bS(B.contract);
  const tk=B.tricks[ds],sc=score(lv,st,B.dbl,B.vul[ds],tk),ns=ds===0?sc:-sc;
  const chips=Math.round(ns*B.rate);if(chips)H.wallet.add(chips,'bridge',`第 ${B.n} 副`);H.played&&H.played('bridge',chips);
  const need=lv+6,res=tk>=need?(tk===need?'剛好做成':`超 ${tk-need} 墩`):`倒 ${need-tk} 墩`;
  const c=cfg();c.board=B.n+1;H.store('bridge',c);
  render();H.result(Math.round(ns*B.rate),Math.max(10,Math.round(300*B.rate)));
  H.modal(`<h3>${bidTxt(B.contract)}${B.dbl===2?' 再加倍':B.dbl?' 加倍':''} ${res}</h3><p class="mut" style="margin:0">${SN[decl]}家主打 · 拿 ${tk} 墩（需要 ${need}）· ${B.vul[ds]?'有身價':'無身價'}</p>
    <table class="mj-rows"><tr><td>南北得分</td><td class="${ns>0?'pos':ns<0?'neg':''}">${H.sgn(ns)}</td></tr><tr><td>換成籌碼（×${B.rate}）</td><td class="${chips>0?'pos':chips<0?'neg':''}">${H.sgn(chips)}</td></tr></table>
    <div class="btnrow"><button class="btn b2 full" id="brN">下一副</button></div>`,b=>{if(b.id==='brN'){H.closeModal();newBoard()}}).dataset.lock=1;
}
function handHTML(s,clickable){
  const h=sortHand(B.hands[s]);const L=clickable?legalPlays(B.hands[s],B.trick):[];
  let prev=-1;return `<div class="hand ${clickable?'act':''}">${h.map(c=>{const ok=L.some(x=>x.r===c.r&&x.s===c.s);const gap=prev>=0&&prev!==c.s;prev=c.s;
    return H.card(c,(ok?'ok ':'')+(gap?'gp ':'')+(clickable&&B.pick===s+'.'+c.r+'.'+c.s?'pk':'')).replace('<span class="pc',`<span data-seat="${s}" data-r="${c.r}" data-s="${c.s}" class="pc`)}).join('')}</div>`}
function dmHTML(s){return `<div class="dm">${[3,2,1,0].map(su=>`<div class="${su===1||su===2?'r':''}">${STR[su]} ${B.hands[s].filter(c=>c.s===su).sort((a,b)=>b.r-a.r).map(c=>H.rName(c.r)).join(' ')||'—'}</div>`).join('')}</div>`}
function trackHTML(){if(B.phase!=='play')return '';
  const ds=side(B.declarer),need=bL(B.contract)+6,mine=ds===0;
  const goal=mine?`${TM(0)}還要 <b>${Math.max(0,need-B.tricks[0])}</b> 墩`:`要打倒合約，${TM(0)}還要 <b>${Math.max(0,14-need-B.tricks[0])}</b> 墩`;
  const seen=c=>B.played.some(x=>x.r===c.r&&x.s===c.s)||B.hands[0].some(x=>x.r===c.r&&x.s===c.s)||(visible(B.dummy)&&B.hands[B.dummy].some(x=>x.r===c.r&&x.s===c.s))||(humanSeats().includes(2)&&B.hands[2].some(x=>x.r===c.r&&x.s===c.s));
  const out=[3,2,1,0].map(su=>{const r=[14,13,12,11].filter(r=>!seen({r,s:su})).map(H.rName).join('');return r?`<span class="${su===1||su===2?'r':''}">${STR[su]}${r}</span>`:''}).filter(Boolean).join(' ');
  return `<div class="hinfo" style="color:#e6dac4;text-align:center;margin-top:6px;font-size:13px">${goal}${out?`　看不到的大牌：${out}`:''}</div>`}
function explain(i){const c=B.calls[i];const who=c.seat===0?'你':sn(c.seat);
  if(c.c==='P')return `${who} Pass`;if(c.c==='X')return `${who} 加倍${infer(B.calls.slice(0,i+1),c.seat).tox?'：要搭檔叫牌（約 12 點以上、對方花色短）':'：認為對方做不成'}`;if(c.c==='XX')return `${who} 再加倍`;
  const f=infer(B.calls.slice(0,i+1),c.seat);const L=f.len.map((l,s)=>l?`${STR[s]} ${l} 張以上`:'').filter(Boolean);
  return `${who} ${bidTxt(c.c)}：${f.min?`約 ${f.min} 點以上`:''}${f.nt?'、牌型平均':''}${L.length?'、'+L.join('、'):''}`}
function render(){
  if(!alive||!B)return;
  const ct=B.contract!=null?`<b>${bidTxt(B.contract)}${B.dbl===2?' XX':B.dbl?' X':''}</b> ${sn(B.declarer)}家主打`:'叫牌中';
  const info=`<div class="info"><span>第 <b>${B.n}</b> 副 · 發牌 ${sn(B.dealer)} · <span class="${B.vul[0]?'vul':''}">${TM(0)}${B.vul[0]?'有':'無'}身價</span>／<span class="${B.vul[1]?'vul':''}">${TM(1)}${B.vul[1]?'有':'無'}身價</span></span><span>${ct}${B.phase!=='bid'?` · ${TM(0)} ${B.tricks[0]} 墩 · ${TM(1)} ${B.tricks[1]} 墩`:''}</span></div>`;
  let body='',below='';
  if(B.phase==='bid'||B.phase==='redeal'){
    const order=[1,2,3,0];const rows=[];let row=new Array(4).fill('');let col=order.indexOf(B.dealer);
    for(let i=0;i<col;i++)row[i]='';
    for(const [ci,c] of B.calls.entries()){row[col]=`<span class="${typeof c.c==='number'&&(bS(c.c)===1||bS(c.c)===2)?'r':''} ${ci===B.calls.length-1?'nw':''}">${bidTxt(c.c)}</span>`;col++;if(col===4){rows.push(row);row=new Array(4).fill('');col=0}}
    if(B.phase==='bid'){row[col]=B.turn===0?'<b>?</b>':(B.think?`<span class="thinking">${H.tsec(B.think.t0)}s</span>`:'…');}rows.push(row);
    body=`${info}<div class="auc">${[sn(1),sn(2),sn(3),sn(0)+'（你）'].map(x=>`<span class="h">${x}</span>`).join('')}${rows.map(r=>r.map(x=>`<span>${x||''}</span>`).join('')).join('')}</div>
      <div class="hinfo" style="color:#e6dac4;margin-top:6px;font-size:13px">${B.calls.slice(-3).map((c,k,a)=>explain(B.calls.length-a.length+k)).filter(x=>!x.endsWith('Pass')).join('<br>')}</div>
      <div class="lbl">${B.msg||`你的牌力：${hcpOf(B.hands[0])} 大牌點 · ${lens(B.hands[0]).map((l,i)=>STR[i]+l).reverse().join(' ')}`}</div>${handHTML(0,false)}`;
    if(B.turn===0&&B.phase==='bid'&&(!B.online||B.myAct)){const lc=legalCalls(B.calls,0);const lv=B.lvl;
      below=`<div class="panel bb"><div class="lv">${[1,2,3,4,5,6,7].map(l=>`<button data-lv="${l}" class="${lv===l?'on':''}" ${bidIdx(l,4)<lc.min?'disabled':''}>${l}</button>`).join('')}</div>
        <div class="sts">${[0,1,2,3,4].map(s=>`<button data-st="${s}" class="${s===1||s===2?'rd':''}" ${!lv||bidIdx(lv,s)<lc.min?'disabled':''}>${lv?lv:''}${STR[s]}</button>`).join('')}</div>
        ${B.pend!=null?`<button class="btn b1 cfm" data-cfm="1">確認叫 ${bidTxt(B.pend)}</button>`:''}
        <div class="calls"><button class="btn b3" data-call="P">Pass</button><button class="btn b1" data-call="X" ${lc.calls.includes('X')?'':'disabled'}>加倍</button><button class="btn b1" data-call="XX" ${lc.calls.includes('XX')?'':'disabled'}>再加倍</button></div>
        <div class="row" style="margin-top:8px"><button class="b3" data-a="sug">建議叫品</button><span class="mut" id="sugT" style="align-self:center;font-size:14px"></span>${B.online&&NET&&NET.on?NET.countdown():''}</div></div>`}
  }else{
    const hs=humanSeats();const myTurn=(B.online?B.myAct:hs.includes(B.turn))&&B.phase==='play'&&B.trick.length<4;
    const tkc=s=>{const t=B.trick.find(x=>x.seat===s);return `<div style="grid-area:${{2:'1/2',1:'2/1',3:'2/3',0:'3/2'}[s]}">${t?H.card(t.c,'deal'):''}</div>`};
    const lab=s=>`<div class="lbl ${B.turn===s&&B.phase==='play'?'on':''}">${B.think&&B.think.s===s?`<span class="thinking">思考中 ${H.tsec(B.think.t0)} 秒</span> `:''}${sn(s)}${s===0?'（你）':s===2?'（搭檔）':''}${s===B.declarer?' · 莊家':s===B.dummy?' · 夢家':''}</div>`;
    const sideHTML=s=>visible(s)&&s!==0&&s!==2?dmHTML(s):`<div class="side">${B.hands[s].length} 張</div>`;
    body=`${info}${lab(2)}${visible(2)?handHTML(2,myTurn&&B.turn===2):`<div class="side" style="margin-top:6px">${B.hands[2].length} 張</div>`}
      <div class="mid"><div>${lab(1)}${sideHTML(1)}</div><div class="tk">${[[2,'n'],[1,'w'],[3,'e'],[0,'s']].map(([q,c])=>`<span class="cmp ${c} ${B.vul[side(q)]?'v':''}">${sn(q)}${B.vul[side(q)]?' 有身價':''}</span>`).join('')}${tkc(2)}${tkc(1)}${tkc(3)}${tkc(0)}</div><div>${lab(3)}${sideHTML(3)}</div></div>
      ${handHTML(0,myTurn&&B.turn===0)}${lab(0)}${trackHTML()}`;
    if(myTurn)below=`<p class="mut" style="text-align:center;margin:8px 0 0">${B.turn===2?'輪到北家（你幫搭檔出）':'輪到你出牌'}${B.trick.length?'，要跟 '+STRN[B.trick[0].c.s]:''}　<small>點一下選牌、再點一次出牌</small>${B.online&&NET&&NET.on?NET.countdown():''}</p>`;
    if(B.last&&B.last.length)below+=`<div class="row" style="justify-content:center;margin-top:6px"><button class="b3" data-a="lastt">看上一墩</button></div>`;
  }
  root.innerHTML=`<div class="felt">${body}<div class="bigban"></div></div>${below}
    <div class="row" style="margin-top:10px">${B.online?`<span class="mut" style="align-self:center;font-size:14px">房號 <b>${H.esc(NET.code)}</b> · 分數 ×${B.rate} 換籌碼${NET.seat<0?' · 觀戰中':''}</span><button class="b3" data-a="nleave">離開房間</button>`:`<button class="b3" data-a="rate">分數換籌碼 ×${B.rate}</button><button class="btn b4" data-a="online">連線對戰</button>`}<button class="b3" data-a="rules">規則</button></div>`;
}
function rules(){H.modal(`<h3>橋牌怎麼玩</h3><p>你坐南、北家是電腦搭檔，對抗東西兩家。先叫牌決定合約：數字是要贏「6＋數字」墩，花色是王牌（NT 無王）。叫得最高的一方主打，最先叫出那個花色的人當莊家，他的搭檔變夢家把牌攤開。南北主打時你一個人打南北兩手。</p>
  <p>每一墩照首家花色跟牌，沒有該花色可以王吃或墊牌。計分用複式橋牌：合約分、成局／滿貫獎分、超墩、倒墩罰分，身價隨副數輪替。每副南北得分 × 倍率換成籌碼。</p>
  <p>電腦叫牌是簡化的自然制：1NT 15–17 點、五張高花開叫、加叫顯示支持。按「建議叫品」可以看電腦會怎麼叫。</p><div class="btnrow"><button class="btn b2 full" data-close>知道了</button></div>`)}
// ---------- 連線（最多四個真人，二對二）----------
const encC=cs=>(cs||[]).map(c=>String.fromCharCode(65+(c.r-2)*4+c.s)).join('');
const decC=x=>[...(x||'')].map(ch=>{const v=ch.charCodeAt(0)-65;return{r:Math.floor(v/4)+2,s:v%4}});
function netTable(){return H.netTable({game:'bridge',title:'橋牌',seats:4,seatLabels:['南','西','北','東'],botNames:['電腦南','電腦西','電腦北','電腦東'],
  defaultOpt:{rate:1},optMax:{rate:5},lim:o=>({lose:8000*o.rate,win:8000*o.rate}),
  quit:(g,N)=>g.ph==='play'?300*N.agreed('rate'):0,quitWhy:'算你輸 300 分',root:()=>root,
  optsHTML:(o,host)=>`<p class="mut" style="margin:0 0 6px;font-size:14px">南北一隊、東西一隊。每副得分 × 倍率換成籌碼${host?'':`（×${o.rate}）`}</p>${host?`<div class="seg">${[0.1,1,5].map(r=>`<button data-r="${r}" class="${o.rate===r?'on':''}">×${r}</button>`).join('')}</div>`:''}`,
  optsBind:(el,N)=>{el.onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;N.opt.rate=+b.dataset.r;N.publish()}},
  start:hostRun,render:netRender,back:()=>{newBoard()}})}
function validCall(calls,s,v){const lc=legalCalls(calls,s);if(v==='P')return true;if(v==='X'||v==='XX')return lc.calls.includes(v);return Number.isInteger(v)&&v>=lc.min&&v<=39}
async function hostRun(N,t){
  let board=1,thn=0;tok++;
  while(!N.dead(t)){
    const d=H.deck();const hands=[[],[],[],[]];d.forEach((x,i)=>hands[i%4].push(x));
    const A={n:board,hands,dealer:[2,3,0,1][(board-1)%4],vul:VULS[(board-1)%16],calls:[],phase:'bid',trick:[],played:[],tricks:[0,0],tricksDone:0,trump:-1,th:null,msg:''};A.turn=A.dealer;
    const pub=()=>{N.gs={n:A.n,dl:A.dealer,vul:A.vul,calls:A.calls.map(c=>[c.seat,c.c]),ph:A.phase,turn:A.turn,ct:A.contract??null,db:A.dbl||0,de:A.declarer??-1,du:A.dummy??-1,tr:A.trump,
      tk:A.tricks,td:A.tricksDone,trick:A.trick.map(x=>[x.seat,encC([x.c])]),h:A.hands.map(encC),pl:encC(A.played),th:A.th,rate:N.opt.rate,msg:A.msg};N.publish()};
    const think=async(s,f,mn,mx)=>{A.th={s,n:++thn};pub();const ok=await N.sleep(H.thinkMs(5000,f,mn,mx),t);A.th=null;return ok};
    pub();let redeal=false;
    while(A.phase==='bid'){const s=A.turn;let c;
      if(N.isBot(s)){c=aiBid(A.calls,s,A.hands[s]);if(!await think(s,c==='P'?0.75:1.25,3000,12000))return}
      else{c=await N.ask(s,'bid',{},60000,v=>validCall(A.calls,s,v),()=>aiBid(A.calls,s,A.hands[s]));if(N.dead(t))return}
      A.calls.push({seat:s,c});const n=A.calls.length,St=auctionState(A.calls);let tail=0;for(let i=n-1;i>=0&&A.calls[i].c==='P';i--)tail++;
      if(St.last==null&&n===4){A.msg='四家都 Pass，重新發牌';pub();if(!await N.sleep(1500,t))return;redeal=true;break}
      if(St.last!=null&&tail===3){const st=bS(St.last),sd=side(St.lastSeat);const decl=A.calls.find(x=>typeof x.c==='number'&&bS(x.c)===st&&side(x.seat)===sd).seat;
        Object.assign(A,{phase:'play',contract:St.last,dbl:St.dbl,declarer:decl,dummy:(decl+2)%4,trump:st<4?st:-1,turn:(decl+1)%4})}
      else A.turn=(s+1)%4;
      pub()}
    if(redeal){board++;continue}
    while(A.phase==='play'){const s=A.turn,ctl=s===A.dummy?A.declarer:s;let c;
      if(N.isBot(ctl)){c=aiCard(A,s);const n=legalPlays(A.hands[s],A.trick).length;if(!await think(s,n===1?0.4:A.trick.length===0?1.3:1,2500,10000))return}
      else{const v=await N.ask(ctl,'card',{seat:s},45000,v=>v&&legalPlays(A.hands[s],A.trick).some(x=>x.r===v.r&&x.s===v.s),()=>aiCard(A,s));if(N.dead(t))return;c=A.hands[s].find(x=>x.r===v.r&&x.s===v.s)}
      A.hands[s]=A.hands[s].filter(x=>x!==c);A.trick.push({seat:s,c});A.played.push(c);A.turn=(s+1)%4;pub();
      if(A.trick.length===4){if(!await N.sleep(1100,t))return;const w=winner(A.trick,A.trump);A.tricks[side(w)]++;A.tricksDone++;A.trick=[];A.turn=w;
        if(A.tricksDone===13)A.phase='done';pub()}}
    const ds=side(A.declarer),lv=bL(A.contract),stn=bS(A.contract),tk=A.tricks[ds],sc=score(lv,stn,A.dbl,A.vul[ds],tk),ns=ds===0?sc:-sc;
    N.res={id:++N.rid,pay:[0,1,2,3].map(i=>Math.round((side(i)===0?ns:-ns)*N.opt.rate)),ns,ct:A.contract,db:A.dbl,de:A.declarer,tk,need:lv+6,vul:A.vul[ds]};N.st='end';pub();
    await N.waitAcks(N.rid,40000,t);if(N.dead(t))return;N.res=null;N.st='play';board++;
  }
}
function netRender(S,N){
  if(!alive)return;const g=S.gs;if(!g){root.innerHTML='<div class="panel">發牌中…</div>';return}
  const m=N.seat<0?0:N.seat,rot=j=>(m+j)%4,back=a=>a<0?a:(a-m+4)%4,sw=a=>m%2?[a[1],a[0]]:a.slice();
  if(g.th&&N.thSeen!==g.th.n){N.thSeen=g.th.n;N.thT0=Date.now()}
  const lvl=B&&B.online?B.lvl:null;
  B={online:true,m,n:g.n,hands:[0,1,2,3].map(j=>decC(g.h[rot(j)])),dealer:back(g.dl),vul:sw(g.vul),calls:g.calls.map(([s,c])=>({seat:back(s),c})),phase:g.ph==='done'?'play':g.ph,turn:back(g.turn),
    contract:g.ct==null?undefined:g.ct,dbl:g.db,declarer:g.de<0?undefined:back(g.de),dummy:g.du<0?undefined:back(g.du),trump:g.tr,tricks:sw(g.tk),tricksDone:g.td,
    trick:g.trick.map(([s,x])=>({seat:back(s),c:decC(x)[0]})),played:decC(g.pl),last:null,rate:g.rate,msg:g.msg||'',think:g.th?{s:back(g.th.s),t0:N.thT0}:null,lvl};
  if(N.seat<0)B.hands[0]=B.hands[0].map(()=>null).filter(Boolean);
  const pd=S.pd;B.myAct=N.myTurn()&&(pd.k==='bid'||back(pd.p.seat)===B.turn);
  if(B.myAct&&N.lastAsk!==pd.id){N.lastAsk=pd.id;H.sfx('turn');H.buzz(30)}
  if(g.trick.length!==N.lastTk){N.lastTk=g.trick.length;if(g.trick.length)H.sfx('card')}
  render();
  const r=S.res;
  if(S.st==='end'&&r&&N.resSeen!==r.id){N.resSeen=r.id;const amt=N.seat>=0?r.pay[N.seat]:0;N.paySeen(r.id,amt,'橋牌連線');
    const mySideNS=m%2===0,my=mySideNS?r.ns:-r.ns,de=back(r.de),res=r.tk>=r.need?(r.tk===r.need?'剛好做成':`超 ${r.tk-r.need} 墩`):`倒 ${r.need-r.tk} 墩`;H.result(my,300);
    H.modal(`<h3>${bidTxt(r.ct)}${r.db===2?' 再加倍':r.db?' 加倍':''} ${res}</h3><p class="mut" style="margin:0">${sn(de)}家主打 · 拿 ${r.tk} 墩（需要 ${r.need}）· ${r.vul?'有身價':'無身價'}</p>
      <table class="mj-rows"><tr><td>我方得分</td><td class="${my>0?'pos':my<0?'neg':''}">${H.sgn(my)}</td></tr><tr><td>換成籌碼（×${g.rate}）</td><td class="${amt>0?'pos':amt<0?'neg':''}">${H.sgn(amt)}</td></tr></table>
      <div class="btnrow"><button class="btn b2 full" id="brNx">準備下一副</button></div>`,b=>{if(b.id==='brNx'){H.closeModal();N.ack(r.id)}}).dataset.lock=1}
  if(S.st!=='end'&&document.getElementById('brNx'))H.closeModal();
}

H.register({id:'bridge',name:'橋牌',sub:'合約橋牌，和電腦搭檔',felt:['#5a4632','#3c2e21'],
  art:`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;color:#f3ead8;font:900 22px 'Noto Serif TC',serif"><span>4♠</span><span style="--cw:32px">${H.card({r:14,s:3})}</span><span style="color:#f0a99c">3NT</span></div>`,
  key(e){const k=e.key.toLowerCase();if(k==='escape'&&(B.pick||B.pend!=null)){B.pick=null;B.pend=null;render();return true}
    if(k==='enter'){const b=root.querySelector('[data-cfm]');if(b){b.click();return true}}
    if(k==='p'){const b=root.querySelector('[data-call=P]');if(b&&!b.disabled){b.click();return true}}},
  mount(el){root=el;alive=true;NET=netTable();
    root.onclick=e=>{
      const pc=e.target.closest('.hand .pc.ok');
      if(pc){const k=pc.dataset.seat+'.'+pc.dataset.r+'.'+pc.dataset.s;if(B.pick!==k){B.pick=k;H.sfx('chip');render();return}B.pick=null}
      else if(B.pick&&!e.target.closest('button')){B.pick=null;render()}
      if(pc&&B.online){if(B.phase==='play'&&B.myAct){B.myAct=false;NET.act({r:+pc.dataset.r,s:+pc.dataset.s});render()}return}
      if(pc&&B.phase==='play'&&B.wait){const s=+pc.dataset.seat;if(s!==B.turn)return;playCard(s,{r:+pc.dataset.r,s:+pc.dataset.s});B.wait();return}
      const b=e.target.closest('button');if(!b)return;
      if(b.dataset.a==='rules'){rules();return}
      if(b.dataset.a==='lastt'){const L=B.last||[],w=L.length?winner(L,B.trump):-1;H.modal(`<h3>上一墩</h3><div class="lt">${L.map(x=>`<div>${H.card(x.c)}<br>${sn(x.seat)}${x.seat===w?' ✓':''}</div>`).join('')}</div><p class="mut" style="text-align:center">${w>=0?sn(w)+'家贏這墩':''}</p><div class="btnrow"><button class="btn b2 full" data-close>關閉</button></div>`);return}
      if(b.dataset.a==='online'){tok++;NET.open();return}
      if(b.dataset.a==='nleave'){NET.leave();return}
      if(b.dataset.a==='rate'){const r=[0.1,1,5];const c=cfg();c.rate=r[(r.indexOf(B.rate)+1)%r.length];B.rate=c.rate;H.store('bridge',c);render();return}
      if(B.phase!=='bid'||B.turn!==0||(B.online?!B.myAct:!B.wait))return;
      if(b.dataset.lv){B.lvl=+b.dataset.lv;B.pend=null;render();return}
      if(b.dataset.a==='sug'){const s=aiBid(B.calls,0,B.hands[0]);const L=lens(B.hands[0]);const ls=L.indexOf(Math.max(...L));
        root.querySelector('#sugT').textContent=`電腦會叫：${bidTxt(s)}（你有 ${hcpOf(B.hands[0])} 點、最長 ${STR[ls]} ${L[ls]} 張${typeof s==='number'&&bS(s)===4?'，牌型平均適合無王':''}）`;return}
      let c=null;if(b.dataset.cfm)c=B.pend;else if(b.dataset.st){B.pend=bidIdx(B.lvl,+b.dataset.st);render();return}else if(b.dataset.call){c=b.dataset.call;if(c!=='P'&&B.pend!==c){B.pend=c;render();return}}
      if(c==null)return;B.pend=null;B.lvl=null;if(B.online){B.myAct=false;NET.act(c);render();return}doCall(0,c);B.wait&&B.wait()};
    if(!H.store('bridge')&&!H.invite)setTimeout(rules,200);
    newBoard()},
  online(){tok++;NET.open()},
  unmount(){alive=false;tok++;if(NET&&NET.on)NET.leave(true)}
});
if(typeof module!=='undefined')module.exports={aiBid,aiCard,score,legalPlays,winner,auctionState,bidTxt,infer};
})();
