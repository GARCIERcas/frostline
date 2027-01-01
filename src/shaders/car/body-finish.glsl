// Salt spray fans out behind the tyres. Powder adheres at the arch lips,
// lower grille, rocker panels, mirror caps, cowl and roof edges. Wheel
// contamination uses the rotating mesh coordinates rather than body space.
vec3 winterBody(vec3 clean,vec3 n,int part,out float surface){
 surface=0.;
 bool rubber=part==32;
 bool alloy=part==33||part==34||part==35||part==37;
 bool wheel=alloy||rubber;
 bool paint=part==1||part==48;
 bool lens=part==61;
 bool trim=part==0||part==4||part==20||part==23||part==26||part==44;
 if(!wheel&&!paint&&!trim&&!lens)return clean;
 float x=abs(L.x),h=L.y,z=L.z;
 if(!wheel&&(z>2.34||(x<.71&&z>-.82&&h<1.13)))return clean;
 float archDistance=min(length(vec2(z+1.558,h-.346)),length(vec2(z-1.406,h-.346)));
 float arch=(1.-smoothstep(.365,.515,archDistance))*smoothstep(.69,.86,x);
 float lead=smoothstep(2.07,2.48,-z+.33*x*x);
 float flank=smoothstep(.71,.91,x);
 float shoulder=smoothstep(.56,.82,h);
 float scatter=0.,dirt=0.,baseSnow=0.;
 vec2 f=vec2(z+.27*L.x,h);
 if(wheel){
  f=L.yz+.29*L.x;
 }else if(z<-1.02&&x<.87){
  f=vec2(L.x,h*.96+.74*z);
 }else if(h>1.15){
  f=L.xz+L.y*vec2(.13,.74);
 }
 vec2 curl=texture2D(cloud,f*.049).rg-.5;
 vec2 clumps=f+curl*.017;
 float broad=texture2D(drifts,clumps*1.35).r-.56;
 float clod=texture2D(drifts,clumps*3.84).r-.56;
 float fleck=texture2D(drifts,f*12.3).r-.56;
 vec3 grains=texture2D(cloud,f*.78).rgb-.5;
 float torn=.77*broad+.73*clod+.57*fleck+.28*grains.g+.105*grains.b;
 float streak=texture2D(drifts,vec2(f.x*.65+f.y*.51,f.y*6.4)).r-.56;
 if(wheel){
  float radius=length(L.yz);
  float exposed=smoothstep(.038,.144,-L.x);
  float ring=exp(-sq((radius-.274)*59.));
  float wall=exp(-sq((radius-.315)*76.));
  float tread=smoothstep(.325,.344,radius);
  float groove=texture2D(rutsAO,vec2(L.x*5.,atan(h,z)*.51)).r;
  dirt=exposed*(.36+.4*ring+.15*wall)+tread*.37;
  scatter=rubber?.17*exposed+.24*wall+.44*ring+tread*(.38+.71*(1.-groove)):.115*exposed+.44*ring;
  baseSnow=ring*.071+tread*.124;
 }else{
  float sill=(1.-smoothstep(.175,.357,h+streak*.24))*flank;
  float sprayHeight=.39+.155*smoothstep(-1.04,.81,z);
  float spray=(1.-smoothstep(.19,sprayHeight+.19,h-.15*streak-.22*curl.x))*flank;
  float aft=smoothstep(-1.29,-1.06,z)*(1.-smoothstep(-1.,.165,z));
  float back=exp(-sq((z-1.81)*4.7));
  float fan=flank*(aft+.87*back)*(1.-smoothstep(.19,.62,h-.13*curl.g));
  float lip=(1.-smoothstep(.358,.411,archDistance))*smoothstep(.72,.848,x);
  dirt=sat(.71*spray+.75*fan+.82*sill+.61*arch+.45*lead);
  scatter=.79*sill+.88*arch+.41*fan+.26*spray+.15*flank*(1.-shoulder);
  baseSnow=.36*lip+.23*sill;
  // Heavier build-up on the splitter and around the openings, with patches
  // of uncovered grille. Keep the projector cores clear.
  float scoop=1.-smoothstep(.18,.445,h+.18*streak);
  float grille=1.-smoothstep(.37,.43,x);
  float rim=exp(-sq((h-.429)*18.))+.77*exp(-sq((h-.502)*38.));
  float edge=smoothstep(.64,.852,x);
  float nose=lead*(.275+.62*scoop+.285*rim+.13*edge);
  nose*=1.-.78*grille*smoothstep(.44,.55,h);
  if(part==4||part==26)nose*=.71;
  if(part==20||part==23)nose*=.65;
  scatter=max(scatter,nose);
  baseSnow+=lead*.26*scoop;
  float hood=smoothstep(.627,.783,h)*(1.-smoothstep(.969,1.065,h));
  float cowl=exp(-sq((z+1.047-.189*x*x)*14.))*smoothstep(.796,.888,h)*(1.-smoothstep(.68,.779,x));
  float seam=exp(-sq((x-.71)*32.));
  float frontEdge=smoothstep(2.09,2.39,-z+.38*x*x);
  float mirror=smoothstep(.899,.947,x)*smoothstep(.886,.963,h)*(1.-smoothstep(.024,.146,abs(z+.546)));
  float roof=smoothstep(1.19,1.341,h);
  float strip=smoothstep(.411,.591,x)+.84*smoothstep(.94,1.285,z)+.57*(1.-smoothstep(-.82,-.62,z));
  float top=hood*(.052+.72*cowl+.305*seam+.329*frontEdge)+roof*(.096+.44*strip)+.74*mirror;
  top*=max(1.-smoothstep(-.99,-.804,z),max(roof,mirror));
  if(paint)scatter=max(scatter,top);
  if(part==44)scatter=.02;
  if(lens){
   float border=max(smoothstep(.655,.708,h),1.-smoothstep(.531,.605,h));
   scatter=.46*border;
   dirt=.047;
  }
 }
 float dust=sat(dirt*(.62+1.08*broad+.77*streak+.21*grains.r));
 float snow=smoothstep(.305,.665,scatter+1.06*torn+.27*streak);
 snow*=smoothstep(.03,.24,scatter);
 snow=max(snow,baseSnow);
 if(lens)snow*=.67;
 if(!wheel){
  float fade=(1.-smoothstep(1.71,2.185,z))*
         max(smoothstep(.71,.804,x),max(smoothstep(1.13,1.22,h),1.-smoothstep(-1.,-.83,z)));
  dust*=fade; snow*=fade;
 }
 surface=sat(snow+dust*.49);
 if(surface<.003)return clean;
 vec2 bump=texture2D(fresh,f*2.15).rg-.56;
 vec3 facet=normalize(n+vec3(bump.x,clod+.37*streak,bump.y)*1.31+grains*.19);
 float up=sat(facet.y*.5+.5);
 float frontDist=length(vec3(1.25*max(0.,abs(x-.625)-.093),h-.652,z+2.35-.46*x*x));
 float halo=wheel?0.:exp(-12.*frontDist)*lit*lightPower;
 float occlusion=wheel?.12+.88*sat(A):.18+.82*sat(A);
 float height=wheel?P.y-pos.y:h;
 occlusion*=smoothstep(-.03,.236,height);
 float mass=sat(.55+1.17*broad+.86*clod+.49*fleck+.25*grains.g);
 vec3 irradiance=skyIrradiance(P,facet);
 irradiance+=snowLamp(.32*halo+vehicleReturn(P,facet));
 irradiance+=tail(P)*.23;
 float shale=sat(.43*flank+.58*dirt-.29*up+.46*streak+.19*grains.g);
 if(wheel)shale=.62;
 vec3 loose=mix(vec3(.922,.956,.993),vec3(.384,.323,.269),shale);
 vec3 slush=mix(vec3(.14,.125,.103),vec3(.315,.303,.272),mass);
 vec3 snowLight=irradiance*occlusion*(.57+.74*mass);
 vec3 washed=mix(clean,slush*snowLight,dust*.84);
 return mix(washed,loose*snowLight,snow);
}