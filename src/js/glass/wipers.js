var wipeWet = te(0),
  Ln = te(0.63),
  zn = te(-1),
  Cn = 1.075,
  ec = 0.083,
  tc = -0.091,
  Ci = [
    { x: -0.478, tip: 0.759, end: 1.886 },
    { x: 0.086, tip: 0.692, end: 1.757 },
  ],
  gc = 3e4,
  qu = 1024,
  Jn = gi(106814),
  Up = 384,
  ho = new Float32Array(Up * 224),
  Qa = 0;
function Np(n, e) {
  return Lt((n + 0.75) * 256) + Lt(e * 256) * Up;
}
function By(drop, x, y) {
  const steps = pe(1, Di(Gn(drop.y - y, drop.x - x) * 256));
  const until = Qa + 0.31 + 0.57 * drop.seed;
  const moisture = (0.025 + 0.15 * H((drop.r - 0.0011) * 675)) * drop.water;
  for (let i = 0; i < steps; i++) {
    const t = i / steps,
      k = Np(Ke(x, drop.x, t), Ke(y, drop.y, t));
    ho[k] = pe(ho[k], until);
    snowSheet.trail(k, moisture);
  }
}
// A drop is pinned by its contact line until enough ice has melted.
// Gravity pulls it down the rake even while the car is creeping. Airflow
// gradually takes over at speed. Smaller beads stay attached and evaporate.
function drainWindshield(u, step, sideForce, wind, response) {
  const water = u.water;
  if (water < 0.19 || u.pressed === 1 || u.pressed === -1) return;
  const liquid = Le((water - 0.22) / 0.68);
  const volume = Le((u.r * water - 0.00113 - 0.00028 * u.seed) / 0.00113);
  const pin = 0.72 + 0.28 * j(3.9 * u.age + 21 * u.seed);
  const slide = H((0.47 + 0.46 * volume + 0.24 * u.wick) * pin);
  const loss = 1 - Le((u.age - u.thaw) / (u.end - u.thaw));
  const gravity = (0.012 + 0.043 * u.flow) * volume * pin * loss;
  const lift = wind * liquid * (0.13 + 0.87 * volume) * slide * u.flow * (u.outside ? 1.09 : 1);
  const curve = Le((K(u.x) - (0.667 - 0.168 * u.y)) / 0.045);
  const steer = u.x * (0.112 - 0.49 * curve) + 0.049 * j(u.y * 91 + u.seed * 42);
  const vx = lift * steer + sideForce * liquid + 0.115 * gravity * j(52 * u.y + 24 * u.seed);
  u.dx = Ke(u.dx, vx, response);
  u.dy = Ke(u.dy, lift - gravity, response);
  const x = u.x,
    y = u.y;
  u.x += step * u.dx;
  u.y += step * u.dy;
  if (K(u.dy) > 0.006 && u.y < 0.824 && u.y > 0.001 && u.r > 0.00121) By(u, x, y);
  u.tail = Ke(u.tail, -H(u.dy * 12, -1, 1), response);
}
function Fp(n) {
  return Le((n.age / n.thaw - n.hold) / (1 - n.hold));
}
var Wa = 0,
  Xa = 0,
  In = 0,
  Tu,
  Yu,
  ta,
  Ul,
  ua = 1,
  eo = 0,
  Ys = 0,
  as = 0,
  qa = 0,
  Ui = Array.from({ length: gc }, () => ({
    x: 0,
    y: 0,
    dx: 0,
    dy: 0,
    r: 0,
    outside: !1,
    age: 0,
    thaw: 0,
    end: 0,
    seed: 0,
    tail: 0,
    edge: 0,
    flow: 0,
    pressed: 0,
    hold: 0,
    water: 0,
    wick: 0,
    strike: 0,
  })),
  hitSize = new Float32Array(gc),
  Nl = new Float32Array(gc * 3),
  Ya = new Float32Array(gc * 4);
function Vy() {
  snowSheet.prepare();
  snowSheet.reset();
  (flurryCount = 0),
    (wipeWet.value = 0),
    (In = 0),
    (Wa = Xa = 0),
    (zn.value = -1),
    (Qa = 0),
    ho.fill(0),
    (eo = 0),
    (Ys = 0),
    (as = 0),
    (qa = 0);
  let n = Ue(([0, 41, 108, 236, 438][an] * Ln.value) / 0.63);
  for (let e = 0; e < n; e++) nc(Jn() * 3.26);
  for (let e = 0; e < Ue(n * 2.15); e++) nc(Jn() * 4.57, !0);
  snowSheet.advance(0.1);
}
function gd() {
  it !== "drive" ||
    ut !== 4 ||
    Dn ||
    zn.value >= 0 ||
    ((zn.value = 0), (eo = 2.3), (as = 0), (Ys = 0), Ab());
}
for (let n of Ci) (n.ca = Ze(n.end)), (n.sa = j(n.end));
function kp(n, e) {
  let t = 2;
  for (let i of Ci) {
    let s = n - i.x,
      r = e - tc,
      a = pe($t(s * s + r * r) - i.tip, r * i.ca - s * i.sa - 0.011);
    t = We(t, a);
  }
  return t;
}
function nc(n = 0, e = !1) {
  if (In >= gc) return;
  let t, i, s, r, a;
  for (
    let c = 0;
    c < 40 &&
    ((i = 0.011 + Jn() * 0.793),
    (s = 0.714 - 0.169 * i),
    (t = (Jn() * 2 - 1) * s),
    (r = kp(t, i)),
    (a = Le((pe(K(t) / s, K(i - 0.38) * 2.46) - 0.61) * 2.7)),
    !!e);
    c++
  ) {
    if (r > 0.0024) {
      let h = 1 - Le((r - 0.0024) / 0.039),
        u = 0.11 * j(32 * t + 17 * i) * Ze(49 * i - t * 24);
      if (Jn() < 0.42 + 0.31 * a + 0.41 * h + u) break;
    }
    if (c === 39) return;
  }
  let o = Ui[In++];
  o.outside = r > 0.0024;
  let l = Jn() ** 1.55;
  (o.strike = 0),
    (o.x = t),
    (o.y = i),
    (o.seed = Jn()),
    (o.r = (0.0007 + 0.00117 * l + 0.00066 * l * l) * (0.96 + 0.069 * a + (o.outside ? 0.126 : 0))),
    (o.dx = 0),
    (o.dy = 0),
    (o.age = n),
    (o.edge = a),
    (o.tail = 0),
    (o.pressed = 0),
    (o.thaw = (0.67 + 1.57 * l + Jn() * 0.87) * (0.96 + 0.24 * i + 0.23 * a + (o.outside ? 0.64 : 0))),
    (o.age = We(n, o.thaw * (0.32 + 0.57 * o.seed))),
    (o.end = o.thaw + 1.74 + Jn() * 2.46 + 1.05 * l),
    (o.hold = 0.103 + 0.143 * o.seed + 0.044 * l),
    (o.water = Fp(o)),
    (o.wick = 0),
    (o.flow = 0.55 + 0.49 * l + 0.25 * Jn());
  snowSheet.settle(o);
}
function Zu(n) {
  let e = Ui[n];
  (Ui[n] = Ui[--In]), (Ui[In] = e);
}
function ap(n, e) {
  return ec + (e - ec) * (0.5 - 0.5 * Ze(Wt * H(n / Cn)));
}
function Gy(n, e) {
  snowSheet.sweep(n, e);
  let t = n < Cn * 0.5 && e >= Cn * 0.5;
  for (let i of Ci) {
    let s = ap(n, i.end),
      r = ap(e, i.end),
      a = We(s, r),
      o = t ? i.end : pe(s, r),
      l = e < Cn * 0.5 || t,
      c = l ? 1 : -1;
    for (let h = In - 1; h >= 0; h--) {
      let u = Ui[h],
        f = u.x - i.x,
        m = u.y - tc,
        g = f * f + m * m;
      if (g < 0.096 * 0.096 || g > (i.tip + u.r) ** 2) continue;
      let x = $t(g),
        d = xo(m, f),
        p = (0.009 + 0.58 * u.r) / x;
      if (!(d < a - p - 0.002 || d > o + p + 0.002))
        if ((u.pressed === 0 && u.age < u.thaw && u.r > 0.00152 && u.seed > 0.72) || u.pressed === c) {
          let w = l && o >= i.end - 0.001,
            b = w ? i.end + p + 0.007 : r + c * (p + 28e-5);
          if (
            ((u.x = i.x + Ze(b) * x),
            (u.y = tc + j(b) * x),
            (u.dx = u.dy = u.tail = 0),
            (u.pressed = w ? 2 : c),
            u.y < 0.006 || K(u.x) > 0.713 - 0.163 * u.y)
          ) {
            Zu(h);
            continue;
          }
          w &&
            ((u.r *= 0.84),
            !u.outside && kp(u.x, u.y) > 0.001 && ((u.outside = !0), (u.thaw += 0.36), (u.end += 0.36)));
        } else Zu(h);
    }
  }
}
function Hy(n) {
  if (it !== "drive") return;
  let e = [0, 0.089, 0.242, 0.55, 1][an],
    t = H(pe(0, v.u) / 26),
    i = Ln.value,
    s = (e * i) / 0.63;
  for (
    Qa += n,
      i <= 0.001 && (In && ho.fill(0), (In = 0), (Wa = Xa = 0)),
      Wa += n * s * (165 + 54 * ld.pulse + 84 * t),
      Xa += n * s * (253 + 81 * ld.pulse + 66 * t);
    Wa >= 1;

  )
    Wa--, nc();
  for (; Xa >= 1; ) Xa--, nc(0, !0);
  let r = Le((Qa - 1.6) / 8.4),
    a = Le((v.u - 1.35) / 5.1),
    o = a * H(-51e-5 * v.ay, -0.004, 0.004),
    l = a * (0.016 + 0.119 * t + 0.183 * t * t),
    c = 1 - Kt(-n * 11.2);
  for (let h = In - 1; h >= 0; h--) {
    let u = Ui[h],
      f = u.age < u.thaw * 0.61;
    f && ho[Np(u.x, u.y)] > Qa && (u.wick = 1);
    let m = r * (u.outside ? 0.174 : 0.32) * (1 - 0.37 * u.y);
    if (
      ((u.age += n * (1 + (f ? m + u.wick * (1.1 + t) : 0))),
      u.age >= u.end || u.y < 0.003 || u.y > 0.824 || K(u.x) > 0.73 - 0.173 * u.y)
    ) {
      Zu(h);
      continue;
    }
    u.water = Fp(u);
    drainWindshield(u, n, o, l, c);
  }
  advanceFlurry(n);
  if ((Wy(n), zn.value >= 0)) {
    wipeWet.value = H(s * 1.72);
    let h = zn.value;
    (zn.value += n), Gy(h, zn.value), zn.value >= Cn && (zn.value = -1);
  } else wipeWet.value *= Kt(-n * 1.74);
  snowSheet.advance(n);
}
function Wy(n) {
  if (((eo = pe(0, eo - n)), !ua || !_n.visible || ut !== 4 || Dn || !an || !In)) {
    Ys = as = qa = 0;
    return;
  }
  if (((Ys += n), zn.value >= 0 || eo > 0 || ((qa -= n), qa > 0))) return;
  qa = 0.138;
  let e = 0;
  for (let r = 0; r < In; r++) {
    let a = Ui[r];
    if (
      a.outside ||
      a.y < 0.153 ||
      a.y > 0.602 ||
      a.x < -0.548 ||
      a.x > -0.117 ||
      (a.x + 0.478) ** 2 + (a.y + 0.091) ** 2 > 0.543
    )
      continue;
    let l = (1 - 0.78 * a.water) * (1 - Le((a.age - a.thaw) / (a.end - a.thaw)));
    e += (a.r * a.r + 36e-8) * l;
  }
  let t = H(e * 820);
  as = xt(as, t, 0.181);
  let s = 8.75 - 5.67 * H((as - 0.15) * 1.6);
  as > 0.144 && Ys >= pe(5.25, s) && (gd(), (Ys = 0));
}
