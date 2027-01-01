
 attribute vec4 state;attribute vec3 tint;
 uniform float pixelScale;varying vec4 aData;varying vec3 light;
 void main(){
 vec4 vp=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*vp;
 gl_PointSize=clamp(pixelScale*state.x/max(.7,-vp.z),1.,380.);
 aData=state;light=tint;
 if(state.y<.00015){gl_Position=vec4(3.,3.,1.,1.);gl_PointSize=1.;}
 }