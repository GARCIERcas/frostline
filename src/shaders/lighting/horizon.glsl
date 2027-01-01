
  uniform vec4 projection;
  uniform vec2 planes;
  uniform float angleStep,detail;
  vec3 viewPoint(vec2 uv){
   float d=textureLod(zbuf,uv,0.).x;
   float z=planes.x/(1.-d*planes.y);
   return vec3((uv*2.-1.+projection.zw)*projection.xy,-1.)*z;
  }
  vec3 tangentAt(vec3 p,vec2 uv,vec2 d){
   vec3 a=viewPoint(uv+d)-p,b=p-viewPoint(uv-d);
   return dot(a,a)<dot(b,b)?a:b;
  }
  void main(){
   vec2 uv=(floor(vUV/delta)+.5)*delta;
   vec3 p=viewPoint(uv);
   float depth=-p.z;
   if(depth>32.){gl_FragColor=vec4(0.);return;}
   vec3 dx=tangentAt(p,uv,vec2(delta.x,0.));
   vec3 dy=tangentAt(p,uv,vec2(0.,delta.y));
   vec3 n=cross(dx,dy);
   n*=inversesqrt(max(1.e-19,dot(n,n)));
   float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   float radius=min(1.34,.10+.148*depth);
   float pixelSize=2.*depth*projection.y*delta.y;
   float reach=clamp(radius/pixelSize,5.,.123/delta.y);
   float phase=(hash+angleStep)*1.047198;
   vec2 axis=vec2(cos(phase),sin(phase));
   vec4 sum=vec4(0.);
   int count=detail>1.5?5:3;
   float epsilon=.0032+.36*pixelSize;
   for(int i=0;i<6;i++){
    float skyline=0.;
    float jitter=fract(hash*3.1+float(i)*.428+angleStep);
    for(int j=0;j<5;j++){
     if(j>=count)break;
     float f=(float(j)+.36+.63*jitter)/float(count);
     vec2 st=uv+round(axis*(1.45+f*f*reach))*delta;
     if(any(greaterThan(abs(st-.5),vec2(.5))))break;
     vec3 line=viewPoint(st)-p;
     float d2=max(dot(line,line),.0000001);
     float attenuation=max(0.,1.-d2/(radius*radius));
     float horizon=(dot(n,line)-epsilon)*inversesqrt(d2)-.078;
     float cover=max(0.,horizon)*attenuation;
     // A hidden angular interval contributes only once. Gather the
     // incoming radiance of the first surface covering that interval.
     float sector=max(0.,cover-skyline);
     if(sector>0.){
      vec4 source=textureLod(src,st,0.);
      vec3 bounce=source.rgb/(1.+2.45*luma(source.rgb));
      sum+=vec4(bounce,1.)*sector*clamp(source.a,.1,1.);
      skyline=cover;
     }
    }
    axis=mat2(.5,.8660254,-.8660254,.5)*axis;
   }
   float fade=1.-smoothstep(20.,32.,depth);
   gl_FragColor=sum*(fade/6.);
  }
 