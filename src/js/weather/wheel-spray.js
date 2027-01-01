var ad = 3264,
  fc = [],
  Ni,
  ob = 0,
  Wl = [0, 0, 0, 0],
  od = [];
function lb() {
  let n = new Ut();
  for (let t = 0; t < ad; t++)
    fc.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, t: 0, life: 0, r: 0, bounced: 0, fresh: 0 });
  for (let [t, i] of [
    ["position", 3],
    ["values", 3],
    ["direction", 3],
  ]) {
    let s = new Pt(new Float32Array(i * ad), i);
    s.setUsage(rs), n.setAttribute(t, s);
  }
  let e = new It({
    uniforms: { ...$, pixelScale: te(1), move: te(vt()) },
    ...rm,
    vertexShader: snowfallVertexGLSL + shader("snow/spray.vert.glsl"),
    fragmentShader: shader("snow/spray.frag.glsl"),
  });
  (Ni = new Fs(n, e)), (Ni.frustumCulled = !1), (Ni.renderOrder = 8), rn.add(Ni);
}
function cb(n) {
  let e = j(v.yaw),
    t = Ze(v.yaw),
    i = Gn(v.u, v.v);
  for (let c of v.wheels) {
    let h = K(c.omega) * dr,
      u = c.side,
      f = Rt(c.omega || v.u || 1),
      m = pe(i, h),
      g = H(c.skid * 0.83 + c.spin * 0.97),
      x = H((0.36 + 0.56 * c.fluff + g * 0.67) * (1 - c.ice * 0.77) * (1 - c.mark * 0.45) + 0.12),
      d = H((m - 0.35) * 0.063) * H(c.normal / 3400),
      p = od[c.id] || { x: c.rx, s: c.rs, h: c.h },
      w = n * d * x * (c.front ? 620 : 1160) * (bt === 0 ? 0.45 : 1);
    Wl[c.id] += w;
    let b = Lt(Wl[c.id]);
    Wl[c.id] -= b;
    for (let S = 0; S < b; S++) {
      let C = fc[ob++ % ad],
        E = (S + nt()) / b,
        A = (nt() - 0.41) * 0.32 * u,
        P = f * (0.16 + 0.14 * nt());
      (C.x = Ke(p.x, c.rx, E) + t * A - e * P),
        (C.z = -Ke(p.s, c.rs, E) + e * A + t * P),
        (C.y = Ke(p.h, c.h, E) + 0.021 + nt() * 0.064 + We(0.19, c.sink * 0.77));
      let W = H(c.fluff + g),
        y = nt(),
        _ = H(m * 0.092, 0, 2.4) * (0.55 + W * 0.68),
        D = u * (0.06 + nt() * 2.9) * _ - v.v * (0.27 + nt() * 0.47),
        L = -f * We(m * 0.67, (0.044 + nt() * 0.23) * h + g * 3.7);
      (C.vx = D * t + e * L),
        (C.vz = D * e - t * L),
        (C.vy = (0.23 + 1.93 * y ** 2 + 0.98 * W) * _),
        (C.fresh = nt()),
        (C.r = 0.0035 + 0.018 * nt() ** 3 + 0.012 * W * nt()),
        (C.bounced = 0),
        (C.t = C.life = 0.24 + nt() * 0.53 + 0.16 * W),
        (C.base = c.h + c.sink * 0.53),
        (C.slope = xc(c.rs)),
        (C.z0 = C.z),
        (C.t -= n * (1 - E));
    }
    od[c.id] = { x: c.rx, s: c.rs, h: c.h };
  }
  let { position: s, values: r, direction: a } = Ni.geometry.attributes,
    o = 0,
    l = Kt(-n * 1.76);
  for (let c of fc) {
    if (c.t <= 0) continue;
    (c.t -= n),
      (c.vx *= l),
      (c.vz *= l),
      (c.vy -= 9.81 * n),
      (c.x += n * c.vx),
      (c.y += n * c.vy),
      (c.z += n * c.vz);
    let h = c.base - (c.z - c.z0) * c.slope;
    if (c.y < h && c.vy <= 0) {
      if (c.bounced || c.r < 0.009) {
        c.t = 0;
        continue;
      }
      (c.bounced = 1),
        (c.vy = -c.vy * 0.23),
        (c.vx *= 0.29),
        (c.vz *= 0.29),
        (c.y = h + 0.005),
        (c.t = We(0.19, c.t));
    }
    s.setXYZ(o, c.x, c.y, c.z),
      a.setXYZ(o, c.vx, c.vy, c.vz),
      r.setXYZ(o, c.r, H(c.t * 6.7) * (0.48 + 0.48 * c.fresh), c.fresh),
      o++;
  }
  for (let c of [s, a, r]) c.clearUpdateRanges(), c.addUpdateRange(0, o * 3), (c.needsUpdate = o > 0);
  Ni.geometry.setDrawRange(0, o),
    Ni.material.uniforms.move.value.copy(cd),
    (Ni.material.uniforms.pixelScale.value = (un * 0.5) / ar((we.fov * bn) / 360));
}
