// Vizual üslub: yumşaq pilləli işıq, fırça ləkəsi kimi rəng dəyişməsi, külək
window.Style=(()=>{
THREE.ColorManagement.legacyMode=false;window.createImageBitmap=undefined; // teksturalar <img> ilə yüklənsin (CSP)
const T=THREE,U={uT:{value:0},uRim:{value:new T.Color('#ffd9b0')}};
const ramp=(()=>{const n=64,d=new Uint8Array(n*4),s=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};for(let i=0;i<n;i++){const x=i/(n-1),v=.05+.42*s(.44,.53,x)+.2*s(.6,.68,x)+.33*s(.76,.9,x);d.set([v*255,v*248,v*240,255],i*4)}const t=new T.DataTexture(d,n,1,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t})();
const NOISE=`varying vec3 vW;uniform float uT;uniform vec3 uRim;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// n: ləkə gücü, sc: ləkə ölçüsü, wind: küləkdə yellənmə, rim: kənar işığı
function mat(color,{n=.22,sc=.55,wind=0,rim=.1,extra='',vextra='',...o}={}){const m=new T.MeshToonMaterial({color,gradientMap:ramp,...o});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
 ${wind?`{vec3 o=vec3(0.);
 #ifdef USE_INSTANCING
 o=instanceMatrix[3].xyz;
 #else
 o=modelMatrix[3].xyz;
 #endif
 float w=max(0.,transformed.y)*${wind.toFixed(3)};transformed.x+=w*(sin(uT*1.7+o.x*.35+o.z*.2)+.4*sin(uT*4.1+o.x*1.3));transformed.z+=w*.5*cos(uT*1.3+o.z*.4);}`:''}${vextra}`).replace('#include <project_vertex>',`#include <project_vertex>
 {vec4 q=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;
 #endif
 vW=(modelMatrix*q).xyz;}`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
 {float a=n3(vW*${sc.toFixed(3)})*.65+n3(vW*${(sc*3.1).toFixed(3)})*.35;a=smoothstep(.25,.75,a)-.5;diffuseColor.rgb*=1.+a*${n.toFixed(3)};diffuseColor.r*=1.+a*${(n*.35).toFixed(3)};}
 ${extra}`).replace('#include <output_fragment>',`{float r=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=r*${rim.toFixed(3)}*uRim*(.4+diffuseColor.rgb);}
 #include <output_fragment>`)};
 const key=[n,sc,wind,rim,extra,vextra].join('|');m.customProgramCacheKey=()=>key;return m}
const cache={};const M=(c,o)=>{const k=c+JSON.stringify(o||0);return cache[k]||(cache[k]=mat(c,o))};
// təkrarlanan təsadüfi ədədlər: hamıda eyni nəticə
const rng=s=>{s=(s*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}};
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const noise=(x,z)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hash(a,b)*(1-u)+hash(a+1,b)*u)*(1-v)+(hash(a,b+1)*(1-u)+hash(a+1,b+1)*u)*v};
const fbm=(x,z)=>noise(x,z)*.55+noise(x*2.1+7,z*2.1)*.3+noise(x*4.3,z*4.3+3)*.15;
// həndəsələri bir obyektdə birləşdirir (rəng təpə nöqtələrində)
function merge(list){let nv=0,ni=0;list=list.map(([g,c,m])=>{if(m)g.applyMatrix4(m);if(!g.index){g.setIndex([...Array(g.attributes.position.count).keys()])}nv+=g.attributes.position.count;ni+=g.index.count;return[g,new T.Color(c)]});
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),I=new Uint32Array(ni);let a=0,b=0;for(const [g,c] of list){P.set(g.attributes.position.array,a*3);N.set(g.attributes.normal.array,a*3);const k=g.attributes.position.count;for(let i=0;i<k;i++)c.toArray(C,(a+i)*3);for(let i=0;i<g.index.count;i++)I[b+i]=g.index.array[i]+a;a+=k;b+=g.index.count}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('color',new T.BufferAttribute(C,3));o.setIndex(new T.BufferAttribute(I,1));return o}
const at=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
// girdələnmiş qutu
function rbox(w,h,d,r=.08,seg=2){r=Math.min(r,w/2,h/2,d/2);const g=new T.BoxGeometry(w,h,d,seg*2+1,seg*2+1,seg*2+1),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3();const K=(t,L)=>{const i=Math.round((t/L+.5)*(seg*2+1)),H=L/2;return i<=seg?-H+r*i/seg:H-r*(seg*2+1-i)/seg};
 for(let i=0;i<p.count;i++){v.set(K(p.getX(i),w),K(p.getY(i),h),K(p.getZ(i),d));c.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));v.sub(c);const L=v.length()||1;v.multiplyScalar(1/L);n.setXYZ(i,v.x,v.y,v.z);if(w===h&&h===d){const q=g.attributes.uv,s=(seg*2+1),F=t=>{const j=Math.round(t*s),k=r/w;return j<=seg?k*j/seg:1-k*(s-j)/seg};q.setXY(i,F(q.getX(i)),F(q.getY(i)))}p.setXYZ(i,c.x+v.x*r,c.y+v.y*r,c.z+v.z*r)}return g}
function rock(s=1,seed=1,det=2){const g=new T.IcosahedronGeometry(s,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+.45*noise(x/s*1.4+seed*9.1+y/s,z/s*1.4+seed*3.7-y/s*.7);p.setXYZ(i,x*k,Math.max(-s*.35,y*k*.85),z*k)}g.computeVertexNormals();return g}
return{U,mat,M,rng,noise,fbm,merge,at,rbox,rock,ramp}})();
