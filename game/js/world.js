// The drowned coast: terrain, sea, sky, five areas, and everything you can bump into.
import * as T from 'three';
import {Kit,setMat,GROUND,LAVA,C,AIR,shared,land,HT,WT,toon,glowOn,glowOff,rng,clamp,mix,smooth,inst} from './kit.js';
const COAST=[
 {id:'bell',name:'The Bell',x:0,z:176,r:40,lx:0,lz:205},
 {id:'city',name:'Sunken City',x:-160,z:45,r:60,lx:-160,lz:45},
 {id:'rust',name:'Rust Shallows',x:160,z:45,r:60,lx:160,lz:45},
 {id:'trench',name:'Black Trench',x:62,z:-68,r:34,lx:62,lz:-66},
 {id:'beacon',name:'The Beacon',x:0,z:-205,r:46,lx:0,lz:-178}];
export const AREAS=[...COAST];export let PL=PLANETS.coast;
const CR=[[0,150,-60,96],[-60,96,-118,60],[0,150,60,96],[60,96,118,60],[0,150,0,-14],[0,-128,0,-172]],CP=[[0,184,50,8],[-160,45,58,-.9],[160,45,58,.7],[0,-205,44,9],[0,-8,9,4.6],[0,-132,9,4.6]],CV=[[0,184,54,1],[0,-205,48,.9],[-160,45,60,.75],[160,45,60,.4],[0,-8,10,1],[0,-132,10,1]];
import {COLONIES} from './orders.js';
import {PLANETS} from './planets.js';
import {PALACE} from './palaces.js';
// The ground you can see is a 680 m square that slides along with you. EDGE is how far from the town you may go.
export const SIZE=680,N=220,CELL=SIZE/N,EDGE=6000;
const hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
function vn(x,y){const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return mix(mix(hash(a,b),hash(a+1,b),p),mix(hash(a,b+1),hash(a+1,b+1),p),q)}
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1)*.3+vn(x*4.3,y*4.3+3)*.15;
let ROADS=CR;
const seg=(x,z,[a,b,c,d])=>{const t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))};
const trench=(x,z)=>{const c=Math.abs(z+70+Math.sin(x*.03)*9);return(1-smooth(12,40,c))*(1-smooth(112,152,Math.abs(x)))};
let PADS=CP;
let PAVED=CV;
export const roadD=(x,z)=>Math.min(1e3,...ROADS.map(r=>seg(x,z,r)));
export let CRATERS=[];export const setCraters=l=>{CRATERS=l};
function pit(x,z){let d=0;for(const[cx,cz,r,dp]of CRATERS){const dx=x-cx;if(dx>r*1.35||dx<-r*1.35)continue;const dz=z-cz;if(dz>r*1.35||dz<-r*1.35)continue;const q=Math.hypot(dx,dz)/r;if(q<1)d-=dp*(1-q*q)*(1-q*q)*1.15-dp*.15;else if(q<1.35)d+=dp*.22*Math.sin((q-1)/.35*Math.PI)}return d}
function raw(x,z){return raw0(x,z)+(CRATERS.length?pit(x,z):0)}
function raw0(x,z){
  let h=PL.h?PL.h(x+(PL.off||0),z,fbm,vn):(fbm(x*.016+20,z*.016+9)-.47)*17+(fbm(x*.07,z*.07)-.5)*2.2;
  if(x*x+z*z>176400)return h;
  const r=roadD(x,z);h=mix(Math.max(h,1.1+(h>1?h*.35:0)),h,smooth(5,17,r));
  const tr=PL.h?0:trench(x,z);h=mix(h,-25+fbm(x*.09,z*.09)*5,tr);
  for(const[a,b,R,H]of PADS){const d=Math.hypot(x-a,z-b);h=mix(H+(H<2?(fbm(x*.1,z*.1)-.5)*1.1:0),h,smooth(R,R*1.5,d))}
  return h}
// Heights are kept for a window of the endless grid. A grid point always lives in the same slot (its index wrapped),
// so when the window slides only the newly uncovered strip has to be worked out.
const W=N+1,H=new Float32Array(W*W),HF=new Uint16Array(W*W),WD=new Uint8Array(W*W*4),ORG=new T.Vector2(),wrapI=g=>((g%W)+W)%W;let CI=0,CJ=0,LAND=null;
export function choosePlanet(id){PL=PLANETS[id];PL.id=id;const c=id=='coast';AREAS.length=0;if(c)AREAS.push(...COAST);ROADS=c?CR:PL.roads;PADS=c?CP:PL.pads;PAVED=c?CV:PL.paved;const pp=PALACE[id];if(pp){const nh=PL.h(pp.x+(PL.off||0),pp.z,fbm,vn);pp.y=clamp(nh,2.5,12);PADS=[...PADS,[pp.x,pp.z,pp.r,pp.y]];PAVED=[...PAVED,[pp.x,pp.z,72,1]];ROADS=[...ROADS,[pp.road[0],pp.road[1],pp.x,pp.z]]}solids.length=0;grid.clear();ramps.length=0;CI=CJ=0;ORG.set(0,0);LAND=null;far=null;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)H[j*(N+1)+i]=raw(i*CELL-SIZE/2,j*CELL-SIZE/2)}
export function height(x,z){const u=(x+SIZE/2)/CELL-CI,v=(z+SIZE/2)/CELL-CJ;if(!(u>=0&&v>=0&&u<N&&v<N))return raw(x,z);const i=u|0,j=v|0,a=u-i,b=v-j,gi=wrapI(i+CI),gj=wrapI(j+CJ)*W,g1=gi+1==W?0:gi+1,j1=gj+W==W*W?0:gj+W;
  const p=H[gj+gi],q=H[gj+g1],r=H[j1+gi],s=H[j1+g1];return a+b<1?p+(q-p)*a+(r-p)*b:s+(r-s)*(1-a)+(q-s)*(1-b)}
export const center=()=>ORG;
export function dig(x,z,r,dp){CRATERS.push([+x.toFixed(1),+z.toFixed(1),r,dp]);if(CRATERS.length>220)CRATERS.shift();if(!LAND)return;const i0=Math.floor((x-r*1.4+SIZE/2)/CELL),i1=Math.ceil((x+r*1.4+SIZE/2)/CELL),j0=Math.floor((z-r*1.4+SIZE/2)/CELL),j1=Math.ceil((z+r*1.4+SIZE/2)/CELL);
  for(let gj=Math.max(j0,CJ);gj<=Math.min(j1,CJ+N);gj++)for(let gi=Math.max(i0,CI);gi<=Math.min(i1,CI+N);gi++){const wx=gi*CELL-SIZE/2,wz=gj*CELL-SIZE/2,k=wrapI(gj)*W+wrapI(gi),h=raw(wx,wz);H[k]=h;HF[k]=T.DataUtils.toHalfFloat(h);soil(wx,wz,h,k);LAND.pos[((gj-CJ)*W+(gi-CI))*3+1]=h}
  const g=LAND.geo;g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.attributes.normal.needsUpdate=true;HT.value.needsUpdate=true;WT.value.needsUpdate=true}
// what covers the ground at a point: grass, bare soil, rock or paving
function soil(x,z,h,k){const v=vn(x*.11,z*.11),v2=vn(x*.04+9,z*.04),out=x*x+z*z>176400;let g=smooth(.9,2.4,h+v*1.4-.7),p=0;if(!out){p=1-smooth(2.2,4.2,roadD(x,z)+v*1.5);if(h<-1)p=0;for(const q of PAVED){const d=Math.hypot(x-q[0],z-q[1]);p=Math.max(p,(1-smooth(q[2]*.8,q[2]*1.05,d+v*8))*q[3])}}
  const rust=PL.h||out?0:1-smooth(50,74,Math.hypot(x-160,z-45)+v*10);g*=1-rust*.8;if(PL.h&&!PL.ga)g=0;else if(PL.id=='drydock')g*=.55;const rock=smooth(.72,.86,v2)*.8*smooth(3,6,h);
  WD[k*4]=g*(1-p)*255;WD[k*4+1]=(1-g)*(1-p)*255;WD[k*4+2]=rock*(1-p)*255;WD[k*4+3]=p*255}
// slide the window so the player stays near its middle, then keep the far lands filled in
export function follow(px,pz){if(!LAND)return;if(Math.abs(px-ORG.x)>40||Math.abs(pz-ORG.y)>40){const ni=Math.round(px/CELL),nj=Math.round(pz/CELL);
    for(let gj=nj;gj<nj+W;gj++){const in_=gj>=CJ&&gj<CJ+W,z=gj*CELL-SIZE/2,kj=wrapI(gj)*W;for(let gi=ni;gi<ni+W;gi++){if(in_&&gi>=CI&&gi<CI+W)continue;const x=gi*CELL-SIZE/2,k=kj+wrapI(gi),h=raw(x,z);H[k]=h;HF[k]=T.DataUtils.toHalfFloat(h);soil(x,z,h,k)}}
    CI=ni;CJ=nj;ORG.set(CI*CELL,CJ*CELL);const pos=LAND.pos;for(let j=0;j<W;j++){const kj=wrapI(CJ+j)*W,z=(CJ+j)*CELL-SIZE/2;for(let i=0;i<W;i++){const k=(j*W+i)*3;pos[k]=(CI+i)*CELL-SIZE/2;pos[k+1]=H[kj+wrapI(CI+i)];pos[k+2]=z}}
    const g=LAND.geo;g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.attributes.normal.needsUpdate=true;HT.value.needsUpdate=true;WT.value.needsUpdate=true;if(LAND.sea)LAND.sea.position.set(ORG.x,0,ORG.y)}
  farStep(px,pz)}
// ---- solids
export const solids=[];const grid=new Map(),GC=16;
function reg(s){s.i=solids.push(s)-1;for(let i=Math.floor(s.x0/GC);i<=Math.floor(s.x1/GC);i++)for(let j=Math.floor(s.z0/GC);j<=Math.floor(s.z1/GC);j++){const k=i*4096+j;(grid.get(k)||grid.set(k,[]).get(k)).push(s)};return s}
// take a solid away again, for buildings that are destroyed
export function unsolid(s){const n=solids.indexOf(s);if(n<0)return;solids.splice(n,1);for(let i=Math.floor(s.x0/GC);i<=Math.floor(s.x1/GC);i++)for(let j=Math.floor(s.z0/GC);j<=Math.floor(s.z1/GC);j++){const l=grid.get(i*4096+j);if(l){const q=l.indexOf(s);if(q>=0)l.splice(q,1)}}}
export const box=(x,z,w,d,y0,y1)=>reg({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1});
export const tube=(x,z,r,y0,y1)=>reg({x,z,r,x0:x-r,x1:x+r,z0:z-r,z1:z+r,y0,y1});
const near=(x,z,r,f)=>{const seen=new Set();for(let i=Math.floor((x-r)/GC);i<=Math.floor((x+r)/GC);i++)for(let j=Math.floor((z-r)/GC);j<=Math.floor((z+r)/GC);j++){const l=grid.get(i*4096+j);if(l)for(const s of l)if(!seen.has(s)){seen.add(s);f(s)}}};
export const ramps=[];
export function ground(x,z,y,step=.75){let g=height(x,z);for(const r of ramps){const dx=x-r.ax,dz=z-r.az,t=dx*r.ux+dz*r.uz;if(t<-.3||t>r.l)continue;if(Math.abs(dx*r.uz-dz*r.ux)>r.w)continue;const h=mix(r.y0,r.y1,clamp(t/r.f));if(h>g&&h<=y+step)g=h}near(x,z,.1,s=>{if(s.y1>g&&s.y1<=y+step&&(s.r?Math.hypot(x-s.x,z-s.z)<s.r:x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1))g=s.y1});return g}
export function ramp(ax,az,y0,bx,bz,y1,w,flat=0){const l=Math.hypot(bx-ax,bz-az);ramps.push({ax,az,ux:(bx-ax)/l,uz:(bz-az)/l,l,f:l-flat,y0,y1,w})}
export function push(p,r,h,step=.75){let hit=false;near(p.x,p.z,r,s=>{if(p.y+h<=s.y0||p.y+step>=s.y1)return;
  if(s.r){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz),m=s.r+r;if(d<m){const k=m/(d||.01);p.x=s.x+(dx||.01)*k;p.z=s.z+dz*k;hit=true}return}
  const cx=clamp(p.x,s.x0,s.x1),cz=clamp(p.z,s.z0,s.z1),dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2>=r*r)return;hit=true;
  if(d2>1e-6){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r}
  else{const a=p.x-s.x0,b=s.x1-p.x,c=p.z-s.z0,e=s.z1-p.z,m=Math.min(a,b,c,e);if(m===a)p.x=s.x0-r;else if(m===b)p.x=s.x1+r;else if(m===c)p.z=s.z0-r;else p.z=s.z1+r}});return hit}
export function ray(o,d,max){let best=max;
  for(const s of solids){let t0=0,t1=best;
    if(s.r){const x=o.x-s.x,z=o.z-s.z,a=d.x*d.x+d.z*d.z,b=x*d.x+z*d.z,c=x*x+z*z-s.r*s.r;if(a<1e-8){if(c>0)continue}else{const q=b*b-a*c;if(q<0)continue;const k=Math.sqrt(q);t0=Math.max(t0,(-b-k)/a);t1=Math.min(t1,(-b+k)/a)}}
    else{const ix=1/(d.x||1e-9),iz=1/(d.z||1e-9);let a=(s.x0-o.x)*ix,b=(s.x1-o.x)*ix;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);a=(s.z0-o.z)*iz;b=(s.z1-o.z)*iz;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b)}
    if(t0>=t1)continue;const iy=1/(d.y||1e-9);let a=(s.y0-o.y)*iy,b=(s.y1-o.y)*iy;if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0<t1&&t0<best&&t0>1e-4)best=t0}
  for(let t=.6;t<best;t+=.9)if(o.y+d.y*t<height(o.x+d.x*t,o.z+d.z*t)){let a=Math.max(0,t-.9),b=t;for(let i=0;i<5;i++){const m=(a+b)/2;o.y+d.y*m<height(o.x+d.x*m,o.z+d.z*m)?b=m:a=m}best=b;break}
  return best}
// ---- building the scene
setMat('#6d4a3e',7);setMat('#b5ab98',5);setMat('#3d3b4a',6);setMat('#4a3c38',6);setMat('#3c352f',3);setMat(C.blue2,5);setMat('#8a4a40',5);for(const c of['#2f6a5a','#3d7a5c','#28594f','#a34d62','#7d5a96','#c2705a'])setMat(c,4);setMat('#33474e',1);
export function build(scene){
  const R=rng(11),r=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
  { // land: a height texture, a ground-type texture and the mesh
    const n=(N+1)**2,pos=new Float32Array(n*3),col=new Float32Array(n*3).fill(1),idx=[];
    for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const k=j*(N+1)+i,x=i*CELL-SIZE/2,z=j*CELL-SIZE/2,h=H[k];pos[k*3]=x;pos[k*3+1]=h;pos[k*3+2]=z;soil(x,z,h,k);HF[k]=T.DataUtils.toHalfFloat(h);
      if(i<N&&j<N)idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
    GROUND.g.value.set(...(PL.g||[.44,.5,.33]));GROUND.s.value.set(...(PL.s||[.7,.6,.48]));GROUND.r.value.set(...(PL.r||[.55,.54,.52]));GROUND.p.value.set(...(PL.p||[.6,.6,.6]));LAVA.value=PL.lava?1:0;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('mt',new T.BufferAttribute(new Float32Array(n),1));g.setIndex(idx);g.computeVertexNormals();g.setAttribute('sn',g.attributes.normal);
    const mk=(d,f,t)=>{const q=new T.DataTexture(d,N+1,N+1,f,t);q.minFilter=q.magFilter=T.LinearFilter;q.wrapS=q.wrapT=T.RepeatWrapping;q.unpackAlignment=1;q.needsUpdate=true;return q};HT.value?.dispose();WT.value?.dispose();HT.value=mk(HF,T.RedFormat,T.HalfFloatType);WT.value=mk(WD,T.RGBAFormat,T.UnsignedByteType);LAND={pos,geo:g,sea:null};
    const m=new T.Mesh(g,land);m.receiveShadow=true;m.castShadow=true;m.frustumCulled=false;scene.add(m)}
  const grass=(()=>{ // wind-blown tufts that follow the player
    const B=[],A=[],n=5;for(let i=0;i<n;i++){const a=i/n*6.28+i,c=Math.cos(a),s=Math.sin(a),l=.6+((i*37)%10)/16,o=((i*53)%10)/28;const ox=Math.cos(a*2.3)*o,oz=Math.sin(a*2.3)*o,w=.035;const q=(t,sd)=>[ox+c*w*sd*(1-t)+s*t*t*.28*l,t*l,oz+s*w*sd*(1-t)-c*t*t*.28*l];const P=[q(0,-1),q(0,1),q(.5,-1),q(.5,1),q(1,0)];for(const f of[[0,1,2],[1,3,2],[2,3,4]])for(const v of f){B.push(...P[v]);A.push(P[v][1]/l)}}
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B,3));g.setAttribute('tip',new T.Float32BufferAttribute(A,1));const M=26000,D=new Float32Array(M*4),q=rng(5);for(let i=0;i<M;i++){D[i*4]=q()*96;D[i*4+1]=q()*96;D[i*4+2]=q();D[i*4+3]=q()*6.28}g.setAttribute('inst',new T.InstancedBufferAttribute(D,4));g.instanceCount=M;
    const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...shared,amb:{value:new T.Color(.2,.25,.27)}},vertexShader:`attribute float tip;attribute vec4 inst;uniform vec3 plr;uniform sampler2D hT,wT;uniform float time;varying float vT,vR;varying vec3 vWp;
      void main(){vec2 c=mod(inst.xy-plr.xz,96.)-48.+plr.xz;vec2 uv=(c+340.)/680.*(220./221.)+.5/221.;vec4 w=texture2D(wT,uv);float d=length(c-plr.xz);float ok=step(.42+inst.z*.35,w.r-w.b*.8)*(1.-smoothstep(38.,48.,d));float h=texture2D(hT,uv).r;float s=(.45+inst.z*.75)*ok;float ca=cos(inst.w),sa=sin(inst.w);vec3 p=position*s;p.xz=mat2(ca,sa,-sa,ca)*p.xz;
       float g=sin(time*1.7+c.x*.16+c.y*.11)*.5+sin(time*4.1+c.x*.7+inst.w)*.18;p.x+=g*tip*tip*.3*s;p.z+=g*tip*tip*.16*s;vec2 aw=c-plr.xz;float near=1.-smoothstep(.3,1.5,length(aw));p.xz+=normalize(aw+.001)*near*tip*.5;p.y*=1.-near*.55;vT=tip;vR=inst.z;vWp=vec3(c.x,h-.04,c.y)+p;gl_Position=projectionMatrix*viewMatrix*vec4(vWp,1.);if(ok<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
      fragmentShader:`varying float vT,vR;varying vec3 vWp;uniform vec3 amb,ga,gb;${AIR}void main(){vec3 v=normalize(vWp-cameraPosition);vec3 a=mix(ga,mix((ga+gb)*.5,gb,vR*vR),vT);float t=pow(max(dot(v,sunD),0.),4.);vec3 c=a*(amb*(hzA*4.6)*(.35+.65*vT)+sunC*(.38*vT+1.5*t*vT));gl_FragColor=vec4(air(c,vWp,cameraPosition),1.);}`}));m.frustumCulled=false;m.visible=!PL.h||!!PL.ga;m.has=!PL.h||!!PL.ga;const ga=PL.ga||[.1,.12,.05],gb=PL.gb||[.34,.28,.13];m.material.uniforms.ga={value:new T.Vector3(...ga)};m.material.uniforms.gb={value:new T.Vector3(...gb)};scene.add(m);return m})();
  function warden(k,x,y,z){ // giant statue of a diver holding a lamp
    k.box(6,3,6,x,y+1.5,z,C.stone3);box(x,z,6,6,y-2,y+3);const b=y+3;for(const s of[-1,1]){k.box(1.5,4,1.7,x+s*1,b+2,z,C.stone2);k.box(1.8,1,2.6,x+s*1,b+.5,z-.4,C.stone);k.cyl(.7,.8,4,x+s*2.4,b+6,z-.6,C.stone2,.5,0,s*.15,8)}
    k.cyl(2,1.8,4.6,x,b+6,z,C.stone2,0,0,0,10);k.tor(1.6,.4,x,b+8.4,z,C.stone,Math.PI/2);k.sph(1.6,x,b+9.7,z,C.stone2);k.cyl(.75,.75,.6,x,b+9.8,z-1.4,C.ink,Math.PI/2);k.cyl(.55,.55,.7,x,b+9.8,z-1.45,C.amber,Math.PI/2,0,0,12,true);
    k.box(1.3,1.7,1.3,x,b+4,z-2.6,C.stone3);k.box(.9,1.1,1.5,x,b+4,z-2.6,C.amber,0,0,0,true);tube(x,z,2.2,y,b+11)}
  function house(k,x,z,w,d,h,ruin){const y=height(x,z)-2,wall=pick(['#5f6b70','#75756a','#52616b','#6d6258']),t=ruin?r(-.05,.05):0;
    k.box(w,h+2,d,x,y+h/2+1,z,wall,t,0,t);k.box(w+.7,.7,d+.7,x,y+h*.45+1,z,C.stone3,t,0,t);box(x,z,w,d,y,y+h+2);
    if(ruin){for(let i=0;i<4;i++)k.box(w*r(.2,.4),r(1,4),d*.25,x+r(-.35,.35)*w,y+h+2.4,z+r(-.36,.36)*d,wall,t,0,t)}
    else{const al=w<d;k.roof((al?w:d)+1.4,r(4,7),(al?d:w)+1.2,x,y+h+2,z,pick([C.roof,'#3d3b4a','#4a3c38']),al?0:Math.PI/2);k.box(1.3,5,1.3,x+w*.25,y+h+5,z+d*.2,C.stone3)}
    for(let f=0;f<Math.floor(h/5);f++)for(let i=0;i<Math.floor(w/3.4);i++)for(const s of[-1,1]){const lit=R()<.16&&!ruin,wx=x-w/2+(i+.5)*w/Math.floor(w/3.4),wy=y+3.4+f*5;k.arch(1.7,3.2,.3,wx,wy,z+s*(d/2+.02),C.stone3);k.arch(1.1,2.5,.45,wx,wy+.3,z+s*(d/2+.02),lit?C.amber:C.glass,0,lit)}
    for(let f=0;f<Math.floor(h/5);f++)for(let i=0;i<Math.floor(d/3.8);i++)for(const s of[-1,1]){const lit=R()<.16&&!ruin,wz=z-d/2+(i+.5)*d/Math.floor(d/3.8);k.arch(1.2,2.7,.35,x+s*(w/2+.02),y+3.6+f*5,wz,lit?C.amber:C.glass,Math.PI/2,lit)}}
  function boat(k,x,y,z,ry,s=1){const sh=new T.Shape();sh.moveTo(-1.6*s,-5*s);sh.quadraticCurveTo(-2.2*s,2*s,0,6*s);sh.quadraticCurveTo(2.2*s,2*s,1.6*s,-5*s);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:1.6*s,bevelEnabled:false,curveSegments:5});g.rotateX(-Math.PI/2);k.add(g,x,y-.8*s,z,C.wood,.05,ry,.12);k.box(.3*s,7*s,.3*s,x,y+3*s,z,C.wood,0,0,.14);tube(x,z,2*s,y-2,y+.9*s)}
  const lamps={};let crown={material:null};
  if(PL.h){const pp=PALACE[PL.id],ks=PL.build({r,R,pick,height,box,tube,road:pp?(x,z)=>Math.min(roadD(x,z),Math.max(0,Math.hypot(x-pp.x,z-pp.z)-pp.r-4)):roadD,house,boat});for(const k of ks)scene.add(k.mesh())}else{
  const K={};for(const a of['bell','city','rust','trench','beacon','wild1','wild2','wild3'])K[a]=new Kit();
  const wild=(x,z)=>z>60?K.wild1:x<0?K.wild2:K.wild3;
  // ---- The Bell: a cathedral you can walk into
  {const k=K.bell,y=8,z0=190,z1=250;
    for(let i=0;i<4;i++){const w=38-i*3,d=12-i*2.6;k.box(w,.45,d,0,y+.2+i*.45,z0-3-d/2,i%2?C.stone2:C.stone);box(0,z0-3-d/2,w,d,y-2,y+.43+i*.45)}
    const f=y+1.8;k.box(30,2.6,z1-z0+6,0,f-1.3,(z0+z1)/2,C.stone3);box(0,(z0+z1)/2,30,z1-z0+6,y-3,f);
    for(const s of[-1,1]){k.box(3,28,60,s*15,f+14,220,C.stone);box(s*15,220,3,60,y-3,f+28);
      for(let i=0;i<5;i++){const z=197+i*11.5;k.arch(4,15,.5,s*16.6,f+7,z,C.ink,Math.PI/2);k.arch(3,13.5,.7,s*16.62,f+7.6,z,i%2?'#d98d3b':'#4f8f93',Math.PI/2,true);k.arch(3,13.5,.7,s*13.4,f+7.6,z,i%2?'#d98d3b':'#4f8f93',Math.PI/2,true);
        const b=z+5.7;k.box(3,19,3,s*24,y+9,b,C.stone2);k.cyl(0,2.1,6,s*24,y+21.5,b,C.roof,0,Math.PI/4,0,4);box(s*24,b,3,3,y-3,y+19);k.box(11,1.6,1.8,s*20,y+20,b,C.stone,0,0,s*-.7);
        if(i<4){k.cyl(1.1,1.3,26,s*8.2,f+13,b,C.stone2,0,0,0,8);k.cyl(1.9,1.2,2,s*8.2,f+25,b,C.stone3,0,0,0,8);k.cyl(1.8,2,1.2,s*8.2,f+.6,b,C.stone3,0,0,0,8);tube(s*8.2,b,1.4,f,f+26)}}
      // towers
      k.box(12,46,12,s*16,y+22,z0,C.stone);box(s*16,z0,12,12,y-3,y+45);k.box(13.4,1.6,13.4,s*16,y+20,z0,C.stone3);k.box(13.4,1.6,13.4,s*16,y+44.6,z0,C.stone3);
      k.arch(4.4,16,.6,s*16,y+24,z0-6.1,C.ink);k.arch(3.2,14,.8,s*16,y+24.6,z0-6.1,'#e09a45',0,true);k.arch(3.6,9,.6,s*16,y+6,z0-6.1,C.stone3);
      k.cyl(0,8.4,26,s*16,y+58,z0,C.roof,0,Math.PI/4,0,4);k.sph(1,s*16,y+71.5,z0,C.brass);
      for(const a of[-1,1])for(const b of[-1,1]){k.cyl(0,1.2,7,s*16+a*5.8,y+49,z0+b*5.8,C.stone2,0,Math.PI/4,0,4)}}
    k.box(20,15,4,0,f+20.5,z0,C.stone);k.box(20,1.4,5,0,f+13.4,z0,C.stone3);k.roof(24,12,4,0,f+28,z0,C.stone2);
    k.tor(5.6,.8,0,f+21.5,z0-2.2,C.stone3);k.cyl(5,5,.6,0,f+21.5,z0-2,'#e6a04a',Math.PI/2,0,0,20,true);for(let i=0;i<6;i++)k.box(.45,10.4,.5,0,f+21.5,z0-2.5,C.ink,0,0,i*Math.PI/6);
    for(const s of[-1,1])k.box(1.5,13.5,3.4,s*9.3,f+6.8,z0-.6,C.stone3);
    k.roof(35,16,58,0,f+28,221,C.roof);k.box(33,28,3,0,f+14,z1,C.stone);box(0,z1,33,3,y-3,f+28);k.arch(9,20,.6,0,f+4,z1-1.7,'#4f8f93',0,true);k.box(.6,20,.7,0,f+13,z1-1.9,C.ink);k.box(9,.6,.7,0,f+12,z1-1.9,C.ink);
    // the bell itself
    k.box(20,1.4,1.4,0,f+25,228,C.wood);k.cyl(.3,.3,5,0,f+22.6,228,C.iron);k.cyl(1.6,2.9,3,0,f+18.8,228,C.copper,0,0,0,16);k.cyl(2.9,4.2,2.6,0,f+16,228,C.copper,0,0,0,16);k.cyl(4.4,4.4,.6,0,f+14.6,228,C.brass,0,0,0,16);k.sph(.9,0,f+14,228,C.iron);
    for(let i=0;i<4;i++)for(const s of[-1,1]){k.box(4,.8,1.2,s*4.6,f+.9,214+i*4.5,C.wood);k.box(.5,.9,1,s*6.2,f+.45,214+i*4.5,C.wood);k.box(.5,.9,1,s*3,f+.45,214+i*4.5,C.wood)}
    for(const s of[-1,1])warden(k,s*22,y,168,Math.PI)}
  // ---- houses
  {const k=K.city;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(!i&&!j)continue;const x=-160+i*21+r(-2,2),z=45+j*21+r(-2,2);if(Math.hypot(x+160,z-45)>57||R()<.06)continue;if(i==2&&j==1)continue;house(k,x,z,r(9,13),r(9,13),pick([8,11,15,20,24]),R()<.36)}
    // clock tower
    const x=-136,z=68,y=-3;k.box(9,38,9,x,y+18,z,C.stone);box(x,z,9,9,y-2,y+37);k.box(10.5,1.4,10.5,x,y+28,z,C.stone3);k.cyl(0,7.2,17,x,y+45.5,z,C.roof,0,Math.PI/4,0,4);for(const s of[-1,1]){k.cyl(3.4,3.4,.5,x,y+32.5,z+s*4.6,C.ink,Math.PI/2,0,0,18);k.cyl(3,3,.6,x,y+32.5,z+s*4.62,'#e8d9b0',Math.PI/2,0,0,18,true);k.box(.35,2.4,.3,x,y+33.4,z+s*5,C.ink);k.box(.35,1.8,.3,x+.7,y+32,z+s*5,C.ink,0,0,1)}
    // broken aqueduct
    for(let i=0;i<7;i++){const ax=-218+i*9,az=100-i*2,ay=height(ax,az);k.box(2.6,17,3,ax,ay+6,az,C.stone2);box(ax,az,2.6,3,ay-3,ay+14);if(i!=3&&i<6){k.box(9.4,2.4,3.6,ax+4.5,ay+15.4,az-1,C.stone,0,.22,0)}}
    // drifting boats
    for(const[a,b,t]of[[-150,30,.4],[-172,60,2],[-145,58,1.2]])boat(k,a,-.1,b,t,.7)}
  // ---- Rust Shallows
  {const k=K.rust,b=(dx,dz,w,d,h)=>{const x=160+dx,z=45+dz,y=-1;k.box(w,h,d,x,y+h/2,z,pick([C.rust,C.rust2,'#6d4a3e']));k.box(w+.8,1,d+.8,x,y+h,z,C.iron);box(x,z,w,d,y-2,y+h);
      const n=Math.max(2,Math.round(w/6));for(let i=0;i<n;i++){k.roof(w/n,3.6,d,x-w/2+(i+.5)*w/n,y+h+.5,z,C.iron2)}
      for(let i=0;i<Math.floor(w/4);i++)for(const s of[-1,1]){k.box(2.2,2.6,.4,x-w/2+2+i*4,y+h*.62,z+s*(d/2+.05),C.ink);k.box(1.7,2.1,.5,x-w/2+2+i*4,y+h*.62,z+s*(d/2+.05),R()<.5?'#ff8a3c':'#2b3036',0,0,0,true)}
      for(const s of[-1,1]){k.box(4.4,5,.5,x,y+3,z+s*(d/2+.1),C.iron);k.box(3.4,.5,.6,x,y+1.8,z+s*(d/2+.2),'#ff7a35',0,0,0,true);k.box(3.4,.5,.6,x,y+3.2,z+s*(d/2+.2),'#ff7a35',0,0,0,true)}};
    b(-30,-28,22,15,13);b(28,-30,17,18,17);b(34,14,16,24,12);b(-34,20,15,20,16);b(4,40,26,12,11);
    const ch=(dx,dz,h,q)=>{const x=160+dx,z=45+dz;k.cyl(q*.7,q,h,x,h/2-1,z,C.rust2,0,0,0,12);for(let i=1;i<4;i++)k.cyl(q*(1-.3*i/4)+.25,q*(1-.3*i/4)+.25,.8,x,h*i/4,z,C.iron,0,0,0,12);k.cyl(q*.55,q*.55,.3,x,h-.8,z,'#ff8a3c',0,0,0,12,true);tube(x,z,q,-3,h-1)};
    ch(-44,-12,46,3);ch(44,-10,58,3.6);ch(12,-46,40,2.6);ch(-14,48,36,2.6);ch(50,34,34,2.4);
    for(const[dx,dz,q]of[[14,-14,4],[-15,8,3.4],[19,30,3.4]]){const x=160+dx,z=45+dz;k.sph(q,x,q+.6,z,C.iron2);k.tor(q,.28,x,q+.6,z,C.copper,Math.PI/2);for(let i=0;i<4;i++)k.cyl(.3,.3,q+1,x+Math.cos(i*1.57+.7)*q*.8,q/2-.4,z+Math.sin(i*1.57+.7)*q*.8,C.iron);tube(x,z,q*.9,-2,q*1.8)}
    const pipe=(x0,z0,x1,z1,y,q)=>{const l=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);k.cyl(q,q,l,160+(x0+x1)/2,y,45+(z0+z1)/2,C.copper,Math.PI/2,a,0,9);for(let i=0;i<=l;i+=8){const t=i/l,x=160+mix(x0,x1,t),z=45+mix(z0,z1,t);k.box(.6,y+2,.6,x,y/2-1,z,C.iron);box(x,z,.6,.6,-3,y)}};
    pipe(-44,-12,-30,20,8,.8);pipe(14,-14,28,-22,7,.7);pipe(-20,38,30,28,9,.9);
    // crane
    k.box(2,26,2,150,12,20,C.iron);box(150,20,2,2,-3,25);k.box(26,1.6,1.6,158,25,20,C.rust2);k.cyl(.12,.12,12,168,19,20,C.ink);k.box(3,2.4,3,168,12,20,C.iron2)
    for(let i=0;i<16;i++){const x=160+r(-46,46),z=45+r(-46,46);if(Math.hypot(x-160,z-45)<9)continue;const q=r(1.6,2.6),y=height(x,z);k.box(q,q,q,x,y+q/2-.1,z,pick([C.wood,C.iron2,C.rust]),0,0,0);box(x,z,q,q,y-1,y+q-.1)}}
  // ---- Black Trench: bones and coral on the sea floor
  {const k=K.trench;for(let i=0;i<8;i++){const x=-14-i*9,z=-70-Math.sin(x*.03)*9,y=height(x,z),q=9-Math.abs(i-3)*1.1;k.tor(q,.75,x,y-1,z,C.bone,0,Math.PI/2,0,Math.PI);for(const s of[-1,1])tube(x,z+s*q,.9,y-3,y+q*.6);k.sph(1.3,x,y+q-.6,z,C.bone,1.5,.8,1)}
    {const x=-94,z=-70-Math.sin(x*.03)*9,y=height(x,z);k.sph(6,x,y+3,z,C.bone,1.5,.8,1);for(const s of[-1,1]){k.sph(1.7,x+4,y+5,z+s*3.6,C.ink)}for(let i=0;i<7;i++)k.cyl(.5,0,2.4,x-6-Math.abs(i-3)*-.8,y+.6,z-3.6+i*1.2,'#efe6d0',0,0,0,6);tube(x,z,6.5,y-3,y+8)}
    for(let i=0;i<150;i++){const x=r(-125,125),z=-70-Math.sin(x*.03)*9+r(-24,24),y=height(x,z);if(y>-7||Math.hypot(x-62,z+66)<9)continue;const q=R();
      if(q<.5){const h=r(4,13),c=pick(['#2f6a5a','#3d7a5c','#28594f']);for(let j=0;j<3;j++)k.cyl(0,.32,h*r(.6,1),x+r(-1,1),y+h*.4,z+r(-1,1),c,r(-.2,.2),0,r(-.2,.2),5)}
      else if(q<.76){const c=pick(['#a34d62','#7d5a96','#c2705a']);for(let j=0;j<4;j++)k.cyl(.55,.25,r(1.5,3.6),x+r(-1.2,1.2),y+1,z+r(-1.2,1.2),c,r(-.5,.5),0,r(-.5,.5),6)}
      else if(q<.9){k.sph(.5,x,y+.9,z,'#58e0c8',1,1,1,true);k.cyl(.15,.3,1.2,x,y+.3,z,'#3d7a5c')}
      else{const s=r(2,4);k.rock(s,x,y+s*.2,z,'#33474e',r(0,6));tube(x,z,s*.85,y-3,y+s*.7)}}
    // bridge above
    for(const z of[-14,-126])for(const s of[1]){k.box(10,30,10,0,-9.6,z,C.stone3);box(0,z,10,10,-30,5.3)}
    k.box(9,1.6,104,0,4.7,-70,C.stone2);box(0,-70,9,104,3.7,5.5);for(const s of[-1,1]){k.box(.8,1.3,122,s*4.5,6.1,-70,C.stone);box(s*4.5,-70,.8,122,3.7,6.8);for(let i=0;i<9;i++){const z=-126+i*14;k.box(1.4,3.2,1.4,s*4.6,6.6,z,C.stone3);if(i%2){k.cyl(.12,.12,3,s*4.6,9.6,z,C.iron);k.box(.8,1,.8,s*4.6,11.2,z,C.amber,0,0,0,true);k.cyl(0,.9,.7,s*4.6,12,z,C.copper,0,.78,0,4)}}}
    for(const z of[-45,-70,-95]){k.box(6,36,5,0,-13.5,z,C.stone3);box(0,z,6,5,-34,4)}}
  // ---- The Beacon
  {const k=K.beacon,x=0,z=-214,y=9;k.cyl(15,16,3,x,y+.6,z,C.stone3,0,0,0,16);tube(x,z,15,y-3,y+2.1);k.cyl(6.6,10,58,x,y+31,z,'#b5ab98',0,0,0,16);tube(x,z,9.6,y,y+60);for(let i=0;i<4;i++)k.cyl(9.5-i*.88+.18,9.9-i*.88+.18,5,x,y+10+i*14,z,i%2?C.blue2:'#8a4a40',0,0,0,16);
    k.cyl(10,7,2.4,x,y+61,z,C.stone3,0,0,0,16);for(let i=0;i<8;i++){const a=i*Math.PI/4;k.cyl(.35,.35,9,x+Math.cos(a)*6,y+66.5,z+Math.sin(a)*6,C.copper);const b=a+.39;if(i!=2)k.arch(1.5,3.4,.5,x+Math.cos(b)*8.2,y+18+i*3.4,z+Math.sin(b)*8.2,C.glass,-b+Math.PI/2)}
    k.cyl(0,8.4,8,x,y+75,z,C.copper,0,0,0,16);k.sph(.9,x,y+79.6,z,C.brass);k.arch(5,8,1,x,y+2,z+9.4,C.wood);k.arch(6.4,9.4,.7,x,y+2,z+9.2,C.stone3);
    for(let i=0;i<13;i++){const a=i/13*Math.PI*2+.24;if(Math.abs(Math.cos(a))<.35&&Math.sin(a)>0)continue;const wx=Math.cos(a)*39,wz=-205+Math.sin(a)*39,h=r(4,10);k.cyl(3.4,4,h,wx,y+h/2-1,wz,C.stone,0,a,0,6);tube(wx,wz,3.7,y-3,y+h-1);if(R()<.5)k.cyl(0,4.4,5,wx,y+h+1.4,wz,C.roof,0,a,0,6)}
    for(const[a,b,w,d]of[[-14,-186,8,2],[15,-184,2,8],[-22,-172,2,7],[21,-170,8,2],[-8,-168,5,2],[27,-196,2,7],[-28,-198,2,6]]){k.box(w,2.6,d,a,y+1.1,b,C.stone2);k.box(w*.6,1.2,d*.6,a+.4,y+2.8,b,C.stone);box(a,b,w,d,y-2,y+2.4)}
    warden(k,-17,y,-160);warden(k,17,y,-160)}
  // ---- the wild coast between
  for(let i=0;i<250;i++){const a=r(0,6.28),q=Math.sqrt(R())*270,x=Math.cos(a)*q,z=Math.sin(a)*q,y=height(x,z);if(roadD(x,z)<7||AREAS.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+7&&p.id!='trench')||(Math.abs(x)<130&&Math.abs(z+70)<34)||y>9)continue;const k=wild(x,z),t=R();
    if(t<.5){const s=r(1.2,4.5);k.rock(s,x,y+s*.15,z,pick([C.stone,C.stone3,'#525a55']),r(0,6));if(s>2)k.rock(s*.5,x+s,y,z+s*.6,C.stone2,r(0,6));tube(x,z,s*.88,y-3,y+s*.62)}
    else if(t<.72&&y>1.2){const h=r(6,11);k.cyl(.25,.6,h,x,y+h/2-.4,z,'#3c352f',r(-.1,.1),0,r(-.12,.12),6);for(let j=0;j<4;j++){const b=r(0,6.28),l=r(2,4);k.cyl(.06,.22,l,x+Math.cos(b)*l*.35,y+h*r(.5,.9),z+Math.sin(b)*l*.35,'#3c352f',Math.sin(b)*.9,0,-Math.cos(b)*.9,5)}tube(x,z,.5,y-2,y+h)}
    else if(t<.86&&y<0&&y>-9){const h=r(3,7);for(let j=0;j<4;j++)k.cyl(0,.25,h,x+r(-2,2),y+h/2-.4,z+r(-2,2),'#3d7a5c',r(-.15,.15),0,r(-.15,.15),5)}
    else if(t<.93&&y>-5&&y<2){const w=r(6,9);k.box(w,8,1.6,x,y+2,z,C.stone2,0,0,.05);k.arch(2,3.6,1.9,x,y+1.4,z,C.ink);box(x,z,w,1.6,y-3,y+6)}}
  boat(K.wild3,74,0,14,.7,2.4);boat(K.wild2,-70,-.4,4,2.2,2.6);boat(K.wild1,96,-.2,130,1.1,2.4);
  // lamp posts guide you along the roads
  for(const[a,b,c,d]of ROADS){const l=Math.hypot(c-a,d-b),n=Math.floor(l/22);for(let i=1;i<n;i++){const t=i/n,s=i%2?1:-1,x=mix(a,c,t)+(d-b)/l*4.6*s,z=mix(b,d,t)-(c-a)/l*4.6*s,y=height(x,z),k=wild(x,z);k.cyl(.16,.26,5.4,x,y+2.4,z,C.iron,0,0,0,6);k.box(.85,1.1,.85,x,y+5.5,z,C.amber,0,0,0,true);k.box(1.1,.2,1.1,x,y+4.9,z,C.copper);k.cyl(0,.95,.8,x,y+6.4,z,C.copper,0,.78,0,4);tube(x,z,.3,y-1,y+5)}}
  for(const k in K)scene.add(K[k].mesh());
  // ---- great lanterns
  for(const a of AREAS){const k=new Kit(),y=ground(a.lx,a.lz,50,0),g=new T.Group();
    k.cyl(3,3.5,1,0,.4,0,C.stone3,0,0,0,8);k.cyl(2.3,2.7,.8,0,1.2,0,C.stone2,0,0,0,8);k.cyl(1.9,2.1,.7,0,1.9,0,C.copper,0,0,0,8);
    for(let i=0;i<4;i++){const b=i*Math.PI/2+.785;k.cyl(.2,.24,5,Math.cos(b)*1.75,4.6,Math.sin(b)*1.75,C.copper2)}k.cyl(1.9,2.1,.5,0,7.2,0,C.copper,0,0,0,8);k.cyl(.3,2.3,1.9,0,8.4,0,C.copper,0,0,0,8);k.tor(.7,.16,0,9.8,0,C.brass);
    g.add(k.mesh());const core=new T.Mesh(new T.CylinderGeometry(1.3,1.3,4.6,12),glowOff);core.position.y=4.6;g.add(core);
    const beam=new T.Mesh(new T.CylinderGeometry(1.1,2.2,170,14,1,true),new T.MeshBasicMaterial({color:C.amber,transparent:true,opacity:.16,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending}));beam.position.y=92;beam.visible=false;g.add(beam);
    g.position.set(a.lx,y,a.lz);scene.add(g);tube(a.lx,a.lz,2.9,y-2,y+9);
    a.y=y;lamps[a.id]={g,lit:false,set(v){this.lit=v;core.material=v?glowOn:glowOff;beam.visible=v&&a.id!='bell'}}}
  // the lighthouse crown
  crown=new T.Mesh(new T.CylinderGeometry(4.4,4.4,8,16),glowOff);crown.position.set(0,75.4,-214);scene.add(crown);

  }
  // ---- sea
  const sea=new T.Mesh(new T.CircleGeometry(1500,64).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{...shared,lava:LAVA,org:{value:ORG}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`precision highp sampler2DArray;uniform sampler2DArray tN;uniform sampler2D hT,skyT;uniform float lava;uniform vec2 org;varying vec3 w;${AIR}
     float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
     vec3 sky(vec3 d,float l){return textureLod(skyT,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5),l).rgb;}
     void main(){vec3 V=w-cameraPosition;float d=length(V);V/=d;vec2 q=(w.xz+340.)/680.*(220./221.)+.5/221.;float dp=(max(abs(w.x-org.x),abs(w.z-org.y))<336.)?max(0.,-texture2D(hT,q).r):30.;
      vec2 a=texture(tN,vec3(w.xz*.045+vec2(time*.012,time*.008),11.)).rg-.5,b=texture(tN,vec3(w.xz*.13-vec2(time*.021,-time*.017),11.)).rg-.5,e=texture(tN,vec3(w.xz*.41+vec2(-time*.05,time*.04),11.)).rg-.5;float calm=smoothstep(.1,2.5,dp);
      vec2 s=(a*1.1+b*.9+e*.5*(1.-smoothstep(20.,90.,d)))*(.35+.65*calm)*(1.-.55*smoothstep(60.,400.,d));vec3 n=normalize(vec3(s.x,1.,s.y));bool up=cameraPosition.y>0.;if(!up)n=-n;
      float fr=.02+.98*pow(1.-max(dot(-V,n),0.),5.);vec3 r=reflect(V,n);r.y=abs(r.y)+.01;vec3 rf=sky(r,up?1.5:3.);float sp=pow(max(dot(r,sunD),0.),420.)*18.+pow(max(dot(r,sunD),0.),60.)*.9;rf+=sunC*.68*sp;
      vec3 deep=vec3(.006,.03,.036),shal=vec3(.05,.12,.105);vec3 body=mix(shal,deep,1.-exp(-dp*.45));body+=vec3(.02,.09,.075)*pow(max(dot(V,sunD),0.),3.)*calm;
      float al=1.-exp(-dp*(.9+1.2*(1.-max(-V.y,0.))));vec3 c=mix(body,rf,clamp(fr,0.,1.));al=max(al,fr);
      float f1=ns(w.xz*1.3+time*.25)*.6+ns(w.xz*3.7-time*.3)*.4,line=sin(dp*5.-time*1.1)*.5+.5;float foam=(1.-smoothstep(.02,.55,dp))*smoothstep(.34,.72,f1+.34*line)+(1.-smoothstep(.0,.13,dp))*.5;foam+=smoothstep(.66,.8,ns(w.xz*.14+a*3.)*.5+f1*.5)*calm*.16*(1.-smoothstep(40.,140.,d));
      c=mix(c,vec3(.55,.55,.5),clamp(foam,0.,.85));al=max(al,foam*.9);if(!up){c=mix(vec3(.03,.16,.17),sky(refract(V,-vec3(0.,-1.,0.)+n*.0,1.)*vec3(1.,1.,1.),4.)*vec3(.4,.8,.8),pow(max(V.y,0.),1.5)*.8)+vec3(.3,.4,.35)*pow(max(dot(normalize(V+n*.25),sunD),0.),24.);al=.93;}
      if(lava>.5){vec2 z=w.xz*.05+vec2(time*.01,time*.006);float k=abs(ns(z*1.7+ns(z*3.+time*.03)*1.4)-.5)+abs(ns(z*5.-time*.02)-.5)*.45;float hot=smoothstep(.17,.02,k);c=mix(vec3(.018,.012,.011),vec3(5.5,1.15,.12),hot)+vec3(1.2,.2,.02)*(1.-smoothstep(0.,1.4,dp))*.6+vec3(.16,.025,.004);al=1.;}
      gl_FragColor=vec4(air(c,w,cameraPosition),clamp(al,0.,1.));}`}));sea.renderOrder=2;sea.frustumCulled=false;scene.add(sea);LAND.sea=sea;farStart(scene);
  return{lamps,sea,grass,crown}}
export function drawMap(ctx,S,P,lamps,foes){const im=ctx.createImageData(S,S),R=300,ox=ORG.x,oz=ORG.y;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=(i/S-.5)*2*R+ox,z=(j/S-.5)*2*R+oz,h=height(x,z),k=(j*S+i)*4;let c=PL.lava&&h<0?[214,84,28]:h<-8?[16,34,46]:h<-2.5?[28,62,72]:h<0?[52,102,102]:h<1.5?[190,176,138]:h<6?[118,132,98]:[160,154,134];if(roadD(x,z)<3&&h>-1)c=[226,208,168];if(Math.floor(h/3)!=Math.floor(height(x+1.4,z+1.4)/3))c=c.map(v=>v*.7);im.data.set([...c,255],k)}ctx.putImageData(im,0,0);
  const p=(x,z)=>[((x-ox)/R/2+.5)*S,((z-oz)/R/2+.5)*S];ctx.fillStyle='#1a222b';for(const s of solids)if(s.y1>1){const[a,b]=p(s.x0,s.z0),[c,d]=p(s.x1,s.z1);ctx.fillRect(a,b,c-a,d-b)}
  ctx.textAlign='center';ctx.font='700 34px "Grenze Gotisch",serif';ctx.lineJoin='round';for(const a of AREAS){const[x,y]=p(a.lx,a.lz);ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fillStyle=lamps[a.id].lit?'#ffb441':'#1a222b';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#efe3cb';ctx.stroke();ctx.lineWidth=8;ctx.strokeStyle='#0a1019';ctx.strokeText(a.name,x,y-24);ctx.fillStyle='#efe3cb';ctx.fillText(a.name,x,y-24)}
  ctx.font='600 30px Grenze,serif';for(const a of COLONIES.filter(c=>c.id==PL.id)){const[x,y]=p(a.x,a.z);ctx.lineWidth=7;ctx.strokeStyle='#0a1019';ctx.strokeText(a.name,x,y-20);ctx.fillStyle='#7fd8c4';ctx.fillText(a.name,x,y-20)}
  ctx.fillStyle='#ff4a63';for(const f of foes){const[x,y]=p(f.p.x,f.p.z);ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}
  const[x,y]=p(P.p.x,P.p.z);ctx.save();ctx.translate(x,y);ctx.rotate(-P.yaw);ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(12,14);ctx.lineTo(0,7);ctx.lineTo(-12,14);ctx.closePath();ctx.fillStyle='#ffb441';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#0a1019';ctx.stroke();ctx.restore()}

// ---- the far lands: scenery and hamlets beyond the town, made as you travel and the same every time you return
const CHK=96,REACH=3,CORE=268;let far=null;
const boulder=(k,r,c,sy=.7,x=0,z=0,y=0)=>{const o=new T.IcosahedronGeometry(r,1),P=o.attributes.position;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i),d=P.getZ(i),n=.82+.24*Math.sin(a*2.1/r+1+x)*Math.cos(d*1.7/r)+.12*Math.sin(b*5/r+z);P.setXYZ(i,a*n,b*n*sy,d*n)}o.computeVertexNormals();k.add(o,x,y+r*sy*.3,z,c)};
const HH=Math.PI/2,stoneHut=(wall,roof,lit='#ffd58a')=>k=>{k.box(5,4.8,4.2,0,1.2,0,wall);k.roof(5.8,2.6,4.8,0,3.6,0,roof);k.box(.95,1.8,.14,-.9,.9,-2.1,'#3a2a1e');k.box(.8,.9,.12,1.4,1.9,-2.1,lit,0,0,0,true);k.box(.7,2.4,.7,1.6,4.8,.8,C.stone3);return[3.2,4.6]};
const folk=(skin,coat,kind)=>k=>{k.cyl(.2,.3,1.05,0,.95,0,coat,0,0,0,8);k.cyl(.17,.2,.5,0,.25,0,'#2a2622',0,0,0,6);k.sph(.16,0,1.64,0,skin);for(const s of[-1,1])k.cyl(.07,.08,.7,s*.3,1.1,0,coat,0,0,s*.16,6);
  if(kind=='goblin')for(const s of[-1,1])k.cyl(0,.05,.3,s*.25,1.7,0,skin,0,0,-s*1.3,4);if(kind=='elf')for(const s of[-1,1])k.cyl(0,.035,.26,s*.17,1.78,.04,skin,-.4,0,-s*.5,4);if(kind=='gnome'){k.cyl(0,.2,.5,0,2,0,'#a8322a',0,0,0,8);k.cyl(.13,0,.3,0,1.42,-.12,'#efe9d8',.3,0,0,6)}return[0,0]};
// for each planet: rock colours, the tall thing its land grows, its houses, its people, and what they work at
const FARS={
 coast:{rock:['#4a565c','#5f6b70'],tallP:.3,glow:'#ffb441',tall:k=>{k.box(4.4,7,1.2,0,2.6,0,'#5f6b70',.03,0,.06);k.box(1.2,10,1.2,-2.4,4,0,'#52616b',0,0,-.05);k.box(2.2,.8,1.4,-1.6,6.4,0,C.stone3,0,0,.1);return[2.4,6]},hut:stoneHut('#5f6b70','#3d3b4a'),folk:folk('#b98363','#3d5a6a'),
  work:k=>{for(const s of[-1,1])k.cyl(.14,.18,5,s*1.6,2.4,0,C.wood,0,0,-s*.25,6);k.cyl(.5,.5,2.4,0,3.4,0,C.rust,0,0,HH,10);k.cyl(.03,.03,3,0,1.9,0,C.ink);k.box(1,.8,1,0,.3,0,C.rust2);return[1.8,5]}},
 ninefold:{rock:['#39434b','#4a565c'],tallP:.3,glow:'#ffb457',tall:k=>{k.box(5.2,13,3,0,5,0,C.stone,.04,0,.05);k.box(5.6,.7,3.5,.2,11.7,0,C.stone3,.04,0,.05);return[2.7,11]},hut:stoneHut('#52616b','#3d3b4a'),folk:folk('#b98363','#4a5a66'),
  work:k=>{for(const[x,y,z]of[[0,0,0],[1.7,0,.2],[.8,1.3,.1],[-1.5,0,-.6]])k.box(1.6,1.3,1.4,x,y+.6,z,C.stone2,0,x*.3);k.cyl(.14,.18,6,-2.6,2.9,1,C.wood,0,0,.5,6);k.cyl(.03,.03,2.6,-1,3.7,1,C.ink);return[2.4,2.8]}},
 gull:{rock:['#9a5a3c','#b06b48'],tallP:.22,glow:'#ffb070',tall:k=>{const o=new T.CylinderGeometry(3,4.2,22,10,5),P=o.attributes.position;for(let j=0;j<P.count;j++){const A=Math.atan2(P.getX(j),P.getZ(j)),m=1+.13*Math.sin(A*3)+.1*Math.sin(P.getY(j)*.55);P.setX(j,P.getX(j)*m);P.setZ(j,P.getZ(j)*m)}o.computeVertexNormals();k.add(o,0,9,0,'#9a5a3c');return[4,19]},hut:stoneHut('#b9b09a','#8a4a40'),folk:folk('#a8744e','#7b2015'),
  work:k=>{k.cyl(.9,1.3,7,0,3.3,0,'#b9b09a',0,0,0,10);k.cyl(0,1.4,1.8,0,7.7,0,'#8a4a40',0,0,0,10);for(let j=0;j<4;j++){const q=j*HH+.4;k.box(.9,4.4,.08,Math.sin(q)*2.4,5.6+Math.cos(q)*2.4,-1.5,'#b3a488',0,0,-q)}return[1.4,7]}},
 hush:{rock:['#3a4448','#2e3a3c'],tallP:.55,glow:'#a9e6d2',tall:k=>{k.cyl(.2,.8,13,0,5.6,0,'#2e2a26',.06,0,-.05,7);for(let j=0;j<5;j++){const b=j*1.3,l=2.4+j%3;k.cyl(.04,.18,l,Math.cos(b)*l*.4,6+j*1.2,Math.sin(b)*l*.4,'#2e2a26',Math.sin(b)*1.1,0,-Math.cos(b)*1.1,5)}return[.8,11]},hut:stoneHut('#3c352f','#2a2f2c','#a9e6d2'),folk:folk('#9a8a78','#2c312b'),
  work:k=>{for(const s of[-1,1])k.cyl(.1,.12,3,s*1.8,1.4,0,C.wood,0,0,0,6);k.cyl(.06,.06,3.8,0,2.8,0,C.wood,0,0,HH,6);for(let j=0;j<5;j++){k.cyl(.02,.02,.7,-1.4+j*.7,2.4,0,C.ink);k.sph(.16,-1.4+j*.7,1.95,0,j%2?'#4f7f78':'#6b5a86')}return[1.9,3]}},
 drydock:{rock:['#cfc4b2','#b9b09a'],tallP:.25,glow:'#ffc860',tall:k=>{for(let j=0;j<5;j++){const t=j/4-.5,w=2.6*Math.sin(Math.PI*(.15+.7*j/4));for(const s of[-1,1])k.hose2([[s*.2,-.4,t*9],[s*w*.8,.8,t*9],[s*w,w*.9,t*9],[s*w*.8,w*1.6,t*9]],.17,j%2?C.wood:'#4b4f55')}k.box(.5,.6,10,0,.1,0,C.wood);return[2.6,3]},hut:stoneHut('#d8cdb8','#8a6a4a'),folk:folk('#b98363','#8a6632'),
  work:k=>{k.box(2,1.2,6.4,0,1.5,0,'#6b5138');k.box(1.4,.9,1.6,0,1.9,-3.4,'#6b5138',.5);for(const z of[-2,0,2])for(const s of[-1,1])k.cyl(.1,.12,2.4,s*1.3,.8,z,C.wood,0,0,-s*.3,6);k.cyl(.07,.07,3.6,0,3.8,.6,C.wood);return[2.4,2.4]}},
 frost:{rock:['#77848e','#8a969e'],tallP:.45,glow:'#bfe9ff',tall:k=>{for(let j=0;j<4;j++){const h=4+j*2.6;k.cyl(.05,.5+j*.22,h,Math.cos(j*2)*1.1,h*.45,Math.sin(j*2)*1.1,j%2?'#9fc4d8':'#c8dfe8',Math.sin(j)*.28,0,Math.cos(j*1.7)*.28,6)}return[1.6,9]},hut:stoneHut('#6f7a84','#39434b','#bfe9ff'),folk:folk('#c9a58a','#5a6672'),
  work:k=>{for(const s of[-1,1])k.cyl(.14,.2,6.4,s*1.5,3,0,C.iron,0,0,-s*.24,6);k.tor(1,.14,0,6,0,C.iron2,0,HH);k.cyl(.03,.03,5,0,3.2,0,C.ink);k.box(1.4,1,1.4,0,.3,0,'#9fc4d8');return[1.9,6.4]}},
 ember:{rock:['#3a3431','#2a2523'],tallP:.4,glow:'#ff7a30',tall:k=>{for(let j=0;j<3;j++){const h=5+j*2.4;k.cyl(.06,.7+j*.2,h,Math.cos(j*2.2)*1.2,h*.45,Math.sin(j*2.2)*1.2,j%2?'#3a3431':'#2a2523',Math.sin(j)*.2,0,Math.cos(j*1.7)*.2,5)}return[1.7,8]},hut:stoneHut('#4a403c','#2a2523','#ff8a3c'),folk:folk('#a8744e','#5a3424'),
  work:k=>{k.cyl(1.7,2.1,3.4,0,1.5,0,'#3a3431',0,0,0,10);k.cyl(.6,.9,4.6,.5,5,.3,'#4a403c',0,0,0,8);k.box(1.2,1,.3,0,1.1,-2,'#ff6a20',0,0,0,true);k.cyl(.5,.5,.2,.5,7.3,.3,'#ff8a3c',0,0,0,8,true);k.box(1.2,.5,.8,-2.6,.6,-.6,C.iron);return[2.3,6.8]}},
 mire:{rock:['#4a4438','#5a4a42'],tallP:.6,glow:'#c8ff4a',tall:k=>{k.cyl(.3,.52,4.2,0,1.8,0,C.bone,.06,0,-.04,7);k.lathe([[.2,0],[2.6,.05],[2.4,.7],[1.4,1.5],[0,1.8]],0,3.8,0,'#8a9a2a',{seg:10});return[.6,4.6]},hut:k=>{k.lathe([[2.5,-1],[2.8,1.1],[2.2,2.5],[1,3.3],[0,3.5]],0,0,0,'#6b4a2e',{seg:8});k.box(.9,1.3,.2,0,.7,-2.7,'#c8ff4a',0,0,0,true);k.cyl(.18,.26,2.2,.9,3.6,0,C.iron,.2,0,-.25,6);return[2.8,3.4]},folk:folk('#6f9440','#5a4a32','goblin'),
  work:k=>{boulder(k,1.8,C.rust,.6);for(let j=0;j<5;j++)k.box(.9,.5,1.2,Math.cos(j*1.3)*1.2,1+j*.22,Math.sin(j*1.3)*1.2,j%2?C.iron:C.copper,j*.4,j,j*.3);k.cyl(.12,.16,5.4,1.6,2.6,0,C.iron,0,0,-.5,6);k.box(.4,.4,.4,2.9,4.9,0,'#c8ff4a',0,0,0,true);return[2.2,2.6]}},
 vale:{rock:['#6a7a80','#8a989c'],tallP:.6,glow:'#bffff0',tall:k=>{k.cyl(.55,1,22,0,10,0,'#cfd6d0',.03,0,-.03,8);for(let j=0;j<3;j++)boulder(k,4+j,j%2?'#4f8a80':'#69b0a2',.6,Math.cos(j*2.1)*2.4,Math.sin(j*2.1)*2.4,18+j);return[1,20]},hut:k=>{k.cyl(1.3,1.6,7.4,0,2.7,0,'#e4e8e2',0,0,0,10);k.cyl(0,1.8,3.4,0,8.1,0,'#3f6f6a',0,0,0,10);k.arch(1.1,2.3,.3,0,0,-1.52,'#9ffff0',0,true);k.sph(.3,0,10,0,'#bffff0',1,1.3,1,true);return[1.7,8]},folk:folk('#d9cdb8','#2f6a5a','elf'),
  work:k=>{for(let j=0;j<7;j++){const a=j*.9;k.cyl(0,.24,1.2+j%3*.7,Math.cos(a)*1.6,.6+j%3*.3,Math.sin(a)*1.6,'#9ffff0',Math.sin(a)*.25,0,-Math.cos(a)*.25,5,true)}k.cyl(1.9,2.1,.3,0,.05,0,'#e4e8e2',0,0,0,12);return[2.1,1.6]}},
 cog:{rock:['#8a8478','#a89a80'],tallP:.5,glow:'#ffd58a',tall:k=>{k.cyl(.3,.46,3.6,0,1.5,0,C.wood,0,0,0,7);boulder(k,2.6,'#5f9a3a',.85,0,0,3.2);return[.5,4]},hut:k=>{k.cyl(2.2,2.4,3.4,0,1,0,'#e6d8b8',0,0,0,12);k.cyl(0,2.9,2.8,0,4.1,0,'#a8322a',0,0,0,12);k.cyl(.85,.85,.2,0,1,-2.36,'#6b4a2e',HH,0,0,12);k.cyl(.3,.3,.22,1.3,1.6,-1.98,'#ffd58a',HH,.6,0,8,true);k.cyl(.2,.26,2,1.1,4.4,.4,C.copper,0,0,0,7);return[2.5,4.6]},folk:folk('#d9a07a','#b87a3c','gnome'),
  work:k=>{k.cyl(.3,.44,5,0,2.3,0,'#e6d8b8',0,0,0,8);k.tor(1.5,.24,0,5,-.5,C.brass);for(let j=0;j<8;j++){const a=j*.785;k.box(.45,.45,.4,Math.cos(a)*1.78,5+Math.sin(a)*1.78,-.5,C.brass,0,0,a)}for(let j=0;j<3;j++)k.box(3,.18,.14,0,5,-.5,C.copper,0,0,j*1.047);return[.7,5]}}};
// turn each small model into plain number lists once, so a chunk can be stitched together quickly
function prefabs(id){const F=FARS[id]||FARS.coast,mk=f=>{const k=new Kit(),[r,h]=f(k)||[0,0],g=k.geo(),A=g.a.attributes;g.a.dispose?.();return{r,h,na:A.position.count,P:A.position.array,N:A.normal.array,S:A.sn.array,C:A.color.array,M:A.mt.array,W:A.aw.array,nb:g.b?g.b.attributes.position.count:0,GP:g.b?.attributes.position.array,GC:g.b?.attributes.color.array}};
  return{tallP:F.tallP,tall:mk(F.tall),hut:mk(F.hut),folk:mk(F.folk),work:mk(F.work),rock:mk(k=>{boulder(k,1.3,F.rock[0]);boulder(k,.7,F.rock[1],.7,1.3,.5);return[1.1,.8]}),lamp:mk(k=>{k.cyl(.07,.1,3.2,0,1.5,0,C.iron,0,0,0,6);k.box(.36,.44,.36,0,3.3,0,F.glow,0,0,0,true);return[0,0]})}}
function stitch(list){let na=0,nb=0;for(const[p]of list){na+=p.na;nb+=p.nb}const P=new Float32Array(na*3),Nn=new Float32Array(na*3),Sn=new Float32Array(na*3),Cc=new Float32Array(na*3),Mt=new Float32Array(na),Aw=new Float32Array(na*2),GP=new Float32Array(nb*3),GC=new Float32Array(nb*3);let o=0,g=0;
  for(const[p,x,y,z,ry,s]of list){const c=Math.cos(ry),n=Math.sin(ry);for(let i=0;i<p.na;i++,o++){const i3=i*3,o3=o*3;let a=p.P[i3],d=p.P[i3+2];P[o3]=x+(a*c+d*n)*s;P[o3+1]=y+p.P[i3+1]*s;P[o3+2]=z+(d*c-a*n)*s;a=p.N[i3];d=p.N[i3+2];Nn[o3]=a*c+d*n;Nn[o3+1]=p.N[i3+1];Nn[o3+2]=d*c-a*n;a=p.S[i3];d=p.S[i3+2];Sn[o3]=a*c+d*n;Sn[o3+1]=p.S[i3+1];Sn[o3+2]=d*c-a*n;Cc[o3]=p.C[i3];Cc[o3+1]=p.C[i3+1];Cc[o3+2]=p.C[i3+2];Mt[o]=p.M[i];Aw[o*2]=p.W[i*2];Aw[o*2+1]=p.W[i*2+1]}
    for(let i=0;i<p.nb;i++,g++){const i3=i*3,g3=g*3,a=p.GP[i3],d=p.GP[i3+2];GP[g3]=x+(a*c+d*n)*s;GP[g3+1]=y+p.GP[i3+1]*s;GP[g3+2]=z+(d*c-a*n)*s;GC[g3]=p.GC[i3];GC[g3+1]=p.GC[i3+1];GC[g3+2]=p.GC[i3+2]}}
  const f=(a,n)=>new T.BufferAttribute(a,n),a=new T.BufferGeometry();a.setAttribute('position',f(P,3));a.setAttribute('normal',f(Nn,3));a.setAttribute('sn',f(Sn,3));a.setAttribute('color',f(Cc,3));a.setAttribute('mt',f(Mt,1));a.setAttribute('aw',f(Aw,2));a.computeBoundingSphere();let b=null;if(nb){b=new T.BufferGeometry();b.setAttribute('position',f(GP,3));b.setAttribute('color',f(GC,3));b.computeBoundingSphere()}return{a,b}}
function farStart(scene){let seed=7;for(const ch of PL.id)seed=seed*31+ch.charCodeAt(0)|0;far={scene,seed,pre:prefabs(PL.id),chunks:new Map(),q:[],cx:1e9,cz:1e9,hamlets:0}}
function makeChunk(cx,cz){const F=far,R=rng(Math.imul(cx,73856093)^Math.imul(cz,19349663)^F.seed),r=(a,b)=>a+R()*(b-a),x0=cx*CHK,z0=cz*CHK,list=[],sol=[],pre=F.pre,put=(p,x,z,ry,s,dy=0)=>{const y=height(x,z);list.push([p,x,y+dy,z,ry,s]);if(p.r)sol.push(tube(x,z,p.r*s,y-2,y+p.h*s))};
  // a hamlet, where the ground is dry and level enough
  let vx=0,vz=0,vil=false;if(R()<.3){vx=x0+r(.25,.75)*CHK;vz=z0+r(.25,.75)*CHK;const h=height(vx,vz);vil=vx*vx+vz*vz>(CORE+40)**2&&h>1.2&&Math.abs(height(vx+9,vz)-h)<2.4&&Math.abs(height(vx,vz+9)-h)<2.4&&Math.abs(height(vx-9,vz-9)-h)<2.8;
    if(vil){const n=4+(R()*4|0);for(let i=0;i<n;i++){const a=i/n*6.283+r(-.25,.25),d=r(11,19),x=vx+Math.sin(a)*d,z=vz+Math.cos(a)*d;if(height(x,z)<.8)continue;put(pre.hut,x,z,a,r(.85,1.2),-.2);if(R()<.7){const b=a+r(.5,1);put(pre.folk,vx+Math.sin(b)*(d-4.5),vz+Math.cos(b)*(d-4.5),r(0,6.28),r(.94,1.06))}}
      put(pre.work,vx+r(-2,2),vz+r(-2,2),r(0,6.28),1);for(let i=0;i<3;i++){const a=r(0,6.28);put(pre.lamp,vx+Math.sin(a)*7,vz+Math.cos(a)*7,0,1)}put(pre.folk,vx+r(2.5,4),vz+r(-3,3),r(0,6.28),1)}}
  const n=7+(R()*6|0);for(let i=0;i<n;i++){const x=x0+R()*CHK,z=z0+R()*CHK,t=R(),ry=r(0,6.28),sc=R();if(x*x+z*z<CORE*CORE||(vil&&Math.hypot(x-vx,z-vz)<25))continue;const h=height(x,z);if(h<-1.5)continue;if(h>.4&&t<pre.tallP)put(pre.tall,x,z,ry,.6+sc*.9,-.4);else put(pre.rock,x,z,ry,.6+sc*1.6,-.2)}
  let o=null;if(list.length){o=inst(stitch(list));F.scene.add(o)}return{o,sol,vil,at:[vx,vz]}}
function farStep(px,pz){const F=far;if(!F)return;const cx=Math.floor(px/CHK),cz=Math.floor(pz/CHK);if(cx!=F.cx||cz!=F.cz){F.cx=cx;F.cz=cz;const want=new Set();F.q=[];for(let dz=-REACH;dz<=REACH;dz++)for(let dx=-REACH;dx<=REACH;dx++){const X=cx+dx,Z=cz+dz;
      // a chunk that lies wholly inside the town's own land has nothing to add
      const fx=Math.max(Math.abs(X*CHK),Math.abs((X+1)*CHK)),fz=Math.max(Math.abs(Z*CHK),Math.abs((Z+1)*CHK));if(fx*fx+fz*fz<CORE*CORE)continue;const k=X+','+Z;want.add(k);if(!F.chunks.has(k))F.q.push([X,Z,dx*dx+dz*dz])}
    F.q.sort((a,b)=>b[2]-a[2]);for(const[k,c]of F.chunks)if(!want.has(k)){if(c.o){F.scene.remove(c.o);c.o.traverse(m=>m.geometry?.dispose())}for(const s of c.sol)unsolid(s);F.chunks.delete(k)}}
  // one new chunk a frame, nearest first, so travelling never stutters
  const j=F.q.pop();if(j)F.chunks.set(j[0]+','+j[1],makeChunk(j[0],j[1]))}
export const farInfo=()=>far?{chunks:far.chunks.size,waiting:far.q.length,hamlets:[...far.chunks.values()].filter(c=>c.vil).map(c=>c.at)}:null;
