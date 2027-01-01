
void main(){
 vec2 uv=vUV,q=uv*2.-1.;
 float grain=rnd(gl_FragCoord.xy+fract(tick)*523.*moving);
 float depth=texture2D(zbuf,uv).x;
 vec3 c=sampleAt(uv);
 if(strength>.002){
 vec4 clip=vec4(q,depth*2.-1.,1.);vec4 at=clipToCar*clip;
 vec3 deltaCar=at.xyz/at.w;
 bool onCar=abs(deltaCar.x)<1.12&&abs(deltaCar.z)<2.57&&deltaCar.y>-.11&&deltaCar.y<1.6;
 vec4 old=reproject*clip;
 vec2 off=(old.xy/old.w-q)*.5*strength;
 float d=length(off);
 if(!onCar&&depth>.916&&d>.00075&&moving>0.){
 off*=min(1.,.0125/max(d,.0001));
 float n=1.;
 for(int i=1;i<=5;i++){
 vec2 coord=uv+off*((float(i)-.6+grain)/5.);
 float z=texture2D(zbuf,coord).x;
 float w=1.-smoothstep(.002,.013,abs(z-depth));
 c+=sampleAt(coord)*w;n+=w;
 }
 c/=n;
 }}
 if(sharpen>.001){
 vec3 l=sampleAt(uv-vec2(delta.x,0.)),r=sampleAt(uv+vec2(delta.x,0.)),up=sampleAt(uv+vec2(0.,delta.y)),dn=sampleAt(uv-vec2(0.,delta.y));
 vec3 avg=(l+r+up+dn)*.25;
 vec3 edge=abs(c-avg);
 vec3 tapLimit=min(c,avg+.004)*.54+.0004;
 c+=sharpen*clamp(c-avg,-tapLimit,tapLimit);
 }
 if(useMist>.5){
 vec4 vol=texture2D(atmosphere,uv);
 float air=smoothstep(.957,.994,depth);
 c=c*(1.-vol.a*air)+vol.rgb*air;
 }
 vec3 halo=texture2D(lightmap,uv).rgb;
 c+=halo*.185;
 float vignette=1.-.235*dot(q,q);
 float autoEV=eyeGain();
 c*=max(.47,vignette)*exposure*autoEV;
 vec3 rgb=pow(tonemap(c),vec3(.454545));
 float l=luma(rgb);
 rgb=mix(vec3(l),rgb,1.-.125*(1.-smoothstep(.055,.4,l)));
 rgb=max(vec3(.0),(rgb-.0089)*1.009);
 rgb=glassView(rgb,uv,depth,halo,exposure);
 rgb+=(grain-.5)*(.008+.009*smoothstep(.04,.31,l))*smoothstep(.0,.049,l);
 gl_FragColor=vec4(rgb,1.);
}