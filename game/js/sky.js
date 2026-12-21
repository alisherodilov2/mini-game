// Paints one large storm-sunset sky, then uses it as backdrop, reflection and ambient light.
import * as T from 'three';
import {SUN,AIR,shared,SKYT} from './kit.js';
export function makeSky(R,scene){let env0=null;
  let rt=null;const mkRT=()=>new T.WebGLRenderTarget(2048,1024,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,depthBuffer:false});
  const m=new T.ShaderMaterial({uniforms:{sunD:shared.sunD,fogD:shared.fogD,under:{value:0},time:shared.time,hzA:shared.hzA,hzB:shared.hzB,sunC:shared.sunC,mid:{value:new T.Vector3()},top:{value:new T.Vector3()},glo:{value:new T.Vector3()},lit:{value:new T.Vector3()},dk:{value:new T.Vector3()},cover:{value:0},star:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform vec3 mid,top,glo,lit,dk;uniform float cover,star;${AIR}
   float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   float fb(vec2 p){float a=.5,s=0.;mat2 r=mat2(.8,.6,-.6,.8);for(int i=0;i<8;i++){s+=a*n(p);p=r*p*2.03+3.1;a*=.5;}return s;}
   float dens(vec2 p){vec2 w=vec2(fb(p*.7+3.),fb(p*.7+9.));float f=fb(p*1.1+w*1.5);return smoothstep(.42-cover,.86-cover*1.2,f);}
   void main(){float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415927;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));vec3 hz=haze(d);float y=max(d.y,0.),sd=max(dot(d,sunD),0.);
    vec3 c=mix(hz,mid,smoothstep(0.,.32,y));c=mix(c,top,smoothstep(.25,.95,y));c+=glo*(pow(sd,7.)*.35+pow(sd,60.)*1.2+pow(sd,900.)*14.);
    if(star>0.&&d.y>0.){vec2 g=vec2(a*210.,b*210.);vec2 i=floor(g);float r=h(i);c+=vec3(.8,.9,1.)*star*step(.991,r)*smoothstep(.3,.0,length(fract(g)-.5))*(.4+r)*1.4;c+=vec3(.9,.95,1.)*6.*smoothstep(.9994,.9997,dot(d,sunD));}
    if(d.y>.004){vec2 p=d.xz/(d.y+.13)*.95+vec2(4.,1.);float k=dens(p),l=0.;vec2 s=normalize(sunD.xz)*.09;for(int i=1;i<6;i++)l+=dens(p+s*float(i));float li=exp(-l*.95);
      vec3 cl=mix(dk,lit*(.42+1.5*pow(sd,2.5)),li*.8);cl+=glo*1.4*pow(sd,18.)*(1.-k)*2.;cl=mix(cl,hz,1.-smoothstep(.0,.2,d.y));c=mix(c,cl,k*smoothstep(.0,.06,d.y)*.96);
      float w=smoothstep(.5,.8,fb(vec2(d.x*2.,d.z*7.)/(d.y+.3)*.8));c=mix(c,lit*.62*(.3+pow(sd,2.)),w*.22*smoothstep(.05,.25,d.y)*(1.-k));}
    if(d.y<0.)c=mix(hz,hz*.3,smoothstep(0.,-.22,d.y));gl_FragColor=vec4(c,1.);}`,depthTest:false,depthWrite:false});
  const q=new T.Mesh(new T.PlaneGeometry(2,2),m),s=new T.Scene();q.frustumCulled=false;s.add(q);const pm=new T.PMREMGenerator(R),out={tex:null,env:null,mood:null};
  out.set=M=>{if(out.mood==M)return;out.mood=M;const u=m.uniforms;SUN.set(...M.sun).normalize();u.hzA.value.set(...M.a);u.hzB.value.set(...M.b);u.mid.value.set(...M.mid);u.top.value.set(...M.top);u.glo.value.set(...M.glow);u.lit.value.set(...M.lit);u.dk.value.set(...M.dk);u.cover.value=M.cover;u.star.value=M.star;const c=new T.Color(M.col);shared.sunC.value.set(c.r,c.g,c.b).multiplyScalar(M.pow*.42);
    rt?.dispose();rt=mkRT();rt.texture.mapping=T.EquirectangularReflectionMapping;SKYT.value=rt.texture;out.tex=rt.texture;const t=R.toneMapping;R.toneMapping=T.NoToneMapping;R.setRenderTarget(rt);R.render(s,new T.Camera());R.setRenderTarget(null);R.toneMapping=t;env0?.dispose();env0=pm.fromEquirectangular(rt.texture);out.env=env0.texture;scene.background=rt.texture;scene.environment=out.env};return out}
