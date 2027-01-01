
  varying vec2 trail;varying vec4 pigment;varying float rot;
  void main(){
   vec2 p=(gl_PointCoord-.5)*vec2(1.,-1.);
   float h=clamp(dot(p,trail)/max(dot(trail,trail),.00001),-.5,.5);
   vec2 d=(p-trail*h)*2./max(.035,1.-length(trail));
   float r=length(d)*(.96+.12*sin(rot+d.x*5.-d.y*3.)+.09*sin(d.y*6.-d.x*3.));
   gl_FragColor=vec4(pigment.rgb,(1.-smoothstep(.31,.96,r))*pigment.a);
  }