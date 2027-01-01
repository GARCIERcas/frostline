function tb(n, e, t) {
  let i = 0,
    s = 0,
    r = 0,
    a = 0,
    o = 0;
  for (let l of v.wheels) {
    let c = v.x + t * l.x + e * l.l,
      h = v.s - e * l.x + t * l.l,
      u = zi(c, h),
      f = ys(h),
      m = K(u) - f;
    (l.rx = c), (l.rs = h), (l.track = u), (l.mark = v_(u, h));
    let g = K(K(u - Jp(h, u)) - 0.841),
      x = 1 - Le((g - 0.093) / 0.225);
    (l.fluff = pe(Le((m + 1.23) / 1.69), 0.38 * (1 - Le((K(u) - 0.08) / 0.41)))), (l.ice = m_(h, u));
    let d = yd(u, h, f),
      p = 0.023 + 0.096 * l.fluff + 0.24 * Le((m + 0.38) / 1.72),
      w = H(l.mark * 0.8 + x * 0.45);
    l.sink = p * (0.27 + 0.45 * w + 0.17 * l.skid);
    let b = sn(aa, h) + sn(hr, h) * u - 0.0125 * We(K(u), 3.2),
      C = pe(0, d - b - 0.076) * (0.61 + 0.13 * w + 0.1 * l.skid) * l.fluff;
    l.sink += C;
    let E = d - l.sink - 0.012 * l.mark,
      A = H((E - l.h) * 62, -4.2, 4.2);
    (l.vel = xt(l.vel, A, n * 115)), (l.h += l.vel * n);
    let P = l.h - (v.ride + v.pitch * l.l + v.roll * l.x);
    l.compression = P;
    let W = l.vel - v.heave - v.pitchV * l.l - v.rollV * l.x,
      y = l.front ? 43600 : 40600,
      _ = W > 0 ? 3220 : 4320,
      D = l.bias * Jt * ir + y * P + H(W * _, -4300, 5400);
    P > 0.088 && (D += (P - 0.088) * 85600),
      P < -0.119 && (D += (P + 0.119) * 2e5),
      (l.force = D),
      (l.grip =
        0.547 +
        0.033 * x -
        0.039 * l.mark -
        0.223 * l.fluff -
        0.322 * l.ice +
        0.014 * j(h * 1.34 + 0.48 * u)),
      (l.grip = H(l.grip, 0.135, 0.63)),
      (a += l.ice),
      (o += l.fluff);
  }
  for (let l of v.wheels) {
    let c = (l.compression - v.wheels[l.id ^ 1].compression) * (l.front ? 16900 : 13200),
      h = H(l.force + c, 0, 15800);
    (l.normal = xt(l.normal, h, n * 60)), (i += h), (s += l.l * h), (r += l.x * h);
  }
  (v.ice = a * 0.25),
    (v.deep = o * 0.25),
    (v.heave += n * (i / Jt - ir)),
    (v.pitchV += (n * (s + Jt * 0.474 * v.ax)) / K_),
    (v.rollV += (n * (r + Jt * 0.386 * v.ay)) / j_),
    (v.ride += H(v.heave, -7, 7) * n),
    (v.pitch = H(v.pitch + v.pitchV * n, -0.31, 0.31)),
    (v.roll = H(v.roll + v.rollV * n, -0.34, 0.34)),
    K(v.roll) >= 0.34 && v.rollV * v.roll > 0 && (v.rollV = 0),
    K(v.pitch) >= 0.31 && v.pitchV * v.pitch > 0 && (v.pitchV = 0),
    (v.springKick = xt(v.springKick, K(i / Jt - ir), n * 12));
}
