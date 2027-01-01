
  uniform float scale,amount;uniform vec3 velocity;
  varying float alpha,defocus;varying vec3 tint;varying vec2 stretch;
  void main(){
   vec3 size=vec3(34.,14.,34.);
   float a=fract(position.x*1241.426+position.z*7.553);
   float mass=.08+.92*a*a*a;
   float t=tm;
   float phase=position.x*254.+position.z*93.;
   float fall=(.62+1.21*mass+.23*position.z);
   float rate=.89+mass*1.35;
   // In the sheltered forest a flake only changes its height. Tiny variations
   // of the normal change the glint, never its trajectory in world space.
   float flap=cos(t*rate*1.993+phase*.613);
   vec3 p=position*size-vec3(0.,fall*t,0.);
   // Move the wrap boundary behind the driver so the same flakes occupy the high beams
   // in the cockpit, bonnet and long chase views. World coordinates remain continuous.
   vec3 anchor=cameraPosition-vec3(viewMatrix[0][2],.24*viewMatrix[1][2],viewMatrix[2][2])*10.92;
   p=mod(p-anchor+size*.5,size)-size*.5;
   vec3 world=p+anchor;
   vec4 vp=viewMatrix*vec4(world,1.);
   gl_Position=projectionMatrix*vp;
   // Cull behind the lens and outside an expanded view before sampling
   // either projector. The margin covers the longest streak at low resolution.
   if(vp.z>-.2||any(greaterThan(abs(gl_Position.xy),vec2(1.16*gl_Position.w)))){
    gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;return;
   }
   vec2 r=world.xz-pos.xz;float z=dot(dir,r);float d=distance(world,cameraPosition);
   float x=dot(vec2(-dir.y,dir.x),r);
   float h=world.y-pos.y;
   
   float b=scatterLamps(world+vec3(0.,-.03,0.));
   float glint=.72+.28*abs(flap);
   vec3 skyBounce=skylight*1.6;
   if(weatherMode<.5)skyBounce=skylight*(.036+.22*skyWindow(world));
   if(canopyScale>0.&&detail>.5){
    vec3 q=(canopyVP*vec4(world,1.)).xyz*.5+.5;
    float visibility=texture(canopyMap,vec3(q.xy,q.z-.00039));
    float edge=1.-smoothstep(.36,.489,max(abs(q.x-.5),abs(q.y-.5)));
    skyBounce+=skyKey*(.46+.76*mass)*visibility*edge;
   }
   vec3 ambient=snowFill(world)*.66+skyBounce+snowLamp(min(1.87,.052*smoothstep(.00048,.013,b)+b*3.46));
   tint=lightSnowGrain(world,ambient)*glint;
   float f=max(.4,-vp.z);
   // The only non-vertical streaks are due to relative camera motion.
   vec3 flow=vec3(0.,-fall,0.);
   vec3 vEye=(viewMatrix*vec4(flow-velocity,0.)).xyz;
   vec2 offset=(vEye.xy+vp.xy/f*vEye.z);
   float pix=scale/f;
   float crystal=(.0019+.0079*mass)*(1.+.44*storm)*pix;
   defocus=clamp(.19+.89*(1.-smoothstep(.46,2.73,f)),.16,.94);
   float blur=(.0094+mass*.0054)*pix*defocus;
   float width=clamp(crystal+blur+.87+.36*storm*mass,1.13,19.);
   // Beyond the A-pillars, keep the passing snow short and subdued.
   // Use the car's frame so checking either mirror never moves the transition.
   float sideFlow=0.;
   if(cameraMode>3.5){
     vec2 ray=world.xz-cameraPosition.xz;
     float ahead=dot(dir,ray);
     float across=dot(vec2(-dir.y,dir.x),ray);
     float sideAngle=max(-across-.58*ahead,across-1.6*ahead)/max(.001,length(ray));
     sideFlow=smoothstep(-.16,.22,sideAngle)*smoothstep(2.,14.,length(velocity.xz));
   }
   float streak=min(38.,length(offset)*pix*mix(.0085,.0067,storm))*(1.-.56*sideFlow);
   float diameter=width+streak;
   stretch=offset/max(.001,length(offset))*streak/diameter;
   gl_PointSize=diameter;
   vec3 rel=abs(p)/(size*.5);
   float bounds=1.-smoothstep(.77,1.,max(max(rel.x,rel.z),rel.y));
   bounds*=1.-smoothstep(20.,31.,d);
   float pulse=.47+.47*mass;
   float foreground=smoothstep(.19,.62,d)*(1.-defocus*.74);
   float attenuation=clamp((crystal+.59)/width,.12,1.)*min(1.,width/diameter*1.48+storm*.76);
   float solid=step(h,1.51)*step(abs(x),.988)*step(abs(z),2.51);
   alpha=min(.93,foreground*bounds*amount*pulse*attenuation*(1.-solid));
   float nearFill=exp(-abs(h-1.42)*.55)*smoothstep(-2.,2.,z)*(1.-smoothstep(3.,7.,z));
   tint+=white*(.018+.056*storm)*lit*nearFill*glint;
   tint+=white*(.167*storm+.058)*smoothstep(.0,.034,b);
   float airborne=storm*.85*lit;
   float scatter=exp(-abs(h-1.6)*.61)*smoothstep(-8.,.0,z)*(1.-smoothstep(3.,16.,z));
   tint+=white*(.022*airborne*scatter*glint);
   alpha*=mix(1.,.846,storm)*(1.-.69*sideFlow);
   if(alpha<.001||vp.z>-.2){gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;}
  }