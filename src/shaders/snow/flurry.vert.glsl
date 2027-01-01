
   attribute vec4 site,flow;
   uniform float stormPixels,rush;
   varying vec2 brush;
   varying vec3 flakeLight;
   varying float opacity,trail,softness;
   void main(){
    vec3 head=(modelViewMatrix*vec4(site.xyz,1.)).xyz;
    float depth=-head.z;
    vec4 projected=projectionMatrix*vec4(head,1.);
    if(depth<.12||any(greaterThan(abs(projected.xy),vec2(1.33*projected.w)))){
     gl_Position=vec4(3.,3.,1.,1.);
     return;
    }
    // The heightened flurry is in front of the windscreen. The ordinary
    // world-space snowfall stays visible through the door windows.
    vec3 eye=site.xyz-transpose(mat3(modelViewMatrix))*head;
    vec3 sight=site.xyz-eye;
    // At the two A-pillars the bowed glass meets a common plane.
    // Clamp only the denominator, so sideways rays stay outside both seals.
    float den=1.896*sight.y-sight.z;
    float t=(eye.z+.551-1.896*(eye.y-1.11))/max(.001,den);
    vec3 hit=eye+sight*t;
    float margin=.704-.395*(hit.y-.938)-abs(hit.x);
    float front=smoothstep(-.045,.027,margin)*step(.001,den);
    if(front<=.001){gl_Position=vec4(3.,3.,1.,1.);return;}
    // Project both ends of a short exposure. Head-on flakes stay round
    // while flakes passing beside the eye get longer, softer streaks.
    float mass=site.w;
    float exposure=(.0063+.0036*rush)*(.91+.25*sin(47.*mass)+.13*mass);
    vec3 tail=head-mat3(modelViewMatrix)*flow.xyz*exposure;
    vec2 path=(tail.xy/max(.085,-tail.z)-head.xy/depth)*stormPixels;
    float pixels=length(path);
    vec2 axis=pixels>.001?path/pixels:vec2(0.,1.);
    float nearPane=1.-smoothstep(.38,2.95,depth);
    float size=stormPixels*(.0028+.0098*mass)/depth;
    float radius=clamp(.57+.46*size+nearPane*(.00235*stormPixels+.47),.74,12.);
    float lengthPx=min(pixels,stormPixels*(.078+.029*mass));
    trail=lengthPx/radius;
    brush=vec2(position.x*(1.+trail*.5)+trail*.5,position.y);
    vec2 along=(axis*brush.x+vec2(-axis.y,axis.x)*brush.y)*radius;
    head.xy+=along*(depth/stormPixels);
    gl_Position=projectionMatrix*vec4(head,1.);
    float farFade=1.-smoothstep(5.4,8.2,-site.z);
    float edge=1.-smoothstep(1.73,2.2,abs(site.x));
    float altitude=smoothstep(.78,.93,site.y)*(1.-smoothstep(1.96,2.41,site.y));
    // Test the same beam pattern, cut-off and shadows as distant snow.
    // The projected contribution vanishes behind the lamp housings.
    vec3 world=(modelMatrix*vec4(site.xyz,1.)).xyz;
    float beamFlux=scatterLamps(world);
    float backscatter=beamFlux/(.008+beamFlux);
    float roadView=.028+.053*smoothstep(.84,4.2,-site.z);
    vec3 returned=roadAtGlass(site.x)*roadView*lit;
    float flicker=.84+.16*cos(tm*(4.+mass*3.)+mass*55.);
    float skyFill=step(.5,weatherMode);
    vec3 indirect=min(skylight*1.31,vec3(.39,.55,.72));
    flakeLight=indirect+returned+white*(.24+.17*beam)*backscatter*(1.-.39*skyFill);
    opacity=(.24+.53*mass)*(.55+.45*sqrt(mass))*flow.w*farFade*edge*altitude*flicker;
    opacity*=front*mix(.48,1.,smoothstep(.16,1.3,depth))*(.36+.64*inversesqrt(1.+trail*.13));
    softness=nearPane;
   }