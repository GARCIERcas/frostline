
 uniform sampler2D frozenDepth;
 void main(){
  ivec2 pixel=ivec2(gl_FragCoord.xy);
  gl_FragColor=texelFetch(src,pixel,0);
  gl_FragDepth=texelFetch(frozenDepth,pixel,0).x;
 }