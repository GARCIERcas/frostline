
   float hub=length(L.xy);
   vec3 tip=mix(vec3(.019,.010,.005),vec3(1.06,.048,.006),smoothstep(.004,.007,hub));
   gl_FragColor=vec4(tip*instrumentPower(),1.);