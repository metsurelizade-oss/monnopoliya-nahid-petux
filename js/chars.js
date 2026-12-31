// Personajlar: öz dizaynımız olan cizgi adamlar (və ya realist modellər), eyni skelet animasiyaları
window.Chars=(()=>{
const T=THREE,{merge,at,rbox,mat}=Style,LIST=[
 {id:0,name:'Rauf',sex:'m',role:'Sahibkar',col:'#e8402f',skin:'#e8ab7e',hair:'#3a2418',top:'#e8402f',sl:'#e8402f',pants:'#38465f',shoe:'#f4efe6',sole:'#e8402f'},
 {id:1,name:'Elvin',sex:'m',role:'Proqramçı',col:'#2f86ea',skin:'#f0bd93',hair:'#1d1c22',top:'#3f95ee',sl:'#f0bd93',pants:'#d9c7a0',shoe:'#2a3550',sole:'#fff'},
 {id:2,name:'Kamran',sex:'m',role:'Bankir',col:'#8a5cf0',skin:'#dc9c70',hair:'#5a5560',top:'#4a3d78',sl:'#4a3d78',pants:'#3a3060',shoe:'#2a2026',sole:'#1a1418'},
 {id:3,name:'Aysel',sex:'f',role:'Dizayner',col:'#f0569b',skin:'#f3c4a0',hair:'#8c3b22',top:'#f36aa8',sl:'#fff3e6',pants:'#3f6f9e',shoe:'#ffcf4a',sole:'#fff'},
 {id:4,name:'Nigar',sex:'f',role:'Memar',col:'#1fae74',skin:'#d99a6c',hair:'#2a1a16',top:'#fff0cf',sl:'#fff0cf',pants:'#22a56f',shoe:'#8a4b2a',sole:'#f1dcae'},
 {id:5,name:'Tural',sex:'m',role:'İnşaatçı',col:'#f2a51e',skin:'#e0a276',hair:'#6b3a1c',top:'#ff8a1e',sl:'#3e5f9c',pants:'#3e5f9c',shoe:'#c98b3a',sole:'#4a3320'}];
let real=false;const anims={},models={},skels={},get=(c,k,f)=>c[k]||(c[k]=f());const js=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+' '+r.status);return r.json()});
const loader=new T.GLTFLoader();
const clips=sex=>get(anims,sex,()=>js(`assets/anim_${sex}.json`).then(j=>{const out={},B=j.bones.length;
  for(const [name,c] of Object.entries(j.clips)){const s=atob(c.d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
   const a=new Int16Array(u.buffer),times=Float32Array.from({length:c.n},(_,i)=>c.dur*i/(c.n-1)),tr=[];
   j.bones.forEach((b,k)=>{const v=new Float32Array(c.n*4);let px=0,py=0,pz=0,pw=0;for(let i=0;i<c.n;i++){const o=(i*B+k)*4;let x=a[o]/32767,y=a[o+1]/32767,z=a[o+2]/32767,w=a[o+3]/32767;if(i&&x*px+y*py+z*pz+w*pw<0){x=-x;y=-y;z=-z;w=-w}v[i*4]=px=x;v[i*4+1]=py=y;v[i*4+2]=pz=z;v[i*4+3]=pw=w}
    tr.push(new T.QuaternionKeyframeTrack(b.replace(/ /g,'_')+'.quaternion',times,v))});
   tr.push(new T.VectorKeyframeTrack('Bip01.position',times,c.p));out[name]=new T.AnimationClip(name,c.dur,tr)}return out}));
const model=id=>get(models,id,()=>new Promise((res,rej)=>loader.load(`assets/c${id}.glb`,res,null,rej)));
const toon=()=>mat('#fff',{vertexColors:true,n:.1,sc:5,rim:.28});
// ---- cizgi adam: hissələr bağlanma pozasında qurulur, hər hissə bir sümüyə bağlıdır
function build(L,def){
 const obj=[],by={};def.forEach(([n,p,t,r])=>{const b=new T.Bone();b.name=n.replace(/ /g,'_');b.position.fromArray(t);b.quaternion.fromArray(r);obj.push(b);by[n.replace('Bip01 ','')]=b;if(p>=0)obj[p].add(b)});
 const root=new T.Group();root.add(obj[0]);root.updateMatrixWorld(true);const W=n=>by[n].getWorldPosition(new T.Vector3()),V=(x,y,z)=>new T.Vector3(x,y,z);
 const body=[],head=[];let cur=body;const add=(b,g,c,m)=>{if(m)g.applyMatrix4(m);cur.push([g,c,obj.indexOf(by[b])])};
 const sph=(b,p,r,c,sx=1,sy=1,sz=1,q=12)=>add(b,new T.SphereGeometry(r,q,Math.max(6,q*.7|0)),c,at(p.x,p.y,p.z,0,0,0,sx,sy,sz));
 const limb=(b,a,e,r1,r2,c,q=10)=>{const d=e.clone().sub(a),n=d.length(),g=new T.CylinderGeometry(r2,r1,n,q,1,true);g.translate(0,n/2,0);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);add(b,g,c);sph(b,a,r1,c,1,1,1,q);sph(b,e,r2,c,1,1,1,q)};
 const mix=(p,q,t)=>p.clone().lerp(q,t),f=L.sex==='f',id=L.id;
 // gövdə
 const pe=W('Pelvis'),s1=W('Spine1'),s2=W('Spine2'),nk=W('Neck');
 sph('Pelvis',V(0,pe.y+.03,0),.175,L.pants,1.02,.82,.86,16);sph('Spine',V(0,pe.y+.17,.012),.178,id===4?L.pants:L.top,1,.95,.88,16);sph('Spine1',V(0,s1.y+.03,.012),.182,L.top,1,1,.86,16);sph('Spine2',V(0,s2.y+.03,0),.19,L.top,f?.98:1.1,.92,.82,16);

 for(const s of['L','R']){const k=s==='L'?1:-1,ua=W(s+' UpperArm'),fa=W(s+' Forearm'),h=W(s+' Hand'),th=W(s+' Thigh'),ca=W(s+' Calf'),ft=W(s+' Foot'),to=W(s+' Toe0');
  sph(s+' Clavicle',mix(W(s+' Clavicle'),ua,.8),.092,id===3?L.top:L.top,1,1,1);
  limb(s+' UpperArm',ua,fa,.08,.068,L.sl===L.skin?L.skin:L.sl);if(L.sl===L.skin)limb(s+' UpperArm',ua,mix(ua,fa,.5),.092,.094,L.top);
  limb(s+' Forearm',fa,mix(fa,h,.86),.067,.057,L.sl);if(L.sl!==L.skin)limb(s+' Forearm',mix(fa,h,.72),mix(fa,h,.86),.066,.066,id===2?'#fff':id===5?'#ffd23f':L.top);
  // əl
  const kn=W(s+' Finger2'),gl=id===5?'#ffd23f':L.skin;sph(s+' Hand',mix(h,kn,.55),.062,gl,1,1,1);sph(s+' Hand',h,.05,gl);
  for(const q of['0','1','2','3','4']){const a=W(s+' Finger'+q),b=W(s+' Finger'+q+'1'),c=W(s+' Finger'+q+'2'),e=c.clone().add(c.clone().sub(b).multiplyScalar(.75)),r=q==='0'?.024:.021;limb(s+' Finger'+q,a,b,r+.002,r,gl,7);limb(s+' Finger'+q+'1',b,c,r,r,gl,7);limb(s+' Finger'+q+'2',c,e,r,r*.95,gl,7)}
  // ayaq
  limb(s+' Thigh',V(th.x*1.02,th.y-.02,0),ca,.108,.082,L.pants);limb(s+' Calf',ca,mix(ca,ft,.86),.083,.082,L.pants);limb(s+' Calf',mix(ca,ft,.84),mix(ca,ft,.92),.09,.09,id===0?'#fff':L.pants);
  const dir=V(to.x-ft.x,0,to.z-ft.z).normalize(),yaw=Math.atan2(dir.x,dir.z),c=V(ft.x,0,ft.z).addScaledVector(dir,.055);const put=(g,col,y)=>add(s+' Foot',g,col,at(c.x,y,c.z,0,yaw,0));put(rbox(.155,.13,.25,.06,3),L.shoe,.09);put(rbox(.165,.045,.265,.022,2),L.sole,.022);sph(s+' Foot',V(ft.x,.12,ft.z),.078,L.shoe);
  const tp=c.clone().addScaledVector(dir,.1);sph(s+' Toe0',V(tp.x,.068,tp.z),.082,L.shoe,1,.72,1);
  if(id===0)add(s+' UpperArm',new T.TorusGeometry(.084,.014,6,14),'#fff',new T.Matrix4().compose(mix(ua,fa,.55),new T.Quaternion().setFromUnitVectors(V(0,0,1),fa.clone().sub(ua).normalize()),V(1,1,1)));
 }
 // geyim detalları
 const fr=(y,z)=>V(0,y,z);const Y2=s2.y;
 if(id===0){add('Spine2',new T.TorusGeometry(.105,.045,8,16),L.top,at(0,Y2+.17,-.035,1.25));add('Spine1',rbox(.19,.1,.05,.03),'#c92f22',at(0,s1.y-.03,.155));for(const k of[-1,1])limb('Spine2',V(k*.035,Y2+.11,.13),V(k*.04,Y2-.02,.168),.009,.009,'#fff',6)}
 if(id===1){add('Spine2',rbox(.13,.09,.02,.01),'#fff',at(0,Y2+.02,.16));add('Spine2',rbox(.06,.022,.024,.006),'#ff7b3a',at(-.02,Y2+.035,.163));add('Spine2',rbox(.09,.022,.024,.006),'#2bbf8a',at(0,Y2+.005,.163))}
 if(id===2){add('Spine2',new T.ConeGeometry(.085,.24,3),'#fff',at(0,Y2+.03,.118,Math.PI-.14,Math.PI/3,0,1,1,.4));add('Spine2',rbox(.045,.19,.02,.01),'#e8402f',at(0,Y2,.166,-.05));add('Spine2',rbox(.055,.04,.03,.012),'#e8402f',at(0,Y2+.115,.14));add('Spine1',new T.SphereGeometry(.013,8,6),'#ffd23f',at(0,s1.y-.01,.17));add('Spine2',rbox(.05,.03,.02,.008),'#ffd23f',at(.1,Y2+.05,.14,0,.5))}
 if(id===3){for(const k of[-1,1])add('Spine2',rbox(.09,.05,.03,.014),'#fff3e6',at(k*.05,Y2+.13,.115,0,k*.3,k*-.5));add('Spine1',new T.TorusGeometry(.165,.02,6,20),'#fff3e6',at(0,s1.y-.08,.012,Math.PI/2,0,0,1,.88,1));add('Spine2',rbox(.05,.05,.02,.014),'#ffcf4a',at(.08,Y2+.03,.15,0,.4))}
 if(id===4){add('Spine1',rbox(.23,.2,.05,.03),L.pants,at(0,s1.y+.06,.145));for(const k of[-1,1]){limb('Spine2',V(k*.085,Y2-.02,.155),V(k*.1,Y2+.15,.06),.02,.02,L.pants,6);add('Spine2',new T.SphereGeometry(.02,8,6),'#ffd23f',at(k*.085,Y2-.01,.172))}limb('Spine1',V(.05,s1.y+.05,.18),V(.055,s1.y+.17,.175),.009,.009,'#ffcf4a',6)}
 if(id===5){for(const y of[s1.y+.02,Y2+.01])add(y>s1.y+.1?'Spine2':'Spine1',new T.CylinderGeometry(.187,.187,.035,20,1,true),'#fff27a',at(0,y,.006,0,0,0,y>s1.y+.1?1.08:1,1,.87));add('Pelvis',new T.TorusGeometry(.17,.024,6,20),'#7a4a22',at(0,pe.y+.11,.005,Math.PI/2,0,0,1.03,.9,1));add('Pelvis',rbox(.05,.05,.03,.01),'#ffd23f',at(0,pe.y+.11,.158));limb('Pelvis',V(-.18,pe.y+.1,.04),V(-.19,pe.y-.1,.05),.014,.014,'#a8713c',6);add('Pelvis',rbox(.1,.045,.045,.012),'#8b98a3',at(-.19,pe.y+.1,.05,0,1.2))}
 // çanta (hamıda, rəngi fərqli)
 if(id!==2){const bc=['#ffcf4a','#ff8a4a','','#7c6cf0','#e8653a','#2f9e8f'][id];add('Spine2',rbox(.27,.3,.13,.05,3),bc,at(0,Y2-.06,-.21));add('Spine2',rbox(.19,.13,.05,.025),bc,at(0,Y2-.12,-.285));sph('Spine2',V(0,Y2-.12,-.313),.013,'#fff',1,1,1,8);for(const k of[-1,1])limb('Spine2',V(k*.105,Y2+.1,-.15),V(k*.12,Y2+.13,.03),.02,.02,bc,6),limb('Spine2',V(k*.12,Y2+.125,.05),V(k*.128,Y2-.02,.158),.02,.02,bc,6);if(id===5||id===0)add('Spine2',new T.CylinderGeometry(.055,.055,.3,12),id?'#e8402f':'#58b7c9',at(0,Y2+.13,-.21,0,0,Math.PI/2))}
 // ---- baş
 cur=head;limb('Neck',V(0,nk.y-.05,-.01),V(0,nk.y+.08,.005),.07,.062,L.skin);const H=W('Head'),c=V(0,H.y+.155,.02),R=.208;sph('Head',c,R,L.skin,1,.98,.95,22);sph('Head',V(0,c.y-.09,.05),.135,L.skin,1.05,.8,.95,14);for(const k of[-1,1])sph('Head',V(k*.205,c.y-.02,.01),.045,L.skin,.6,1,.85,10);sph('Head',V(0,c.y-.025,.225),.034,L.skin,1.05,.85,1,10);for(const k of[-1,1])sph('Head',V(k*.115,c.y-.07,.165),.036,'#f0866a',1.1,.65,.35,8);
 const hs=(x,y,z,r,sx,sy,sz)=>sph('Head',V(x,c.y+y,c.z+z),r,L.hair,sx,sy,sz,12);
 if(id===0){for(const[x,y,z,r]of[[0,.17,.02,.13],[.1,.15,.05,.095],[-.1,.15,.05,.095],[.05,.19,.1,.075],[-.06,.18,.11,.08],[.15,.07,-.02,.09],[-.15,.07,-.02,.09],[0,.1,-.12,.14],[.09,.02,-.14,.1],[-.09,.02,-.14,.1],[0,.2,-.04,.1],[.13,.13,.1,.055],[-.14,.12,.1,.058]])hs(x,y,z,r)}
 if(id===1){hs(0,.045,-.03,.207,1.02,.98,.98);hs(.03,.15,.1,.1,1.3,.6,.9);hs(-.07,.165,.06,.09);add('Head',new T.TorusGeometry(.225,.02,8,24,Math.PI),'#2a3550',at(0,c.y,c.z-.01));for(const k of[-1,1]){add('Head',new T.CylinderGeometry(.062,.062,.05,14),'#2a3550',at(k*.222,c.y-.02,.01,0,0,Math.PI/2));add('Head',new T.CylinderGeometry(.046,.046,.06,14),'#ff7b3a',at(k*.224,c.y-.02,.01,0,0,Math.PI/2))}}
 if(id===2){hs(0,.05,-.035,.204,1.02,.95,.97);hs(.06,.165,.05,.1,1.5,.5,1);hs(-.1,.13,.06,.07,1,.7,1);for(const k of[-1,1])sph('Head',V(k*.045,c.y-.075,.215),.034,L.hair,1.5,.6,.6,10)}
 if(id===3){hs(0,.05,-.035,.212,1.03,1,1);hs(.1,.1,.11,.09,1,.9,.7);hs(-.12,.08,.1,.09,.8,1.1,.7);for(const k of[-1,1])hs(k*.19,-.06,-.03,.07,.8,1.6,1);limb('Head',V(0,c.y+.08,-.19),V(0,c.y+.04,-.27),.05,.075,L.hair);limb('Head',V(0,c.y+.04,-.27),V(0,c.y-.16,-.29),.08,.035,L.hair);add('Head',new T.TorusGeometry(.048,.018,6,14),'#ffcf4a',at(0,c.y+.08,-.2));sph('Head',V(.03,c.y+.2,-.02),.18,'#5d6cf0',1.14,.42,1.1,18);sph('Head',V(.03,c.y+.283,-.02),.02,'#5d6cf0',1,1.4,1,8)}
 if(id===4){hs(0,.05,-.03,.21,1.03,.99,1);hs(0,.12,.1,.12,1.35,.55,.7);hs(0,.27,-.06,.095);add('Head',new T.TorusGeometry(.06,.016,6,14),'#e8402f',at(0,c.y+.2,-.05,Math.PI/2));limb('Head',V(-.13,c.y+.24,-.1),V(.14,c.y+.31,-.02),.009,.009,'#ffcf4a',6);for(const k of[-1,1])hs(k*.185,-.03,.02,.05,.7,1.6,1);for(const k of[-1,1]){add('Head',new T.TorusGeometry(.062,.009,6,20),'#e8402f',at(k*.078,c.y+.012,.212,0,k*.25));limb('Head',V(k*.14,c.y+.015,.195),V(k*.2,c.y+.01,.02),.007,.007,'#e8402f',5)}limb('Head',V(-.018,c.y+.02,.226),V(.018,c.y+.02,.226),.008,.008,'#e8402f',5)}
 if(id===5){hs(0,-.01,-.05,.2,1.02,.9,.95);hs(0,-.13,.09,.13,1.15,.62,.85);for(const k of[-1,1])hs(k*.16,-.07,.05,.065,.8,1.3,1);hs(0,-.075,.205,.03,2.2,.55,.6);add('Head',new T.SphereGeometry(.232,20,10,0,7,0,Math.PI/2),'#ffd23f',at(0,c.y+.055,.015));add('Head',new T.CylinderGeometry(.262,.268,.026,24),'#ffd23f',at(0,c.y+.06,.045));add('Head',new T.TorusGeometry(.226,.022,6,16,Math.PI),'#ffe57a',at(0,c.y+.07,.015,0,Math.PI/2));add('Head',rbox(.06,.05,.05,.015),'#eef3f5',at(0,c.y+.15,.225))}
 // qaşlar
 for(const k of[-1,1])add('Head',rbox(f?.055:.07,f?.013:.02,.02,.007),L.hair,at(k*.08,c.y+.082,.2,0,k*.35,k*(id===5?.18:-.08)));
 const mk=list=>{const g=merge(list.map(([g,c])=>[g,c])),n=g.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);let i=0;for(const[q,,b]of list)for(let k=q.attributes.position.count;k--;i++){si[i*4]=b;sw[i*4]=1}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));const m=new T.SkinnedMesh(g,toon());m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m};
 const sk=new T.Skeleton(obj),mb=mk(body),mh=mk(head);root.add(mb,mh);mb.bind(sk,new T.Matrix4());mh.bind(sk,new T.Matrix4());
 // göz və ağız: ayrıca, canlı
 const inv=by.Head.matrixWorld.clone().invert(),face=new T.Group();face.applyMatrix4(inv);by.Head.add(face);const eyes=[];const dk=mat('#2a1c1a',{n:0,rim:0}),wh=new T.MeshBasicMaterial({color:'#fff'});
 for(const k of[-1,1]){const e=new T.Group();e.position.set(k*.078,c.y+.012,.198);e.rotation.y=k*.34;const o=new T.Mesh(new T.SphereGeometry(.031,12,10),dk);o.scale.set(.88,1.3,.5);const s=new T.Mesh(new T.SphereGeometry(.0095,8,6),wh);s.position.set(.01,.016,.014);const s2=new T.Mesh(new T.SphereGeometry(.005,6,5),wh);s2.position.set(-.009,-.014,.0135);e.add(o,s,s2);face.add(e);eyes.push(e)}
 const smile=new T.Mesh(new T.TorusGeometry(.042,.008,6,14,Math.PI),dk);smile.position.set(0,c.y-.085,id===5||id===2?.214:.196);smile.rotation.set(.25,0,Math.PI);if(id===2)smile.position.y-=.03;if(id===5)smile.position.y-=.028;const open=new T.Group(),om=new T.Mesh(new T.SphereGeometry(.05,14,10),mat('#6b1c22',{n:0,rim:0}));om.scale.set(1,.85,.4);const tg=new T.Mesh(new T.SphereGeometry(.03,10,8),mat('#ff7d7d',{n:0,rim:0}));tg.scale.set(1,.6,.5);tg.position.set(0,-.02,.012);open.add(om,tg);open.position.copy(smile.position);open.position.y-=.012;open.visible=false;face.add(smile,open);
 return{root,head:[mh,face],eyes,smile,open}}
class Actor{
 constructor(id,scale){this.id=id;this.root=new T.Group();this.scale=scale;this.blink=2+Math.random()*3;this.ready=this.load();this.cur=null}
 async load(){const L=LIST[this.id];let o;const c=await clips(L.sex);
  if(real){const g=await model(this.id);o=g.scene;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const mt=m.material;if(mt.map)mt.map.encoding=T.sRGBEncoding;if(mt.alphaTest>0||/opacity/.test(mt.name)){mt.alphaTest=.4;mt.transparent=false;mt.side=T.DoubleSide}}});this.hideHead=[]}
  else{const b=build(L,await get(skels,L.sex,()=>js(`assets/skel_${L.sex}.json`)));o=b.root;this.face=b;this.hideHead=b.head}
  this.hand=o.getObjectByName('Bip01_R_Hand');this.headB=o.getObjectByName('Bip01_Head');
  if(!real)this.headB.scale.setScalar(1.2);o.scale.setScalar(this.scale);this.body=o;this.root.add(o);this.clips=c;this.mix=new T.AnimationMixer(o);
  this.mix.addEventListener('finished',e=>{if(this.done&&e.action===this.act){const d=this.done;this.done=null;d()}});
  this.loop('idle',0);this.mix.update(this.id*.7);return this}
 // öz gözündən baxanda öz başın görünməsin
 self(v){if(this.isSelf===v)return;this.isSelf=v;if(real&&this.headB){this.shrink=v}else(this.hideHead||[]).forEach(h=>h.visible=!v);if(this.tag)this.tag.visible=!v}
 _go(name,once,fade,speed){const a=this.mix.clipAction(this.clips[name]);if(this.act===a&&!once)return a;a.reset();a.enabled=true;a.setLoop(once?T.LoopOnce:T.LoopRepeat,Infinity);a.clampWhenFinished=true;a.timeScale=speed;if(speed<0)a.time=this.clips[name].duration;a.setEffectiveWeight(1);a.play();if(this.act&&this.act!==a){if(fade)this.act.crossFadeTo(a,fade,false);else this.act.stop()}this.act=a;this.cur=name;this.mood(name==='laugh'||name==='cheer'||name==='wave'||name==='dance');return a}
 mood(o){if(this.face){this.face.open.visible=o;this.face.smile.visible=!o}}
 _flush(){if(this.done){const d=this.done;this.done=null;d()}}
 loop(name,fade=.28,speed=1){if(!this.clips)return;this._flush();this._go(name,false,fade,speed)}
 once(name,{fade=.25,speed=1}={}){if(!this.clips)return Promise.resolve();this._flush();this._go(name,true,fade,speed);return new Promise(r=>{this.done=r;setTimeout(()=>{if(this.done===r){this.done=null;r()}},this.clips[name].duration/Math.abs(speed)*1000+120)})}
 async lie(){await this.once('lieIn');if(this.cur==='lieIn')this.loop('lie',.2)}
 async rise(){await this.once('lieIn',{speed:-1.25,fade:.15});this.loop('idle')}
 async crouch(hold=1200){const f=LIST[this.id].sex==='f';await this.once('crouchIn',{speed:f?2:3});this.loop('crouchIdle',.2);await new Promise(r=>setTimeout(r,hold));if(this.cur!=='crouchIdle')return;await this.once('crouchOut',{speed:f?2:3,fade:.2});if(this.cur==='crouchOut')this.loop('idle')}
 async brief(name,ms){this.loop(name);const a=this.act;await new Promise(r=>setTimeout(r,ms));if(this.act===a&&this.cur===name)this.loop('idle',.4)}
 async play1(name){await this.once(name,{fade:.2});if(this.cur===name)this.loop('idle',.3)}
 update(dt){if(!this.mix)return;this.mix.update(dt);if(this.shrink!==undefined&&this.headB)this.headB.scale.setScalar(this.shrink?.001:1);
  if(this.face){this.blink-=dt;const b=this.blink,k=b<.13?Math.abs(b-.065)/.065:1;if(b<0)this.blink=this.cur==='lie'?.9:2+Math.random()*3.5;const s=this.cur==='laugh'?.18:this.cur==='lie'?Math.min(k,.35):k;this.face.eyes.forEach(e=>e.scale.y=Math.max(.08,s))}}
}
return{LIST,Actor,get real(){return real},set real(v){real=v}}})();
