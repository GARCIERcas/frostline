
 float depthDelta(vec2 uv,float z){
   float d=abs(texture2D(zbuf,uv).r-z);
   return 1.-smoothstep(.00022+z*.000014,.0013+.078*(1.-z),d);
 }
 void accumulate(inout vec4 c,inout float sum,vec2 offset,float w,float z){
   vec2 st=vUV+offset*delta;
   float f=w*depthDelta(st,z);
   c+=texture2D(src,st)*f;sum+=f;
 }
 void main(){
   float z=texture2D(zbuf,vUV).r;
   vec4 c=texture2D(src,vUV);
   float sum=1.;
   accumulate(c,sum,vec2(1.33,0.),.856,z);
   accumulate(c,sum,vec2(-1.33,0.),.856,z);
   accumulate(c,sum,vec2(0.,1.33),.856,z);
   accumulate(c,sum,vec2(0.,-1.33),.856,z);
   accumulate(c,sum,vec2(-1.22,-1.22),.64,z);
   accumulate(c,sum,vec2(1.22,1.22),.64,z);
   accumulate(c,sum,vec2(1.22,-1.22),.64,z);
   accumulate(c,sum,vec2(-1.22,1.22),.64,z);
   gl_FragColor=c/sum;
 }