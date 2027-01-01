
varying vec3 carPoint,paneNormal;
uniform vec3 eyeCar;
uniform sampler2D navReflection,dialReflection,windowField;
uniform float cabinLamp;
${readingLightGLSL}
uniform vec2 viewport;
uniform float water,inside,eyeX,clockTime,ev,lit,sky,drift,airSpeed,snowGain;
uniform vec3 lampTint,skyLightTint;
uniform sampler2D hdr,zbuf,glowTex,sealTex,mistGrain;
uniform float cabinMist;
${glassEdgeGLSL}
// Intersect mirrored sight lines with the actual illuminated surfaces.
// A defocused, dim secondary image follows the head, not the screen.
vec3 panelReturn(vec3 ray,float light){
 vec3 deltaNav=carPoint-vec3(.009,.886,-.678);
 vec3 facing=vec3(-.095,.36,.932);
 float facingRay=dot(ray,facing);
 if(facingRay>=-.08)return vec3(0.);
 vec3 hit=deltaNav-ray*(dot(deltaNav,facing)/facingRay);
 vec2 navUV=vec2(dot(hit,vec3(.995,0.,.1))/.258,dot(hit,vec3(.035,.93,-.36))/.118);
 vec3 litPanel=vec3(0.);
 float outside=max(abs(navUV.x),abs(navUV.y));
 if(outside<.55){
   vec3 screen=textureLod(navReflection,clamp(navUV+.5,vec2(.01),vec2(.99)),3.48).rgb;
   litPanel=screen*(1.-smoothstep(.46,.55,outside))*.074;
 }
 vec3 deltaDial=carPoint-vec3(-.403,.822,-.677);
 vec3 face=vec3(0.,.31,.951);
 vec3 dial=deltaDial-ray*(dot(deltaDial,face)/min(-.06,dot(ray,face)));
 vec2 dialUV=vec2(dial.x/.18,dot(dial,vec3(0.,.951,-.31))/.0234);
 if(max(abs(dialUV.x),abs(dialUV.y))<.5)
   litPanel+=textureLod(dialReflection,dialUV+.5,3.24).rgb*.09;
 float arch=length((dial.xy-vec2(0.,.045))*vec2(5.2,10.6));
 litPanel+=vec3(.013,.005,.002)*exp(-arch*arch*1.74);
 return litPanel*(.16+.84*light);
}
float sealDistance(float side){
 vec2 pane=(carPoint.zy-vec2(-.84,.88))/vec2(2.24,.96);
 pane.y+=step(.0,side)*.5;
 return .204*texture2D(sealTex,pane).r;
}
float doorHaze(vec2 st,float seal,float clearMirror){
 if(cabinMist<.001||inside<.5)return 0.;
 float high=smoothstep(1.11,1.29,carPoint.y);
 float lower=1.-smoothstep(.944,1.035,carPoint.y);
 float reach=.117+.043*high+.028*lower;
 float mist=dew(st,seal,reach,cabinMist);
 float ice=frozenEdge(st,seal,cabinMist);
 return min(.43,(.34*mist+.35*ice)*mix(.13,1.,clearMirror));
}
vec3 beadRand(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.xxy+a.yzz)*a.zyx);
}
// xy = surface slope, z = coverage, w = height
vec4 waterCap(vec2 p,float px){
 float d=dot(p,p);
 float margin=clamp(px,.13,.98);
 float mask=1.-smoothstep(.72-margin,1.+margin,d);
 float h=sqrt(max(0.,1.-d));
 return vec4(p*mask,mask,h);
}
vec4 beads(vec2 st,float spacing,float px,float amount){
 vec2 cell=floor(st/spacing);
 vec3 seed=beadRand(cell+vec2(spacing*92.,211.671));
 vec2 p=fract(st/spacing)-.5-(seed.xy-.5)*.564;
 float r=.029+.058*seed.z*seed.z;
 p.y*=.82+.13*seed.x;
 p.x+=.103*p.y*(seed.y-.4);
 p/=r;
 return waterCap(p,px/(spacing*r))*smoothstep(.07,.175,spacing*r/px)*
  smoothstep(.83-amount*.49,1.01-amount*.43,fract(dot(seed,vec3(3.92,12.41,7.237))));
}
vec4 runningBeads(vec2 st,float px,float amount,float columnWidth){
 float lane=floor(st.x/columnWidth);
 vec3 seed=beadRand(vec2(lane,columnWidth*172.1));
 float y=st.y;
 float path=(lane+.5+.52*(seed.x-.5))*columnWidth;
 path+=.0013*sin(y*66.+seed.z*37.)+.00064*cos(y*149.+seed.y*532.);
 float x=st.x-path;
 float gap=.153+seed.y*.231;
 float phase=clockTime*(.0075+.019*seed.x)+seed.y*2.9;
 float advance=phase+.0028*sin(185.*phase+seed.z*6.)+.00071*sin(552.*phase+seed.y*37.);
 float z=(fract((y+advance)/gap+.36)-.36)*gap;
 // Shear acts on beads above the pinning threshold. The small drops
 // stay put. Water draining in a parked car runs down the glass.
 float lean=sign(carPoint.x)*airSpeed*.64;
 x+=lean*clamp(z,-.003,.016);
 float size=(.00074+.00112*seed.z)*(1.+.26*inside);
 vec2 p=vec2(x,z)/size;
 p.x*=1.+.21*smoothstep(-.4,.84,p.y);
 p.y*=.68;
 vec4 cap=waterCap(p,px/size);
 float neck=.59+.21*sin(y*280.+seed.x*59.)+.17*cos(y*161.+seed.z*39.);
 float r=max(.00013,neck*size*(.72-.61*smoothstep(.002,.052,z)));
 float trail=smoothstep(.0,.0028,z)*(1.-smoothstep(.006,.052,z));
 float f=(1.-smoothstep(.0,r+px,abs(x)))*trail*min(1.,1.4*r/px);
 vec4 ribbon=vec4(clamp(x/r,-1.,1.)*.74*f,.04*f,.64*f,f*.57);
 return (cap+ribbon)*smoothstep(.11,.51,size/px)*smoothstep(.44-amount*.37,.6-amount*.31,seed.z);
}
uniform float autoExposure,environmentMode;
uniform sampler2D evHistory;
float eyeGain(){
 // Black night keeps the user's exposure even when the headlamps go out.
 if(environmentMode<.5)return 1.;
 return autoExposure>.5?clamp(exp2(texelFetch(evHistory,ivec2(0),0).r),1.,1.43):1.16;
}
vec3 tonemap(vec3 x){
 // Shape the shoulder by peak intensity to retain the hue of lights.
 // A gentle toe exposes detail in dark leather without a grey black level.
 x=max(x,0.);
 float peak=max(x.r,max(x.g,x.b));
 if(environmentMode<.5){
  float roll=max(0.,peak-.5);
  float grey=min(peak,.5)+roll/(1.+2.*roll);
  vec3 dark=x*(grey/max(.00001,peak));
  return mix(dark,vec3(grey),.18*max(0.,1.-1./(1.+roll*.17)));
 }
 float toe=1.+.42/(1.+31.*peak);
 float q=peak*toe*1.12;
 float m=q/(1.+q);
 vec3 y=x*(toe*1.12/(1.+q));
 return mix(y,vec3(m),.30*smoothstep(1.15,9.,q));
}

vec3 glassTone(vec3 c){
 return max(vec3(0.),pow(tonemap(c*eyeGain()),vec3(.4545))-.008);
}
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 float side=sign(carPoint.x);
 vec2 st=vec2(carPoint.z*side,carPoint.y*1.072);
 float px=clamp(max(length(dFdx(st)),length(dFdy(st))),.00016,.024);
 if(inside<.5&&side*eyeX<.735)discard;
 float sceneDepth=texture2D(zbuf,uv).r;
 if(sceneDepth<gl_FragCoord.z-.00048)discard;
 st+=side>0.?vec2(2.42,3.54):vec2(1.37,7.84);
 vec4 drops=vec4(0.);
 if(water>.001){
   drops=beads(st,.013,px,water);
 drops+=beads(st+vec2(1.3,1.41),.024,px,water*.81)*.79;
 drops+=beads(st+vec2(.57,.84),.0056,px,water*.77)*.51;
 drops+=runningBeads(st-vec2(side*drift,0.),px,water,.042);
 drops+=runningBeads(st+vec2(.17-side*drift*.63,1.88),px,water*.78,.081);
 }
 float coverage=min(1.,drops.z)*min(1.,water*1.33);
 float seal=sealDistance(side);
 float clearMirror=smoothstep(.058,.29,length((carPoint.zy-vec2(-.511,1.004))*vec2(.86,1.31)));
 float mist=doorHaze(st,seal,clearMirror);
 float filmEdges=0.;
 if(inside>.5&&snowGain>.001){
   float lower=1.-smoothstep(.936,1.089,carPoint.y);
   float upper=smoothstep(1.14,1.298,carPoint.y);
   float strength=clamp(snowGain/.63,0.,1.16)*(.31+.69*cabinMist)*(.11+.89*clearMirror);
   strength*=.124+.74*lower+.49*upper+.41*(1.-smoothstep(.02,.107,seal));
   if(strength>.002){
     vec2 traces=runoff(st);
     float salts=waterSpots(st);
     filmEdges=strength*(traces.y+.31*salts);
     mist=min(.51,mist+strength*(.082*traces.x+.038*traces.y+.036*salts));
   }
 }
 if(coverage+mist+filmEdges<.003)discard;
 vec2 slope=clamp(drops.xy,vec2(-1.),vec2(1.));
 float edge=length(slope);
 float h=min(1.,drops.w);
 vec2 bend=slope*vec2(.0054,.0106)*(.52+.48*inside);
 vec2 refUV=clamp(uv+bend,vec2(.001),vec2(.999));
 vec2 vignette=refUV*2.-1.;
 vec3 back=texture2D(hdr,refUV).rgb+texture2D(glowTex,refUV).rgb*.185;
 vec3 through=glassTone(back*(max(.42,1.-.235*dot(vignette,vignette))*ev));
 int door=side>0.?3:2;
 vec3 trees=texelFetch(windowField,ivec2(door,0),0).rgb;
 vec3 snow=texelFetch(windowField,ivec2(door,2),0).rgb;
 vec3 bank=texelFetch(windowField,ivec2(door,1),0).rgb;
 float sweep=(1.-smoothstep(-.42,.51,carPoint.z))*lit;
 vec3 localSky=.33*skyLightTint+1.28*trees*trees+1.08*snow*snow;
 float daylight=smoothstep(.004,.045,localSky.g);
 vec3 lighting=localSky*(1.17+4.41*daylight)+.93*bank*bank*sweep;
 float light=clamp(sqrt(lighting.g*ev),0.,1.);
 vec3 tint=clamp(sqrt(lighting/max(.0001,lighting.g)),.52,1.31);
 float pickedUp=dot(through,vec3(.21,.7,.09));
 float glint=smoothstep(.29,.83,-slope.y+.38*side*slope.x)*smoothstep(.09,.4,h+.13);
 float rim=smoothstep(.4,.96,edge);
 float high=exp(-92.*dot(slope-vec2(.22,-.41),slope-vec2(.22,-.41)));
 vec3 reflected=tint*light*(.028*h+.038*rim+(.21+.21*pickedUp)*glint+.163*high);
 // The lower meniscus catches a narrow strip of light from the snow.
 float lowerLip=smoothstep(.15,.64,-slope.y)*smoothstep(.0,.68,h);
 reflected+=inside*light*(.084*lowerLip+.039*rim)*mix(tint,vec3(.69,.85,.96),.55);
 vec3 film=through*(.71+.235*h-.22*rim)+reflected;
 float dropAlpha=coverage*mix(.48,.856,inside);
 float alpha=dropAlpha*(1.-mist)+mist;
 vec3 diffuse=vec3(0.);
 if(mist>.002){
   vec2 stepPx=vec2(2.75,2.1)/viewport;
   vec3 fogged=(texture2D(hdr,uv+stepPx).rgb+texture2D(hdr,uv-stepPx).rgb+
       texture2D(hdr,uv+stepPx*vec2(-1.,1.)).rgb+texture2D(hdr,uv+stepPx*vec2(1.,-1.)).rgb)*.25;
   diffuse=glassTone(fogged*ev)*.74+vec3(.86,.917,.98)*(.006+.204*light+.029*daylight);
   diffuse+=.042*sqrt(max(vec3(.0),texture2D(glowTex,uv).rgb));
 }
 vec3 layer=film*dropAlpha*(1.-mist)+diffuse*mist;
 if(inside>.5){
   vec3 eyeRay=normalize(carPoint-eyeCar);
   vec3 normal=normalize(vec3(side,clamp(paneNormal.y,.33,.57),clamp(paneNormal.z,-.086,.092)));
   float mu=clamp(abs(dot(eyeRay,normal)),0.,1.);
   float fresnel=.042+.958*pow(1.-mu,5.);
   vec3 bounced=reflect(eyeRay,normal);
   float horizon=1.-smoothstep(.025,.48,abs(bounced.y+.25));
   vec3 soft=vec3(.008,.012,.017)*(.28+.72*horizon)*light;
   vec3 ghost=panelReturn(bounced,.15+.04*daylight);
   if(cabinLamp>0.){
     // Two faint images of the lenses only at their reflection angles.
     for(int i=0;i<2;i++){
       vec3 delta=readingLens(i==0?-1.:1.)-carPoint;
       vec3 miss=delta-bounced*max(0.,dot(delta,bounced));
       ghost+=cabinLamp*vec3(1.,.73,.49)*(.14*exp(-1250.*dot(miss,miss)));
     }
   }
   layer+=mix(tint,vec3(.72,.86,1.),.61)*light*filmEdges*.018;
   float baseLayer=1.-alpha;
   layer+=baseLayer*(soft+ghost)*(.83+1.5*fresnel);
   alpha+=baseLayer*.013;
 }
 gl_FragColor=vec4(layer/max(.0001,alpha),alpha);
}
