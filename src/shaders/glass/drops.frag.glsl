
   uniform sampler2D hdr,zbuf;
   uniform vec2 viewport;
   uniform vec3 lampTint,skyLightTint;
   uniform float ev,inside,sky,lit;
   varying vec4 state;
   varying vec2 uvGrain;
   varying float shade;
   void main(){
    vec2 uv=gl_FragCoord.xy/viewport;
    if(texture2D(zbuf,uv).r<gl_FragCoord.z-.0004)discard;
    vec2 p=uvGrain;
    float s=state.w*41.7;
    float melt=state.z;
    p.y*=1.-.195*melt;
    float d=length(p);
    float rough=.076*sin(10.*p.x+s)*cos(8.*p.y-s)+.053*cos(7.*p.y+s)+.055*sin(5.*p.x+7.*p.y+s);
    float radius=d+rough*(1.-melt);
    float core=sqrt(max(0.,1.-melt));
    float edge=clamp(.51*fwidth(radius),.223,.43);
    float snowMask=1.-smoothstep(.59*core-edge,.699*core+edge,radius);
    float wetMask=1.-smoothstep(.47-edge,.544+edge,d);
    float mask=max(snowMask*core,wetMask*melt);
    if(mask<.008)discard;
    float light=min(1.,min(.21,sqrt(skyLightTint.g))+.11*lit+.41*step(.5,sky))*sqrt(ev);
    vec3 tint=mix(vec3(.81,.87,.976),pow(lampTint,vec3(.4545)),.47*lit);
    vec3 src=texture2D(hdr,uv).rgb;
    float source=sqrt(clamp(dot(src,vec3(.213,.72,.067)),0.,1.));
    float grain=.8+.23*state.w-.26*d+.36*rough;
    vec3 snow=mix(tint,vec3(.84,.923,1.),.76)*grain*(light*.52+.39*source)*shade;
    if(melt>.015){
     vec3 wet=texture2D(hdr,clamp(uv+p*vec2(.0021,.0036),vec2(.001),vec2(.999))).rgb;
     float shine=exp(-19.*dot(p-vec2(.21,-.37),p-vec2(.21,-.37)));
     float lip=exp(-33.*pow(abs(d-.55),2.))*max(.0,p.y);
     vec3 drop=pow(clamp(wet*ev*.65,0.,1.),vec3(.4545))+light*tint*(.265*shine+.207*lip+.025);
     snow=mix(drop,snow,clamp(snowMask*core/max(.001,mask),0.,1.));
    }
    gl_FragColor=vec4(snow,mask*state.y*mix(.52,.9,inside)*(1.-.25*melt));
   }