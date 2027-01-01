
// Linear interpolation within two atlas slices and across their shared face.
// Positions are relative to the car so distances stay precise until the finish.
vec4 returnVolume(vec3 p){
 vec2 a=local(p);
 vec3 q=vec3(a.x,p.y-pos.y-phead*a.y,a.y);
 q=(q+vec3(12.,2.,5.))/vec3(24.,10.,40.);
 vec3 edge=smoothstep(vec3(.39),vec3(.5),abs(q-.5));
 float fade=1.-max(edge.x,max(edge.y,edge.z));
 if(fade<=0.)return vec4(0.);
 vec3 index=q*(volumeCells-1.);
 vec2 coord=(index.xy+.5)/volumeCells.xy;
 coord.x=(coord.x+floor(index.z))/volumeCells.z;
 vec4 a0=textureLod(bounceField,coord,0.);
 vec4 a1=textureLod(bounceField,coord+vec2(1./volumeCells.z,0.),0.);
 return mix(a0,a1,fract(index.z))*fade;
}
float snowReturn(vec3 p,vec3 n){
 if(lit<.01)return 0.;
 if(useBounce>.5){
  vec4 light=returnVolume(p);
  float energy=max(0.,.21*light.w+.74*dot(light.xyz,n));
  return .84*energy/(1.+energy*3.1);
 }
 float sum=0.;
 for(int i=0;i<8;i++){
  vec4 emitter=snowSources[i];
  vec3 d=p-emitter.xyz;
  float radius=i<2?5.8:i<4?12.4:i<6?29.:12.;
  float inv=1./(dot(d,d)+radius);
  float unit=sqrt(inv);
  float cosOut=sat((d.y+.27)*unit+(i>=6?.064:.0));
  float cosIn=sat(.13-.87*dot(n,d)*unit);
  float occlusion=1./(1.+.037*max(.0,d.y)*max(.0,d.y));
  sum+=emitter.w*inv*cosOut*cosIn*occlusion;
 }
 // One bounce must still pass the lower tiers of branches. Height is
 // measured relative to the illuminated patch, including hills.
 return sum;
}
