
 varying vec4 aData;varying vec3 light;
 void main(){
 vec2 q=gl_PointCoord-.5;
 float a=aData.z*14.+aData.w*1.24;
 vec2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
 float f=texture2D(drifts,r*.57+aData.z).r*.52+texture2D(drifts,r*1.4-aData.z).r*.42+texture2D(cloud,r*.125).g*.07;
 float cloudlet=f+.42*texture2D(drifts,r*.98+aData.z-.15*aData.w).r;
 float alpha=smoothstep(.0,.69,(.49-length(q))*(.21+cloudlet))*aData.y*clamp(cloudlet*1.85-.39,.0,1.);
 gl_FragColor=vec4(light,alpha*(.24+f*1.47));
 }