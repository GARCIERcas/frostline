
varying vec3 P,N,L;varying vec2 v;varying float A;
uniform float storm,weatherMode,fogDensity,lightPower;
uniform vec3 skylight;
uniform sampler2D skyVolume;
uniform vec3 pos,fog,white,eyePos,carFwd,red;
uniform vec2 dir;
uniform float tap,msaa,gain,tm,braking,reverseLamp,beam,lit,turn,phead,beamRoll,kind,probe,shadowSize,shadowsOn,detail,uMenu,cameraMode,flakeSpeed,snowS;
uniform sampler2D groove,fresh,ruts,rutsAO,drifts,cloud,frost,albedo,lampShadow,snowMap;
uniform mat4 shadowVP,shadowRight,worldToLocal;
uniform sampler2D projectors;
uniform vec4 snowSources[8];
uniform vec3 returnLight;
uniform sampler2D bounceField;
uniform vec3 volumeCells;
uniform float useBounce;

uniform vec3 keyDir,skyKey,probeOrigin;
uniform float canopyScale,probeLevel;
uniform mat4 vehicleVP,domeVP;
uniform sampler2D vehicleBlocker,domeDepth,windowField;
uniform float cabinLamp;
uniform mat4 canopyVP;
uniform highp sampler2DShadow canopyMap,vehicleDepth;

