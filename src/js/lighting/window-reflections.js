// Integrate a few directions of the existing HDR environment on the GPU.
// Two windscreen lobes, left and right door glass, then the rear window.
// Each pixel carries diffuse incident colour plus the local sky opening.
const windowProbe = { target: null, history: null, material: null, dirty: true, reset: true, at: 0 };
function prepareWindowProbe(type) {
  const cache = windowProbe;
  cache.target = new zt(5, 3, { type, minFilter: Ot, magFilter: Ot, depthBuffer: false });
  cache.history = cache.target.clone();
  cache.material = new It({
    depthTest: false,
    depthWrite: false,
    vertexShader: s_,
    uniforms: { ...$, lastLight: te(null), elapsed: te(0) },
    fragmentShader: Vi.replaceAll("varying ", "") + _o + shader("lighting/window.glsl"),
  });
  $.windowField.value = cache.target.texture;
}
function updateWindowProbe() {
  const cache = windowProbe;
  if (!cache.dirty) return;
  cache.dirty = false;
  const u = cache.material.uniforms;
  u.lastLight.value = cache.target.texture;
  u.elapsed.value = cache.reset || v.stationary > 0.16 ? 0 : Math.min(0.2, dt - cache.at);
  cache.reset = false;
  cache.at = dt;
  rc.material = cache.material;
  Ne.setRenderTarget(cache.history);
  Ne.render(ac, vc);
  Ne.setRenderTarget(null);
  const previous = cache.target;
  cache.target = cache.history;
  cache.history = previous;
  $.windowField.value = cache.target.texture;
}
