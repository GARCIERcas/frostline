
 vec3 raw=texture2D(albedo,v).rgb;
 float deposit;
 vec3 substrate=raw*raw*(lit*(.052+.124*v.y)+skyIrradiance(P,normalize(N)));
 vec3 covered=rearPowder(substrate,normalize(N),97,deposit);
 gl_FragColor=vec4(covered,1.);