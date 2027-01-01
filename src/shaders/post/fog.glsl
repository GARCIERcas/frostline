
 uniform mat4 inverseView;
 uniform vec4 corridor[69];
 uniform float offsetS;
 float aboveSnow(vec3 p){
  float t=clamp((-p.z-offsetS)*.5,0.,67.999);
  int k=int(floor(t));
  vec4 path=mix(corridor[k],corridor[k+1],fract(t));
  float u=(p.x-path.x)*path.z;
  float track=path.y+path.w*u-.0125*min(3.2,abs(u))-.009;
  return p.y-track-.69*smoothstep(3.9,5.47,abs(u));
 }
 void main(){
  float z=texture2D(zbuf,vUV).r;
  vec4 ph=inverseView*vec4(vUV*2.-1.,z*2.-1.,1.);
  vec3 ray=ph.xyz/ph.w-eyePos;
  float dis=min(65.,length(ray));
  ray=normalize(ray);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float sum=0.;
  float optical=flakeSpeed;
  float scatter=0.,obscure=0.;
  float moonScatter=0.;
  float moonCos=sat(dot(ray,keyDir));
  float phaseSky=.45+.94*pow(moonCos,6.)+2.69*pow(moonCos,32.);
  for(int j=0;j<13;j++){
   float t=(float(j)+.27+.54*jitter)/13.;
   float dl=dis*t*(.57+.43*t);
   vec3 p=eyePos+ray*dl;
   vec3 a=lightSpace(p);
   float w=dis*(.57+.86*t)/13.;
   // Volumetric sky light terminates at the scene depth. Trace only the
   // nearby canopy, where individual pools of light can be resolved.
   if(weatherMode>.5&&dl>.96&&dl<27.&&canopyScale>0.){
    vec3 q=(canopyVP*vec4(p,1.)).xyz*.5+.5;
    float inside=1.-smoothstep(.38,.48,max(abs(q.x-.5),abs(q.y-.5)));
    float openRay=texture(canopyMap,vec3(q.xy,q.z-.0004));
    moonScatter+=w*openRay*inside*(1.-smoothstep(15.,27.,dl));
   }
   if(lit<.5||a.z<0.||abs(a.y)>.41*a.z+.96||abs(a.x)>.953*a.z+1.)continue;
   float inten=scatterLamps(p);
   // Density is anchored to x/z. Vertical phase follows the falling flakes.
   // No windblown veil or lateral advection across the ground.
   float y=aboveSnow(p);
   float n=textureLod(drifts,p.xz*.047,1.).r;
   float haze=max(.105,.27+1.08*n)*mix(.21,1.14,1.-smoothstep(-.68,1.25,a.y));
   float plane=p.y+tm*1.07;
   float shaft=textureLod(cloud,vec2(p.x*.27+p.z*.144,plane*.68)/256.,0.).g;
   float density=storm*(.52+.64*shaft);
   float lo=(1.-smoothstep(.0,.68,y))*smoothstep(-.145,.052,y);
   float veil=w*lo*density*(1.-smoothstep(20.,40.,dl));
   scatter+=inten*veil;
   obscure+=veil;
   // Snow suspended high above the road receives much less reflected light.
   float above=mix(.16,1.,1.-smoothstep(.72,4.35,y));
   sum+=w*inten*(haze+.721*density)*above;
  }
  float a=1.-exp(-dis*(.0001+optical*.00037+storm*.00865)-.041*obscure);
  float phase=sat(dot(ray,carFwd)*-1.);
  float forwardScatter=1.+6.*phase*phase*phase*phase;
  vec3 airlight=skyKey*step(.5,weatherMode)*phaseSky*moonScatter*(.0011+.0017*storm+.0026*step(1.5,weatherMode));
  vec3 shafts=snowLamp((sum*(.000115+.000348*optical)+scatter*.0185)*forwardScatter);
  gl_FragColor=vec4(shafts+airlight,a*lit);
 }