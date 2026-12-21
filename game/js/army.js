// Soldiers' ranks, and the war-walkers: great iron bodies that carry on the fight of a champion who has fallen.
// A walker fights on its own, follows the king's orders, or can be driven by the king himself.
import * as T from 'three';
import {Kit,inst,clamp,damp} from './kit.js';
import {ground,height,ray} from './world.js';
const HP=Math.PI/2;
// ranks 1 and 2 are soldiers with guns; from rank 3 they are knights with blades; a rank 5 champion returns as a walker
export const RANKS=[null,
 {n:'Recruit',k:.66,bulk:1,hp:.55,dmg:.7,blade:false},
 {n:'Soldier',k:.72,bulk:1.04,hp:.75,dmg:.85,blade:false},
 {n:'Knight',k:1,bulk:1.12,hp:1,dmg:1,blade:true},
 {n:'Knight-Captain',k:1.05,bulk:1.17,hp:1.4,dmg:1.25,blade:true},
 {n:'Champion',k:1.1,bulk:1.22,hp:1.9,dmg:1.5,blade:true}];
export const NEXT=[0,3,6,10,15]; // kills needed to leave each rank
// a row of small lights on the back plate shows the rank at a glance
const badges=[];export function badge(r,col){const key=r+col;if(!badges[key]){const k=new Kit();for(let i=0;i<r;i++){k.box(.09,.05,.03,0,.5-i*.075,.29,col,0,0,0,true);k.box(.13,.06,.02,0,.5-i*.075,.28,'#2a2d33')}badges[key]=k.geo()}return inst(badges[key],null,false)}

const PAL={me:{a:'#5b6068',a2:'#4a4f57',d:'#2a2d33',t:'#b8954a',g:'#ffb457'},foe:{a:'#5a3a2c',a2:'#4a2a24',d:'#221c1a',t:'#8c6a42',g:'#ff4a3c'}};
const GEO={};
function parts(side){if(GEO[side])return GEO[side];const c=PAL[side],mk=f=>{const k=new Kit();k.lay=13;f(k);k.lay=null;return k.geo()};
  GEO[side]={
   body:mk(k=>{k.bev(3,3.2,2.3,0,1.7,0,c.a,0,0,0,.25);k.bev(3.4,.9,2.6,0,3.3,0,c.a2,0,0,0,.15);k.lay=2;k.arch(1.8,2.4,.3,0,.8,-1.2,c.t);k.arch(1.4,2,.4,0,.85,-1.25,c.g,0,true);k.box(1.2,.7,1.2,0,4.05,-.3,c.d);k.box(.9,.16,.1,0,4.1,-.92,c.g,0,0,0,true);
     for(const s of[-1,1]){k.cyl(.35,.45,2.4,s*.9,3.2,1.5,c.d,0,0,0,8);k.cyl(.3,.3,.1,s*.9,4.45,1.5,c.g,0,0,0,8,true)}for(let i=0;i<4;i++)k.box(3.1,.12,.1,0,.6+i*.7,-1.18,c.t);k.cyl(0,.4,1.6,0,4.9,-.2,c.t,0,0,0,4);
     for(const s of[-1,1]){k.lay=13;k.bev(1.6,1.4,2,s*2.1,3.5,.1,c.a2,0,0,0,.15);k.lay=2;for(let i=0;i<6;i++)k.cyl(.17,.17,.1,s*2.1+(i%3-1)*.45,3.3+((i/3)|0)*.5,-.92,c.g,HP,0,0,8,true)}}),
   hip:mk(k=>{k.box(2.4,.9,1.6,0,0,0,c.d);for(const s of[-1,1])k.sph(.6,s*1.1,0,0,c.a2)}),
   thigh:mk(k=>{k.bev(.9,2,1.1,0,-1,0,c.a,0,0,0,.12);k.box(1,.3,1.2,0,-.2,0,c.t)}),
   shin:mk(k=>{k.bev(.8,2,1,0,-1,0,c.a2,0,0,0,.12);k.sph(.5,0,0,0,c.d);k.bev(1.3,.5,1.9,0,-2.1,-.25,c.a,0,0,0,.1)}),
   gun:mk(k=>{k.bev(1,1,1.4,0,0,0,c.a2,0,0,0,.1);k.lay=2;k.bev(1,1,1.8,0,-.4,-1.2,c.a,0,0,0,.12);for(let i=0;i<4;i++){const a=i*HP+.4;k.cyl(.12,.12,2.6,Math.cos(a)*.26,-.4+Math.sin(a)*.26,-3.2,c.d,HP,0,0,8)}k.cyl(.48,.48,.3,0,-.4,-2.4,c.t,HP,0,0,12);k.cyl(.45,.45,.2,0,-.4,-4.4,c.t,HP,0,0,12)}),
   sword:mk(k=>{k.bev(1,1,1.4,0,0,0,c.a2,0,0,0,.1);k.lay=2;k.bev(.9,1.8,.9,0,-1,-.2,c.a,0,0,0,.1);k.box(.5,.5,1.2,0,-1.9,-.6,c.d);k.box(1.6,.3,.4,0,-1.9,-1.1,c.t);k.poly([[-.25,0],[.25,0],[.18,4.6],[0,5.4],[-.18,4.6]],.14,0,-1.9,-1.2,'#a2a4a7',HP,0,0,.04);k.box(.06,.06,4.2,0,-1.9,-3.4,c.g,0,0,0,true)})};
  return GEO[side]}
// a whole walker: a hierarchy of groups so the legs can stride and the arms can aim and swing
export function walkerModel(me){const g=parts(me?'me':'foe'),o=new T.Group(),hip=new T.Group(),tor=new T.Group(),m=x=>inst(x,null,true);hip.position.y=4.1;o.add(hip);hip.add(m(g.hip));hip.add(tor);tor.position.y=.3;tor.add(m(g.body));
  const leg=s=>{const t=new T.Group(),sh=new T.Group();t.position.set(s*1.1,-.2,0);t.add(m(g.thigh));sh.position.y=-2;sh.add(m(g.shin));t.add(sh);hip.add(t);return{t,sh}};
  const arm=(s,geo)=>{const a=new T.Group();a.position.set(s*2.1,2.6,-.2);a.add(m(geo));tor.add(a);return a};
  return{o,hip,tor,L:leg(-1),R:leg(1),gun:arm(1,g.gun),sword:arm(-1,g.sword)}}

export function makeArmy(G,M){const{scene,fx,S,P}=G,v3=(a=0,b=0,c=0)=>new T.Vector3(a,b,c),A=v3(),B=v3(),rnd=(a,b)=>a+Math.random()*(b-a),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const AR={missiles:[]};M.mechs=[];M.drive=null;
  const mgeo=(()=>{const k=new Kit();k.lay=2;k.cyl(.16,.16,1.2,0,0,0,'#4a4f57',HP,0,0,8);k.cyl(0,.16,.4,0,0,-.8,'#b8954a',-HP,0,0,8);k.sph(.16,0,0,.65,'#ffd08a',1,1,1.4,true);k.lay=null;return k.geo()})();
  // a walker, for the king (me) or for an enemy
  AR.make=(me,p,hpK=1)=>{const w=walkerModel(me),max=1500*hpK;w.o.scale.setScalar(1);scene.add(w.o);const f={mech:true,type:'mech',me,w,o:w.o,p:p.clone(),v:v3(),yaw:P.yaw,ty:0,hp:max,max,K:{hp:max,scrap:30},k:1,r:2.4,h:7,t:0,g:0,cool:1,mcool:rnd(3,6),swing:-1,flash:0,st:'hunt',area:'',side:1,name:me?'':'Iron Champion'};f.p.y=ground(p.x,p.z,p.y+8,2);w.o.position.copy(f.p);return f};
  AR.spawnFoe=(p,area,name)=>{const f=AR.make(false,p,1.1);f.area=area;f.name=name||'Iron Champion';f.boss=true;G.foes.push(f);fx.ring(f.p.clone().setY(f.p.y+.4),12,'#ff4a3c',1.4);fx.boom(f.p.clone().setY(f.p.y+3),2.4);S.horn();G.banner(f.name+' rises','The fallen champion fights on inside a war-walker.',4);return f};
  AR.spawnAlly=(p,name)=>{const f=AR.make(true,p);f.name=name||'War-walker';M.mechs.push(f);fx.ring(f.p.clone().setY(f.p.y+.4),12,'#ffb457',1.4);fx.boom(f.p.clone().setY(f.p.y+3),2);S.bell();return f};
  function missile(from,to,me,tgt){const o=inst(mgeo,null,false);o.scale.setScalar(1.4);o.position.copy(from);scene.add(o);AR.missiles.push({o,p:from.clone(),v:v3(rnd(-6,6),rnd(14,22),rnd(-6,6)),to:to.clone(),tgt,me,t:0})}
  AR.salvo=(f,at,tgt)=>{f.w.tor.updateMatrixWorld(true);for(let i=0;i<6;i++){const s=i%2?1:-1,m=f.w.tor.localToWorld(v3(s*2.1+((i>>1)-1)*.45,3.5,-.9));setTimeout(()=>{if(f.hp>0)missile(m,at.clone().add(v3(rnd(-4,4),0,rnd(-4,4))),f.me,tgt)},i*110)}S.harpoon()};
  // who a walker fights: hunting enemies for the king's side; the king and his knights for the enemy
  function pickTarget(f){if(f.me){const O=M.ord.mech,cen=O.k=='attack'?O.p:f.p;let best=null,bd=O.k=='attack'?80:O.k=='charge'?170:O.k=='free'?120:70;for(const e of G.foes){if(e.mech&&e.me||!M.isEnemy(e))continue;if(O.k!='attack'&&O.k!='charge'&&!(O.k=='free'&&e.p.distanceTo(f.p)<80)&&!(e.st=='hunt'||e.mech||e.b||e.demon))continue;const d=e.p.distanceTo(cen);if(d<bd){bd=d;best=e}}return best}
    let best=M.drive||(P.dead||M.pilot?null:P),bd=best?best.p.distanceTo(f.p):1e9;for(const a of[...M.allies,...M.mechs]){const d=a.p.distanceTo(f.p);if(d<bd-8){bd=d;best=a}}return bd<120?best:null}
  function hitTarget(t,d,from){if(!t)return;if(t===P)G.hurt(d,from);else if(t===M.drive)AR.hurtMech(t,d);else if(t.mech)t.me?AR.hurtMech(t,d):G.hurtFoe(t,d,null,true);else if(M.allies.includes(t))M.hurtAlly(t,d);else G.hurtFoe(t,d,null,true)}
  AR.hurtMech=(f,d)=>{f.hp-=d;f.flash=.08;if(f.hp<=0&&!f.dead){f.dead=true;fx.boom(f.p.clone().setY(f.p.y+4),3);G.boomL(f.p,3);S.boom(1);scene.remove(f.o);M.mechs.splice(M.mechs.indexOf(f),1);if(M.drive===f){M.drive=null;P.p.copy(f.p).add(v3(0,1,3));G.banner('Your war-walker is destroyed','You climb out of the wreck.',3)}else G.note('A war-walker has fallen',3);G.store()}};
  // one walker's step; ctl is set when the king drives it
  function walk(f,dt,ctl){f.t+=dt;f.cool-=dt;f.mcool-=dt;f.flash-=dt;let gx=0,gz=0,sp=0,aimAt=null,tg=null;
    if(ctl){const fw=v3(-Math.sin(P.yaw),0,-Math.cos(P.yaw)),rt=v3(Math.cos(P.yaw),0,-Math.sin(P.yaw)),k=G.keys;if(k.KeyW)gx+=fw.x,gz+=fw.z;if(k.KeyS)gx-=fw.x,gz-=fw.z;if(k.KeyD)gx+=rt.x,gz+=rt.z;if(k.KeyA)gx-=rt.x,gz-=rt.z;sp=(k.ShiftLeft?9:5.5);const d=G.dirOf(),o=G.cam.position.clone(),t=ray(o,d,300);aimAt=o.addScaledVector(d,t);
      if(G.mouse[0]&&f.cool<0)fireGun(f,aimAt,null);if(G.mouse[2]&&f.swing<0){f.swing=0;f.hit=false}if(f.wantSalvo&&f.mcool<0){f.wantSalvo=false;f.mcool=7;let best=null,bd=40;for(const e of G.foes){const q=e.p.distanceTo(aimAt);if(q<bd){bd=q;best=e}}AR.salvo(f,aimAt,best)}f.wantSalvo=false}
    else{if((f.tgT=(f.tgT||0)-dt)<0){f.tgT=.6;f.tgt=pickTarget(f)}tg=f.tgt&&(f.tgt===P||f.tgt===M.drive||f.tgt.hp>0)?f.tgt:null;
      if(f.me&&!tg){const O=M.ord.mech;let goal=null;if(O.k=='hold'){goal=f.post||(f.post=f.p.clone())}else if(O.k=='free'){if(!f.wp||Math.hypot(f.p.x-f.wp.x,f.p.z-f.wp.z)<4||Math.hypot(f.wp.x-P.p.x,f.wp.z-P.p.z)>90){const q=rnd(0,6.28),r=rnd(20,70);f.wp=v3(P.p.x+Math.sin(q)*r,0,P.p.z+Math.cos(q)*r)}goal=f.wp}else{const i=M.mechs.indexOf(f),c=O.k=='move'||O.k=='attack'?O.p:P.p,a=(O.k=='follow'||O.k=='charge'?P.yaw:O.yaw)+Math.PI+(i%2?.7:-.7),r=11+(i>>1)*6;goal=v3(c.x+Math.sin(a)*r,0,c.z+Math.cos(a)*r)}A.copy(goal).sub(f.p);A.y=0;const l=A.length();if(l>3){gx=A.x/l;gz=A.z/l;sp=clamp(l*.5,2,P.fly||l>40?12:6)}if(l>(O.k=='free'?280:120)&&(O.k=='follow'||O.k=='free'))f.p.copy(goal).setY(ground(goal.x,goal.z,P.p.y+20,3))}
      if(tg){aimAt=tg.p.clone().setY(tg.p.y+(tg.mech?4:tg===P?1.8:(tg.h||2)*.6));A.copy(tg.p).sub(f.p);A.y=0;const l=A.length();if(l>7){gx=A.x/l;gz=A.z/l;sp=l>30?7:4.5}else if(f.swing<0&&f.cool<.5){f.swing=0;f.hit=false}if(f.cool<0&&l<75){if(ray(f.p.clone().setY(f.p.y+6),A.copy(aimAt).sub(B.copy(f.p).setY(f.p.y+6)).normalize(),l)>=l-2)fireGun(f,aimAt,tg)}if(f.mcool<0&&l>14&&l<110){f.mcool=f.me?rnd(8,11):rnd(9,13);AR.salvo(f,tg.p,tg)}}}
    // move, with the stride of something very heavy
    f.v.x=damp(f.v.x,gx*sp,3,dt);f.v.z=damp(f.v.z,gz*sp,3,dt);const ox=f.p.x,oz=f.p.z;f.p.x+=f.v.x*dt;f.p.z+=f.v.z*dt;G.push(f.p,2,6,1.4);const gy=ground(f.p.x,f.p.z,f.p.y+2.2,2.2);f.p.y=damp(f.p.y,gy,10,dt);
    const s=Math.hypot(f.v.x,f.v.z),og=f.g;f.g+=s*dt*.62;if(s>.6){const w=Math.atan2(-f.v.x,-f.v.z);f.yaw+=wrap(w-f.yaw)*(1-Math.exp(-2.2*dt))}else if(aimAt){const w=Math.atan2(-(aimAt.x-f.p.x),-(aimAt.z-f.p.z));f.yaw+=wrap(w-f.yaw)*(1-Math.exp(-1.6*dt))}
    if(Math.floor(og/Math.PI)!=Math.floor(f.g/Math.PI)&&s>.6){S.stone(.9);if(f.p.distanceTo(P.p)<40)G.quake(.18);fx.smoke(f.p.clone().setY(gy+.2),4,'#8a8478',{v:3,s:1.4,up:.5,a:.35})}
    const W=f.w,m=clamp(s/5);W.o.position.copy(f.p);W.o.rotation.y=f.yaw;W.hip.position.y=4.1-Math.abs(Math.sin(f.g))*.22*m;W.hip.rotation.z=Math.sin(f.g)*.05*m;
    for(const[L,ph]of[[W.L,0],[W.R,Math.PI]]){const a=Math.sin(f.g+ph);L.t.rotation.x=a*.55*m;L.sh.rotation.x=Math.max(0,-Math.cos(f.g+ph))*.9*m}
    // the torso turns to its mark; the gun arm aims, the sword arm swings
    let ty=0,gp=0;if(aimAt){const dx=aimAt.x-f.p.x,dz=aimAt.z-f.p.z;ty=clamp(wrap(Math.atan2(-dx,-dz)-f.yaw),-1.2,1.2);gp=clamp(Math.atan2(aimAt.y-(f.p.y+6.8),Math.hypot(dx,dz)),-.6,.8)}f.ty=damp(f.ty,ty,6,dt);W.tor.rotation.y=f.ty;W.gun.rotation.x=damp(W.gun.rotation.x,gp+(f.kick||0)*.2,8,dt);f.kick=damp(f.kick||0,0,10,dt);
    if(f.swing>=0){f.swing+=dt/.8;const q=f.swing,e=q*q*(3-2*q);W.sword.rotation.x=-1.3+e*2.4;W.sword.rotation.y=.7-e*1.4;if(q>.45&&!f.hit){f.hit=true;S.blade();const fw=v3(-Math.sin(f.yaw+f.ty),0,-Math.cos(f.yaw+f.ty)),c=f.p.clone().addScaledVector(fw,4.5);c.y+=3;fx.slash(c,f.yaw+f.ty,-1,6,f.me?'#ffd9a8':'#ff8a6a');
        const vic=f.me?G.foes.filter(e=>!(e.mech&&e.me)):[...(P.dead||M.pilot?[]:[M.drive||P]),...M.allies,...M.mechs];for(const e of vic){if(e.p.distanceTo(c)<6.5+(e.r||1)){hitTarget(e,f.me?160:38,c);if(e.v&&e!==P)e.v.addScaledVector(fw,14)}}}if(f.swing>=1)f.swing=-1}else W.sword.rotation.x=damp(W.sword.rotation.x,-.35+Math.sin(f.g)*.25*m,4,dt),W.sword.rotation.y=damp(W.sword.rotation.y,0,4,dt);
    const wf=f.flash>0;if(wf!=f.wf){f.wf=wf;W.o.traverse(o=>{if(o.isMesh&&o.parent?.body===o)o.material=wf?G.white:G.metal})}
    if(f.hp<f.max*.4&&Math.random()<dt*8)fx.smoke(f.p.clone().setY(f.p.y+6),1,'#26221f',{s:1.6,life:1.8,up:3,a:.45})}
  function fireGun(f,at,tg){f.cool=.11;f.n=(f.n||0)+1;if(f.n%14==0)f.cool=1.2;f.kick=1;f.w.gun.updateMatrixWorld(true);const m=f.w.gun.localToWorld(v3(0,-.4,-4.6)),q=at.clone().add(v3(rnd(-.8,.8),rnd(-.6,.6),rnd(-.8,.8)));fx.line(m,q,f.me?'#ffd08a':'#ff6a50',.08,.06);fx.hot(m,3,'#ffd08a',{v:4,s:.5,life:.1,g:0,e:7});if(f.n%3==0)S.rivet();
    if(tg){if(Math.random()<.6)hitTarget(tg,f.me?16:5,m)}else{const d=q.clone().sub(m).normalize(),l=m.distanceTo(q);for(const e of G.foes){A.copy(e.p).setY(e.p.y+(e.h||2)*.5).sub(m);const t=A.dot(d);if(t<0||t>l)continue;if(A.addScaledVector(d,-t).length()<(e.r||1)+.6){G.hurtFoe(e,16,d,true);break}}fx.puff(q,3,['#fff0c0','#ffb441'],{v:4,s:.1,life:.25})}}
  function missiles(dt){for(let i=AR.missiles.length-1;i>=0;i--){const q=AR.missiles[i];q.t+=dt;if(q.tgt&&(q.tgt===P||q.tgt.hp>0))q.to.copy(q.tgt.p).setY(q.tgt.p.y+1.5);A.copy(q.to).sub(q.p);const want=A.normalize().multiplyScalar(q.t<.45?20:70);q.v.lerp(want,1-Math.exp(-(q.t<.45?1:4)*dt));q.p.addScaledVector(q.v,dt);q.o.position.copy(q.p);q.o.lookAt(B.copy(q.p).sub(q.v));fx.hot(q.p,1,'#ffb060',{v:.4,s:.45,life:.25,g:0,up:0,e:4});if(Math.random()<dt*20)fx.smoke(q.p,1,'#8a8478',{s:.8,life:.9,a:.3,up:.3});
      if(q.t>5||q.p.distanceTo(q.to)<2||q.p.y<height(q.p.x,q.p.z)){M.burst(q.p.clone(),q.me?110:70,7,q.me);if(!q.me&&M.drive&&M.drive.p.distanceTo(q.p)<8)AR.hurtMech(M.drive,60);if(!q.me)for(const a of[...M.allies,...M.mechs])if(a.p.distanceTo(q.p)<7)a.mech?AR.hurtMech(a,40):M.hurtAlly(a,30);scene.remove(q.o);AR.missiles.splice(i,1)}}}
  AR.foeStep=(f,dt)=>walk(f,dt,false);
  AR.step=dt=>{const hide=!!(M.pilot||M.warp);for(const f of[...M.mechs]){f.o.visible=!hide||f===M.drive&&!M.pilot;if(hide&&f!==M.drive)continue;if(f===M.drive)continue;walk(f,dt,false)}if(M.drive&&!M.pilot)walk(M.drive,dt,true);missiles(dt)};
  // the king climbs into a walker, or out again
  AR.nearest=()=>{let best=null,bd=10;for(const f of M.mechs){const d=f.p.distanceTo(P.p);if(d<bd){bd=d;best=f}}return best};
  AR.toggle=()=>{if(M.drive){const f=M.drive;M.drive=null;P.p.copy(f.p).add(v3(Math.cos(f.yaw)*4,1,-Math.sin(f.yaw)*4));P.v.set(0,0,0);G.fade();G.note('You climb down',1.5);return true}const f=AR.nearest();if(!f||M.pilot||P.dead)return false;M.drive=f;P.yaw=f.yaw;P.pitch=-.1;G.fade();G.banner('War-walker','WASD walk, Shift stride, mouse aims. Left: cannon. Right: blade. F: missiles. J: climb down.',6);S.horn();return true};
  AR.driveStep=dt=>{const f=M.drive;P.p.copy(f.p).setY(f.p.y+5.5);P.v.set(0,0,0);P.ground=true;P.fly=false;G.note(`War-walker ${Math.ceil(f.hp/f.max*100)}%. Missiles ${f.mcool>0?Math.ceil(f.mcool)+' s':'ready'}`,.2)};
  AR.cam=(cam,dt)=>{const f=M.drive,d=G.dirOf(),r=v3(Math.cos(P.yaw),0,-Math.sin(P.yaw)),o=f.p.clone().add(v3(0,8.4,0)).addScaledVector(r,2.6),t=ray(o,d.clone().negate(),13);cam.position.copy(o).addScaledVector(d,-Math.min(12,t-.5));const g=height(cam.position.x,cam.position.z)+.5;if(cam.position.y<g)cam.position.y=g;cam.rotation.set(P.pitch,P.yaw,0,'YXZ');cam.fov=damp(cam.fov,60,4,dt);cam.updateProjectionMatrix()};
  AR.clear=()=>{for(const q of AR.missiles)scene.remove(q.o);AR.missiles=[]};
  AR.load=n=>{for(const f of M.mechs)scene.remove(f.o);M.mechs=[];M.drive=null;for(let i=0;i<n;i++){const a=P.yaw+Math.PI+(i%2?.7:-.7);AR.spawnAlly(v3(P.p.x+Math.sin(a)*12,P.p.y,P.p.z+Math.cos(a)*12))}};
  // after a trip, the walkers come down beside the king
  AR.regroup=()=>{M.mechs.forEach((f,i)=>{const a=P.yaw+Math.PI+(i%2?.7:-.7);f.p.set(P.p.x+Math.sin(a)*12,0,P.p.z+Math.cos(a)*12);f.p.y=ground(f.p.x,f.p.z,P.p.y+30,3);f.o.position.copy(f.p)})};
  return AR}
