// The peoples of the lantern roads: how each is ruled, who advises it, what its land gives,
// and the quiet war they all fight in the background while you play.
// Also the four hungers of the warp: demons that feed on fear, grief, envy and pride.

// Bodies for the new peoples reuse a sculpted knight with new paint, proportions and head pieces.
export const LOOKS={
 goblin:{base:'breaker',k:.68,w:1.16,skin:'#6f9440',paint:{steel:'#6a5a38',lite:'#8a7446',dark:'#2f2b22',trim:'#9a8a3c',bone:'#cdbf8c',suit:'#27301e',leather:'#4a3520',cloth:'#5a2a1a',iron:'#34302a',glow:'#c8ff4a'}},
 elf:{base:'shade',k:1.1,w:.86,skin:'#d9cdb8',paint:{steel:'#aebfb8',lite:'#d4e2dc',dark:'#3d5a52',trim:'#d8c88a',bone:'#eee6d0',suit:'#1c2a28',leather:'#3a4a3c',cloth:'#2f6a5a',iron:'#56706a',glow:'#9ffff0'}},
 gnome:{base:'mender',k:.62,w:1.24,skin:'#d9a07a',paint:{steel:'#b87a3c',lite:'#d89a52',dark:'#4a3422',trim:'#e8c86a',bone:'#efe6d0',suit:'#2a2622',leather:'#6a4426',cloth:'#a8322a',iron:'#5a5048',glow:'#7fd8ff'}},
 iron:{base:'bulwark',k:1.07,w:1.04,skin:'#3a3d42',paint:{steel:'#5a3a2c',lite:'#7a4a34',dark:'#2a2828',trim:'#8c6a42',bone:'#8a8478',suit:'#161616',leather:'#2b2420',cloth:'#2a2a2a',iron:'#3a3c40',glow:'#ff2a3c'}}};
export const fallenLook=base=>({base,k:1.05,w:1.02,skin:'#8a7f94',paint:{steel:'#2a2630',lite:'#3c3646',dark:'#141218',trim:'#7a4a9a',bone:'#b8b0c4',suit:'#0e0c12',leather:'#241c2a',cloth:'#3a1648',iron:'#1a181e',glow:'#c05aff'}});

// What each kind of soldier is like in a fight. n is how many hold a planet.
export const UNITS={
 bulwark:{hp:150,speed:6,dmg:8,n:8},breaker:{hp:110,speed:7.6,dmg:8,n:8},shade:{hp:100,speed:6.8,dmg:8,n:7,slug:true},mender:{hp:125,speed:6.4,dmg:7,n:8},
 goblin:{hp:58,speed:8.6,dmg:5,n:14,name:'Goblin wrench-boy',boss:'The Big Wrench'},
 elf:{hp:150,speed:7.4,dmg:10,n:6,slug:true,name:'Silverwood archer',boss:'Warden of the Oldest Tree'},
 gnome:{hp:92,speed:5.4,dmg:7,n:9,name:'Cogholm tinker',boss:'The Year’s Best Inventor'},
 iron:{hp:170,speed:5.2,dmg:9,n:4,name:'Iron knight',boss:'The Forge-Captain'}};

// grow: how fast the people multiply. draft: the share of them who serve. temper: how easily they start a war.
export const REALMS={
 bulwark:{people:'Wallfolk',name:'The Ninefold Wall-Kingdom',home:'ninefold',soldier:'Bulwarks',
  gov:'Council of nine Wall-Keepers',govText:'One keeper is elected for each wall. They vote slowly and have never voted to retreat.',
  wise:'Orsolya, keeper of the ninth wall',mech:'Master mason Dunstan Graywater',trait:'Stone oath',traitText:'Their planets are much harder to take.',
  grow:1,draft:.1,temper:.25,atk:.9,def:1.7,ship:160,cap:140},
 breaker:{people:'Stairfolk',name:'The Bridge Guild of Stairfall',home:'gull',soldier:'Breakers',
  gov:'Guild of bridge builders',govText:'Whoever built the longest bridge that still stands leads the guild for a year.',
  wise:'Teodor, last bridge builder',mech:'Rigger Marit Longrope',trait:'Stoop raids',traitText:'They strike first and strike often.',
  grow:1.1,draft:.12,temper:.7,atk:1.35,def:.85,ship:150,cap:120},
 shade:{people:'Hushfolk',name:'The Quiet Circle of Hushmoor',home:'hush',soldier:'Shades',
  gov:'A circle of signers',govText:'Nobody knows who rules. Decisions are passed hand to hand, and the last hand is never seen.',
  wise:'Ilse, who speaks for the village',mech:'The Muffler, a gunsmith with no name',trait:'Unseen',traitText:'Few soldiers, but each is worth two.',
  grow:.8,draft:.08,temper:.35,atk:1.5,def:1.2,ship:170,cap:100},
 mender:{people:'Dockfolk',name:"The Open Ward of Saint Oriel",home:'drydock',soldier:'Menders',
  gov:'An elected chief surgeon',govText:'Only people who were once healed here may vote. Almost everybody has been.',
  wise:'Doctor Amadi, shipwright and surgeon',mech:'Shipwright Bette Ironstitch',trait:'Mending',traitText:'Half of their fallen soldiers return to the ranks.',
  grow:1.25,draft:.09,temper:.15,atk:.9,def:1.2,ship:110,cap:150},
 machines:{people:'Machines',name:'The Foundry Mind',home:'ember',soldier:'Iron knights',
  gov:'One mind in many bodies',govText:'The First Forge thinks, and every machine is one of its hands. There is nobody to bargain with.',
  wise:'The Ledger, which remembers every weld',mech:'The First Forge itself',trait:'Assembly',traitText:'Soldiers are built from metal, not born. They never make peace.',
  grow:0,draft:0,temper:1,atk:1.1,def:1.1,ship:140,cap:0},
 goblin:{people:'Goblins',name:'The Scrap Moot of Gnashmire',home:'mire',soldier:'Wrench-boys',
  gov:'Whoever holds the Big Wrench',govText:'The Moot shouts until one goblin takes the Big Wrench and keeps it. Last year this happened eleven times.',
  wise:'Grizzle Nine-Teeth, junk-seer',mech:'Chief bodger Snik',trait:'Swarm',traitText:'Many small soldiers. They grow rich from every battle, even other people’s.',
  grow:1.9,draft:.16,temper:.75,atk:.75,def:.9,ship:95,cap:110},
 elf:{people:'Elves',name:'The Silverwood Court',home:'vale',soldier:'Archers',
  gov:'A queen chosen by the oldest tree',govText:'When a queen dies, the court waits under the oldest tree until a leaf falls on someone. It can take years.',
  wise:'Aelith the Long-Awake',mech:'Bowyer Thessaly Ashgrain',trait:'Long memory',traitText:'They never start a war, and they never forget one.',
  grow:.45,draft:.14,temper:0,atk:1.6,def:1.5,ship:200,cap:80},
 gnome:{people:'Gnomes',name:'The Workshop Republic of Cogholm',home:'cog',soldier:'Tinkers',
  gov:'Vote by invention',govText:'Every spring each gnome shows one machine. The best machine wins, and its maker governs until next spring.',
  wise:'Professor Pindle Brasswhistle',mech:'Guildmistress Odalys Sprocket',trait:'Tinkers',traitText:'Ships cost them half. They would much rather trade than fight.',
  grow:1,draft:.07,temper:.1,atk:.85,def:1.3,ship:70,cap:120}};
export const FACTIONS=Object.keys(REALMS);

// What the land gives, and so what the people there do for a living.
export const CRAFT={
 coast:{land:'drowned streets',work:'Salvage divers',food:.6,metal:1.2},
 ninefold:{land:'black rock and rain',work:'Stone masons and wall builders',food:1,metal:.8},
 gull:{land:'red cliffs',work:'Rope makers and cliff farmers',food:1.1,metal:.5},
 hush:{land:'night swamp',work:'Herb gatherers and eel fishers',food:1.3,metal:.3},
 drydock:{land:'salt flats and old hulls',work:'Shipwrights and salt rakers',food:.8,metal:1.4},
 frost:{land:'ice',work:'Ice miners and engine cutters',food:.3,metal:1.7},
 ember:{land:'lava',work:'Smiths and metal pourers',food:.2,metal:2.4},
 mire:{land:'green bog and scrap heaps',work:'Scrap pickers and mushroom farmers',food:1.5,metal:1.1},
 vale:{land:'silver forest',work:'Wood singers and star gardeners',food:1.2,metal:.3},
 cog:{land:'round green hills',work:'Clockmakers and burrow farmers',food:1.4,metal:1}};

// The four hungers. size, hp, speed and dmg multiply the plain demon.
const FP=(a,b,c,d,e,g)=>({steel:a,lite:b,dark:c,trim:d,bone:e,suit:c,leather:c,cloth:c,iron:c,glow:g});
export const FIENDS={
 dread:{eats:'fear',name:'Dread',lesser:'Gaunt',greater:'Stalker',lord:'The Hollow Watcher',col:'#bfe9ff',size:.85,hp:.7,speed:1.4,dmg:.8,body:[.72,1.3,.72],wing:1.25,flap:13,
  text:'Thin, pale and very fast. They come when you are afraid.',paint:FP('#cfd3d6','#eef0f0','#16181c','#8fa0a8','#f2f2ee','#bfe9ff')},
 sorrow:{eats:'grief',name:'Sorrow',lesser:'Mourner',greater:'Weeper',lord:'The Weeping Tide',col:'#4a8cff',size:1.25,hp:1.7,speed:.68,dmg:1,body:[1.3,.92,1.3],wing:.72,flap:4,
  text:'Slow and heavy. They follow every loss, and their touch drains your ship’s special power.',paint:FP('#1f3a5c','#2f5684','#0c1626','#3a6a9a','#9ab8d8','#4a8cff')},
 envy:{eats:'envy',name:'Envy',lesser:'Snatcher',greater:'Coveter',lord:'The Thousand Hands',col:'#d8ff3a',size:1,hp:1,speed:1.1,dmg:.9,body:[.9,.9,1.3],wing:1,flap:9,
  text:'All hands and one eye. They want what you carry, and each hit steals scrap.',paint:FP('#6a7a1c','#8c9c2a','#20260c','#b8a83a','#d8d49a','#d8ff3a')},
 pride:{eats:'pride',name:'Pride',lesser:'Herald',greater:'Paragon',lord:'The Crowned Maw',col:'#ffb040',size:1.15,hp:1.35,speed:.9,dmg:1.5,body:[1.12,1.18,1.12],wing:1.5,flap:6,
  text:'Crowned and golden. They grow as your banners spread, and the first hit on each one does nothing.',paint:FP('#5a2a6a','#7a3c8c','#1c0c24','#e8b84a','#f0d890','#ffb040')}};
export const HUNGERS=Object.keys(FIENDS);

const rnd=(a,b)=>a+Math.random()*(b-a),pick=l=>l[Math.random()*l.length|0];
// The background war. M is the modes object: it knows who owns which planet and who is at war with you.
export function makeRealms(G,M){
  const R={s:{},war:{},news:[],fallen:null,t:0,tick:0};
  const key=(a,b)=>a<b?a+'|'+b:b+'|'+a,me=()=>G.P.type,lands=f=>M.IDS.filter(id=>id!='coast'&&M.owner(id)==f);
  R.title=f=>(f==R.fallen?'Oathbroken ':'')+REALMS[f].people;const The=f=>'The '+R.title(f);
  R.atWar=(a,b)=>{if(a==b)return false;if(a=='machines'||b=='machines')return true;if(a==me())return!!M.war[b];if(b==me())return!!M.war[a];if(a==R.fallen||b==R.fallen)return true;return!!R.war[key(a,b)]};
  const say=(t,big)=>{R.news.unshift(t);R.news.length=Math.min(R.news.length,7);if(big)G.banner(big,t,5);else G.note(t,5)};
  R.fresh=()=>{R.s={};for(const f of FACTIONS){const X=REALMS[f],n=f=='machines'?2:1;R.s[f]={pop:f=='machines'?0:Math.round(X.cap*.5),army:f=='machines'?200:f=='goblin'?160:100,ships:5,metal:20,cd:rnd(4,9)}}R.war={};R.news=[];R.fallen=null;R.t=0;R.tick=0;R.dead={};R.ruin={}};
  R.load=sv=>{R.fresh();if(!sv)return;for(const f in sv.s||{})if(R.s[f])Object.assign(R.s[f],sv.s[f]);R.war={...(sv.war||{})};R.fallen=sv.fallen||null;R.dead={...(sv.dead||{})};R.ruin={...(sv.ruin||{})};R.t=sv.t||0;R.news=[...(sv.news||[])]};
  R.pack=()=>({s:R.s,war:R.war,fallen:R.fallen,t:R.t,news:R.news.slice(0,5),dead:R.dead,ruin:R.ruin});
  R.kingAlive=o=>!(R.dead[o]!=null&&R.t-R.dead[o]<600);
  R.forces=f=>{const q=Math.max(0,R.s[f].army)/100;return{sol:Math.round(10000*q),kn:Math.round(1000*q),bots:Math.round(100*q),ships:R.s[f].ships}};const N=n=>n.toLocaleString('en');
  R.power=f=>{const s=R.s[f];return Math.round(s.army*REALMS[f].atk*(1+s.ships*.08))};
  // one turn of the world: people are born, some become soldiers, ships are built, wars start and end
  function turn(){const live=FACTIONS.filter(f=>lands(f).length),ai=live.filter(f=>f!=me());
    for(const f of FACTIONS){const s=R.s[f],X=REALMS[f],pl=lands(f);if(!pl.length){if(f!=me()){s.army=Math.min(60,s.army+2);s.ships=Math.max(s.ships,1)}continue}let food=0,metal=0;for(const id of pl){food+=CRAFT[id].food;metal+=CRAFT[id].metal}
      s.metal+=metal*(f=='goblin'?1.3:1);
      if(f=='machines'){if(s.army<120*pl.length&&s.metal>=6){s.metal-=6;s.army+=3}}else{s.pop=Math.min(X.cap*pl.length,s.pop+food*X.grow);if(f!=me()){const want=60+40*pl.length+Math.floor(s.pop*X.draft);if(s.army<want){const n=Math.min(want-s.army,1+pl.length);s.army+=n;s.pop=Math.max(0,s.pop-n)}}}
      if(f!=me()&&s.metal>=X.ship&&s.ships<5+pl.length){s.metal-=X.ship;s.ships++;if(Math.random()<.4)say(`${The(f)} launched a new warship. They now fly ${s.ships}.`)}}
    // peace and war between the others
    const talk=ai.filter(f=>f!='machines'&&f!=R.fallen);if(talk.length>1){const a=pick(talk),b=pick(talk.filter(q=>q!=a)),k=key(a,b);if(R.war[k]){if(Math.random()<.14){delete R.war[k];say(`${The(a)} and the ${R.title(b)} have made peace.`)}}else if(Math.random()<.07*REALMS[a].temper){R.war[k]=1;say(`${The(a)} declared war on the ${R.title(b)}.`)}}
    // and with you
    if(R.t>240&&talk.length){const a=pick(talk),s=R.s[a];if(M.war[a]){if(M.owner(G.PL.id)!=a&&Math.random()<(s.army<25?.3:.05)){M.war[a]=false;say(`${The(a)} are tired of this war and ask for peace. You accept.`,'Peace')}}else if(Math.random()<.03*REALMS[a].temper*(lands(me()).length>2?2:1))M.aiWar(a)}
    // attacks on each other
    for(const a of FACTIONS){if(a==me())continue;const s=R.s[a],mine=lands(a);if(--s.cd>0||s.army<25)continue;
      // the landless strike at whoever sits in their old home
      let b,id;if(!mine.length){id=REALMS[a].home;b=M.owner(id);if(b==me()||b==a){s.cd=6;continue}}else{const foes=live.filter(q=>q!=me()&&R.atWar(a,q));if(!foes.length){s.cd=3;continue}b=pick(foes);id=pick(lands(b))}
      s.cd=a=='machines'?rnd(14,24):rnd(10,20);if(!id)continue;if(id==G.PL.id&&!M.warp){if(!M.battle&&a!=me()&&b!=me()&&!M.site(id).garr)M.startBattle(a,b,id);continue}
      const t=R.s[b],n=lands(b).length,atk=s.army*rnd(.6,1.4)*(1+s.ships*.08)*REALMS[a].atk/(1+.4*Math.max(0,mine.length-1)),def=((t.army/n)*1.3+t.pop*.02+6)*rnd(.6,1.4)*(1+t.ships*.05)*REALMS[b].def*(id==REALMS[b].home?1.6:1),back=f=>f=='mender'?.5:1;
      if(atk>def){M.own[id]=a;s.army=Math.max(2,Math.round(s.army-def*.4*back(a)));t.army=Math.max(0,Math.round(t.army-Math.min(t.army,def*.5)*back(b)));if(t.ships>1&&Math.random()<.5)t.ships--;M.site(id).garr=false;say(`${The(a)} took ${M.planetName(id)} from the ${R.title(b)}.`,n==1?`The ${R.title(b)} have lost their last planet`:null);G.store()}
      else{s.army=Math.max(0,Math.round(s.army-atk*.35*back(a)));t.army=Math.max(0,Math.round(t.army-atk*.12*back(b)));if(Math.random()<.25)say(`${The(a)} attacked ${M.planetName(id)} and were thrown back.`)}
      if(a!='goblin'&&b!='goblin'&&lands('goblin').length)R.s.goblin.metal+=8}}
  function demons(){if(Math.random()>.05)return;const ai=FACTIONS.filter(f=>f!=me()&&f!='machines'&&lands(f).length);if(!ai.length)return;const f=pick(ai),id=pick(lands(f));if(id==G.PL.id)return;const s=R.s[f];s.army=Math.max(0,s.army-6);s.pop=Math.round(s.pop*.85);say(`A warp rift opened over ${M.planetName(id)}. Demons fell on the ${R.title(f)}.`)}
  R.step=dt=>{R.t+=dt;R.tick+=dt;if(R.tick>9){R.tick=0;turn();demons()}};
  // the star map: every people, and the latest news
  R.panel=(head,row)=>{head('Kingdoms and peoples');for(const f of FACTIONS){const X=REALMS[f],s=R.s[f],n=lands(f).length+(f==me()&&M.owner('coast')==f?1:0),mine=f==me(),st=mine?'Your kingdom':f=='machines'?'Always at war':f==R.fallen?'Oathbroken. At war with everyone':M.war[f]?'At war with you':'At peace with you',foes=FACTIONS.filter(b=>b!=f&&b!=me()&&b!='machines'&&f!='machines'&&lands(b).length&&R.atWar(f,b)).map(R.title);
      row(X.name+(f==R.fallen?' (Oathbroken)':''),n?`${st}. Planets: ${n}. People: ${f=='machines'?'none':Math.round(s.pop)}. Army: ${(F=>`${N(F.sol)} soldiers, ${N(F.kn)} knights, ${N(F.bots)} war-walkers, ${mine?M.fleet.length:F.ships} warships and the royal flagship`)(R.forces(f))}${mine?`. With you in the field: ${M.squad} soldiers and ${M.mechs.length} walkers`:''}.${foes.length&&!mine?' Fighting the '+foes.join(', the ')+'.':''}`:`No planets left. ${N(R.forces(f).sol)} soldiers are hiding and want ${M.planetName(X.home)} back.`,['About',()=>{R.open=R.open==f?null:f;M.panel()}]);
      if(R.open==f){row('Government: '+X.gov,X.govText);row('Wise one: '+X.wise,'Chief mechanic: '+X.mech);row(X.trait,X.traitText)}}
    head('Hungers of the warp');for(const h of HUNGERS){const F=FIENDS[h],v=M.emo[F.eats];row(`${F.name}, fed by ${F.eats}`,`${v>.6?'Strong':v>.3?'Stirring':'Faint'}. ${F.text}`)}
    if(R.news.length){head('News');for(const n of R.news)row(n,'')}};
  R.fresh();return R}
