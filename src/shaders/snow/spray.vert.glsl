
  attribute vec3 values,direction;
  uniform vec3 move;
  uniform float pixelScale;
  varying vec2 trail;
  varying vec4 pigment;
  varying float rot;
  void main(){
   vec4 vp=viewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*vp;
   float f=max(.55,-vp.z);
   vec3 speed=(viewMatrix*vec4(direction-move,0.)).xyz;
   vec2 flow=(speed.xy+vp.xy*speed.z/f);
   float dia=clamp(pixelScale*values.x/f+.62,.85,9.);
   float len=clamp(length(flow)*pixelScale*.0056/f,0.,12.);
   gl_PointSize=dia+len;
   trail=flow/max(length(flow),.001)*len/(dia+len);
   float z=1.-smoothstep(8.,20.,f);
   float a=values.y*z*min(1.,dia*1.72/(dia+len));
   // Fine powder reflects the sky and the light scattered by nearby snow.
   float skyGap=skyWindow(position);
   vec3 ambient=skylight*(weatherMode<.5?.43+.83*skyGap:.82);
   vec3 fleck=mix(ambient,vec3(ambient.g),.37)+snowFill(position)*1.2+snowLamp(headlights(position)*.86);
   vec3 color=lightSnowGrain(position,fleck);
   pigment=vec4(color*(.53+.85*values.z),a);rot=values.z*6.28;
  }