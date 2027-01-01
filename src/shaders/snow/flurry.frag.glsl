
   varying vec2 brush;
   varying vec3 flakeLight;
   varying float opacity,trail,softness;
   void main(){
    vec2 q=vec2(brush.x-clamp(brush.x,0.,trail),brush.y);
    float d=dot(q,q);
    float falloff=1.-smoothstep(.018,1.,d);
    float core=1.-smoothstep(0.,.26,d);
    float taper=1.-.62*smoothstep(0.,1.,brush.x/(trail+.16));
    float shape=mix(.56*falloff+.44*core,falloff*falloff,softness);
    gl_FragColor=vec4(flakeLight,opacity*shape*taper);
   }