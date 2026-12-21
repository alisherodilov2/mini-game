// Bases: buildings you raise on your own land, forts the enemy raises on theirs.
// Every building has health, blocks movement and shots, can be attacked by anyone
// on the other side, and collapses into rubble when it breaks.
import * as T from 'three';
import {Kit,C,inst,white,clamp,damp} from './kit.js';
import {height,box,tube,unsolid,solids,ray} from './world.js';
import {ORDERS} from './orders.js';
const v3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),H=Math.PI/2,$=i=>document.getElementById(i);
// w,d: footprint at rotation 0 (r: round footprint), h: height, hp, cost
export const KINDS={
  barricade:{name:'Barricade',w:3.2,d:1.1,h:1.6,hp:260,cost:10,about:'Cheap cover'},
  wall:{name:'Stone wall',w:6,d:1.5,h:5.4,hp:850,cost:25,about:'Blocks machines and shots'},
  tower:{name:'Gun tower',r:2.5,h:8.4,hp:560,cost:70,about:'Fires at enemies in range'},
  lantern:{name:'Healing lantern',r:.9,h:6.2,hp:280,cost:40,about:'Heals you and repairs nearby walls'},
  forge:{name:'Scrap forge',w:5,d:4.2,h:4.4,hp:820,cost:90,about:'Makes 3 scrap every 12 s'}};
const ORDER=Object.keys(KINDS);
// palettes: your side, the machines, or an enemy order
const PAL={me:{a:C.stone2,b:C.stone3,c:C.copper,m:C.iron2},machines:{a:C.iron,b:C.rust,c:C.rust2,m:C.iron2},foe:{a:C.stone,b:'#3d3b4a',c:C.iron2,m:C.iron}};
export function makeBases(G){
  const{scene,fx,S}=G,grp=new T.Group();scene.add(grp);
  const B={on:false,kind:'wall',rot:0,list:[],planet:null,cool:0,heatV:0,ruins:[],debris:[],slots:[],rebuildT:20,alarmT:0,artT:3};
  const glowOf=team=>team=='me'?ORDERS[G.P.type].glow:team=='machines'?'#ff4a2c':ORDERS[team]?.glow||'#ff4a2c';
  // ---- shapes, built once per kind and side
  const cache={};
  function shape(kind,team){const key=kind+team+(team=='me'?G.P.type:'');if(cache[key])return cache[key];const k=new Kit(),t=new Kit(),p=PAL[team=='me'?'me':team=='machines'?'machines':'foe'],g=glowOf(team);
    if(kind=='barricade'){if(team=='machines'){k.box(3.1,2.2,.5,0,.1,0,p.a,0,0,.04);k.box(3.2,.3,.7,0,1.1,0,p.b);for(let i=0;i<5;i++)k.cyl(0,.1,1.1,-1.2+i*.6,1.6,.2,p.m,.5)}else{for(let i=0;i<3;i++)k.box(3.1,.45,.5,0,-.2+i*.52,i%2?.08:-.08,i%2?C.wood:'#5f4a38',0,0,(i-1)*.02);for(const s of[-1,1]){k.box(.25,2.4,.25,s*1.3,.2,0,C.wood);k.cyl(0,.08,1.4,s*1.3,1.3,.45,p.m,.7)}}k.box(.12,.3,.12,0,1.25,.3,g,0,0,0,true)}
    if(kind=='wall'){k.box(6,5.4,1.5,0,1.7,0,p.a);k.box(6.2,.4,1.8,0,4.55,0,p.b);for(const x of[-2.3,0,2.3])k.box(1.2,.95,1.6,x,5.2,0,p.a);for(const s of[-1,1]){k.box(.9,3.4,.7,s*2.6,.7,.95,p.b);k.box(.9,3.4,.7,s*2.6,.7,-.95,p.b)}for(const z of[-.78,.78]){k.box(5.6,.18,.06,0,1.2,z,p.c);k.box(.24,.6,.12,0,3.3,z,g,0,0,0,true)}}
    if(kind=='tower'){k.cyl(2.1,2.5,8,0,3,0,p.a,0,0,0,14);k.cyl(2.75,2.75,.6,0,7.2,0,p.b,0,0,0,14);for(let i=0;i<8;i++){const a=i/8*6.283;k.box(.9,.9,.5,Math.sin(a)*2.45,7.9,Math.cos(a)*2.45,p.a,0,a)}for(const q of[1.2,3.4,5.6])k.cyl(2.35-q*.04,2.35-q*.04,.16,0,q,0,p.c,0,0,0,14);for(let i=0;i<4;i++){const a=i*H+.4;k.box(.18,.8,.1,Math.sin(a)*2.32,4.8,Math.cos(a)*2.32,g,0,a,0,true)}
      t.cyl(1.1,1.3,.8,0,.4,0,p.m,0,0,0,12);t.box(1.5,1.05,1.9,0,1.25,.1,p.b);t.cyl(.17,.22,2.6,0,1.35,-1.7,C.iron,H,0,0,10);t.cyl(.26,.26,.4,0,1.35,-2.9,C.iron2,H,0,0,10);t.box(.5,.16,.1,0,1.5,-.86,g,0,0,0,true)}
    if(kind=='lantern'){k.cyl(.75,.95,1.2,0,-.3,0,p.b,0,0,0,10);k.cyl(.13,.18,5,0,2.7,0,C.iron,0,0,0,8);k.box(.8,1,.8,0,5.55,0,team=='me'?'#ffd58a':g,0,0,0,true);for(const s of[-1,1])for(const q of[-1,1])k.box(.08,1.1,.08,s*.42,5.55,q*.42,C.iron);k.cyl(0,.7,.55,0,6.35,0,C.copper,0,.78,0,4);k.box(.6,.1,.6,0,4.98,0,C.iron)}
    if(kind=='forge'){k.box(5,4.6,4.2,0,1.3,0,p.a);k.roof(5.7,1.7,4.6,0,3.6,0,C.roof);k.cyl(.55,.65,4.4,1.6,4.2,-1.1,p.b,0,0,0,10);k.cyl(.7,.7,.3,1.6,6.4,-1.1,C.iron,0,0,0,10);k.arch(1.5,1.7,.3,-.6,0,2.05,'#ff8420',0,true);k.box(1.1,.6,.6,1.5,.3,2.6,C.iron);k.box(.5,.5,.5,-2,.25,2.5,C.wood)}
    return cache[key]={a:k.geo(),t:kind=='tower'?t.geo():null}}
  // ---- footprint and solids
  const foot=(K,rot)=>K.r?[K.r*2,K.r*2]:rot?[K.d,K.w]:[K.w,K.d];
  function solidsFor(b){const K=KINDS[b.kind],y=b.y;let l;if(K.r)l=[tube(b.x,b.z,K.r*.92,y-1,y+K.h-.6)];else{const[w,d]=foot(K,b.rot);l=[box(b.x,b.z,w,d,y-1,y+K.h)]}for(const s of l)s.piece=b;return l}
  // ---- make one building
  function make(kind,team,x,z,rot,hp,rise){const K=KINDS[kind],y=levelAt(K,x,z,rot).y,sh=shape(kind,team),o=inst(sh.a,null,true);o.position.set(x,y,z);o.rotation.y=rot?H:0;let gun=null;if(sh.t){gun=inst(sh.t,null,true);gun.position.y=7.5;o.add(gun)}grp.add(o);
    const b={kind,team,me:team=='me',x,z,y,rot,o,gun,hp:hp??K.hp,max:K.hp,K,c:v3(x,y+K.h*.5,z),r:K.r||Math.max(K.w,K.d)*.5,cool:rnd(.5,2),flash:0,hitT:9,rise:rise?1:0,tick:rnd(0,12),yaw:0};
    b.sol=solidsFor(b);B.list.push(b);if(rise){o.position.y=y-K.h-1}return b}
  // the ground under a building: level enough, dry enough
  function levelAt(K,x,z,rot){const[w,d]=foot(K,rot),hs=[];for(const a of[-.5,0,.5])for(const c of[-.5,0,.5])hs.push(height(x+a*w,z+c*d));const lo=Math.min(...hs),hi=Math.max(...hs),avg=hs.reduce((a,b)=>a+b)/hs.length;return{y:Math.max(lo+.15,avg-.35),bad:hi-lo>2.4,wet:lo<(G.PL.lava?.35:-.7)}}
  function free(K,x,z,rot,y){const[w,d]=foot(K,rot),x0=x-w/2-.15,x1=x+w/2+.15,z0=z-d/2-.15,z1=z+d/2+.15;for(const s of solids){if(s.x1<x0||s.x0>x1||s.z1<z0||s.z0>z1)continue;if(s.y1<y+.3||s.y0>y+K.h)continue;if(s.r&&Math.hypot(clamp(s.x,x0,x1)-s.x,clamp(s.z,z0,z1)-s.z)>s.r)continue;return false}const P=G.P.p;if(P.x>x0-.7&&P.x<x1+.7&&P.z>z0-.7&&P.z<z1+.7&&P.y<y+K.h)return false;return true}
  // ---- damage
  const near=(b,p,out=v3())=>{const K=b.K;if(K.r){const dx=p.x-b.x,dz=p.z-b.z,l=Math.hypot(dx,dz)||1,q=Math.min(l,K.r);return out.set(b.x+dx/l*q,clamp(p.y,b.y+.4,b.y+K.h-.4),b.z+dz/l*q)}const[w,d]=foot(K,b.rot);return out.set(clamp(p.x,b.x-w/2,b.x+w/2),clamp(p.y,b.y+.4,b.y+K.h-.4),clamp(p.z,b.z-d/2,b.z+d/2))};
  B.aim=(b,p,out)=>near(b,p,out);
  B.damage=(b,d,from)=>{if(!b||b.dead||b.rise>0)return;b.hp-=d;b.flash=.06;b.hitT=0;if(b.me&&(B.alarmT<=0)&&G.P.p.distanceTo(b.c)>45){B.alarmT=30;G.banner('Your base is under attack',KINDS[b.kind].name+' is taking damage',3.5);S.alert(1)}if(b.hp<=0)fall(b)};
  // a ray from o along d that ended at distance t: which building did it strike?
  B.shot=(o,d,t,dmg,me)=>{const p=v3().copy(o).addScaledVector(d,t+.05);for(const b of B.list){if(b.dead)continue;for(const s of b.sol){const r=.35;if(p.y<s.y0-r||p.y>s.y1+r)continue;const inside=s.r?Math.hypot(p.x-s.x,p.z-s.z)<s.r+r:p.x>s.x0-r&&p.x<s.x1+r&&p.z>s.z0-r&&p.z<s.z1+r;if(inside){if(b.me!=me)B.damage(b,dmg,o);return b}}}return null};
  B.blast=(p,r,dmg,me)=>{for(const b of[...B.list]){if(b.dead||b.me==me)continue;const q=near(b,p);const l=q.distanceTo(p);if(l<r)B.damage(b,dmg*(1-l/r*.6),p)}};
  B.melee=(c,r,dmg)=>{let any=false;for(const b of[...B.list]){if(b.dead||b.me)continue;if(near(b,c).distanceTo(c)<r){B.damage(b,dmg,c);any=true}}return any};
  // ---- collapse
  const dg=new T.BoxGeometry(1,1,1),dm={};const dmat=c=>dm[c]||(dm[c]=new T.MeshStandardMaterial({color:c,roughness:.92,metalness:.1}));
  function fall(b){if(b.dead)return;b.dead=true;b.fallT=0;for(const s of b.sol)unsolid(s);b.sol=[];const K=b.K,c=b.c.clone(),col=PAL[b.me?'me':b.team=='machines'?'machines':'foe'];
    fx.boom(c,K.h>5?1.6:1);G.boomL(c,1.2);S.crumble(clamp(1-c.distanceTo(G.cam.position)/120)*.9+.1);G.quake(clamp(1-c.distanceTo(G.P.p)/60)*.8);
    fx.smoke(v3(b.x,b.y+1,b.z),22,['#6b6660','#4a4642'],{v:5,s:2.2,life:3.2,g:.4,up:1.2,a:.55,spread:Math.max(K.w||2,K.r*2||2)});
    const n=K.h>5?16:9;for(let i=0;i<n;i++){const s=rnd(.35,1)*(K.h>5?1.2:.8),m=new T.Mesh(dg,dmat(i%3?col.a:col.b));m.scale.set(s,s*rnd(.5,1),s*rnd(.6,1.2));m.position.set(b.x+rnd(-1,1)*(K.w||K.r)*.45,b.y+rnd(.5,K.h),b.z+rnd(-1,1)*(K.d||K.r)*.45);m.castShadow=true;scene.add(m);B.debris.push({m,v:v3(rnd(-5,5),rnd(3,9),rnd(-5,5)),w:v3(rnd(-6,6),rnd(-6,6),rnd(-6,6)),t:0,s})}
    B.ruins.push({p:v3(b.x,b.y+.5,b.z),t:0,l:35});
    if(!b.me){G.P.scrap+=Math.round(K.cost*.5);G.banner(KINDS[b.kind].name+' destroyed','+'+Math.round(K.cost*.5)+' scrap',2);const sl=B.slots.find(q=>q.b==b);if(sl)sl.b=null}else{G.note(KINDS[b.kind].name+' destroyed',2)}G.store()}
  // ---- building mode
  const ghostMat={poor:new T.MeshBasicMaterial({color:'#ffc04a',transparent:true,opacity:.38,depthWrite:false}),ok:new T.MeshBasicMaterial({color:'#7dffa0',transparent:true,opacity:.38,depthWrite:false}),no:new T.MeshBasicMaterial({color:'#ff5a5a',transparent:true,opacity:.38,depthWrite:false})};
  let ghost=null,ghostK=null,spot=null;
  const owned=()=>!!G.mods&&!G.mods.warp&&G.mods.owner?.(G.PL.id)==G.P.type;
  B.toggle=force=>{const want=force??!B.on;if(want&&!owned()){G.note(G.mods?.warp?'You cannot build in the warp':'You can only build on land you hold. Take this planet first',2.5);return}if(want&&G.mods.pilot){G.note('Leave your ship to build',2);return}B.on=want;$('build').hidden=!B.on;if(!B.on&&ghost){ghost.visible=false}if(B.on){S.pick();panel()}};
  B.pick=i=>{if(ORDER[i]){B.kind=ORDER[i];S.pick();panel()}};B.cycle=n=>{B.pick((ORDER.indexOf(B.kind)+n+ORDER.length)%ORDER.length)};B.turn=()=>{B.rot^=1;S.pick()};
  function panel(){const l=$('bl');l.textContent='';ORDER.forEach((k,i)=>{const K=KINDS[k],e=document.createElement('span');e.className=(k==B.kind?'on':'')+(G.P.scrap<K.cost?' poor':'');e.innerHTML=`<kbd>${i+1}</kbd> ${K.name} <em>${K.cost}</em>`;e.title=K.about;l.append(e)})}
  function aimSpot(){const cam=G.cam,d=v3(0,0,-1).applyQuaternion(cam.quaternion),t=ray(cam.position,d,46);if(t>=46)return null;const p=cam.position.clone().addScaledVector(d,t);if(p.distanceTo(G.P.p)>32)return null;const K=KINDS[B.kind],[w,dd]=foot(K,B.rot);p.x=Math.round(p.x*2)/2;p.z=Math.round(p.z*2)/2;
    // nudge back toward the player so the building sits in front of what you aim at
    const back=v3(G.P.p.x-p.x,0,G.P.p.z-p.z).normalize();p.addScaledVector(back,Math.max(w,dd)*.5);p.x=Math.round(p.x*2)/2;p.z=Math.round(p.z*2)/2;const L=levelAt(K,p.x,p.z,B.rot);return{x:p.x,z:p.z,y:L.y,ok:!L.bad&&!L.wet&&free(K,p.x,p.z,B.rot,L.y),why:L.wet?'Too wet to build here':L.bad?'The ground is too steep':'Something is in the way'}}
  function ghosts(){if(!B.on){if(ghost)ghost.visible=false;return}if(ghostK!=B.kind){if(ghost)scene.remove(ghost);const sh=shape(B.kind,'me');ghost=new T.Group();ghost.add(new T.Mesh(sh.a.a,ghostMat.ok));if(sh.t){const g=new T.Mesh(sh.t.a,ghostMat.ok);g.position.y=7.5;ghost.add(g)}ghost.renderOrder=9;scene.add(ghost);ghostK=B.kind}
    spot=aimSpot();ghost.visible=!!spot;const K=KINDS[B.kind];if(!spot){hint('Aim at the ground near you, within 30 m','bad');return}const poor=G.P.scrap<K.cost,m=!spot.ok?ghostMat.no:poor?ghostMat.poor:ghostMat.ok;ghost.position.set(spot.x,spot.y,spot.z);ghost.rotation.y=B.rot?H:0;ghost.traverse(o=>{if(o.isMesh)o.material=m});
    hint(!spot.ok?spot.why+'. Try another spot':poor?`Not enough scrap: ${K.name.toLowerCase()} costs ${K.cost}, you have ${G.P.scrap}. Destroy machines for brass, or press Esc and tick Endless scrap to build for free`:`Left button builds a ${K.name.toLowerCase()} for ${K.cost} scrap`,!spot.ok?'bad':poor?'poor':'')}
  function hint(t,c){const e=$('bh');if(e._v!==t){e._v=t;e.textContent=t}if(e.className!==c)e.className=c}
  B.place=()=>{if(!B.on||B.cool>0)return;spot=aimSpot();if(!spot)return;B.cool=.3;const K=KINDS[B.kind];if(!spot.ok||G.P.scrap<K.cost){S.dry();return}G.P.scrap-=K.cost;const b=make(B.kind,'me',spot.x,spot.z,B.rot,null,true);S.build();fx.smoke(v3(b.x,b.y+.3,b.z),10,'#8a8478',{v:3,s:1.1,life:1.2,a:.4,spread:2});G.store()};
  B.demolish=()=>{if(!B.on)return false;const cam=G.cam,d=v3(0,0,-1).applyQuaternion(cam.quaternion),t=ray(cam.position,d,40);if(t>=40)return false;const b=B.shot(cam.position,d,t,0,true);if(!b||!b.me)return false;G.P.scrap+=Math.floor(KINDS[b.kind].cost*.5*b.hp/b.max);fall(b);return true};
  // ---- enemy forts: the enemy builds on its land, and rebuilds what you break
  B.fortify=(c,order)=>{const team=order=='machines'?'machines':order;B.clearEnemy();const R=order=='machines'?[44,38,52]:[22,17,28],cx=c.ex??c.x,cz=c.ez??c.z;const plan=[];
    for(let i=0;i<5;i++){const a=i/5*6.283+.3;plan.push(['tower',cx+Math.sin(a)*R[0],cz+Math.cos(a)*R[0],0])}
    for(let i=0;i<8;i++){const a=i/8*6.283+.7;plan.push(['barricade',cx+Math.sin(a)*R[1],cz+Math.cos(a)*R[1],Math.abs(Math.cos(a))>.7?0:1])}
    for(let i=0;i<6;i++){const a=i/6*6.283;plan.push(['wall',cx+Math.sin(a)*R[2],cz+Math.cos(a)*R[2],Math.abs(Math.cos(a))>.7?0:1])}
    for(const[k,x,z,r]of plan){const K=KINDS[k],L=levelAt(K,x,z,r);if(L.bad||L.wet||!free(K,x,z,r,L.y))continue;B.slots.push({kind:k,team,x,z,rot:r,b:make(k,team,x,z,r)})}B.rebuildT=25};
  B.clearEnemy=()=>{for(const b of[...B.list])if(!b.me)drop(b);B.slots=[]};
  B.capture=()=>{for(const b of[...B.list])if(!b.me&&!b.dead){const{kind,x,z,rot}=b,f=b.hp/b.max;drop(b);make(kind,'me',x,z,rot,KINDS[kind].hp*f)}B.slots=[];G.store()};
  function drop(b){grp.remove(b.o);for(const s of b.sol)unsolid(s);b.sol=[];b.dead=true;B.list.splice(B.list.indexOf(b),1);if(b.bar)scene.remove(b.bar)}
  // ---- save and load per planet
  const pack1=()=>B.list.filter(b=>b.me&&!b.dead).map(b=>[b.kind,b.x,b.z,b.rot,Math.round(b.hp)]);
  B.pack=()=>{const all={...(G.save.bases||{})};if(B.planet)all[B.planet]=pack1();return all};
  B.load=id=>{if(B.planet&&B.planet!=id){G.save.bases=B.pack()}for(const b of[...B.list])drop(b);B.slots=[];for(const d of B.debris)scene.remove(d.m);B.debris=[];B.ruins=[];B.planet=id;B.toggle(false);for(const[k,x,z,r,hp]of(G.save.bases?.[id]||[]))if(KINDS[k])make(k,'me',x,z,r,hp)};
  B.reset=()=>{for(const b of[...B.list])drop(b);B.planet=null;B.slots=[]};
  // ---- foes pick buildings to attack
  B.targetFor=f=>{const P=G.P,pd=f.p.distanceTo(P.p),ign=P.dead||P.dark>0||G.mods?.pilot;let best=null,bd=f.area=='raid'?260:36;for(const b of B.list){if(!b.me||b.dead||b.rise>0)continue;const d=near(b,f.p,A).distanceTo(f.p);if(d<bd){bd=d;best=b}}if(!best)return null;if(ign||f.area=='raid'&&pd>30||pd>bd+10)return best;return null};
  const A=v3(),Bv=v3();
  // ---- each frame
  B.update=dt=>{const P=G.P,foes=G.foes;B.cool-=dt;B.alarmT-=dt;grp.visible=G.root.visible;ghosts();if(B.on&&!owned())B.toggle(false);
    let heat=0;
    for(let i=B.list.length-1;i>=0;i--){const b=B.list[i];if(b.dead){b.fallT+=dt;b.o.position.y-=dt*dt*0+dt*(2+b.fallT*9);b.o.rotation.z+=dt*.5;b.o.rotation.x+=dt*.3;if(b.fallT>1.1){grp.remove(b.o);if(b.bar)scene.remove(b.bar);B.list.splice(i,1)}continue}
      if(b.rise>0){b.rise-=dt/2.2;const k=1-Math.max(0,b.rise);b.o.position.y=b.y-(b.K.h+1)*(1-k*k*(3-2*k));if(Math.random()<dt*25)fx.hot(v3(b.x+rnd(-1.5,1.5),b.y+.3,b.z+rnd(-1.5,1.5)),1,'#ffd08a',{v:4,s:.08,life:.4,up:3,e:6});if(b.rise<=0)b.o.position.y=b.y}
      b.flash-=dt;b.hitT+=dt;const w=b.flash>0;if(w!=b.w){b.w=w;b.o.traverse(o=>{if(o.isMesh&&o.parent?.body===o)o.material=w?white:o.userData.m||(o.userData.m=o.material)})}
      const dP=P.p.distanceTo(b.c);if(!b.me&&dP<110)heat=Math.max(heat,1-dP/110);
      // damage shows: smoke when hurt, fire when nearly broken
      const q=b.hp/b.max;if(q<.55&&dP<140&&Math.random()<dt*(q<.25?14:5))fx.smoke(v3(b.x+rnd(-1,1),b.y+b.K.h*rnd(.5,1),b.z+rnd(-1,1)),1,q<.25?'#1d1b1a':'#4a4642',{s:1.6,life:2.6,up:2.2,a:.5,g:.5});if(q<.25&&dP<140&&Math.random()<dt*18)fx.hot(v3(b.x+rnd(-1.4,1.4),b.y+b.K.h*rnd(.3,.9),b.z+rnd(-1.4,1.4)),1,['#ffb060','#ff6a28'],{v:1,s:.45,life:.5,up:2.4,g:1,e:5});
      bar(b,dP);if(b.rise>0)continue;
      if(b.kind=='tower')tower(b,dt,dP);
      if(b.kind=='forge'&&(b.tick-=dt)<0){b.tick=12;if(b.me){P.scrap+=3;if(dP<30)fx.hot(v3(b.x,b.y+5,b.z),6,'#d8b06a',{v:2,s:.12,life:.8,up:3,e:4})}}
      if(b.kind=='forge'&&dP<160&&Math.random()<dt*4){const s=b.rot?v3(1.1,6.6,1.6):v3(1.6,6.6,-1.1);fx.smoke(v3(b.x+s.x,b.y+s.y,b.z+s.z),1,'#3d3936',{s:1.3,life:3,up:2.6,a:.35,g:.4})}
      if(b.kind=='lantern'&&b.me){if(dP<9&&!P.dead){P.hp=Math.min(P.mh,P.hp+dt*7);P.arm=Math.min(100,P.arm+dt*10)}if((b.tick-=dt)<0){b.tick=1;for(const o of B.list)if(o.me&&!o.dead&&o!=b&&o.c.distanceTo(b.c)<14&&o.hp<o.max)o.hp=Math.min(o.max,o.hp+o.max*.02)}}}
    // foes near your buildings turn on them
    if((B.retT=(B.retT||0)-dt)<0){B.retT=.5;for(const f of foes){if(f.demon)continue;f.tgt=B.targetFor(f)}}
    // the enemy rebuilds broken forts while it still holds the land
    if(B.slots.length&&(B.rebuildT-=dt)<0){B.rebuildT=rnd(22,32);const s=B.slots.find(q=>!q.b&&Math.hypot(P.p.x-q.x,P.p.z-q.z)>28);if(s){const K=KINDS[s.kind],L=levelAt(K,s.x,s.z,s.rot);if(free(K,s.x,s.z,s.rot,L.y)){s.b=make(s.kind,s.team,s.x,s.z,s.rot,null,true);if(P.p.distanceTo(s.b.c)<120)G.note('The enemy is rebuilding its '+K.name.toLowerCase(),2.5)}}}
    // rubble, ruins and the sound of a distant war
    for(let i=B.debris.length-1;i>=0;i--){const d=B.debris[i],m=d.m;d.t+=dt;if(d.v){d.v.y-=22*dt;m.position.addScaledVector(d.v,dt);m.rotation.x+=d.w.x*dt;m.rotation.y+=d.w.y*dt;const g=height(m.position.x,m.position.z)+d.s*.3;if(m.position.y<g){m.position.y=g;if(d.v.y<-4){d.v.y*=-.25;d.v.x*=.5;d.v.z*=.5;d.w.multiplyScalar(.4)}else d.v=null}}if(d.t>9){m.position.y-=dt*.4;if(d.t>12){scene.remove(m);B.debris.splice(i,1)}}}
    for(let i=B.ruins.length-1;i>=0;i--){const r=B.ruins[i];r.t+=dt;const k=1-r.t/r.l;if(k<=0){B.ruins.splice(i,1);continue}if(r.p.distanceTo(P.p)<170){if(Math.random()<dt*7*k)fx.smoke(v3(r.p.x+rnd(-2,2),r.p.y,r.p.z+rnd(-2,2)),1,'#24211f',{s:2.4,life:4.5,up:3.2,a:.45*k,g:.3,gw:3});if(Math.random()<dt*10*k)fx.hot(v3(r.p.x+rnd(-2,2),r.p.y+rnd(0,1),r.p.z+rnd(-2,2)),1,['#ffb060','#ff5a20'],{v:.8,s:.5,life:.6,up:2,g:1,e:5})}}
    B.heatV=damp(B.heatV,Math.max(heat,G.mods?.heat?.()||0),1.2,dt);
    if(B.heatV>.25&&!G.mods?.warp&&(B.artT-=dt)<0){B.artT=rnd(1.2,4)/B.heatV;const a=rnd(0,6.28),d=rnd(130,260),x=P.p.x+Math.sin(a)*d,z=P.p.z+Math.cos(a)*d,p=v3(x,Math.max(height(x,z),G.PL.lava?0:-.5)+rnd(.5,14),z);fx.boom(p,rnd(1.6,3));fx.smoke(p,6,'#2c2826',{v:3,s:6,life:6,up:4,a:.4,g:.4});setTimeout(()=>S.boom(.12+B.heatV*.1),d*2.9)}
    if(B.heatV>.2&&Math.random()<dt*22*B.heatV)fx.hot(v3(P.p.x+rnd(-24,24),P.p.y+rnd(0,10),P.p.z+rnd(-24,24)),1,'#ff8a3c',{v:1.4,s:.07,life:2.6,up:1.4,g:.2,dr:.2,e:5});
    if(B.on)panelScrap()};
  B.heat=()=>B.heatV;
  function panelScrap(){const e=$('bs'),t=G.P.scrap>=999999?'Endless scrap':G.P.scrap+' scrap';if(e._v!==t){e._v=t;e.textContent=t;panel()}}
  // ---- towers shoot: yours at enemies, theirs at you and your buildings
  function tower(b,dt,dP){if(dP>230)return;b.cool-=dt;const m=b.gun.localToWorld(A.set(0,1.35,-3.1));let tg=null,tp=null,bd=b.me?48:52;
    if(b.me){for(const f of G.foes){if(f.dead||!f.o.visible&&!f.demon)continue;const d=f.p.distanceTo(b.c);if(d<bd){const c=Bv.copy(f.p);c.y+=f.type=='drone'||f.demon?0:f.h*.55;const q=c.clone().sub(m),l=q.length();if(ray(m,q.normalize(),l)<l-1)continue;bd=d;tg=f;tp=c.clone()}}if(!tg)for(const o of B.list){if(o.me||o.dead)continue;const c=near(o,b.c,v3()),d=c.distanceTo(b.c);if(d<bd){bd=d;tg=o;tp=c}}}
    else{const P=G.P;if(!P.dead&&!(P.dark>0)&&!G.mods?.pilot){const c=v3(P.p.x,P.p.y+1.5,P.p.z),d=c.distanceTo(m);if(d<bd){const q=c.clone().sub(m);if(ray(m,q.normalize(),d)>=d-1){bd=d;tg=P;tp=c}}}if(!tg)for(const o of B.list){if(!o.me||o.dead||o.rise>0)continue;const c=near(o,b.c,v3()),d=c.distanceTo(b.c);if(d<bd){bd=d;tg=o;tp=c}}}
    const want=tp?Math.atan2(-(tp.x-b.x),-(tp.z-b.z))-(b.rot?H:0):b.yaw+dt*.3;let dy=Math.atan2(Math.sin(want-b.yaw),Math.cos(want-b.yaw));b.yaw+=dy*(1-Math.exp(-5*dt));b.gun.rotation.y=b.yaw;
    if(!tg||b.cool>0||Math.abs(dy)>.25)return;
    if(b.me){b.cool=.55;fx.line(m,tp,ORDERS[G.P.type].glow,.05,.07);fx.hot(m,3,'#ffd9a0',{v:3,s:.18,life:.1,g:0,e:7});if(dP<70)S.rivet();if(tg.K&&tg.hp!==undefined&&!tg.kind)G.hurtFoe(tg,16+(G.mods?.up.w||0)*2,null,true);else if(tg.kind)B.damage(tg,16,b.c);fx.puff(tp,4,[C.amber,'#fff0c0'],{v:4,s:.09,life:.3})}
    else{b.n=(b.n||0)+1;b.cool=b.n%4?.35:rnd(1.6,2.4);G.shoot(null,m.clone(),36,9,1.1,tg==G.P?null:tp)}}
  // ---- health bars over hurt buildings
  const barG=new T.PlaneGeometry(1,1),barBg=new T.MeshBasicMaterial({color:'#0a1019',transparent:true,opacity:.7,depthTest:false,fog:false}),barMe=new T.MeshBasicMaterial({color:'#e8c26a',depthTest:false,fog:false}),barFoe=new T.MeshBasicMaterial({color:'#ff4a5a',depthTest:false,fog:false});
  function bar(b,dP){const show=(b.hitT<6||B.on&&b.me)&&b.hp<b.max&&dP<70&&!b.dead;if(!show){if(b.bar)b.bar.visible=false;return}if(!b.bar){const g=new T.Group(),bg=new T.Mesh(barG,barBg),fg=new T.Mesh(barG,b.me?barMe:barFoe);bg.scale.set(2.6,.26,1);fg.scale.set(2.5,.17,1);fg.position.z=.01;bg.renderOrder=fg.renderOrder=10;g.add(bg,fg);g.fg=fg;scene.add(g);b.bar=g}const g=b.bar;g.visible=true;g.position.set(b.x,b.y+b.K.h+1.3,b.z);g.quaternion.copy(G.cam.quaternion);const k=Math.max(0,b.hp/b.max);g.fg.scale.x=2.5*k;g.fg.position.x=-1.25*(1-k)}
  return B}
