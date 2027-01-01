
 if(distance(P,cameraPosition)<1.46)discard;
 float coverage=1.;
 if(kind==1.||kind==6.){
  vec3 dm=texture2D(albedo,v).rgb;
  float cov=kind==6.?dm.r:dm.r+.46*dm.g+.19*dm.b;
  float width=kind==6.?clamp(fwidth(cov),.12,.52)*.61:clamp(fwidth(cov),.13,.53)*.64;
  float cut=kind==6.?.285:.46;
  coverage=smoothstep(cut-width,cut+width,cov);
  if(coverage<(msaa>.5?.014:.456))discard;
 }
 gl_FragColor=vec4(0.,0.,0.,coverage);
