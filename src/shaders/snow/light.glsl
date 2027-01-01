
// A flake only catches a glint close to the lenses. The much broader pool
// projected onto the road would make the whole spray glow like a brake lamp.
vec3 lightSnowGrain(vec3 p,vec3 base){
 vec2 a=local(p);
 float behind=-a.y-2.336;
 if(behind<-.09||behind>2.8)return base;
 vec3 q=vec3(abs(a.x)-.654,p.y-pos.y-.812-phead*a.y-beamRoll*a.x,behind);
 float ds=dot(q,q);
 float visible=smoothstep(-.09,.18,behind);
 float glint=visible*(1.-smoothstep(.015,.49,ds))*(.12*lit+.25*braking);
 vec3 reverseLight=vec3(.39,.41,.43)*reverseLamp*visible/(1.+ds*ds);
 reverseLight*=1.-smoothstep(1.7,2.8,behind);
 return base+reverseLight+red*min(base.g,.014)*glint;
}
