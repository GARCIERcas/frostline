
uniform samplerCube reflection;
uniform sampler2D sideMirror;
uniform vec3 paintTint;

varying vec4 transport,apertures,groundView,scatter,skyReturn;
varying vec3 lowTransfer,faceLocal;
varying vec2 screenTransfer;
varying float interiorPart;
float nearLine(float a,float w){return 1.-smoothstep(w-.0019,w+.0019,abs(a));}
float roundBox(vec2 p,vec2 b,float radius){vec2 q=abs(p)-b+radius;return min(max(q.x,q.y),0.)+length(max(q,0.))-radius;}
