// The four orders of the Lantern Wardens: who they are, where they come from, what they fly.
export const ORDERS={
 bulwark:{name:'Bulwark',role:'Heavy tank',colony:'ninefold',ship:'The Patient Anvil',hp:150,speed:.92,glow:'#ff8420',
  weapon:'Breakwater cannon, anchor greatsword and shield',ability:'Tidegate wall',abText:'For six seconds almost nothing can hurt you.',cd:18,shipAb:'Shields you and refills your weapons',
  gun:{name:'Breakwater cannon',max:60,rate:.1,dmg:15,rel:2.2,spread:.022,kick:.011},stats:[95,45,70],
  story:'Nine walls once stood between his town and the sea. Eight have fallen. His family held the ninth for forty years, so when the order came for recruits he asked only one question: who will hold the wall when I am gone?'},
 breaker:{name:'Breaker',role:'Jetpack assault',colony:'gull',ship:"Gannet's Fall",hp:100,speed:1.12,glow:'#ff7a28',
  weapon:'Twin carbine and Stoopfall, the falling axe',ability:'Stoop',abText:'Leap up and crash down. A longer fall hits harder. Flies faster and boosts longer than the others.',cd:8,shipAb:'Dives and bombs the machines around you',
  gun:{name:'Twin carbine',max:44,rate:.085,dmg:12.5,rel:1.1,spread:.02,kick:.009},stats:[55,95,75],
  story:'When the bridges sank, the cliff towns learned to jump. She carried letters from rock to rock on a rope, and she never once looked down. The order gave her engines. She says the rope was more frightening.'},
 shade:{name:'Shade',role:'Stealth sniper',colony:'hush',ship:'The Unlit',hp:88,speed:1.06,glow:'#bfeedd',
  weapon:'Last Whisper rifle and the Quiet Hook blade',ability:'Go dark',abText:'Vanish for seven seconds. Your first shot from the dark does double damage.',cd:16,shipAb:'One long shot at the strongest machine nearby',
  gun:{name:'Last Whisper',max:6,rate:.85,dmg:135,rel:1.7,spread:0,kick:.045,fov:20,slug:true},stats:[45,75,95],
  story:'The machines hear everything under the water, so his village stopped making sound. He was nine before he heard his mother speak. He still talks very little, and he has never missed.'},
 mender:{name:'Mender',role:'Tech and medic',colony:'drydock',ship:'Mercy Lamp',hp:115,speed:1,glow:'#ffc860',
  weapon:'Kindred Flame torch and lantern hammer',ability:'Kindred Flame',abText:'Heals you and burns every machine close by.',cd:13,shipAb:'Its light heals you completely',
  gun:{name:'Kindred Flame',max:70,rate:.06,dmg:10.5,rel:1.4,spread:.035,kick:.003,range:38,arc:true},stats:[70,60,60],
  story:'In the drydock nobody asked if you were flesh or iron. If you were broken, you were mended. She once repaired a machine that had come to kill her. It stood guard at her door until the day it stopped.'}};
export const COLONIES=[
 {id:'ninefold',name:'Breakwater Ninefold',x:0,z:0,r:44,order:'bulwark',elder:'Orsolya, keeper of the ninth wall',ex:0,ez:9,
  talk:['Welcome behind the ninth wall. The other eight are out there, under your boots. You walked over my grandfather’s street to reach me.','Each wall bought us ten years. We never asked if the sea would stop. We asked who would build the next one.','That iron cloud above us is The Patient Anvil. It has not moved in eleven winters. When the machines shell the town, it simply takes the hit.','Your Bulwarks carry a door on their arm. Look closely: it is our harbor gate. We gave them the way out, so that nobody could use it.']},
 {id:'gull',name:'The Gull Stairs',x:0,z:0,r:44,order:'breaker',elder:'Teodor, last bridge builder',ex:0,ez:27,
  talk:['Mind the edge. I built forty bridges here, and the sea ate them all in one night. Now we build stairs, and we jump the rest.','Children here learn to fall before they learn to read. You bend your knees and you trust the rope.','Gannet’s Fall hunts like the bird. It climbs until you cannot see it, folds its wings and drops. It opens its doors halfway down.','The axe they call Stoopfall was cut from my last bridge. It never held anyone up. Perhaps it can bring something down.']},
 {id:'hush',name:'Hush Shoal',x:0,z:0,r:42,order:'shade',elder:'Ilse, who speaks for the village',ex:0,ez:-8,
  talk:['Quietly. Thirty years we have lived without a shout, a hammer or a song. The machines listen through the water.','That bell has never rung. If it did, every friend we have would come. So would everything else.','You will not see The Unlit unless it wants you to. Every lantern on it is covered. We cover ours too, out of respect.','People say silence is peace. It is not. It is holding your breath. Relight the coast, Warden, and let us breathe out.']},
 {id:'drydock',name:"Saint Oriel's Drydock",x:0,z:0,r:44,order:'mender',elder:'Doctor Amadi, shipwright and surgeon',ex:-18,ez:-15,
  talk:['Sit if you are hurt. Stand if you are only tired. Bed four is for a ship’s engine, so please do not lie on it.','Saint Oriel was a welder. She closed a wound with a torch because there was no thread, and the man lived. We have not separated the two jobs since.','Mercy Lamp was a wreck when it fell here. We mended it for nine years. Everything standing in its light heals a little faster.','I will tell you what the order will not. A lantern needs something to burn. Ask them what it is. Ask them twice.']}];
export const BLADES={bulwark:{name:'Anchor greatsword',dmg:86,t:.5},breaker:{name:'Stoopfall axe',dmg:96,t:.54},shade:{name:'Quiet Hook',dmg:62,t:.33},mender:{name:'Lantern hammer',dmg:102,t:.6}};
export const TYPES=Object.keys(ORDERS);
