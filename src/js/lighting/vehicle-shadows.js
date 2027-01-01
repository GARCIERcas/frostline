const lightShift = new Xe();
// The directional map is in body space. Driving straight can reuse it even
// while the forest map scrolls. The overhead views only change with steering.
const vehicleLight = {
  scene: new Ns(),
  sun: new ka(-3, 3, 3, -3, 0.1, 11.1),
  dome: new Yt(159, 1, 0.028, 8),
  center: vt(0, 0.71, 0),
  localDir: vt(),
  previous: vt(),
  copies: [],
  sunTarget: null,
  domeTarget: null,
  steering: Infinity,
  domeSteering: Infinity,
  reading: [],
  readingTarget: null,
  readingSteering: Infinity,
  suspension: new Float32Array(4),
  turn: Infinity,
};
function buildVehicleCasters() {
  const rig = vehicleLight;
  const rigSurface = new It({
    side: ln,
    vertexShader: shader("lighting/caster.vert.glsl"),
    fragmentShader: shader("lighting/caster.frag.glsl"),
  });
  rigSurface.defaultAttributeValues.cabinPart = [0];
  rig.surface = rigSurface;
  const depth = new It({
    side: ln,
    colorWrite: true,
    vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "void main(){gl_FragColor=vec4(gl_FragCoord.zzz,1.);}",
  });
  function caster(geometry, source, interior = false) {
    const copy = Pn(geometry, depth, rig.scene);
    copy.matrixAutoUpdate = false;
    if (interior) copy.layers.enable(1);
    if (source) rig.copies.push({ copy, source });
  }
  // Share the original mesh buffers. Windows, decals, bulbs, transparent
  // covers and the camera-dependent depth prepass are deliberately omitted.
  for (const { geo, id } of ps[0]) {
    if ([0, 2, 4, 5, 21].includes(id)) caster(geo, null, true);
    if ([1, 8, 20, 26, 44, 45, 46, 48].includes(id)) caster(geo);
    if ([50, 52, 54, 55].includes(id)) caster(geo, ro, true);
  }
  const tyre = ps[1].find((piece) => piece.id === 32).geo;
  for (const { w } of pd) caster(tyre, w);
  rig.dome.position.set(0, 1.181, -0.179);
  rig.dome.up.set(0, 0, -1);
  rig.dome.lookAt(0, 0, -0.179);
  rig.dome.updateMatrixWorld(true);
  $.domeVP.value.multiplyMatrices(rig.dome.projectionMatrix, rig.dome.matrixWorldInverse);
  for (let i = 0; i < 2; i++) {
    const cam = new Yt(100, 1, 0.08, 2),
      side = i === 0 ? -1 : 1;
    cam.layers.set(1);
    cam.position.copy(readingLens);
    cam.position.x *= side;
    cam.up.set(0, 0, -1);
    cam.lookAt(cam.position.clone().add(vt(side * readingAim.x, readingAim.y, readingAim.z)));
    cam.updateMatrixWorld(true);
    $.readingVP.value[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    rig.reading.push(cam);
  }
}
function lightDepthTarget(width, height = width) {
  return new zt(width, height, {
    minFilter: Ot,
    magFilter: Ot,
    depthTexture: new ci(width, height, En),
  });
}
function enableShadowCompare(target) {
  const depth = target.depthTexture;
  depth.minFilter = depth.magFilter = Zt;
  depth.compareFunction = qf;
}
function resizeVehicleLight() {
  const rig = vehicleLight,
    size = [512, 1024, 1536][bt];
  if (rig.sunTarget?.width === size) return;
  for (const name of ["sunTarget", "domeTarget", "readingTarget"]) {
    rig[name]?.dispose();
    rig[name] = null;
  }
  $.vehicleBlocker.value = $.vehicleDepth.value = $.domeDepth.value = null;
  rig.sunTarget = lightDepthTarget(size);
  enableShadowCompare(rig.sunTarget);
  // WebGL requires a valid comparison texture even on the unlit branch.
  $.readingDepth.value = rig.sunTarget.depthTexture;
  rig.previous.set(0, 0, 0);
  rig.domeSteering = rig.readingSteering = Infinity;
}
function updateVehicleLight() {
  const rig = vehicleLight;
  Mn.updateWorldMatrix(true, false);
  const inverse = $.worldToLocal.value.copy(Mn.matrixWorld).invert();
  const dir = rig.localDir.copy($.keyDir.value).transformDirection(inverse);
  const pixel = 6 / rig.sunTarget.width;
  const sun =
    $.skyKey.value.y > 0 &&
    (rig.previous.distanceToSquared(dir) > (pixel * 0.32) ** 2 ||
      K(rig.steering - v.steer) > 0.42 * pixel ||
      K(rig.turn - v.wheels[0].turn) > pixel * 2 ||
      pd.some(({ w }, i) => K(w.position.y - rig.suspension[i]) > pixel));
  const needsField = bt > 0 && Nt.texture.type === Os;
  const dome = needsField && K(rig.domeSteering - v.steer) > 0.0075;
  const reading = bt > 0 && $.cabinLamp.value > 0 && K(rig.readingSteering - v.steer) > 0.0012;
  if (!sun && !dome && !reading) return;
  for (const { copy, source } of rig.copies) {
    source.updateMatrix();
    copy.matrix.copy(source.matrix);
    copy.matrixWorldNeedsUpdate = true;
  }
  if (sun) {
    const cam = rig.sun;
    cam.position.copy(rig.center).addScaledVector(dir, 5);
    cam.lookAt(rig.center);
    cam.updateMatrixWorld(true);
    $.vehicleVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    Ne.setRenderTarget(rig.sunTarget);
    Ne.render(rig.scene, cam);
    $.vehicleDepth.value = rig.sunTarget.depthTexture;
    $.vehicleBlocker.value = rig.sunTarget.texture;
    cabinGI.dirty = true;
    rig.previous.copy(dir);
    rig.steering = v.steer;
    rig.turn = v.wheels[0].turn;
    pd.forEach(({ w }, i) => (rig.suspension[i] = w.position.y));
  }
  if (dome) {
    rig.domeTarget ??= lightDepthTarget(bt === 2 ? 1024 : 768);
    Ne.setRenderTarget(rig.domeTarget);
    rig.scene.overrideMaterial = rig.surface;
    Ne.render(rig.scene, rig.dome);
    rig.scene.overrideMaterial = null;
    cabinGI.dirty = true;
    $.domeDepth.value = rig.domeTarget.depthTexture;
    rig.domeSteering = v.steer;
  }
  if (reading) {
    const size = bt === 2 ? 768 : 512;
    if (!rig.readingTarget) {
      rig.readingTarget = lightDepthTarget(size * 2, size);
      enableShadowCompare(rig.readingTarget);
      rig.readingTarget.scissorTest = true;
    }
    const target = rig.readingTarget;
    for (let i = 0; i < 2; i++) {
      target.viewport.set(i * size, 0, size, size);
      target.scissor.copy(target.viewport);
      Ne.setRenderTarget(target);
      Ne.render(rig.scene, rig.reading[i]);
    }
    $.readingDepth.value = target.depthTexture;
    rig.readingSteering = v.steer;
  }
  Ne.setRenderTarget(null);
}
