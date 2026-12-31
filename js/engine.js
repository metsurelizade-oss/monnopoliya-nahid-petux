// Oyun qaydaları. Saf funksiya: reduce(vəziyyət, hərəkət, oyunçuId) -> yeni vəziyyət və ya null (icazəsiz)
(function(root){
const G={br:['#8b5a3c','Qəhvəyi'],cy:['#5cc3e8','Mavi'],pk:['#e0559f','Çəhrayı'],or:['#f08a24','Narıncı'],rd:['#dc2f34','Qırmızı'],yl:['#f3cf2b','Sarı'],gn:['#22a05a','Yaşıl'],bl:['#2b4fc4','Göy']};
const s=(n,g,p,h)=>({k:'street',n,g,p,h}),r=n=>({k:'rail',n,p:200}),u=n=>({k:'util',n,p:150});
const TILES=[{k:'go',n:'Start'},s('Binəqədi','br',60,50),{k:'fund',n:'Xəzinə'},s('Sabunçu','br',60,50),{k:'tax',n:'Gəlir vergisi',p:200,pc:10},r('Dəmiryol vağzalı'),s('Əhmədli','cy',100,50),{k:'luck',n:'Şans'},s('Həzi Aslanov','cy',100,50),s('Xalqlar Dostluğu','cy',120,50),
{k:'jail',n:'Həbsxana'},s('Yasamal','pk',140,100),u('Elektrik şəbəkəsi'),s('Elmlər','pk',140,100),s('İnşaatçılar pr.','pk',160,100),r('Avtovağzal'),s('Gənclik','or',180,100),{k:'fund',n:'Xəzinə'},s('Təbriz küç.','or',180,100),s('Atatürk pr.','or',200,100),
{k:'free',n:'Çay fasiləsi'},s('28 May küç.','rd',220,150),{k:'luck',n:'Şans'},s('Azadlıq pr.','rd',220,150),s('Səməd Vurğun','rd',240,150),r('Dəniz limanı'),s('Xaqani küç.','yl',260,150),s('İstiqlaliyyət','yl',260,150),u('Su idarəsi'),s('Fəvvarələr meyd.','yl',280,150),
{k:'gojail',n:'Həbsə get'},s('Nizami küç.','gn',300,200),s('İçərişəhər','gn',300,200),{k:'fund',n:'Xəzinə'},s('Qız Qalası','gn',320,200),r('Hava limanı'),{k:'luck',n:'Şans'},s('Bulvar','bl',350,200),{k:'tax',n:'Lüks vergisi',p:100},s('Alov Qüllələri','bl',400,200)];
const MUL=[1,5,15,38,52,65];
TILES.forEach((t,i)=>{t.i=i;if(t.k==='street'){const b=Math.max(4,Math.round((t.p*.095-3)/2)*2);t.rent=MUL.map(m=>m===1?b:Math.round(b*m*(1-t.p/1400)/10)*10)}});
const LUCK=[{t:'Alov Qüllələrinə qalx.',go:39},{t:'Starta qayıt, 200 ₼ al.',go:0},{t:'Hava limanına tələsirsən.',go:35},{t:'Nizami küçəsində gəzintiyə çıx.',go:31},{t:'Sürət həddini aşdın: 50 ₼ cərimə.',m:-50},{t:'Startapına investor tapıldı: 150 ₼.',m:150},{t:'Üç xana geri qayıt.',back:3},{t:'Birbaşa həbsxanaya!',jail:1},{t:'Həbsdən pulsuz çıxış kartı.',card:1},{t:'Binalarının təmiri: hər ev 25 ₼, hər otel 100 ₼.',rep:[25,100]},{t:'Tıxacda taksi pulu: 15 ₼.',m:-15},{t:'Kirayə gəliri: 50 ₼.',m:50}];
const FUND=[{t:'Bank səhvi sənin xeyrinə: 200 ₼.',m:200},{t:'Həkim haqqı: 50 ₼.',m:-50},{t:'Ad günündür! Hər oyunçudan 10 ₼.',bd:10},{t:'Novruz payı: 100 ₼.',m:100},{t:'Starta get, 200 ₼ al.',go:0},{t:'Birbaşa həbsxanaya!',jail:1},{t:'Həbsdən pulsuz çıxış kartı.',card:1},{t:'Universitet haqqı: 100 ₼.',m:-100},{t:'Miras qaldı: 100 ₼.',m:100},{t:'Əmanət faizi: 25 ₼.',m:25},{t:'Rəsm müsabiqəsində mükafat: 20 ₼.',m:20},{t:'Yol təmiri payı: hər ev 40 ₼, hər otel 115 ₼.',rep:[40,115]}];
const START=1500,MAXP=6,BAIL=50,rnd=n=>Math.floor(Math.random()*n);
const grp=g=>TILES.filter(t=>t.g===g).map(t=>t.i);
// otaq parametrləri: sahibi lobbidə dəyişir
const CFG={x2:1,vac:1,auc:1,jr:0,mort:1,even:1,clock:1,team:0,rand:1,infl:0,cash:1500,max:6},CASH=[500,1000,1500,2000,2500,3000],FREE=30,RES=60;
function create(code){return{v:1,cfg:{...CFG},pot:0,trades:[],code,phase:'lobby',pl:[],turn:0,st:'roll',dice:[1,1],dbl:0,own:{},auc:null,debt:null,ev:[],seq:0,rev:0,at:Date.now(),turns:0,win:null}}
const owner=(S,i)=>S.own[i]?S.own[i].p:-1;
const mate=(S,a,b)=>a===b||(S.cfg.team&&a>=0&&b>=0&&S.pl[a].tm>0&&S.pl[a].tm===S.pl[b].tm);
const full=(S,p,g)=>grp(g).every(i=>owner(S,i)>=0&&mate(S,owner(S,i),p));
const infl=S=>S.inf||1;
function rent(S,i,d){return Math.round(rent0(S,i,d)*infl(S))}
function rent0(S,i,d){const t=TILES[i],o=S.own[i];if(!o||o.m||(S.cfg.jr&&S.pl[o.p].jail))return 0;
 if(t.k==='rail')return 25*2**(TILES.filter(x=>x.k==='rail'&&owner(S,x.i)>=0&&mate(S,owner(S,x.i),o.p)).length-1);
 if(t.k==='util')return d*(TILES.filter(x=>x.k==='util'&&owner(S,x.i)>=0&&mate(S,owner(S,x.i),o.p)).length>1?10:4);
 return o.h?t.rent[o.h]:t.rent[0]*(S.cfg.x2&&full(S,o.p,t.g)?2:1)}
function worth(S,p){let w=S.pl[p].money;for(const i in S.own)if(S.own[i].p===p){const t=TILES[i];w+=(S.own[i].m?0:t.p/2)+(S.own[i].h||0)*(t.h||0)/2}return w}
function can(S,p,what,i){const t=TILES[i],o=S.own[i];if(!o||o.p!==p||!t)return false;
 const gr=t.g?grp(t.g):[],hs=gr.map(j=>S.own[j]?S.own[j].h:0);
 if(what==='build')return t.k==='street'&&full(S,p,t.g)&&!gr.some(j=>S.own[j].m)&&o.h<5&&(!S.cfg.even||o.h===Math.min(...hs))&&S.pl[p].money>=t.h;
 if(what==='sell')return o.h>0&&(!S.cfg.even||o.h===Math.max(...hs));
 if(what==='sellprop')return !o.m&&!hs.some(h=>h>0);
 if(what==='mort')return !!S.cfg.mort&&!o.m&&!hs.some(h=>h>0);
 if(what==='unmort')return o.m&&S.pl[p].money>=Math.ceil(t.p*.55);
 return false}
function reduce(S0,a,id){
 const S=JSON.parse(JSON.stringify(S0)),me=S.pl.findIndex(p=>p.id===id),P=S.pl[me];
 const ev=(t,d={})=>{S.ev.push({n:++S.seq,t,...d});if(S.ev.length>40)S.ev.splice(0,S.ev.length-40)};
 const ok=()=>{S.rev++;S.at=Date.now();return S};
 const alive=()=>S.pl.filter(p=>!p.out);
 const next=()=>{let n=S.turn;for(;;){n=(n+1)%S.pl.length;if(S.pl[n].out)continue;if(S.pl[n].vac){S.pl[n].vac=0;ev('vacskip',{p:n});continue}break}S.xt=0;S.turn=n;S.st='roll';S.dbl=0;S.turns++;const N=alive().length;S.rt=(S.rt||0)+1;if(S.rt>=N){S.rt=0;S.round=(S.round||1)+1;if(S.cfg.infl&&S.round>=20&&S.round%5===0){S.inf=+(infl(S)*1.25).toFixed(2);ev('infl',{x:S.inf})}}ev('turn',{p:n})};
 const charge=(p,amt,to)=>{ // to: -1 bank
  if(amt<=0)return true;const x=S.pl[p];
  if(x.money>=amt){x.money-=amt;if(to>=0)S.pl[to].money+=amt;else if(S.cfg.vac)S.pot+=amt;ev('pay',{p,to,amt});return true}
  S.debt={p,amt,to};S.st='debt';ev('debt',{p,to,amt});return false};
 const after=()=>{if(S.st==='debt')return;S.st=S.dbl>0&&!S.pl[S.turn].jail?'roll':'end'};
 const jail=p=>{const x=S.pl[p];x.pos=10;x.jail=1;S.dbl=0;ev('jail',{p})};
 const land=(p,via)=>{const x=S.pl[p],t=TILES[x.pos],o=S.own[t.i];
  if(t.p&&t.k!=='tax'){if(!o){S.st='buy';return}if(!mate(S,o.p,p)&&!o.m){const d=S.dice[0]+S.dice[1];charge(p,rent(S,t.i,d),o.p)}after();return}
  if(t.k==='free'){x.vac=1;S.dbl=0;ev('vac',{p,amt:S.pot});if(S.pot){x.money+=S.pot;ev('gain',{p,amt:S.pot});S.pot=0}S.st='end';return}
  if(t.k==='tax'){charge(p,t.pc?Math.round(x.money*t.pc/100):t.p,-1);after();return}
  if(t.k==='gojail'){jail(p);after();return}
  if(t.k==='luck'||t.k==='fund'){const D=t.k==='luck'?LUCK:FUND,c=D[rnd(D.length)];ev('card',{p,k:t.k,x:c.t});
   if('go'in c){walk(p,(c.go-x.pos+40)%40||40);land(p);return}
   if(c.back){x.pos-=c.back;ev('move',{p,from:x.pos+c.back,to:x.pos,back:1});land(p);return}
   if(c.jail)jail(p);
   if(c.card){x.cards++}
   if(c.m>0){x.money+=c.m;ev('gain',{p,amt:c.m})}if(c.m<0)charge(p,-c.m,-1);
   if(c.rep){let q=0;for(const i in S.own)if(S.own[i].p===p)q+=S.own[i].h===5?c.rep[1]:S.own[i].h*c.rep[0];charge(p,q,-1)}
   if(c.bd){let q=0;S.pl.forEach((y,i)=>{if(i!==p&&!y.out){const k=Math.min(c.bd,y.money);y.money-=k;q+=k}});x.money+=q;ev('gain',{p,amt:q})}}
  after()};
 const walk=(p,n)=>{const x=S.pl[p],f=x.pos;x.pos=(f+n)%40;ev('move',{p,from:f,to:x.pos});if(f+n>=40){const g=x.pos===0?300:200;x.money+=g;ev('gain',{p,amt:g,go:1})}};
 const give=(i,p)=>{S.own[i]={p,h:0,m:0}};
 const aucEnd=()=>{const A=S.auc;if(A.by>=0){S.pl[A.by].money-=A.bid;give(A.t,A.by);ev('buy',{p:A.by,i:A.t,amt:A.bid,auc:1})}else ev('noauc',{i:A.t});S.auc=null;S.st='x';after()};
 const bust=(p,to)=>{const x=S.pl[p];let keep=0;{const m=S.cfg.team&&x.tm?S.pl.findIndex((q,i)=>i!==p&&!q.out&&q.tm===x.tm):-1;if(m>=0){to=m;keep=1;x.money=Math.max(0,x.money)}}for(const i in S.own)if(S.own[i].p===p){const o=S.own[i];if(o.h&&!keep){const v=o.h*TILES[i].h/2;if(to>=0)S.pl[to].money+=v;o.h=0}if(to>=0)o.p=to;else delete S.own[i]}
  if(to>=0){S.pl[to].money+=Math.max(0,x.money);S.pl[to].cards+=x.cards}x.money=0;x.cards=0;x.out=1;x.jail=0;ev('bust',{p});S.trades=S.trades.filter(t=>t.a!==p&&t.b!==p);x.vac=0;
  if(S.debt&&S.debt.to===p)S.debt.to=-1;
  {const L=S.pl.map((q,i)=>i).filter(i=>!S.pl[i].out);if(L.every(i=>mate(S,i,L[0]))){S.phase='over';S.win=S.pl.findIndex(q=>!q.out);S.debt=null;S.auc=null;ev('win',{p:S.win});return}}
  if(S.debt&&S.debt.p===p)S.debt=null;if(S.turn===p){S.auc=null;next()}else if(S.auc&&S.auc.by===p){S.auc.by=-1;S.auc.bid=0}};
 switch(a.t){
 case'join':{const nm=String(a.name||'Oyunçu').trim().slice(0,14)||'Oyunçu';
  if(me>=0){if(S.phase==='lobby'){if(S.pl.some((p,i)=>i!==me&&p.ch===a.ch))return null;P.ch=a.ch;P.name=nm}P.bot=0;return ok()}
  if(S.phase!=='lobby'||S.pl.length>=S.cfg.max)return null;
  let ch=a.ch|0;if(ch<0||ch>5||S.pl.some(p=>p.ch===ch))ch=[0,1,2,3,4,5].find(c=>!S.pl.some(p=>p.ch===c));
  S.pl.push({id,name:nm,ch,bot:0,tm:0,vac:0,res:RES,to:0,money:START,pos:0,jail:0,cards:0,out:0});ev('join',{p:S.pl.length-1});return ok()}
 case'addbot':{if(me!==0||S.phase!=='lobby'||S.pl.length>=S.cfg.max)return null;const fr=[0,1,2,3,4,5].filter(c=>!S.pl.some(p=>p.ch===c)),ch=fr[rnd(fr.length)];
  S.pl.push({id:'bot'+S.seq+'_'+ch,name:a.names?a.names[ch]:'Bot',ch,bot:2,tm:0,vac:0,res:RES,to:0,money:START,pos:0,jail:0,cards:0,out:0});ev('join',{p:S.pl.length-1});return ok()}
 case'kick':{if(S.phase!=='lobby'||me<0||(me!==0&&a.i!==me)||!S.pl[a.i]||(a.i===0&&S.pl.some((q,i)=>i&&!q.bot)&&me!==a.i))return null;S.pl.splice(a.i,1);return ok()}
 case'start':if(me!==0||S.phase!=='lobby'||S.pl.length<2)return null;if(S.cfg.team){const g=S.pl.map(p=>p.tm);if(g.some(t=>!t)||new Set(g).size<2)return null}
  if(S.cfg.rand)for(let i=S.pl.length-1;i>0;i--){const j=rnd(i+1);[S.pl[i],S.pl[j]]=[S.pl[j],S.pl[i]]}S.pl.forEach(p=>p.money=S.cfg.cash);S.phase='play';S.turn=0;S.st='roll';ev('start',{});ev('turn',{p:S.turn});return ok();
 case'cfg':{if(me!==0||S.phase!=='lobby'||!(a.k in CFG))return null;let v=a.v|0;if(a.k==='cash'){if(!CASH.includes(v))return null}else if(a.k==='max')v=Math.min(6,Math.max(2,S.pl.length,v));else v=v?1:0;S.cfg[a.k]=v;if(a.k==='team')S.pl.forEach((p,i)=>p.tm=v?i%2+1:0);return ok()}
 case'team':{const i=a.i===undefined?me:a.i|0,x=S.pl[i];if(me<0||S.phase!=='lobby'||!S.cfg.team||!x||(i!==me&&me!==0))return null;x.tm=x.tm%3+1;return ok()}
 case'again':if(me<0||S.phase!=='over')return null;{const N=create(S.code);N.cfg=S.cfg;N.pl=S.pl.map(p=>({...p,vac:0,res:RES,to:0,money:S.cfg.cash,pos:0,jail:0,cards:0,out:0}));N.seq=S.seq;N.rev=S.rev+1;N.ev=[{n:++N.seq,t:'reset'}];return N}
 case'emote':if(me<0||P.out||!['wave','dance','laugh'].includes(a.e))return null;ev('emote',{p:me,e:a.e});S.rev++;return S;
 case'tobot':{const x=S.pl[a.i];if(me<0||S.phase!=='play'||!x||x.bot||x.out||a.i===me||Date.now()-S.at<45000)return null;x.bot=1;ev('note',{x:`${x.name} əvəzinə bot oynayır`});return ok()}
 case'back':if(me<0||P.bot!==1)return null;P.bot=0;return ok()}
 if(S.phase!=='play'||me<0||(P.out&&a.t!=='aucend'&&a.t!=='timeout'))return null;
 const mine=S.turn===me;
 switch(a.t){
 case'roll':{if(!mine||S.st!=='roll')return null;const d=[1+rnd(6),1+rnd(6)],eq=d[0]===d[1];S.dice=d;ev('dice',{p:me,d});
  if(P.jail){if(eq){P.jail=0;S.dbl=0;ev('free',{p:me});walk(me,d[0]+d[1]);land(me)}else if(P.jail>=3){P.jail=0;S.dbl=0;ev('free',{p:me});walk(me,d[0]+d[1]);land(me)}else{P.jail++;S.st='end';ev('stay',{p:me})}return ok()}
  if(eq){S.dbl++;if(S.dbl===3){jail(me);S.st='end';return ok()}}else S.dbl=0;walk(me,d[0]+d[1]);land(me);return ok()}
 case'bail':if(!mine||S.st!=='roll'||!P.jail||P.money<BAIL)return null;P.jail=0;charge(me,BAIL,-1);ev('free',{p:me});return ok();
 case'card':if(!mine||S.st!=='roll'||!P.jail||!P.cards)return null;P.jail=0;P.cards--;ev('free',{p:me});return ok();
 case'buy':{const t=TILES[P.pos];if(!mine||S.st!=='buy'||P.money<t.p)return null;P.money-=t.p;give(t.i,me);ev('buy',{p:me,i:t.i,amt:t.p});S.st='x';after();return ok()}
 case'skip':if(!mine||S.st!=='buy'||S.cfg.auc)return null;S.st='x';after();return ok();
 case'auction':{if(!mine||S.st!=='buy'||!S.cfg.auc)return null;S.st='auction';S.auc={t:P.pos,bid:0,by:-1};ev('auc',{i:P.pos});return ok()}
 case'bid':{const A=S.auc;if(S.st!=='auction'||A.by===me)return null;const b=A.bid+(a.d|0);if(![2,10,100].includes(a.d|0)||b>P.money||(a.b!==undefined&&a.b!==A.bid))return null;A.bid=b;A.by=me;ev('bid',{p:me,amt:b});return ok()}
 case'aucend':if(S.st!=='auction'||a.rev!==S.rev)return null;aucEnd();return ok();
 case'more':if(!S.cfg.clock||mine||S.xt)return null;S.xt=60;ev('note',{x:`${P.name} ${S.pl[S.turn].name} üçün 1 dəqiqə əlavə etdi`});return ok();
 case'timeout':{const p=S.turn,x=S.pl[p];if(!S.cfg.clock||a.rev!==S.rev||x.bot||S.st==='auction')return null;x.to++;x.res=0;ev('late',{p,k:x.to});if(x.to>=2){bust(p,-1);return ok()}
  if(S.st==='debt'){S.xt=60;return ok()}
  if(S.st==='roll'){const k=x.jail,d=[1+rnd(6),1+rnd(6)];S.dice=d;ev('dice',{p,d});if(k&&d[0]!==d[1]&&k<3){x.jail++;ev('stay',{p})}else{if(k){x.jail=0;ev('free',{p})}walk(p,d[0]+d[1]);land(p)}}
  if(S.phase==='play'&&S.st!=='debt'&&S.turn===p){S.dbl=0;next()}return ok()}
 case'build':if(!can(S,me,'build',a.i)||S.st==='debt'||S.st==='auction')return null;P.money-=TILES[a.i].h;S.own[a.i].h++;ev('build',{p:me,i:a.i,h:S.own[a.i].h});return ok();
 case'sell':if(!can(S,me,'sell',a.i))return null;P.money+=TILES[a.i].h/2;S.own[a.i].h--;ev('sell',{p:me,i:a.i,h:S.own[a.i].h});return ok();
 case'mort':if(!can(S,me,'mort',a.i))return null;P.money+=TILES[a.i].p/2;S.own[a.i].m=1;ev('mort',{p:me,i:a.i,m:1});return ok();
 case'unmort':if(!can(S,me,'unmort',a.i)||S.st==='debt'||S.st==='auction')return null;P.money-=Math.ceil(TILES[a.i].p*.55);S.own[a.i].m=0;ev('mort',{p:me,i:a.i,m:0});return ok();
 case'sellprop':{if(!can(S,me,'sellprop',a.i)||S.st==='auction')return null;const v=Math.floor(TILES[a.i].p/2);P.money+=v;delete S.own[a.i];S.trades=S.trades.filter(t=>tradeOk(S,t));ev('sellprop',{p:me,i:a.i,amt:v});return ok()}
 case'settle':{const D=S.debt;if(S.st!=='debt'||D.p!==me||P.money<D.amt)return null;S.debt=null;S.st='x';charge(me,D.amt,D.to);if(D.go){walk(me,D.go);land(me)}else after();return ok()}
 case'bankrupt':{const D=S.debt&&S.debt.p===me?S.debt:null;bust(me,D?D.to:-1);return ok()}
 case'trade':{const b=a.b|0,y=S.pl[b];if(S.st==='auction'||!y||y.out||b===me||S.trades.some(t=>t.a===me))return null;const u=l=>[...new Set(Array.isArray(l)?l:[])],T={id:S.seq+1,a:me,b,ga:u(a.ga),gb:u(a.gb),ma:Math.max(0,a.ma|0),mb:Math.max(0,a.mb|0),ca:Math.max(0,a.ca|0),cb:Math.max(0,a.cb|0)};
  if(!tradeOk(S,T)||!(T.ga.length+T.gb.length+T.ca+T.cb))return null;if(a.re)S.trades=S.trades.filter(t=>!(t.id===a.re&&t.b===me));S.trades.push(T);ev('offer',{p:me,to:b});return ok()}
 case'accept':{const T=S.trades.find(t=>t.id===a.id);if(!T||T.b!==me||S.st==='auction')return null;S.trades=S.trades.filter(t=>t!==T);if(!tradeOk(S,T))return ok();const A=S.pl[T.a];A.money+=T.mb-T.ma;P.money+=T.ma-T.mb;A.cards+=T.cb-T.ca;P.cards+=T.ca-T.cb;T.ga.forEach(i=>S.own[i].p=T.b);T.gb.forEach(i=>S.own[i].p=T.a);S.trades=S.trades.filter(t=>tradeOk(S,t));ev('deal',{p:T.a,to:T.b});return ok()}
 case'reject':{const T=S.trades.find(t=>t.id===a.id);if(!T||(T.b!==me&&T.a!==me))return null;S.trades=S.trades.filter(t=>t!==T);ev('nodeal',{p:me});return ok()}
 case'end':if(!mine||S.st!=='end')return null;P.res=Math.min(RES,Math.max(0,P.res-Math.max(0,(a.used|0)-FREE))+20);P.to=0;next();return ok()}
 return null}
function tradeOk(S,T){const f=(l,p)=>l.every(i=>{const o=S.own[i],t=TILES[i];return o&&o.p===p&&(!t.g||grp(t.g).every(j=>!S.own[j]||!S.own[j].h))});return f(T.ga,T.a)&&f(T.gb,T.b)&&S.pl[T.a].money>=T.ma&&S.pl[T.b].money>=T.mb&&S.pl[T.a].cards>=T.ca&&S.pl[T.b].cards>=T.cb}
// botun qərarı: kimin adından, hansı hərəkət
function val(S,p,i){const t=TILES[i];let v=t.p;if(t.g){const g=grp(t.g),m=g.filter(j=>j!==i&&owner(S,j)===p).length;v*=m===g.length-1?2.1:m?1.35:1;if(['or','rd'].includes(t.g))v*=1.1;const o=g.map(j=>owner(S,j)).filter(x=>x>=0&&x!==p);if(o.length===g.length-1&&new Set(o).size===1)v*=1.4}else if(t.k==='rail')v*=1+.15*TILES.filter(x=>x.k==='rail'&&owner(S,x.i)===p).length;return v}
function raise(S,p){for(const i in S.own)if(can(S,p,'mort',+i)&&!(TILES[i].g&&full(S,p,TILES[i].g)))return{t:'mort',i:+i};for(const w of['sell','mort','sellprop'])for(const i in S.own)if(can(S,p,w,+i))return{t:w,i:+i};return null}
function bot(S){if(S.phase!=='play')return null;const B=(p,a)=>S.pl[p].bot?{id:S.pl[p].id,a}:null;
 if(S.st!=='auction'){const T=S.trades.find(t=>S.pl[t.b].bot);if(T){const g=T.ga.reduce((x,i)=>x+val(S,T.b,i),T.ma),l=T.gb.reduce((x,i)=>{const t=TILES[i],gg=t.g?grp(t.g):[];const helps=t.g&&gg.every(j=>j===i||T.gb.includes(j)||owner(S,j)===T.a);return x+val(S,T.b,i)*(helps?1.25:1.05)},T.mb);return{id:S.pl[T.b].id,a:{t:mate(S,T.a,T.b)||g+40*T.ca>=l+40*T.cb?'accept':'reject',id:T.id}}}}
 if(S.st==='debt'){const p=S.debt.p;if(!S.pl[p].bot)return null;if(S.pl[p].money>=S.debt.amt)return B(p,{t:'settle'});return B(p,raise(S,p)||{t:'bankrupt'})}
 if(S.st==='auction'){const A=S.auc;let c=[];S.pl.forEach((q,p)=>{if(!q.bot||q.out||p===A.by||(A.by>=0&&mate(S,p,A.by)))return;const mx=Math.min(q.money-60,val(S,p,A.t)*.95),d=A.bid<mx*.5&&A.bid+100<=mx*.8?100:A.bid+10<=mx?10:0;if(d)c.push([p,d])});if(!c.length)return null;const[p,d]=c[S.rev%c.length];return{id:S.pl[p].id,a:{t:'bid',d,b:A.bid}}}
 const p=S.turn,x=S.pl[p];if(!x.bot)return null;
 if(S.st==='roll'){if(x.jail){if(x.cards)return B(p,{t:'card'});if(x.money>350&&S.turns<S.pl.length*18)return B(p,{t:'bail'})}return B(p,{t:'roll'})}
 if(S.st==='buy'){const t=TILES[x.pos];return B(p,{t:x.money-t.p>=(val(S,p,t.i)>t.p*1.3?0:120)?'buy':S.cfg.auc?'auction':'skip'})}
 if(S.st==='end'){let best=null;for(const i in S.own)if(can(S,p,'build',+i)&&x.money-TILES[i].h>=180){const sc=(S.own[i].h<3?1000:0)+TILES[i].p;if(!best||sc>best.sc)best={i:+i,sc}}if(best)return B(p,{t:'build',i:best.i});
  for(const i in S.own)if(S.own[i].p===p&&S.own[i].m&&x.money>TILES[i].p+350)return B(p,{t:'unmort',i:+i});
  if(S.turns%5===p%5&&S.tb!==S.turns){for(const g in G){const gr=grp(g),mis=gr.filter(i=>owner(S,i)!==p);if(mis.length===1&&owner(S,mis[0])>=0&&!mate(S,owner(S,mis[0]),p)&&!full(S,p,g)){const b=owner(S,mis[0]);if(gr.some(j=>S.own[j]&&S.own[j].h))continue;const pr=Math.round(TILES[mis[0]].p*(1.9+Math.min(1.5,(S.round||1)/20))/10)*10,k=S.turns+':'+p;if(x.money>pr+120&&!S.pl[b].out&&asked[S.code]!==k){asked[S.code]=k;return B(p,{t:'trade',b,ga:[],gb:[mis[0]],ma:pr,mb:0})}}}}
  if(S.trades.some(t=>t.a===p))return null;
  return B(p,{t:'end'})}
 return null}
const asked={};
root.Eng={CFG,CASH,FREE,RES,mate,infl,TILES,G,START,BAIL,MAXP,create,reduce,bot,rent,can,full,grp,owner,worth,val};
if(typeof module!=='undefined')module.exports=root.Eng;
})(typeof window!=='undefined'?window:globalThis);
