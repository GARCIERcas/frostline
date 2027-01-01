
   attribute float cabinPart;
   varying vec3 direction;
   varying float surface;
   void main(){
    direction=mat3(modelMatrix)*normal;
    surface=cabinPart;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }