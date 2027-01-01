
   uniform samplerCube reflection;
   uniform sampler2D lastLight;
   uniform float elapsed;
   void main(){
    float i=floor(gl_FragCoord.x);
    float side=mod(i,2.)*2.-1.;
    // Row 2 separates the steep sky above the scuttle from snow visible
    // through the near door glass. These vary independently in the forest.
    bool extra=gl_FragCoord.y>2.;
    bool front=i<2.,back=i>3.,low=gl_FragCoord.y>1.&&!extra;
    vec3 right=vec3(-dir.y,0.,dir.x);
    vec3 axis=front?normalize(carFwd+.235*side*right):back?-carFwd:right*side;
    // The lower row samples the two footprints and the left and right
    // verges. They do not share the diffuse sky aperture of the upper row.
    if(low&&!back)axis=normalize(carFwd+side*right*(front?.115:.59));
    if(extra&&!front&&!back)axis=normalize(side*right+.28*carFwd);
    vec3 across=vec3(-axis.z,0.,axis.x);
    vec3 opening=pos+axis*(front?.82:back?1.49:.85)+vec3(0.,1.16,0.);
    float gap=skyWindow(opening);
    vec3 energy=vec3(0.);
    float weight=0.;
    float lod=clamp(probeLevel-(low?5.4:4.83),1.,6.);
    // Include the shoulders and the lower fringe of the treetops. Mask out
    // the near snow that the bonnet and door panels hide from occupants.
    for(int y=0;y<6;y++){
     float t=(float(y)+.5)/6.;
     float pitch=low?mix(front?-.194:-.112,front?-.038:.079,t):mix(.049,front?.46:.54,t);
     if(extra)pitch=front?mix(.42,1.52,t):mix(-.315,-.053,t);
     for(int x=0;x<9;x++){
      float k=(float(x)-4.)*.25;
      float spread=low?(front?.185:.29):(front?.55:.86);
      vec3 view=axis+across*k*spread;
      vec3 ray=view+vec3(0.,pitch+phead*dot(view,carFwd)+beamRoll*dot(view,right),0.);
      float w=(1.-.55*k*k)/(1.+abs(pitch)*(extra?1.6:3.));
      vec3 light=textureLod(reflection,ray,lod).rgb;
      energy+=min(light,vec3(1.25))*w;
      weight+=w;
     }
    }
    energy/=weight;
    // The thin glass absorbs a little more red than blue. Square-root
    // encoding keeps dim moonlight usable on RGBA8-only WebGL devices.
    energy*=back?vec3(.078,.085,.088):vec3(.89,.96,.985);
    // The cube updates one face at a time. Soften these steps in linear
    // radiance, with a faster response for nearby illuminated snow.
    if(elapsed>0.){
     vec3 prev=texelFetch(lastLight,ivec2(gl_FragCoord.xy),0).rgb;
     energy=mix(energy,prev*prev,exp(-elapsed*(low?26.:14.)));
    }
    gl_FragColor=vec4(sqrt(energy),gap);
   }
  