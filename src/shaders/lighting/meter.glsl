
  uniform float cameraMode;
  void main(){
   vec3 sum=vec3(0.);
   for(int y=0;y<4;y++)for(int x=0;x<4;x++){
    vec2 uv=vUV+(vec2(x,y)-1.5)/vec2(48.,28.);
    float d=textureLod(zbuf,uv,0.).x;
    float view=cameraMode>3.5?mix(.12,1.,smoothstep(.95,.98,d)):1.;
    vec2 pos=(uv-vec2(.5,.52))*vec2(1.44,2.);
    float weight=view*(1.-.72*smoothstep(.9991,1.,d))/(.24+dot(pos,pos));
    float light=clamp(luma(textureLod(src,uv,0.).rgb),.0014,1.05);
    sum+=weight*vec3(log2(light),light,1.);
   }
   gl_FragColor=vec4(sum*.0625,1.);
  }