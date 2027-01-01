
 void main(){
  int id=int(v.x+.5);
  vec3 n=paneNormalAt(L,id);
  float mu=sat(abs(dot(mat3(worldToLocal)*normalize(P-cameraPosition),n)));
  float rim=rimDistance(L,id);
  vec3 transmitted,second;
  float first;
  laminate(id,L,mu,rim,transmitted,first,second);
  transmitted*=1.-ceramic(id,L,rim);
  if(id==backlight)transmitted*=1.-.88*heater(L,rim);
  gl_FragColor=vec4(transmitted,1.);
 }
