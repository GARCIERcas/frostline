// Short-range horizon integration in camera space. Reconstruct the normals
// on the nearer side of discontinuities so the windscreen never becomes a
// surface linking the steering wheel to the distant snow.
const indirect = { horizon: null, filter: null, field: null, resolved: null };
function prepareIndirect(makePass, type) {
  const cache = indirect;
  cache.horizon = makePass(shader("lighting/horizon.glsl"), {
    projection: te(new Float32Array(4)),
    planes: te(new lt()),
    zbuf: te(null),
    angleStep: te(0),
    detail: $.detail,
  });
  cache.filter = makePass(shader("lighting/filter.glsl"), {
    horizonMap: te(null),
    planes: cache.horizon.uniforms.planes,
    zbuf: te(null),
  });
  cache.field = new zt(1, 1, { type, depthBuffer: false, minFilter: Ot, magFilter: Ot });
  cache.resolved = new zt(1, 1, { type, depthBuffer: false });
}
function screenBounce(pass) {
  if (!bt || Nt.texture.type !== Os) return Nt;
  const cache = indirect,
    scale = bt === 2 ? 0.667 : 0.5;
  const { field, resolved, horizon, filter } = cache;
  field.setSize(Di(Rn * scale), Di(un * scale));
  resolved.setSize(Rn, un);
  const u = horizon.uniforms,
    m = we.projectionMatrix.elements;
  u.projection.value.set([1 / m[0], 1 / m[5], m[8], m[9]]);
  u.planes.value.set(we.near, 1 - we.near / we.far);
  u.angleStep.value = Xt && !Gt.active ? $.tap.value : 0;
  u.zbuf.value = filter.uniforms.zbuf.value = Nt.depthTexture;
  pass(horizon, Nt, field, 1, 1);
  filter.uniforms.horizonMap.value = field.texture;
  pass(filter, Nt, resolved, 1, 1);
  return resolved;
}
