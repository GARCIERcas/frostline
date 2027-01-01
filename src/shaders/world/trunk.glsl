
 float gran=texture2D(drifts,st*.92+.124).r;
 vec2 grains=texture2D(fresh,st*.88).rg-.5;
 vec2 powder=texture2D(fresh,slant*.43+vec2(.325,.6)).rg-.5;
 float chip=texture2D(cloud,st*.27).r;
 n=normalize(n+.58*pillow+.28*ragged+vec3(.87*grains.x+.69*powder.x,.59*grains.y+.35*powder.x,.76*grains.y+.59*powder.y));

 float occ=(.058+.94*A)*clamp(.65+.38*smoothstep(.22,.6,thickness)+.35*pillow.r,.35,1.);
 vec3 l=normalize(pos+carFwd*2.15+vec3(.0,.68,.0)-P);
 float sh=1.;float val=branchLight(P,P+l*.025,sh);
 float lam=.106+1.55*sat(dot(n,l))+.38*top;
 float f=val*(.21+lam)*(.09+.91*sh)*(.54+.83*occ);
 float haze=val/(val+.037);
 vec3 light=snowLamp(f*1.092+haze*.009*occ*sh);
 vec3 ambient=snowFill(P)*(.195+.685*top)*occ*forestFill();
 float glazing=smoothstep(.842,.978,chip)*(1.-smoothstep(6.,16.,dis));
 float surf=(.386+.428*gran+.174*chip+.422*contour+.105*glazing+.35*pillow.r+.285*ragged.g)*(.58+.42*smoothstep(.209,.473,thickness));
 ambient+=skylight*(.24+.72*top)*(.19+.81*occ)*forestFill();
 ambient+=forestKey(P,n,L.y)*(.24+.76*occ);
 ambient+=snowLamp(snowReturn(P,n)*(.16+.79*occ)*forestBounce(P,val*sh));
 vec3 col=surf*(ambient+light+.54*tail(P));
 float farTree=weatherMode<.5?(detail<.5?48.:detail<1.5?61.:73.):(detail<.5?54.:73.);
 float depthFog=smoothstep(farTree*.713,farTree,length(P.xz-pos.xz));
 gl_FragColor=vec4(forestMist(col,dis,depthFog),probe>.5?min(dis/96.,1.):1.);
