var Pu = 5260;
function Qn(n) {
  let e = n - 72;
  return (
    (13 * j(e / 70) -
      5.8 * j(e / 37) +
      35 * j(e / 151) +
      4.2 * j(e / 26 + 1.94) +
      7 * j(e / 102 + 1.1)) *
    Le((n - 43) / 135)
  );
}
function nr(n) {
  return (
    (5.8 * j(n / 112) + 1.55 * j(n / 42) + 0.45 * j(n / 18) + 0.067 * j(n / 8)) * Le((n - 40) / 120)
  );
}
function xc(n) {
  return nr(n + 0.5) - nr(n - 0.5);
}
function qp(n) {
  return (Qn(n + 1) - Qn(n - 1)) * 0.5;
}
function po(n) {
  return yo(qp(n));
}
function f_(n) {
  return (Qn(n + 3) - 2 * Qn(n) + Qn(n - 3)) / 9;
}
var fa = [0],
  ei = new Float64Array(5650),
  aa = ei.slice(),
  pr = ei.slice(),
  hr = ei.slice(),
  Yp = ei.slice();
for (let n = 0; n < 5650; n++) {
  let e = n - 160;
  (ei[n] = Qn(e)),
    (aa[n] = nr(e)),
    (pr[n] = 1 / $t(1 + qp(e) ** 2)),
    (hr[n] = H(-1.75 * f_(e) + 0.0065 * j(e * 0.048), -0.035, 0.035) * Le(e / 45)),
    (Yp[n] =
      4.17 +
      0.083 * j(e / 131) +
      0.095 * j(e / 55) +
      0.089 * Ze(e / 333) +
      0.26 * Le((e - 900) / 99) * Le((1400 - e) / 80)),
    e > 0 && (fa[e] = fa[e - 1] + Gn(1, ei[n] - ei[n - 1], aa[n] - aa[n - 1]));
}
var jn = fa.findIndex((n) => n >= 5200),
  sn = (n, e) => {
    let t = Lt(e);
    return Ke(n[t + 160], n[t + 161], e - t);
  },
  zi = (n, e) => (n - sn(ei, e)) * sn(pr, e),
  ys = (n) => sn(Yp, n),
  Zp = 1.773;
function Jp(n, e = 1) {
  let t = e < 0 ? -1 : 1,
    i = t < 0 ? 2.16 : 0;
  return (
    t * (Zp + 0.071 * j(n * 0.105 + i) + 0.101 * j(n * 0.051 + i * 0.47) + 0.043 * j(n * 0.216 + i))
  );
}
function p_(n, e = 1) {
  return Qn(n) + (e * Zp) / sn(pr, n);
}
function yd(n, e, t) {
  let i = K(n),
    s = Rt(n),
    r = i - t + s * (0.099 * j(0.28 * e) + 0.045 * j(0.83 * e)),
    a = Le((r + 0.14) / 1.2),
    o = Le((r + 0.83) / 1.11),
    l = sn(aa, e) + sn(hr, e) * n - 0.0125 * We(3.2, i);
  if (r < 0.6) {
    let c = K(K(n - Jp(e, n)) - 0.841);
    (l +=
      0.0055 * j(e * 1.35 + 0.3 * n) +
      0.0035 * j(e * 3.18 + n * 1.75) +
      0.0023 * j(e * 6.28 - n * 1.43)),
      (l +=
        0.051 *
        (1 - Le((i - 0.083 - 0.078 * j(0.478 * e)) / 0.38)) *
        (0.79 + 0.18 * j(e * 0.758) + 0.17 * j(n * 8.4 + e * 2.7)));
    let h = 0.66 + 0.24 * j(0.047 * e + 0.17) + 0.13 * j(0.183 * e + 0.086 * n);
    (l -= (1 - Le((c - 0.084) / 0.221)) * (0.011 + 0.023 * h)),
      (l += (0.011 + 0.008 * j(n * 3.1 + e * 0.87)) * Kt(-((c - 0.228) ** 2) * 164)),
      (l += 0.0056 * j(n * 21.1 + e * 0.084 + j(0.416 * e) * 0.56) * h);
  }
  if (r > -0.83) {
    let c =
        0.156 * j(e * 0.37 + n * 0.36) + 0.11 * j(e * 0.804 + n * 0.17) + 0.067 * j(1.47 * e + 0.95 * n),
      h = 0.028 * j(3.7 * e - n * 2.9) + 0.034 * j(2.16 * e + n * 5.58) + 0.025 * j(e * 5.61 + n * 8),
      u =
        j(e * 9.41 + n * 7.3) * j(e * 4.77 - n * 11.37) +
        j(14.86 * n + 0.82 * e) * j(1.87 * n + e * 7.288);
    (h += 0.048 * u * Le((0.88 - K(r + 0.15)) / 0.6)),
      (l += a * (0.56 + 0.19 * Ze(e * 0.125 + n * 0.34) + 0.088 * j(1.5 * n + e * 0.28) + c * 0.63)),
      (l += o * (0.116 + h + 0.047 * j(e * 1.74 - n * 4.3) + 0.133 * j(0.53 * e + 1.86 * n) * a)),
      (l += pe(0, r - 1.6) * (0.11 + 0.13 * j(0.041 * e + 0.12 * n) + 0.048 * Ze(0.092 * e + n * 0.22)));
  }
  return l;
}
function mo(n, e) {
  return yd(zi(n, e), e, ys(e));
}
function m_(n, e) {
  return (
    Le((j(0.031 * n) + 0.42 * j(0.089 * n) + 0.075 * j(1.2 * e + 0.23 * n) - 0.978) * 5.45) *
    Le((n - 118) / 15)
  );
}
