uniform mat4 modelMatrix;
uniform highp sampler2DArray trimGrain;
uniform mat4 readingVP[2];
uniform highp sampler2DShadow readingDepth;
// Coverage for short thread segments. Fade the gaps into the average
// stitch colour as the pitch becomes smaller than a screen pixel.
float threadLine(float distanceToRow,float along,float width){
 float px=clamp(fwidth(distanceToRow),.00026,.007);
 float stepPx=fwidth(along);
 float pulse=1.-smoothstep(.265,.42,abs(fract(along)-.5));
 float path=1.-smoothstep(width-.53*px,width+.53*px,abs(distanceToRow));
 return min(path,1.58*width/px)*mix(pulse,.685,smoothstep(.26,.65,stepPx));
}
vec3 windowRGB(int column,int row){
 vec3 radiance=texelFetch(windowField,ivec2(column,row),0).rgb;
 return radiance*radiance;
}
// Short-pile black microsuede. Two scales of nap, with a soft directional
// response tied to the cut of the fabric. No image of the window on the pile.
vec3 roofCloth(vec3 n,vec3 e,int part){
 vec3 local=mat3(worldToLocal)*n;
 vec3 eye=mat3(worldToLocal)*e;
 bool upright=part==21||part==25;
 bool visor=part==22;
 float hand=smoothstep(-.46,.46,L.x);
 vec3 front=mix(windowRGB(0,0),windowRGB(1,0),hand);
 vec3 side=mix(windowRGB(2,0)+.38*windowRGB(2,2),windowRGB(3,0)+.38*windowRGB(3,2),hand);
 side*=mix(.96,.18,smoothstep(-.02,.92,L.z));
 vec3 top=mix(windowRGB(0,2),windowRGB(1,2),hand);
 vec3 rear=windowRGB(4,0);
 float aft=smoothstep(.03,1.33,L.z);
 vec3 ambient=min(mix(front*.63+.17*top,rear*.94,aft)+side*.84,skylight*1.03);
 float contact=.41+.59*transport.x;
 float facing=sat(dot(n,e));
 float roll=part==21?sat(.57+.36*sign(L.x)*local.x+.18*local.z):sat(.58-.24*local.z-.12*local.y);
 float softRim=sq(1.-facing);
 // Project the material around the side bolster of the headliner
 // and along the windscreen rake without stretching the pile.
 vec2 uv=vec2(L.x+.57*sign(L.x)*max(0.,1.30-L.y)*smoothstep(.38,.57,abs(L.x)),L.z-.6*L.y);
 if(part==21)uv=vec2(L.x+.53*L.z*sign(L.x)-.27*sign(L.x)*L.y,.89*L.z+.46*L.y);
 if(part==25)uv=vec2(L.z,L.y-.32*abs(L.x));
 if(visor)uv=vec2(L.x,L.z+.76*L.y);
 vec4 nap=texture(trimGrain,vec3(uv*3.64,1.));
 vec4 down=texture(trimGrain,vec3(mat2(.82,-.57,.57,.82)*uv*1.34,1.));
 float tilt=upright?eye.y:eye.z;
 float fibre=(nap.g-.5)*.49+(nap.b-.5)*.22+(down.b-.5)*.15;
 float patchiness=(nap.r-.5)*.42+(down.r-.5)*.42;
 float brushed=(nap.a-.5)*.28+(down.a-.5)*.3;
 float pile=clamp(1.+fibre+patchiness+brushed*tilt,.45,1.63);
 float opening=upright?smoothstep(.84,1.024,L.y):1.;
 float sky=(.44+.67*roll+.29*softRim)*contact;
 if(part==21)sky*=.41+.59*opening*(1.-.44*smoothstep(1.165,1.29,L.y));
 if(visor)sky*=.51+.32*smoothstep(.112,.27,-L.z);
 if(part==24)sky*=.43+.28*smoothstep(.27,.58,abs(L.x))+.23*smoothstep(.66,1.26,L.z);
 vec3 light=ambient*(.021*sky);
 light+=skylight*(.00051+.00062*roll)*contact;
 light+=cabinReturn(L+local*.034)*.016;
 vec3 delta=L-vec3(.0,1.19,-.17);
 float lamp=.00019+.00085/(1.+8.*dot(delta,delta));
 light+=readingTint*cabinLamp*lamp*contact*(.35+.65*transport.w);
 return pile*vec3(.98,.981,.956)*light;
}
// Each lens sees a different silhouette of the spokes and selector.
// The two projections share a sampler. Keep all taps inside their tile.
float readingVisibility(int i,vec3 p,vec3 n,float baked){
 if(detail<.5)return baked;
 vec4 clip=readingVP[i]*vec4(p+n*.0023,1.);
 if(clip.w<.08)return baked;
 vec3 q=clip.xyz/clip.w*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>.49)return baked;
 q.x=.5*(q.x+float(i));
 q.z-=.00016/clip.w;
 vec2 pixel=1./vec2(textureSize(readingDepth,0));
 // Compare again 65 mm above the receiver. Widen the penumbra only
 // for distant blockers, keeping the bases of switches in contact.
 float nearZ=q.z-.065/(12.*clip.w*(clip.w-.065));
 float distant=1.-texture(readingDepth,vec3(q.xy,nearZ));
 vec2 radius=pixel*mix(.72,2.1,distant);
 float sum=texture(readingDepth,q);
 vec2 disk=vec2(.91,.415);
 for(int j=0;j<6;j++){
  sum+=texture(readingDepth,vec3(q.xy+radius*disk,q.z));
  disk=mat2(.5,.866025,-.866025,.5)*disk;
 }
 return mix(sum/7.,baked,smoothstep(.45,.49,edge));
}
// Project along the three local axes. Both the grain and the brushed
// finish stay fixed to the wheel when it turns, including at a full lock.
vec3 trimNormal(vec3 p,vec3 n,float amount,float brushed,float layer,out float relief){
 vec3 blend=abs(normalize(faceLocal));
 blend*=blend;
 blend/=max(.001,blend.x+blend.y+blend.z);
 vec4 a=texture(trimGrain,vec3(p.zy,layer));
 vec4 b=texture(trimGrain,vec3(p.xz,layer));
 vec4 c=texture(trimGrain,vec3(p.xy,layer));
 vec3 gradient=vec3(0.,a.g-.5,a.r-.5)*blend.x+
               vec3(b.r-.5,0.,b.g-.5)*blend.y+
               vec3(c.r-.5,c.g-.5,0.)*blend.z;
 vec4 grain=a*blend.x+b*blend.y+c*blend.z;
 relief=mix(grain.b-.58,grain.a-.5,brushed);
 vec3 brush=vec3(0.,1.,.37)*(grain.a-.5);
 gradient=mix(gradient,brush,brushed);
 return normalize(n+mat3(modelMatrix)*gradient*amount);
}
// GGX with the spread of a finite emitter folded into the roughness.
// N.L is included in the correlated Smith term.
vec3 cabinHighlight(vec3 n,vec3 v,vec3 l,float rough,float size,vec3 f0){
 float nv=max(.002,dot(n,v)),nl=sat(dot(n,l));
 if(nl<=0.)return vec3(0.);
 vec3 h=normalize(v+l);
 float nh=sat(dot(n,h)),vh=sat(dot(v,h));
 float a2=clamp(sq(sq(rough))+size*size,.004,1.);
 float D=a2/(3.141593*sq(1.-nh*nh*(1.-a2)));
 float V=.5/max(.001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 return fresnelSchlick(vh,f0)*(D*V*nl);
}

