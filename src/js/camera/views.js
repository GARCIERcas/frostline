function bs() {
  return Ie.drag || Ie.amount > 0.002;
}
function xa() {
  gb(),
    (Ie.drag = !1),
    (Ie.id = -1),
    (Ie.stay = Ie.amount = 0),
    (Ie.yaw = Ie.yawNow = 0),
    (Ie.pitch = Ie.pitchNow = 0.18),
    (Ie.radius = 5.7);
}
function xb(n, e, t, i, s = !1) {
  let r = ud[n];
  if (!r || s) return (ud[n] = { p: e, v: 0 }), e;
  let a = r.p - e,
    o = r.v + t * a,
    l = Kt(-t * i);
  return (r.p = e + (a + o * i) * l), (r.v = (r.v - t * o * i) * l), r.p;
}
function yb(n) {
  let e = Gn(v.u, v.v),
    t = mi !== "seat" && (jr("KeyQ") || (v.reverse && v.u < -0.54));
  t !== Dn && ((Dn = t), (yt = !0), xa());
  let i = Ie.drag || dt < Ie.stay;
  (Ie.amount = i ? xt(Ie.amount, 1, n * 11) : xt(Ie.amount, 0, n * 5.4)),
    !i && Ie.amount < 0.002 && Ie.amount > 0 && xa(),
    (Ie.yawNow = xt(Ie.yawNow, Ie.yaw, n * 25)),
    (Ie.pitchNow = xt(Ie.pitchNow, Ie.pitch, n * 25));
  let s = bs(),
    r = ut === 4 && !t && !s,
    a = ut === 2 && !t && !s,
    o = ut === 3 && !t && !s,
    l = r || a || o,
    c = ga,
    h = (E, A, P) => xb(E, P, A, n, yt),
    u = xo(v.v, K(v.u) + 1.85) * Rt(v.u),
    f = H(u, -0.68, 0.68) * H(e / 4.5) * (1 - v.hand * 0.28),
    m = v.yaw + f * Ke(0.26, 0.64, c);
  (ia = h("trajectory", Ke(18.5, 6.65, c), m)), (Va = h("wheelbase", Ke(23, 10, c), v.yaw));
  let g = ia - v.yaw;
  K(g) > 1.21 && (ia = ud.trajectory.p = v.yaw + Rt(g) * 1.21), (Pl = h("speed", 5.7, e));
  let x = nr(v.s) + sn(hr, v.s) * zi(v.x, v.s) - 0.042,
    d = xc(v.s) * Ze(v.yaw) + sn(hr, v.s) * j(v.yaw),
    p = h("rise", Ke(20, 7.5, c), H(v.ride - x, -0.16, 0.65));
  (Vs = x + p * Ke(0.98, l ? 0.46 : 0.31, c)),
    ($r = h("horizon", Ke(19, 7.5, c), Ke(d, v.pitch, Ke(0.92, l ? 0.34 : 0.24, c)))),
    (Cl = h("bank", Ke(17, 5.3, c), H(v.roll, -0.127, 0.127))),
    (Il = h("lean", 5.6, H(v.ay, -5.7, 5.7) * 0.025));
  let w = H((Pl - 3) / 43),
    b = va * (0.003 * H(e / 18) * H(v.springKick / 3) + 0.009 * v.deep * H(e / 10) + 0.041 * v.shake),
    S = b * j(26.4 * dt),
    C = b * Ze(22.8 * dt);
  if ((we.clearViewOffset(), nm(), r)) {
    driverView(n, h, e);
  } else if (l) {
    let E = Ke(Va, v.yaw, o ? 0.32 : 0.61),
      A = o ? 2.54 : 0.85,
      P = o ? 0 : -0.314,
      W = v.x + A * j(v.yaw) + Ze(v.yaw) * P,
      y = -v.s - A * Ze(v.yaw) + j(v.yaw) * P,
      _ = Vs + (o ? 1.34 : 1.26) + A * $r;
    a && (_ = pe(_, v.ride + 1.109));
    let D = h("peek", 6.2, H(v.steer, -0.26, 0.26)) * 0.026 * H(e * 0.2);
    we.position.set(W + S, _ + C, y),
      we.lookAt(W + j(E + D) * 24, _ + 24 * ($r - 0.061), y - Ze(E + D) * 24),
      we.rotateZ(Cl * Ke(0.57, o ? 0.043 : 0.119, c)),
      (we.fov = (o ? 52.4 : 59) + w * 3.2 + (we.aspect < 1 ? 13 : 0));
  } else {
    let E = ut === 1,
      A = E ? 5.76 : 7.09 + 0.017 * Pl,
      P = E ? 1.77 : 2.55 + 0.003 * Pl,
      W = ia + (t ? bn : 0),
      y = Ze(W),
      _ = j(W),
      D = Il,
      L = v.x - A * _ + y * D,
      z = -v.s + A * y + _ * D,
      B = h("speeddelta", 8.55, H(v.ax, -6, 6)) * 0.022 * c,
      U = L + _ * B,
      Y = z - y * B,
      O = ys(-Y) + 0.19,
      oe = zi(U, -Y),
      re = pe(0, K(oe) - O);
    U -= (Rt(oe) * re) / sn(pr, -Y);
    let ce = h("cliff", 12, H(re * 0.39, 0, 1.26)),
      ze = pe(Vs + P + ce, mo(U, -Y) + 0.81),
      je = E ? 4.7 : 5.75,
      J = h("grade", 7, H(yo((nr(v.s + y * 14) - nr(v.s)) / 14), -0.123, 0.123)),
      ie = Vs + (E ? 0.8 : 0.874) + je * (J * 0.91 + 0.09 * $r) + ce * 0.11,
      xe = Ke(W, Va + (t ? bn : 0), Ke(0.38, 0.132, c)),
      ue = v.x + j(xe) * je,
      Pe = -v.s - Ze(xe) * je;
    if (s) {
      let Ee = Va + Ie.yawNow,
        Ye = Ie.pitchNow,
        Qe = Ie.amount,
        Je = Ie.radius * Ze(Ye),
        I = -j(Ee),
        Mt = Ze(Ee),
        Ge = Je;
      for (let at = 1.6; at < Je; at += 0.24) {
        let Oe = v.x + I * at,
          R = v.s - Mt * at;
        if (K(zi(Oe, R)) > ys(R) + 0.68) {
          Ge = at;
          break;
        }
      }
      let $e = v.x + I * Ge,
        De = -v.s + Mt * Ge;
      (U = Ke(U, $e, Qe)),
        (Y = Ke(Y, De, Qe)),
        (ze = Ke(ze, pe(mo($e, -De) + 0.34, Vs + 0.68 + Ie.radius * j(Ye)), Qe)),
        (ue = Ke(ue, v.x, Qe)),
        (ie = Ke(ie, Vs + 0.69, Qe)),
        (Pe = Ke(Pe, -v.s, Qe));
    }
    we.position.set(U + S, ze + C, Y),
      we.lookAt(ue, ie, Pe),
      we.rotateZ(Cl * 0.045 * (1 - c) + Il * 0.009),
      (we.fov = Ke((E ? 53 : 50.5) + w * 4.9, 48, Ie.amount) + (we.aspect < 1 ? 13 : 0));
  }
  we.updateProjectionMatrix();
}
