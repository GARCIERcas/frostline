// The fourth channel of the radiance probe holds radial depth in units of
// 96 m. Reproject a reflected ray onto that shell, with a tighter intersection
// for snow below the car. A rough lobe samples a wider cone from the mip chain.
uniform float hasCabinGI;
uniform sampler2D cabinField;
vec3 cabinReturn(vec3 p){
 if(hasCabinGI<.5)return vec3(0.);
 vec3 cell=clamp((p-vec3(-.86,.18,-1.))/vec3(1.72,1.14,2.38),0.,1.)*vec3(11.,7.,15.);
 vec2 uv=(cell.xy+.5)/vec2(12.,8.);
 uv.x=(uv.x+floor(cell.z))/16.;
 return mix(textureLod(cabinField,uv,0.).rgb,
            textureLod(cabinField,uv+vec2(.0625,0.),0.).rgb,fract(cell.z));
}

vec3 probeRay(vec3 p,vec3 r){
 vec3 offset=p-probeOrigin;
 float distanceToHit=max(.35,textureLod(reflection,r,1.45).a*96.);
 float along=dot(offset,r);
 float t=sqrt(max(.01,distanceToHit*distanceToHit-dot(offset,offset)+along*along))-along;
 vec3 groundN=normalize(vec3(dir.y*beamRoll,1.,-dir.x*beamRoll)-carFwd*phead);
 float rise=dot(groundN,r);
 float road=max(.06,dot(groundN,p-pos))/max(.01,-rise);
 // Only intersect the road when it is closer than the sampled surroundings.
 // At the horizon the reflected ray can meet a bank or a tree before the snow.
 float ground=smoothstep(.018,.19,-rise);
 t=mix(max(.18,t),min(max(.18,t),road),ground);
 return normalize(offset+r*t);
}
vec3 environmentLobe(vec3 direction,float roughness){
 float lod=log2(1.+.44*exp2(probeLevel)*roughness*roughness);
 return textureLod(reflection,direction,lod).rgb;
}
// Filter a broad cone in direction space, including across cube face edges.
// The cone is angular, so a change of probe resolution keeps the same finish.
vec3 paintReflection(vec3 ray,float roughness){
 float width=roughness*roughness;
 float lod=log2(1.+(detail<.5?.56:.39)*exp2(probeLevel)*width);
 vec3 color=textureLod(reflection,ray,lod).rgb;
 if(detail>.5){
  vec3 axis=abs(ray.y)<.96?vec3(0.,1.,0.):vec3(1.,0.,0.);
  vec3 dx=normalize(cross(axis,ray))*(.84*width);
  vec3 dy=cross(ray,dx);
  vec3 ring=textureLod(reflection,ray+dx,lod).rgb+textureLod(reflection,ray-dx,lod).rgb;
  ring+=textureLod(reflection,ray+dy,lod).rgb+textureLod(reflection,ray-dy,lod).rgb;
  color=(color*2.+ring)*(1./6.);
 }
 return color;
}
float pow5f(float x){return x*x*x*x*x;}
vec3 fresnelSchlick(float h,vec3 f0){
 return f0+(1.-f0)*pow5f(1.-sat(h));
}
// GGX normal distribution with correlated Smith masking. Includes N.L.
vec3 keySpecular(vec3 n,vec3 viewDir,float roughness,vec3 f0){
 float nv=max(.002,dot(n,viewDir)),nl=sat(dot(n,keyDir));
 vec3 h=normalize(keyDir+viewDir);
 float nh=sat(dot(n,h)),vh=sat(dot(viewDir,h));
 float a2=sq(sq(roughness))+.0013;
 float D=a2/(3.141593*sq(1.-nh*nh*(1.-a2)));
 float V=.5/max(.001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
 return fresnelSchlick(vh,f0)*(D*V*nl);
}