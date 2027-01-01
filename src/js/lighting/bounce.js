var Cu = vt(0, 0, 5e3);
// Static trees and the road use an orthographic shadow map. Recenter on a
// texel grid so small camera movements never drag the shadows along the road.
const canopy = { cam: new ka(-28, 28, 28, -28, 0.1, 106), target: null, center: vt(0, 0, 1e5) };
const lightAim = vt(),
  sunSide = vt(),
  sunUp = vt();

// Reflective shadow maps reuse the two headlight depth passes. Each selected
// texel becomes an oriented diffuse emitter. Integrate once per volume cell,
// then interpolate the irradiance for paint, banks, foliage and the cabin.
const bounceCache = { samples: null, volume: null, inject: null, integrate: null };
function prepareBounce(makePass) {
  const cache = bounceCache;
  cache.inject = makePass(Vi.replaceAll("varying ", "") + _o + shader("lighting/projectors.glsl"), {
    ...$,
    invLampL: te(new Xe()),
    invLampR: te(new Xe()),
    lampSurface: te(null),
    strata: te(new lt()),
  });
  cache.integrate = makePass(shader("lighting/integrate.glsl"), {
    volumeCells: $.volumeCells,
    samplesXYZ: te(null),
    samplesN: te(null),
    dir: $.dir,
    phead: $.phead,
  });
}
function updateBounce() {
  const cache = bounceCache;
  $.useBounce.value = 0;
  if (!bt || !Bi || Kn.depthTexture !== $.lampShadow.value || Nt.texture.type !== Os) return;
  // Use local coordinates even when the light matrix is far from the origin.
  const cols = bt === 2 ? 18 : 12,
    rows = bt === 2 ? 12 : 8;
  const cells = $.volumeCells.value;
  if (!cache.samples) {
    cache.samples = new zt(1, 1, {
      count: 2,
      type: Os,
      minFilter: Ot,
      magFilter: Ot,
      depthBuffer: false,
    });
    cache.volume = new zt(1, 1, { type: Os, depthBuffer: false });
  }
  if (cache.last === Eu && cache.samples.width === 2 * cols && cache.lastMap === Kn) {
    $.useBounce.value = 1;
    return;
  }
  cache.last = Eu;
  cache.lastMap = Kn;
  cells.set(...(bt === 2 ? [32, 14, 48] : [22, 10, 32]));
  cache.volume.setSize(cells.x * cells.z, cells.y);
  cache.samples.setSize(cols * 2, rows);
  const u = cache.inject.uniforms;
  const p = $.pos.value;
  u.strata.value.set(cols, rows);
  u.lampSurface.value = Kn.texture;
  for (const [to, from] of [
    [u.invLampL, $.shadowVP],
    [u.invLampR, $.shadowRight],
  ]) {
    to.value.makeTranslation(-p.x, -p.y, -p.z).multiply(lightShift.copy(from.value).invert());
  }
  rc.material = cache.inject;
  Ne.setRenderTarget(cache.samples);
  Ne.render(ac, vc);
  const b = cache.integrate.uniforms;
  b.samplesXYZ.value = cache.samples.textures[0];
  b.samplesN.value = cache.samples.textures[1];
  rc.material = cache.integrate;
  Ne.setRenderTarget(cache.volume);
  Ne.render(ac, vc);
  Ne.setRenderTarget(null);
  $.bounceField.value = cache.volume.texture;
  $.useBounce.value = 1;
}
