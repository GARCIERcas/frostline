
uniform sampler2D paneSeals;
const int wind=${paneIDs.windshield},backlight=${paneIDs.backlight};
const int doors=${paneIDs.frontDoors},aftDoors=${paneIDs.rearDoors};
// Gradients of smooth quadratic fits to the original curved panes. The
// packed vertex normals have visible steps and are bent at the door seals.
vec3 paneNormalAt(vec3 p,int id){
 float h=p.y-1.11,x2=p.x*p.x;
 if(id==wind)return normalize(vec3(
   p.x*(.60326+.62468*h-.25764*x2),1.9819+.5015*h+.31234*x2,-1.));
 if(id==backlight){
   h-=.03;
   return normalize(vec3(
     p.x*(.61076-.05502*h+1.00272*x2),2.50897+.77862*h-.02751*x2,1.));
 }
 if(id==doors){
   float z=p.z+.25;
   return normalize(vec3(sign(p.x),.49092+.26452*h-.06422*z,
                          -.01252+.09846*z-.06422*h));
 }
 float z=p.z-.8;
 return normalize(vec3(sign(p.x),.51675+.26774*h+.0531*z,
                        .0234+.05644*z+.0531*h));
}
vec2 windUV(vec3 p){return vec2(p.x,(p.y-.938)*2.258);}
float rimDistance(vec3 p,int id){
 float x=abs(p.x);
 if(id==wind){
   float y=windUV(p).y;
   float top=.774-.175*x*x-y;
   float jamb=.698-.181*y-x;
   float corner=min(top,jamb)-.012*(1.-smoothstep(.0,.043,abs(top-jamb)));
   return min(corner,y-.026);
 }
 if(id==backlight){
   return min(1.896-.31*x*x-p.z,min(.572-x-.044*smoothstep(1.04,1.257,p.y),
              p.z-1.353+.14*x*x));
 }
 vec2 uv=(p.zy-vec2(-.84,.88))/vec2(2.24,.96);
 uv.y+=step(0.,p.x)*.5;
 return .204*texture2D(paneSeals,uv).r;
}
// Dielectric glass, n=1.52. Integrate both polarisations, then account for
// light returned from the second face and absorption along the refracted ray.
void laminate(int id,vec3 p,float mu,float rim,out vec3 passRGB,out float first,out vec3 second){
 const float eta=1.52;
 float ct=sqrt(1.-(1.-mu*mu)/(eta*eta));
 float rs=(mu-eta*ct)/(mu+eta*ct),rp=(eta*mu-ct)/(eta*mu+ct);
 first=.5*(rs*rs+rp*rp);
 // Neutral smoke film on the rear doors and backlight only. The front
 // glass shows the soft green edge of laminated, low-iron glazing.
 vec3 density=id==wind?vec3(.107,.048,.066):vec3(.159,.085,.101);
 if(id==aftDoors||id==backlight)density=vec3(2.46,2.38,2.35);
 if(id==wind){
   float top=.774-.175*p.x*p.x-windUV(p).y;
   float band=1.-smoothstep(-.012,.154,top);
   density+=vec3(.68,.405,.313)*band*band;
 }
 density+=vec3(.57,.33,.31)*(1.-smoothstep(.0,.017,rim));
 vec3 absorb=exp(-density/ct);
 passRGB=(1.-first)*(1.-first)*absorb/max(vec3(.001),1.-first*first*absorb*absorb);
 second=passRGB*first*absorb;
}
float ceramic(int id,vec3 p,float rim){
 if(id!=wind&&id!=backlight)return 0.;
 vec2 st=id==wind?windUV(p):vec2(p.x,p.z+.22*p.x*p.x);
 // Black frit fades into a staggered dot matrix. Integrate dot area
 // beyond the pixel limit to avoid shimmer in the chase camera.
 float px=max(fwidth(st.x),fwidth(st.y));
 float pitch=.0041;
 vec2 grid=st/pitch;
 grid.x+=.5*mod(floor(grid.y),2.);
 float radius=.432*(1.-smoothstep(.0,.024,rim));
 float width=clamp(.46*px/pitch,.046,.42);
 float dots=1.-smoothstep(radius-width,radius+width,length(fract(grid)-.5));
 float screen=mix(dots,3.141593*radius*radius,smoothstep(.22,.67,px/pitch));
 float ink=1.-smoothstep(-.001-.42*px,.0008+.42*px,rim);
 return max(ink,screen*smoothstep(.0,.13,radius));
}
float heater(vec3 p,float rim){
 // Conductors follow the crown of the rear glass. Preserve subpixel width.
 float y=(p.z-1.395+.198*p.x*p.x)/.0412;
 float footprint=max(.012,fwidth(y));
 float strip=1.-smoothstep(.0,.014+.52*footprint,abs(fract(y+.5)-.5));
 float wire=strip*min(1.,.026/footprint);
 float feed=1.-smoothstep(.0012,.003+fwidth(p.x),abs(abs(p.x)-.501-.044*(p.z-1.36)));
 return max(wire,feed*.87)*smoothstep(.006,.026,rim);
}
