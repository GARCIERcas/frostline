
 void main(){
 vec3 c=sampleAt(vUV)*.227027;
 c+=.316216*(sampleAt(vUV+delta*1.384615)+sampleAt(vUV-delta*1.384615));
 c+=.070270*(sampleAt(vUV+delta*3.230769)+sampleAt(vUV-delta*3.230769));
 gl_FragColor=vec4(c,1.);}