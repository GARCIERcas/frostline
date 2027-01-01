
 vec2 st=(P.xz+P.yy*vec2(.52,-.26));
 vec3 n=normalize(N);
 float top=max(0.,n.y);
 vec2 slant=P.xz+vec2(-.76,.81)*P.y;
 float clumps=texture2D(drifts,slant*1.77).r;
 float crumbs=texture2D(drifts,st*4.29+vec2(.16,.42)).r;
 float contour=clumps*.54+crumbs*.46;
 vec3 pillow=texture2D(cloud,(P.xz+vec2(.61,-1.27)*P.y)*.033).rgb-.5;
 vec3 ragged=texture2D(cloud,slant*.122).gbr-.5;
 float thickness=.325+.236*n.y+.082*A+.053*(1.-abs(v.x))+.66*(contour-.566)+.425*pillow.r+.263*ragged.r;
 // Erode the lower fringe in world coordinates. No screen-space or time-based dithering.
 if(thickness<.211)discard;
