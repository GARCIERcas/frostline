function eb(n) {
  let e = jr("KeyD", "ArrowRight"),
    t = jr("KeyA", "ArrowLeft"),
    i = pe(+jr("KeyW", "ArrowUp"), id),
    s = pe(+jr("KeyS", "ArrowDown"), sd),
    r = jr("Space") || rd;
  !v.started && (i || s) && (v.started = !0), v.started && (v.time += n);
  let a = K(v.u);
  s > 0.25 && v.u < 0.12 && i < 0.04 ? (v.hold += n) : (v.hold = 0),
    i > 0.05 && v.u > -0.12 && (v.reverse = !1),
    v.hold > 0.39 && (v.reverse = !0);
  let o = v.reverse ? pe(0, s - i) : pe(0, i - s),
    l = v.reverse ? i : s;
  (v.gas = xt(v.gas, o, n * (o > v.gas ? 6.25 : 14.8))),
    (v.brake = xt(v.brake, l, n * (l > v.brake ? 12.4 : 18))),
    (v.hand = xt(v.hand, +r, n * 19));
  let c = e || t ? +e - +t : dc,
    h = 0.555 / (1 + 0.0128 * a * a) + 0.014 + (0.008 + 0.032 * v.hand) * H(a * 0.08),
    u = 0;
  if (!dn && a > 3) {
    let d = xo(v.v, a);
    u = H(0.24 * d, -0.06, 0.06) * Rt(v.u) * (1 - v.hand);
  }
  let f = H((K(v.rack) - K(c)) * 0.8, 0, 1),
    m = c * v.rack < 0,
    g = dc ? 11 : m ? 11.2 : c ? 4.6 : 8.7;
  v.rack = xt(v.rack, c, n * g);
  let x = v.rack * h + u;
  (v.steer += H((x - v.steer) * n * 18, -1.92 * n, 1.92 * n)), K(v.steer) < 15e-5 && !c && (v.steer = 0);
}
