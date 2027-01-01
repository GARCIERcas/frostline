
uniform float sharpen,useMist;
uniform sampler2D atmosphere;
uniform float autoExposure,environmentMode;
uniform sampler2D evHistory;
float eyeGain(){
 // Black night keeps the user's exposure even when the headlamps go out.
 if(environmentMode<.5)return 1.;
 return autoExposure>.5?clamp(exp2(texelFetch(evHistory,ivec2(0),0).r),1.,1.43):1.16;
}
vec3 tonemap(vec3 x){
 // Shape the shoulder by peak intensity to retain the hue of lights.
 // A gentle toe exposes detail in dark leather without a grey black level.
 x=max(x,0.);
 float peak=max(x.r,max(x.g,x.b));
 if(environmentMode<.5){
  float roll=max(0.,peak-.5);
  float grey=min(peak,.5)+roll/(1.+2.*roll);
  vec3 dark=x*(grey/max(.00001,peak));
  return mix(dark,vec3(grey),.18*max(0.,1.-1./(1.+roll*.17)));
 }
 float toe=1.+.42/(1.+31.*peak);
 float q=peak*toe*1.12;
 float m=q/(1.+q);
 vec3 y=x*(toe*1.12/(1.+q));
 return mix(y,vec3(m),.30*smoothstep(1.15,9.,q));
}

