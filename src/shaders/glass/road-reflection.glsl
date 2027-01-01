
vec3 roadAtGlass(float x){
 vec3 l=texelFetch(windowField,ivec2(0,1),0).rgb;
 vec3 r=texelFetch(windowField,ivec2(1,1),0).rgb;
 return mix(l*l,r*r,smoothstep(-.68,.68,x));
}
