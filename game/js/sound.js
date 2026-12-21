// Sound: recorded effects (Kenney, CC0, in /sounds) layered over sounds made live with Web Audio.
// If a recording has not loaded yet, the made-live sound still plays, so nothing is ever silent.
let A,out,fxBus,noise,vol=.6,verb;
const BANK={gun:5,harpoon:3,arc:3,slug:3,clang:5,stone:4,boom:5,deep:2,smash:3,plate:3,blade:5,step:5,wet:3,cloth:4,land:3,thrust:3,hurt:3,enemy:4,alert:2,coin:2,bell:3,click:1,latch:2,wood:3,engine:1};
const buf={},last={};
async function loadBank(){const jobs=[];for(const k in BANK){buf[k]=[];for(let i=0;i<BANK[k];i++)jobs.push(fetch(`sounds/${k}${i}.ogg`).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&A.decodeAudioData(b)).then(d=>{if(d)buf[k][i]=d}).catch(()=>{}))}await Promise.all(jobs)}
// a short, dark room reverb so shots and booms have a tail
function makeVerb(){const n=A.sampleRate*1.6,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}const v=A.createConvolver();v.buffer=b;const g=A.createGain();g.gain.value=.22;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;v.connect(f);f.connect(g);g.connect(out);return v}
export function wake(){if(A){A.resume?.();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=A.createGain();out.gain.value=vol;const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;out.connect(c);c.connect(A.destination);fxBus=A.createGain();fxBus.connect(out);verb=makeVerb();fxBus.connect(verb);
  noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // wind and sea: two bands of filtered noise that slowly breathe
  for(const[fq,gv,rate,q]of[[380,.05,.11,.7],[900,.018,.07,.5]]){const w=A.createBufferSource();w.buffer=noise;w.loop=true;w.playbackRate.value=q;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=fq;const g=A.createGain();g.gain.value=gv;const l=A.createOscillator(),lg=A.createGain();l.frequency.value=rate;lg.gain.value=gv*.6;l.connect(lg);lg.connect(g.gain);l.start();w.connect(f);f.connect(g);g.connect(out);w.start(0,Math.random())}
  for(const[h,v]of[[55,.022],[82.4,.012],[110.6,.007]]){const o=A.createOscillator(),q=A.createGain();o.type='triangle';o.frequency.value=h;q.gain.value=v;o.connect(q);q.connect(out);o.start()}
  loadBank()}
export const volume=v=>{vol=v;if(out)out.gain.value=v};
export const hush=on=>{if(A)on?A.suspend():A.resume()};
const live=()=>A&&A.state=='running';
// play one recording: random take, random pitch, never the same take twice in a row
function play(k,v=1,rate=1,spread=.08,wait=0){if(!live()||v<.004)return false;const l=buf[k];if(!l||!l.length)return false;let i=Math.random()*l.length|0;if(l.length>1&&i==last[k])i=(i+1)%l.length;last[k]=i;const b=l[i];if(!b)return false;
  const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.playbackRate.value=rate*(1+(Math.random()*2-1)*spread);g.gain.value=v;s.connect(g);g.connect(fxBus);s.start(A.currentTime+wait);return true}
function hiss(dur,freq,v,type='lowpass',to=freq,q=1){if(!live()||v<.003)return;const t=A.currentTime,s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(fxBus);s.start(t,Math.random());s.stop(t+dur)}
function tone(dur,a,b,v,type='sine',wait=0){if(!live()||v<.003)return;const t=A.currentTime+wait,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(fxBus);o.start(t);o.stop(t+dur)}
// rate limit for sounds that can fire many times a frame
const gate={};const ok=(k,ms)=>{const n=performance.now();if(n-(gate[k]||0)<ms)return false;gate[k]=n;return true};
export const S={
  rivet(){play('gun',.55,.62,.1)?(tone(.08,150,50,.22,'square'),hiss(.06,2400,.14,'lowpass',400)):(hiss(.13,3200,.34,'lowpass',300),tone(.1,190,55,.35,'square'))},
  harpoon(){if(play('harpoon',.8,.7))tone(.4,120,36,.4,'sawtooth');else{hiss(.3,1800,.45,'lowpass',120);tone(.35,320,40,.5,'sawtooth')}},
  arc(){if(!ok('arc',45))return;play('arc',.22,1.6,.15)||(hiss(.09,4200,.13,'bandpass',1800,3),tone(.07,420+Math.random()*300,180,.1,'sawtooth'))},
  whisper(){play('slug',.55,.7)?tone(.3,80,30,.35):(hiss(.32,700,.38,'lowpass',90),tone(.22,95,34,.34))},
  heal(){play('arc',.3,1.25,.02);for(const[f,w]of[[392,0],[523,.1],[659,.2],[784,.3]])tone(.9,f,f,.1,'triangle',w)},
  horn(){for(const f of[58,87,116])tone(2.6,f,f*.97,.3,'sawtooth');play('engine',.35,.6,0)},
  dry(){play('click',.6,1.1)||tone(.05,900,500,.12,'square')},
  reload(){if(play('latch',.6,1)){play('click',.6,.9,.05,.5)}else{hiss(.07,2500,.2,'bandpass');setTimeout(()=>hiss(.09,1500,.28,'bandpass'),520)}},
  clang(v=1){if(!ok('clang',35))return;play('clang',.42*v,.9,.12)||(tone(.12,1300+Math.random()*500,700,.1*v,'square'),hiss(.05,5000,.14*v,'highpass'))},
  stone(v=1){if(!ok('stone',40))return;play('stone',.3*v,1.1,.15)||hiss(.09,900,.16*v)},
  boom(v=1){if(!ok('boom',30))return;if(play('boom',.9*v,.8,.12)){if(v>.6)play('deep',.8*v,.9,.05);tone(.6,80,26,.45*v)}else{hiss(.7,900,.75*v,'lowpass',50);tone(.5,110,28,.6*v)}},
  smash(){play('smash',.85,.85)&&play('plate',.5,.7)||(hiss(.28,700,.6,'lowpass',70),tone(.3,95,30,.7))},
  blade(){play('blade',.6,.75,.1)||hiss(.24,1400,.4,'bandpass',5200,1.4)},
  step(wet){if(wet){play('wet',.35,.7)||hiss(.17,900,.13,'bandpass',400)}else{if(play('step',.5,.55,.08)){play('plate',.06,1.6,.1);tone(.1,70,36,.22)}else{hiss(.09,260,.4,'lowpass',90);tone(.08,75,38,.28)}}},
  jump(){play('cloth',.5,.8)||hiss(.25,500,.16,'bandpass',1500)},
  land(){if(play('land',.8,.7))tone(.2,70,28,.4);else{hiss(.2,260,.6,'lowpass',50);tone(.2,70,28,.5)}},
  dash(){play('thrust',.4,1.2,.1)||hiss(.3,900,.32,'bandpass',2600)},
  hurt(){play('hurt',.75,.85)?tone(.15,140,60,.25,'sawtooth'):(tone(.18,150,65,.42,'sawtooth'),hiss(.13,1500,.26))},
  enemy(v=1){if(!ok('enemy',40))return;play('enemy',.32*v,.8,.1)||tone(.28,520,150,.2*v,'sawtooth')},
  alert(v=1){if(!ok('alert',150))return;play('alert',.3*v,1,.05)||(tone(.12,420,640,.11*v,'square'),tone(.14,640,900,.11*v,'square',.13))},
  pick(){play('coin',.45,1,.1)||(tone(.09,660,680,.12,'triangle'),tone(.16,990,1000,.12,'triangle',.08))},
  bell(){if(play('bell',.9,.5,0))play('bell',.5,.25,0,.04);else for(const[m,v,d]of[[1,.5,5],[2.01,.26,3.6],[2.42,.2,3],[3.02,.14,2.2],[4.2,.1,1.5],[.5,.35,6]])tone(d,131*m,130.6*m,v*.6)},
  fall(){play('plate',.8,.6);tone(1.6,220,40,.3,'sawtooth')},
  build(){play('stone',.7,.7);play('wood',.5,.8,.1,.12)},
  crumble(v=1){play('boom',.7*v,.6);play('stone',.8*v,.6,.1,.08);play('stone',.6*v,.5,.1,.25);play('deep',.6*v,.8)}};
