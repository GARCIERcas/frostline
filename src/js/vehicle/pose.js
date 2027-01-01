var Va = 0,
  Vs = 0,
  $r = 0,
  Cl = 0,
  Pl = 0,
  Dn = !1,
  Il = 0;
var Rp = null;
function pc(n) {
  let e = j(v.yaw),
    t = Ze(v.yaw),
    i = 0.154;
  hn.position.set(v.x - e * i, v.ride + 0.002, -v.s + t * i),
    (hn.rotation.y = -v.yaw),
    Mn.rotation.set(v.pitch, 0, v.roll, "ZXY"),
    (Mn.position.y = -i * v.pitch);
  for (let h = 0; h < 4; h++) {
    let { w: u, roll: f, x: m, z: g } = pd[h],
      x = v.wheels[h],
      d = x.h - v.ride - v.pitch * x.l - v.roll * x.x,
      p = d < 0 ? pe(-0.071, d) : We(0.046, d),
      w = j(x.turn),
      b = pe(0, p),
      S = (x.front ? 0 : 0.007) + 0.068 * w * w + 0.15 * b;
    u.position.set(m - x.side * S, 0.346 + p, g + p * 0.045),
      u.rotation.set(0, -x.turn, x.side * ((x.front ? 0.018 : 0.025) + 0.33 * p) - w * 0.055, "YXZ"),
      (f.rotation.x = -x.angle);
  }
  $.pos.value.copy(hn.position),
    $.dir.value.set(e, -t),
    $.carFwd.value.set(e, 0, -t),
    ($.braking.value = pe(v.hand, v.brake)),
    ($.reverseLamp.value = +v.reverse);
  let r =
      Le((v.u - 0.85) / 4.3) *
      H(0.43 * v.steer + 0.274 * v.w, -0.234, 0.234) *
      (1 - 0.33 * H(K(v.v) * 0.17)),
    a = xc(v.s) * t,
    o = H(a + H(0.68 * (v.pitch - a), -0.071, 0.062), -0.235, 0.235),
    l = H(0.72 * v.roll, -0.061, 0.061),
    c = Rp !== v.wheels && yt;
  ($.phead.value = c ? o : xt($.phead.value, o, n * 13)),
    ($.turn.value = c ? r : xt($.turn.value, r, n * 6.8)),
    ($.beamRoll.value = c ? l : xt($.beamRoll.value, l, n * 11)),
    (Rp = v.wheels),
    ($.lit.value = Bi ? 1 : 0),
    ($.uMenu.value = +(it === "menu")),
    ($.cameraMode.value = it === "drive" ? ut : 0),
    $.white.value.set(
      ...[
        [1, 0.851, 0.714],
        [0.91, 0.944, 1],
        [1, 0.68, 0.362],
      ][lr]
    ),
    hd && (hd.visible = jn - v.s < 122),
    L_(v.s),
    __();
}
