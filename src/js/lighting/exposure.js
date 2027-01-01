// Meter the linear HDR frame, downweighting the dashboard, bright lamps
// and sky. A one-pixel ping-pong history adapts in stops without readback.
const metering = { tiles: null, old: null, next: null, measure: null, adapt: null, valid: false };
function prepareMeter(makePass, type) {
  const c = metering;
  c.tiles = new zt(12, 7, { type, depthBuffer: false });
  c.old = new zt(1, 1, { type, depthBuffer: false });
  c.next = c.old.clone();
  c.measure = makePass(shader("lighting/meter.glsl"), { cameraMode: $.cameraMode, zbuf: te(null) });
  c.adapt = makePass(shader("lighting/exposure.glsl"), { history: te(null), elapsed: te(-1) });
}
function adaptEyes(pass, frame, seconds) {
  const c = metering;
  if (frame.texture.type !== Os) {
    uo.uniforms.autoExposure.value = 0;
    return;
  }
  c.measure.uniforms.zbuf.value = Nt.depthTexture;
  pass(c.measure, frame, c.tiles);
  c.adapt.uniforms.history.value = c.old.texture;
  c.adapt.uniforms.elapsed.value = c.valid && !yt ? seconds : -1;
  pass(c.adapt, c.tiles, c.next);
  uo.uniforms.autoExposure.value = 1;
  uo.uniforms.evHistory.value = c.next.texture;
  const prev = c.old;
  c.old = c.next;
  c.next = prev;
  c.valid = true;
}
