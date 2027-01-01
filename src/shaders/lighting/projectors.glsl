
// Sample the first visible surface of each projector. The warp reserves
// most samples for the small solid angle close to the high-beam cutoff.
layout(location=1) out vec4 bounceNormal;
uniform mat4 invLampL,invLampR;
uniform sampler2D lampSurface;
uniform vec2 strata;
void main(){
 float right=step(.5,vUV.x);
 vec2 grid=vec2(vUV.x*2.-right,vUV.y);
 vec2 u=grid*2.-1.;
 vec2 slope=.33+1.79*u*u;
 u*=.33+.59667*u*u;
 // Vertical center of the projection points 0.113 below the lamp axis.
 u.y+=.159*(1.-abs(u.y));
 slope.y*=1.-.159*sign(grid.y-.5);
 vec2 atlas=(u*.5+.5)*vec2(.5,1.)+vec2(.5*right,0.);
 float depth=textureLod(lampShadow,atlas,0.).x;
 vec4 surf=textureLod(lampSurface,atlas,0.);
 vec4 q=(right>.5?invLampR:invLampL)*vec4(u,2.*depth-1.,1.);
 vec3 localHit=q.xyz/max(.0001,q.w);
 vec3 a=lightSpace(pos+localHit);
 vec3 normal=normalize(surf.rgb*2.-1.);
 float side=right*2.-1.;
 vec3 lens=carFwd*2.215+vec3(-dir.y,beamRoll,dir.x)*(.622*side)+vec3(0.,.646+2.215*phead,0.);
 vec3 incident=localHit-lens;
 if(dot(incident,normal)>0.)normal=-normal;
 vec2 slopeRay=u*vec2(1.2141,.6745);
 float solidAngle=3.276*slope.x*slope.y/(strata.x*strata.y*pow(1.+dot(slopeRay,slopeRay),1.5));
 float watts=lamp(a,side)*dot(incident,incident)*lightPower*solidAngle*surf.a;
 watts*=smoothstep(.0,.83,a.z)*(1.-smoothstep(27.,48.,a.z))*.31831;
 if(depth>.99998||a.z<-.16)watts=0.;
 gl_FragColor=vec4(localHit+normal*.052,watts);
 bounceNormal=vec4(normal,1.+.45*solidAngle*dot(incident,incident));
}
