var ld = { pulse: 0.52, density: 0 };
function hb(n) {
  let e = ld,
    t = an,
    i = dt,
    s = H(0.48 + 0.14 * j(0.37 * i + 0.9) + 0.084 * j(i * 0.61 - 0.22)),
    r = [0, 0.015, 0.045, 0.36, 1][t];
  (e.pulse = s),
    (e.density = xt(e.density, r, n * 2.1)),
    it === "menu" && (e.density = r),
    ($.storm.value = e.density);
  let a = [0, 0.8, 1, 1.24, 1.58][t],
    o = us.material.uniforms;
  (o.scale.value = (0.5 * un) / ar((we.fov * bn) / 360)),
    (o.amount.value = a),
    ($.flakeSpeed.value = [0.07, 0.42, 0.88, 2.4, 4.24][t] * (1 + r * 0.45 * s)),
    us.geometry.setDrawRange(0, Ue([0, 10500, 23800, 54400, 106e3][t] * (bt === 0 ? 0.55 : 1)));
}
var us, js;
var am = 0,
  Xl = 0;
var cd = vt(),
  Ep = vt();
var ql = [0, 0, 0, 0],
  _c = [];
var hd,
  $a = 586;
function ub() {
  let n = new Float32Array($a * 3),
    e = new Float32Array($a * 4),
    t = new Float32Array($a * 3),
    i = new Ut();
  for (let [s, r, a] of [
    ["position", n, 3],
    ["state", e, 4],
    ["tint", t, 3],
  ])
    i.setAttribute(s, new Pt(r, a).setUsage(rs));
  for (let s = 0; s < $a; s++)
    _c.push({ i: s, t: -1, life: 0, p: vt(), v: vt(), size: 0, amp: 0, seed: nt(), kind: 0 });
  (js = new Fs(
    i,
    new It({
      uniforms: { ...$, pixelScale: te(1) },
      transparent: !0,
      depthTest: !0,
      depthWrite: !1,
      vertexShader: Vi + shader("snow/particles.vert.glsl"),
      fragmentShader: Vi + shader("snow/particles.frag.glsl"),
    })
  )),
    (js.frustumCulled = !1),
    (js.renderOrder = 6),
    rn.add(js);
}
function Ou(n, e, t, i, s, r, a, o, l, c) {
  let h = _c[am++ % $a];
  h.p.set(n, e, t), h.v.set(i, s, r), (h.life = h.t = o), (h.size = a), (h.amp = l), (h.kind = c);
}
function om(n) {
  let e = v.u,
    t = K(e),
    i = j(v.yaw),
    s = Ze(v.yaw);
  for (Xl += n * (18 + 10 * v.gas); Xl >= 1; ) {
    Xl--;
    for (let l of [-1, 1]) {
      let c = l * (nt() < 0.5 ? 0.469 : 0.619),
        h = 2.59 + 0.058 * nt(),
        u = 0.47 + nt() * 0.48 + 1.53 * v.gas;
      Ou(
        hn.position.x + s * c - i * h,
        hn.position.y + 0.239 + nt() * 0.051 - 2.4 * v.pitch + c * v.roll,
        hn.position.z + i * c + s * h,
        (0.5 - nt()) * 0.09 + i * (e * 0.13 - u),
        0.074 + nt() * 0.26,
        s * (u - e * 0.13),
        0.67 + 0.68 * nt() + 0.33 * v.gas,
        1.2 + 0.65 * nt(),
        (0.091 + 0.103 * nt()) * H(1.24 - t / 15, 0.12, 1),
        0
      );
    }
  }
  for (let l of v.wheels) {
    let c = K(l.omega * 0.345),
      h = H(t * 0.048 + 0.7 * l.skid + l.fluff * 0.77 + l.spin * 0.97) * (1 - 0.66 * l.ice);
    if (c + t < 0.51) continue;
    let u = H((K(v.v) + t + c) * 0.09);
    for (ql[l.id] += n * u * (l.front ? 42 + 57 * h : 66 + 93 * h); ql[l.id] >= 1; ) {
      ql[l.id]--;
      let f = l.side * (0.03 + 0.16 * nt()),
        m = Rt(e || 1) * (0.18 + nt() * 0.22),
        g = nt() * n,
        x = g * e,
        d = l.rx + s * (f - v.v * g) - i * (m + x),
        p = l.h + We(0.19, l.sink * 0.77) + 0.045 + nt() * 0.07,
        w = -l.rs + i * (f - v.v * g) + s * (m + x),
        b = h * (0.42 + nt()) * (1.63 + 0.84 * l.skid),
        S = -e * (0.038 + nt() * 0.23) - 4 * l.spin,
        C = l.side * b - v.v * 0.17,
        E = l.fluff * 0.65 + l.skid * 0.65 + l.spin * 0.51;
      Ou(
        d,
        p,
        w,
        C * s + i * S,
        (0.26 + 0.52 * nt()) * b + nt() * (0.2 + E * 1.36),
        C * i - s * S,
        1.14 + 0.92 * nt() + E * 0.87,
        0.43 + nt() * 0.31 + h * 0.27,
        H(
          u *
            (l.front ? 0.56 : 1) *
            (0.114 + 0.33 * E + 0.103 * h) *
            (0.33 + 0.84 * nt()) *
            (1 - l.ice * 0.76),
          0,
          0.68
        ),
        1
      );
    }
  }
  if (sr > 0) {
    let l = sr;
    (sr = 0), Pb(l);
    let c = Rt(zi(v.x, v.s) || 1);
    for (let h = 0; h < 39; h++) {
      let u = nt() * Wt,
        f = 1 + nt() * 2.2;
      Ou(
        v.x + c * (0.66 + nt() * 0.71) + i * 1.5,
        v.ride + 0.27,
        -v.s - s * 1.5,
        j(u) * f,
        0.53 + nt() * We(4.6, l * 0.61),
        Ze(u) * f,
        1.35 + nt() * 0.87,
        0.71 + nt() * 0.55,
        0.56,
        1
      );
    }
  }
  let { position: r, state: a, tint: o } = js.geometry.attributes;
  for (let l of _c) {
    let c = l.i;
    if (l.t <= 0) {
      a.setY(c, 0);
      continue;
    }
    l.t -= n;
    let h = 1 - H(l.t / l.life);
    l.kind > 0
      ? ((l.v.y -= n * 1.34), (l.v.x *= Kt(-n * 1.37)), (l.v.z *= Kt(-n * 1.37)))
      : (l.v.y += n * 0.22),
      l.p.addScaledVector(l.v, n),
      l.kind === 1 && l.p.y < hn.position.y + 0.05 && (l.p.y = hn.position.y + 0.05),
      l.kind === 2 && l.p.y < hn.position.y && (l.t = 0),
      r.setXYZ(c, l.p.x, l.p.y, l.p.z);
    let u = l.p.distanceTo(we.position),
      f = H(u - 0.46) * l.amp * Le((1 - h) * 1.24) * H(h * 14 + 0.19),
      exhaust = l.kind === 0;
    // Condensation and suspended powder are lit by the sky and snow bounce.
    // Lamp glow on the ground is already visible through these translucent puffs.
    const dx = l.p.x - hn.position.x,
      dz = l.p.z - hn.position.z;
    const across = K(s * dx + i * dz),
      ahead = i * dx - s * dz;
    const sky = $.skylight.value.y;
    const fill = ms > 0 ? 1 : it === "menu" ? 0.52 : We(0.21, sky * 19) + 0.043 * $.lit.value;
    const diffuse = (exhaust ? 0.057 : 0.077) * fill;
    const beam = H((ahead - 1.6) * 0.52) * H(2 - across * 0.41) * $.lit.value;
    const bounce = beam * 0.54 + $.returnLight.value.y * (exhaust ? 0.0048 : 0.0058);
    const reverse =
      H((-ahead - 2.23) * 3) * H((5 + ahead) * 0.54) * H(1.6 - across) * $.reverseLamp.value * 0.063;
    const white = $.white.value;
    o.setXYZ(
      c,
      diffuse * 0.95 + bounce * white.x + reverse,
      diffuse + bounce * white.y + reverse,
      diffuse * 1.08 + bounce * white.z + reverse * 1.04
    ),
      a.setXYZW(
        c,
        l.kind === 2 ? l.size : (l.kind === 1 ? 0.21 : 0.06) + l.size * $t(h) * (0.69 + 0.31 * h),
        f,
        l.seed,
        h
      );
  }
  (r.needsUpdate = a.needsUpdate = o.needsUpdate = !0),
    (js.material.uniforms.pixelScale.value = (un * 0.5) / ar((we.fov * bn) / 360));
}
