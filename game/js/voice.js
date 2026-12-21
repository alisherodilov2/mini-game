// Spoken lines, using the voices built into the player's own computer.
// Every speaker gets a steady voice of their own: kings deep and slow, goblins quick and shrill, gnomes bright, elves soft.
const has=typeof speechSynthesis!='undefined';let list=[],vol=.6,on=true;
// novelty and toy voices are left out; the rest are sorted into two pools when the system says which is which
const SILLY=/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Grandma|Grandpa|Kathy|Ralph|Princess|Hysterical|Deranged|Pipe|Sandy|Shelley|Flo|Rocko|Eddy|Reed/i;
const MALE=/Daniel|Alex\b|Fred|Rishi|Aaron|Arthur|Gordon|Oliver|Tom\b|Lee\b|Google UK English Male|Male/i,FEMALE=/Samantha|Karen|Moira|Tessa|Fiona|Serena|Martha|Kate|Victoria|Allison|Ava|Susan|Catherine|Nicky|Veena|Google UK English Female|Google US English|Female/i;
let men=[],women=[];
const load=()=>{if(!has)return;const all=speechSynthesis.getVoices(),en=all.filter(v=>/^en/i.test(v.lang)&&!SILLY.test(v.name));list=en.length?en:all.filter(v=>!SILLY.test(v.name));men=list.filter(v=>MALE.test(v.name));women=list.filter(v=>FEMALE.test(v.name))};
if(has){load();speechSynthesis.onvoiceschanged=load}
const hash=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return Math.abs(h)};
const ROLES=[
 [/King|Queen|Boss Gnarl|President|Surgeon-King|Unseen/,.72,.86],
 [/Grizzle|Snik|Gnarlgut|Goblin/,1.55,1.22],
 [/Pindle|Odalys|Tibbald|Cogsworth|Gnome/,1.6,1.14],
 [/Aelith|Ithilwen|Thessaly|Elf|Silverwood/,1.12,.88],
 [/Captain|Oathbroken|Champion/,.82,.98],
 [/Orsolya|Teodor|Ilse|Amadi|Doctor|elder|keeper/i,.9,.9],
 [/^You$/,.8,.96],
 [/Sundering|choice|light grows|court|Oathbroken$/,.95,.92]];
function profile(who){for(const[re,p,r]of ROLES)if(re.test(who))return{p,r};return{p:1,r:1}}
export const voice={
  set(v,enabled){vol=v;on=enabled},player:null,
  say(who,text){if(!has||!on||!text)return;if(!list.length)load();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text),pr=profile(who||'');const g=/Queen/.test(who)?'f':/^King\b/.test(who)?'m':who=='You'?voice.player:null,pool=g=='f'&&women.length?women:g=='m'&&men.length?men:list;if(pool.length)u.voice=pool[hash(who||'?')%pool.length];u.pitch=Math.min(2,pr.p*(.96+(hash(who+'p')%9)/100));u.rate=pr.r;u.volume=Math.min(1,vol*1.4);speechSynthesis.speak(u)},
  stop(){if(has)speechSynthesis.cancel()}};
