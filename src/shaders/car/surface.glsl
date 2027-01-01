
 int k=int(kind);
 bool cabin=cameraMode>3.5;
 bool mirror=k==46||k==66||k==67;
 bool painted=k==1||k==48;
 bool tire=k==32;
 bool polished=k==4||k==34||k==37||k==33||k==23||k==26;
 bool lamps=k==7||k==60;
 bool frontGlass=k==61;
 bool glass=lamps||frontGlass;
 float x=abs(L.x),h=L.y,z=L.z;
 vec3 n=normalize(N),e=normalize(cameraPosition-P);
 if(dot(n,e)<0.)n=-n;
 float fr=pow(1.-sat(dot(n,e)),4.);
 float ao=sat(A);
 float height=P.y-pos.y;
 vec4 sampleMap=texture2D(albedo,v);
 vec3 tex=sampleMap.rgb;
 vec3 base=vec3(.014,.014,.015);
 float gloss=.25,metal=.12,spec=.04,blur=2.27;
 // Inside the ceramic border of the windshield, only faint light
 // scattered by the instrument cowl reaches the eye.
 if(cabin&&k==44){
  int hand=L.x>0.?1:0;
  vec3 sky=windowRGB(hand,0)+.29*windowRGB(hand,2);
  vec3 reflected=.00185*min(sky,skylight)+.012*cabinReturn(L);
  gl_FragColor=vec4(reflected*(.45+.55*ao),1.);
  return;
 }
 // These fabric surfaces share a texture atlas with hard plastic, but do
 // not reflect the windows or the road like polished trim.
 if((interiorPart>20.5&&interiorPart<22.5)||(interiorPart>23.5&&interiorPart<25.5)){
  gl_FragColor=vec4(roofCloth(n,e,int(interiorPart+.5)),1.);
  return;
 }
 if(painted){base=paintTint;gloss=.46;metal=.14;spec=.032;}
 if(polished){base=vec3(.071,.077,.081);gloss=.89;metal=.78;blur=.79;}
 if(k==48){base=vec3(.008,.009,.011);gloss=.38;}
 if(k==2||k==5||k==52||k==55){base=tex*tex*.93+vec3(.003);gloss=.11;blur=2.5;}
 if(k==3||k==53||k==64){base=tex*tex;metal=.56;gloss=.94;blur=.65;}
 if(k==6||k==56||k==68)base=tex*tex*.33;
 if(k==14||k==17||k==18||k==30||k==65){base=vec3(.033);metal=.57;gloss=.65;}
 if(k==0||k==44||k==50){base=vec3(.015,.016,.018);gloss=.35;metal=.17;blur=1.46;}
 if(k==54){base=vec3(.20,.24,.255);gloss=.93;metal=.75;blur=.88;}
 if(glass){base=vec3(.005,.007,.010);gloss=.93;metal=.014;spec=.079;blur=.55;}
 if(k==8||lamps||k==49){base=vec3(.123,.0027,.0011);gloss=.86;blur=.79;}
 if(k==24||k==25||k==10||k==11||k==12||k==62||k==63){base=tex*tex*.83;gloss=.66;blur=.64;}
 if(k==27||k==28){base=vec3(.19,.194,.197);metal=.66;gloss=.77;blur=.79;}
 if(tire){base=vec3(.017,.018,.019);gloss=.092;blur=2.69;}
 if(k==38||k==39){base=vec3(.076,.073,.065);metal=.78;gloss=.5;blur=1.66;}
 if(k==41){base=vec3(.047,.093,.149);metal=.51;gloss=.64;blur=1.29;}
 vec2 saltUV=L.xz+L.y*vec2(.65,.77);
 vec3 salt=texture2D(cloud,saltUV*1.38).rgb;
 float exposed=painted?1.:0.;
 float rough=clamp(.055+.11*blur+.38*(1.-gloss),.07,.87);
 if(painted){
  // Fine metallic pigment sits below a satin clear coat. Road film collects
  // on the sills and lower doors and further broadens the reflection.
  float film=texture2D(drifts,saltUV*1.43).r;
  float spray=(1.-smoothstep(.24,.76,h))*smoothstep(.59,.87,x);
  float mica=texture2D(cloud,saltUV*2.35).b;
  float grain=(mica-.5)*.16+(salt.g-.5)*.07;
  base*=1.+grain;
  rough=(k==48?.417:.335)+.092*film+.123*spray-.09*grain;
  gloss*=1.-.28*spray;
 }
 if(lamps||frontGlass||polished)rough=.115;
 if(mirror)rough=.065;
 n=normalize(n+(salt-.5)*(.009*exposed));
 vec3 r=reflect(-e,n);
 float night=1.-step(.5,weatherMode);
 float drivingDark=night*(1.-uMenu);
 float facing=sat(dot(n,e));

 float horizon=smoothstep(.023,.405,height);
 float specAO=ao*(.32+.68*ao)*(.16+.84*horizon);
 float diffAO=mix(.04,1.,ao)*(.26+.74*horizon);
 vec3 ray=probeRay(P,r);
 vec3 ref=painted?paintReflection(ray,rough):environmentLobe(ray,rough);
 vec3 f0=mix(vec3(spec),base,metal);
 if(glass)f0=vec3(.042,.046,.05);
 if(tire)f0=vec3(.029);
 vec3 F=fresnelSchlick(facing,f0);
 // Masking between microfacets limits the grazing response of rough paint.
 if(painted)F=mix(f0,F,sq(1.-rough));
 vec3 glossWeight=F*(1.-.76*rough*rough)*mix(.19,1.,sat(gloss*1.35))*specAO;

 float gap=skyWindow(P);
 vec3 key=directSky(P,n,gap);
 vec3 irradiance=diffuseSky(n,gap)+key*sat(dot(n,keyDir));
 irradiance+=snowLamp(vehicleReturn(P,n));
 vec3 backLight=tail(P);
 float rearTrim=smoothstep(1.59,2.38,z);
 float splashMask=.14+.76*sat(.28-.74*n.y)+.38*fr;
 irradiance+=backLight*(.068+.36*rearTrim)*splashMask;
 vec3 diffuse=base*irradiance*(1.-metal*.65)*(1.-F)*diffAO;
 vec3 envSpec=glossWeight*ref;
 vec3 col=diffuse+envSpec;
 if(painted||polished||glass||metal>.54){
  float keyAmount=(weatherMode>1.5?.24:.76)*specAO*(painted?.61:1.);
  col+=key*keySpecular(n,e,rough,f0)*keyAmount;
 }
 float redLobe=exp(-abs(x-.622)*4.3-abs(z-2.27)*3.2-abs(h-.75)*5.5);
 col+=red*(.025*lit+.092*braking)*redLobe*(.18+.43*fr)*ao;
 if(mirror)col=ref*vec3(.64,.73,.77);
 if(cabin&&painted)col*=.67;
 float alpha=1.;
 if(lamps){
  float side=smoothstep(.556,.796,x);
  float bend=side*.035+.014*smoothstep(.36,.51,x)+.018*smoothstep(.56,.82,x);
  float y=h-bend;
  float lampEnd=smoothstep(.345,.406,x)*(1.-smoothstep(.766,.808,x));
  float joint=smoothstep(.0012,.0046,abs(x-.563-(h-.802)*.585));
  float halo=exp(-abs(y-.782)*32.)*lampEnd;
  float lineA=nearLine(y-.772,.0083)*smoothstep(.395,.451,x);
  float lineB=nearLine(y-.795,.0087)*smoothstep(.372,.403,x);
  float edge=nearLine(x-.749+.32*(y-.806),.008)*smoothstep(.756,.787,y)*(1.-smoothstep(.797,.817,y));
  float strength=lampEnd*joint*max(max(lineA,lineB),edge);
  float rearBrake=smoothstep(.556,.627,x)*(1.-smoothstep(.747,.789,x))*nearLine(h-.849-.22*(x-.6),.022);
  float rev=nearLine(h-.835,.009)*smoothstep(.392,.423,x)*(1.-smoothstep(.515,.53,x));
  col=col*.4+red*(lit*(.061*halo+.026*lampEnd+1.38*strength)+braking*(1.28*rearBrake+strength*.67));
  col+=vec3(.91,.935,.999)*rev*reverseLamp*1.75;
  alpha=.81;
 }
 if(k==62||k==63)col+=red*(lit*(.18+.32*tex.r)+.76*braking);
 if(k==25)col+=reverseLamp*1.39*vec3(.91,.97,.99);
 if(k==65)col*=.32;
 if(k==27)col+=white*lit*2.21;
 if(k==28){
  float lens=min(length(vec2(x-.543,h-.635)),length(vec2(x-.702,h-.65)));
  col+=lit*white*(.039+(.42+2.94*beam)*exp(-lens*49.));
 }
 if(k==61){
   float lens=min(length(vec2(x-.54,h-.638)),length(vec2(x-.7,h-.654)));
   col=col*.63+white*lit*(.023+1.8*exp(-lens*48.));
   alpha=.22;
 }
 if(k==1&&z>2.31){
   float plateGlow=exp(-abs(h-.514)*16.-max(.0,x-.226)*39.);
   col+=vec3(.017,.0185,.02)*plateGlow*lit*(1.-.871*drivingDark);
   col+=red*exp(-abs(x-.566)*7.-abs(h-.815)*26.)*(.02*lit+.026*braking);
 }
 if(k==64||k==3)col+=tex*tex*irradiance*.33*diffAO;
 bool insideTrim=k==2||k==5||k==6||k==68||(k>=50&&k<=56)||
                 ((k==0||k==4)&&x<.839&&z>-.95&&z<1.38&&transport.x>.001);
 if(cabin||insideTrim){
  // The painted sills below the doors face the footwells, out of the sky.
  bool sill=k==1&&h<.55&&z>-.97&&z<1.4;
  if(night>.5&&painted)col*=.072+.603*lit;
  if(mirror){
   vec2 st=k==46?vec2((L.x+.12)/.235,(h-1.153)/.0555):vec2((L.x+(k==66?1.0265:-.8458))/.181,(h-.9285)/.117);
   vec2 mUV=k==46?vec2(.5,.53)+(st-.5)*vec2(-.601,.453):vec2(k==66?.754:.246,.493)+(st-.5)*vec2(-.36,.653);
   vec3 mirrorGain=k==46?vec3(.117,.136,.146):vec3(.51,.55,.57);
   col=texture2D(sideMirror,vec2(mUV.x,clamp(mUV.y,.006,.994))).rgb*mirrorGain+.000022;
  }else if(insideTrim||sill||(cabin&&!painted&&x<.84&&z>-.95)){
   int part=int(interiorPart+.5);
   float contact=transport.x;
   float accessible=.1+.9*contact;
   bool seat=part>=1&&part<=4;
   bool doorHide=part==20||(part>=26&&part<=29);
   bool leather=seat||(part==7&&h<.61&&h>.285&&x>.152&&x<.219&&z>-.53);
   float grain=salt.g-.5;
   float dxSeat=abs(x-.403);
   if(leather){
    // Chestnut leather: darker bolsters, fine grain and two rows of thread.
    float bolster=smoothstep(.12,.179,dxSeat);
    base=mix(vec3(.147,.068,.057),vec3(.097,.041,.032),bolster)*(.88+.87*tex.r+.15*grain);
    float seam=abs(dxSeat-.157);
    float along=z;
    float mask=smoothstep(.35,.68,n.y);
    if(part==1||part==3){
     along=h;
     seam=abs(z-(part==3?.263+.19*(h-1.04):.097+.395*(h-.65)));
     mask=smoothstep(.53,.87,abs(dot(n,vec3(-carFwd.z,0.,carFwd.x))));
    }
    if(!seat){seam=abs(h-.49);mask=1.-smoothstep(.24,.54,abs(n.y));}
    float width=clamp(fwidth(seam),.0004,.006);
    float thread=1.-smoothstep(.00035,.00068+width*.65,abs(seam-.0021));
    float stitch=1.-smoothstep(.29,.43,abs(fract(along*183.)-.5));
    base*=1.-.33*mask*exp(-seam*940.);
    base=mix(base,vec3(.57,.438,.357),mask*thread*stitch*min(1.,.00136/width));
   }
   // Wrapped upper cap, padded insert, armrest and lower door pocket.
   // Surface colour and stitch coverage are applied before all light sources.
   float welt=0.;
   if(doorHide){
    bool frontDoor=z<.257;
    float along=z-(L.x>0.?.00365:0.);
    float d=along;
    float strand=0.;
    if(part==26){
     base=vec3(.035,.032,.031);
     // Follow the rolled edge above the speaker and the sweep of the rear cap.
     float contour=.828-.054*sq(d+.166)-.027*sq(max(.0,-d-.31)*2.8)
                   -.014*smoothstep(.094,.255,d);
     if(!frontDoor)contour=.881-.031*sq(d-.63)-.018*smoothstep(.962,1.08,d);
     float offset=h-contour-.0104;
     float end=frontDoor?smoothstep(-.688,-.595,d)*(1.-smoothstep(.20,.246,d)):
                        smoothstep(.366,.396,z)*(1.-smoothstep(.97,1.045,z));
     welt=exp(-abs(offset-.001)*609.)*end;
     strand=threadLine(abs(offset)-.0024,d*183.,.00058)*end;
    }else if(part==27){
     // Aniline chestnut, with a slightly darker roll at the recess.
     base=vec3(.17,.067,.039);
     float roll=frontDoor?smoothstep(.769,.815,h):smoothstep(.759,.803,h);
     base*=1.-.32*roll;
     if(frontDoor){
      vec2 lip=abs(vec2(d+.283,h-.728))-vec2(.082,.017);
      float crease=length(max(lip,0.));
      base*=.61+.39*smoothstep(.015,.056,crease);
     }
     base*=.78+.22*smoothstep(.54,.677,h);
    }else if(part==28){
     base=vec3(.131,.053,.031);
    }else if(part==20){
     base=vec3(.17,.067,.042);
     float edge=.526-.249*(d+.09)+.007*smoothstep(-.17,.105,d)
                  -.018*smoothstep(.089,.241,d)+.014*smoothstep(.359,.583,-d);
     float offset=h-edge+.0115;
     float end=smoothstep(-.55,-.485,d)*(1.-smoothstep(.083,.166,d));
     strand=threadLine(offset,d*189.,.00057)*end;
     welt=exp(-abs(offset+.0031)*540.)*end;
    }else{
     base=vec3(.024,.022,.021);
    }
    base*=1.-.46*welt;
    base=mix(base,part==26?vec3(.29,.215,.162):vec3(.39,.212,.118),strand);
   }
   if(part==5)base*=.36;
   // Coordinates in the steering plane before the wheel pivots. This also
   // keeps the leather seams and the Y-spoke inserts fixed under full lock.
   vec3 hub=L-vec3(-.4058,.825,-.428);
   vec2 grip=vec2(hub.x,dot(hub.yz,vec2(.94336,-.33178)));
   float gripDepth=dot(hub.yz,vec2(.33178,.94336));
   float wheelRadius=length(grip);
   float dxWheel=abs(grip.x);
   float fork=.010+.155*max(.0,grip.y+.166)+.023*sq(smoothstep(-.097,-.064,grip.y));
   float slot=.0037+.002*smoothstep(-.134,-.076,grip.y);
   bool stem=grip.y<-.062&&grip.y>-.168&&dxWheel<fork&&
             (dxWheel>slot||grip.y<-.1635)&&wheelRadius>.073;
   bool spoke=k==52&&part==0&&gripDepth>-.012&&
              (stem||(wheelRadius>.074&&wheelRadius<.0805&&grip.y<.012));
   bool lowerConsole=part==15&&z<-.39+.11*L.x;
   bool audioPanel=k==2&&x<.151&&z>-.601&&z<-.5&&h>.635&&h<.776;
   bool lid=lowerConsole&&h>.548;
   bool metalDetail=spoke||part==23||part==19||part==9||part==10||k==54||(k==4&&!lid);
   if(k==52)base=(part==18?vec3(.039,.041,.045):vec3(.026,.028,.032))*(.8+tex.r*1.52);
   if(metalDetail)base=vec3(.32,.33,.346);
   if(part==9)base*=mix(.081,.95,1.-facing);
   if(part==15)base=vec3(.164,.168,.174);
   if(part==11||part==12||lid||(audioPanel&&part!=9))base=vec3(.004,.0046,.0056);
   // The roof, beltline and instrument hood limit light from the windows.
   // Keep the footwells dark even with bright snow outside.
   float wheel=k>=50&&k<=56?1.:0.;
   float trim=metalDetail||k==53?1.:0.;
   float lacquer=lid||part==11||part==12||audioPanel?1.:0.;
   float brushed=max(trim,part==15&&!lid?1.:0.);
   float softLeather=leather||doorHide||k==52||k==55||part==7?1.:0.;
   float relief=0.;
   float grainSize=doorHide?(part==26?4.7:3.58):mix(4.5,3.54,softLeather);
   float amplitude=doorHide?.184:mix(.031,.091,softLeather);
   amplitude=mix(amplitude,.057,brushed)*mix(1.,.34,lacquer);
   if(detail>.5&&k!=56&&k!=6&&k!=68){
    n=trimNormal(L*grainSize,n,amplitude,brushed,doorHide?2.:0.,relief);
    facing=sat(dot(n,e));
    r=reflect(-e,n);
    base*=1.+relief*(doorHide?.92:.17+.19*softLeather+.18*brushed);
   }
   // Dry upholstery has a broad lobe. Keep defined reflections for the
   // badge, satin metal and the darker varnish of the centre console.
   float cabinRoughness=doorHide?.71:leather?.745:wheel>.5?.676:part==7?.77:.79;
   cabinRoughness=mix(cabinRoughness,k==53?.285:.41,brushed);
   cabinRoughness=mix(cabinRoughness,lid?.48:.50,lacquer);
   cabinRoughness=clamp(cabinRoughness+.086*relief,.24,.89);
   vec3 specBase=mix(vec3(.026),vec3(.31,.318,.334),trim);
   specBase=mix(specBase,vec3(.032),lacquer);

   float opening=smoothstep(.32,.93,h)*(1.-smoothstep(1.05,1.31,h));
   float door=smoothstep(.47,.8,x);
   vec3 at=(worldToLocal*vec4(P,1.)).xyz;
   vec3 localN=mat3(worldToLocal)*n;
   vec3 rayCar=mat3(worldToLocal)*r;
   float rim=pow(1.-facing,2.4);
   float upper=sat(.18+.64*localN.y+.18*localN.z);
   float hand=smoothstep(-.73,.73,at.x+.53*localN.x);
   float access=opening*(.32+.68*upper);
   vec3 front=mix(windowRGB(0,0),windowRGB(1,0),hand);
   vec3 high=mix(windowRGB(0,2),windowRGB(1,2),hand);
   vec3 left=windowRGB(2,0)*.81+windowRGB(2,2)*.34;
   vec3 rightPane=windowRGB(3,0)*.81+windowRGB(3,2)*.34;
   vec3 rear=windowRGB(4,0);
   // The cowl and the engine bay block both forward projectors.
   // Window visibility is independent of headlight state, even in fog.
   float openL=texelFetch(windowField,ivec2(2,0),0).a;
   float openR=texelFetch(windowField,ivec2(3,0),0).a;
   float clear=mix(openL,openR,hand);
   if(wheel>.5){
    front=skylight*(.17+.38*clear);
    high=skylight*(.61+1.54*clear);
    left=skylight*(.027+.133*openL);
    rightPane=skylight*(.027+.133*openR);
    rear=skylight*(.008+.036*clear);
   }else{
    front=min(front,skylight*.64);
    left=min(left,skylight*.31);
    rightPane=min(rightPane,skylight*.31);
    rear=min(rear,skylight*.58);
   }
   // The precomputed door visibility combines the two panes on each side.
   // Weight their optical transmission by proximity to the rear opening.
   float sideFilter=mix(.97,.155,smoothstep(-.038,.921,at.z+.19*localN.z));
   left*=sideFilter;rightPane*=sideFilter;
   vec3 road=skylight*(.083+.274*clear);
   vec3 bankL=skylight*(.066+.21*openL),bankR=skylight*(.066+.21*openR);
   // Integrate the visible solid angle of each opening in linear HDR.
   // Preserve the difference between a dark row of trees and an open bank.
   vec3 windLight=front*.74+high*.35;
   vec3 doorLight=mix(left,rightPane,hand);
   vec3 windowLight=mix(windLight,doorLight,.12+.59*door);
   vec4 view=apertures;
   if(wheel>.5){
    // Visibility on the turning rim is measured in wheel space. Redistribute
    // it by the current world normal, so the sky stays above the car.
    float turn=1.-sat(dot(normalize(faceLocal),localN));
    float exposure=max(.0,.13+.52*localN.y-.19*localN.z);
    float sideL=sat(.105-.197*localN.x+.02*localN.y);
    float sideR=sat(.026+.062*localN.x+.01*localN.y);
    vec4 moved=vec4(.16*sat(-localN.z),exposure,sideL,sideR)*contact;
    view=mix(view,moved,smoothstep(.002,.47,turn)*.87);
   }
   vec3 throughGlass=front*view.x+high*view.y+left*view.z+rightPane*view.w+rear*groundView.x;
   vec3 directRoad=road*groundView.y+bankL*groundView.z+bankR*groundView.w;
   // Static transfer, dynamic incident radiance. Keep the two opposing
   // door apertures separate even after a bounce under the dash.
   vec3 multi=(front*skyReturn.x+high*skyReturn.y+left*skyReturn.z+
               rightPane*skyReturn.w+rear*scatter.z)/24.+road*(scatter.w*.01);
   vec3 screenHaze=vec3(0.);
   vec3 indirect=cabinReturn(at+localN*.043);
   float visibility=.24+.76*contact;
   vec3 trapped=(multi+.56*indirect)*visibility;
   vec3 daylight=throughGlass+directRoad+trapped;
   if(part==7||part==6)base*=vec3(.81,.87,.94);
   if(part==10)base*=.29;
   vec3 keyThroughGlass=key*vec3(.72,.79,.80)*visibility;
   float incidenceKey=sat(dot(n,keyDir));
   // The hub and passenger AIRBAG stamp use the same material.
   bool embossed=(k==56&&abs(L.x+.4055)<.065)||(k==6&&L.x>.4);
   if(embossed)base=vec3(.031,.033,.036);
   if(doorHide){
    // Soft light from the opposite glazing reaches the vertical hide,
    // tapering into the storage pocket and the shadow under the armrest.
    vec3 other=L.x<0.?rightPane:left;
    float exposed=smoothstep(.33,.86,h)*contact;
    float toward=sat(.22-.68*sign(L.x)*localN.x+.29*localN.y);
    vec3 fill=windLight*.45+.43*other+.12*rear;
    daylight+=fill*exposed*toward*(part==26?.46:.73);
    daylight*=mix(.45,1.,smoothstep(.33,.58,h));
   }
   vec3 cabinDiffuse=daylight+keyThroughGlass*incidenceKey;
   col=base*cabinDiffuse*mix(1.,.72,trim);
   col+=keyThroughGlass*keySpecular(n,e,cabinRoughness,specBase)*(.35+.38*accessible);

   // Interior displays are independent emitters. Transfer includes the
   // instrument hood, the steering rim and the recessed screen bezel.
   vec3 dc=vec3(-.403,.855,-.684)-at;
   vec3 ds=vec3(.006,.898,-.669)-at;
   vec3 toCluster=dc*inversesqrt(max(.00001,dot(dc,dc)));
   vec3 toScreen=ds*inversesqrt(max(.00001,dot(ds,ds)));
   vec3 localView=mat3(worldToLocal)*e;
   float dialPower=instrumentPower();
   float navPower=.75*dialPower-.044;
   vec3 dialGlow=vec3(.077,.046,.026)*dialPower;
   vec3 navGlow=vec3(.026,.046,.072)*navPower;
   vec3 displayLight=dialGlow*scatter.x+navGlow*scatter.y;
   float nav=screenTransfer.y*sat(-toScreen.z)*.026/(.026+dot(ds,ds));
   float cluster=screenTransfer.x*sat(-toCluster.z)*.014/(.014+dot(dc,dc));
   if(nav>.025)col+=nav*navGlow*cabinHighlight(localN,localView,toScreen,cabinRoughness,.218,specBase);
   if(cluster>.025)col+=cluster*dialGlow*cabinHighlight(localN,localView,toCluster,cabinRoughness,.225,specBase);
   col+=displayLight*(base+.016+.034*rim);

   // Reproject glossy reflections into the side and front window frames.
   float winT=(-1.004+1.98*(at.y-.94)-at.z)/min(-.0001,rayCar.z-1.98*rayCar.y);
   vec3 winHit=at+rayCar*winT;
   float windscreen=smoothstep(.87,1.055,winHit.y)*(1.-smoothstep(1.165,1.34,winHit.y))*
                    (1.-smoothstep(.48,.84,abs(winHit.x)))*step(.0,winT);
   float paneT=(.82-.36*(at.y-.935)-sign(rayCar.x)*at.x)/max(.0001,abs(rayCar.x)+.36*rayCar.y);
   vec3 paneHit=at+rayCar*paneT;
   float pane=smoothstep(.86,1.02,paneHit.y)*(1.-smoothstep(1.14,1.34,paneHit.y))*
              smoothstep(-.89,-.53,paneHit.z)*(1.-smoothstep(.98,1.36,paneHit.z))*step(0.,paneT);
   pane*=mix(1.,.12,smoothstep(.285,.405,paneHit.z));
   float rearT=(1.34-1.96*(at.y-1.264)-at.z)/max(.0001,rayCar.z+1.96*rayCar.y);
   vec3 rearHit=at+rayCar*rearT;
   float back=smoothstep(.954,1.105,rearHit.y)*(1.-smoothstep(1.18,1.31,rearHit.y))*
      (1.-smoothstep(.41,.64,abs(rearHit.x)))*step(.0,rearT);
   float path=max(lowTransfer.r,max(lowTransfer.g,lowTransfer.b));
   float edgeLight=pow(1.-facing,3.8);
   vec3 reflectedWindow=vec3(0.);
   float glossPath=sat(windscreen+pane+back*.67);
   if(glossPath>.001&&max(trim,lacquer)>.5){
    float clarity=k==53?1.:trim>.5?.6:.31;
    vec3 incoming=wheel>.5?vec3(0.):environmentLobe(ray,mix(.55,.225,clarity));
    vec3 nearSide=mix(left,rightPane,smoothstep(-.16,.16,rayCar.x));
    vec3 average=windLight*windscreen+nearSide*pane+rear*back;
    float horizonCut=smoothstep(-.051,.095,rayCar.y);
    // Keep headlights from shining through the opaque cowl or door belt.
    incoming=min(incoming,(average*5.+high*.38)*horizonCut+
                 road*path*(1.-horizonCut)+trapped);
    float openingMask=smoothstep(.0,.068,dot(view,vec4(1.))+groundView.x);
    reflectedWindow=(wheel>.5?average:mix(average,incoming*glossPath,.5+.28*clarity))*openingMask;
    float fresnel=.021+.108*edgeLight;
    col+=reflectedWindow*visibility*(fresnel*(.36+.32*lacquer)+.12*trim);
   }

   // On a dry finish the visible solid angle of the apertures determines
   // the broad highlight. No sharp reflected pane edges on the leather.
   if(max(trim,lacquer)<.5){
    vec3 canopy=high*view.y+front*view.x;
    float sheen=sq(sat(.48+.52*rayCar.y));
    float textureGain=.96+(doorHide?.76:.23)*relief;
    float spread=doorHide?.018:leather?.011:softLeather>.5?.015:.008;
    vec3 broad=(daylight+displayLight)*(spread+(.014+.013*softLeather)*rim);
    broad+=canopy*((.011+.013*softLeather)*sheen);
    col+=broad*textureGain*(part==5?.13:1.);
    if(wheel>.5&&softLeather>.5){
     float crown=pow(sat(.18+.82*localN.y),3.);
     float side=sq(localN.x)*sat(.65+.44*localN.y);
     vec3 spill=localN.x<0.?left:rightPane;
     col+=visibility*(.021*crown*high+.036*side*spill);
     col+=dialGlow*(.043*cluster+.15*scatter.x)*sat(.47-.63*localN.y);
    }
   }
   if(leather||doorHide)col+=base*daylight*.36;
   vec3 cabinFill=daylight+displayLight+reflectedWindow*.14;
   // Double-stitched leather follows the arch of the centre stack.
   if(part==7&&z<-.3&&x<.34){
    float path=.168+.062*smoothstep(.565,.839,h)-.029*smoothstep(.836,.966,h);
    float across=x-path;
    float along=(h-.51*z)*154.;
    float fade=smoothstep(.574,.626,h)*(1.-smoothstep(.916,.944,h))*
               smoothstep(-.807,-.66,z)*(1.-smoothstep(-.476,-.375,z));
    float seam=threadLine(abs(across)-.00208,along,.00058)*fade;
    col*=1.-.55*fade*exp(-abs(across)*957.);
    col+=seam*vec3(.24,.204,.174)*(.25*windowLight+1.46*cabinDiffuse+.19*screenHaze);
   }
   // Coloured cross-stitching at the inside of the leather rim.
   if((k==52||k==55)&&part==0){
    float phase=atan(grip.y,grip.x)*28.01127;
    float inset=gripDepth-.0094;
    float hide=smoothstep(.142,.156,wheelRadius)*(1.-smoothstep(.168,.175,wheelRadius));
    hide*=smoothstep(.025,.056,abs(grip.y))*smoothstep(.025,.047,dxWheel+max(grip.y,0.));
    float slant=.00122*(2.*abs(fract(phase)-.5)-.5);
    float blue=threadLine(inset+.00135-slant,phase,.00073);
    float redStitch=threadLine(inset-.00135+slant,phase+.5,.00068);
    vec3 thread=vec3(.048,.175,.397)*blue+vec3(.38,.057,.044)*redStitch;
    col=col*(1.-.48*hide*exp(-abs(inset)*647.))+
        thread*hide*(.24*windowLight+1.21*cabinDiffuse+.085*screenHaze);
   }
   // Soft return from the instruments and backlit climate controls. The
   // orange component only reaches the controls, tunnel and inner spokes.
   vec3 buttons=vec3(-.017,.709,-.54)-at;
   float switchMask=.012/(.012+dot(buttons,buttons));
   float displayMask=.021/(.021+dot(ds,ds));
   float gaugeMask=.018/(.018+dot(dc,dc));
   vec3 cockpit=(vec3(.026,.005,.0008)*switchMask*dialPower+navGlow*displayMask*.36+
                 dialGlow*gaugeMask*.27)*accessible*opening;
   cockpit*=(.37+.63*upper)*.29;
   cabinFill+=cockpit;
   col+=cockpit*(base*.61+.006+.014*rim);
   if(metalDetail){
    float slope=rayCar.y-.16*rayCar.x;
    float strip=exp(-sq((slope-.36)*4.7))+.67*exp(-sq((slope+.21)*7.));
    float edge=sq(1.-abs(localN.z));
    vec3 source=windowLight*.245+daylight*.94+screenHaze*(.11+.375*upper)+.46*cockpit;
    // The thin milled edges pick up a strip of sky without lighting the
    // black plastic face of the frame like a solid piece of aluminium.
    float gleam=pow(sat(.28+.7*localN.y+.18*localN.x),5.);
    source+=gleam*(high+windLight)*.49;
    float finish=part==9?.21+.78*edge:part==10?.115+.85*edge:1.;
    if(spoke)finish*=1.44+.85*exp(-sq((dxWheel-.0095)*265.));
    if(part==17)finish*=1.18;
    if(part==23)finish*=1.51;
    if(part==10){
     float surround=abs(L.x-.009-.052*(h-.89))-(.161-.132*(h-.842));
     float lip=abs(max(surround,h-.956));
     float silverLip=1.-smoothstep(.0012,.0038,lip);
     col+=silverLip*(windLight+daylight+screenHaze)*.59;
    }
    col+=source*(.081+.32*strip+.086*edge+.09*rim)*finish*accessible*
         (.55+.45*upper)*(.94+.37*relief);
   }
   if(k==53){
    // Passive enamel under a clear lens, facing away from the headlamps.
    // The hub shields it from most of the instrument and snow reflections.
    vec3 enamel=.72*throughGlass+.54*trapped+.20*windLight+.088*screenHaze+
                .18*cockpit+.35*keyThroughGlass*incidenceKey;
    col=tex*tex*enamel+reflectedWindow*(.036+.22*edgeLight)*visibility;
   }
   if(lid){
    // Smoked clearcoat. A curved windscreen header is visible on the lid.
    col*=.33;
    float curve=rayCar.y-.29*rayCar.x;
    float band=exp(-sq((curve-.766)*18.))+.4*exp(-sq((curve-.81)*60.));
    float flatTop=smoothstep(.57,.905,localN.y);
    float edge=.13*pow(sat(1.-abs(localN.y)),3.);
    col+=cabinFill*(.006+.057*band)*flatTop;
    col+=(.82*windowLight+.68*cabinDiffuse+.8*screenHaze+cockpit)*edge;
   }


   // Pick out the satin lips at the leading edges of the vent vanes.
   if(k==2&&part==0&&x<.143&&x>.022&&h>.791&&h<.821&&z<-.581){
    float ledge=sat(.32+.7*localN.z-.23*localN.y);
    float blade=1.-smoothstep(.00052,.0016,abs(fract((h-.796)*109.)-.5)*.00917);
    col+=(windowLight+.73*screenHaze+cockpit)*(.035+.12*blade)*ledge;
   }
   if(part==19){
    vec2 d=vec2(dxWheel-.1246,grip.y-.0274);
    float mark=roundBox(d,vec2(.0046,.00085),.00038);
    if(grip.x>0.)mark=min(mark,roundBox(d.yx,vec2(.0046,.00085),.00038));
    // The +/- markings are painted, with no light source of their own.
    float ink=1.-smoothstep(-.00048,.00068,mark);
    col+=ink*(.38*daylight+.55*windowLight+.19*screenHaze+.45*cockpit);
    base+=ink*.35;
   }
   if(k==50){
    float keyLine=exp(-sq((grip.y+.0062)*480.));
    col+=cabinFill*(.066+.21*keyLine)*(.35+.65*upper);
   }
   // Evaluate each lens against the moving car-space normal and eye.
   // Preserve the near-black upholstery of the night preset. The
   // switchable reading lamps are evaluated separately below.
   float ambientLevel=smoothstep(.006,.06,skylight.g);
   col*=mix(wheel>.5?.14:.24,.82,ambientLevel);
   if(k==53)col+=tex*tex*vec3(.00056,.00047,.00041)*dialPower*4.5;
   vec3 printLight=windowLight*(.018+.046*access)+.125*cabinDiffuse;
   if(cabinLamp>0.&&part!=14&&x<.816){
    vec3 localEye=mat3(worldToLocal)*e;
    vec3 filament=readingTint*cabinLamp;
    float diffuse=0.;
    vec3 specLamp=vec3(0.);
    for(int source=0;source<2;source++){
     vec3 l;
     float invD;
     float flux=readingFlux(at,source==0?-1.:1.,l,invD);
     float nl=sat(dot(localN,l));
     if(flux<.00001||nl<=0.)continue;
     flux*=readingVisibility(source,at,localN,mix(transport.w,.95,wheel*.76));
     diffuse+=flux*nl;
     specLamp+=flux*cabinHighlight(localN,localEye,l,cabinRoughness,.014*invD,specBase);
    }
    if(diffuse>0.){
     vec3 direct=filament*mix(.37,1.,contact);
     vec3 lampAlbedo=min(base,vec3(.305))*mix(1.,.52,trim);
     if(leather||doorHide)lampAlbedo*=vec3(1.05,1.16,1.34);
     // Broad grazing reflection from satin polymers and leather.
     lampAlbedo+=rim*(.008+.012*wheel)*(part==5?.13:1.);
     col+=direct*(diffuse*lampAlbedo+specLamp*(.32+.54*trim));
     printLight+=direct*diffuse*.118;
    }
    if(hasCabinGI<.5){
     // Approximate a single diffuse return from the centre tunnel.
     vec3 d=at-vec3(0.,.59,-.31);
     col+=filament*base*accessible*(.0011/(.06+dot(d,d)));
    }
    if(part==8){
     float lens=distance(vec3(x,h,z),readingLens(1.));
     float core=1.-smoothstep(.004,.012,lens);
     float glass=1.-smoothstep(.0115,.0145,lens);
     col+=filament*(2.6*core+.61*glass+.035*exp(-lens*62.));
    }
   }

   if(k==6||k==56){
    // Both VOLUME legends and the right spoke rocker are ink, without LEDs.
    bool volume=k==56?(L.x>-.29&&z>-.45):(L.x>0.&&L.x<.025&&abs(h-.686)<.006);
    float bevel=clamp(2.*dFdy(sampleMap.a),-.32,1.45);
    if(sampleMap.a<.19)discard;
    if(k==56&&z<-.46)discard;
    if(embossed)col*=mix(1.,.57+bevel,sampleMap.a);
    else if(volume)col=printLight*tex*sampleMap.a;
    else if(k==6&&x<.02&&abs(h-.8186)<.005)col=vec3(.81,.021,.005)*tex*sampleMap.a*dialPower;
    else col=tex*sampleMap.a*(vec3(.359,.061,.006)*(.97*dialPower)+printLight*1.65);
   }
   // The switch legends and the F06 four analogue dials share an atlas.
   if(k==68){
    vec3 screenPrint=texture2D(albedo,v,-.57).rgb;
    float dial=L.x<-.227&&L.z<-.667?1.:0.;
    screenPrint=max(vec3(.0),(screenPrint-.074)*1.087);
    vec3 amber=vec3(.32,.048,.004);
    col=screenPrint*mix(amber,vec3(.86,.814,.727),dial)*dialPower;
    if(dial>.5){
     // Black dial faces under curved glass, with the brightest reflection
     // at the upper edge where the metal bezel catches the light.
     vec2 gauge=vec2(abs(L.x+.40325)-.05895,(h-.8664)*1.052);
     float radius=length(gauge);
     float bezel=1.-smoothstep(.00052,.00162,abs(radius-.0445));
     float glint=sat(.5+gauge.y*10.-gauge.x*7.);
     float glow=.34+.66*glint;
     vec3 silver=(vec3(.077,.071,.061)*dialPower+.74*windowLight)*glow*glow;
     float arc=smoothstep(.839,.845,h);
     col+=vec3(.001,.0011,.0013)*glow*dialPower+silver*(bezel*arc)*.29;
    }
   }
   gl_FragColor=vec4(col,1.);
   return;
  }
 }

 float snowCover,bodyCover;
 col=winterBody(col,n,k,bodyCover);
 col=rearPowder(col,n,k,snowCover);
 alpha=mix(alpha,1.,max(snowCover,bodyCover));
 gl_FragColor=vec4(col,alpha);
