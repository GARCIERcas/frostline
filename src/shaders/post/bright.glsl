
 vec3 bright(vec2 uv){
 vec3 c=sampleAt(uv);float v=max(c.r,max(c.g,c.b));return min(c,vec3(3.2))*smoothstep(.105,.85,v);}
 void main(){
 vec2 h=delta*.88;
 vec3 c=bright(vUV+vec2(h.x,h.y))+bright(vUV+vec2(-h.x,h.y))+bright(vUV+vec2(h.x,-h.y))+bright(vUV-h);
 gl_FragColor=vec4(c*.25,1.);}