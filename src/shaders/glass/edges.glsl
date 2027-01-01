

// Dried meltwater. A wide, cloudy wash is broken by thinner channels and
// paired mineral edges. These coordinates stay fixed on each pane.
vec2 runoff(vec2 p){
 vec3 mottling=texture2D(mistGrain,p*vec2(.045,.033)+.447).rgb;
 float x=p.x+.007*mottling.g+.0015*sin(33.*p.y+5.*p.x);
 vec3 broad=texture2D(mistGrain,vec2(.138*x,.009*p.y)+.17).rgb;
 vec3 fine=texture2D(mistGrain,vec2(.618*x,.024*p.y)+.59).rgb;
 float wash=smoothstep(.35,.91,.61*broad.x+.39*mottling.z);
 float fibres=smoothstep(.46,.93,.61*fine.y+.39*broad.z);
 float sheet=.73*wash+.39*fibres*mix(.24,1.,mottling.r);
 // Each rivulet has its own centreline, width, length and breakup.
 float cell=floor(x*16.);
 vec3 key=texture2D(mistGrain,vec2((cell+.5)/256.,.354)).rgb;
 float lane=(cell+.18+.64*key.x)/16.;
 float path=x-lane+.0019*sin(42.*p.y+29.*key.b)+.00085*sin(123.*p.y+key.r*67.);
 float span=(.0016+.005*key.z)*(.44+.69*mottling.g+.22*fine.z);
 float phase=fract((p.y+key.b*1.27)/(.187+.226*key.x));
 float taper=smoothstep(.0,.11,phase)*(1.-smoothstep(.42,.99,phase));
 float lengthMask=smoothstep(.26,.64,broad.y*.47+key.g*.19+mottling.y*.34)*taper;
 float left=abs(path)/span;
 float channel=1.-smoothstep(.42,1.1,left);
 float rim=1.-smoothstep(.05,.46,abs(left-.86));
 rim*=mix(fine.r,broad.g,step(0.,path))*(.61+.56*fine.b);
 sheet*=1.-.77*channel*lengthMask;
 return vec2(sheet+.55*channel*lengthMask,rim*lengthMask*(.48+.65*fine.x));
}
// Grain on the cold perimeter follows the glass, in metres, not screen pixels.
float frozenEdge(vec2 p,float rim,float humidity){
 if(humidity<.001||rim>.119)return 0.;
 vec3 patchNoise=texture2D(mistGrain,p*vec2(.079,.111)+.14).rgb;
 vec3 crystals=texture2D(mistGrain,p*vec2(.65,.94)+patchNoise.xy*.006).rgb;
 float stress=.55*patchNoise.x+.28*patchNoise.z+.17*crystals.g;
 float reach=.004+.061*stress;
 float edge=1.-smoothstep(-.003,reach+.019*crystals.x,rim);
 float crystalsMask=smoothstep(.35,.91,.35*stress+.65*crystals.b);
 return humidity*edge*(.23+.77*crystalsMask);
}
// Mineral rings left by drying drops. The broken rim and centre have
// different opacity. Suppress rings that would flicker below a pixel.
float waterSpots(vec2 st){
 vec2 p=st*vec2(34.,31.);
 vec2 cell=floor(p);
 vec3 seed=texture2D(mistGrain,(cell+.5)/256.+.3125).rgb;
 vec2 d=fract(p)-.5-(seed.xy-.5)*.51;
 d.x+=d.y*(seed.z-.5)*.35;
 d.y*=.79+.24*seed.x;
 float r=.054+.114*seed.z*seed.z;
 float dist=length(d);
 float pixel=max(.014,max(length(dFdx(p)),length(dFdy(p))));
 float ring=1.-smoothstep(.007,.023+pixel*.68,abs(dist-r));
 float film=1.-smoothstep(.0,r+pixel,dist);
 return smoothstep(.34,.83,seed.y)*smoothstep(.83,2.1,r/pixel)*
        (.31*film+ring*(.67-.32*d.y/r)*min(1.,.04/pixel));
}

// The dew point varies over several centimetres. The noisy boundary is in
// pane coordinates so neither the patches nor the fine bloom swim with the eye.
float dew(vec2 st,float inset,float reach,float humidity){
 if(humidity<.001||inset>reach*1.58)return 0.;
 vec3 patchA=texture2D(mistGrain,st*vec2(.025,.033)+.413).rgb;
 vec3 patchB=texture2D(mistGrain,st*vec2(.081,.105)+patchA.xy*.009).rgb;
 vec3 pores=texture2D(mistGrain,st*.47+patchB.xz*.006).rgb;
 float chilled=dot(patchA,vec3(.46,.19,.35));
 float fog=.52*chilled+.35*patchB.g+.13*pores.x;
 float tongue=reach*(.32+.89*chilled+.28*patchB.b);
 float distanceToWarm=(inset+.012*(patchB.x-.5)+.004*(pores.b-.5))/max(.001,tongue);
 float bank=1.-smoothstep(-.075,.97,distanceToWarm);
 float streak=smoothstep(.22,.74,fog-.11*distanceToWarm);
 return humidity*bank*(.17+.77*streak+.14*pores.g);
}

// A thin, uneven layer where snow catches on the lower door seals.
// Keep the line of sight to the mirrors warm and mostly dry.
float doorSnow(vec2 st,float seal,float height,float humidity){
 if(seal>.068||humidity<.001)return 0.;
 float lower=1.-smoothstep(.968,1.079,height);
 vec3 m=texture2D(mistGrain,st*vec2(.057,.12)+.26).rgb;
 vec3 c=texture2D(mistGrain,st*vec2(.32,.44)+.004*m.rg).rgb;
 float grit=dot(c,vec3(.39,.38,.23));
 float stretch=.31*m.g+.42*m.b+.27*grit;
 float ridge=(.007+.031*lower)*(.32+1.23*stretch)*(.37+.72*humidity);
 float edge=1.-smoothstep(ridge*.23,ridge+.006,seal+.011*(c.b-.5));
 return humidity*edge*smoothstep(.22,.64,stretch+.37*(grit-.5))*(.46+.54*lower);
}
