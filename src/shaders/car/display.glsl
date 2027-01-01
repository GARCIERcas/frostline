
   vec2 st=screenFace>.5?(v-vec2(.5,.485))*vec2(1.054,1.14)+.5:v;
   vec3 c=texture2D(albedo,clamp(st,vec2(.002),vec2(.998)),-.57).rgb;
   c=pow(c,vec3(1.57+.15*screenFace))*brightness;
   float power=instrumentPower();
   c*=mix(power,.75*power-.044,screenFace);
   // Anti-reflective cover glass. The thin sky band follows the eye,
   // while the print underneath stays emissive and easy to read.
   vec3 eye=normalize(cameraPosition-P);
   vec3 ray=mat3(worldToLocal)*reflect(-eye,normalize(N));
   float grazing=pow(1.-abs(dot(eye,normalize(N))),3.);
   float band=1.-smoothstep(.056,.25,abs(ray.y-.265+.131*ray.x));
   vec3 sideLight=texelFetch(windowField,ivec2(ray.x<0.?2:3,0),0).rgb;
   vec3 topLight=texelFetch(windowField,ivec2(ray.x<0.?0:1,2),0).rgb;
   vec3 cover=mix(sideLight*sideLight,topLight*topLight,smoothstep(.1,.6,ray.y));
   vec3 reflected=cover*vec3(.006,.007,.008)*(.12+.88*band);
   vec3 glow=vec3(0.);
   if(cabinLamp>0.){
    vec3 at=(worldToLocal*vec4(P,1.)).xyz;
    float flux=readingDiffuse(at,mat3(worldToLocal)*normalize(N));
    glow=readingTint*(.0036*cabinLamp*flux)*(.13+.87*band);
   }
   c+=(reflected+glow)*(.65+.35*screenFace)*(1.+2.7*grazing);
   gl_FragColor=vec4(c,1.);