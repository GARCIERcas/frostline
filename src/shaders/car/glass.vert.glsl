
 attribute float ao;
 void main(){
  L=position;
  P=(modelMatrix*vec4(position,1.)).xyz;
  A=ao;v=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }