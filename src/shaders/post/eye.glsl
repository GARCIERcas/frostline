
    varying vec2 vUV;
    uniform sampler2D src;
    uniform vec2 delta;
    uniform float radius,motion,gaze;
    void main(){
     vec2 q=2.*vUV-1.;
     q.y-=gaze*(.077+.064*motion);
     float eccentricity=length(q*vec2(1.,.72));
     float amount=smoothstep(.41-.09*motion,1.08,eccentricity);
     vec3 sharp=texture2D(src,vUV).rgb;
     if(amount<.015){gl_FragColor=vec4(sharp,1.);return;}
     vec2 stride=delta*(radius*amount);
     vec2 a=stride*vec2(.51,.21),b=stride*vec2(-.21,.51);
     vec2 c=stride*vec2(.383,.924),d=stride*vec2(-.924,.383);
     vec3 nearRing=texture2D(src,vUV+a).rgb+texture2D(src,vUV-a).rgb+
       texture2D(src,vUV+b).rgb+texture2D(src,vUV-b).rgb;
     vec3 farRing=texture2D(src,vUV+c).rgb+texture2D(src,vUV-c).rgb+
       texture2D(src,vUV+d).rgb+texture2D(src,vUV-d).rgb;
     vec3 peripheral=sharp*.124+nearRing*.144+farRing*.075;
     gl_FragColor=vec4(mix(sharp,peripheral,smoothstep(.0,.51,amount)),1.);
    }