// Drawing kit: toon materials, ink outlines, and a builder that merges simple shapes into one mesh.
import * as T from 'three';
export const C={ink:'#0a0e16',blue:'#1f3352',blue2:'#2d4a73',copper:'#b9653a',copper2:'#d98a52',brass:'#d8b06a',bone:'#d9ccb0',amber:'#ffb441',
  stone:'#59636b',stone2:'#717a7c',stone3:'#3f4953',roof:'#33404f',moss:'#4e6b58',rust:'#8a4630',rust2:'#a85a37',iron:'#3a4048',iron2:'#5b636b',red:'#ff3f5a',wood:'#5a4636',glass:'#141d28'};
// ---- shared light and air. Every material uses the same sun, haze and texture layers.
export const SUN=new T.Vector3(-.62,.36,-.7).normalize();
export const FOG={value:new T.Color()},FOGD={value:.0034},UNDER={value:0},TIME={value:0},TA={value:null},TN={value:null},HT={value:null},WT={value:null},SKYT={value:null},PLAYER={value:new T.Vector3()},HZA={value:new T.Vector3(.17,.215,.25)},HZB={value:new T.Vector3(.5,.34,.21)},SUNC={value:new T.Vector3(1.5,.95,.55)},LAVA={value:0},GROUND={g:{value:new T.Vector3()},s:{value:new T.Vector3()},r:{value:new T.Vector3()},p:{value:new T.Vector3()}};
export const shared={sunD:{value:SUN},fogD:FOGD,under:UNDER,time:TIME,tA:TA,tN:TN,hT:HT,wT:WT,skyT:SKYT,plr:PLAYER,hzA:HZA,hzB:HZB,sunC:SUNC};
export const AIR=`uniform vec3 sunD,hzA,hzB,sunC;uniform float fogD,under,time;
 vec3 haze(vec3 d){float s=max(dot(normalize(vec3(d.x,0.,d.z)+1e-4),normalize(vec3(sunD.x,0.,sunD.z))),0.);vec3 c=mix(hzA,hzB,pow(s,3.5)*.85);return mix(c,vec3(.014,.085,.1)*(1.+d.y*.9),under);}
 vec3 air(vec3 c,vec3 w,vec3 cam){vec3 v=w-cam;float l=length(v);float h=under>.5?1.:mix(1.25,.45,smoothstep(0.,70.,w.y));float f=1.-exp(-pow(l*fogD*h,1.6));return mix(c,haze(v/l),f);}`;
// layer: tiles per metre, metalness, normal strength
const LAY=[[.22,0,1.1],[.2,0,1.2],[.9,1,.42],[.5,0,1],[1.5,0,.9],[1.7,0,.7],[.3,0,1.2],[.25,.55,1],[.3,0,1],[.32,0,1],[.24,0,1.1],[.1,0,1]];
const arr=(i)=>`float[12](${LAY.map(l=>l[i].toFixed(3)).join(',')})`;
export async function loadTextures(){const get=async(u,t)=>{const i=new Image();i.src=u;await i.decode();const n=512,l=12,c=document.createElement('canvas');c.width=n;c.height=n;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*4*l);for(let j=0;j<l;j++){x.drawImage(i,0,j*n,n,n,0,0,n,n);d.set(x.getImageData(0,0,n,n).data,j*n*n*4)}
  const a=new T.DataArrayTexture(d,n,n,l);a.format=T.RGBAFormat;a.wrapS=a.wrapT=T.RepeatWrapping;a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;a.generateMipmaps=true;a.anisotropy=8;a.needsUpdate=true;t.value=a};await Promise.all([get('tex-color.jpg',TA),get('tex-normal.jpg',TN)])}
const head=`precision highp sampler2DArray;uniform sampler2DArray tA,tN;uniform sampler2D hT;uniform vec3 plr;varying vec3 vO,vNo,vWp;varying float vM,vW;${AIR}
#ifdef HERO
varying float vA;
#endif

 float hgt(vec2 p){return texture2D(hT,(p+340.)/680.*(220./221.)+.5/221.).r;}
 float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);}
 vec3 caust(vec3 w){vec2 q=w.xz*.16+w.y*.03;float a=texture(tN,vec3(q+time*.021,11.)).r,b=texture(tN,vec3(q*1.37-time*.017,11.)).g;return vec3(.6,1.,.95)*pow(max(0.,1.-abs(a-b)*7.),4.)*exp(w.y*.07);}`;
function patch(o,frag){Object.assign(o.uniforms,shared);
  o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nattribute float mt;'+(o.hero?'attribute vec2 aw;varying float vA;':'attribute vec3 sn;')+'varying vec3 vO,vNo,vWp;varying float vM,vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vNo=normal;vM=mt;vWp=(modelMatrix*vec4(position,1.)).xyz;'+(o.hero?'vW=aw.y;vA=aw.x;':'vW=1.-dot(normalize(normal),normalize(sn+vec3(1e-5)));'));
  o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\n'+head).replace('#include <color_fragment>','#include <color_fragment>\n'+frag)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=rgh;').replace('#include <metalnessmap_fragment>','float metalnessFactor=met;')
  .replace('#include <normal_fragment_maps>','normal=normalize(mat3(viewMatrix)*nW);')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=emi;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;if(vWp.y<-.1&&dot(cameraPosition,cameraPosition)>.01)reflectedLight.directDiffuse+=caust(vWp)*diffuseColor.rgb*.55*max(0.,nW.y+.2);')
  .replace('#include <fog_fragment>','gl_FragColor.rgb=air(clamp(gl_FragColor.rgb,0.,30.),vWp,cameraPosition);')}
export function pbr(opt={},hero=false){const m=new T.MeshStandardMaterial({vertexColors:true,...opt});m.fog=true;m.onBeforeCompile=o=>{o.hero=hero;patch(o,`
   int L=int(vM+.5);bool lamp=L==12;if(lamp)L=5;int big=L==13?1:L==14?2:0;if(big==1)L=2;if(big==2)L=5;float sc=${arr(0)}[L];if(big>0)sc=big==1?.16:.2;float met=${arr(1)}[L];vec3 bw=pow(abs(vNo),vec3(5.));bw/=bw.x+bw.y+bw.z;float fl=float(L);
   vec2 ux=vO.zy*sc,uy=vO.xz*sc,uz=vO.xy*sc;vec3 ta=texture(tA,vec3(ux,fl)).rgb*bw.x+texture(tA,vec3(uy,fl)).rgb*bw.y+texture(tA,vec3(uz,fl)).rgb*bw.z;
   vec3 nx=texture(tN,vec3(ux,fl)).rgb,ny=texture(tN,vec3(uy,fl)).rgb,nz=texture(tN,vec3(uz,fl)).rgb;float rgh=nx.b*bw.x+ny.b*bw.y+nz.b*bw.z;nx=nx*2.-1.;ny=ny*2.-1.;nz=nz*2.-1.;
   float ns=${arr(2)}[L];vec3 nO=normalize(vNo+1e-4+ns*(vec3(0.,nx.y,nx.x)*bw.x+vec3(ny.x,0.,ny.y)*bw.y+vec3(nz.x,nz.y,0.)*bw.z));
   vec3 nW=normalize(inverseTransformDirection(normalize(normalMatrix_(nO)),viewMatrix));
   float gy=dot(ta,vec3(.333));ta=mix(vec3(gy),ta,${hero?'.3':'.8'});${hero?'if(L==2||L==5)ta=mix(vec3(.5),ta,.55);':''}diffuseColor.rgb*=ta*2.;
   ${hero?"float edge=vW*1.3;":"float edge=smoothstep(.02,.1,vW)*(1.-smoothstep(.3,.45,vW));"}if(L==2||L==7){diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.5+.1,edge*smoothstep(.35,.6,gy)*.8);rgh=mix(rgh,.3,edge*.6);met*=smoothstep(.2,.42,gy);}
   ${hero?'float ao=vA;diffuseColor.rgb*=.4+.6*vA;float cav=vns(vO.xz*9.+vO.y*7.)*.6+vns(vO.xy*23.)*.4;rgh=mix(rgh,.85,(1.-vA)*.7);if(L==2){float ru=.55*smoothstep(.8,1.,cav*.75+(1.-vA)*.55);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.05,.032),ru*.45);met*=1.-ru*.6;rgh=mix(rgh,.9,ru);}if(lamp){met=0.;rgh=.4;}if(!gl_FrontFacing)nW=-nW;':'float gh=vWp.y-hgt(vWp.xz);float ao=mix(.38,1.,smoothstep(-.3,3.2,gh));float mac=vns(vO.xz*.09+vO.y*.07)*.5+vns(vO.xz*.31+vO.y*.2)*.5;diffuseColor.rgb*=.72+.5*mac;float wetl=1.-smoothstep(.2,1.6,vWp.y+mac);diffuseColor.rgb*=1.-.45*wetl*step(-2.,vWp.y);rgh=mix(rgh,.28,wetl*.7*step(-2.,vWp.y));'}
   rgh=max(rgh,${hero?'.46':'.3'});vec3 emi=lamp?vColor*(1.5+1.2*pow(max(dot(nW,normalize(cameraPosition-vWp)),0.),2.)):vec3(0.);if(lamp)diffuseColor.rgb=vColor*.2;`.replace('normalMatrix_(nO)','vNm*nO'))};
  const f=m.onBeforeCompile;m.onBeforeCompile=o=>{f(o);o.vertexShader=o.vertexShader.replace('#include <common>','#include <common>\nvarying mat3 vNm;').replace('vO=position;','vO=position;vNm=normalMatrix;');o.fragmentShader=o.fragmentShader.replace('#include <common>','#include <common>\nvarying mat3 vNm;')};
  m.customProgramCacheKey=()=>'pbr'+hero;return m}
export const toon=pbr({envMapIntensity:.85}),metal=pbr({envMapIntensity:1.3,defines:{STANDARD:'',HERO:''}},true),cloth=pbr({envMapIntensity:.8,side:T.DoubleSide,defines:{STANDARD:'',HERO:''}},true);
export const land=new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:.8});land.onBeforeCompile=o=>{patch(o,`
   vec4 w=texture2D(wT,(vWp.xz+340.)/680.*(220./221.)+.5/221.);vec3 gn=normalize(vNo);float slope=1.-gn.y;vec2 p=vWp.xz;float mac=vns(p*.045)*.6+vns(p*.17)*.4;
   #define SM(l,s) (texture(tA,vec3(p*s,l))*.62+texture(tA,vec3(p*s*.27+.3,l))*.38)
   #define SN(l,s) (texture(tN,vec3(p*s,l))*.65+texture(tN,vec3(p*s*.27+.3,l))*.35)
   vec4 cg=SM(8.,.3),cs=SM(9.,.32),cr=SM(1.,.17),cp=SM(10.,.24);vec4 ng=SN(8.,.3),nsd=SN(9.,.32),nr=SN(1.,.17),np=SN(10.,.24);
   float rk=clamp(smoothstep(.16,.34,slope+(cr.g-.5)*.25)+w.b,0.,1.);float g=w.r,s=w.g,v=w.a;g*=.6+cg.g;s*=.6+cs.g;v*=.6+cp.g;float mx=max(g,max(s,v))-.22;g=max(g-mx,0.);s=max(s-mx,0.);v=max(v-mx,0.);float tt=g+s+v;g/=tt;s/=tt;v/=tt;
   vec3 al=cg.rgb*gc*g+cs.rgb*gs*s+cp.rgb*gp*v;vec3 nm=ng.rgb*g+nsd.rgb*s+np.rgb*v;al=mix(al,cr.rgb*gr,rk);nm=mix(nm,nr.rgb,rk);
   al*=.65+.65*mac;float rgh=nm.b,met=0.,ao=1.;vec2 nn=(nm.xy*2.-1.)*1.25;vec3 nW=normalize(gn+vec3(nn.x,0.,nn.y));
   float wetl=1.-smoothstep(.15,1.5,vWp.y+mac*.8);float pud=smoothstep(.62,.7,vns(p*.12+7.))*smoothstep(.12,.03,slope)*(v+s*.6)*(1.-rk);wetl=max(wetl,pud);al*=1.-.5*wetl;rgh=mix(rgh,.12+.25*(1.-pud),wetl*.85);nW=normalize(mix(nW,gn,wetl*.55));
   if(vWp.y<-4.)al=mix(al,al*vec3(.5,.62,.55),smoothstep(-4.,-12.,vWp.y));diffuseColor.rgb*=al*1.6;vec3 emi=vec3(0.);`);o.fragmentShader=o.fragmentShader.replace('uniform vec3 plr;','uniform vec3 plr;uniform sampler2D wT;uniform vec3 gc,gs,gr,gp;');Object.assign(o.uniforms,{gc:GROUND.g,gs:GROUND.s,gr:GROUND.r,gp:GROUND.p})};
export const white=new T.MeshBasicMaterial({color:'#fff6e0'});white.color.setScalar(3);
export const glow=new T.MeshBasicMaterial({vertexColors:true});glow.color.setScalar(2.1);
export const glowOn=new T.MeshBasicMaterial({color:C.amber,fog:false});glowOn.color.multiplyScalar(3);
export const glowOff=new T.MeshStandardMaterial({color:'#1a2026',roughness:.15,metalness:.2});
export const inkM=null,inkS=null,inkV=null;
// which texture layer each paint colour uses
const MAT={[C.copper]:2,[C.copper2]:2,[C.brass]:2,[C.iron]:2,[C.iron2]:2,[C.rust]:7,[C.rust2]:7,[C.roof]:6,[C.wood]:3,[C.bone]:5,[C.glass]:2,[C.ink]:2,[C.moss]:1};export const setMat=(c,l)=>MAT[c]=l;
const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(1,1,1);
const archCache={};
export function archShape(w,h){const s=new T.Shape(),k=h-w*.9;s.moveTo(-w/2,0);s.lineTo(-w/2,k);s.quadraticCurveTo(-w/2,h-w*.3,0,h);s.quadraticCurveTo(w/2,h-w*.3,w/2,k);s.lineTo(w/2,0);s.closePath();return s}
export class Kit{
  constructor(){this.p=[];this.n=[];this.c=[];this.s=[];this.gp=[];this.t=[];this.lay=null;this.gc=[];this.ox=this.oy=this.oz=0}
  at(x,y,z){this.ox=x;this.oy=y;this.oz=z;return this}
  add(geo,x,y,z,col,rx=0,ry=0,rz=0,glowing=false){
    const q=geo.index?geo.toNonIndexed():geo;
    M.compose(V.set(x+this.ox,y+this.oy,z+this.oz),Q.setFromEuler(E.set(rx,ry,rz)),S);q.applyMatrix4(M);
    const P=q.attributes.position.array,c=new T.Color(col);
    if(glowing){for(let i=0;i<P.length;i+=3){this.gp.push(P[i],P[i+1],P[i+2]);this.gc.push(c.r,c.g,c.b)}return this}
    const ly=this.lay??MAT[col]??0;const N=q.attributes.normal.array,map=new Map(),keys=[];
    for(let i=0;i<P.length;i+=3){const k=Math.round(P[i]*200)+','+Math.round(P[i+1]*200)+','+Math.round(P[i+2]*200);keys.push(k);
      let m=map.get(k);if(!m)map.set(k,m={x:0,y:0,z:0,u:new Set()});const nk=N[i].toFixed(1)+N[i+1].toFixed(1)+N[i+2].toFixed(1);
      if(!m.u.has(nk)){m.u.add(nk);m.x+=N[i];m.y+=N[i+1];m.z+=N[i+2]}}
    for(let i=0;i<P.length;i+=3){const m=map.get(keys[i/3]),l=Math.hypot(m.x,m.y,m.z)||1;
      this.p.push(P[i],P[i+1],P[i+2]);this.n.push(N[i],N[i+1],N[i+2]);this.s.push(m.x/l,m.y/l,m.z/l);this.c.push(c.r,c.g,c.b);this.t.push(ly)}
    return this}
  box(w,h,d,x,y,z,c,rx,ry,rz,gl){return this.add(new T.BoxGeometry(w,h,d),x,y,z,c,rx,ry,rz,gl)}
  cyl(a,b,h,x,y,z,c,rx,ry,rz,seg=16,gl){return this.add(new T.CylinderGeometry(a,b,h,seg),x,y,z,c,rx,ry,rz,gl)}
  sph(r,x,y,z,c,sx=1,sy=1,sz=1,gl){const o=new T.SphereGeometry(r,r>.3?22:12,r>.3?14:8);o.scale(sx,sy,sz);return this.add(o,x,y,z,c,0,0,0,gl)}
  tor(r,t,x,y,z,c,rx,ry,rz,arc=Math.PI*2){return this.add(new T.TorusGeometry(r,t,7,18,arc),x,y,z,c,rx,ry,rz)}
  rock(r,x,y,z,c,ry=0,sy=.7){const o=new T.IcosahedronGeometry(r,3),P=o.attributes.position,s=x*3.1+z*1.7;for(let i=0;i<P.count;i++){const a=P.getX(i)/r,b=P.getY(i)/r,d=P.getZ(i)/r,n=.78+.2*Math.sin(a*3.1+s)*Math.cos(d*2.7+s*1.3)+.13*Math.sin(b*6+a*5+s)+.07*Math.sin(d*12+b*9+s);const q=Math.round(n*9)/9*.6+n*.4;P.setXYZ(i,a*r*q,b*r*q*sy,d*r*q*1.2)}o.computeVertexNormals();const l=this.lay;this.lay=1;this.add(o,x,y,z,c,ry*.3,ry,0);this.lay=l;return this}
  arch(w,h,d,x,y,z,c,ry=0,gl){const g=new T.ExtrudeGeometry(archShape(w,h),{depth:d,bevelEnabled:false,curveSegments:4});g.translate(0,0,-d/2);return this.add(g,x,y,z,c,0,ry,0,gl)}
  roof(w,h,d,x,y,z,c,ry=0){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return this.add(g,x,y,z,c,0,ry,0)}
  lathe(pts,x,y,z,c,{sx=1,sz=1,rx=0,ry=0,rz=0,seg=18}={}){let o=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg,seg<11?Math.PI/seg:0);o.scale(sx,1,sz);if(seg<11){o=o.toNonIndexed();o.computeVertexNormals()}return this.add(o,x,y,z,c,rx,ry,rz)}
  limb(pts,a,b,c,sx=1,sz=1){const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),l=d.length(),o=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1]*l)),14);o.scale(sx,1,sz);o.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));return this.add(o,...a,c)}
  bev(w,h,d,x,y,z,c,rx,ry,rz,b=.03){const s=new T.Shape(),W=w/2-b,H=h/2-b;s.moveTo(-W,-H);s.lineTo(W,-H);s.lineTo(W,H);s.lineTo(-W,H);s.closePath();const o=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelThickness:b,bevelSize:b,bevelSegments:1});o.translate(0,0,-d/2+b);return this.add(o,x,y,z,c,rx,ry,rz)}
  poly(pts,d,x,y,z,c,rx,ry,rz,b=.02){const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));const o=new T.ExtrudeGeometry(s,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:1});o.translate(0,0,-d/2);return this.add(o,x,y,z,c,rx,ry,rz)}
  hose(pts,r,c,n=16){const o=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,r,7);const cv=o.parameters.path;this.add(o,0,0,0,c);for(let i=1;i<n;i++){const p=cv.getPointAt(i/n),t=cv.getTangentAt(i/n),q=new T.TorusGeometry(r*1.12,r*.22,5,9);q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),t));this.add(q,p.x,p.y,p.z,'#1d1a1b')}return this}
  hose2(pts,r,c){const v=pts.map(p=>new T.Vector3(...p)),n=12,o=new T.TubeGeometry(new T.CatmullRomCurve3(v),n,r,6),P=o.attributes.position,cv=o.parameters.path;for(let i=0;i<=n;i++){const m=cv.getPointAt(i/n),f=.45+.75*Math.sin(Math.PI*(.12+.76*i/n));for(let j=0;j<=6;j++){const q=i*7+j;P.setXYZ(q,m.x+(P.getX(q)-m.x)*f,m.y+(P.getY(q)-m.y)*f*1.35,m.z+(P.getZ(q)-m.z)*f)}}o.computeVertexNormals();return this.add(o,0,0,0,c)}
  shell(r,x,y,z,c,sx,sy,sz,rx,ry,rz,cut=.46){const o=new T.SphereGeometry(r,18,7,0,Math.PI*2,0,Math.PI*cut);o.scale(sx,sy,sz);return this.add(o,x,y,z,c,rx,ry,rz)}
  geo(){const f=(a)=>new T.Float32BufferAttribute(a,3);let a=null,b=null;
    if(this.p.length){a=new T.BufferGeometry();a.setAttribute('position',f(this.p));a.setAttribute('normal',f(this.n));a.setAttribute('sn',f(this.s));a.setAttribute('color',f(this.c));a.setAttribute('mt',new T.Float32BufferAttribute(this.t,1));{const n=this.p.length/3,w=new Float32Array(n*2);for(let i=0;i<n;i++){const d=1-(this.n[i*3]*this.s[i*3]+this.n[i*3+1]*this.s[i*3+1]+this.n[i*3+2]*this.s[i*3+2]);w[i*2]=1;w[i*2+1]=.38*smooth(.02,.1,d)*(1-smooth(.3,.45,d))}a.setAttribute('aw',new T.Float32BufferAttribute(w,2))}a.computeBoundingSphere()}
    if(this.gp.length){b=new T.BufferGeometry();b.setAttribute('position',f(this.gp));b.setAttribute('color',f(this.gc))}
    return{a,b}}
  mesh(line=inkM,shadow=true,mat=toon){return inst(this.geo(),line,shadow,mat)}
}
export function inst({a,b},line=inkM,shadow=true,mat=toon){const o=new T.Group();
  if(a){const m=new T.Mesh(a,mat);m.castShadow=shadow;m.receiveShadow=true;o.add(m);o.body=m;if(line){const l=new T.Mesh(a,line);l.raycast=()=>{};o.add(l)}}
  if(b)o.add(new T.Mesh(b,glow));return o}
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
