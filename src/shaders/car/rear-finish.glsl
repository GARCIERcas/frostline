// All coverage coordinates are in metres on the original shell. No time,
// weather, speed or world-space noise enters the deposition pattern.
vec3 rearPowder(vec3 clean,vec3 n,int part,out float cover){
 cover=0.;
 vec3 shell=part==97?vec3(L.x,.433+L.y*.991,2.481-.131*L.y):L;
 float x=abs(shell.x),h=shell.y,z=shell.z;
 bool glass=part==47;
 bool led=part==7||part==60;
 bool cap=part==92;
 bool plateFace=part==97;
 if(!cap&&!glass&&!led&&!plateFace&&!(part==1||part==0))return clean;
 if(z<1.22||h<.159)return clean;
 vec2 p=vec2(shell.x-.86*sign(shell.x)*min(0.,z-2.37)*smoothstep(.42,.85,x),h*.97-.71*z);
 vec2 f=p+vec2(.045,.018)*(texture2D(drifts,p*2.7).r-.56);
 vec3 grain=texture2D(cloud,f*vec2(.84,.72)).rgb-.5;
 float roll=texture2D(drifts,f*1.35).r-.56;
 float clod=texture2D(drifts,f*vec2(4.05,3.98)).r-.56;
 float packedIce=texture2D(drifts,f*vec2(1.49,.31)).r-.56;
 float grit=texture2D(drifts,p*12.7).r-.56;
 float noise=.83*roll+.62*clod+.45*grit+.29*packedIce+.26*grain.r+.12*grain.g;
 float deck=smoothstep(.868,.99,h);
 float ridge=exp(-sq((h-.648)*26.));
 float lip=exp(-sq((h-.312)*20.));
 float flank=smoothstep(.599,.957,x);
 float behind=smoothstep(1.27,2.12,z+flank*.083+noise*.35);
 float scatter=sat((.795+1.58*noise+.155*ridge+.124*lip-.157*flank)*behind);
 float gaps=smoothstep(.252,.739,scatter);
 if(cap){
  cover=1.;
 }else if(plateFace){
  float border=smoothstep(.021,.061,abs(h-.433))+smoothstep(.20,.259,x);
  float veil=.87+noise*1.25+.22*border+.37*packedIce;
  cover=.24+.76*smoothstep(.18,.68,veil);
 }else if(glass){
  // The heated rear pane is clear except for a thin crust along its seals.
  float seal=min(1.953-.314*x*x-z,min(.585-x-.044*smoothstep(1.04,1.257,h),z-1.304+.14*x*x));
  float width=.007+.038*(1.-smoothstep(1.012,1.044,h))+.052*noise;
  cover=1.-smoothstep(width-.008,width+.01,seal);
  if(cover<.001)return clean;
 }else if(led){
  float top=h-.823-.19*max(0.,x-.565);
  float mask=smoothstep(.003,.051,top+.066*noise);
  cover=mask*.76+.14*smoothstep(.14,.41,noise);
 }else{
  cover=mix(gaps,smoothstep(.21,.89,behind),.88*deck);
  cover*=smoothstep(.158,.322,h+noise*.135);
  if(part==0)cover*=.74*smoothstep(.30,.415,h);
  float emblem=length(vec2(x,h-.834));
  cover*=smoothstep(.042,.077,emblem+.037*noise);
  float recess=max(x-.252,abs(h-.435)-.06);
  cover*=.79+.21*smoothstep(-.012,.025,recess+.053*noise);
  if(cover<.001)return clean;
 }
 vec2 crystal=texture2D(fresh,p*3.27).rg-.56;
 vec2 fleck=texture2D(fresh,p*1.263+.7).rg-.56;
 vec3 side=vec3(-dir.y,0.,dir.x);
 vec3 facet=normalize(n+side*(.91*crystal.x+1.18*fleck.x+.26*grain.g)
             +(vec3(0.,.83,0.)+carFwd*.51)*(.78*crystal.y+1.27*fleck.y+.214*grain.b));
 float up=sat(.49+facet.y*.51);
 float ao=cap?.72+.28*A:mix(.17,1.,sat(A));
 float mass=sat(.58+clod*.95+grit*.57+roll*.97+grain.b*.23);
 float albedo=(.46+.44*mass+.16*up+.125*grain.g)*(.56+.44*ao);
 vec3 frost=skyIrradiance(P,facet)*albedo;
 // Spill falls away from the LED strips and the two plate lamps.
 float lampDist=length(vec3(1.14*max(0.,abs(x-.595)-.164),h-.813,1.28*(z-2.373+.192*x*x)));
 float glow=exp(-lampDist*15.)*(.46+.54*mass)*(.45+.55*ao);
 frost+=red*(.17*lit+.38*braking)*glow;
 frost+=vec3(.85,.91,1.)*reverseLamp*exp(-13.*lampDist)*.13;
 float plate=exp(-19.*abs(h-.509)-27.*max(.0,x-.187)-11.*abs(z-2.471));
 frost+=vec3(.05,.058,.068)*lit*plate*(.28+.47*up)*albedo;
 float sparkle=smoothstep(.411,.498,grain.g)*smoothstep(.16,.42,grain.b);
 float concavity=smoothstep(.03,.44,abs(roll-clod)+.32*abs(grain.b));
 frost*=.91+.29*mass+sparkle*.86-.16*concavity;
 return mix(clean,frost,cover);
}