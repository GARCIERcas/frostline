
uniform sampler2D slushMap,mistGrain;
uniform float cabinMist;
${glassEdgeGLSL}
${wetGlassGLSL}
float breathFilm(vec2 p,float width){
 // Condensation forms on the inside. Air at the two demister outlets
 // clears the lower fan while the pillars and roof remain colder.
 float sides=width-.027-abs(p.x);
 float top=.774-.175*p.x*p.x-p.y;
 float bottom=p.y-.023;
 float seal=min(sides,min(top,bottom));
 float fan=smoothstep(.04,.31,abs(abs(p.x)-.303));
 float rising=smoothstep(.075,.27,p.y);
 float reach=mix(.059+.065*fan,.153+.063*smoothstep(.33,.73,p.y),rising);
 float condensed=dew(p,seal,reach,cabinMist);
 float vents=mix(.32+.68*fan,1.,rising);
 return min(.32,condensed*vents*(.325+.053*(1.-smoothstep(.0,.11,top))));
}
uniform vec3 lampTint,skyLightTint;
uniform float snowGain,driver,frontLight,climate,showroom,cabinLamp;
uniform sampler2D windowField;
${readingLightGLSL}
${roadSnowGLSL}
// The glass is curved. Reflect the eye ray down to the dash in car space
// so the highlights move with the viewer and stay anchored while steering.
vec3 windshieldLight(vec3 at,vec3 eyeDir,vec2 p,vec3 col,float light,float day){
 float h=at.y-1.11,x2=at.x*at.x;
 vec3 n=normalize(vec3(-at.x*(.60326+.62468*h-.25764*x2),-1.9819-.5015*h-.31234*x2,1.));
 float mu=clamp(abs(dot(eyeDir,n)),0.,1.);
 float grazing=pow(1.-mu,5.);
 vec3 ray=reflect(eyeDir,n);
 vec2 d=at.xz+ray.xz*((at.y-.946)/max(.18,-ray.y));
 float deck=smoothstep(-1.014,-.938,d.y)*(1.-smoothstep(-.59,-.41,d.y));
 float hood=length((d-vec2(-.405,-.66))*vec2(4.44,6.45));
 float brow=1.-smoothstep(.67,1.12,hood);
 float ridge=1.-smoothstep(.0,.16,abs(hood-.94));
 float slot=d.y+.895-.21*d.x*d.x;
 float vents=(1.-smoothstep(.021,.034,abs(slot)))*(1.-smoothstep(.48,.52,abs(d.x)));
 float rim=1.-smoothstep(.002,.012,abs(slot+.026));
 float grille=.37+.63*smoothstep(.22,.4,abs(fract(d.x*64.)-.5));
 float sheen=deck*(.39+.31*ridge+.13*brow+.46*rim-.28*vents*grille);
 float display=length((d-vec2(.01,-.706))*vec2(6.6,11.3));
 vec3 trace=mix(vec3(.92,.9,.865),vec3(.64,.8,1.),day)*max(0.,sheen);
 trace+=vec3(.29,.50,.78)*.107*(1.-smoothstep(.51,1.32,display));
 trace+=vec3(.94,.39,.16)*brow*.019;
 vec3 incident=texelFetch(windowField,ivec2(at.x>0.?1:0,0),0).rgb;
 // Dim reflected image of the dashboard follows both sources even when
 // the headlights are off. Keep the driver's view through the centre clear.
 vec3 panel=mix(vec3(light),min(vec3(1.42),incident*3.8),.54);
 vec3 warm=vec3(0.);
 if(cabinLamp>0.&&deck>0.){
   float incidentLamp=readingDiffuse(vec3(d.x,.946,d.y),vec3(0.,1.,0.));
   warm=vec3(1.,.73,.49)*cabinLamp*sqrt(incidentLamp)*sheen;
 }
 float contrast=1.-.84*smoothstep(.02,.63,luma(col));
 col+=(trace*panel+warm)*(.032+.116*grazing+.022*day)*contrast;
 return col;
}
vec3 glassView(vec3 pixel,vec2 uv,float depth,vec3 glow,float ev){
 if(driver<3.5||showroom>.5)return pixel;
 vec4 origin=clipToCar*vec4(0.,0.,1.,0.);
 vec3 o=origin.xyz/origin.w;
 vec4 space=clipToCar*vec4(uv*2.-1.,depth*2.-1.,1.);
 vec3 ray=space.xyz/space.w-o;
 float dz=ray.z-1.982*ray.y;
 if(dz>=-.001)return pixel;
 float t=(-.67009+1.982*(o.y-1.11)-o.z+.292*o.x*o.x)/dz;
 for(int k=0;k<2;k++){
   vec3 a=o+ray*t;
   float x=a.x*a.x,h=a.y-1.11;
   float z=-.67009+1.9819*h+.30163*x+.25075*h*h+.31234*x*h-.06441*x*x;
   float df=dz-(.5015*h+.31234*x)*ray.y-(.60326+.62468*h-.25764*x)*a.x*ray.x;
   t-=(a.z-z)/min(-.0001,df);
 }
 vec3 at=o+ray*t;
 float height=(at.y-.938)*2.258;
 float width=.730-.175*height;
 if(at.z>-.208||at.z< -1.061||t>.948||t<0.||abs(at.x)>width||height<.0||height>.824)return pixel;
 vec2 sheet=vec2(at.x,height);
 vec2 uvGlass=vec2(.5+sheet.x/1.5,sheet.y/.875);
 vec3 stain=texture2D(slushMap,uvGlass).rgb;
 float condensation=breathFilm(sheet,width);
 float lume=clamp(.035+1.56*luma(glow)+.82*luma(pixel),0.,1.);
 int side=at.x>0.?1:0;
 vec3 horizon=texelFetch(windowField,ivec2(side,0),0).rgb;
 vec3 overhead=texelFetch(windowField,ivec2(side,2),0).rgb;
 vec3 glassSky=.24*skyLightTint+.27*horizon*horizon+.32*overhead*overhead;
 float ambient=smoothstep(.005,.071,glassSky.g);
 vec3 frostSky=min(vec3(.84),sqrt(glassSky)*(1.08+1.12*ambient));
 // Both panes see the same surrounding radiance as the fabric and trim.
 // The bonnet hides most of the pool of light directly in front of the car.
 vec3 road=roadAtGlass(at.x);
 float view=.065+.037*smoothstep(.04,.57,height);
 vec3 reflected=min(vec3(.051),road*view)*frontLight;
 vec3 depositLight=sqrt((frostSky*frostSky+reflected)*ev);
 float light=clamp(sqrt((glassSky.g*2.7+road.g*.69)*ev),0.,1.04);
 vec3 white=mix(vec3(.77,.862,1.),pow(lampTint,vec3(.4545)),frontLight*(1.-.39*ambient));
 pixel=windshieldLight(at,normalize(ray),sheet,pixel,light,ambient);
 float phase=stroke<0.?0.:.5-.5*cos(6.283185*stroke/${Cn});
 float saltGain=clamp(snowGain/.63,0.,1.42);
 float snowCover=0.;
 if(saltGain>.001){
   vec4 sweep=wiperFilm(sheet);
   float unheated=smoothstep(-.003,.022,sweep.x);
   float seal=min(.697-.181*height-abs(at.x),min(.773-.175*at.x*at.x-height,height-.026));
   float rime=frozenEdge(sheet,seal,cabinMist)*(.21+.79*unheated);
   vec3 settled=settledSnow(sheet);
   float track=sweep.y+.53*settled.y;
   float scatter=cabinMist*(sweep.w+.26*unheated);
   vec2 streak=runoff(sheet);
   float outer=1.-smoothstep(.009,.17,seal);
   float drip=.10+.74*unheated+.38*outer;
   float rings=waterSpots(sheet+.246);
   float residue=sweep.z*(.97+.39*outer)+drip*(.48*streak.x+1.02*streak.y+.51*rings);
   float marks=saltGain*(.27+.82*cabinMist)*residue;
   // Diffuse and forward-scattered scene light. The road lights up a wet
   // stroke locally. Avoid adding its entire white pool to the treetops.
   float glowFactor=1.-.72*smoothstep(.04,.75,lume);
   vec3 filmLight=mix(white,vec3(.69,.85,.99),.58)*light;
   if(frontLight>.0){
     filmLight=depositLight*vec3(.88,.96,1.);
     filmLight+=pixel*(.31*smoothstep(.06,.68,lume));
   }
   vec3 flare=sqrt(max(glow,vec3(0.))*ev);
   pixel*=1.-.079*marks-.057*track-.039*scatter;
   pixel+=filmLight*(.088*rime+.064*scatter+glowFactor*(.115*marks+.089*track));
   pixel+=min(vec3(.29),flare)*(.067*marks+.11*track);
   condensation=clamp(condensation+.053*scatter+rime*.39+.113*marks+.121*track,0.,.50);
   snowCover=settled.r;
   if(snowCover>.002){
     float backlit=smoothstep(.052,.78,lume);
     vec3 snowLight=mix(depositLight,vec3(.87,.937,1.)*light,.24);
     vec3 ice=snowLight*(.31+.25*settled.b+.21*snowCover);
     ice=mix(ice,pixel,.64*backlit*(1.-.47*snowCover));
     pixel=mix(pixel,ice,min(.91,snowCover*(.81+.17*settled.b)));
     pixel*=1.-.13*settled.y*(1.-snowCover);
   }
 }
 // A wet bead bends the light behind it and catches a small specular glint at the lip.
 if(stain.b>.003){
   vec2 texel=1./vec2(textureSize(slushMap,0));
   vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
   vec2 slope=vec2(texture2D(slushMap,uvGlass+dx).g-texture2D(slushMap,uvGlass-dx).g,
                   texture2D(slushMap,uvGlass+dy).g-texture2D(slushMap,uvGlass-dy).g);
   float norm=length(slope);
   vec2 bend=clamp(slope,-.80,.80)*vec2(.0046,.0084);
   vec3 behind=sampleAt(uv+bend);
   vec2 off=(uv+bend)*2.-1.;
   vec3 through=pow(tonemap((behind+.185*glow)*ev*eyeGain()*max(.47,1.-.235*dot(off,off))),vec3(.4545));
   through=mix(through,pixel,.11);
   float mask=clamp(stain.b*.34+.53*norm,0.,.82);
   pixel=mix(pixel,through*(.87+.088*stain.g),mask);
   float sparkle=smoothstep(.043,.46,slope.y-.36*slope.x);
   float caustic=max(0.,slope.x*.53-slope.y*.66);
   vec3 glint=mix(depositLight,white*light,.28*smoothstep(.07,.82,lume));
   pixel+=glint*((.143+.126*lume)*sparkle+.088*caustic+.011*stain.g);
   pixel*=1.-stain.b*(.076+.215*max(.0,-slope.y));
 }
 if(stain.r>.001){
   float mass=min(1.,stain.r);
   vec3 snow=depositLight*(.34+.214*mass+.246*lume);
   // Light behind a translucent flake shows through its thin edges.
   snow=mix(snow,pixel,frontLight*(.76-.12*mass)*smoothstep(.08,.71,lume));
   pixel=mix(pixel,snow,min(.83,.91*mass));
 }
 if(stroke>=0.){
   vec3 w=rubber(sheet,${Ci[0].x},${Ci[0].tip},${Ci[0].end},phase);
   vec3 p=rubber(sheet,${Ci[1].x},${Ci[1].tip},${Ci[1].end},phase);
   vec3 rubberColor=vec3(.006,.0068,.0078)*light+white*light*.054*max(w.y,p.y);
   pixel=mix(pixel*(1.-.13*max(w.z,p.z)),rubberColor,max(w.x,p.x));
 }
 if(condensation>.002){
   vec2 k=delta*vec2(3.34,2.52);
   vec3 blur=.25*(sampleAt(uv+k)+sampleAt(uv-k)+sampleAt(uv+k*vec2(1.,-1.))+sampleAt(uv+k*vec2(-1.,1.)));
   vec3 veil=pow(tonemap((blur+.26*glow)*ev*eyeGain()),vec3(.4545));
   // A thin film redistributes nearby scene light. Avoid flooding a
   // dark patch of glass with the full brightness of the headlamp pool.
   vec3 tint=mix(vec3(.76,.87,.954),white,.42);
   vec3 scatter=tint*(.281*light+.058*lume);
   if(frontLight>.0){
     vec3 incident=sqrt(depositLight*depositLight+.78*veil*veil);
     scatter=.281*incident+.058*lume*tint;
   }
   veil=.74*veil+scatter;
   pixel=mix(pixel,veil,condensation);
 }
 return pixel;
}
