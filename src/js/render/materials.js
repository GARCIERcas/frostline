var environmentGLSL = shader("lighting/environment.glsl");
// Both recessed lenses, in car space. The surface shader, diffuse bounce
// and glass all sample the same beam, including on a banked road.
const readingLens = vt(0.062, 1.2, -0.179),
  readingAim = vt(0.16, -1, -0.38).normalize();
const readingLightGLSL = shader("lighting/reading-lamp.glsl");
const cabinMaterials = shader("car/cabin.glsl");
var Vi = shader("shared/uniforms.glsl"),
  _o = shader("shared/lighting.glsl")
    .replaceAll("smootHstep", "smoothstep")
    .replace("smoothstep(107.,70.,a.z)", "(1.-smoothstep(70.,107.,a.z))");
function pi(n, e = {}, t = "", i = {}, s = "") {
  let r = new It({
    uniforms: { ...$, ...i },
    side: ln,
    vertexShader:
      Vi +
      s +
      (s === B_
        ? "attribute vec4 cabinRays,apertureRays,groundRays,bounceRays,returnRays;attribute float cabinPart;attribute vec3 snowRays;attribute vec2 ledRays;"
        : "") +
      shader("shared/surface.vert.glsl") +
      t +
      `
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
 `,
    fragmentShader:
      Vi +
      s +
      _o +
      (s === B_
        ? environmentGLSL + cabinMaterials + rearFinish + bodyFinish
        : n === snowSkin || n === plateSkin
          ? rearFinish
          : "") +
      `
void main(){
` +
      n +
      `
}`,
    ...e,
  });
  if (s === B_) {
    r.defaultAttributeValues.cabinRays =
      r.defaultAttributeValues.apertureRays =
      r.defaultAttributeValues.groundRays =
      r.defaultAttributeValues.bounceRays =
      r.defaultAttributeValues.returnRays =
        [0, 0, 0, 0];
    r.defaultAttributeValues.cabinPart = [0];
    r.defaultAttributeValues.snowRays = [0, 0, 0];
    r.defaultAttributeValues.ledRays = [0, 0];
  }
  return (r.defaultAttributeValues.ao = [1]), r;
}
function Vu(n, e, t) {
  let i = new za(n, e, t);
  return (i.frustumCulled = !1), (i.count = 0), i.instanceMatrix.setUsage(rs), rn.add(i), i;
}
var Ga = new yn();
