
// The volume is stored as consecutive X/Y slices in a 2D atlas. XYZ is
// the incident first moment, W is the scalar irradiance before cosine loss.
uniform sampler2D samplesXYZ,samplesN;
uniform vec3 volumeCells;
uniform vec2 dir;
uniform float phead;
void main(){
 vec3 cell=vec3(mod(gl_FragCoord.x,volumeCells.x),gl_FragCoord.y,floor(gl_FragCoord.x/volumeCells.x)+.5);
 vec3 localPos=(cell-.5)/(volumeCells-1.)*vec3(24.,10.,40.)-vec3(12.,2.,5.);
 vec2 ground=localPos.z*dir+vec2(-dir.y,dir.x)*localPos.x;
 vec3 p=vec3(ground.x,localPos.y+phead*localPos.z,ground.y);
 ivec2 size=textureSize(samplesXYZ,0);
 vec4 incident=vec4(0.);
 for(int y=0;y<size.y;y++){
  for(int x=0;x<size.x;x++){
   vec4 lamp=texelFetch(samplesXYZ,ivec2(x,y),0);
   vec4 normal=texelFetch(samplesN,ivec2(x,y),0);
   vec3 d=lamp.xyz-p;
   float inv=1./(dot(d,d)+normal.w+1.5);
   vec3 l=d*sqrt(inv);
   float radiance=lamp.w*inv*max(0.,dot(normal.xyz,-l)+.045);
   incident+=vec4(l,1.)*radiance;
  }
 }
 gl_FragColor=incident;
}
