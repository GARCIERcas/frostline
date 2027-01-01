function setupProbes(type) {
  canopy.cam.layers.set(4);
  Ol = new Fa(1, { type, generateMipmaps: true, minFilter: wl });
  os = new Na(0.16, 300, Ol);
  os.layers.set(2);
  rn.add(os);
  $.reflection.value = Ol.texture;
  prepareWindowProbe(type);
}
function resizeLightMaps() {
  resizeVehicleLight();
  const width = [96, 224, 384][bt];
  if (Ol.width !== width) {
    Ol.setSize(width, width);
    $.probeLevel.value = Math.log2(width);
    ra = 0;
  }
  const size = [640, 1280, 2048][bt];
  if (size === (canopy.target?.width || 0)) return;
  $.canopyMap.value = null;
  $.canopyScale.value = 0;
  canopy.target?.dispose();
  canopy.target = lightDepthTarget(size);
  enableShadowCompare(canopy.target);
  canopy.center.z = 1e5;
}
function updateCanopy() {
  const { target, cam, center } = canopy;
  if (!target || !$.skyKey.value.y) return;
  const key = $.keyDir.value;
  lightAim.copy($.pos.value).addScaledVector($.carFwd.value, 7);
  lightAim.y += 3;
  if (center.distanceToSquared(lightAim) < (bt === 0 ? 36 : 20)) return;
  center.copy(lightAim);
  const unit = 56 / target.width;
  sunSide.set(key.z, 0, -key.x).normalize();
  sunUp.crossVectors(key, sunSide);
  for (const axis of [sunSide, sunUp]) {
    const coord = lightAim.dot(axis);
    lightAim.addScaledVector(axis, Ue(coord / unit) * unit - coord);
  }
  cam.position.copy(lightAim).addScaledVector(key, 50);
  cam.lookAt(lightAim);
  cam.updateMatrixWorld(true);
  $.canopyVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const save = [];
  for (const mesh of rn.children) {
    if (!mesh.visible || !mesh.material || !mesh.layers.test(cam.layers)) continue;
    const m = mesh.material;
    if (!mesh.userData.skyDepth) {
      const cut =
        m.uniforms.kind?.value === 1
          ? "vec3 tex=texture2D(albedo,v).rgb; if(dot(tex,vec3(1.,.46,.19))<.46)discard;"
          : "";
      const depth = new It({
        uniforms: m.uniforms,
        vertexShader: m.vertexShader,
        fragmentShader: Vi + "void main(){" + cut + "gl_FragColor=vec4(0.);}",
        colorWrite: false,
        side: ln,
      });
      depth.defaultAttributeValues.ao = [1];
      mesh.userData.skyDepth = depth;
    }
    save.push(mesh, m);
    mesh.material = mesh.userData.skyDepth;
  }
  Ne.setRenderTarget(target);
  Ne.render(rn, cam);
  Ne.setRenderTarget(null);
  for (let i = 0; i < save.length; i += 2) save[i].material = save[i + 1];
  $.canopyScale.value = 1 / target.width;
  $.canopyMap.value = target.depthTexture;
}
// One complete capture on a lighting change. Between cuts, update the main
// road face more frequently than the zenith, with bounded work per frame.
let probeStamp = "",
  probePose = vt(),
  probeYaw = 0,
  probeStep = 0;
function c_() {
  const p = $.pos.value;
  const stamp = [it === "menu", ms, ki, lr, On, bt].join("/");
  const cut = !ra || stamp !== probeStamp || p.distanceToSquared(Cu) > 144;
  const shift = p.distanceToSquared(probePose);
  const brake = Ue($.braking.value * 5) + 10 * $.reverseLamp.value;
  const rearDirty = brake !== os.userData.brake;
  if (
    !cut &&
    !rearDirty &&
    (dt - op < [0.074, 0.022, 0.012][bt] ||
      (shift < 0.005 && K(v.yaw - probeYaw) < 0.003 && probeStep === 0))
  )
    return;
  const prev = $.reflection.value;
  $.reflection.value = null;
  $.probe.value = 1;
  os.position.copy(p);
  os.position.y += 1.36;
  if (cut) {
    os.update(Ne, rn);
    $.probeOrigin.value.copy(os.position);
    Cu.copy(p);
    probeStep = 0;
  } else {
    const f = $.carFwd.value;
    const forward = K(f.x) > K(f.z) ? (f.x > 0 ? 0 : 1) : f.z > 0 ? 4 : 5;
    const side = forward < 2 ? 4 : 0;
    const order = [forward, side, side + 1, forward, 5, 4, 0, 1, 3, 2];
    const face = rearDirty ? forward ^ 1 : order[probeStep];
    os.updateMatrixWorld(true);
    Ne.setRenderTarget(Ol, face);
    Ne.render(rn, os.children[face]);
    Ne.setRenderTarget(null);
    if (!rearDirty) probeStep = (probeStep + 1) % order.length;
    // The headlight pool moves with the car, even between individual face updates.
    $.probeOrigin.value.copy(os.position);
    if (!probeStep) Cu.copy(p);
  }
  $.reflection.value = prev;
  $.probe.value = 0;
  windowProbe.dirty = true;
  // Headlight switches, lighting presets and teleports take effect now.
  windowProbe.reset = !ra || stamp !== probeStamp || shift > 144;
  cabinGI.dirty = true;
  probePose.copy(p);
  probeYaw = v.yaw;
  os.userData.brake = brake;
  probeStamp = stamp;
  op = dt;
  ra++;
}
function Ku() {
  Dp();
}
