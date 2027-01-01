// Both optical passes run in the scene's linear HDR buffer. The part numbers
// are embedded in the car model. Each door part spans both sides of the car.
const paneIDs = { frontDoors: 15, rearDoors: 16, windshield: 43, backlight: 47 };
const paneOptics = shader("car/optics.glsl");
const paneTransmission = shader("car/transmission.glsl");
const paneSurface = shader("car/glass.glsl");
// All six panes can be filtered in one draw. Their colour transmittances
// multiply, including when both the near and far doors are in view.
// Then only the face seen by the viewer adds its reflection and deposits.
function buildCarGlass() {
  zp();
  const ids = Object.values(paneIDs);
  const panes = ps[0].filter((part) => ids.includes(part.id));
  const count = panes.reduce((n, p) => n + p.geo.attributes.position.count, 0);
  const points = new Float32Array(count * 3),
    attr = new Float32Array(count * 2);
  const ao = new Uint8Array(count),
    index = [];
  let offset = 0;
  for (const { geo, id } of panes) {
    const n = geo.attributes.position.count;
    points.set(geo.attributes.position.array, 3 * offset);
    ao.set(geo.attributes.ao.array, offset);
    for (let i = 0; i < n; i++) attr[2 * (offset + i)] = id;
    for (const i of geo.index.array) index.push(i + offset);
    offset += n;
  }
  const geo = new Ut();
  geo.setAttribute("position", new Pt(points, 3));
  geo.setAttribute("uv", new Pt(attr, 2));
  geo.setAttribute("ao", new Pt(ao, 1, true));
  geo.setIndex(index);
  const vertex = Vi + shader("car/glass.vert.glsl");
  const common = {
    ...$,
    paneSeals: te(Kr),
    snowGain: Ln,
    cabinMist: ls,
    stroke: zn,
    wipeWet,
    slushMap: uo.uniforms.slushMap,
    paneFilm: te(snowSheet.map),
  };
  function pass(name, fragment, order, options) {
    const material = new It({
      name,
      uniforms: common,
      vertexShader: vertex,
      fragmentShader: Vi + _o + paneOptics + fragment,
      side: ln,
      depthWrite: false,
      transparent: true,
      forceSinglePass: true,
      ...options,
    });
    const mesh = Pn(geo, material, Mn);
    mesh.renderOrder = order;
  }
  pass("GlassTransmission", paneTransmission, 1.1, { blending: kd });
  pass("GlassSurface", paneSurface, 1.2, { premultipliedAlpha: true });
}
