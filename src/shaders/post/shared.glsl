
 varying vec2 vUV;
 uniform sampler2D src,lightmap,zbuf;
 uniform vec2 delta;
 uniform float tick,strength,exposure,menu,moving;
 uniform mat4 reproject,clipToCar;
 vec3 sampleAt(vec2 uv){return texture2D(src,uv).rgb;}
 float luma(vec3 x){return dot(x,vec3(.23,.66,.11));}
 float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
