function rb(n) {
  if (
    (eb(n),
    K(v.u) < 0.001 && K(v.v) < 0.001 && K(v.w) < 0.001 && v.gas < 0.002 && v.shake < 0.002
      ? (v.stationary += n)
      : (v.stationary = 0),
    v.stationary > 0.61)
  ) {
    (v.ax = v.ay = v.heave = v.pitchV = v.rollV = v.springKick = v.w = v.v = v.u = v.shake = 0),
      (v.crashTimer = 0);
    for (let g of v.wheels)
      (g.turn = g.front ? yo(ar(v.steer) / (1 - (g.x * ar(v.steer)) / ma)) : 0),
        (g.vel = g.skid = g.spin = g.omega = g.slip = g.angleSlip = 0),
        (g.rx = v.x + Ze(v.yaw) * g.x + j(v.yaw) * g.l),
        (g.rs = v.s - j(v.yaw) * g.x + Ze(v.yaw) * g.l),
        (g.track = zi(g.rx, g.rs));
    sm(n);
    return;
  }
  (v.crashTimer = pe(0, v.crashTimer - n)), (v.shake *= Kt(-n * 5.7));
  let { u: t, v: i, yaw: s } = v,
    r = j(s),
    a = Ze(s);
  tb(n, r, a);
  let { fx: o, fy: l, moment: c } = ib(n),
    h = xc(v.s),
    u = sn(hr, v.s),
    f = o / Jt - 247e-6 * t * K(t) - ir * (h * a + u * r),
    m = l / Jt - ir * (u * a - h * r);
  if (
    ((v.w = H(v.w + n * (c / Hl - v.w * (0.14 + 0.006 * K(t))), -3.1, 3.1)),
    (v.u = H(t + (f + i * v.w) * n, -13.7, 66)),
    (v.v = i + (m - t * v.w) * n),
    K(v.u) < 0.45 &&
      K(v.v) < 0.48 &&
      ((v.v *= 1 - 13 * n),
      (v.w *= 1 - 13 * n),
      (v.brake > 0.23 || v.hand > 0.24 || !v.started || (v.gas < 0.05 && K(v.u) < 0.093)) &&
        K(v.u) < 0.11 &&
        ((v.u = 0), (v.v = 0), (v.w = 0), v.gas < 0.04)))
  )
    for (let g of v.wheels) g.omega = 0;
  (v.x += n * (v.u * r + v.v * a)),
    (v.s += n * (v.u * a - v.v * r)),
    (v.yaw += v.w * n),
    (v.mileage += n * Gn(t, i)),
    (K(zi(v.x, v.s)) > 0.38 || v.s < -24.9) && sb(a, r),
    v.s >= jn && Ub();
}
