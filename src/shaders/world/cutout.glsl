
 if(kind==6.&&texture2D(albedo,v).r<.31)discard;
 if(kind==1.){
 vec3 detailMap=texture2D(albedo,v).rgb;
 float alpha=detailMap.r+.46*detailMap.g+.19*detailMap.b;
 if(alpha<.54)discard;
 }
