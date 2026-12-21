// The lantern navy: gothic warships with cathedral towers, gun turrets, broadside batteries and torpedo tubes,
// attack fighters launched from their hangars, burning hull damage, and merchant haulers crossing the sky.
import * as T from 'three';
import {Kit,inst,clamp} from './kit.js';
import {height} from './world.js';
const HP=Math.PI/2;

// a hull seen from above: the prow points to -z
function fp(L,W,prow){const f=-L/2,b=L/2;return{
  ram:[[0,f],[W*.5,f+L*.1],[W*.92,f+L*.26],[W,f+L*.34],[W,b-L*.08],[W*.82,b],[-W*.82,b],[-W,b-L*.08],[-W,f+L*.34],[-W*.92,f+L*.26],[-W*.5,f+L*.1]],
  blade:[[0,f],[W*.3,f+L*.18],[W*.72,f+L*.36],[W,f+L*.46],[W,b-L*.06],[W*.78,b],[-W*.78,b],[-W,b-L*.06],[-W,f+L*.46],[-W*.72,f+L*.36],[-W*.3,f+L*.18]],
  lance:[[0,f],[W*.22,f+L*.1],[W*.45,f+L*.32],[W,f+L*.52],[W,b-L*.05],[W*.7,b],[-W*.7,b],[-W,b-L*.05],[-W,f+L*.52],[-W*.45,f+L*.32],[-W*.22,f+L*.1]]}[prow]}
function widthAt(pts,z){let w=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]-z)*(b[1]-z)<=0&&a[1]!=b[1]){const t=(z-a[1])/(b[1]-a[1]);w=Math.max(w,a[0]+(b[0]-a[0])*t)}}return w}
// one layer of hull: the outline pushed up into a slab
const slab=(k,pts,sx,sz,dz,y,th,c,bev)=>k.poly(pts.map(([x,z])=>[x*sx,z*sz+dz]),th,0,y,0,c,HP,0,0,bev);

// a: armor, a2: second armor, d: dark iron, t: gilding, r: roofs, w: windows, e: engine glow
const SPEC={
 bulwark:{L:98,W:13,H:8.5,prow:'ram',ribs:7,tur:4,ts:1.25,eng:[[-8,-1,3.6],[0,-1,3.9],[8,-1,3.6]],col:{a:'#5b6068',a2:'#4a4f57',d:'#2a2d33',t:'#b8954a',r:'#3b3f46',w:'#ffb457',e:'#8fc8ff'}},
 breaker:{L:104,W:9,H:7,prow:'blade',ribs:6,tur:3,ts:1.05,fins:true,eng:[[-4.6,-.6,3],[4.6,-.6,3],[0,3,2.2]],col:{a:'#8e2c20',a2:'#cfc6b2',d:'#2e2522',t:'#c9a050',r:'#7b2015',w:'#ffc070',e:'#ff8a3c'}},
 shade:{L:94,W:8,H:6,prow:'lance',ribs:5,tur:2,ts:1,eng:[[-4.5,-.4,2.6],[4.5,-.4,2.6]],col:{a:'#30363b',a2:'#262b2f',d:'#16191c',t:'#5f6b66',r:'#1f2427',w:'#7fe0c8',e:'#4fd8bf'}},
 mender:{L:92,W:11,H:7.5,prow:'ram',ribs:6,tur:3,ts:1.05,lamp:true,cream:true,eng:[[-5,-.8,3],[5,-.8,3]],col:{a:'#d9d4c8',a2:'#c8c2b4',d:'#2f4a8a',t:'#c99c50',r:'#2f4a8a',w:'#ffd58a',e:'#ffb85a'}},
 escort:{L:28,W:3.2,H:2.6,prow:'blade',ribs:3,tur:0,ts:.5,small:true,eng:[[-1.6,0,1.1],[1.6,0,1.1]],col:{a:'#4a4f57',a2:'#3b3f46',d:'#23262b',t:'#b8954a',r:'#3b3f46',w:'#ffb457',e:'#5aa8ff'}}};

export function warship(k,type){const o=SPEC[type],{L,W}=o,Ht=o.H,c=o.col,u=Ht/8,f=-L/2,b=L/2,pts=fp(L,W,o.prow),wa=z=>widthAt(pts,z),dk=Ht*.95,cz=b-L*.25;let seed=L*7+W;const R=()=>(seed=(seed*9301+49297)%233280)/233280;
  const meta={tur:[],broad:[],noz:[],hangar:[0,-Ht*1.3,L*.05],L,W,H:Ht,c,wa,type};
  // a stepped hull: keel, lower hull, upper hull and deck, with gilded bands between
  k.lay=13;slab(k,pts,.55,.88,0,-Ht*.66,Ht*.5,c.d,.15*u);slab(k,pts,1,1,0,-Ht*.12,Ht*.76,c.a,.15*u);k.lay=o.cream?14:13;slab(k,pts,.9,.97,L*.012,Ht*.43,Ht*.44,c.a2,.12*u);k.lay=13;slab(k,pts,.7,.8,L*.07,Ht*.8,Ht*.3,c.a,.1*u);
  slab(k,pts,1.02,1.004,0,Ht*.24,.4*u,c.t,.05);slab(k,pts,.92,.975,L*.012,Ht*.64,.3*u,c.t,.05);slab(k,pts,1.015,1.003,0,-Ht*.47,.3*u,c.t,.05);
  // ribs down the flanks, with gun ports and lit decks between them
  const zs=f+L*(o.prow=='ram'?.34:o.prow=='blade'?.46:.52)+2*u,ze=b-L*.08,nr=o.ribs;
  for(let i=0;i<=nr;i++){const z=zs+(ze-zs)*i/nr,w=wa(z);for(const s of[-1,1]){k.box(1.2*u,Ht*1.2,1.5*u,s*(w+.3*u),-Ht*.02,z,c.a2,0,0,s*.08);k.box(.9*u,.6*u,1.8*u,s*(w+.6*u),Ht*.6,z,c.t);k.cyl(0,.35*u,1.4*u,s*(w+.6*u),Ht*.6+1*u,z,c.t,0,0,0,4)}}
  for(let i=0;i<nr;i++){const z=zs+(ze-zs)*(i+.5)/nr,w=wa(z),bay=(ze-zs)/nr;for(const s of[-1,1]){k.box(.5*u,Ht*.3,bay*.5,s*(w+.05),-Ht*.18,z,c.d);if(!o.small){for(const q of[-.22,.22]){k.cyl(.34*u,.42*u,2.6*u,s*(w+1.1*u),-Ht*.18,z+q*bay,c.d,0,0,HP,10);meta.broad.push([s*(w+2.6*u),-Ht*.18,z+q*bay,s])}}
    for(let j=0;j<3;j++){const zz=z+(j-1)*bay*.27;k.box(.3*u,.55*u,.7*u,s*(w+.06),Ht*.08,zz,c.w,0,0,0,true);if((i+j)%2==0)k.box(.3*u,.5*u,.6*u,s*(w*.9+.06),Ht*.45,zz,c.w,0,0,0,true)}}}
  for(let i=0;i<nr;i++){const z=zs+(ze-zs)*(i+.5)/nr,w=wa(z),bay=(ze-zs)/nr;for(const s of[-1,1]){k.box(.25*u,Ht*.22,bay*.9,s*(w+.1*u),-Ht*.4,z,i%2?c.a2:c.a);k.box(.25*u,Ht*.12,bay*.42,s*(w*.9+.1*u),Ht*.58,z+bay*.2,c.a)}}
  for(const s of[-1,1]){const w=wa((zs+ze)/2);k.cyl(.22*u,.22*u,ze-zs,s*(w+.35*u),-Ht*.28,(zs+ze)/2,c.d,HP,0,0,6);k.cyl(.16*u,.16*u,ze-zs,s*(w*.9+.25*u),Ht*.34,(zs+ze)/2,c.t,HP,0,0,6);for(let z=zs;z<ze;z+=1.2*u)k.box(.12*u,.12*u,.12*u,s*(w+.04),Ht*.18,z,c.t)}
  // the prow: a ram, a blade or a lance
  if(o.prow=='ram'){k.poly([[0,-Ht*.62],[L*.15,-Ht*.38],[L*.19,-Ht*.12],[L*.11,Ht*.45],[0,Ht*.62]],W*.5,0,0,f+L*.13,c.d,0,HP,0,.12*u);k.poly([[L*.15,-Ht*.38],[L*.19,-Ht*.12],[L*.17,-Ht*.08],[L*.13,-Ht*.3]],W*.52,0,0,f+L*.13,c.t,0,HP,0,.05);
    for(const s of[-1,1])k.box(.6*u,Ht*.95,L*.2,s*W*.6,0,f+L*.22,c.a2,0,s*.42,0);k.poly([[0,f+L*.06],[W*.28,f+L*.2],[-W*.28,f+L*.2]],Ht*.5,0,Ht*.55,0,c.a2,HP,0,0,.1*u)}
  else if(o.prow=='lance'){k.cyl(.45*u,.9*u,L*.28,0,-Ht*.12,f-L*.08,c.d,HP,0,0,10);for(let j=0;j<4;j++)k.cyl(1.1*u,1.1*u,.5*u,0,-Ht*.12,f-L*.18+j*L*.05,c.t,HP,0,0,10);k.sph(.6*u,0,-Ht*.12,f-L*.22,c.w,1,1,1,true)}
  else{k.poly([[0,0],[L*.16,0],[L*.02,Ht*.9]],.5*u,0,Ht*.5,f+L*.32,c.t,0,HP,0,.1);k.poly([[0,-Ht*.5],[L*.2,-Ht*.2],[L*.2,0],[0,Ht*.2]],W*.3,0,-Ht*.2,f+L*.2,c.d,0,HP,0,.1*u)}
  // a crowded spine of towers and halls between the turrets
  const z0=-.33*L+L*.1,z1=cz-L*.17,tz=[];for(let j=0;j<o.tur;j++)tz.push(o.tur>1?z0+(z1-z0)*j/(o.tur-1):(z0+z1)/2);
  if(!o.small)for(let z=-.33*L+L*.06;z<cz-L*.14;z+=4.6*u){const nearT=tz.some(q=>Math.abs(q-z)<3.4*o.ts+1.5*u),w=wa((z-L*.07)/.8)*.7;if(w<2.4*u)continue;for(const s of[-1,1]){const h=(1.4+R()*3.4)*u*1.7,bw=Math.min(w*.42,2.4*u),x=s*(w-bw*.5-.2*u);k.box(bw,h,4.4*u,x,dk+h/2,z,R()<.5?c.a2:c.a);k.box(bw+.3*u,.35*u,4.7*u,x,dk+h,z,c.t);
      for(let r=0;r<Math.floor(h/(1.3*u));r++)k.box(.25*u,.5*u,.6*u,x+s*(bw/2+.04),dk+.8*u+r*1.3*u,z+(r%2?.8:-.8)*u,c.w,0,0,0,true);if(R()<.45)k.cyl(0,bw*.42,h*.8,x,dk+h+h*.4,z,c.t,0,Math.PI/4,0,4)}
    if(!nearT){k.box(w*.5,1.4*u,4.4*u,0,dk+.7*u,z,c.d);k.roof(w*.5,1.2*u,4.4*u,0,dk+1.4*u,z,c.r)}if(R()<.35)k.cyl(.07*u,.1*u,5*u,(R()-.5)*w,dk+4*u,z,c.d,0,0,0,4)}
  // the cathedral at the stern
  if(o.small){k.box(W*.9,Ht*.6,L*.18,0,dk+Ht*.3,cz,c.a2);k.cyl(0,W*.3,Ht*1.1,0,dk+Ht*1.15,cz,c.t,0,0,0,6);k.box(W*.92,.3*u,.8*u,0,dk+Ht*.4,cz-L*.09,c.w,0,0,0,true)}
  else{const t1=Ht*.95,t1y=dk+t1/2,t1w=W*1.25,t1d=L*.27;k.lay=o.cream?14:13;k.box(t1w,t1,t1d,0,t1y,cz,c.a2);k.box(t1w+.4*u,.4*u,t1d+.4*u,0,dk+t1,cz,c.t);k.lay=6;k.roof(t1w*.9,Ht*.45,t1d,0,dk+t1,cz,c.r);k.lay=13;
    const t2w=W*.82,t2d=L*.15,t2h=Ht*1.1;k.box(t2w,t2h,t2d,0,dk+t1+t2h/2,cz+L*.02,c.a);k.box(t2w+.4*u,.4*u,t2d+.4*u,0,dk+t1+t2h,cz+L*.02,c.t);
    const tw=W*.42,tH=Ht*1.2,ty=dk+t1+t2h+tH/2,tzz=cz+L*.03,sp=Ht*1.5;k.box(tw,tH,tw,0,ty,tzz,c.a2);k.cyl(0,tw*.75,sp,0,ty+tH/2+sp/2,tzz,c.t,0,Math.PI/4,0,4);k.sph(.5*u,0,ty+tH/2+sp+.3*u,tzz,c.w,1,1,1,true);
    for(const s of[-1,1])k.arch(tw*.4,tH*.5,.3*u,s*(tw/2+.05),ty-tH*.2,tzz,c.w,HP,true);k.arch(tw*.4,tH*.5,.3*u,0,ty-tH*.2,tzz-tw/2-.05,c.w,0,true);
    if(o.lamp){k.cyl(1.8*u,1.8*u,3*u,0,ty+tH/2+1.5*u,tzz,c.w,0,0,0,12,true);k.tor(1.9*u,.25*u,0,ty+tH/2+3*u,tzz,c.t,HP)}
    for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*t1w*.48,z=cz+sz*t1d*.46;k.cyl(.45*u,.65*u,Ht*1.3,x,dk+t1+Ht*.45,z,c.a2,0,0,0,6);k.cyl(0,.6*u,Ht*1.1,x,dk+t1+Ht*1.65,z,c.t,0,0,0,6);k.sph(.24*u,x,dk+t1+Ht*2.25,z,c.w,1,1,1,true);k.cyl(.3*u,.4*u,Ht*.8,sx*t2w*.48,dk+t1+t2h+Ht*.3,cz+L*.02+sz*t2d*.45,c.a2,0,0,0,6);k.cyl(0,.45*u,Ht*1.2,sx*t2w*.48,dk+t1+t2h+Ht*1.3,cz+L*.02+sz*t2d*.45,c.t,0,0,0,6)}
    for(const s of[-1,1])for(let j=0;j<4;j++)k.box(.6*u,Ht*1.2,.7*u,s*(t1w*.5+1.2*u),dk+Ht*.5,cz-t1d*.38+j*t1d*.25,c.a,0,0,-s*.42);
    for(const s of[-1,1])for(let j=0;j<5;j++)k.arch(1.2*u,2.8*u,.3*u,s*(t1w/2+.05),dk+Ht*.12,cz-t1d*.4+j*t1d*.2,c.w,HP,true);
    for(const s of[-1,1])for(let j=0;j<3;j++)k.arch(1*u,2.4*u,.3*u,s*(t2w/2+.05),dk+t1+Ht*.2,cz+L*.02-t2d*.3+j*t2d*.3,c.w,HP,true);
    // the rose window, with the order's lantern burning in it
    const rz=cz-t1d/2-.15*u,ry=t1y+Ht*.05;k.tor(Ht*.32,.24*u,0,ry,rz,c.t);k.cyl(Ht*.3,Ht*.3,.25*u,0,ry,rz+.1,c.w,HP,0,0,20,true);for(let j=0;j<6;j++)k.box(.12*u,Ht*.6,.2*u,0,ry,rz-.1,c.t,0,0,j*Math.PI/6);
    for(let j=0;j<3;j++)k.arch(1*u,2.4*u,.3*u,(j-1)*t2w*.3,dk+t1+Ht*.2,cz+L*.02-t2d/2-.1,c.w,0,true);
    for(const s of[-1,1])k.cyl(.08*u,.12*u,Ht*1.6,s*tw*.35,ty+tH/2+Ht*.6,tzz+tw*.4,c.d,0,0,s*.15,5);
    // keel fin, hanging towers and the hangar the fighters drop from
    k.poly([[0,0],[L*.28,0],[L*.2,-Ht*.9],[L*.04,-Ht*.9]],.6*u,0,-Ht*.88,b-L*.15,c.d,0,HP,0,.1);k.box(W*.45,.3*u,L*.1,0,-Ht*.92,L*.05,'#ffd08a',0,0,0,true);
    for(const z of[-L*.12,L*.2]){k.box(2.4*u,3.4*u,2.4*u,0,-Ht*.9-1.7*u,z,c.a2);k.cyl(0,1.2*u,2.4*u,0,-Ht*.9-4.6*u,z,c.t,Math.PI,0,0,4);k.box(.3*u,.5*u,.3*u,1.22*u,-Ht*.9-1.4*u,z,c.w,0,0,0,true);k.cyl(.06*u,.06*u,6*u,0,-Ht*.9-6*u,z+1.5*u,c.d,0,0,0,4)}}
  if(!o.small)for(let j=0;j<5;j++){const z=f+L*(.3+j*.12),w=wa(z)*.5;k.box(w*2,.8*u,L*.09,0,-Ht*.92,z,j%2?c.a2:c.d);for(const sd of[-1,1])k.box(.4*u,1.2*u,L*.09,sd*w,-Ht*.82,z,c.t)}
  if(o.fins)for(const s of[-1,1])k.poly([[0,0],[L*.15,0],[L*.06,Ht*1.5],[-L*.03,Ht*1.6]],.5*u,s*W*.7,Ht*.35,b-L*.02,c.a,0,HP,s*.35,.1);
  // engines in a castellated block at the stern
  k.box(W*1.55,Ht*1.25,L*.08,0,-Ht*.05,b-L*.03,c.a2);for(let j=0;j<5;j++)k.box(W*.2,.9*u,L*.08,(j-2)*W*.34,Ht*.6+.45*u,b-L*.03,c.a);
  for(const[x,y,q]of o.eng){const z=b+q*.5;k.lathe([[q*.6,-q],[q,-q*.6],[q*1.05,q*.9],[q*.85,q],[q*.8,q*.5]],x,y,z,c.d,{rx:HP,seg:18});k.tor(q*1.05,.18*q,x,y,z+q*.3,c.t);k.tor(q*.9,.12*q,x,y,z-q*.2,c.t);k.cyl(q*.72,q*.72,.3,x,y,z+q*.55,c.e,HP,0,0,18,true);meta.noz.push([x,y,z+q*.6,q*.72])}
  // turret mounts along the spine
  for(const z of tz){meta.tur.push([0,dk,z,o.ts]);k.cyl(2.3*o.ts,2.6*o.ts,.6*u,0,dk+.1,z,c.t,0,0,0,16)}
  k.lay=null;return meta}
// the Foundry Ark keeps its own hull; this says where its guns sit
export const ARK={tur:[[0,13.4,-32,1.3],[0,13.4,-8,1.3],[0,13.4,16,1.3]],broad:[-20,-7,6,19].flatMap(z=>[[17,-3,z,1],[-17,-3,z,-1]]),hangar:[0,-11,0],L:130,W:17,H:16,c:{a:'#5a3a2c',a2:'#4a4c50',d:'#2a2828',t:'#8c6a42',w:'#ff5a30',e:'#ff5a28'},wa:()=>15,type:'ark'};

function turretGeo(c){const h=new Kit(),b=new Kit();h.lay=b.lay=2;h.cyl(1.8,2.1,.6,0,.3,0,c.d,0,0,0,14);h.bev(3.2,1.5,3.6,0,1.25,.3,c.a,0,0,0,.25);h.box(3.3,.25,.35,0,2.05,-1.4,c.t);h.box(.25,.6,3,0,2.1,.4,c.t);h.box(.4,.3,.15,-1,1.45,-1.55,c.w,0,0,0,true);
  b.box(2,1.1,.9,0,0,-.1,c.a2);for(const s of[-1,1]){b.cyl(.24,.3,5,s*.6,0,-2.6,c.d,HP,0,0,10);b.cyl(.36,.36,.5,s*.6,0,-5,c.t,HP,0,0,10)}return{h:h.geo(),b:b.geo()}}
function craftGeo(me){const c=me?{a:'#cfc6b2',b:'#6b7078',d:'#2a2d33',w:'#ffd58a',e:'#8fc8ff',t:'#b8954a'}:{a:'#5a2a24',b:'#3a2f2c',d:'#1e1a19',w:'#ff5a48',e:'#ff6a3c',t:'#8c6a42'},k=new Kit();k.lay=2;
  k.bev(1.5,1.1,4.6,0,0,.2,c.a,0,0,0,.18);k.cyl(0,.62,1.9,0,0,-3,c.a,-HP,0,0,8);k.box(.7,.35,1.2,0,.6,-1.2,c.w,0,0,0,true);k.bev(1.1,.6,2,0,.7,.9,c.b,0,0,0,.12);
  for(const s of[-1,1]){k.poly([[0,-1],[3.6*s,1.4],[3.4*s,2.2],[0,1.7]],.16,s*.5,-.1,0,c.b,HP,0,0,.04);k.box(.5,.12,1.8,s*3.3,-.05,1.6,c.t);k.cyl(.36,.42,1.4,s*.75,-.15,2.6,c.d,HP,0,0,10);k.cyl(.3,.3,.08,s*.75,-.15,3.32,c.e,HP,0,0,10,true);k.cyl(.07,.07,1.6,s*2,-.2,-.4,c.d,HP,0,0,6);k.poly([[0,0],[1,0],[.4,1.1]],.1,s*.4,.5,2,c.b,0,HP,s*.4)}
  k.lay=null;return k.geo()}
function torpGeo(){const k=new Kit();k.lay=2;k.cyl(.32,.32,2.6,0,0,0,'#4a4f57',HP,0,0,10);k.cyl(0,.32,.9,0,0,-1.75,'#b8954a',-HP,0,0,10);for(let j=0;j<4;j++)k.box(.06,.7,.6,Math.cos(j*HP)*.3,Math.sin(j*HP)*.3,1.1,'#2a2d33',0,0,j*HP);k.sph(.3,0,0,1.4,'#ffd08a',1,1,1.4,true);k.lay=null;return k.geo()}
function freighter(k){const c={b:'#4a4f57',d:'#2a2d33',a:'#7a6a58',t:'#b8954a',w:'#ffb457',e:'#8fc8ff'},pts=fp(64,6,'blade'),cols=['#8a4a30','#6a7a5a','#c8b89a','#3f5a6a'],noz=[];k.lay=2;slab(k,pts,1,1,0,0,6,c.b,.3);slab(k,pts,.6,.9,0,-3.4,2.4,c.d,.2);
  let i=0;k.lay=7;for(let z=-14;z<20;z+=4.6)for(const s of[-1,1])for(let y=0;y<2;y++)k.box(5,2.6,4.2,s*2.7,4.3+y*2.7,z,cols[(i++*7)%4]);k.lay=2;k.box(7,5,7,0,5.5,26,c.a);k.box(7.4,.4,.4,0,6.4,22.4,c.w,0,0,0,true);k.cyl(0,1.2,6,0,11,27,c.t,0,0,0,6);
  for(const s of[-1,1]){const q=2,z=33;k.lathe([[q*.6,-q],[q,-q*.6],[q*1.05,q*.9],[q*.85,q],[q*.8,q*.5]],s*3,-.5,z,c.d,{rx:HP,seg:14});k.cyl(q*.72,q*.72,.3,s*3,-.5,z+q*.55,c.e,HP,0,0,14,true);noz.push([s*3,-.5,z+q*.6,q*.72])}k.lay=null;return noz}

export function makeNavy(G,M,X){const{ships,shell,burst,hurtShip,hitShip,ignite,burn,fwd,NOZ}=X,{scene,fx,S,P}=G,v3=(a=0,b=0,c=0)=>new T.Vector3(a,b,c),A=v3(),B=v3(),L=v3(),rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),$=i=>document.getElementById(i);
  const NV={craft:[],torps:[],queue:[],traffic:[],cd:{broad:0,torp:0,craft:0}},BIG=Object.values(ships),isShip=t=>BIG.includes(t);
  // turrets on every great ship: a yawing housing with pitching twin barrels
  const TG={};for(const s of BIG){const m=s.meta;if(!m)continue;const g=TG[m.c.a]||(TG[m.c.a]=turretGeo(m.c));s.fires=[];s.ti=0;s.tur=m.tur.map(([x,y,z,q])=>{const o=new T.Group(),br=inst(g.b,null,false);o.add(inst(g.h,null,false));br.position.set(0,1.25,-1.2);o.add(br);o.position.set(x,y,z);o.scale.setScalar(q);s.o.add(o);return{o,br,yaw:0,pit:0,kick:0,side:1}})}
  function aimTurrets(s,dt){if(!s.tur?.length)return;s.o.updateMatrixWorld();for(const u of s.tur){let wy=0,wp=0;if(s.aimAt){L.copy(s.aimAt);s.o.worldToLocal(L);const dx=L.x-u.o.position.x,dy=L.y-u.o.position.y-1.25*u.o.scale.x,dz=L.z-u.o.position.z;wy=Math.atan2(-dx,-dz);wp=clamp(Math.atan2(dy,Math.hypot(dx,dz)),-.3,.85)}
    u.yaw+=wrap(wy-u.yaw)*(1-Math.exp(-5*dt));u.pit+=(wp-u.pit)*(1-Math.exp(-5*dt));u.kick=Math.max(0,u.kick-dt*3);u.o.rotation.y=u.yaw;u.br.rotation.x=u.pit;u.br.position.z=-1.2+u.kick}}
  // the next turret in line fires: returns the tip of its barrel
  NV.muzzle=s=>{if(!s.tur?.length)return null;const u=s.tur[s.ti++%s.tur.length];u.side*=-1;u.kick=.7;u.o.updateMatrixWorld(true);const m=u.br.localToWorld(v3(u.side*.6,0,-5.4));fx.hot(m,5,'#ffd08a',{v:5,s:.7*u.o.scale.x,life:.15,g:0,e:7});return m};
  const alive=t=>t.isP?!P.dead:isShip(t)?!t.sunk&&t.o.visible:G.foes.includes(t)?true:t.hp>0;
  // everything one side may shoot at
  function hostiles(me){const l=[];if(me){for(const q of BIG)if(q.foe&&!q.sunk&&q.o.visible)l.push(q);for(const u of M.raiders)if(u.hp>0)l.push(u);for(const c of NV.craft)if(!c.me&&c.hp>0)l.push(c);for(const f of G.foes)if(f.demon||(M.isEnemy(f)&&f.st=='hunt'&&f.p.distanceTo(P.p)<320))l.push(f)}
    else{l.push(M.pilot||{p:P.p,isP:1});for(const u of M.fleet)if(u.hp>0)l.push(u);for(const c of NV.craft)if(c.me&&c.hp>0)l.push(c)}return l}
  function hit(t,d,from){if(!t||!alive(t))return;if(t.isP){G.hurt(d*.35,from);return}if(isShip(t)){hurtShip(t,d);return}if(G.foes.includes(t)){G.hurtFoe(t,d,null,true);return}t.hp-=d}
  const pow=me=>me?1+M.up.w*.12:1;
  // broadside: every gun port on both flanks fires at whatever lies off that side
  NV.broadside=(s,me)=>{const m=s.meta;if(!m?.broad.length)return false;for(const[x,y,z,sd]of m.broad)NV.queue.push({t:rnd(0,.9),f:()=>{if(s.sunk||!s.o.visible)return;s.o.updateMatrixWorld();const w=s.o.localToWorld(v3(x,y,z)),out=v3(sd,0,0).transformDirection(s.o.matrixWorld);let best=null,bd=me?380:300;
      for(const q of hostiles(me)){A.copy(q.p).sub(w);const d=A.length();if(d<bd&&A.normalize().dot(out)>.35){bd=d;best=q}}
      const dir=best?best.p.clone().add(v3(rnd(-5,5),rnd(-3,3),rnd(-5,5))).sub(w).normalize():out.clone().add(v3(0,M.warp?0:-.45,0)).normalize();
      shell(w,dir,190,(me?70:16)*pow(me),me,9);fx.hot(w,8,'#ffc070',{v:10,s:1.4,life:.3,g:0,e:6});fx.smoke(w,3,'#5a5048',{v:6,s:3,life:1.4,up:2,a:.5});if(Math.random()<.4)S.boom(.3)}});G.quake(me?.35:.15);S.horn();return true};
  // torpedoes leave the prow tubes, speed up, and steer for their mark
  const TGeo=torpGeo();NV.torpedo=(s,me,aimPt)=>{const m=s.meta;s.o.updateMatrixWorld();const fw=v3(0,0,-1).transformDirection(s.o.matrixWorld),tg=hostiles(me);let best=null,bd=1e9;
    for(const q of tg){if(!me){if(q==M.pilot){best=q;break}continue}A.copy(q.p).sub(s.p);const d=A.length();let sc=aimPt?q.p.distanceTo(aimPt):1e9;if(sc>160){if(A.normalize().dot(fw)<.6||d>520)continue;sc=d+200}if(sc<bd){bd=sc;best=q}}
    const n=me?4:2;for(let i=0;i<n;i++){const o=inst(TGeo,null,false),p=s.o.localToWorld(v3((i%2?1:-1)*(1+(i>>1)*1.4),-m.H*.25,-m.L*.42));o.scale.setScalar(1.6);o.position.copy(p);scene.add(o);NV.torps.push({o,p,v:fw.clone().multiplyScalar(40+(s.v?s.v.length():0)),tg:best,me,t:-i*.12,life:7})}S.harpoon();return true};
  // fighters drop from the hangar and hunt on their own
  const CG={me:craftGeo(true),foe:craftGeo(false)};NV.launch=(s,me,n)=>{s.o.updateMatrixWorld();const h=s.o.localToWorld(v3(...s.meta.hangar));for(let i=0;i<n;i++){const o=inst(CG[me?'me':'foe'],null,false);o.scale.setScalar(1.5);scene.add(o);
      NV.craft.push({o,p:h.clone().add(v3(rnd(-4,4),-i*2,rnd(-4,4))),v:v3(0,-14,0).add(s.v||v3()),yaw:s.yaw||0,roll:0,hp:me?120:90,me,t:-i*.3,life:me?55:75,cool:rnd(.5,1.5),home:s,a:rnd(0,6.28),r:3,tgT:0})}S.horn()};
  M.hitCraft=(p,me,d)=>{for(const c of NV.craft)if(c.me!=me&&c.hp>0&&c.p.distanceTo(p)<5.5){c.hp-=d;fx.hot(c.p,6,'#ffc070',{v:5,s:.5,life:.25,g:0,e:6});return true}return false};
  // the player's controls while flying
  NV.key=k=>{const s=M.pilot;if(!s||s.sunk)return;const wait=(n,t)=>G.note(`${n} ready in ${Math.ceil(t)} s`,1.2);
    if(k=='KeyR'){if(NV.cd.broad>0)return wait('Broadside',NV.cd.broad);NV.cd.broad=9;NV.broadside(s,true)}
    else if(k=='KeyF'){if(NV.cd.torp>0)return wait('Torpedoes',NV.cd.torp);NV.cd.torp=8;NV.torpedo(s,true,s.aimAt)}
    else if(k=='KeyG'){const n=NV.craft.filter(c=>c.me&&c.hp>0).length;if(n>=6)return G.note('All six fighters are already out',1.4);if(NV.cd.craft>0)return wait('The hangar',NV.cd.craft);NV.cd.craft=16;NV.launch(s,true,Math.min(4,6-n));G.note('Fighters launched. They hunt on their own',2)}};
  // what an enemy warship does besides its turrets
  NV.enemy=(s,tg,d,dt)=>{s.aimAt=tg;s.cdB=(s.cdB??rnd(4,8))-dt;s.cdT=(s.cdT??rnd(6,12))-dt;s.cdC=(s.cdC??rnd(8,14))-dt;if(P.dead||!M.pilot)return;
    if(s.cdB<0&&d<240){s.cdB=rnd(9,13);NV.broadside(s,false)}if(s.cdT<0&&d<340&&d>60){s.cdT=rnd(13,18);NV.torpedo(s,false)}if(s.cdC<0&&d<420&&NV.craft.filter(c=>!c.me&&c.hp>0).length<6){s.cdC=rnd(24,32);NV.launch(s,false,3);G.note('Enemy fighters launched',2)}};
  // burning hulls: the more damage, the more fires
  function flames(s,dt){const m=s.meta;if(!m||!s.o.visible)return;const want=s.sunk?9:s.hp<s.max*.8?Math.ceil((1-s.hp/s.max)*9):0;while(s.fires.length<want){const z=rnd(-.4,.4)*m.L;s.fires.push(v3(rnd(-.9,.9)*m.wa(z),rnd(.1,.6)*m.H,z))}while(s.fires.length>want)s.fires.pop();if(!s.fires.length)return;s.o.updateMatrixWorld();
    for(const f of s.fires){if(Math.random()<dt*22)fx.hot(s.o.localToWorld(B.copy(f)),1,Math.random()<.5?'#ffb040':'#ff5a20',{v:2.5,s:rnd(.8,1.8),life:rnd(.3,.6),up:7,g:0,e:5});if(Math.random()<dt*3)fx.smoke(s.o.localToWorld(B.copy(f)),1,'#24201c',{s:rnd(2.5,4.5),life:2.6,up:6,a:.45})}}
  // close-in guns swat enemy fighters
  function pd(s,dt){if(s.sunk||!s.o.visible)return;s.pdT=(s.pdT||0)-dt;if(s.pdT>0)return;s.pdT=.4;const me=!s.foe;let best=null,bd=150;for(const c of NV.craft)if(c.me!=me&&c.hp>0){const d=c.p.distanceTo(s.p);if(d<bd){bd=d;best=c}}if(!best)return;const from=s.p.clone().add(v3(0,s.meta.H,0));fx.line(from,best.p,me?'#ffd08a':'#ff8a6a',.05,.06);if(Math.random()<.45){best.hp-=30;fx.hot(best.p,4,'#ffc070',{v:4,s:.5,life:.2,g:0,e:6})}}
  function torps(dt){for(let i=NV.torps.length-1;i>=0;i--){const q=NV.torps[i];q.t+=dt;const sp=Math.min(180,q.v.length()+100*dt);if(q.tg&&alive(q.tg)&&q.t>.35){A.copy(q.tg.p).sub(q.p).normalize();B.copy(q.v).normalize().lerp(A,Math.min(1,dt*2.2)).normalize();q.v.copy(B)}else q.v.normalize();q.v.multiplyScalar(sp);q.p.addScaledVector(q.v,dt);q.o.position.copy(q.p);q.o.lookAt(A.copy(q.p).sub(q.v));
      if(Math.random()<.9)fx.hot(q.p,1,q.me?'#ffd08a':'#ff6a50',{v:.5,s:.7,life:.35,g:0,up:0,e:4});if(Math.random()<dt*14)fx.smoke(q.p,1,'#6a625a',{s:1.4,life:1.2,up:.5,a:.35});
      let boom=q.t>q.life||(!M.warp&&q.p.y<height(q.p.x,q.p.z));if(!boom&&q.me&&q.t>.2)for(const t in ships)if(M.neutral(t)&&hitShip(ships[t],q.p)){M.provoke(t);hit(ships[t],110*pow(true),q.p);boom=true;break}if(!boom&&q.t>.2)for(const t of hostiles(q.me)){if(t.isP?q.p.distanceTo(t.p)<3:isShip(t)?hitShip(t,q.p):q.p.distanceTo(t.p)<(t.r?t.r+3:7)){boom=true;if(!t.isP)hit(t,(isShip(t)?(q.me?110:55):(q.me?260:160))*pow(q.me),q.p);break}}
      if(boom){burst(q.p.clone(),(q.me?200:120)*pow(q.me),15,q.me);scene.remove(q.o);NV.torps.splice(i,1)}}}
  function craft(dt){for(let i=NV.craft.length-1;i>=0;i--){const c=NV.craft[i];c.t+=dt;
      if(c.hp<=0){if(!c.dead){c.dead=c.t;fx.boom(c.p,1.3);S.boom(.4);G.boomL?.(c.p,.6)}c.v.y-=22*dt;c.p.addScaledVector(c.v,dt);c.roll+=dt*5;c.o.position.copy(c.p);c.o.rotation.set(.4,c.yaw,c.roll,'YXZ');if(Math.random()<dt*25)fx.smoke(c.p,1,'#26221f',{s:2,life:1.6,a:.5});if(c.t-c.dead>3.5||(!M.warp&&c.p.y<height(c.p.x,c.p.z))){if(!M.warp&&c.p.y<height(c.p.x,c.p.z)+2)fx.boom(c.p,1);scene.remove(c.o);NV.craft.splice(i,1)}continue}
      const leave=c.t>c.life;if(leave&&c.t>c.life+6){scene.remove(c.o);NV.craft.splice(i,1);continue}
      if((c.tgT-=dt)<0){c.tgT=1;c.tg=null;if(!leave){let bd=c.me?450:520;for(const t of hostiles(c.me)){if(t.isP)continue;const d=t.p.distanceTo(c.p);if(d<bd){bd=d;c.tg=t}}}}if(c.tg&&!alive(c.tg))c.tg=null;
      let goal;if(leave)goal=c.p.clone().add(v3(0,40,0)).addScaledVector(fwd(c.yaw),90);else if(c.tg){c.a+=dt*.8;const d=c.p.distanceTo(c.tg.p);goal=d>100?c.tg.p.clone():c.tg.p.clone().add(v3(Math.cos(c.a)*70,18+Math.sin(c.a*1.7)*14,Math.sin(c.a)*70))}
      else{const h=c.me?M.pilot:c.home,base=h&&!h.sunk?h.p:P.p;c.a+=dt*.5;goal=base.clone().add(v3(Math.cos(c.a+i)*48,20,Math.sin(c.a+i)*48))}
      A.copy(goal).sub(c.p);c.v.lerp(A.normalize().multiplyScalar(c.me?64:56),1-Math.exp(-1.8*dt));c.p.addScaledVector(c.v,dt);if(!M.warp)c.p.y=Math.max(c.p.y,height(c.p.x,c.p.z)+6);
      const w=Math.atan2(-c.v.x,-c.v.z),dy=wrap(w-c.yaw);c.yaw+=dy*(1-Math.exp(-4*dt));c.roll+=(-clamp(dy,-1,1)*.9-c.roll)*(1-Math.exp(-4*dt));c.o.position.copy(c.p);c.o.rotation.set(clamp(c.v.y*.012,-.5,.5),c.yaw,c.roll,'YXZ');
      if(Math.random()<dt*30)fx.hot(c.o.localToWorld(B.set(0,0,4)),1,c.me?'#8fc8ff':'#ff6a3c',{v:.3,s:.4,life:.2,g:0,up:0,e:5});
      c.cool-=dt;if(c.tg&&c.cool<0){const d=c.p.distanceTo(c.tg.p);A.copy(c.tg.p).sub(c.p).normalize();if(d<190&&A.dot(B.copy(c.v).normalize())>.7){c.burst=(c.burst||0)+1;c.cool=c.burst>6?(c.burst=0,1.6):.16;const m=c.o.localToWorld(v3(c.burst%2?2:-2,-.2,-1));fx.line(m,c.tg.p.clone().add(v3(rnd(-1.5,1.5),rnd(-1,1),rnd(-1.5,1.5))),c.me?'#ffd08a':'#ff5a48',.07,.05);if(Math.random()<.5)hit(c.tg,c.me?8*pow(true):3,m);if(Math.random()<.25)S.enemy(.25)}}}}
  // merchant haulers on their long routes across the sky
  const FK=new Kit();NOZ.freighter=freighter(FK);const FGeo=FK.geo();
  const route=q=>{const a=rnd(0,6.28),r=rnd(900,1150),b=a+Math.PI+rnd(-.6,.6);q.p=v3(P.p.x+Math.cos(a)*r,rnd(130,190),P.p.z+Math.sin(a)*r);q.v=v3(P.p.x+Math.cos(b)*r-q.p.x,0,P.p.z+Math.sin(b)*r-q.p.z).normalize().multiplyScalar(rnd(22,34));q.yaw=Math.atan2(-q.v.x,-q.v.z);return q};
  function traffic(dt){const on=!M.warp&&G.mode=='play';while(on&&NV.traffic.length<3){const o=inst(FGeo,null,false);o.traverse(m=>m.castShadow=false);ignite(o,'freighter');scene.add(o);NV.traffic.push(route({o}))}for(const q of NV.traffic){q.o.visible=on;if(!on)continue;q.p.addScaledVector(q.v,dt);q.o.position.copy(q.p);q.o.rotation.set(0,q.yaw,0);burn(q.o,.5);if(Math.hypot(q.p.x-P.p.x,q.p.z-P.p.z)>1400)route(q)}}
  // fires on the ground where shells, torpedoes and wrecks land; towns burn longer
  NV.burns=[];NV.burnAt=(p,life=12,r=3)=>{if(NV.burns.length>60)NV.burns.shift();NV.burns.push({p:p.clone(),t:0,life,r})};
  NV.impact=(p,me,r)=>{if(M.warp)return;const g=height(p.x,p.z);if(p.y-g>7&&p.y>-1)return;if(g<-1.5&&!G.PL.lava)return;const id=G.PL.id,c=M.site(id),town=Math.hypot(p.x-c.ex,p.z-c.ez)<150;NV.burnAt(v3(p.x,Math.max(g,p.y-1),p.z),town?rnd(25,40):rnd(8,16),r*.35);
    if(me&&town&&M.kind=='open'){const o=M.owner(id);if(o!=P.type&&!M.war[o])M.provoke(o)}};
  function burns(dt){for(let i=NV.burns.length-1;i>=0;i--){const b=NV.burns[i];b.t+=dt;if(b.t>b.life){NV.burns.splice(i,1);continue}const k=1-b.t/b.life;if(b.p.distanceTo(P.p)>500)continue;
    if(Math.random()<dt*14*b.r*k)fx.hot(A.set(b.p.x+rnd(-b.r,b.r),b.p.y+rnd(0,.6),b.p.z+rnd(-b.r,b.r)),1,Math.random()<.5?'#ffb040':'#ff5a20',{v:1.5,s:rnd(.6,1.4)*Math.min(2,b.r*.5+.6),life:rnd(.4,.8),up:4,g:0,e:5});
    if(Math.random()<dt*2.2*k)fx.smoke(A.set(b.p.x+rnd(-b.r,b.r)*.5,b.p.y+1,b.p.z+rnd(-b.r,b.r)*.5),1,'#2a2420',{s:rnd(2,3.5)*Math.min(2.5,b.r*.4+.6),life:3.4,up:5,a:.42})}}
  // great ships are solid: they shove each other apart, and a ram at speed tears both hulls
  const axis=(s,t)=>{const m=s.meta,h=m.L*.42*t;return[s.p.x+Math.sin(s.yaw)*h,s.p.z+Math.cos(s.yaw)*h]};
  function collide(dt){const me=M.pilot;if(!me||M.warp||me.sunk)return;me.ramT=(me.ramT||0)-dt;for(const o of BIG){if(o==me||!o.meta||o.sunk||!o.o.visible||Math.abs(o.p.y-me.p.y)>o.meta.H*2.2+me.meta.H)continue;if(Math.hypot(o.p.x-me.p.x,o.p.z-me.p.z)>(o.meta.L+me.meta.L)*.5+20)continue;
    let bd=1e9,bx=0,bz=0;for(let i=-4;i<=4;i++){const[ax,az]=axis(me,i/4);for(let j=-4;j<=4;j++){const[cx,cz]=axis(o,j/4),d=Math.hypot(ax-cx,az-cz);if(d<bd){bd=d;bx=ax-cx;bz=az-cz}}}const R=me.meta.W*1.05+o.meta.W*1.05;if(bd>=R)continue;
    const l=bd||1,nx=bx/l,nz=bz/l,push=R-bd;me.p.x+=nx*push;me.p.z+=nz*push;const vn=me.v.x*nx+me.v.z*nz;if(vn<0){me.v.x-=vn*nx*1.6;me.v.z-=vn*nz*1.6}const hit=Math.max(0,-vn);
    if(me.ramT<=0&&hit>3){me.ramT=.6;const dmg=hit*9,c=me.p.clone().add(o.p).multiplyScalar(.5);fx.hot(c,40,['#ffd08a','#ff8a3c','#fff0c0'],{v:18,s:.5,life:.6,e:8});fx.boom(c,1.6);S.clang(1.5);S.boom(.7);G.quake(.8);if(M.neutral(o.order))M.provoke(o.order);hurtShip(me,dmg*.6);if(o.foe||o.order=='ark')hurtShip(o,dmg);G.note(o.foe?`Rammed! ${Math.round(dmg)} damage to their hull`:'You rammed them',1.6)}}}
  NV.step=dt=>{burns(dt);collide(dt);for(const k in NV.cd)NV.cd[k]=Math.max(0,NV.cd[k]-dt);for(let i=NV.queue.length-1;i>=0;i--){const q=NV.queue[i];if((q.t-=dt)<=0){NV.queue.splice(i,1);q.f()}}
    for(const s of BIG){if(s.o.visible){aimTurrets(s,dt);flames(s,dt);if(s.meta)pd(s,dt)}s.aimAt=null}
    for(const u of[...M.raiders,...M.fleet])if(u.hp>0&&u.hp<u.max*.5&&Math.random()<dt*14)fx.hot(u.p,1,'#ff8a30',{v:2,s:1.1,life:.4,up:5,g:0,e:5});
    torps(dt);craft(dt);traffic(dt);
    const h=$('shipw');if(M.pilot&&!M.cut){h.hidden=false;const n=NV.craft.filter(c=>c.me&&c.hp>0).length,f=v=>v>0?Math.ceil(v)+' s':'ready',t=`<kbd>R</kbd> Broadside ${f(NV.cd.broad)}  <kbd>F</kbd> Torpedoes ${f(NV.cd.torp)}  <kbd>G</kbd> Fighters ${n}/6${NV.cd.craft>0?', next '+f(NV.cd.craft):''}`;if(h._v!=t){h._v=t;h.innerHTML=t}}else h.hidden=true};
  NV.clear=()=>{NV.burns=[];for(const c of NV.craft)scene.remove(c.o);NV.craft=[];for(const q of NV.torps)scene.remove(q.o);NV.torps=[];NV.queue=[];for(const s of BIG)s.fires=[]};
  return NV}
