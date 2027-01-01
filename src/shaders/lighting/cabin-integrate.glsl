
  uniform sampler2D patches,directions,radiance;
  void main(){
   vec3 cell=vec3(mod(gl_FragCoord.x,12.),gl_FragCoord.y,floor(gl_FragCoord.x/12.)+.5);
   vec3 p=vec3(-.86,.18,-1.)+vec3(1.72,1.14,2.38)*(cell-.5)/vec3(11.,7.,15.);
   vec3 sum=vec3(0.);
   float total=0.;
   for(int y=0;y<12;y++)for(int x=0;x<16;x++){
    ivec2 uv=ivec2(x,y);
    vec4 tileSample=texelFetch(patches,uv,0);
    if(tileSample.w<=0.)continue;
    vec3 n=texelFetch(directions,uv,0).xyz;
    vec3 delta=p-tileSample.xyz;
    float inv=1./(dot(delta,delta)+.025+tileSample.w*.46);
    float facing=max(0.,dot(n,delta)*sqrt(inv));
    float omega=tileSample.w*inv*facing;
    // Keep the seat back and the tall centre tunnel from transmitting
    // energy between the rear bench, the driver and the opposite footwell.
    float consoleMask=step(.0,-p.x*tileSample.x)*(1.-smoothstep(.41,.78,max(p.y,tileSample.y)));
    float seat=step(.0,-(p.z-.18)*(tileSample.z-.18))*smoothstep(.21,.34,abs(p.x));
    omega*=(1.-.91*consoleMask)*(1.-.84*seat);
    sum+=texelFetch(radiance,uv,0).rgb*omega;
    total+=omega;
   }
   gl_FragColor=vec4(sum/max(3.14159,total*.72),1.);
  }