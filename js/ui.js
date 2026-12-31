// İnterfeys: ekranlar, hadisə növbəsi (animasiyalar), botların idarəsi
{
const $=i=>document.getElementById(i),D=Scene3D,T=Eng.TILES,L=Chars.LIST,esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),m=n=>Math.round(n).toLocaleString('az').replace(/,/g,'.')+' ₼';
let S=null,seen=-1,seenE=-1,wheel=null,pipT=0,busy=false,ch=+(Net.store.get('bs_ch')||0)%6,dlg=null,tr=null,big=false,shown=null,sentAt=0,lastBot='',ended=false;
const me=()=>S?S.pl.findIndex(p=>p.id===Net.id):-1,col=p=>L[S.pl[p].ch].col,nm=p=>S.pl[p].name;
// ---- başlanğıc
const rch=()=>{$('ch').innerHTML=L.map((c,i)=>`<button data-c="${i}" aria-pressed="${i===ch}" style="border-color:${c.col}">${c.name}<small>${c.role}</small></button>`).join('')};
$('nm').value=Net.store.get('bs_nm')||'';rch();
$('ch').onclick=e=>{const b=e.target.closest('button');if(!b)return;Sound.unlock();ch=+b.dataset.c;Net.store.set('bs_ch',ch);rch();D.choose(ch)};
const err=t=>{$('err').textContent=t||'';$('err').hidden=!t},lock=v=>['host','join','solo','res'].forEach(i=>$(i).disabled=v);
const who=()=>{const n=$('nm').value.trim()||L[ch].name;Net.store.set('bs_nm',$('nm').value.trim());return{t:'join',name:n,ch}};
const go=async f=>{Sound.unlock();err('');lock(true);try{await f()}catch(e){err(e&&e.message&&/[a-zəöüğışç]/i.test(e.message)&&!e.code?e.message:'Alınmadı. Bir az sonra yenidən yoxla.')}lock(false)};
$('host').onclick=()=>go(()=>Net.host(who()));
$('join').onclick=()=>go(async()=>{const c=$('cd').value.trim().toUpperCase();if(!/^[A-Z2-9]{5}$/.test(c))throw Error('5 simvollu otaq kodunu yaz.');try{await Net.join(c,who())}catch(e){if(/başlayıb/.test(e.message)&&Net.reuse(c))await Net.join(c,who());else throw e}});
$('cd').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
$('solo').onclick=()=>go(async()=>{Net.local(who());for(let i=0;i<3;i++)Net.send({t:'addbot',names:L.map(c=>c.name)})});
$('res').onclick=()=>go(()=>Net.resume());
if(Net.saved())$('res').hidden=false;
const h=location.hash.slice(1).toUpperCase();if(/^[A-Z2-9]{5}$/.test(h))$('cd').value=h;
Chars.real=Net.store.get('bs_real')==='1';
D.init($('cv'),i=>{if(S&&S.phase!=='lobby'&&!dlg){D.unlock();tile(i)}});
D.parade().then(()=>{$('ld').hidden=true;if(!S||S.phase==='lobby')D.choose(ch)});D.choose(ch);
{let k=0;for(let i=0;i<6;i++)D.actor('s'+i).ready.then(()=>{$('ld').firstChild.style.width=(++k/6*100)+'%'},()=>{$('ld').hidden=true;err('Personajlar yüklənmədi. Səhifəni yenilə.')})}
// ---- vəziyyət
Net.onStatus(t=>{$('st').textContent=t;$('st').hidden=!t;if(t&&/icazə|saxlan/.test(t))setTimeout(()=>$('st').hidden=true,5000)});
Net.onState(N=>{const old=S;S=N;$('home').hidden=true;
 if(N.phase==='lobby'){if(!old||old.phase!=='lobby'){seen=N.seq;$('hud').hidden=true}if(old&&me()<0){quit();return}seen=N.seq;lobby();return}
 if(dlg==='lobby')close();
 emotes(N,!!old&&old.phase!=='lobby'&&seenE>=0);
 if($('hud').hidden||seen<0){const fresh=old&&old.phase==='lobby';D.enter();$('hud').hidden=false;seen=fresh?N.seq-N.ev.filter(e=>e.t==='start'||e.t==='turn').length:N.seq;D.clearActors();if(fresh){Sound.turn()}busy=true;setup(N).then(()=>{busy=false;D.fpv(900);pump()});}
 pump()});
async function setup(N){D.time(clockOf(N));await Promise.all(N.pl.map((p,i)=>p.out?0:D.addActor(i,p.ch,p.name,p.pos,p.jail).then(a=>{if(p.jail&&!a.lying)D.down(i);if(i===me())D.setMe(i)})));D.setMe(me());sync(N);Sound.sea();hud()}
const clockOf=N=>{const r=((N.round||1)-1)+(N.rt||0)/Math.max(1,N.pl.filter(p=>!p.out).length);return(.12+r*.085)%1};
function sync(N){D.time(clockOf(N));if(!N.pl.some(p=>p.jail&&!p.out))D.cage(false);for(const t of T){const o=N.own[t.i];D.flag(t.i,o?L[N.pl[o.p].ch].col:null,o&&o.m);if(t.k==='street')D.build(t.i,o?o.h:0)}}
const toast=(t,c='')=>{const d=document.createElement('div');d.className=c;d.textContent=t;$('toast').append(d);while($('toast').children.length>3)$('toast').firstChild.remove();setTimeout(()=>d.remove(),3200)};
async function pump(){if(busy)return;busy=true;try{let e;if(S&&S.phase!=='lobby'&&S.seq-seen>16)seen=S.seq-2;while(S&&(e=S.ev.find(x=>x.n>seen&&x.t!=='emote'))){seen=e.n;const g=S.code;try{await play(e)}catch(x){console.error(x)}if(!S||S.code!==g)break}}finally{busy=false}if(S&&S.phase!=='lobby'){sync(S);S.pl.forEach((p,i)=>!p.out&&D.fix(i,p.pos,p.jail));D.active(S.phase==='play'?S.turn:-1);cap('');if(S.phase!=='over')D.fpv();hud();drive()}}
async function play(e){const p=e.p,N=p>=0?nm(p):'';act('');
 switch(e.t){
 case'turn':D.active(p);cap('');D.fpv();if(p===me()){Sound.turn();toast('Sənin növbəndir')}await D.wait(350);break;
 case'dice':D.unlockSoft&&D.unlockSoft();cap(p===me()?'Zəri sən atırsan, hamı baxır':`${N} zər atır`,p);await D.roll(p,e.d,e.n);cap(`${N}: ${e.d[0]+e.d[1]} xana gedir`,p);toast(`${N}: ${e.d[0]} + ${e.d[1]} = ${e.d[0]+e.d[1]}${e.d[0]===e.d[1]?', qoşa!':''}`);break;
 case'move':await D.run(p,e.from,e.to,e.back);cap(`${N}: ${T[e.to].n}`,p);break;
 case'buy':money();Sound.coin();D.coins(p);toast(`${N} ${T[e.i].n} aldı: ${m(e.amt)}`,'g');if(!e.auc){const c=D.crouch(p);await D.wait(900);sync(S);await c}else sync(S);break;
 case'pay':money();Sound.lose();toast(e.to>=0?`${N} → ${nm(e.to)}: ${m(e.amt)}`:`${N} banka ${m(e.amt)} ödədi`,'b');await D.wait(650);break;
 case'gain':money();Sound.coin();D.coins(p);toast(e.go?`${N} ${e.amt>200?'düz Starta düşdü':'Startdan keçdi'}: +${m(e.amt)}`:`${N}: +${m(e.amt)}`,'g');await D.wait(450);break;
 case'card':{Sound.card();$('card').innerHTML=`<div class="${e.k}"><h3>${e.k==='luck'?'Şans':'Xəzinə'}</h3>${esc(e.x)}</div>`;await D.wait(2300);$('card').innerHTML='';break}
 case'jail':Sound.jail();toast(`${N} həbsxanaya düşdü`,'b');await D.toJail(p);break;
 case'free':toast(`${N} azadlığa çıxdı`,'g');{const a=D.actor(p);if(a){await D.up(a)}}break;
 case'stay':toast(`${N} hələ həbsdədir`);await D.wait(500);break;
 case'build':Sound.build();if(e.h===5)D.coins(p,'confetti');toast(e.h===5?`${N}: ${T[e.i].n} — otel!`:`${N}: ${T[e.i].n} — ${e.h} ev`,'g');D.build(e.i,e.h);D.crouch(p);money();await D.wait(700);break;
 case'sell':D.build(e.i,e.h);money();toast(`${N} bina satdı: ${T[e.i].n}`);await D.wait(250);break;
 case'mort':money();toast(e.m?`${N} girov qoydu: ${T[e.i].n}`:`${N} girovdan çıxardı: ${T[e.i].n}`);await D.wait(250);break;
 case'auc':Sound.card();toast(`Hərrac: ${T[e.i].n}`);await D.wait(500);break;
 case'noauc':toast('Heç kim almadı');break;
 case'debt':Sound.lose();toast(`${N} borcunu ödəyə bilmir: ${m(e.amt)}`,'b');await D.wait(700);break;
 case'offer':toast(`${N} → ${nm(e.to)}: mübadilə təklifi`);break;
 case'deal':Sound.coin();toast(`Razılaşdılar: ${N} və ${nm(e.to)}`,'g');sync(S);D.coins(p,'confetti');D.coins(e.to,'confetti');money();await D.wait(600);break;
 case'nodeal':toast('Mübadilə baş tutmadı');break;
 case'vac':toast(e.amt?`${N} tətildə, kassadakı ${m(e.amt)} onundur!`:`${N} tətilə çıxdı, növbəti növbəni buraxır`,'g');if(e.amt)D.coins(p,'confetti');await D.wait(900);break;
 case'vacskip':toast(`${N} tətildədir, növbəsi keçdi`);await D.wait(500);break;
 case'bid':Sound.coin();toast(`${N}: ${m(e.amt)}`);break;
 case'late':Sound.lose();toast(e.k>1?`${N} iki dəfə vaxtı ötürdü və oyundan çıxdı`:`${N} vaxtı ötürdü, oyun onun yerinə oynayır`,'b');await D.wait(700);break;
 case'sellprop':money();Sound.coin();toast(`${N} banka satdı: ${T[e.i].n}, +${m(e.amt)}`);await D.wait(250);break;
 case'infl':toast(`Bakıda qiymətlər qalxdı: icarə ×${e.x}`,'b');await D.wait(900);break;
 case'bust':Sound.lose();toast(`${N} müflis oldu`,'b');D.watch(p);await D.down(p);await D.wait(900);break;
 case'win':Sound.win();cap(`${N} qalib gəldi!`,p);{const a=D.actor(p);if(a){await D.up(a);D.watch(p);a.loop('dance')}}D.coins(p,'confetti');setTimeout(()=>D.coins(p,'confetti'),900);await D.wait(1500);break;
 case'note':toast(e.x);break;
 case'reset':D.clearActors();await setup(S);break}}
// ---- ortaq kadrın yazısı
function cap(t,p){const c=$('cap');c.hidden=!t;c.textContent=t||'';if(t&&p>=0)c.style.setProperty('--c',col(p))}
// ---- emotlar: növbə gözləmir, o anda hamıda görünür
const EM=[['wave','Salam','M7 12V6.500a1.500 1.500 0 013 0V11V4.500a1.500 1.500 0 013 0V11V5.500a1.500 1.500 0 013 0V12V8.500a1.500 1.500 0 013 0V15c0 4-2.500 6.500-6 6.500S8 20 6 17l-2.500-3.500a1.500 1.500 0 012.500-1.700L7 13'],['dance','Rəqs','M13 2.500a1.800 1.800 0 100 3.600 1.800 1.800 0 000-3.600M4 9l5.500 1.500L13 8l4 3 3.500-3.500M12 9l-1.500 6 4.500 2-1 5M10.500 15L6 21'],['laugh','Gülüş','M12 2.500a9.500 9.500 0 100 19 9.500 9.500 0 000-19M7 10l2-1.500L11 10M13 10l2-1.500L17 10M7 13.500h10a5 5 0 01-10 0']];
function emotes(N,live){for(const e of N.ev)if(e.t==='emote'&&e.n>seenE&&live&&!$('hud').hidden)showEmote(e.p,e.e);seenE=N.seq}
async function showEmote(p,k){if(!S||!S.pl[p])return;const mine=p===me(),ok=D.emote(p,k);const a=D.actor(p);if(!a||a.mv)return;const b=$('pip');b.hidden=false;b.style.setProperty('--c',col(p));b.lastElementChild.textContent=(mine?'Sən':nm(p))+': '+EM.find(x=>x[0]===k)[1];D.pip(p,b.firstElementChild);clearTimeout(pipT);const my=pipT=setTimeout(()=>{},0);await ok;if(pipT===my){b.hidden=true;D.pip(null)}}
let lastE=0;const sendE=k=>{if(Date.now()-lastE<1500)return;lastE=Date.now();Net.send({t:'emote',e:k})};
$('wh').innerHTML=EM.map(([k,t,d],i)=>`<button data-e="${k}" style="--a:${-90+i*120}deg"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${t}<kbd>${i+1}</kbd></button>`).join('')+'<i>R</i>';
function openW(){const i=me();if(!S||S.phase==='lobby'||i<0||S.pl[i].out||wheel||dlg)return;wheel={x:0,y:0,k:-1,t:Date.now()};$('wh').hidden=false;D.wheel=(dx,dy)=>{wheel.x+=dx;wheel.y+=dy;const r=Math.hypot(wheel.x,wheel.y);if(r>25){const a=(Math.atan2(wheel.y,wheel.x)*180/Math.PI+90+420)%360;sel(Math.floor(a/120)%3);if(r>80){wheel.x*=80/r;wheel.y*=80/r}}}}
const sel=k=>{wheel.k=k;[...$('wh').querySelectorAll('button')].forEach((b,i)=>b.classList.toggle('on',i===k))};
function closeW(go){if(!wheel)return;const k=wheel.k;wheel=null;D.wheel=null;$('wh').hidden=true;$('wh').querySelectorAll('button').forEach(b=>b.classList.remove('on'));if(go&&k>=0)sendE(EM[k][0])}
$('wh').onclick=e=>{const b=e.target.closest('button');if(b)sendE(b.dataset.e);closeW()};$('wh').onpointerover=e=>{const b=e.target.closest('button');if(b&&wheel&&e.pointerType==='mouse')sel(EM.findIndex(x=>x[0]===b.dataset.e))};$('wh').onpointerleave=()=>wheel&&!D.locked&&sel(-1);
addEventListener('keyup',e=>{if(e.code==='KeyR'&&wheel&&(wheel.k>=0||Date.now()-wheel.t>450))closeW(true)});
// nişangah: baxdığın xananın adı
D.onLock=v=>{$('aim').hidden=!v;$('lk').textContent=v?'Esc: siçanı burax':'Klik: baxışı siçana bağla'};
setInterval(()=>{if(!S||!D.locked){$('aim').lastElementChild.textContent='';return}const i=D.aim(),t=T[i];let x='';if(t){const o=S.own[i];x=t.n+(t.p&&t.k!=='tax'?` · ${o?nm(o.p)+(o.m?' (girov)':''):m(t.p)}`:'')}$('aim').lastElementChild.textContent=x},120);
// ---- botlar və ləngiyən oyunçular
function drive(){if(!S||S.phase!=='play')return;const b=Eng.bot(S);const hum=S.pl.map((p,i)=>i).filter(i=>!S.pl[i].bot&&!S.pl[i].out),all=S.pl.findIndex(p=>p.id===Net.id);
 const rank=Net.mode==='db'?Math.max(0,hum.length?hum.indexOf(all):all):Net.isHost?0:-1;if(rank<0)return;const rev=S.rev,g=S.code;
 const w=!b&&S.trades.find(t=>S.pl[t.a].bot&&!S.pl[t.b].bot&&S.turn===t.a);const a=b?{...b.a,as:b.id}:w?{t:'reject',id:w.id,as:S.pl[w.a].id}:null;if(!a)return;const key=g+rev;if(lastBot===key)return;lastBot=key;
 setTimeout(()=>{if(S&&S.code===g&&S.rev===rev)Net.send(a)},(w?30000:S.st==='auction'?800:650)/D.speed+rank*7000)}
setInterval(()=>{if(S&&S.phase==='play'&&!busy){const w=S.st==='auction'?-1:waiting();if(w>=0&&w!==me()&&!S.pl[w].bot&&Date.now()-S.at>45000&&!$('bot').querySelector('[data-a=tobot]'))hud();if(Net.mode==='db'&&Date.now()-S.at>20000)drive()}},4000);
const waiting=()=>S.st==='debt'?S.debt.p:S.turn;
// ---- saatlar: hər cihaz özü ölçür, qərarı otağı idarə edən cihaz göndərir
const AUC=8;let aK='',aT=0,tK='',tT=0,sentK='';
const used=()=>Math.floor((Date.now()-tT)/1000);
const rankOf=()=>{if(Net.mode!=='db')return Net.isHost?0:-1;const h=S.pl.map((p,i)=>i).filter(i=>!S.pl[i].bot&&!S.pl[i].out),k=h.indexOf(me());return k<0?h.length:k};
setInterval(()=>{if(!S||S.phase!=='play'||busy)return;const el=$('clk'),r=rankOf();
 if(S.st==='auction'){const k=S.code+S.auc.t+'/'+S.auc.bid+'/'+S.auc.by+'/'+S.turns;if(k!==aK){aK=k;aT=Date.now()}const l=AUC-(Date.now()-aT)/1000;if(el){el.firstChild.style.width=Math.max(0,l/AUC*100)+'%';el.lastChild.textContent=Math.max(0,Math.ceil(l))+' san'}if(l<-(r*3)&&r>=0&&sentK!==k+S.rev){sentK=k+S.rev;Net.send({t:'aucend',rev:S.rev})}return}
 const k=S.code+S.turns+'/'+S.dbl;if(k!==tK){tK=k;tT=Date.now()}const x=S.pl[S.turn];if(!S.cfg.clock||x.bot){if(el)el.hidden=true;return}
 const tot=Eng.FREE+x.res+(S.xt||0)+(S.st==='debt'?60:0),l=tot-(Date.now()-tT)/1000;if(el){el.hidden=l>45&&S.turn!==me();el.classList.toggle('hot',l<15);el.firstChild.style.width=Math.max(0,l/tot*100)+'%';el.lastChild.textContent=Math.max(0,Math.ceil(l))+' san'}
 if(l<-(r*4)&&r>=0&&sentK!==k+S.rev){sentK=k+S.rev;Net.send({t:'timeout',rev:S.rev})}},250);
const CLK='<div id="clk"><i></i><span></span></div>';
// ---- HUD
const TM=['','Qırmızı','Mavi','Yaşıl'],TC=['','#d8263c','#2f86ea','#1fae74'],tm=p=>S.cfg.team&&p.tm?` <u style="background:${TC[p.tm]}">${TM[p.tm]}</u>`:'';
function money(){$('pls').innerHTML=S.pl.map((p,i)=>`<button class="pl${i===S.turn&&S.phase==='play'?' on':''}${p.out?' out':''}" data-p="${i}"><i style="background:${col(i)}"></i>${esc(p.name)}${tm(p)}<b>${p.out?'Müflis':m(p.money)}</b>${p.out?'':`<em>${p.jail?'Həbsdə':p.vac?'Tətildə':Object.values(S.own).filter(o=>o.p===i).length+' mülk'}</em>`}</button>`).join('')}
const act=h=>{$('bot').innerHTML=h;$('bot').hidden=!h;if(!h)D.hold(false);const b=[...$('bot').querySelectorAll('button:not(:disabled)')].filter(x=>!['bust','quit'].includes(x.dataset.a));b.slice(0,3).forEach((x,i)=>x.insertAdjacentHTML('beforeend',`<kbd>${['Boşluq','E','Q'][i]}</kbd>`))};
const B=(a,t,c='',x='')=>`<button data-a="${a}" class="${c}" ${x}>${t}</button>`;
function hud(){if(!S||S.phase==='lobby')return;money();const i=me(),P=S.pl[i],w=waiting(),mine=w===i;D.hold(mine&&S.phase==='play'&&S.st==='roll'&&!(P&&P.bot));
 if(dlg==='props')props();const of=S.trades.find(t=>t.b===i);if(dlg==='offer'&&(!of||of.id!==offId||S.st==='auction'))close();if(of&&!dlg&&S.st!=='auction')offer(of);
 if(S.phase==='over'){act(`<h2>${S.cfg.team&&S.pl[S.win].tm?TM[S.pl[S.win].tm]+' komanda':esc(nm(S.win))} Bakının sahibi oldu!</h2><div class="row">${i>=0?B('again','Yenidən oyna','r big'):''}${B('quit','Əsas ekran')}</div>`);return}
 const side=i>=0&&P&&!P.out?B('props','Mülklərim')+(S.trades.some(t=>t.a===i)?B('untrade','Təklifi geri götür'):B('trade','Mübadilə','',S.st==='auction'?'disabled':'')):'';let t='';
 if(P&&P.bot===1)t=`<h2>Sənin yerinə bot oynayır</h2>${B('back','Oyuna qayıt','r big')}`;
 else if(S.st==='auction'){const A=S.auc,can=P&&!P.out&&A.by!==i;t=`<h2>Hərrac: ${T[A.t].n} (${m(T[A.t].p)})</h2><p>${A.by>=0?`Ən yüksək təklif: ${m(A.bid)}, ${A.by===i?'sən':esc(nm(A.by))}`:'Hələ təklif yoxdur, ilk təklifi sən ver'}</p>${CLK}`+(P&&!P.out?`<div class="row">${[2,10,100].map(d=>B('bid','+'+d+' → '+m(A.bid+d),'s',`data-d="${d}" ${!can||A.bid+d>P.money?'disabled':''}`)).join('')}</div>`:'')}
 else if(!mine)t=`<h2>Növbə: ${esc(nm(w))}</h2><p>${P&&P.out?'Sən müflis olmusan, oyunu izləyirsən.':S.st==='debt'?`${m(S.debt.amt)} borcu ödəməyə çalışır.`:S.pl[w].bot?'Fikirləşir…':'Gedişi gözlənilir.'}</p>${CLK}${i>=0&&P&&!P.out?`<div class="row">${side}${S.cfg.clock&&!S.pl[w].bot&&!S.xt?B('more','+1 dəqiqə ver'):''}${!S.pl[w].bot&&Date.now()-S.at>45000?B('tobot','Əvəzinə bot oynasın','s'):''}</div>`:''}`;
 else if(S.st==='debt')t=`<h2>Borcun: ${m(S.debt.amt)}</h2><p>Bina sat, mülkü ${S.cfg.mort?'girov qoy və ya ':''}banka sat, ya da mübadilə et, sonra ödə.</p>${CLK}<div class="row">${B('settle','Ödə','r big',P.money<S.debt.amt?'disabled':'')}${side}${B('bust','Müflis ol')}</div>`;
 else if(S.st==='buy'){const x=T[P.pos];t=`<h2>${x.n}: ${m(x.p)}</h2><p>${x.rent?`İcarəsi ${m(x.rent[0]*Eng.infl(S))}, otellə ${m(x.rent[5]*Eng.infl(S))}.`:x.k==='rail'?'Nə qədər çox nəqliyyat məntəqən olsa, icarə o qədər artır.':'İcarə zərdəki xala görə hesablanır.'} ${S.cfg.auc?'Almasan, hərraca çıxır.':'Almasan, sahibsiz qalır.'}</p>${CLK}<div class="row">${B('buy','Al','r big',P.money<x.p?'disabled':'')}${S.cfg.auc?B('auction','Hərraca çıxar'):B('skip','Alma')}${side}</div>`}
 else if(S.st==='roll')t=P.jail?`<h2>Həbsxanadasan</h2><p>Qoşa at (${P.jail}/3), 50 ₼ ödə və ya kart işlət. Üçüncü atışda pulsuz çıxırsan.</p>${CLK}<div class="row">${B('roll','Zər at','r big')}${B('bail','50 ₼ ödə','',P.money<50?'disabled':'')}${P.cards?B('card','Kart işlət','s'):''}${side}</div>`:`<h2>${S.dbl?'Qoşa düşdü, bir də at!':'Sənin növbəndir'}</h2>${CLK}<div class="row">${B('roll','Zər at','r big')}${side}</div>`;
 else t=`<h2>${P.vac?'Tətildəsən, növbəti növbəni buraxacaqsan':T[P.pos].n}</h2>${CLK}<div class="row">${B('end','Növbəni bitir','r big')}${side}</div>`;act(t)}
$('bot').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a;Sound.unlock();
 if(a==='props')return props();if(a==='trade')return trade();if(a==='quit')return quit();if(a==='bust')return ask('Müflis olmaq istəyirsən?','Bütün mülklərin gedəcək və oyundan çıxacaqsan.','Müflis ol',()=>Net.send({t:'bankrupt'}));
 const x={t:a};if(a==='bid'){x.d=+b.dataset.d;x.b=S.auc.bid}if(a==='end')x.used=used();if(a==='untrade'){const t=S.trades.find(t=>t.a===me());if(!t)return;x.t='reject';x.id=t.id}if(a==='tobot')x.i=waiting();$('bot').querySelectorAll('button').forEach(q=>q.disabled=true);Net.send(x).then(r=>{if(!r&&!busy)hud()})};
$('pls').onclick=e=>{const b=e.target.closest('[data-p]');if(b)props(+b.dataset.p)};
addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox')return;if(e.key==='Escape'){if(wheel)closeW();else if(dlg&&dlg!=='lobby'&&dlg!=='offer')close();return}if($('hud').hidden||e.repeat||e.ctrlKey||e.metaKey)return;
 if(e.code==='KeyR'){openW();return}if(wheel&&/^Digit[123]$/.test(e.code)){sel(+e.code[5]-1);closeW(true);return}if(dlg)return;
 if(e.code==='KeyC'||e.code==='KeyM'){$('bCam').click();return}const k={Space:0,KeyE:1,KeyQ:2}[e.code];if(k===undefined)return;const b=[...$('bot').querySelectorAll('button:not(:disabled)')].filter(x=>!['bust','quit'].includes(x.dataset.a))[k];if(b){e.preventDefault();b.click()}});
$('bCam').onclick=()=>{D.unlock();D.toMap(D.mode!=='map')};$('bSp').onclick=()=>{D.speed=D.speed===1?2:1;$('bSp').textContent=D.speed+'x'};$('bSn').onclick=()=>{Sound.on=!Sound.on;$('bSn').className=Sound.on?'':'off'};
$('bEm').onclick=$('emo').onclick=()=>wheel?closeW():openW();
$('bHp').onclick=()=>open('help',`${hd('Qaydalar')}<ul><li><b>Başlanğıc:</b> hərəyə ${m(S.cfg.cash)}. Startdan keçəndə 200 ₼, düz üstünə düşəndə 300 ₼.</li><li><b>Zər:</b> qoşa düşsə, bir də atırsan. Üç dəfə ardıcıl qoşa həbsxanaya aparır.</li><li><b>Mülk:</b> sahibsiz yeri al. ${S.cfg.auc?'Almasan, hərrac başlayır: hamı eyni anda +2, +10 və ya +100 artıra bilər, hər təklif 8 saniyəlik saatı yeniləyir.':'Hərrac sönülüdür, almasan sahibsiz qalır.'}</li><li><b>İcarə:</b> ${S.cfg.x2?'tam rəng dəstində binasız icarə iki qatdır.':'tam dəst icarəni artırmır.'} Nəqliyyat 25, 50, 100, 200 ₼; idarələr zər × 4 və ya × 10.${S.cfg.jr?' Həbsdəki oyunçu icarə yığmır.':''}</li><li><b>Tikinti:</b> tam dəst lazımdır${S.cfg.even?', evlər bərabər paylanmalıdır':''}. 4 evdən sonra otel. Bina yarı qiymətinə satılır.</li><li><b>Pul lazımdırsa:</b> ${S.cfg.mort?'girov qiymətin yarısını verir, qaytarmaq +10%. ':''}Mülkü banka yarı qiymətinə satmaq da olar.</li><li><b>Mübadilə:</b> istənilən vaxt, borcda olanda da. Mülk, pul və həbs kartı təklif et, gələn təklifin şərtini dəyişə bilərsən.</li><li><b>Çay fasiləsi:</b> növbəti növbəni buraxırsan.${S.cfg.vac?' Vergi və bank ödənişlərindən yığılan kassa sənindir.':''}</li><li><b>Həbsxana:</b> qoşa at, 50 ₼ ödə və ya kart işlət. Üçüncü atışda pulsuz çıxırsan.</li>${S.cfg.clock?'<li><b>Saat:</b> 30 saniyə və 60 saniyə ehtiyatın var. Vaxt bitsə, oyun yerinə oynayır, ikinci dəfə çıxırsan və mülklərin banka qayıdır. Dostların +1 dəqiqə verə bilər.</li>':''}${S.cfg.team?'<li><b>Komanda:</b> yoldaşına icarə yoxdur, dəstlər ortaqdır, müflis olanın mülkü yoldaşına keçir.</li>':''}<li><b>Müflislik:</b> mülklərin borclu olduğun oyunçuya, banka borcludursansa banka keçir. Sona qalan qalib gəlir.</li></ul><p style="color:var(--mut);font-size:14px">Kompüterdə: siçanla və ya oxlarla bax, Boşluq əsas düymədir, R emot çarxı, C xəritə. Telefonda: barmağını sürüşdürüb bax, xanaya toxunub qiymətinə bax, sağdakı düymə ilə emot et.</p><button data-real>Personajlar: ${Chars.real?'realist':'cizgi'} (dəyiş)</button><p style="color:var(--mut);font-size:14px">Hərəkətlər və realist modellər: Microsoft Rocketbox (MIT).</p>`);$('dl').addEventListener('click',e=>{if(!e.target.closest('[data-real]')||busy)return;Chars.real=!Chars.real;Net.store.set('bs_real',Chars.real?'1':'0');close();if(S&&S.phase!=='lobby'){busy=true;D.clearActors();setup(S).then(()=>{busy=false;pump()})}},{once:true});
$('bEx').onclick=()=>ask('Oyundan çıxırsan?',Net.mode==='local'?'Oyun yadda qalır, sonra davam edə bilərsən.':'Eyni cihazdan otaq kodu ilə geri qayıda bilərsən.','Çıx',quit);
function quit(){Net.leave();closeW();D.unlock();D.pip(null);$('pip').hidden=true;cap('');D.hold(false);S=null;seen=-1;seenE=-1;busy=false;big=false;close();$('hud').hidden=true;$('st').hidden=true;$('home').hidden=false;$('toast').innerHTML='';$('card').innerHTML='';$('res').hidden=!Net.saved();D.active(-1);D.parade().then(()=>!S&&D.choose(ch));D.choose(ch)}
// ---- pəncərələr
const hd=(t,c,x=true)=>`<div class="hd" ${c?`style="background:${c}"`:''}><h2>${t}</h2>${x?'<button data-x aria-label="Bağla">✕</button>':''}</div>`;
function open(k,h){D.unlock();closeW();dlg=k;const y=$('dl').scrollTop;$('dl').onclick=null;$('dl').onchange=null;$('dl').innerHTML=h;$('dl').scrollTop=y;$('ov').hidden=false}
function close(){dlg=null;$('ov').hidden=true;$('dl').innerHTML=''}
$('ov').addEventListener('click',e=>{if(e.target.closest('[data-x]')||(e.target===$('ov')&&dlg!=='lobby'&&dlg!=='offer'))close()});
function ask(t,p,b,f){open('ask',`${hd(t)}<p>${p}</p><div class="row"><button class="r" data-y>${b}</button><button data-x>Geri</button></div>`);$('dl').onclick=e=>{if(e.target.closest('[data-y]')){close();f()}}}
const RL=[['x2','Tam dəstə 2 qat icarə','Bütün rəng səndədirsə, binasız icarə iki qat olur'],['vac','Tətil kassası','Vergilər və bank ödənişləri yığılır, Çay fasiləsinə düşən götürür'],['auc','Hərrac','Alınmayan mülk ən çox verənə satılır'],['jr','Həbsdə icarə yoxdur','Həbsdəki oyunçu icarə yığmır'],['mort','Girov','Mülkü yarı qiymətinə girov qoymaq olur'],['even','Bərabər tikinti','Evlər dəst üzrə bərabər tikilir'],['clock','Gediş saatı','30 san + 60 san ehtiyat. İki dəfə ötürən oyundan çıxır'],['rand','Qarışıq növbə','Oyunçuların sırası təsadüfi olur'],['team','Komandalar','Komanda yoldaşına icarə yoxdur, dəstlər ortaqdır'],['infl','Qiymət artımı','20-ci dövrədən sonra icarə artır, oyun uzanmır']];let rOpen=innerWidth>700;
const badTeam=()=>S.cfg.team&&(new Set(S.pl.map(p=>p.tm)).size<2);
const rules=h=>`<details id="rl" ${rOpen?'open':''}><summary>Oyun qaydaları</summary><div class="rg"><label><span>Başlanğıc pulu</span><select id="r-cash" ${h?'':'disabled'}>${Eng.CASH.map(c=>`<option ${c===S.cfg.cash?'selected':''} value="${c}">${m(c)}</option>`).join('')}</select></label><label><span>Ən çox oyunçu</span><select id="r-max" ${h?'':'disabled'}>${[2,3,4,5,6].map(c=>`<option ${c===S.cfg.max?'selected':''}>${c}</option>`).join('')}</select></label>${RL.map(([k,t,d])=>`<label class="sw"><span>${t}<small>${d}</small></span><input type="checkbox" id="r-${k}" ${S.cfg[k]?'checked':''} ${h?'':'disabled'}></label>`).join('')}</div>${badTeam()?'<p>Başlamaq üçün ən azı iki komanda lazımdır.</p>':''}</details>`;
function lobby(){const i=me(),on=Net.mode!=='local',n=S.pl.length;const link=location.href.split('#')[0]+'#'+S.code;
 open('lobby',`${hd(on?'Otağın kodu':'Botlarla oyun',null,false)}${on?`<div class="code">${S.code}</div><p>${Net.inClaude?'Dostlarına bu səhifənin linkini və kodu göndər.':'Dostlarına linki göndər, birbaşa otağa düşsünlər.'}</p><button data-cp>${Net.inClaude?'Kodu kopyala':'Linki kopyala'}</button>`:''}
 ${S.pl.map((p,k)=>`<div class="pr"><i style="background:${col(k)}"></i><div>${esc(p.name)}${k===i?' (sən)':''}<small>${L[p.ch].name}, ${L[p.ch].role}${k===0?' · otağın sahibi':p.bot?' · bot':''}</small></div><div class="row">${S.cfg.team?`<button data-tm="${k}" ${i===0||k===i?'':'disabled'} style="background:${TC[p.tm]}">${TM[p.tm]}</button>`:''}${i===0&&k?`<button data-k="${k}">Çıxar</button>`:''}</div></div>`).join('')}
 ${rules(i===0)}
 <div class="row">${i===0?`<button class="r" data-st ${n<2||badTeam()?'disabled':''}>Oyuna başla</button><button data-ab ${n>=6?'disabled':''}>Bot əlavə et</button>`:'<p style="color:var(--mut)">Otağın sahibi oyunu başladacaq.</p>'}<button data-lv>Çıx</button></div>`);
 $('rl').ontoggle=()=>{if($('rl'))rOpen=$('rl').open};$('dl').onchange=e=>{const x=e.target;if(/^r-/.test(x.id))Net.send({t:'cfg',k:x.id.slice(2),v:x.type==='checkbox'?+x.checked:+x.value})};
 $('dl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('cp'in d){const t=Net.inClaude?S.code:link;navigator.clipboard.writeText(t).then(()=>b.textContent='Kopyalandı',()=>b.textContent=t)}else if('st'in d)Net.send({t:'start'});else if('ab'in d)Net.send({t:'addbot',names:L.map(c=>c.name)});else if(d.tm)Net.send({t:'team',i:+d.tm});else if(d.k)Net.send({t:'kick',i:+d.k});else if('lv'in d){const f=()=>quit();on&&i>0?Promise.race([Net.send({t:'kick',i}),new Promise(r=>setTimeout(r,2500))]).then(()=>S&&f()):f()}}}
const acts=i=>{const p=me();return[['build','Tik −'+m(T[i].h||0)],['sell','Sat +'+m((T[i].h||0)/2)],['mort','Girov +'+m(T[i].p/2)],['unmort','Qaytar −'+m(Math.ceil(T[i].p*.55))],['sellprop','Banka sat +'+m(Math.floor(T[i].p/2))]].filter(([w])=>Eng.can(S,p,w,i)&&!((w==='build'||w==='unmort')&&(S.st==='debt'||S.st==='auction'))).map(([w,t])=>`<button data-w="${w}" data-i="${i}">${t}</button>`).join('')};
const doAct=e=>{const b=e.target.closest('[data-w]');if(b){if(b.dataset.w==='sellprop'){const i=+b.dataset.i;return ask('Banka satırsan?',`${T[i].n} sahibsiz qalacaq, sən ${m(Math.floor(T[i].p/2))} alacaqsan.`,'Sat',()=>Net.send({t:'sellprop',i}))}b.disabled=true;Net.send({t:b.dataset.w,i:+b.dataset.i})}};
const tc=t=>t.g?Eng.G[t.g][0]:t.k==='rail'?'#24424d':'#2590c4';
let pv=null;function props(p){if(p!==undefined)pv=p;else if(dlg!=='props')pv=me();const q=pv,own=T.filter(t=>S.own[t.i]&&S.own[t.i].p===q),mine=q===me();
 open('props',`${hd(mine?'Mülklərim':esc(nm(q)),col(q)+'cc')}<p>Nağd ${m(S.pl[q].money)}, ümumi sərvət ${m(Eng.worth(S,q))}${S.pl[q].cards?`, həbsdən çıxış kartı: ${S.pl[q].cards}`:''}</p>${own.length?own.map(t=>{const o=S.own[t.i];return`<div class="pr"><i style="background:${tc(t)}"></i><div>${t.n}<small>${o.m?'Girovdadır':t.k==='util'?'Zər xalı × '+(own.filter(x=>x.k==='util').length>1?10:4):`İcarə ${m(Eng.rent(S,t.i,7))}${o.h===5?', otel':o.h?`, ${o.h} ev`:''}`}</small></div><div class="row">${mine?acts(t.i):''}</div></div>`}).join(''):'<p style="color:var(--mut)">Hələ mülk yoxdur.</p>'}`);$('dl').onclick=doAct}
function tile(i){const t=T[i],o=S.own[i],f=Eng.infl(S);let b='';if(t.rent){b=['İcarə','1 ev','2 ev','3 ev','4 ev','Otel'].map((n,h)=>`<span class="${o&&o.h===h?'now':''}">${n}</span><b class="${o&&o.h===h?'now':''}">${m(t.rent[h]*f)}</b>`).join('')+`<span>Bir evin qiyməti</span><b>${m(t.h)}</b>`}else if(t.k==='rail')b=[25,50,100,200].map((r,k)=>`<span>${k+1} məntəqə</span><b>${m(r*f)}</b>`).join('');else if(t.k==='util')b='<span>1 idarə</span><b>Zər × 4</b><span>2 idarə</span><b>Zər × 10</b>';
 const X={go:'Hər keçəndə 200 ₼ alırsan.',jail:'Sadəcə ziyarətdirsə, heç nə olmur.',free:`Tətil: növbəti növbəni buraxırsan.${S.cfg.vac?` Kassada indi ${m(S.pot)} var, bura düşən götürür.`:''}`,gojail:'Birbaşa həbsxanaya gedirsən.',luck:'Şans kartı açılır.',fund:'Xəzinə kartı açılır.',tax:t.pc?`Nağd pulunun ${t.pc}%-ni ödəyirsən.`:`Banka ${t.p} ₼ ödəyirsən.`}[t.k];
 open('tile',`${hd(t.n,t.p&&t.k!=='tax'?tc(t)+'cc':null)}${X?`<p>${X}</p>`:`<p>Qiymət ${m(t.p)}. ${o?`Sahibi: ${esc(nm(o.p))}${o.m?' (girovdadır)':''}`:'Sahibsizdir.'}</p><div class="tb">${b}</div>`}${o&&o.p===me()?`<div class="row">${acts(i)}</div>`:''}`);$('dl').onclick=e=>{if(e.target.closest('[data-w]')){const w=e.target.closest('[data-w]').dataset.w;doAct(e);if(w!=='sellprop')close()}}}
let offId=0;function trade(re){const i=me(),ot=S.pl.map((p,k)=>k).filter(k=>k!==i&&!S.pl[k].out);tr={b:re?re.a:ot[0]};const free=p=>T.filter(t=>{const o=S.own[t.i];return o&&o.p===p&&(!t.g||Eng.grp(t.g).every(j=>!S.own[j]||!S.own[j].h))});
 const lst=(p,n,on)=>free(p).map(t=>`<label class="ck"><input type="checkbox" name="${n}" value="${t.i}" ${on.includes(t.i)?'checked':''}><i style="background:${tc(t)}"></i>${t.n}</label>`).join('')+(S.pl[p].cards?`<label class="ck"><input type="checkbox" name="${n}c" value="1"><i style="background:#ffcf4a"></i>Həbsdən çıxış kartı</label>`:'')||'<p style="color:var(--mut)">Mülk yoxdur</p>';
 const draw=()=>{const q=re||{ga:[],gb:[],ma:0,mb:0};open('trade',`${hd(re?'Cavab təklifi':'Mübadilə')}${re?`<p>${esc(nm(tr.b))} ilə şərtləri dəyiş.</p>`:`<select id="tb" aria-label="Kiminlə">${ot.map(k=>`<option value="${k}" ${k===tr.b?'selected':''}>${esc(nm(k))} (${m(S.pl[k].money)})</option>`).join('')}</select>`}<div class="two"><div><b>Verirəm</b><input id="ma" type="number" min="0" max="${S.pl[i].money}" placeholder="Pul, ₼" inputmode="numeric" value="${q.mb||''}">${lst(i,'ga',q.gb)}</div><div><b>Alıram</b><input id="mb" type="number" min="0" max="${S.pl[tr.b].money}" placeholder="Pul, ₼" inputmode="numeric" value="${q.ma||''}">${lst(tr.b,'gb',q.ga)}</div></div><p id="te" style="color:#ffd0c8" hidden></p><button class="r" data-go>Təklif göndər</button>`);
  $('dl').onchange=e=>{if(e.target.id==='tb'){tr.b=+e.target.value;draw()}};$('dl').onclick=e=>{if(!e.target.closest('[data-go]'))return;const g=n=>[...$('dl').querySelectorAll(`[name=${n}]:checked`)].map(x=>+x.value);const a={t:'trade',b:tr.b,ga:g('ga'),gb:g('gb'),ca:g('gac').length,cb:g('gbc').length,ma:+$('ma').value||0,mb:+$('mb').value||0};if(re)a.re=re.id;
   if(!Eng.reduce(S,a,Net.id)){$('te').hidden=false;$('te').textContent=S.trades.some(t=>t.a===i)?'Əvvəlki təklifin hələ cavab gözləyir.':a.ga.length+a.gb.length+a.ca+a.cb?'Bu təklif mümkün deyil: pul çatmır.':'Ən azı bir mülk və ya kart seç.';return}close();Net.send(a)}};draw()}
function offer(t){offId=t.id;const l=(a,mn,c)=>[...a.map(i=>`<div class="ck"><i style="background:${tc(T[i])}"></i>${T[i].n}</div>`),mn?`<div class="ck">${m(mn)}</div>`:'',c?'<div class="ck"><i style="background:#ffcf4a"></i>Həbsdən çıxış kartı</div>':''].join('')||'<p>Heç nə</p>';open('offer',`${hd(esc(nm(t.a))+' təklif edir',null,false)}<div class="two"><div><b>Sən alırsan</b>${l(t.ga,t.ma,t.ca)}</div><div><b>Sən verirsən</b>${l(t.gb,t.mb,t.cb)}</div></div><div class="row"><button class="r" data-y>Qəbul et</button><button data-c>Şərti dəyiş</button><button data-n>İmtina et</button></div>`);$('dl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('c'in b.dataset){close();trade(t);return}close();Net.send({t:'y'in b.dataset?'accept':'reject',id:t.id})}}
window.GAME={get me(){return me()},emote:sendE,get S(){return S},get busy(){return busy},send:a=>Net.send(a)};
}
