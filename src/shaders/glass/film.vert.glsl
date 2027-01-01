
   attribute vec4 filmState;
   attribute float impact;
   varying float splash;
   varying vec4 fs;
   void main(){
    gl_Position=vec4(position.x/.75,position.y/.4375-1.,0.,1.);
    gl_PointSize=position.z;
    fs=filmState;
    splash=impact;
   }