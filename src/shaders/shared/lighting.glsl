
// Dashboard dimmer senses ambient sky only. No headlight or projector term.
float instrumentPower(){
 return .155+.268*smoothstep(.011,.096,skylight.g);
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float a){return a*a;}
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);vec4 a=textureLod(cloud,(i+.5)/256.,0.).rgba;
 return mix(mix(a.x,textureLod(cloud,(i+vec2(1.5,.5))/256.,0.).x,u.x),mix(textureLod(cloud,(i+vec2(.5,1.5))/256.,0.).x,textureLod(cloud,(i+1.5)/256.,0.).x,u.x),u.y);}
float fbm(vec2 p){return noise(p)*.5+noise(p*2.15)*.27+noise(p*4.12)*.15+noise(p*8.15)*.08;}
vec2 local(vec3 p){vec2 d=p.xz-pos.xz;return vec2(dot(d,vec2(-dir.y,dir.x)),dot(d,dir));}
// Cosine-weighted visibility integrated over the upper hemisphere. Only the sky
// is occluded here. Headlight shadows remain tied to the car's own depth camera.
float skyWindow(vec3 p){
 float row=(-p.z+144.)/.75;
 float tile=step(3712.,row);
 vec2 uv=vec2(clamp(p.x/.75+144.5,.5,287.5)+288.*tile,row+1.5-tile*3712.)/vec2(576.,3714.);
 vec4 field=textureLod(skyVolume,uv,0.);
 float h=max(.0,p.y-(25.5*field.a-11.));
 float openSky=mix(field.r,field.g,clamp(h/5.75,0.,1.));
 openSky=mix(openSky,field.b,clamp((h-5.75)/6.75,0.,1.));
 openSky=mix(openSky,1.,smoothstep(12.5,23.,h));
 float cover=smoothstep(.03,.795,openSky);
 return .022+.978*cover*(.46+.54*cover);
}
// Hardware depth comparison filters four neighbouring texels per tap.
// Keep offsets in world metres and independent of the moving camera.
float keyVisibility(vec3 p,float openSky){
 if(canopyScale<=0.)return openSky;
 vec3 q=(canopyVP*vec4(p,1.)).xyz*.5+.5;
 float fade=1.-smoothstep(.36,.485,max(abs(q.x-.5),abs(q.y-.5)));
 if(fade<=.0)return openSky;
 float z=q.z-.00097;
 float radius=max(canopyScale,weatherMode>1.5?.0037:.00205);
 vec2 axis=vec2(.903,.429)*radius;
 float vis=texture(canopyMap,vec3(q.xy,z));
 int samples=detail<.5?4:(detail>1.5?12:8);
 for(int i=0;i<12;i++){
  if(i>=samples)break;
  vec2 stepUV=axis*sqrt((float(i)+.5)/float(samples));
  vis+=texture(canopyMap,vec3(q.xy+stepUV,z-length(stepUV)*.82));
  axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return mix(openSky,vis/float(samples+1),fade);
}

// Sample the shell independently of the larger, world-aligned forest map.
// Receiver offsets are in metres. Only the direct component is shadowed.
float casterDepth(vec2 uv){
 float d=textureLod(vehicleBlocker,uv,0.).x;
 return d<.04?1.:d;
}
float bodyVisibility(vec3 p,vec3 n){
 if(dot(p-pos,p-pos)>35.||skyKey.g<=0.)return 1.;
 float unit=6./float(textureSize(vehicleDepth,0).x);
 float facing=sat(dot(n,keyDir));
 vec3 receiver=p+n*(unit*(1.12-.74*facing));
 vec3 q=(vehicleVP*worldToLocal*vec4(receiver,1.)).xyz*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.498)return 1.;
 float z=q.z-(.0016+unit*.55)/11.;
 float center=casterDepth(q.xy);
 // Sample the blocker neighbourhood first, to grow a penumbra even when
 // the centre tap is just outside the silhouette.
 float nearest=center;
 vec2 search=vec2(max(.0018,unit*.31),0.);
 nearest=min(nearest,min(casterDepth(q.xy+search),casterDepth(q.xy-search)));
 nearest=min(nearest,min(casterDepth(q.xy+search.yx),casterDepth(q.xy-search.yx)));
 float separation=max(0.,(z-nearest)*11.);
 float softness=mix(.021,.055,step(1.5,weatherMode));
 float radius=unit*.91+min(.068,separation*softness);
 vec2 offset=vec2(.864,.503)*(radius/6.);
 int count=detail<.5?4:(detail>1.5?16:10);
 float visible=texture(vehicleDepth,vec3(q.xy,z));
 float slope=min(2.4,sqrt(max(0.,1.-facing*facing))/max(.25,facing));
 for(int i=0;i<16;i++){
  if(i>=count)break;
  float reach=sqrt((float(i)+.5)/float(count));
  float compare=z-min(.007,radius*reach*slope)*.085;
  visible+=texture(vehicleDepth,vec3(q.xy+offset*reach,compare));
  offset=mat2(-.73737,.67549,-.67549,-.73737)*offset;
 }
 return visible/float(count+1);
}
${readingLightGLSL}
// Share the same sky visibility between the road, bodywork and settled snow.
vec3 diffuseSky(vec3 n,float gap){
 float sky=.18+.82*sq(sat(.5+.5*n.y));
 return skylight*sky*mix(.075,1.,gap);
}
vec3 directSky(vec3 p,vec3 n,float gap){
 float visibility=keyVisibility(p+n*.034,gap);
 if(visibility<=.001)return vec3(0.);
 return skyKey*visibility*mix(.57,1.,gap)*bodyVisibility(p,n);
}
vec3 skyIrradiance(vec3 p,vec3 n){
 float gap=skyWindow(p);
 return diffuseSky(n,gap)+directSky(p,n,gap)*sat(dot(n,keyDir));
}
vec3 skyColor(vec3 ray){
 float h=smoothstep(-.045,.52,ray.y);
 float cosine=sat(dot(ray,keyDir));
 float night=1.-step(.5,weatherMode);
 vec3 dome=mix(fog*(1.+.3*night),skylight*(1.55+.42*night),h);
 float veil=pow(cosine,6.)+1.6*pow(cosine,36.);
 float disk=pow(cosine,640.)+1.8*pow(cosine,4700.);
 float cover=mix(1.,.32,step(1.5,weatherMode));
 // The car shades the disk as a directional source with its own shadow test.
 vec3 clouds=dome+skyKey*(.45*veil+1.34*disk*(1.-probe))*cover*(.45+.55*h)+skylight*sq(h)*(1.57+3.68*night)*cover;
 return mix(fog,clouds,smoothstep(.04,.44,ray.y));
}
${Sy}
${Ey}
// The light's spectrum is applied once. Snow density and the surface orientation
// change returned energy, not its colour. Direct light and the first bounce agree.
vec3 snowLamp(float power){return white*power;}
// Light reflected off the headlight footprints can reach the nose and the
// forward-facing edges of the wings. The bonnet screens the roof and doors.
float vehicleReturn(vec3 p,vec3 n){
 vec2 a=local(p);
 float nose=smoothstep(1.58,2.4,a.y);
 float side=smoothstep(.71,.95,abs(a.x))*smoothstep(-1.6,1.96,a.y);
 float reach=max(nose,.43*side);
 return reach*snowReturn(p,n);
}
vec3 snowFill(vec3 p){
 if(lit<.01)return vec3(0.);
 vec3 a=lightSpace(p);
 float lateral=abs(a.x)/(2.9+.32*max(.0,a.z));
 float footprint=(1.-smoothstep(.41,1.89,lateral))*smoothstep(-.45,4.,a.z);
 float bounceY=(1.-smoothstep(.1,6.7,a.y))*smoothstep(-1.,.75,a.y);
 // The return from the illuminated snow is local to the road and lower limbs.
 float pickup=1.-smoothstep(1.45,7.6,a.y);
 float rebound=footprint*(.0011+.0017*bounceY)/(1.+.00254*a.z*a.z);
 return snowLamp(lightPower*lit*rebound*pickup);
}
vec3 tail(vec3 p){
 vec2 a=local(p);float y=p.y-pos.y-.812-phead*a.y-beamRoll*a.x;
 vec3 q=vec3(abs(a.x)-.654,y,a.y+2.336);
 float l=smoothstep(-.53,.39,-q.z);
 float ds=dot(q,q);
 float radiant=(1.-smoothstep(.08,.72,q.z))*(.14+.86*l)*(.15+1.05*l);
 float spread=1./(1.+ds*ds*.94);
 float narrow=exp2(-1.65*q.x*q.x-1.42*sq(q.y+.47)-.89*sq(q.z+.35));
 float ret=spread*.51+narrow*.15+.065/(.45+ds);
 return radiant*(red*(.29*lit+.67*braking)*ret+vec3(.42,.43,.45)*reverseLamp*spread);
}

// Dense firs absorb most of the sky and snow bounce. Direct headlamp
// energy and the nearby red spill stay independent of this attenuation.
float forestFill(){
 return weatherMode<.5?.015:(weatherMode<1.5?.106:.152);
}
// Short taps on the same canopy map keep the snow on exposed boughs
// moonlit, preserving the deep occlusion of the lower limbs.
vec3 forestKey(vec3 p,vec3 n,float height){
 float falloff=1.-smoothstep(15.,37.,distance(p,pos));
 float cosine=sat(dot(n,keyDir)*.78+.22);
 if(cosine<=0.||falloff<=0.||probe>.5)return vec3(0.);
 float gap=skyWindow(p);
 float visibility=gap;
 if(canopyScale>0.){
  vec3 q=(canopyVP*vec4(p,1.)).xyz*.5+.5;
  float weight=1.-smoothstep(.365,.48,max(abs(q.x-.5),abs(q.y-.5)));
  vec2 d=vec2(1.37,.78)*canopyScale;
  vec2 r=vec2(-d.y,d.x);
  float z=q.z-.00189;
  float light=texture(canopyMap,vec3(q.xy-d,z))+texture(canopyMap,vec3(q.xy+d,z))
             +texture(canopyMap,vec3(q.xy-r,z))+texture(canopyMap,vec3(q.xy+r,z));
  visibility=mix(gap,light*.25,weight);
 }
 return skyKey*(weatherMode<.5?.17:1.)*falloff*visibility*cosine*(.08+.19*gap)*(.45+.55*smoothstep(.03,2.,height));
}
float forestBounce(vec3 p,float power){
 return .008+.32*smoothstep(.0008,.021,power);
}
vec3 forestMist(vec3 c,float d,float edge){
 float optical=(.0039*d+.000107*d*d)*fogDensity;
 float extinction=1.-exp(-optical);
 float scatter=weatherMode<.5?.27:mix(.086,1.,smoothstep(20.,69.,d));
 return mix(mix(c,fog*scatter,extinction),fog,edge);
}
vec3 mistAt(vec3 c,vec3 p){
 float d=distance(p,cameraPosition);
 float f=d*(.0049+max(0.,(pos.y+2.-p.y)*.00042))+.000139*d*d;
 return mix(c,fog,1.-exp(-f*fogDensity));
}
vec3 mist(vec3 c){return mistAt(c,P);}
