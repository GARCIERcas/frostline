
  uniform sampler2D history;
  uniform float elapsed;
  void main(){
   vec3 stats=vec3(0.);
   for(int y=0;y<7;y++)for(int x=0;x<12;x++)
    stats+=texelFetch(src,ivec2(x,y),0).rgb;
   vec2 means=stats.xy/max(.001,stats.z);
   float lum=mix(exp2(means.x),means.y,.49);
   float target=clamp(.65+.22*log2(.064/max(.001,lum)),.03,1.48);
   float prev=texelFetch(history,ivec2(0),0).r;
   float t=elapsed<0.?1.:1.-exp(-elapsed*(target>prev?1.31:3.64));
   gl_FragColor=vec4(mix(prev,target,t),0.,0.,1.);
  }