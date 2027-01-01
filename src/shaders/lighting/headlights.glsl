
vec3 lightSpace(vec3 p){
 vec2 a=local(p);
 return vec3(a.x,p.y-pos.y-.646-a.y*phead,a.y-2.215);
}
float lamp(vec3 a,float side){
 float z=max(.001,a.z+.19);
 float x=a.x-side*.622;
 // The inside projector turns more sharply into a bend.
 float swivel=turn*(1.+.165*side*clamp(turn*9.,-1.,1.));
 vec2 q=vec2(x/z-swivel-.018*side,(a.y-beamRoll*a.x)/z);
 vec2 uv=q/vec2(3.76,1.84)+.5;
 vec2 lut=textureLod(projectors,uv,0.).rg;
 float flux=dot(lut*lut,vec2(1.,beam))*192.;
 float cosine=1./(1.+q.x*q.x*.18);
 float d2=x*x+z*z+a.y*a.y;
 float housing=(1.-smoothstep(1.47,1.88,abs(q.x)))*(1.-smoothstep(.72,.92,abs(q.y)));
 return flux*cosine*housing/(d2+26.);
}
vec2 headlamps(vec3 p){
 vec3 a=lightSpace(p);
 if(a.z<-.16||a.z>113.||lit<.001)return vec2(0.);
 float cutoff=smoothstep(-.16,.83,a.z)*(1.-smoothstep(72.,111.,a.z));
 return vec2(lamp(a,-1.),lamp(a,1.))*cutoff*lightPower*lit;
}
float headlights(vec3 p){vec2 b=headlamps(p);return b.x+b.y;}
// Both depth images occupy one atlas. Each half has its own optical centre.
vec3 projectionUV(vec4 h,float right){
 vec3 q=h.xyz/max(.001,h.w)*.5+.5;
 q.x=(q.x+right)*.5;
 return q;
}
float occlusionTap(vec3 uv,float z,float side,vec2 d){
 vec2 pt=clamp(uv.xy+d,vec2(.5*side+.00047,.0008),vec2(.5*side+.49953,.9992));
 return step(z,texture2D(lampShadow,pt).r);
}
float transmission(vec4 h,float right,vec2 rot){
 if(h.w<.25)return 1.;
 vec3 uv=projectionUV(h,right);
 vec2 q=vec2(uv.x*2.-right,uv.y);
 float border=max(abs(q.x-.5),abs(q.y-.5));
 if(border>.499||uv.z>=1.)return 1.;
 vec2 size=vec2(textureSize(lampShadow,0));
 float raw=textureLod(lampShadow,uv.xy,0.).r;
 float invW=1./h.w;
 // An extended lens casts hard contact shadows, growing softer as the
 // distance between the blocker and receiver increases.
 float deltaZ=max(0.,uv.z-raw);
 float softness=smoothstep(.000045,.0067,deltaZ);
 float penumbra=mix(.613,2.52,softness)*(.68+.32*smoothstep(3.,16.,h.w));
 float z=uv.z-(.000009+.00092*invW);
 vec2 a=rot*penumbra/size;
 vec2 b=vec2(-rot.y,rot.x)*penumbra/size;
 float s=occlusionTap(uv,z,right,a*.77)+occlusionTap(uv,z,right,-a*1.17);
 s+=occlusionTap(uv,z,right,b*1.23)+occlusionTap(uv,z,right,-b*.61);
 s=.2*(s+step(z,raw));
 if(detail>1.5){
  vec2 c=(a+b)*.8,d=(a-b)*1.03;
  s=(s*5.+occlusionTap(uv,z,right,c)+occlusionTap(uv,z,right,-c)+occlusionTap(uv,z,right,d)+occlusionTap(uv,z,right,-d))/9.;
 }
 float fade=(1.-smoothstep(.409,.497,border))*(1.-smoothstep(.72,1.,h.w/(detail>1.5?51.:35.)));
 return mix(1.,s,.956*fade);
}
vec2 filteredPair(vec3 p,vec2 pair){
 if(shadowsOn<.5||pair.x+pair.y<.00012)return pair;
 float angle=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+tap);
 vec2 rot=vec2(cos(angle),sin(angle));
 vec4 a=shadowVP*vec4(p,1.);
 vec4 b=shadowRight*vec4(p,1.);
 return pair*vec2(transmission(a,0.,rot),transmission(b,1.,vec2(-rot.y,rot.x)));
}
float branchLight(vec3 p,vec3 litPoint,out float shadow){
 vec2 pair=headlamps(p);
 float sum=pair.x+pair.y;
 vec2 live=filteredPair(litPoint,pair);
 shadow=sum>.0001?(live.x+live.y)/sum:1.;
 return sum;
}
float inAir(vec4 h,float side){
 vec3 q=projectionUV(h,side);
 if(h.w<.25||abs(q.x*2.-side-.5)>.498||abs(q.y-.5)>.498)return 1.;
 return mix(.036,1.,step(q.z-.000071,textureLod(lampShadow,q.xy,0.).r));
}
float scatterLamps(vec3 p){
 vec2 emit=headlamps(p);
 if(shadowsOn<.5||emit.x+emit.y<.00025)return emit.x+emit.y;
 return dot(emit,vec2(inAir(shadowVP*vec4(p,1.),0.),inAir(shadowRight*vec4(p,1.),1.)));
}
