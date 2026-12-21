// Every people's palace: a great hall you can walk into, built in that people's style and lit by its own technology,
// and the king who holds court on the throne inside.
import * as T from 'three';
import {Kit,inst} from './kit.js';
import {warden} from './rig.js';
import {REALMS,LOOKS} from './kingdoms.js';
const HP=Math.PI/2;
// where each palace stands; road is the point on the town road its gate faces
export const PALACE={
 ninefold:{x:-175,z:-125,r:92,road:[-30,-20],people:'bulwark'},
 gull:{x:0,z:-185,r:92,road:[0,-34],people:'breaker'},
 hush:{x:0,z:-185,r:92,road:[0,-34],people:'shade'},
 drydock:{x:-180,z:-150,r:92,road:[-40,-42],people:'mender'},
 mire:{x:0,z:-188,r:92,road:[0,-42],people:'goblin'},
 vale:{x:0,z:-192,r:92,road:[0,-42],people:'elf'},
 cog:{x:0,z:-188,r:92,road:[0,-34],people:'gnome'}};
// everything below is drawn at hall scale and then enlarged by S
const S=1.85;
// wl: wall surface (0 brick, 7 rust, 13 big metal, 14 big plaster)
const STY={
 bulwark:{wall:'#6a7378',wall2:'#4a565c',trim:'#b8954a',roof:'#3d3b4a',glow:'#ffb457',tech:'#ff9a48',cloth:'#5c121a',wl:0,tower:'round',king:'King Aldwin of the Ninth Wall'},
 breaker:{wall:'#c8bca4',wall2:'#9a5a3c',trim:'#c9a050',roof:'#8a4a40',glow:'#ffc070',tech:'#ff8a3c',cloth:'#7b2015',wl:14,tower:'spire',king:'Queen Maren Longfall'},
 shade:{wall:'#30363b',wall2:'#22272b',trim:'#5f6b66',roof:'#1f2427',glow:'#7fe0c8',tech:'#4fd8bf',cloth:'#2c312b',wl:13,tower:'obelisk',king:'The Unseen King'},
 mender:{wall:'#e4ded0',wall2:'#c8c2b4',trim:'#c99c50',roof:'#2f4a8a',glow:'#ffd58a',tech:'#8fc8ff',cloth:'#2f4a8a',wl:14,tower:'dome',king:'High Surgeon-King Obadiah Amadi'},
 goblin:{wall:'#6b4a2e',wall2:'#4a4438',trim:'#8a7446',roof:'#5a4a42',glow:'#c8ff4a',tech:'#c8ff4a',cloth:'#5a2a1a',wl:7,tower:'scrap',king:'Boss Gnarlgut the Big Wrench'},
 elf:{wall:'#e4e8e2',wall2:'#cfd6d0',trim:'#d8c88a',roof:'#3f6f6a',glow:'#bffff0',tech:'#9ffff0',cloth:'#2f6a5a',wl:14,tower:'crystal',king:'Queen Ithilwen of the Oldest Tree'},
 gnome:{wall:'#e6d8b8',wall2:'#b8562a',trim:'#c99c50',roof:'#a8322a',glow:'#ffd58a',tech:'#7fd8ff',cloth:'#a8322a',wl:0,tower:'clock',king:'President-Inventor Tibbald Cogsworth'}};
export const kingOf=p=>STY[p]?.king;
// The palaces follow one futuristic royal plan, dressed in each people's colours and crowned in their own style:
// a round domed throne hall with sweeping fins and a great spire; inside, curved ribs, a stair to the throne and a glowing orb.
const HR=24,HH=18,TS={round:{seg:16,sc:1.25,n:4,tilt:0},spire:{seg:12,sc:.85,n:6,tilt:0},obelisk:{seg:4,sc:1,n:4,tilt:0},dome:{seg:20,sc:.7,n:4,tilt:0,orb:true},scrap:{seg:7,sc:1,n:5,tilt:.18},crystal:{seg:6,sc:.9,n:7,tilt:.08,glow:true},clock:{seg:12,sc:1,n:4,tilt:0,clock:true}};
export function buildPalace(scene,id,{tube,unsolid}){const sol=[];const pp=PALACE[id];if(!pp||pp.y==null)return null;const st=STY[pp.people],T_=TS[st.tower],k=new Kit(),y0=pp.y,ry=Math.atan2(pp.road[0]-pp.x,pp.road[1]-pp.z),cs=Math.cos(ry),sn=Math.sin(ry),W=(lx,lz)=>[pp.x+(lx*cs+lz*sn)*S,pp.z+(-lx*sn+lz*cs)*S];
  const L=v=>{k.lay=v},tub=(lx,lz,r,top)=>{const[x,z]=W(lx,lz);sol.push(tube(x,z,r*S,y0-2,y0+top*S))},sky='#'+new T.Color(st.tech).multiplyScalar(.055).lerp(new T.Color('#0c0818'),.35).getHexString(),glass='#'+new T.Color(st.tech).multiplyScalar(.35).lerp(new T.Color('#16202c'),.55).getHexString();
  const spire=(x,y,z,h,r,c)=>{L(st.wl==0?13:st.wl);k.lathe([[r,0],[r*.86,h*.12],[r*.62,h*.3],[r*.42,h*.55],[r*.22,h*.8],[0,h]],x,y,z,c,{seg:T_.seg,rx:T_.tilt*(x>0?1:-1)*.5,rz:T_.tilt*(z>0?1:-1)*.5});L(2);k.cyl(r*.35,r*.35,h*.04,x,y+h*.55,z,st.tech,0,0,0,12,true);k.sph(Math.max(.3,r*.12),x,y+h+.4,z,st.glow,1,1,1,true)};
  // the plinth, the floor and the round wall of the hall, solid metal panels between tall glass windows
  L(6);k.cyl(HR+11,HR+12.5,1.4,0,-.68,0,st.wall2,0,0,0,40);L(2);k.tor(HR+11.2,.25,0,.04,0,st.tech,Math.PI/2);k.cyl(HR-.5,HR-.5,.1,0,.03,0,'#12101c',0,0,0,40);
  const N=28;for(let i=0;i<N;i++){const a=i/N*Math.PI*2,w=2*Math.PI*HR/N*1.04;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.25)continue;const x=Math.sin(a)*HR,z=Math.cos(a)*HR;
    if(i%2){L(2);k.box(w,HH,.5,x,HH/2,z,glass,0,a);k.box(w*.15,HH*.9,.6,x,HH*.48,z,st.tech,0,a,0,true);for(let j=1;j<4;j++)k.box(w,.18,.6,x,j*HH/4,z,st.trim,0,a)}else{L(st.wl);k.box(w,HH,1.4,x,HH/2,z,st.wall,0,a);L(2);k.box(.5,HH,1.8,x,HH/2,z,st.trim,0,a)}}
  for(let i=0;i<72;i++){const a=i/72*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.25)continue;tub(Math.sin(a)*HR,Math.cos(a)*HR,1,HH)}
  {const[x,z]=W(0,0);sol.push(tube(x,z,HR*.85*S,y0+HH*S,y0+(HH+HR*.62)*S),tube(x,z,HR*.45*S,y0+HH*S,y0+(HH+HR*.72+30)*S))}
  L(2);k.tor(HR+.3,.7,0,HH,0,st.trim,Math.PI/2);k.tor(HR+.3,.3,0,.9,0,st.trim,Math.PI/2);
  // the dome: metal outside, and inside a sky of the people's own light
  L(6);k.shell(HR+.8,0,HH,0,st.roof,1,.72,1,0,0,0,.5);L(2);k.sph(HR-.6,0,HH,0,sky,-1,.72,1,true);for(let i=0;i<6;i++)k.tor(HR-1.2,.45,0,0,0,st.trim,0,i*Math.PI/6,0,Math.PI);
  // the gate: a tall portal with a glowing frame
  k.tor(7.2,.8,0,6.5,HR+1.2,st.trim,0,0,0,Math.PI);for(const s_ of[-1,1]){k.box(1.2,6.5,2,s_*7.2,3.25,HR+1.2,st.trim);k.box(.25,11,.3,s_*5.4,5.5,HR+2.1,st.tech,0,0,0,true)}k.tor(5.6,.14,0,6.2,HR+2.1,st.tech,0,0,0,Math.PI);
  // sweeping fins from the top of the wall down to the plinth
  for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.4)continue;L(st.wl==0?13:st.wl);k.tor(HH,.9,Math.sin(a)*HR,0,Math.cos(a)*HR,st.wall2,0,a-Math.PI/2,0,Math.PI/2);L(2);k.tor(HH-1.1,.15,Math.sin(a)*HR,0,Math.cos(a)*HR,st.tech,0,a-Math.PI/2,0,Math.PI/2);tub(Math.sin(a)*(HR+10),Math.cos(a)*(HR+10),1.2,5)}
  // the crown of spires, in the people's own shape
  const top=HH+HR*.72-1;if(T_.orb){k.cyl(3,4,6,0,top+2,0,st.trim,0,0,0,16);k.sph(5,0,top+9,0,st.glow,1,1,1,true);for(let i=0;i<3;i++)k.tor(6.4,.3,0,top+9,0,st.trim,Math.PI/2+i*.5,i*1.05)}else spire(0,top-1,0,46*T_.sc,6*T_.sc,st.wall);
  for(let i=0;i<T_.n;i++){const a=i/T_.n*Math.PI*2+Math.PI/T_.n,r=HR*.62,h=(18+(i%2)*6)*T_.sc;spire(Math.sin(a)*r,HH+.72*Math.sqrt(HR*HR-r*r)-.6,Math.cos(a)*r,h,2.4*T_.sc,st.wall)}
  if(T_.clock){L(2);k.cyl(4,4,.3,0,top+20,3.2,'#fff2cc',Math.PI/2,0,0,24,true);k.box(.2,3,.2,0,top+21,3.5,'#1a1a1a');k.box(2.4,.2,.2,1,top+20,3.5,'#1a1a1a');for(const s_ of[-1,1])k.tor(2.6,.45,s_*5,top+12,2.6,st.trim)}
  // glass towers around the grounds, ribbed with light, and craft hovering among them
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx*(HR+12),z=sz*(HR+12)-(sz>0?6:0),h=36+(sx*sz>0?8:0);L(2);k.box(8,h,8,x,h/2,z,glass);for(const[cx,cz]of[[-1,-1],[1,-1],[-1,1],[1,1]])k.box(.35,h,.35,x+cx*4,h/2,z+cz*4,st.tech,0,0,0,true);for(let y=4;y<h;y+=4)k.box(8.3,.15,8.3,x,y,z,st.trim);k.box(5,2,5,x,h+1,z,st.wall2);k.cyl(.1,.1,8,x,h+6,z,st.trim,0,0,0,4);k.sph(.4,x,h+10,z,st.glow,1,1,1,true);tub(x,z,5.6,h)}
  for(const[x,y,z]of[[-30,30,8],[26,38,-14],[8,46,32]]){L(2);k.lathe([[0,-.6],[3,-.4],[3.4,0],[2.4,.7],[0,1]],x,y,z,st.wall2,{seg:16});k.tor(2.6,.18,x,y-.45,z,st.tech,Math.PI/2);k.sph(.9,x,y+.9,z,st.tech,1,.5,1,true)}
  // the throne room: a glowing round floor, a stair between twisting pillars, the throne and the great orb
  L(2);k.cyl(4.4,4.4,.16,0,.08,17,'#24203c',0,0,0,32);k.tor(4.5,.12,0,.17,17,st.tech,Math.PI/2);k.tor(2.6,.07,0,.17,17,st.tech,Math.PI/2);for(const s_ of[-1,1])k.box(.18,.04,11,s_*2.4,.08,17.5,st.tech,0,0,0,true);
  for(let j=0;j<10;j++){const zc=11.1-2*j-1,top=.33*(j+1);k.box(13-j*.3,top,2.05,0,top/2,zc,st.wall2);k.box(13-j*.3,.06,.1,0,top,zc+1,st.tech,0,0,0,true);for(const dz of[-.5,.5])for(let x=-5.4;x<=5.4;x+=.6)tub(x,zc+dz,.62,top)}
  L(st.wl==0?13:st.wl);k.cyl(8,8.6,3.6,0,1.8,-HR+6.5,st.wall2,0,0,0,30);L(2);k.tor(8.1,.16,0,3.6,-HR+6.5,st.tech,Math.PI/2);for(let x=-7.2;x<=7.2;x+=1.6)for(let z=-HR;z<=-HR+16;z+=1.6)if(Math.hypot(x,z+HR-6.5)<8.9)tub(x,z,1.2,3.6);
  k.box(4.4,1.2,3.2,0,4.2,-HR+4.6,st.trim);k.box(4.4,9,1,0,8.1,-HR+3.2,st.trim);for(const s_ of[-1,1]){k.box(1,2.6,3.2,s_*2.4,5,-HR+4.6,st.trim);k.cyl(0,.5,3,s_*2.1,14,-HR+3.2,st.trim,0,0,0,6)}k.sph(.7,0,13.4,-HR+3,st.glow,1,1,1,true);
  k.sph(6,0,16,-HR+1.2,st.tech,1,1,.35,true);for(let i=0;i<3;i++)k.tor(6.8+i*1.4,.3,0,16,-HR+1.6,st.trim);for(let i=0;i<12;i++)k.box(.12,16,.12,0,16,-HR+1.5,st.trim,0,0,i*Math.PI/12);
  for(const s_ of[-1,1]){const pts=[];for(let i=0;i<=10;i++){const t=i/10,a=t*Math.PI*3;pts.push([s_*(8.6-t*2)+Math.cos(a)*.9,t*16,-HR+12-t*4+Math.sin(a)*.9])}k.hose2(pts,.6,st.trim);k.sph(.7,s_*5.5,16.6,-HR+7,st.glow,1,1,1,true);for(let j=0;j<3;j++)k.tor(1,.12,s_*(7.4-j*.6),2+j*5,-HR+11-j*1.3,st.tech,Math.PI/2)}
  k.lay=null;const o=k.mesh();o.position.set(pp.x,y0,pp.z);o.rotation.y=ry;o.scale.setScalar(S);scene.add(o);
  const at=(lx,ly,lz)=>{const[x,z]=W(lx,lz);return new T.Vector3(x,y0+ly*S,z)};
  return{id,sol,unsolid,hp:6000,max:6000,fires:[],people:pp.people,st,ry,throne:at(0,3.6,-HR+6.5),seat:at(0,3.6,-HR+4.6),door:at(0,0,HR+3),guards:[at(-4,.05,HR-3),at(4,.05,HR-3),at(-6.5,3.6,-HR+13),at(6.5,3.6,-HR+13)],hall:at(0,.3,0),y0,o}}

// the living court: the king on the throne and the guards at the door
export function makeCourt(G,M){const C={pal:null,king:null,guards:[],kingName:''},v3=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
  // a gold circlet with small set stones, fitted to the top of whatever helmet it sits on
  const crown=(()=>{let geo=null;return head=>{if(!geo){const k=new Kit();k.lay=2;k.cyl(.2,.2,.07,0,0,0,'#c9a050',0,0,0,16);k.cyl(.205,.205,.02,0,-.03,0,'#e0c070',0,0,0,16);for(let i=0;i<8;i++){const a=i*.785;k.cyl(0,.035,i%2?.08:.13,Math.sin(a)*.195,i%2?.07:.095,Math.cos(a)*.195,'#c9a050',0,0,0,4);k.sph(.017,Math.sin(a)*.207,0,Math.cos(a)*.207,i%2?'#8a1a2a':'#1a4a8a')}k.lay=null;geo=k.geo()}
    const o=inst(geo,null,true);if(head){const g=head.body.geometry;g.computeBoundingBox();const b=g.boundingBox,w=Math.max(b.max.x-b.min.x,b.max.z-b.min.z);o.scale.setScalar(w*.5/.2*.92);o.position.set((b.max.x+b.min.x)/2,b.max.y-.025,(b.max.z+b.min.z)/2)}return o}})();
  C.crown=crown;
  const clear=()=>{for(const b of[C.king,...C.guards])if(b){b.show(false);G.scene.remove(b.root)}C.king=null;C.guards=[]};
  // a palace was built for this planet: seat its king if his people still hold it
  C.load=pal=>{clear();C.pal=pal;C.fall=null;C.woke=false;if(!pal)return;if(M.realms.ruin?.[pal.id]!=null){if(M.realms.t-M.realms.ruin[pal.id]<900){ruin(pal);return}delete M.realms.ruin[pal.id]}const own=M.owner(pal.id),me=G.P.type;
    const gt=own=='machines'?'iron':own;for(const p of pal.guards){const b=warden(LOOKS[gt]||REALMS[gt]?gt:pal.people,G.scene,true);b.root.scale.set(1.12,1.06,1.12);b.root.position.copy(p);b.root.rotation.y=pal.ry+(p===pal.guards[0]||p===pal.guards[1]?0:Math.PI);G.scene.add(b.root);b.show(true);C.guards.push(b)}
    if(own==pal.people&&own!=me&&M.realms.kingAlive(own)){const b=warden(own,G.scene,false);b.root.scale.set(1.42,1.32,1.42);b.root.position.copy(pal.throne);b.root.rotation.y=pal.ry;b.head.add(crown(b.head));G.scene.add(b.root);b.show(true);C.king=b;C.kingName=kingOf(own)}};
  C.step=dt=>{const pal=C.pal;if(!pal)return;burning(pal,dt);if(C.fall){collapse(dt);return}if(pal.ruined)return;{const own=M.owner(pal.id);if(!C.woke&&own!=G.P.type&&(M.war[own]||own=='machines')&&C.inHall())C.awaken()}const P=G.P,near=P.p.distanceTo(pal.hall)<160;for(const b of[C.king,...C.guards])if(b){b.root.visible=near&&!(b==C.king&&C.out);if(near)b.animate({dt,t:G.T()+b.root.position.x,ground:true,speed:0,melee:-1,gun:2,calm:true,look:0})}
    if(C.king&&near&&!C.out){const d=P.p.distanceTo(pal.throne);if(d<14){const want=Math.atan2(P.p.x-pal.throne.x,P.p.z-pal.throne.z);let a=C.king.root.rotation.y;a+=Math.atan2(Math.sin(want-a),Math.cos(want-a))*(1-Math.exp(-3*dt));C.king.root.rotation.y=a}}
    // the throne room: talk to the king, or sit on your own throne
    if(!M.dialog&&!M.pilot&&P.p.distanceTo(pal.throne)<11){if(C.king&&!C.out)G.note(`Press <kbd>E</kbd> to speak with ${C.kingName}`,.3);else if(M.owner(pal.id)==P.type)G.note('Your throne. Press <kbd>E</kbd> to hold court',.3)}};
  C.talk=()=>{const pal=C.pal,P=G.P;if(!pal||M.pilot||P.p.distanceTo(pal.throne)>11)return false;const own=M.owner(pal.id),R=REALMS[own];
    if(C.king&&!C.out){const war=M.war[own],fallen=M.realms.fallen==own;M.say(C.kingName,fallen?['You stand in my hall with a lantern still burning. How quaint.','The warp told me I would be first among us. Now I am. Leave, while it amuses me to let you.']:war?['You dare walk into my hall while your guns still point at my people?','Make peace on the star map, or meet my knights. There is nothing else to say.']:[`Welcome to ${R.name}. Here the ${R.gov.toLowerCase()} rules beside me.`,R.govText,`My wise one, ${R.wise}, says the warp grows hungry. My mechanic, ${R.mech}, is building war-walkers for when it comes.`,'Keep the peace with us, and our children will grow up to fight beside yours.']);return true}
    if(own==P.type){M.say('Your court',[`The ${R.people} bow as you take the throne. ${M.realms.s[P.type]?Math.round(M.realms.s[P.type].kids||0)+' children play in your halls and streets.':''}`,`Your wise one, ${R.wise}, waits at your side. Your mechanic, ${R.mech}, reports ${M.mechs.length} war-walker${M.mechs.length==1?'':'s'} ready.`,'Press M to command your army and fleet.']);return true}return false};
  // explosions wear a palace down; it burns where it is struck, and at last it falls
  const v=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
  C.hit=(p,dmg,me)=>{const pal=C.pal;if(!pal||pal.ruined||C.fall||!me)return;const dx=p.x-pal.hall.x,dz=p.z-pal.hall.z;if(Math.hypot(dx,dz)>62||p.y>pal.y0+95||p.y<pal.y0-4)return;const own=M.owner(pal.id),P=G.P;if(own!=P.type&&own!='machines'&&!M.war[own])M.provoke(own);
    pal.hp-=dmg;if(pal.fires.length<24)pal.fires.push(p.clone());G.note(`${REALMS[pal.people].name.replace('The ','')}: palace ${Math.max(0,Math.ceil(pal.hp/pal.max*100))}%`,1.5);if(pal.hp<=0)fall(pal)};
  function burning(pal,dt){const fx=G.fx;for(const f of pal.fires){if(Math.random()<dt*14)fx.hot(v(f.x+(Math.random()-.5)*4,f.y,f.z+(Math.random()-.5)*4),1,Math.random()<.5?'#ffb040':'#ff5a20',{v:2,s:1.4,life:.6,up:7,g:0,e:5});if(Math.random()<dt*2)fx.smoke(f,1,'#24201c',{s:4,life:3.5,up:7,a:.45})}
    if(pal.hp<pal.max*.5&&!pal.ruined&&Math.random()<dt*3)fx.smoke(v(pal.hall.x+(Math.random()-.5)*40,pal.y0+60,pal.hall.z+(Math.random()-.5)*40),1,'#1e1a18',{s:9,life:5,up:8,a:.5})}
  function fall(pal){C.fall={t:0,pal};const own=M.owner(pal.id);M.realms.ruin=M.realms.ruin||{};M.realms.ruin[pal.id]=M.realms.t;for(const s of pal.sol)pal.unsolid(s);pal.sol=[];clear();
    G.banner(`The palace of ${M.realms.title(pal.people)} falls`,'Its dome cracks and its spires come down.',6);G.S.horn();if(own==pal.people&&own!=G.P.type&&M.realms.kingAlive(own))M.kingFalls(own,kingOf(own));G.store()}
  function collapse(dt){const q=C.fall,pal=q.pal,fx=G.fx;q.t+=dt;const k_=Math.min(1,q.t/7)**2;pal.o.position.y=pal.y0-k_*64;pal.o.rotation.z=k_*.07+Math.sin(q.t*3)*.01*(1-k_);pal.o.rotation.x=k_*.04;
    if(q.t<7&&Math.random()<dt*9){const p=v(pal.hall.x+(Math.random()-.5)*80,pal.y0+Math.random()*60,pal.hall.z+(Math.random()-.5)*80);fx.boom(p,3);G.boomL(p,3);G.S.boom(.8);G.quake(.6)}if(Math.random()<dt*12)fx.smoke(v(pal.hall.x+(Math.random()-.5)*70,pal.y0+4,pal.hall.z+(Math.random()-.5)*70),1,'#6a5f52',{v:8,s:7,up:6,life:4,a:.5});
    if(q.t>7){C.fall=null;ruin(pal)}}
  function ruin(pal){pal.ruined=true;pal.o.position.y=pal.y0-64;pal.o.rotation.z=.07;pal.o.rotation.x=.04;for(const s of pal.sol)pal.unsolid(s);pal.sol=[];if(pal.fires.length<8)for(let i=0;i<8;i++)pal.fires.push(v(pal.hall.x+(Math.random()-.5)*60,pal.y0+1,pal.hall.z+(Math.random()-.5)*60))}
  C.awaken=()=>{const pal=C.pal;if(!pal||pal.ruined||C.woke||M.pilot)return false;const own=M.owner(pal.id),P=G.P;if(own==P.type)return false;C.woke=true;const hadKing=C.king&&!C.out,gpos=pal.guards.map(b=>b.clone());clear();
    for(const p of gpos){const f=M.soldier(own,p.x,p.z,'court',false,4);f.st='hunt'}if(hadKing){const f=M.crownKing(M.soldier(own,pal.throne.x,pal.throne.z,'court',true),own);f.st='hunt'}
    if(!M.war[own])M.provoke(own);G.banner(hadKing?`${kingOf(own)} rises from the throne`:'The palace guard attacks',hadKing?'The court draws its weapons.':'',4);return true};
  C.inHall=()=>{const pal=C.pal,P=G.P;return pal&&!pal.ruined&&Math.hypot(P.p.x-pal.hall.x,P.p.z-pal.hall.z)<44&&Math.abs(P.p.y-pal.y0)<20};
  C.clear=clear;return C}
