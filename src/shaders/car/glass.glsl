
 uniform samplerCube reflection;
 uniform sampler2D slushMap;
 uniform float snowGain,cabinMist;
 #define mistGrain cloud
 ${environmentGLSL}
 ${rearFinish}
 ${glassEdgeGLSL}
 ${wetGlassGLSL}
 vec3 reflectedWorld(vec3 n,vec3 e,float first,vec3 second,float film,float rim){
  // First reflection from the air interface, second from the inner face
  // with a small lateral shift through the curved laminate.
  vec3 r=reflect(-e,n),ray=probeRay(P,r);
  float rough=.068+.12*film+.033*(1.-smoothstep(.0,.018,rim));
  vec3 sky=environmentLobe(ray,rough);
  vec3 radiance=sky*first;
  if(second.g>.0006){
   vec3 tangent=e-n*dot(n,e);
   vec3 offsetRay=normalize(ray-.0037*tangent);
   radiance+=environmentLobe(offsetRay,rough+.027)*second;
  }
  float gap=skyWindow(P);
  vec3 key=directSky(P,n,gap);
  radiance+=key*keySpecular(n,e,rough,vec3(.0426))*(weatherMode>1.5?.22:.68);
  return radiance*(.77+.23*sat(A));
 }
 void main(){
  bool cabin=cameraMode>3.5;
  if(cabin==gl_FrontFacing)discard;
  int id=int(v.x+.5);
  vec3 localN=paneNormalAt(L,id);
  vec3 n=transpose(mat3(worldToLocal))*localN;
  vec3 e=normalize(cameraPosition-P);
  float rim=rimDistance(L,id);
  float mu=sat(abs(dot(e,n)));
  float first;
  vec3 transmitted,second;
  laminate(id,L,mu,rim,transmitted,first,second);
  float ink=ceramic(id,L,rim);
  bool lateral=id==doors||id==aftDoors;
  vec2 st=lateral?vec2(L.z*sign(L.x),L.y*1.072)+(L.x>0.?vec2(2.42,3.54):vec2(1.37,7.84))
            :id==wind?windUV(L):vec2(L.x,1.96-L.z);
  float glassSnow=sat(snowGain/.63);
  float dry=0.,powder=0.,mist=0.,water=0.;
  float blade=0.,bladeLight=0.;
  if(lateral)powder=doorSnow(st,rim,L.y,cabinMist)*.47;
  if(!cabin&&glassSnow>.001){
   vec2 dirt=runoff(st);
   float residue=.52*dirt.x+.67*dirt.y+.42*waterSpots(st+.246);
   float cold=1.-smoothstep(.008,.142,rim);
   mist=dew(st,rim,id==backlight?.071:.127,cabinMist);
   dry=residue*(.11+.71*cold)*(.32+.68*cabinMist)*glassSnow;
   if(id==wind){
    vec4 arc=wiperFilm(st);
    vec3 buildup=settledSnow(st);
    vec3 crust=texture2D(slushMap,vec2(.5+st.x/1.5,st.y/.875)).rgb;
    float unswept=smoothstep(-.003,.022,arc.x);
    powder=max(buildup.r,crust.r)*.87;
    dry+=glassSnow*(.36*arc.z+.27*arc.w+.23*unswept*residue);
    water=min(1.,crust.b+.38*buildup.g+.23*arc.y);
   }
  }
  if(!cabin&&id==wind&&stroke>=0.){
   float phase=.5-.5*cos(6.283185*stroke/${Cn});
   vec3 left=rubber(st,${Ci[0].x},${Ci[0].tip},${Ci[0].end},phase);
   vec3 right=rubber(st,${Ci[1].x},${Ci[1].tip},${Ci[1].end},phase);
   blade=max(left.x,right.x);bladeLight=max(left.y,right.y);
  }
  vec3 value=vec3(0.);
  if(cabin){
   if(id==backlight){
    mist=dew(st,rim,.072,cabinMist);
    value=skylight*vec3(.0016,.0019,.0021)*(.44+.56*mu);
   }
  }else{
   value=reflectedWorld(n,e,first,second*(1.-.94*ink),dry+.69*mist,rim);
   value+=skylight*(.016*dry+.025*mist+.004*ink+.017*water);
   value*=1.-.14*water;
  }
  float cover=0.;
  if(id==backlight){
   float wire=heater(L,rim);
   value+=skylight*vec3(.039,.017,.007)*wire;
   if(!cabin){
    float x=abs(L.x);
    float stop=(1.-smoothstep(.0044,.0082,abs(L.y-1.237+.009*x)))*(1.-smoothstep(.188,.197,x));
    value+=red*braking*(stop*2.52+.013*exp(-x*7.-abs(L.y-1.237)*31.));
    value=rearPowder(value,n,id,cover);
   }
  }
  if(powder>.0001){
   float mask=powder*(cabin?(id==aftDoors?.18:.61):1.);
   vec3 ice=skylight*(.12+.32*texture2D(cloud,st*.81).r)+.18*diffuseSky(n,skyWindow(P));
   value=mix(value,ice,mask);cover=mix(cover,1.,mask);
  }
  if(blade>0.){
   value=mix(value,skylight*(.007+.045*bladeLight),blade);
   cover=mix(cover,1.,blade);
  }
  gl_FragColor=vec4(value,cover);
 }
