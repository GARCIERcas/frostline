function ib(n) {
  let e = sm(n),
    t = K(v.u),
    i = 0;
  for (let g of v.wheels) i += g.grip * 0.25;
  let s = (i * ir) / pe(3, t),
    r = H((v.steer * v.u) / ma, -s, s),
    a = xo(v.v, pe(t, 1.95)) * Rt(v.u),
    o = (dn === 0 ? 1 : dn === 1 ? 0.37 : 0) * (1 - v.hand),
    l = H((v.w - r) * 0.94 - a * 1.8, -1, 1) * o * H((t - 2) / 6);
  v.stable = pe(K(l), v.spin * o);
  let c = 0,
    h = H((v.rev - 880) / 5820) * (1 - v.gas) * Jt * 0.72 * dr * Rt(v.u),
    u = 0,
    f = 0,
    m = 0;
  for (let g of v.wheels) {
    g.turn = g.front ? yo(ar(v.steer) / (1 - (g.x * ar(v.steer)) / ma)) : 0;
    let x = (g.front ? c : 1 - c) * 0.5,
      d = g.grip * g.normal * dr,
      p = e * x,
      w = H(0.91 + 0.135 * o - 0.29 * K(l) - pe(0, K(g.slip) - 0.13) * 2.5 * o, 0.42, 0.965),
      b = H(1 - o * 0.68 * Le(K(g.angleSlip) * 6) - 0.26 * K(l), 0.31, 1),
      S = K(p) > 1 ? H(K(p) / pe(10, d * 0.99), 0, 1) : 0,
      C = Rt(p) * We(K(p), w * d * b),
      E = Ke(p, C, dn === 0 ? 1 : dn === 1 ? 0.951 : 0),
      A = g.front ? 0 : 11.2;
    (E += H((v.wheels[g.id ^ 1].omega - g.omega) * A, -120, 120) * S),
      g.front || (E *= 1 - v.hand),
      g.front || (E -= h * 0.5);
    let P = H(0.985 - pe(0, -Rt(v.u) * g.slip - 0.14) * 1.69, 0.13, 0.985),
      W = We(d * P, v.brake * (g.front ? 2480 : 1630)),
      y = g.side * l * Rt(v.u) < 0 ? We(1, K(l) * 1.45) * d : 0,
      _ = g.front ? 0 : v.hand * 2980;
    (g.braking = W + _ + y),
      nb(g, E, g.braking, n),
      (u += g.fx),
      (f += g.fy),
      (m += g.l * g.fy - g.x * g.fx);
  }
  return (
    (v.ax = xt(v.ax, u / Jt, n * 14)), (v.ay = xt(v.ay, f / Jt, n * 14)), { fx: u, fy: f, moment: m }
  );
}
