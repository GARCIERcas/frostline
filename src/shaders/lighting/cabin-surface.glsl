
  uniform sampler2D lining;
  uniform mat4 carPose;
  layout(location=1) out vec4 bounceDir;
  layout(location=2) out vec4 bounceColor;
  // Low discrepancy hemisphere samples from the roof, with near-horizontal
  // directions clipped to the coverage of the dome camera.
  void main(){
   float index=floor(gl_FragCoord.x)+16.*floor(gl_FragCoord.y);
   float y=.214+.786*(index+.5)/192.;
   float angle=index*2.39996323;
   vec2 axis=vec2(cos(angle),sin(angle))*sqrt(1.-y*y);
   vec3 line=vec3(axis.x,-y,axis.y);
   vec3 source=vec3(0.,1.181,-.179);
   vec4 q=domeVP*vec4(source+line,1.);
   vec2 uv=q.xy/q.w*.5+.5;
   float z=textureLod(domeDepth,uv,0.).x;
   float range=.028/((1.-z*(1.-.028/8.))*y);
   vec3 p=source+range*line;
   gl_FragColor=vec4(0.);
   bounceDir=vec4(0.);
   bounceColor=vec4(0.);
   if(abs(p.x)>.83||p.z< -1.02||p.z>1.47||p.y<.14||range<.09)return;
   vec4 s=textureLod(lining,uv,0.);
   vec3 n=normalize(s.xyz*2.-1.);
   if(dot(n,line)>0.)n=-n;
   float facing=max(.085,-dot(n,line));
   float code=round(s.a*255.);
   vec3 reflectance=code>=128.?vec3(.21,.22,.24):code>=64.?vec3(.175,.077,.049):vec3(.041,.042,.044);
   vec3 world=(carPose*vec4(p,1.)).xyz;
   vec3 normal=mat3(carPose)*n;
   // Sky, snow and display bounces already arrive through the per-vertex
   // transfer. Gather only the moving key and reading lamps here.
   vec3 daylight=directSky(world,normal,skyWindow(world))*sat(dot(normal,keyDir))*.72;
   float d2=range*range;
   float area=min(.052,.02572*d2/facing);
   vec3 lamp=readingTint*cabinLamp*readingDiffuse(p,n);
   vec3 exitance=(daylight+lamp)*reflectance;
   gl_FragColor=vec4(p+.008*n,area);
   bounceDir=vec4(n,1.);
   bounceColor=vec4(exitance,1.);
  }