
 attribute float ao;
 void main(){L=position;v=uv;A=ao;vec4 p=vec4(position,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
 #endif
 P=(modelMatrix*p).xyz;N=normalize(mat3(modelMatrix)*n);
 