var rm = {
  transparent: !0,
  depthWrite: !1,
  blending: du,
  blendEquation: ri,
  blendSrc: Ia,
  blendDst: Fr,
  blendSrcAlpha: fu,
  blendDstAlpha: Fr,
  blendEquationAlpha: ri,
};
const snowfallVertexGLSL =
  Vi.replaceAll("varying ", "") +
  _o.replaceAll("gl_FragCoord.xy", "position.xy") +
  shader("snow/light.glsl");
// Snow within the last few metres of the bonnet. Coordinates stay close to
// the car for precision, but each flake keeps its own trajectory in the world.
const flurryRand = gi(481572),
  flurryLimit = 3072;
const flurrySites = new Float32Array(flurryLimit * 4),
  flurryFlow = new Float32Array(flurryLimit * 4);
const flurryState = new Float32Array(flurryLimit * 4);
const lastCar = new Xe(),
  stormInverse = new Xe(),
  stormDelta = new Xe();
let frontFlakes,
  flurryCount = 0;
function makeFrontFlakes() {
  const quad = new li(2, 2),
    g = new bl();
  g.setIndex(quad.index);
  g.setAttribute("position", quad.attributes.position);
  g.setAttribute("site", new Xr(flurrySites, 4).setUsage(rs));
  g.setAttribute("flow", new Xr(flurryFlow, 4).setUsage(rs));
  g.instanceCount = 0;
  const m = new It({
    ...rm,
    uniforms: { ...$, stormPixels: te(1), rush: te(0) },
    side: ln,
    forceSinglePass: true,
    vertexShader: snowfallVertexGLSL + roadSnowGLSL + shader("snow/flurry.vert.glsl"),
    fragmentShader: shader("snow/flurry.frag.glsl"),
  });
  frontFlakes = Pn(g, m, _n);
  frontFlakes.layers.set(3);
  frontFlakes.frustumCulled = false;
  frontFlakes.renderOrder = 11;
}
function glassDistance(x, y, z) {
  // Same curved laminate as glassView, measured in metres in the car frame.
  const h = y - 1.11,
    x2 = x * x;
  return (
    z + 0.67009 - 1.9819 * h - 0.30163 * x2 - 0.25075 * h * h - 0.31234 * x2 * h + 0.06441 * x2 * x2
  );
}
function catchFlake(x, y, mass, rush, age) {
  const height = (y - 0.938) * 2.258;
  if (height < 0.014 || height > 0.795 || K(x) > 0.711 - 0.171 * height || In >= gc) return;
  if (Ln.value < 0.001 || flurryRand() > H(Ln.value / 0.63) * (0.39 + 0.61 * mass)) return;
  const mark = Ui[In++],
    edge = kp(x, height) > 0.0024;
  mark.x = x;
  mark.y = height;
  mark.seed = flurryRand();
  mark.outside = edge;
  mark.dx = mark.dy = mark.tail = mark.pressed = mark.wick = mark.edge = 0;
  mark.strike = (0.49 + 0.51 * mass) * rush;
  mark.r = (0.00103 + 0.00265 * mass) * (0.89 + 0.28 * flurryRand()) * (0.86 + 0.23 * Ln.value);
  mark.age = age;
  mark.thaw = (0.34 + 0.42 * mass + 0.63 * flurryRand()) * (edge ? 1.66 : 1);
  mark.hold = 0.17 + 0.17 * mark.seed;
  mark.end = mark.thaw + 0.72 + 1.78 * flurryRand();
  mark.flow = 0.74 + 0.48 * mass;
  mark.water = Fp(mark);
  snowSheet.settle(mark);
}
function advanceFlurry(step) {
  const rush = Le((v.u - 0.65) / 9.6);
  if (!_n.visible || an < 3 || rush < 0.0001) {
    if (frontFlakes) frontFlakes.visible = false;
    flurryCount = 0;
    return;
  }
  if (!frontFlakes) makeFrontFlakes();
  const burst = H(0.47 + 0.28 * j(dt * 2.15 + 0.7) + 0.18 * j(dt * 4.74) + 0.17 * Ze(dt * 0.93));
  const strength = (an === 4 ? 1 : 0.45) * (0.63 + 0.37 * burst) * $t(rush);
  const desired = flurryLimit * strength * (bt === 0 ? 0.71 : 1);
  const count = Di(desired);
  const fresh = flurryCount === 0 || yt;
  stormInverse.copy(Mn.matrixWorld).invert();
  stormDelta.multiplyMatrices(stormInverse, lastCar);
  lastCar.copy(Mn.matrixWorld);
  const d = stormDelta.elements,
    m = stormInverse.elements;
  const wind = (0.32 + 0.68 * burst) * (1.13 * j(dt * 0.85) + 0.68 * j(dt * 1.92));
  const headwind = 0.48 + 1.68 * burst;
  const timeScale = 1 / pe(0.0001, step);
  let visible = 0;
  for (let i = 0; i < count; i++) {
    const fade = Le((desired - i) / pe(24, desired * 0.13));
    const k = i * 4;
    let x = flurryState[k],
      y = flurryState[k + 1],
      z = flurryState[k + 2],
      seed = flurryState[k + 3];
    const spawn = fresh || i >= flurryCount;
    if (spawn) {
      x = 4.4 * flurryRand() - 2.2;
      y = 0.78 + 1.63 * flurryRand();
      z = -8.2 + 8.08 * flurryRand();
      seed = flurryRand();
    }
    const mass = 0.07 + 0.93 * seed * seed;
    const wx = wind + 0.62 * (seed - 0.5),
      wy = -0.66 - 1.18 * mass,
      wz = headwind * (0.74 + 0.44 * seed);
    const u = spawn
      ? wx - v.v
      : (d[0] * x + d[4] * y + d[8] * z + d[12] - x) * timeScale + m[0] * wx + m[4] * wy + m[8] * wz;
    let w = spawn
      ? wy
      : (d[1] * x + d[5] * y + d[9] * z + d[13] - y) * timeScale + m[1] * wx + m[5] * wy + m[9] * wz;
    const f = spawn
      ? v.u + wz
      : (d[2] * x + d[6] * y + d[10] * z + d[14] - z) * timeScale + m[2] * wx + m[6] * wy + m[10] * wz;
    // Air displaced by the bonnet lifts fine powder more than dense clumps.
    if (z > -2.6) w += H((z + 2.6) / 1.9) * rush * (1.71 - 1.37 * mass);
    let nx = x + step * u,
      ny = y + step * w,
      nz = z + step * f;
    let contact = false;
    if (nz > -1.08 && z < -0.19 && !spawn && K(nx) < 1.32 && ny < 1.53) {
      const b = glassDistance(nx, ny, nz);
      if (b >= 0) {
        const a = glassDistance(x, y, z);
        if (a < 0) {
          let t = a / (a - b);
          const err = glassDistance(Ke(x, nx, t), Ke(y, ny, t), Ke(z, nz, t));
          t = H(t - err / (b - a));
          const hitX = Ke(x, nx, t),
            hitY = Ke(y, ny, t);
          if (hitY > 0.938 && hitY < 1.304 && K(hitX) < 0.73) {
            if (fade >= 1 || flurryRand() < fade) catchFlake(hitX, hitY, mass, rush, (1 - t) * step);
            contact = true;
          }
        }
      }
    }
    if (contact || nz > -0.12 || nz < -8.2) {
      nx = flurryRand() * 4.4 - 2.2;
      ny = 0.78 + 1.63 * flurryRand();
      nz = -8.2 + (pe(0, nz + 0.12) % 8.08);
      seed = flurryRand();
    }
    if (nx > 2.2 || nx < -2.2) nx -= 4.4 * Lt((nx + 2.2) / 4.4);
    if (ny > 2.41 || ny < 0.78) ny -= 1.63 * Lt((ny - 0.78) / 1.63);
    flurryState[k] = nx;
    flurryState[k + 1] = ny;
    flurryState[k + 2] = nz;
    flurryState[k + 3] = seed;
    if (contact || nz < -8.19) continue;
    if (nz > -1.13 && glassDistance(nx, ny, nz) > 0) continue;
    const write = visible++ * 4;
    flurrySites[write] = nx;
    flurrySites[write + 1] = ny;
    flurrySites[write + 2] = nz;
    flurrySites[write + 3] = mass;
    flurryFlow[write] = u;
    flurryFlow[write + 1] = w;
    flurryFlow[write + 2] = f;
    flurryFlow[write + 3] = fade;
  }
  flurryCount = count;
  const g = frontFlakes.geometry,
    uniforms = frontFlakes.material.uniforms;
  g.instanceCount = visible;
  frontFlakes.visible = visible > 0;
  uniforms.stormPixels.value = (0.5 * un) / ar((we.fov * bn) / 360);
  uniforms.rush.value = rush;
  for (const attribute of [g.attributes.site, g.attributes.flow]) {
    attribute.clearUpdateRanges();
    if (visible) attribute.addUpdateRange(0, visible * 4);
    attribute.needsUpdate = visible > 0;
  }
}
