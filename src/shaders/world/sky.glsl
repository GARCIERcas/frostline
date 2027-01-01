
 vec3 D=normalize(P-cameraPosition);float y=max(.001,D.y);
 vec2 p=D.xz/(y+.09);float n=fbm(p*1.52)*.68+fbm(p*6.92)*.32;
 vec3 col=skyColor(D);
 col*=.45+1.12*n;col*=.83+.34*smoothstep(.18,.79,n);
 gl_FragColor=vec4(col,1.);