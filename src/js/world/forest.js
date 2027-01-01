function A_(n) {
  let e = gi(n * 1237 + 2453),
    t = [],
    i = [],
    s = [],
    r = [],
    a = [],
    o = [];
  function l(h, u, f, m, g, x, d) {
    let p = h.y > 4.21,
      w = 0.79 + 0.63 * e(),
      b = d ? 0.01 : 0.102 + 0.32 * e(),
      S = 0.79 + 0.203 * e(),
      C = d ? 4 : m > 1.42 ? (p ? 4 : 9) : p ? 3 : 5,
      E = d ? 5 : p ? 4 : 6,
      A = t.length / 3,
      P = e() * Wt,
      W = (e() - 0.5) * 0.136,
      y = We(0.196, m * (d ? 0.182 : 0.104)) * w,
      _ = 0.2 + 0.6 * e(),
      D = 0.19 + e() * 0.37,
      L = (e() - 0.5) * 0.5;
    if (!d && h.y < 7.4) {
      let z = A + Ue(C * 0.5) * E,
        B = A + C * E;
      for (let U = 0; U < 2; U++) {
        let Y = z + U,
          O = Y + Lt(E * 0.5);
        o.push(A, Y, O, Y, B, O);
      }
    }
    for (let z = 0; z <= C; z++) {
      let B = z / C,
        U = 0.5 - 0.5 * Ze(B * bn),
        Y = b + U * (S - b),
        O = m * Y,
        oe = g * m * (0.32 * Y - Y * Y),
        re = Kt(-((U - _) ** 2) * 63),
        ce = 1 + 0.178 * j(14.1 * Y + P) + 0.139 * Ze(31 * Y - P) - D * re,
        ze = y * pe(0.35, (0.721 + 0.3 * (1 - Y)) * ce + 0.062 * j(49 * Y + P)),
        je = h
          .clone()
          .addScaledVector(u, O)
          .addScaledVector(f, (W + 0.041 * j(U * 15 + P)) * j(U * bn));
      je.y += oe + ze * 0.281 + 0.012 * j(18 * Y + P);
      let J = 0.019 + 0.981 * pe(0, j(bn * B)) ** 0.61,
        ie = y * J * (0.79 + 0.41 * (1 - Y)) * (0.889 + 0.27 * e()) * pe(0.42, 0.46 + 0.54 * ce),
        xe = L + (e() - 0.5) * 0.257;
      for (let ue = 0; ue < E; ue++) {
        let Pe = (Wt * (ue + 0.5)) / E + 0.096 * j(13 * U + P),
          Ee = Ze(Pe),
          Ye = j(Pe),
          Qe = 0.88 + 0.16 * j(1.43 * Pe + 19.2 * Y + P) + e() * 0.247,
          Je = 0.5 + 0.5 * Ze(3 * Pe + 8 * U + P),
          I = je.clone().addScaledVector(f, Ee * ie * Qe * (1 + 0.39 * Je));
        I.addScaledVector(u, y * J * (e() - 0.5) * 0.316),
          (I.y += J * ze * (0.86 * Ye + Ee * xe + e() * 0.204 + 0.12 - 0.26 * Je * K(Ee)));
        let Mt = f
          .clone()
          .multiplyScalar(Ee * 0.82)
          .addScaledVector(u, (2 * U - 1) * 0.52 + 0.15 * j(Y * 31 + P));
        if (
          ((Mt.y += Ye + pe(0, U - 0.4) * 0.36 + 0.32 * e() - 0.16),
          Mt.normalize(),
          t.push(I.x, I.y, I.z),
          i.push(Mt.x, Mt.y, Mt.z),
          s.push(Ee, U),
          r.push(H(x * (0.67 + 0.4 * Y) * (0.75 + 0.31 * Ye) * (1 - 0.41 * re))),
          z > 0)
        ) {
          let Ge = A + (z - 1) * E + ue,
            $e = A + (z - 1) * E + ((ue + 1) % E);
          a.push(Ge, Ge + E, $e, $e, Ge + E, $e + E);
        }
      }
    }
  }
  function c(h, u, f, m, g, x) {
    if (e() < 0.135 || m < 0.44 || (l(h, u, f, m, g, x, !1), h.y > 3.74 || m < 1.6 || e() < 0.34))
      return;
    let d = Lt(e() * 3),
      p = 0.29 + d * 0.17,
      w = d % 2 ? 1 : -1,
      b = h.clone().addScaledVector(u, m * p);
    b.y += g * m * (0.32 * p - p * p);
    let S = u.clone().addScaledVector(f, w * (0.73 + 0.47 * e()));
    (S.y -= 0.318 + 0.18 * e()),
      S.normalize(),
      l(b, S, vt(S.z, 0, -S.x).normalize(), m * (0.467 - 0.248 * p), g, x * 0.86, !0);
  }
  return {
    put: c,
    build: () => {
      let h = new Ut();
      for (let [f, m, g] of [
        ["position", t, 3],
        ["normal", i, 3],
        ["uv", s, 2],
        ["ao", r, 1],
      ])
        h.setAttribute(f, new cn(m, g));
      h.setIndex(a);
      let u = new Ut();
      for (let f of ["position", "normal", "ao", "uv"]) u.setAttribute(f, h.attributes[f]);
      return u.setIndex(o), (h.userData.caster = u), h;
    },
  };
}
var _d = shader("world/bark.glsl"),
  E_ = shader("world/distance.glsl") + _d + shader("world/trunk.glsl"),
  qs = [],
  oa = [],
  pa = [],
  Vl = new Map(),
  ur = -999,
  hp = -1,
  R_ = "",
  C_ = shader("world/cutout.glsl"),
  P_ = shader("world/foliage.glsl");
function I_() {
  let n = gi(842924),
    e = {};
  function t(r, a, o, l, c) {
    let h = a + "_" + o,
      u = e[h] || (e[h] = pi(a === 2 ? E_ : P_, {}, R_, { kind: te(a), albedo: te(Zl[o]) }));
    (a === 1 || a === 6) && (u.userData.alpha = C_), a === 2 && (u.userData.alpha = _d);
    let f = Vu(r, u, c);
    return (l < 6 || l > 7) && f.layers.enable(1), f.layers.enable(2), (f.renderOrder = 2), f;
  }
  for (let r = 2; r < 10; r++) {
    let a = (r % 2 ? "pine" : "spruce") + (r === 6 || r === 7 ? "LO" : "");
    oa[r] = ps[r]
      .filter(({ id: o }) => o !== 2 || r < 6 || r > 7)
      .map(({ geo: o, id: l }) =>
        t(o, l, l === 1 ? a : l === 4 ? "birch" : "bark", r, r < 4 ? 110 : r < 6 ? 230 : 540)
      );
  }
  for (let r = 0; r < 4; r++) {
    let a = ps[r === 3 ? 4 : 2].find((l) => l.id === 3).geo,
      o = D_(316 + r, r === 3);
    oa[14 + r] = [
      t(a, 3, "bark", 2, 122),
      t(o, 6, "twigs", 3, 122),
      t(o.userData.cap, 2, "bark", 2, 122),
    ];
  }
  function i(r, a, o, l, c, h, u, f) {
    let m = sn(ei, r) + (a * o) / sn(pr, r),
      g = mo(m, r) - u,
      x = j(r * 0.018 + a * 0.4) + 0.47 * j(r * 0.039),
      d = j(r * 0.0096 + a * 0.68),
      p = {
        x: m,
        t: r,
        y: g,
        height: c,
        width: h,
        grove: x,
        opening: d,
        angle: Wt * n(),
        tilt: (n() - 0.5) * 0.121,
        lean: (n() - 0.5) * 0.077,
        kind: l,
        close: f,
        id: s++,
      };
    if (((p.phase = ((Math.sin((r + 41) * 731.28) * 317.621) % 1) + 0.5), qs.push(p), f)) {
      let w = Lt(r / 10);
      Vl.has(w) || Vl.set(w, []), Vl.get(w).push(p);
    }
  }
  let s = 0;
  for (let r of [-1, 1]) {
    for (let a = -119; a < Pu + 150; a += 1.67 + n() * 2.13) {
      let o = ys(a),
        l = 0.5 + 0.5 * j(a * 0.048 + r * 2.5),
        c = n();
      if (n() < 0.08 + 0.035 * l) continue;
      let h = c < 0.13 ? 8 : c < 0.16 ? 9 : c < 0.32 ? 3 : 2,
        u = 0.72 + n() * 0.84,
        f = h === 2 ? o + 2.01 + 1.98 * n() + pe(u - 1, 0) * 1.5 : o + 1.5 + 2.55 * n();
      K(a) < 9 && r > 0 && (f += 1.1),
        i(a, r, f, h, u * 1.13, h === 2 ? We(u * 1.03, 1.3) : u * 0.835, 0.26, !0);
    }
    for (let a = -110; a < Pu + 140; a += 1.51 + n() * 2.07) {
      let o = n();
      if (o >= 0.39) {
        if (o >= 0.48) n();
        else if (n() < 0.35) continue;
        for (let h = 0; h < 5; h++) n();
        s++;
        continue;
      }
      let l = 0.18 + 0.41 * n(),
        c = 1.08 + 1.29 * n();
      if ((a < 9 && a > -6 && r > 0 && (c += 1.47), l < 0.317)) {
        for (let h = 0; h < 3; h++) n();
        s++;
        continue;
      }
      i(a, r, ys(a) + c, 2, l, l * 0.89, 0.11, !0);
    }
    for (let a = 0; a < 3; a++)
      for (let o = -111; o < Pu + 145; o += 1.93 + n() * 2.45) {
        let l = 7.65 + 6.6 * a + 5.9 * n(),
          c = n(),
          h = c < 0.46 ? 2 : c < 0.89 ? 3 : 8,
          u = 0.79 + 0.94 * n();
        i(o, r, l, h, u * (1.03 + 0.16 * a), u * (0.8 + 0.4 * n()), 0.44, !1);
      }
  }
  qs.sort((r, a) => r.t - a.t), (pa = oa.flat());
}
var Bs = 0;
var up = 0;
function L_(n) {
  T_(n);
}
function D_(n, e = !1) {
  let t = A_(n),
    i = gi(52242 + n * 605),
    s = [],
    r = [],
    a = [],
    o = [],
    l = [],
    c = [];
  function h(m, g, x, d, p, w, b, S, C = !1) {
    let E = g.clone().cross(p).normalize(),
      A = s.length / 3,
      P = p.clone().normalize(),
      W = e || m.y > 7.7 ? 1 : C ? (m.y > 4.8 ? 1 : 2) : m.y > 4.8 ? 2 : 3;
    if (!C && m.y < 7.4) {
      let y = A + 2 * W;
      c.push(A, A + 1, y, A + 1, y + 1, y);
    }
    for (let y = 0; y <= W; y++) {
      let _ = y / W,
        D = m.clone().addScaledVector(g, x * _);
      D.y += b * x * (0.32 * _ - _ * _);
      let L = (y === W ? 0.86 : y === 0 ? 0.73 : 1.04) * d,
        z = w < 2 ? 0.397 : 0.388;
      for (let U = 0; U < 2; U++) {
        let Y = D.clone().addScaledVector(P, (U ? 1 : -1) * z * L);
        s.push(Y.x, Y.y, Y.z);
        let O = E.clone().multiplyScalar(0.62).addScaledVector(g, 0.48);
        (O.y += 0.21 - _ * b + 0.2 * U),
          O.normalize(),
          r.push(O.x, O.y, O.z),
          a.push(((w % 2) + 0.004 + _ * 0.992) * 0.5, (Lt(w / 2) + 0.5 + (U ? -1 : 1) * z) * 0.5),
          o.push(H(S * (0.56 + 0.51 * _)));
      }
      let B = A + y * 2;
      y < W && l.push(B, B + 1, B + 2, B + 1, B + 3, B + 2);
    }
  }
  {
    let m = i(),
      g = 0.36 + i() * 0.57,
      x = 0;
    for (; g < 10.1; ) {
      let d = g / 10.25,
        p = (e ? 5 : 6) + Lt(i() * 3);
      m += 1.17 + i() * 0.61;
      for (let w = 0; w < p; w++) {
        let b = m + (Wt * (w + i() * 0.45)) / p,
          S = (2.65 - 0.6 * d) * (1 - d ** 1.53) * (0.64 + 0.49 * i()) + 0.18,
          C = vt(0.07 * j(g * 0.72), g + 0.22 * i(), 0.09 * Ze(g * 0.81)),
          E = vt(j(b), -0.09 + (0.12 + i() * 0.32) * d + (0.15 * i() - 0.09), Ze(b)).normalize(),
          A = vt(E.z, 0, -E.x),
          P = E.clone().cross(A),
          W = (0.17 + 0.28 * i()) * (1 - d * 0.62),
          y = 2 + (i() < 0.28 ? 1 : 0),
          _ = 0.59 + 0.53 * i();
        if (
          (t.put(C, E, A, S, W, _),
          h(C, E, S, S * 0.85, P.clone().addScaledVector(A, (i() - 0.5) * 1.1), y, W, _),
          (!e || i() > 0.44) &&
            h(C, E, S * 0.96, S * 0.97, A.clone().addScaledVector(P, 0.145), y, W, _ * 0.93),
          !e)
        )
          for (let D = 0; D < 3; D++) {
            let L = 0.29 + (D / 3) * 0.51,
              z = C.clone().addScaledVector(E, L * S);
            z.y += W * S * (0.32 * L - L * L);
            let B = E.clone().addScaledVector(A, (D % 2 ? 1 : -1) * (0.61 + i() * 0.74));
            (B.y -= 0.31 + i() * 0.36), B.normalize();
            let U = i() < 0.45 ? 3 : 2;
            (z.y < 5.4 || D === 0) &&
              h(
                z,
                B,
                S * (0.55 - L * 0.28),
                S * 0.44,
                P.clone().addScaledVector(A, 0.4),
                U,
                W,
                0.91 * _,
                !0
              );
          }
      }
      (g += (0.33 + i() * 0.22) * (1 - 0.37 * d) * (e ? 1.27 : 1)), x++;
    }
  }
  let u = new Ut();
  for (let [m, g, x] of [
    ["position", s, 3],
    ["normal", r, 3],
    ["ao", o, 1],
    ["uv", a, 2],
  ])
    u.setAttribute(m, new cn(g, x));
  u.setIndex(l), (u.userData.cap = t.build());
  let f = new Ut();
  for (let m of ["position", "normal", "ao", "uv"]) f.setAttribute(m, u.attributes[m]);
  return f.setIndex(c), (u.userData.caster = f), u;
}
