
   attribute vec3 site,motion;
   attribute vec4 cap;
   uniform float inside,eyeX;
   uniform vec2 viewport;
   varying vec4 state;
   varying vec2 uvGrain;
   varying float shade;
   void main(){
    state=cap;
    float side=sign(site.x);
    if(inside<.5&&side*eyeX<.735){gl_Position=vec4(3.,3.,1.,1.);return;}
    uvGrain=position.xy;
    vec4 v=modelViewMatrix*vec4(site,1.);
    vec3 n=normalize(mat3(modelViewMatrix)*vec3(side,.446,.013));
    vec3 a=normalize(mat3(modelViewMatrix)*vec3(.012*side,0.,1.));
    vec3 b=normalize(cross(a,n))*side;
    vec3 velocity=mat3(modelViewMatrix)*motion;
    float speed=length(velocity);
    float released=smoothstep(.061,.108,abs(motion.x));
    float pixel=max(.00001,-2.*v.z/(viewport.y*projectionMatrix[1][1]));
    float radius=cap.x*(1.-.38*cap.z);
    float size=max(radius,pixel*.747);
    state.y*=min(1.,radius*1.52/size);
    
    vec3 offset=mix(a*position.x+b*position.y,vec3(position.xy,0.),released)*size*1.43;
    if(released>.1){
     vec2 vecFlow=velocity.xy/max(.01,length(velocity.xy));
     offset.xy+=vecFlow*dot(position.xy,vecFlow)*min(pixel*8.,speed*.0018);
     state.y*=.79/(1.+speed*.063);
    }
    v.xyz+=offset;
    shade=.69+.31*abs(dot(n,normalize(-v.xyz)));
    gl_Position=projectionMatrix*v;
   }