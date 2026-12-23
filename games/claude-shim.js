// 用 Firebase 模擬 claude.ai artifact 的 window.claude（room、db、user），
// 讓遊戲在 GitHub Pages 上也能連線、存帳號、看排行榜。介面跟原本一樣，遊戲程式不用改。
(function(){
  const FIREBASE_CONFIG = window.FIREBASE_CONFIG || null; // 在 index.html 設定
  if(!FIREBASE_CONFIG || window.claude) return;
  const V = '10.12.2', CDN = `https://www.gstatic.com/firebasejs/${V}/`;
  let boot = null;
  function init(){
    if(boot) return boot;
    boot = (async()=>{
      const [app, auth, rtdb] = await Promise.all([
        import(CDN+'firebase-app.js'), import(CDN+'firebase-auth.js'), import(CDN+'firebase-database.js')]);
      const fa = app.initializeApp(FIREBASE_CONFIG);
      const au = auth.getAuth(fa);
      // 一定要先等 Firebase 讀完上次的登入狀態，確定沒有人登入才開匿名帳號；
      // 搶先呼叫 signInAnonymously 會把 Google 登入的人換成新的匿名帳號
      const user = await new Promise((res, rej)=>{
        const off = auth.onAuthStateChanged(au, u=>{ off();
          if(u) res(u); else auth.signInAnonymously(au).then(r=>res(r.user), rej) }, e=>{ off(); rej(e) });
      });
      return { db: rtdb.getDatabase(fa), F: rtdb, uid: user.uid, au, A: auth };
    })();
    boot.catch(()=>{ boot = null });
    return boot;
  }
  // Realtime Database 會吃掉空陣列、把 undefined 當錯誤，所以內容一律存成 JSON 字串
  const enc = v => JSON.stringify(v === undefined ? null : v);
  const dec = s => { try { return JSON.parse(s) } catch(e){ return null } };
  // 別人寫進資料庫的內容都不能信任，遊戲又會把它放進 innerHTML：
  // 所有字串（含鍵名）拿掉引號和角括號，只留遊戲自己會用的 <b>、</b>
  const cleanS = s => s.replace(/<(\/?)b>|[<>"']/g, (m, sl) => sl === undefined ? '' : m);
  const clean = v => typeof v === 'string' ? cleanS(v) : Array.isArray(v) ? v.map(clean)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [cleanS(k), clean(x)])) : v;
  const keyOf = path => String(path).split('/').filter(Boolean).map(s=>s.replace(/[.#$\[\]]/g,'_')).join('/');
  const TAB = Math.random().toString(36).slice(2, 8);

  // ---------- room ----------
  function makeRoom(env, name){
    const { db, F, uid } = env;
    const me = uid + '_' + TAB;
    const base = 'rooms/' + keyOf(name).replace(/\//g, '_');
    const myRef = F.ref(db, base + '/' + me);
    let mine = {}, peers = new Map(), subs = new Set(), left = false;
    const cache = new Map(); // 同一個字串只解析一次，讓 presence.S 的身分比較照常運作
    const list = () => [...peers.entries()].map(([peer, s]) => {
      let c = cache.get(peer);
      if(!c || c.s !== s){ c = { s, p: peer === me ? dec(s) : clean(dec(s)) }; cache.set(peer, c) }
      return { peer, sameTab: peer === me, presence: c.p || {} };
    });
    function emit(gone){ const ch = { peers: list(), left: gone || [] }; subs.forEach(cb => { try{ cb(ch) }catch(e){ console.error(e) } }) }
    const put = () => F.set(myRef, { p: enc(mine), t: F.serverTimestamp() });
    // 每次連上（包含斷線重連）都重新登記，手機切走再回來不會從房間消失
    const offI = F.onValue(F.ref(db, '.info/connected'), s => {
      if(!s.val() || left) return; F.onDisconnect(myRef).remove(); put().catch(()=>{}) });
    const listRef = F.ref(db, base);
    const offA = F.onChildAdded(listRef, s => { const v = s.val(); if(!v) return; peers.set(s.key, v.p); emit() });
    const offC = F.onChildChanged(listRef, s => { const v = s.val(); if(!v) return; peers.set(s.key, v.p); emit() });
    const offR = F.onChildRemoved(listRef, s => {
      if(s.key === me && !left){ put().catch(()=>{}); return } // 舊連線逾時把自己清掉了，補回去
      const old = list().find(p => p.peer === s.key); peers.delete(s.key); cache.delete(s.key); emit(old ? [old] : []) });
    return {
      peers: list,
      onPeers(cb){ subs.add(cb); setTimeout(() => subs.has(cb) && cb({ peers: list(), left: [] }), 0); return () => subs.delete(cb) },
      async presence(o){
        if(left) return;
        for(const [k, v] of Object.entries(o || {})){ if(v === null || v === undefined) delete mine[k]; else mine[k] = v }
        const s = enc(mine); peers.set(me, s); emit();
        await F.set(myRef, { p: s, t: F.serverTimestamp() });
      },
      async join(n){ return makeRoom(env, name + '~' + n) },
      async leave(){ left = true; offI(); offA(); offC(); offR(); subs.clear(); await F.remove(myRef).catch(()=>{}) }
    };
  }

  // ---------- 帳號：訪客（匿名）可以綁定 Google ----------
  // signIn 回傳 'linked'（進度留著、帳號不變）或 'switched'（這個 Google 帳號以前就有進度，改用那一份）
  function makeAccount(env){
    const { au, A, db, F } = env;
    const isG = () => !!au.currentUser && au.currentUser.providerData.some(p => p.providerId === 'google.com');
    return {
      google: isG, uid: () => au.currentUser && au.currentUser.uid,
      async signIn(confirmSwitch){
        const pv = new A.GoogleAuthProvider(); pv.setCustomParameters({ prompt: 'select_account' });
        try{ await A.linkWithPopup(au.currentUser, pv); await au.currentUser.getIdToken(true); return 'linked' }
        catch(e){
          if(e.code !== 'auth/credential-already-in-use') throw e;
          const cred = A.GoogleAuthProvider.credentialFromError(e);
          if(!cred) throw e;
          if(!await confirmSwitch()) return 'cancel';
          await A.signInWithCredential(au, cred); return 'switched' }
      },
      signOut: () => A.signOut(au),
      // 刪除帳號：先（Google）重新確認身分，再刪雲端存檔和排行榜，最後刪登入帳號。每日領取紀錄規則不准刪，會留著
      // 回傳 false＝存檔已刪、但登入帳號沒刪成（只登出）
      async remove(){
        const u = au.currentUser;
        if(isG()) await A.reauthenticateWithPopup(u, new A.GoogleAuthProvider());
        await F.remove(F.ref(db, 'store/players/' + u.uid));
        await F.remove(F.ref(db, 'store/data/users/' + u.uid + '/state'));
        try{ await A.deleteUser(u); return true }catch(e){ await A.signOut(au); return false }
      },
      // 每日籌碼：d 是台灣日期的起點、n 是累計領取次數、a 是當天領到的金額（Google 10000、訪客 2000）；「一天一次」由資料庫規則把關，不看手機時間
      async grant(){ const s = await F.get(F.ref(db, 'store/grants/' + env.uid)); return s.val() },
      // 等連上線再讀時差，太早讀會拿到 0（等於手機自己的時間）
      now: () => new Promise(r => { const off = F.onValue(F.ref(db, '.info/connected'), c => { if(!c.val()) return; setTimeout(() => off()); F.onValue(F.ref(db, '.info/serverTimeOffset'), s => r(Date.now() + (s.val() || 0)), { onlyOnce: true }) }) }),
      // 使用人數統計：只把總數加 1，不記是誰。day 是 YYYYMMDD、step 見 index.html 的 fun()
      stat(day, step){ return F.set(F.ref(db, 'store/stat/' + day + '/' + step), F.increment(1)) },
      claim(d, n, a){ return F.set(F.ref(db, 'store/grants/' + env.uid), { d, n, a, t: F.serverTimestamp() }) }
    };
  }

  // ---------- db（Firestore 風格的 doc / collection 介面）----------
  function makeDb(env){
    const { db, F } = env;
    const snapOf = (id, v) => { const d = v && dec(v.d); return { id, exists: d != null, data: () => d, metadata: { fromCache: false } } };
    return {
      doc(path){
        const r = F.ref(db, 'store/' + keyOf(path));
        return {
          set: o => F.set(r, { d: enc(o), t: F.serverTimestamp() }),
          async get(){ const s = await F.get(r); return snapOf(s.key, s.val()) },
          onSnapshot(cb, err){ return F.onValue(r, s => cb(snapOf(s.key, s.val())), e => err && err(e)) }
        };
      },
      collection(path){
        const r = F.ref(db, 'store/' + keyOf(path));
        return { onSnapshot(cb, err){ return F.onValue(r, s => {
          const docs = []; s.forEach(c => { const x = snapOf(c.key, c.val()); if(x.exists){ const d = clean(x.data()); docs.push({ ...x, data: () => d }) } });
          cb({ docs });
        }, e => err && err(e)) } };
      }
    };
  }

  const LOBBY = 'lobby';
  let lobby = null; // 大廳只進一次：在線人數、開著的桌、配對共用同一份 presence
  window.claude = {
    async use(what){
      const env = await init();
      if(what === 'room') return lobby || (lobby = makeRoom(env, LOBBY));
      if(what === 'db') return makeDb(env);
      if(what === 'user') return { id: async () => env.uid };
      if(what === 'account') return makeAccount(env);
      return null;
    }
  };
})();
