// Şəbəkə: üç rejim, eyni interfeys. send(hərəkət) -> onState(vəziyyət)
//  local — botlarla; db — claude.ai səhifəsində; peer — adi saytda, birbaşa brauzerdən brauzerə
window.Net=(()=>{
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
let tab='';try{tab=sessionStorage.getItem('bs_id')||''}catch(e){}
let id=tab||('u'+Math.random().toString(36).slice(2,10)+Date.now().toString(36));try{sessionStorage.setItem('bs_id',id)}catch(e){}
const code=()=>Array.from({length:5},()=>'ABCDEFGHJKMNPRSTUVXYZ23456789'[Math.floor(Math.random()*29)]).join('');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let db=null,inClaude=!!window.claude,mode=null,S=null,cb=()=>{},stat=()=>{},ref=null,unsub=null,chain=Promise.resolve(),peer=null,conns=[],link=null,isHost=false,gen=0;
const probe=(async()=>{if(!inClaude){for(let i=0;i<5&&!window.claude;i++)await sleep(100);inClaude=!!window.claude}
 if(!inClaude)return'peer';
 const t=await Promise.race([window.claude.use('db').catch(()=>null),sleep(20000).then(()=>null)]);db=t;return t?'db':'none'})();
const save=()=>{if((mode==='local'||(mode==='peer'&&isHost))&&S)store.set('bs_room',JSON.stringify({id,mode,S,t:Date.now()}))};
const push=N=>{S=N;if(mode==='db'||mode==='peer')store.set('bs_r_'+N.code,id);save();cb(S)};
function leave(){gen++;unsub&&unsub();unsub=null;ref=null;conns.forEach(c=>c.close());conns=[];link=null;if(peer){peer.destroy();peer=null}S=null;mode=null;isHost=false}
// ---- local
function local(first){leave();mode='local';isHost=true;S=Eng.create('LOCAL');send(first)}
// ---- db
const enc=N=>({s:JSON.stringify(N),t:Date.now(),rev:N.rev});
const dec=d=>{try{const N=JSON.parse(d.s);return N&&N.v===1&&N.cfg&&Array.isArray(N.pl)?N:null}catch(e){return null}};
async function dbTry(f){try{return await f()}catch(e){if(e&&e.code==='unavailable'){await sleep(400+Math.random()*500);return f()}throw e}}
function listen(c){const g=gen;ref=db.doc('rooms/'+c);unsub=ref.onSnapshot(sn=>{if(g!==gen||!sn.exists)return;const N=dec(sn.data());if(N&&(!S||N.rev>=S.rev))push(N)},()=>stat('Bağlantı kəsildi. Səhifəni yenilə.'))}
async function dbHost(first){leave();mode='db';isHost=true;const c=code();let N=Eng.reduce(Eng.create(c),first,id);await dbTry(()=>db.doc('rooms/'+c).set(enc(N)));push(N);listen(c);return c}
async function dbJoin(c,first){leave();const sn=await dbTry(()=>db.doc('rooms/'+c).get());if(!sn.exists)throw Error('Bu kodla otaq tapılmadı.');mode='db';ref=db.doc('rooms/'+c);
 const N=await dbSend(first);if(!N){leave();throw Error('Otaq doludur və ya oyun artıq başlayıb.')}listen(c)}
async function dbSend(a){const g=gen,r=ref;for(let i=0;i<8;i++){
  const l=await dbTry(()=>r.acquire({holder:id,ttlMs:1000}));if(g!==gen)return null;
  if(!l.acquired){await sleep(Math.max(80,Math.min(1100,new Date(l.expiresAt||0)-Date.now()))+Math.random()*120);continue}
  const sn=await dbTry(()=>r.get());const C=sn.exists&&dec(sn.data());if(!C)return null;
  const base=S&&S.rev>C.rev&&S.code===C.code?S:C,N=Eng.reduce(base,a,a.as||id);if(!N)return null;
  await dbTry(()=>r.set(enc(N)));if(g===gen)push(N);return N}
 return null}
// ---- peer
const PRE='baki-sahibi-v1-';
const lib=()=>window.Peer?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src=window.PEER_SRC||'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.onload=r;s.onerror=()=>j(Error('Onlayn modul yüklənmədi. İnterneti yoxla.'));document.head.append(s)});
const opt=()=>window.PEER_OPT||{};
const cast=()=>{const m=JSON.stringify(S);conns.forEach(c=>c.open&&c.send(m))};
function openHost(c){return new Promise((res,rej)=>{let done=false;peer=new Peer(PRE+c,opt());const to=setTimeout(()=>{if(!done)rej(Error('Onlayn serverə qoşulmaq alınmadı.'))},15000);
 peer.on('open',()=>{done=true;clearTimeout(to);res()});peer.on('disconnected',()=>{const p=peer;setTimeout(()=>p&&!p.destroyed&&p===peer&&p.reconnect(),1500)});
 peer.on('error',e=>{if(!done){clearTimeout(to);rej(Error(e.type==='unavailable-id'?'Bu otaq hələ açıqdır, bir az sonra yenidən yoxla.':'Onlayn serverə qoşulmaq alınmadı.'))}});
 peer.on('connection',cn=>{let who=null;conns.push(cn);cn.on('open',()=>S&&cn.send(JSON.stringify(S)));
  cn.on('data',m=>{let d;try{d=JSON.parse(m)}catch(e){return}if(!d||typeof d.id!=='string'||!d.a||d.id===id||(who&&who!==d.id))return;who=d.id;if(d.a.as)return;const N=Eng.reduce(S,d.a,d.id);if(N){push(N);cast()}else{if(d.a.t==='join'&&!S.pl.some(p=>p.id===who))cn.send(JSON.stringify({no:1}));else cn.send(JSON.stringify(S))}});
  cn.on('close',()=>conns=conns.filter(x=>x!==cn))})})}
async function peerHost(first){leave();const g=gen;await lib();const c=code();mode='peer';isHost=true;await openHost(c);if(g!==gen)return;push(Eng.reduce(Eng.create(c),first,id));cast();return c}
async function peerJoin(c,first){leave();const g=gen;await lib();mode='peer';let tries=0,got=false;
 return new Promise((res,rej)=>{const fail=t=>{if(!got){leave();rej(Error(t))}};
  const dial=()=>{if(g!==gen)return;const cn=peer.connect(PRE+c,{reliable:true});link=cn;cn.on('open',()=>{tries=0;stat('');cn.send(JSON.stringify({id,a:first}))});
   cn.on('data',m=>{let d;try{d=JSON.parse(m)}catch(e){return}if(d.no)return fail('Otaq doludur və ya oyun artıq başlayıb.');if(d.v===1){if(!got&&!d.pl.some(p=>p.id===id))return;push(d);if(!got){got=true;res(c)}}});
   cn.on('close',()=>{if(g===gen&&got){stat('Bağlantı kəsildi, yenidən qoşulur…');setTimeout(dial,2000)}})};
  peer=new Peer(opt());peer.on('open',dial);peer.on('disconnected',()=>{const p=peer;setTimeout(()=>p&&!p.destroyed&&p===peer&&p.reconnect(),1500)});
  peer.on('error',e=>{if(g!==gen)return;if(!got)return fail(e.type==='peer-unavailable'?'Bu kodla otaq tapılmadı.':'Qoşulmaq alınmadı. İnterneti yoxla.');if(tries++<40){stat('Otağın sahibi gözlənilir…');setTimeout(dial,3000)}});
  setTimeout(()=>fail('Otaq cavab vermir. Kodu yoxla.'),20000)})}
function send(a){const g=gen;
 if(mode==='local'||(mode==='peer'&&isHost)){const N=S&&Eng.reduce(S,a,a.as||id);if(N){push(N);if(mode==='peer')cast()}return Promise.resolve(N)}
 if(mode==='peer'){if(link&&link.open){link.send(JSON.stringify({id,a}));return Promise.resolve(true)}return Promise.resolve(null)}
 if(mode==='db'){const p=chain.then(()=>g===gen?dbSend(a):null).catch(e=>{stat(e&&e.code==='invalid_argument'?'Bu səhifədə oynamaq icazən yoxdur. Sahibindən «Editor» icazəsi istə.':'Yadda saxlanmadı, yenidən yoxla.');return null});chain=p.then(()=>sleep(20));return p}
 return Promise.resolve(null)}
const saved=()=>{try{const r=JSON.parse(store.get('bs_room'));return r&&r.S&&r.S.cfg&&r.S.phase==='play'&&Date.now()-r.t<864e5?r:null}catch(e){return null}};
async function resume(){const r=saved();if(!r)return;leave();const g=gen;id=r.id;if(r.mode==='local'){mode='local';isHost=true;push(r.S);return}
 await lib();mode='peer';isHost=true;await openHost(r.S.code);if(g===gen){push(r.S);cast()}}
return{get id(){return id},reuse(c){const o=store.get('bs_r_'+c);if(!o||o===id)return false;id=o;try{sessionStorage.setItem('bs_id',id)}catch(e){}return true},saved,resume,forget(){store.set('bs_room','')},get inClaude(){return inClaude},store,probe,local,send,leave,onState(f){cb=f},onStatus(f){stat=f},
 host:a=>probe.then(m=>m==='db'?dbHost(a):m==='peer'?peerHost(a):Promise.reject(Error('Onlayn oyun üçün claude.ai hesabına daxil ol.'))),
 join:(c,a)=>probe.then(m=>m==='db'?dbJoin(c,a):m==='peer'?peerJoin(c,a):Promise.reject(Error('Onlayn oyun üçün claude.ai hesabına daxil ol.'))),
 get mode(){return mode},get state(){return S},get isHost(){return isHost}}})();
