
uniform float stroke,wipeWet;
vec3 rubber(vec2 p,float pivot,float tip,float limit,float phase){
 vec2 a=p-vec2(pivot,${tc});
 float progress=${ec}+(limit-${ec})*phase;
 vec2 axis=vec2(cos(progress),sin(progress));
 float lever=dot(a,axis);
 float y=dot(a,vec2(-axis.y,axis.x));
 float rail=.011+.025*lever;
 float arm=abs(y+rail);
 float angularSpeed=abs(sin(stroke*5.84483))*(limit-.083)*2.92242;
 float edge=clamp(.0005+max(0.,lever)*angularSpeed*.0031,.00072,.011);
 float rounded=.00043+.55*edge;
 float holder=max(arm-.0048-.0024*(1.-smoothstep(.15,.416,lever)),max(.02-lever,lever-.433));
 float brace=max(abs(lever-.403)-.028,abs(y+.009)-.013);
 float hook=max(abs(lever-.428)-.028,abs(y+.002)-.009);
 float strip=.006+.0021*(1.-smoothstep(.405,tip,lever));
 float flex=smoothstep(.03,.325,abs(lever-.404));
 float spine=y+.002-.0028*flex;
 float brush=max(abs(spine)-strip,max(.100-lever,lever-tip));
 float d=min(min(holder,brace),min(brush,hook));
 float line=1.-smoothstep(-edge,edge,d);
 float spec=(1.-smoothstep(rounded*.12,rounded+.0011,abs(spine+strip-.0018)))*line;
 spec+=.51*(1.-smoothstep(.0008,.0018+rounded,abs(spine-strip+.0028)))*line;
 spec+=.81*(1.-smoothstep(.0008,.0026+rounded,abs(length(vec2(lever-.406,y+.013))-.0037)))*line;
 spec+=.53*(1.-smoothstep(.0006,.0023+edge,abs(y+rail-.0028)))*line;
 return vec3(line,spec,1.-smoothstep(.0012,.011,d));
}

uniform sampler2D paneFilm;
// Micro-clumps sit on the same broad ridge as the particle cores.
// Red = snow, green = wetness, blue = fine surface relief.
vec3 settledSnow(vec2 sheet){
 vec2 uv=vec2(.5+sheet.x/1.5,sheet.y/.875);
 vec2 film=texture2D(paneFilm,uv).rg;
 if(film.x+film.y<.001)return vec3(0.);
 vec3 chips=texture2D(mistGrain,sheet*vec2(.54,.67)+.313).rgb;
 vec3 ice=texture2D(mistGrain,sheet*1.35+.005*chips.xy).rgb;
 float grit=dot(chips,vec3(.29,.46,.25))*.69+.31*ice.r;
 float fill=film.r*(.49+1.23*grit);
 float mass=.39*min(1.,fill*2.35)+.61*smoothstep(.058,.54,fill);
 return vec3(mass,film.g*(.64+.57*chips.g),.61*chips.b+.39*ice.g);
}
vec4 bladeTrack(vec2 sheet,float pivot,float tip,float limit){
 vec2 p=sheet-vec2(pivot,${tc});
 float r=length(p);
 float angle=atan(p.y,p.x);
 float extent=max(r-tip,(angle-limit)*r-.006);
 float px=clamp(fwidth(r),.00028,.012);
 float swept=1.-smoothstep(-.001-.42*px,.0015+.42*px,extent);
 if(swept<=.0)return vec4(extent,0.,0.,0.);
 // Worn sections of the rubber draw concentric, slightly wandering arcs.
 // Their width is in millimetres. Fade the finest grooves before aliasing.
 vec3 wear=texture2D(mistGrain,vec2(r*.136+tip,.006*angle+.438)).rgb;
 float radius=r+.0015*(wear.y-.5)+.00061*sin(10.*angle+32.*r);
 vec3 streaks=texture2D(mistGrain,vec2(radius*.51+tip,.009*angle+.135)).rgb;
 vec3 hair=texture2D(mistGrain,vec2(radius*1.68+tip,.014*angle+.829)).rgb;
 float wide=smoothstep(.41,.86,.75*wear.x+.25*streaks.g);
 float scratch=smoothstep(.47,.89,.53*streaks.r+.47*hair.b);
 float ridges=hair.r*.42+.58*streaks.g;
 float broken=.21+.79*wear.z;
 float strip=floor(radius*47.);
 vec3 defect=texture2D(mistGrain,vec2((strip+.5)/256.,tip)).rgb;
 float track=abs(fract(radius*47.)-.21-.58*defect.x)/47.;
 float width=.00039+.00104*defect.g;
 float line=(1.-smoothstep(width*.32,width+.76*px,track))*min(1.,width*1.67/px);
 line*=smoothstep(.41,.91,defect.b)*(.28+.72*streaks.r);
 float dry=(wide*.42+scratch*.52+smoothstep(.73,.97,ridges)*.62)*broken+line*.92;
 float wet=0.;
 if(wipeWet>.001){
   float outTime=acos(1.-2.*clamp((angle-${ec})/(limit-${ec}),0.,1.))*${Cn}/6.283185;
   float backTime=${Cn}-outTime;
   float now=stroke<0.?${Cn}:stroke;
   float age=now-(now>=backTime?backTime:outTime);
   wet=wipeWet*step(.0,age)*exp(-1.75*max(0.,age));
   wet*=.12+.32*wide+.35*scratch+.38*ridges+.96*line;
 }
 return vec4(extent,wet*swept,dry*swept,swept);
}
// x is distance outside the combined fan, y wet streaks, z dried salt,
// w the broken double lip of water displaced at the end of the sweep.
vec4 wiperFilm(vec2 sheet){
 vec4 a=bladeTrack(sheet,${Ci[0].x},${Ci[0].tip},${Ci[0].end});
 vec4 b=bladeTrack(sheet,${Ci[1].x},${Ci[1].tip},${Ci[1].end});
 float edge=min(a.x,b.x);
 vec3 grain=texture2D(mistGrain,sheet*vec2(.069,.09)+.53).rgb;
 float arc=edge-.004*(grain.r-.21);
 float px=clamp(fwidth(edge),.00025,.012);
 float rim=(1.-smoothstep(.00024,.0017+px,abs(arc-.003)))*min(1.,.0028/px);
 rim+=.34*(1.-smoothstep(.0,.0044+px,abs(arc+.005)));
 float abrasion=mix(b.z,a.z,a.w);
 return vec4(edge,max(a.y,b.y),abrasion,rim*(.25+.75*grain.g));
}
