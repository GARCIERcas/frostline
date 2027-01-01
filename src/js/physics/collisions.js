function zu(n, e, t, i, s, r = 0) {
  let a = t * e - i * n,
    o = n * (v.u - v.w * i) + e * (v.v + v.w * t);
  if (r > 0) {
    let f = H(s * 13800 + pe(0, o) * 1970, 0, 24e3) * hs;
    (v.u -= (n * f) / Jt), (v.v -= (e * f) / Jt), (v.w -= (a * f) / Hl);
    return;
  }
  let l = We(s * 0.67, 0.24);
  if (((v.x -= l * (j(v.yaw) * n + Ze(v.yaw) * e)), (v.s -= l * (Ze(v.yaw) * n - j(v.yaw) * e)), o <= 0))
    return;
  let c = (1.108 * o) / (1 / Jt + (a * a) / Hl),
    h = H((-e * (v.u - v.w * i) + n * (v.v + v.w * t)) * Jt * 0.24, -0.31 * c, 0.31 * c);
  (v.u -= (n * c - e * h) / Jt),
    (v.v -= (e * c + n * h) / Jt),
    (v.w = H(v.w - (a * c + h * (t * n + i * e)) / Hl, -2.36, 2.36)),
    o > 1.3 &&
      v.crashTimer <= 0 &&
      ((v.crashTimer = 0.34),
      v.crashes++,
      (v.shake = H(o * 0.064, 0.14, 1)),
      (sr = pe(sr, o)),
      (v.pitchV += H(-n * o * 0.028, -0.58, 0.58)),
      (v.rollV += H(-e * o * 0.055, -0.85, 0.85)));
}
function sb(n, e) {
  let t = Lt(v.s / 10);
  for (let i = t - 1; i <= t + 1; i++)
    for (let s of Vl.get(i) || []) {
      let r = s.x - v.x,
        a = s.t - v.s;
      if (K(a) > 3.4 || K(r) > 3.4) continue;
      let o = e * r + n * a,
        l = n * r - e * a,
        c = H(o, -2.27, 1.985),
        h = H(l, -0.75, 0.75),
        u = o - c,
        f = l - h,
        m = Gn(u, f),
        g = 0.169 + 0.17 * s.width - m;
      g > 0 && m > 1e-6 && zu(u / m, f / m, c, h, g);
    }
  for (let i of [-2.32, 2.075]) {
    let s = v.s + n * i,
      r = v.x + e * i,
      a = zi(r, s),
      o = K(a) - ys(s),
      l = o + 0.46;
    if (l <= 0) continue;
    let c = v.yaw - po(s),
      h = j(c) * Rt(a),
      u = Ze(c) * Rt(a),
      f = l + 0.36 * K(u);
    zu(h, u, i, 0.79 * Rt(u), f, 1), f > 2.12 && zu(h, u, i, 0.79 * Rt(u), f - 2.12);
    let m = hs * H(f * f * 0.697, 0, 3.6);
    (v.u *= 1 - m), (v.v *= 1 - m);
  }
  v.s < -25 && ((v.s = -25), (v.u = pe(0, v.u)), (v.v *= 0.8));
}
