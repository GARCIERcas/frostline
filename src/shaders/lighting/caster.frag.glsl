
   varying vec3 direction;
   varying float surface;
   void main(){
    int part=int(surface+.5);
    float material=(part>=1&&part<=4)||part==20||part==27||part==28?1.:part==19?2.:0.;
    gl_FragColor=vec4(normalize(direction)*.5+.5,material*(64./255.));
   }