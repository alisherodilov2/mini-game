// The command view: the king looks down on the battle, time slows, and each part of the army gets its own orders.
import * as T from 'three';
import {height} from './world.js';
import {clamp,damp} from './kit.js';
export function makeCommand(G,M){const C={on:false,c:new T.Vector3(),zoom:130,sel:'squad',pend:'move'},{P}=G,$=i=>document.getElementById(i),v3=(a=0,b=0,c=0)=>new T.Vector3(a,b,c);
  const css=document.createElement('style');css.textContent=`#cmdv{position:fixed;inset:0;z-index:30;cursor:crosshair;display:none}#cmdv canvas{position:absolute;inset:0;width:100%;height:100%}
#cmdp{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);background:#0a1019e6;border-top:2px solid var(--amber,#ffb441);padding:10px 16px 12px;color:#efe3cb;font:16px Grenze,serif;display:grid;gap:7px;min-width:min(900px,92vw);cursor:default}
#cmdp h3{margin:0;font:600 22px "Grenze Gotisch",serif;color:#ffb441}#cmdp nav{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#cmdp nav b{min-width:74px;font-weight:600;opacity:.75}
#cmdp button{font:15px Grenze,serif;background:#1a222b;color:#efe3cb;border:1px solid #4a5560;padding:3px 10px;border-radius:4px;cursor:pointer}#cmdp button.on{background:#ffb441;color:#0a1019;border-color:#ffb441}#cmdp button:disabled{opacity:.4;cursor:default}#cmdp small{opacity:.78}`;document.head.append(css);
  const root=document.createElement('div');root.id='cmdv';root.innerHTML='<canvas></canvas><div id="cmdp"></div>';document.body.append(root);const cv=root.querySelector('canvas'),ctx=cv.getContext('2d'),panel=$('cmdp');
  const GROUPS=[['squad','Squad','1'],['mech','War-walkers','2'],['fleet','Fleet','3'],['all','Everyone','4']],ORD=[['free','Free will','R'],['follow','Follow me','F'],['hold','Hold','H'],['charge','Charge','C'],['move','Move (click)','M'],['attack','Attack (click)','A']];
  const count=g=>g=='squad'?M.allies.length:g=='mech'?M.mechs.length:g=='fleet'?M.fleet.length:M.allies.length+M.mechs.length+M.fleet.length;
  const groups=()=>C.sel=='all'?['squad','mech','fleet']:[C.sel];
  const give=(k,p)=>{for(const g of groups())M.command(g,k,p);C.flash={k,p:p?.clone(),t:1.2};draw()};
  function draw(){panel.innerHTML='';const row=(label,items)=>{const n=document.createElement('nav'),b=document.createElement('b');b.textContent=label;n.append(b);for(const[txt,on,f,dis]of items){const q=document.createElement('button');q.textContent=txt;if(on)q.className='on';q.disabled=!!dis;q.onclick=e=>{e.stopPropagation();f()};n.append(q)}panel.append(n)};
    const h=document.createElement('h3');h.textContent='Command';panel.append(h);
    row('Group',GROUPS.map(([g,n,k])=>[`${k} ${n} (${count(g)})`,C.sel==g,()=>{C.sel=g;draw()}]));
    row('Order',ORD.map(([k,n,key])=>[`${key} ${n}`,(k=='move'||k=='attack')&&C.pend==k,()=>{if(k=='move'||k=='attack'){C.pend=k;draw()}else give(k,k=='hold'?P.p:null)}]));
    row('Build',[['Recruit 40',false,()=>{M.buy('recruit');draw()},!M.canBuy('recruit')],['Knight 150',false,()=>{M.buy('knight');draw()},!M.canBuy('knight')],['War-walker 650',false,()=>{M.buy('walker');draw()},!M.canBuy('walker')],['Escort ship 160',false,()=>{M.buy('escort');draw()},!M.canBuy('escort')]]);
    const o=M.ord[C.sel=='all'?'squad':C.sel],s=document.createElement('small');s.textContent=`${P.scrap} scrap. Current order: ${o.k}. Click the ground to ${C.pend=='attack'?'attack there':'move there'}, or click an enemy to attack it. WASD pans, wheel zooms, right click cancels, K or Esc returns.`;panel.append(s)}
  C.open=()=>{if(C.on||M.pilot||M.warp||P.dead)return false;C.on=true;C.c.copy(P.p);C.zoom=130;root.style.display='block';document.exitPointerLock?.();draw();G.note('',0);return true};
  C.close=()=>{if(!C.on)return;C.on=false;root.style.display='none';G.grab()};
  // what lies under the cursor: an enemy close to it, or the ground
  const pick=(mx,my)=>{const r=new T.Raycaster(),cam=G.cam;r.setFromCamera(new T.Vector2(mx/innerWidth*2-1,-my/innerHeight*2+1),cam);const o=r.ray.origin,d=r.ray.direction;let hit=null;for(let t=1;t<1400;t+=1.5){const x=o.x+d.x*t,z=o.z+d.z*t,y=o.y+d.y*t;if(y<Math.max(height(x,z),-1)){hit=v3(x,Math.max(height(x,z),0),z);break}}if(!hit)return null;
    let best=null,bd=14;for(const f of G.foes){const q=f.p.clone().project(cam),dx=(q.x+1)/2*innerWidth-mx,dy=(1-q.y)/2*innerHeight-my,l=Math.hypot(dx,dy);if(q.z<1&&l<bd){bd=l;best=f}}return{p:hit,foe:best}};
  root.addEventListener('mousedown',e=>{if(e.target.closest('#cmdp'))return;e.preventDefault();e.stopPropagation();if(e.button==2){C.pend='move';draw();return}const q=pick(e.clientX,e.clientY);if(!q)return;if(q.foe)give('attack',q.foe.p);else give(C.pend,q.p);C.pend='move';draw()});
  root.addEventListener('contextmenu',e=>e.preventDefault());root.addEventListener('wheel',e=>{e.stopPropagation();C.zoom=clamp(C.zoom*(e.deltaY>0?1.12:.89),45,420)},{passive:true});
  C.key=k=>{if(k=='KeyK'||k=='Escape'){C.close();return}const g=GROUPS.find(q=>'Digit'+q[2]==k);if(g){C.sel=g[0];draw();return}if(k=='KeyR')give('free');else if(k=='KeyF')give('follow');else if(k=='KeyH')give('hold',P.p);else if(k=='KeyC')give('charge');else if(k=='KeyM'){C.pend='move';draw()}else if(k=='KeyA'&&false){}};
  // the view from above, and the marks on the battlefield
  const icon=(p,col,shape,s=6,ring)=>{const q=p.clone().project(G.cam);if(q.z>1||Math.abs(q.x)>1.1||Math.abs(q.y)>1.1)return;const x=(q.x+1)/2*cv.width,y=(1-q.y)/2*cv.height;ctx.fillStyle=col;ctx.strokeStyle='#0a1019';ctx.lineWidth=2;ctx.beginPath();
    if(shape=='sq')ctx.rect(x-s,y-s,s*2,s*2);else if(shape=='tri'){ctx.moveTo(x,y-s*1.2);ctx.lineTo(x+s,y+s*.8);ctx.lineTo(x-s,y+s*.8);ctx.closePath()}else if(shape=='crown'){ctx.moveTo(x-s,y+s*.6);ctx.lineTo(x-s,y-s*.4);ctx.lineTo(x-s*.5,y);ctx.lineTo(x,y-s);ctx.lineTo(x+s*.5,y);ctx.lineTo(x+s,y-s*.4);ctx.lineTo(x+s,y+s*.6);ctx.closePath()}else ctx.arc(x,y,s,0,7);ctx.fill();ctx.stroke();if(ring){ctx.strokeStyle='#fff2cc';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,s+5,0,7);ctx.stroke()}};
  const mark=(p,txt,col)=>{if(!p)return;const q=p.clone().project(G.cam);if(q.z>1)return;const x=(q.x+1)/2*cv.width,y=(1-q.y)/2*cv.height;ctx.setLineDash([6,5]);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=col;ctx.font='600 15px Grenze,serif';ctx.textAlign='center';ctx.fillText(txt,x,y-28)};
  C.step=(dt,cam)=>{const k=G.keys,sp=C.zoom*.9*dt*3.3;if(k.KeyW)C.c.z-=sp;if(k.KeyS)C.c.z+=sp;if(k.KeyA)C.c.x-=sp;if(k.KeyD)C.c.x+=sp;
    cam.position.set(C.c.x,Math.max(height(C.c.x,C.c.z),0)+C.zoom,C.c.z+C.zoom*.55);cam.lookAt(C.c.x,Math.max(height(C.c.x,C.c.z),0),C.c.z);cam.fov=50;cam.updateProjectionMatrix();
    if(cv.width!=innerWidth||cv.height!=innerHeight){cv.width=innerWidth;cv.height=innerHeight}ctx.clearRect(0,0,cv.width,cv.height);
    const sel=new Set(groups());for(const[g,o]of Object.entries(M.ord))if(o.k!='follow'&&o.p&&(o.k!='hold'||g=='squad'))mark(o.p,{squad:'Squad',mech:'Walkers',fleet:'Fleet'}[g]+': '+o.k,sel.has(g)?'#ffb441':'#a89878');
    for(const f of G.foes)if(f.p.distanceTo(C.c)<700)icon(f.p,f.king?'#ff4a5a':'#e8465a',f.king?'crown':f.mech?'sq':'dot',f.king?10:f.mech?8:f.cap?6:4);
    for(const t in G.town.ships){const s=G.town.ships[t];if(s.foe&&s.o.visible&&!s.sunk)icon(s.p,'#e8465a','tri',12)}for(const u of M.raiders)if(u.hp>0)icon(u.p,'#e8465a','tri',7);
    for(const a of M.allies)icon(a.p,'#ffd27a','dot',3+a.R.r,sel.has('squad'));for(const f of M.mechs)icon(f.p,'#ffd27a','sq',8,sel.has('mech'));for(const u of M.fleet)icon(u.p,'#ffd27a','tri',7,sel.has('fleet'));icon(P.p,'#ffb441','crown',11);
    if(C.flash){C.flash.t-=dt;if(C.flash.t<0)C.flash=null;else if(C.flash.p)mark(C.flash.p,C.flash.k,'#fff2cc')}
    if((C.rd=(C.rd||0)-dt)<0){C.rd=.5;draw()}};
  return C}
