// Reflected light from the snow ahead, shared by flakes at and just outside
// the windscreen. The probe stores square roots, so blend in linear space.
const roadSnowGLSL = shader("glass/road-reflection.glsl");
var glassEdgeGLSL = shader("glass/edges.glsl");
const wetGlassGLSL = shader("glass/water.glsl");
var Yy = shader("glass/windshield.glsl"),
  vs = 560,
  cr = 120,
  xs = 0.004,
  ic = new Float32Array(vs * cr * 2),
  Ju = new Float32Array(ic.length),
  Kr,
  Fl;
