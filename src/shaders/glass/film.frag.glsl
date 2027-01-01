
   varying float splash;
   varying vec4 fs;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    p.y=-p.y;
    float seed=fs.z*57.;
    float t=fs.y;
    float snow=fs.x;
    float tail=fs.w;
    float move=abs(tail);
    vec2 warp=p;
    warp.y+=.072*sin(5.*p.x+seed)+.034*sin(p.x*11.+seed*.3);
    warp.x+=.051*cos(seed+7.*p.y);
    float rad=length(warp);
    float angle=atan(p.y,p.x+.00001);
    float lump=sin(angle*3.+seed)*.098+cos(5.*angle+2.42*seed)*.082+cos(9.*angle+seed)*.065;
    float grit=sin(21.*p.x+sin(11.*p.y+seed))*cos(p.y*22.+seed);
    float icy=rad*(1.+lump+.132*grit);
    if(splash>.002){
     // A flake opens into a ragged rosette on contact, then melts.
     float fringe=sin(7.*angle+seed)*sin(11.*angle-seed);
     icy*=1.-splash*(.13+.23*fringe+.145*warp.y);
    }
    // Melt the jagged perimeter inward, retaining a snow core
    // above the transparent rim until the aggregate has almost drained.
    float core=sqrt(max(.0,snow));
    icy+=t*(.105*grit+.063*sin(seed+8.*p.y)+.062*p.y);
    float cap=(1.-smoothstep(.46*core,.70*core+.101,icy))*core;
    cap+=.19*snow*(1.-smoothstep(.61*core,.94*core,icy))*smoothstep(.06,.68,grit+.18*lump);
    cap*=.872+.125*grit+.111*sin(7.*p.y+seed);
    float elong=1.05+move*.40;
    vec2 d=vec2(p.x*(1.+move*.23),(p.y+.135*tail)/elong);
    d.x+=.057*(sin(seed+3.4*p.y)-sin(seed));
    float size=(.493+.047*sin(seed))*(.73+.27*sqrt(t));
    float bead=length(d)/size;
    float water=sqrt(max(0.,1.-bead*bead))*t;
    float line=smoothstep(.04,.43,sign(tail)*p.y)*(1.-smoothstep(.57,.98,sign(tail)*p.y));
    water+=move*line*t*.46*(1.-smoothstep(.029,.21,abs(d.x)));
    float rim=(1.-smoothstep(.63,1.31,bead))*t;
    cap*=1.+.26*splash;
    rim+=splash*.39*(1.-smoothstep(.06,.19,abs(rad-.65-lump)));
    gl_FragColor=vec4(cap,water,rim,1.);
   }