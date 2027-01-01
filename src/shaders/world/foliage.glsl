
 float dis=length(P-cameraPosition);
 if(probe<.5&&dis<1.46)discard;
 vec3 n=normalize(N);vec2 a=local(P);
 float seed=texture2D(drifts,P.xz*.19+vec2(P.y*.28,.0)).r;
 float speckle=texture2D(cloud,(P.xz+vec2(.31,-.77)*P.y)*.112).b;
 float grain=texture2D(cloud,(P.zy+vec2(.23,-.52)*P.x)*.33).g;
 float snow=0.,sky=.75,thin=0.,coverage=1.,needles=0.,snowDepth=.8;
 float threshold=probe>.5?.5:msaa>.5?.014:.456;
 vec3 albedoC=vec3(.113,.087,.064);
 if(kind==6.){
  vec3 a0=texture2D(albedo,v).rgb;
  float cov=a0.r;
  float grad=clamp(fwidth(cov),.12,.52);
  coverage=smoothstep(.285-grad*.61,.285+grad*.61,cov);
  if(coverage<threshold)discard;
  float brightness=clamp(a0.g/max(.4,cov),0.,1.);
  float frostMass=a0.b/max(.42,cov);
  float branchType=step(.51,v.y);
  float undercoat=sat(1.18*brightness-.12);
  float green=smoothstep(.04,.31,brightness+.137);
  float glade=sat(seed*.63+grain*.36+.17*speckle);
  float winter=smoothstep(.285,.65,frostMass+glade*.24+.062*n.y-.132);
  needles=branchType*(1.-winter);
  vec3 pine=mix(vec3(.013,.021,.017),vec3(.033,.061,.041),glade)*(.85+.45*green);
  vec3 wood=vec3(.086,.048,.027)*(.48+grain);
  albedoC=mix(wood,pine,branchType);
  snow=winter*(.66+.36*undercoat)*mix(.93,.73,branchType);
  snowDepth=mix(.44,.74,branchType)*(.41+.88*brightness)*(.29+.94*A);
  thin=.27;sky=.39+.46*sat(n.y+.28);
 }else if(kind==1.){
  vec3 dm=texture2D(albedo,v).rgb;
  float cov=dm.r+.46*dm.g+.19*dm.b;
  float grad=clamp(fwidth(cov),.13,.53);
  coverage=smoothstep(.46-grad*.64,.46+grad*.64,cov);
  if(coverage<threshold)discard;
  float c=.54*dm.g+.64*dm.b;
  snow=smoothstep(.856,1.126,c+.236*seed+.14*speckle+.18*n.y-.33)*.57;
  needles=1.-snow;
  albedoC=mix(vec3(.012,.024,.016),vec3(.028,.057,.032),.5*seed+.5*grain);
  thin=.5;sky=.63+.37*sat(n.y);
 }else if(kind==2.){
  vec3 slip=texture2D(fresh,(P.xz+P.yy*.35)*.48).rgb-.5;
  float scatter=seed*.54+speckle*.12+grain*.14;
  if(scatter+n.y*.135<.17)discard;
  n=normalize(n+vec3(slip.x,.0,slip.y)*1.3);
  snow=.74+.25*sat(n.y+.38*seed);sky=.64+.36*n.y;
 }else if(kind==3.||kind==4.){
  vec3 bark=texture2D(albedo,v).rgb;
  albedoC=kind==4.?mix(bark*bark,vec3(.4,.36,.33),.09):bark*bark*.78+vec3(.012,.008,.004);
  snow=smoothstep(.58,1.,n.y+seed*.33);
 }else{
  snow=smoothstep(.36,.92,n.y+seed*.34+.26*grain-.045);
  albedoC*=.6+.6*grain;
  if(kind==5.){snow=smoothstep(.015,.57,n.y+seed*.4+.19*grain-.13);thin=.27;}
 }
 vec3 surf=mix(albedoC,vec3(.79)*(.72+.46*seed+.13*grain),sat(snow));
 float up=sat(n.y*.48+.52);
 float occ=mix(.28,1.,A);
 float fill=(.12+.92*up*up)*sky;
 float low=smoothstep(.0,1.56,L.y);
 vec3 ambient=snowFill(P)*fill*mix(.54,.91,low)*occ*forestFill();
 ambient+=skylight*(.27+.73*occ)*(.56+.44*low)*(.63+.37*sky)*up*forestFill();
 ambient+=forestKey(P,n,L.y)*(.14+.86*occ)*(.34+.66*sky);
 vec3 p=pos+vec3(dir.x*2.15,.68,dir.y*2.15);
 vec3 l=normalize(p-P);
 float incidence=dot(l,n);
 if(kind==1.||kind==6.)incidence=abs(incidence);
 float sh=1.;
 float val=branchLight(P,P+l*.021,sh);
 float diff=.102+.72*sat(incidence)+thin*.31;
 vec3 light=snowLamp(1.57*val*diff*sh)*(.68+.32*occ);
 light*=1.+.044*needles;
 // Snow on the top of a twig receives a broad sky and ground bounce even at grazing angles.
 float mantle=smoothstep(.31,.971,snow);
 float hot=val*(.48+1.68*abs(incidence))*(.085+.915*sh)*(.42+.58*occ);
 float veil=val/(.041+val);
 float frostRadiance=(hot+.011*veil*sh)*(.56+.36*seed+.31*grain)*snowDepth*mix(.19,1.,smoothstep(.0,.034,val));
 vec3 snowLight=snowLamp(frostRadiance*1.12);
 ambient+=snowLamp(snowReturn(P,n)*(.39+.61*occ)*(.53+.33*thin)*forestBounce(P,val*sh));
 vec3 dry=albedoC*(ambient+light+.49*tail(P));
 vec3 coat=.965*(ambient+snowLight+.59*tail(P));
 vec3 col=mix(dry,coat,mantle);
 if(kind==3.||kind==4.)col=mix(surf*(ambient+light+.49*tail(P)),coat,mantle*.53);
 if(probe>.5)col*=1.08;
 float farTree=weatherMode<.5?(detail<.5?48.:detail<1.5?61.:73.):(detail<.5?54.:73.);
 float depthFog=smoothstep(farTree*.713,farTree,length(P.xz-pos.xz));
 gl_FragColor=vec4(forestMist(col,dis,depthFog),probe>.5?min(dis/96.,1.):(msaa>.5?coverage:1.));
