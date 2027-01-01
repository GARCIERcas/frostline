
 vec2 puv=vec2((uv.x+8.)/16.+.5/512.,uv.y/128.+.5/3072.);
 float depth=texture2D(snowMap,puv).r;
 float lane=max(0.,abs(uv.x)-ao+.92);
 P.y-=smoothstep(.20,.93,depth)*(.042+.185*smoothstep(.0,1.49,lane))*(1.-smoothstep(5.5,7.8,abs(uv.x)))*(1.-smoothstep(54.,63.,abs(uv.y-snowS)));
 float edgeRidge=smoothstep(.025,.141,depth)*(1.-smoothstep(.18,.42,depth));
 P.y+=edgeRidge*.020*(1.-smoothstep(54.,63.,abs(uv.y-snowS)));