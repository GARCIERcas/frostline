function sm(n) {
  let e = K(v.u),
    t = 0,
    i = 0,
    s = 0,
    r = ku[v.ratio];
  for (let x of v.wheels)
    (t += x.spin * 0.25), (i += x.skid * 0.25), (s += K(x.omega) * (x.front ? 0 : 0.5));
  if (
    ((v.spin = xt(v.spin, t, n * 15)),
    (v.slip = xt(v.slip, i, n * 17)),
    (v.shift = pe(0, v.shift - n)),
    (v.cut = pe(0, v.cut - n)),
    v.reverse && (v.ratio = 0),
    !v.reverse && v.shift === 0)
  ) {
    let x = ((e / dr) * r * Ap * 60) / Wt,
      d = 3450 + v.gas * 2680;
    (x > d || (v.rev > 6820 && x > 4900)) &&
    v.ratio < ku.length - 1 &&
    v.brake < 0.075 &&
    v.hand < 0.06 &&
    v.gas > 0.36
      ? (v.ratio++, (v.shift = 0.185), (v.shiftSide = 1))
      : x < 1170 + v.gas * 1330 && v.ratio > 0 && (v.ratio--, (v.shift = 0.217), (v.shiftSide = -1));
  }
  r = (v.reverse ? 4.172 : ku[v.ratio]) * Ap;
  let a = e / dr,
    o = (r * Ke(a, s, H(1 - v.hand * 0.82)) * 60) / Wt,
    l = 795 + j(v.ignition * 8.95) * 14 + j(v.ignition * 4.2) * 11,
    c = pe(l + v.gas * 1200, o + H(1 - e / 15) * v.gas * 284),
    h = H(c + (v.shiftSide < 0 && v.shift > 0.08 ? 430 : 0), l, 7310);
  (v.rev = xt(v.rev, h, n * (v.shift > 0 ? 12 : 19))),
    v.rev >= 7180 && (v.cut = 0.084),
    (v.ignition += n),
    (v.boost = xt(v.boost, H((v.rev - 1030) / 1350) * v.gas, n * (v.gas > 0.12 ? 4.9 : 9)));
  let u = 680 * (0.55 + 0.45 * H((v.rev - 780) / 720));
  v.rev > 5750 && (u = We(u, 412e3 / ((v.rev * Wt) / 60)));
  let f = v.gas * (v.shift > 0.055 ? 0.12 : 1) * (v.cut > 0 ? 0.06 : 1),
    m = u * f * (0.852 + 0.148 * v.boost);
  v.load = xt(v.load, m / 680, n * 15);
  let g = m * r * 0.912 * (v.reverse ? -0.715 : 1);
  return v.reverse && e > 10 && (g *= H((12 - e) * 0.5)), g;
}
