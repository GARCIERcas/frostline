
uniform sampler2D history;
uniform vec2 jitter;
uniform mat4 carProject;
uniform float steady,boost;
vec3 encodeColor(vec3 x){return sqrt(max(x,vec3(0.)));}
float depthZ(float d){return -.08333333*log2(max(.00026667,1.-d*.999733333));}
void main(){
 vec2 uv=vUV;
 // Always reconstruct on the display grid. Locations of the subsamples are in render pixels.
 vec2 sampleUV=(floor((uv-jitter)/delta)+.5)*delta;
 vec2 centre=sampleUV+jitter;
 float depth=texture2D(zbuf,sampleUV).x;
 vec4 pixel=texture2D(src,sampleUV);
 float transient=clamp(1.-pixel.a,0.,1.);
 vec3 c=encodeColor(pixel.rgb);
 if(dot(jitter,jitter)<1.e-20)c=encodeColor(sampleAt(uv));
 vec2 q=2.*centre-1.;
 vec4 clip=vec4(q,depth*2.-1.,1.);
 vec4 local=clipToCar*clip;
 vec3 p=local.xyz/local.w;
 bool carSurface=abs(p.x)<1.092&&abs(p.z)<2.524&&p.y>.024&&p.y<1.53;
 vec4 old=carSurface?carProject*clip:reproject*clip;
 vec3 srcOld=old.xyz/old.w*.5+.5;
 vec2 motion=srcOld.xy-centre;
 vec2 uvOld=uv+motion;
 float speed=length(motion/delta);
 vec4 h=texture2D(history,uvOld);
 vec3 hist=encodeColor(h.rgb);
 vec3 n=encodeColor(sampleAt(sampleUV+vec2(0.,delta.y)));
 vec3 s=encodeColor(sampleAt(sampleUV-vec2(0.,delta.y)));
 vec3 w=encodeColor(sampleAt(sampleUV-vec2(delta.x,0.)));
 vec3 e=encodeColor(sampleAt(sampleUV+vec2(delta.x,0.)));
 vec3 lo=min(c,min(min(n,s),min(w,e))),hi=max(c,max(max(n,s),max(w,e)));
 vec3 mean=(c+n+s+w+e)*.2;
 vec3 sigma=sqrt(abs((c*c+n*n+s*s+w*w+e*e)*.2-mean*mean));
 float diff=abs(h.a-depthZ(srcOld.z));
 float motionLoss=smoothstep(.55,23.,speed);
 float disocclusion=smoothstep(.009,.051,diff);
 vec3 reach=sigma*mix(1.95,1.49,motionLoss)+.0023;
 vec3 boxLo=max(lo-.003,mean-reach),boxHi=min(hi+.003,mean+reach);
 // Clip on a ray towards the neighbourhood to avoid coloured ghosts.
 vec3 mid=.5*(boxLo+boxHi),dist=.5*(boxHi-boxLo);
 vec3 x=(hist-mid)/max(dist,vec3(.00001));
 float m=max(max(abs(x.x),abs(x.y)),abs(x.z));
 hist=mid+(hist-mid)/max(1.,m);
 vec2 dr=(centre-uv)/delta;
 float updateWeight=mix(.16,.29,motionLoss);
 float rejection=abs(luma(hist)-luma(c))/(.035+luma(c)+luma(hist));
 updateWeight+=.20*motionLoss*rejection;
 updateWeight+=mix(.26,.54,motionLoss)*disocclusion;
 updateWeight*=clamp(1.22-1.42*dot(dr,dr),.49,1.22);
 // A passing snowflake cannot follow the terrain motion vector.
 updateWeight=mix(updateWeight,.91,smoothstep(.011,.42,transient));
 if(old.w<=0.||any(greaterThan(abs(uvOld-.5),vec2(.5))))updateWeight=1.;
 if(steady<.5)updateWeight=1.;
 vec3 neu=mix(hist,c,clamp(updateWeight,.065,1.));
 gl_FragColor=vec4(neu*neu,depthZ(depth));
}
