
  uniform sampler2D horizonMap;
  uniform vec2 planes;
  float metres(float depth){return planes.x/(1.-depth*planes.y);}
  void main(){
   vec4 original=texture2D(src,vUV);
   float z=metres(texture2D(zbuf,vUV).x);
   if(z>32.){gl_FragColor=original;return;}
   vec2 extent=vec2(textureSize(horizonMap,0));
   vec2 coord=vUV*extent-.5;
   vec2 origin=floor(coord+.5);
   vec4 sum=vec4(0.);
   float total=.00001;
   // Joint bilateral upsampling keeps ambient shadows against their caster.
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 grid=origin+vec2(float(x),float(y));
    vec2 uv=(grid+.5)/extent;
    vec2 d=grid-coord;
    float sampleDepth=metres(textureLod(zbuf,uv,0.).x);
    float dz=(sampleDepth-z)/(.006+z*.014);
    float weight=max(0.,1.-.39*dot(d,d))/(1.+dz*dz);
    sum+=textureLod(horizonMap,uv,0.)*weight;
    total+=weight;
   }
   vec4 incident=sum/total;
   vec3 base=max(original.rgb,vec3(0.));
   float ao=clamp(incident.w*1.52,0.,.68);
   float diffuse=1.-smoothstep(.16,1.08,luma(base));
   vec3 bleed=incident.rgb*(.041+.35*sqrt(min(vec3(.48),base)))*smoothstep(.82,1.9,z);
   gl_FragColor=vec4(base+diffuse*(bleed-base*ao),original.a);
  }
 