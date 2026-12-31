// Lövhə xanalarının üzü (canvas ilə çəkilir)
window.tileFace=(()=>{const T=THREE;
function face(t){const c=document.createElement('canvas'),co=t.i%10===0,W=co?420:250,H=420;c.width=W;c.height=H;const g=c.getContext('2d');
 g.fillStyle='#fff6e2';g.fillRect(0,0,W,H);const F=(z,w=700)=>`${w} ${z}px Montserrat, "Segoe UI", sans-serif`;g.textAlign='center';g.textBaseline='middle';
 const wrap=(s,y,z,w=W-22,col='#1b2a30')=>{g.fillStyle=col;let q=z;g.font=F(q);const ws=s.split(' '),L=[];while(ws.some(x=>g.measureText(x).width>w)&&q>12)g.font=F(--q);let l='';ws.forEach(x=>{const n=l?l+' '+x:x;if(g.measureText(n).width>w&&l){L.push(l);l=x}else l=n});L.push(l);L.forEach((x,i)=>g.fillText(x,W/2,y+i*q*1.12));return y+L.length*q*1.12};
 const star=(x,y,r,n,col,k=.45)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()};
 const bg=(col)=>{g.fillStyle=col;g.fillRect(0,0,W,H)};
 if(t.k==='street'){const col=Eng.G[t.g][0];g.fillStyle=col;g.fillRect(0,0,W,96);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(0,90,W,6);wrap(t.n,158,33);g.fillStyle='#4a5a60';g.font=F(34,800);g.fillText(t.p+' ₼',W/2,H-46)}
 else if(t.k==='rail'){bg('#e6ecee');wrap(t.n,62,31);g.fillStyle='#24424d';if(t.i===35){g.save();g.translate(W/2,235);g.rotate(-.5);g.beginPath();g.ellipse(0,0,74,12,0,0,7);g.fill();g.beginPath();g.moveTo(14,0);g.lineTo(-34,-64);g.lineTo(-14,-64);g.lineTo(38,0);g.lineTo(-14,64);g.lineTo(-34,64);g.lineTo(14,0);g.fill();g.beginPath();g.moveTo(-60,0);g.lineTo(-84,-28);g.lineTo(-68,-28);g.lineTo(-44,0);g.fill();g.restore()}
  else if(t.i===25){g.beginPath();g.moveTo(45,250);g.lineTo(205,250);g.lineTo(180,295);g.lineTo(68,295);g.fill();g.fillRect(80,205,90,38);g.fillRect(105,170,24,34);g.strokeStyle='#2aa5b5';g.lineWidth=7;g.beginPath();for(let x=30;x<=220;x+=4)g.lineTo(x,314+6*Math.sin(x/12));g.stroke()}
  else if(t.i===15){g.beginPath();g.roundRect?g.roundRect(45,180,160,100,14):g.rect(45,180,160,100);g.fill();g.fillStyle='#bfe3ea';for(let i=0;i<4;i++)g.fillRect(57+i*36,196,28,32);g.fillStyle='#111';for(const x of[85,168]){g.beginPath();g.arc(x,284,17,0,7);g.fill()}}
  else{g.beginPath();g.roundRect?g.roundRect(65,165,120,115,20):g.rect(65,165,120,115);g.fill();g.fillStyle='#bfe3ea';g.fillRect(80,182,42,40);g.fillRect(128,182,42,40);g.fillStyle='#f2c230';for(const x of[88,162]){g.beginPath();g.arc(x,252,9,0,7);g.fill()}g.strokeStyle='#24424d';g.lineWidth=7;g.beginPath();g.moveTo(82,286);g.lineTo(55,318);g.moveTo(168,286);g.lineTo(195,318);g.stroke()}
  g.fillStyle='#4a5a60';g.font=F(34,800);g.fillText('200 ₼',W/2,H-46)}
 else if(t.k==='util'){bg('#e9f0e2');wrap(t.n,62,30);if(t.i===12){g.fillStyle='#f0a91c';g.beginPath();[[138,150],[78,248],[120,248],[104,330],[174,220],[130,220],[158,150]].forEach(p=>g.lineTo(...p));g.fill()}else{g.fillStyle='#2590c4';g.beginPath();g.moveTo(125,150);g.bezierCurveTo(150,205,185,230,185,268);g.arc(125,268,60,0,Math.PI);g.bezierCurveTo(65,230,100,205,125,150);g.fill()}g.fillStyle='#4a5a60';g.font=F(34,800);g.fillText('150 ₼',W/2,H-46)}
 else if(t.k==='luck'){bg('#f9b233');wrap('Şans',62,44,W-20,'#5a2b00');g.fillStyle='#fff';g.font=F(210,800);g.fillText('?',W/2,245)}
 else if(t.k==='fund'){bg('#7ccbd6');wrap('Xəzinə',62,40,W-20,'#0b3a44');g.fillStyle='#8a4b1f';g.fillRect(55,215,140,95);g.beginPath();g.arc(125,215,70,Math.PI,0);g.fill();g.fillStyle='#f6cf4b';g.fillRect(55,208,140,14);g.fillRect(112,200,26,40)}
 else if(t.k==='tax'){bg('#ded7ea');wrap(t.n,70,32);star(W/2,235,62,12,'#6d4bb0',.8);g.fillStyle='#fff';g.font=F(60,800);g.fillText('₼',W/2,238);g.fillStyle='#4a5a60';g.font=F(32,800);g.fillText(t.pc?'Pulun '+t.pc+'%-i':'Ödə '+t.p+' ₼',W/2,H-46)}
 else{const D={go:['#d8263c','START','200 ₼ al','#fff'],jail:['#f08a24','HƏBSXANA','Sadəcə ziyarət','#3a1c00'],free:['#1d8f7a','ÇAY FASİLƏSİ','Tətil, kassanı götür','#fff'],gojail:['#27414d','HƏBSƏ GET','','#fff']}[t.k];bg(D[0]);
  g.save();g.translate(W/2,H/2);g.rotate(-Math.PI/4);g.fillStyle=D[3];g.font=F(t.k==='free'||t.k==='jail'?48:72,800);g.fillText(D[1],0,t.k==='go'?-40:-90);g.font=F(32,700);D[2]&&g.fillText(D[2],0,t.k==='go'?100:110);
  if(t.k==='go'){g.beginPath();g.moveTo(-130,30);g.lineTo(60,30);g.lineTo(60,5);g.lineTo(130,44);g.lineTo(60,83);g.lineTo(60,58);g.lineTo(-130,58);g.fill()}
  if(t.k==='free'){g.beginPath();g.moveTo(-46,-40);g.quadraticCurveTo(-20,0,-40,50);g.lineTo(40,50);g.quadraticCurveTo(20,0,46,-40);g.fill();g.fillStyle='#b4371c';g.beginPath();g.moveTo(-36,-20);g.quadraticCurveTo(-18,5,-33,42);g.lineTo(33,42);g.quadraticCurveTo(18,5,36,-20);g.fill()}
  if(t.k==='jail'){g.fillStyle='#4a5a60';g.fillRect(-75,-55,150,120);g.fillStyle='#ffd9a8';for(let i=0;i<5;i++)g.fillRect(-62+i*27,-45,15,100)}
  if(t.k==='gojail'){star(0,20,72,6,'#f3cf2b',.6);g.fillStyle='#27414d';g.beginPath();g.arc(0,20,22,0,7);g.fill()}
  g.restore()}
 {const id=g.getImageData(0,0,W,H),p=id.data;for(let i=0;i<p.length;i+=4){const x=(i/4)%W,y=(i/4/W)|0,k=(Style.noise(x/26,y/26+t.i*9)-.5)*20+(Style.noise(x/5,y/5)-.5)*9;p[i]+=k;p[i+1]+=k*.95;p[i+2]+=k*.8}g.putImageData(id,0,0)}g.strokeStyle='rgba(110,80,50,.35)';g.lineWidth=9;g.strokeRect(0,0,W,H);
 const x=new T.CanvasTexture(c);x.encoding=T.sRGBEncoding;x.anisotropy=8;return x}
return face})();
