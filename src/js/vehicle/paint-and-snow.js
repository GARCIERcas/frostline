const bodyFinish = shader("car/body-finish.glsl");
const plateSkin = shader("car/plate.glsl");
function plateWithSnow(texture) {
  const plate = new li(0.51, 0.12, 80, 20);
  const attr = plate.attributes.position,
    seed = gi(193543);
  for (let i = 0; i < attr.count; i++) {
    const x = attr.getX(i),
      y = attr.getY(i);
    const lip = Le((K(x) - 0.213) / 0.04) + Le((K(y) - 0.042) / 0.017);
    attr.setZ(
      i,
      0.0049 +
        0.003 * lip +
        0.0013 * j(x * 111 + 3 * j(y * 48)) +
        0.0012 * Ze(y * 156 + x * 83) +
        0.00155 * seed()
    );
  }
  plate.computeVertexNormals();
  return Pn(plate, pi(plateSkin, {}, "", { albedo: te(texture) }), Mn);
}
const rearFinish = shader("car/rear-finish.glsl");
const snowSkin =
  "float cover;vec3 color=rearPowder(vec3(0.),normalize(N),92,cover);gl_FragColor=vec4(color,1.);";
