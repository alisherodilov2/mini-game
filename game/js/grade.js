// Cinematic grade: runs on the linear HDR image after bloom, before tone mapping.
// Contrast around middle grey, gentle saturation, warm highlights and cool shadows,
// a soft vignette, a little lens fringe at the edges and fine film grain.
export const GRADE={
  uniforms:{tDiffuse:{value:null},time:{value:0},contrast:{value:1.14},sat:{value:1.12},vig:{value:.32},grain:{value:.035},fringe:{value:.0016},
    warm:{value:[1.04,1.0,.94]},cool:{value:[.94,.99,1.06]},war:{value:0},lift:{value:0}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,contrast,sat,vig,grain,fringe,war,lift;uniform vec3 warm,cool;varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 c=vUv-.5;float r2=dot(c,c);
      // lens fringe grows toward the corners only
      vec2 o=c*r2*fringe*8.;vec3 col=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
      float l=dot(col,vec3(.2126,.7152,.0722));
      // contrast in log space keeps highlights from clipping
      vec3 lg=log2(max(col,vec3(1e-5)));lg=(lg-log2(.18))*contrast+log2(.18);col=exp2(lg);
      // split tone: cool shadows, warm highlights
      float t=smoothstep(.02,.6,l);col*=mix(cool,warm,t);
      // saturation, less in the deep shadows so blacks stay clean
      float l2=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l2),col,mix(sat*.85,sat,smoothstep(.0,.08,l2)));
      // war: a hot, smoky push to orange-red and slightly crushed blacks
      col=mix(col,col*vec3(1.12,.94,.82),war*.5);col=max(col-vec3(.004)*war,0.);
      col+=lift;
      col*=1.-vig*smoothstep(.12,.62,r2*1.6);
      col+=(h(vUv*1024.+fract(time)*61.)-.5)*grain*(.25+sqrt(l2));
      gl_FragColor=vec4(max(col,0.),1.);}`};
