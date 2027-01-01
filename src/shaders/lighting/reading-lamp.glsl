
const vec3 readingTint=vec3(1.,.582,.295);
vec3 readingLens(float side){return vec3(${readingLens.toArray()})*vec3(side,1.,1.);}
float readingFlux(vec3 p,float side,out vec3 l,out float invD){
 vec3 delta=readingLens(side)-p;
 float d2=max(dot(delta,delta),.0036);
 invD=inversesqrt(d2);
 l=delta*invD;
 // Aim just outboard of the selector. A diffusing lens gives a soft
 // 29 degree beam (full width at half power). Its rim cuts grazing rays.
 vec3 axis=-vec3(${readingAim.toArray()})*vec3(side,1.,1.);
 float mu=max(0.,dot(l,axis));
 float beam=pow(mu,22.)*smoothstep(.48,.78,l.y);
 return .59*beam/d2;
}
float readingDiffuse(vec3 p,vec3 n){
 vec3 l;
 float invD;
 float flux=readingFlux(p,-1.,l,invD);
 float sum=flux*max(0.,dot(n,l));
 flux=readingFlux(p,1.,l,invD);
 return sum+flux*max(0.,dot(n,l));
}
