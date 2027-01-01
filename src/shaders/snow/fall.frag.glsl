
  varying float alpha,defocus;varying vec3 tint;varying vec2 stretch;
  void main(){
   vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
   float h=clamp(dot(p,stretch)/max(.000001,dot(stretch,stretch)),-.5,.5);
   float d=length(p-stretch*h)*2./max(.038,1.-length(stretch));
   float a=1.-smoothstep(.06,.97,d);
   float b=1.-smoothstep(.62,1.,d);
   gl_FragColor=vec4(tint,alpha*mix(a,b,defocus*.55));
  }