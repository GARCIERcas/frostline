function nb(n, e, t, i) {
  let s = Ze(n.turn),
    r = j(n.turn),
    a = v.u - v.w * n.x,
    o = v.v + v.w * n.l,
    l = a * s + o * r,
    c = o * s - a * r,
    h = K(l),
    u = dr,
    f = n.normal,
    m = n.grip,
    g = f * m * H(1.05 - (0.052 * f) / 4540, 0.83, 1.08),
    x = xo(c, pe(h, 1.6)),
    d = -x / (0.139 + 0.054 * n.fluff - 0.04 * n.ice),
    p = pe(1.9, h),
    w = n.front ? 2.36 : 2.6,
    b = i / w,
    S = n.omega + e * b,
    C = Rt(S) * pe(0, K(S) - t * b),
    E = Rt(C * u - l),
    A = 0,
    P = g,
    W = 0,
    y = 0,
    _ = 0,
    D = 0,
    L = 0;
  for (let O = 0; O < 8; O++) {
    let oe = (A + P) * 0.5,
      re = S - E * oe * u * b;
    (C = Rt(re) * pe(0, K(re) - t * b)),
      (W = (C * u - l) / p / (0.136 + 0.093 * n.fluff - 0.041 * n.ice)),
      (y = $t(W * W + d * d)),
      (_ = g * (1.93 / $t(1 + 3.16 * y * y)) * (1 - 0.218 * Le((y - 1.09) / 2.53))),
      _ * W * E > oe ? (A = oe) : (P = oe);
  }
  (D = E * (A + P) * 0.5), (L = _ * d * (n.front ? 1.014 : 1.04));
  let z = $t(pe(0, g * g * 1.022 - D * D));
  L = H(L, -z, z);
  let B = S - D * u * b;
  (n.omega = H(Rt(B) * pe(0, K(B) - t * b), -145, 245)),
    !n.front && v.hand > 0.93 && (n.omega = 0),
    (n.angle = (n.angle + n.omega * i) % Wt);
  let U = (n.omega * u - l) / p;
  (n.angleSlip = x),
    (n.slip = U),
    (n.spin = H((K(U) - 0.099) * 1.51)),
    (n.skid = H((K(x) - 0.052) * 3.1 + (K(U) - 0.12) * 0.89) * H(h * 0.43 + K(c) * 0.39));
  let Y = f * (0.016 + 0.009 * (1 - n.mark) + n.fluff * (0.061 + 0.0092 * We(h, 24)));
  (D -= Y * H(l / 0.8, -1, 1)),
    (L -= Y * H(c * 0.54, -1, 1)),
    (n.fx = D * s - L * r),
    (n.fy = L * s + D * r);
}
