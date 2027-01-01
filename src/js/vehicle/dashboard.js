var ro = new xn(),
  _n = new xn(),
  xp = vt(-0.4055, 0.825, -0.428),
  q_ = vt(0, 0.332, 0.944).normalize(),
  $s = [],
  Rl = vt(0, 0.303, 0.953).normalize(),
  Gl,
  ao,
  tm,
  oo,
  td,
  yp = -60,
  _p = -60,
  bp = -60;
function Y_() {
  Mn.add(ro), Mn.add(_n);
  let n = (t, i, s, r, a = !1) => {
    let o = document.createElement("canvas");
    (o.width = t), (o.height = i);
    let l = new qr(o);
    (l.flipY = !0),
      (l.wrapS = l.wrapT = ai),
      (l.generateMipmaps = !0),
      (l.minFilter = wl),
      (l.anisotropy = 4);
    let c = pi(
        shader("car/display.glsl"),
        { side: ln },
        "",
        { albedo: te(l), brightness: te(r), screenFace: te(+a) },
        "uniform float brightness,screenFace;"
      ),
      h = Pn(s, c, _n);
    return { g: o.getContext("2d", { alpha: !1 }), texture: l, board: h };
  };
  (Gl = n(182, 185, new li(0.035, 0.037), 0.645)),
    (Gl.board.rotation.x = -0.308),
    Gl.board.position.set(-0.403, 0.868, -0.697),
    (ao = n(768, 109, new li(0.18, 0.0234), 0.691)),
    (ao.board.rotation.x = -0.318),
    ao.board.position.set(-0.403, 0.822, -0.677);
  let e = (t) => ps[0].find((i) => i.id === t).geo;
  tm = n(736, 320, e(21), 0.493, !0);
  for (let t = 0; t < 2; t++) {
    let i = e(70 + t),
      s = vt(t ? -0.3458 : -0.4606, 0.8577, t ? -0.6892 : -0.6909);
    i.translate(-s.x, -s.y, -s.z);
    let r = Pn(i, pi(shader("car/needle.glsl")), _n);
    r.position.set(t ? -0.3443 : -0.4622, 0.8664, -0.6904), r.scale.setScalar(0.967), $s.push(r);
  }
  for (let t = 0; t < 2; t++) {
    let i = new Ei(0.0118, 0.00121, 0.0012);
    i.translate(-0.0056, 0, 0);
    let s = Pn(i, pi("gl_FragColor=vec4(vec3(.83,.035,.005)*instrumentPower(),1.);"), _n);
    s.position.set(t ? -0.2789 : -0.5275, 0.841, -0.6904), $s.push(s);
  }
  (oo = new Yt(36, 2.95, 0.19, 300)),
    (td = new zt(832, 282, { type: Nt.texture.type })),
    ($.sideMirror.value = td.texture),
    (_n.visible = !1);
}
function Z_() {
  let { g: n, texture: e } = Gl,
    t = Ue(Gn(v.u, v.v) * 3.6),
    i = v.reverse ? "R" : "D" + (v.ratio + 1);
  (n.fillStyle = "#020202"),
    n.fillRect(0, 0, 182, 185),
    (n.textAlign = "center"),
    (n.fillStyle = "#fff5e3"),
    (n.font = "600 74px M"),
    n.fillText(i, 91, 85);
  for (let r = 0; r < 3; r++)
    (n.fillStyle = r <= v.ratio ? "#ff7b32" : "#493630"), n.fillRect(43 + r * 33, 105, 26, 10);
  (v.stable > 0.24 || dn > 0) &&
    ((n.fillStyle = "#ffae47"),
    (n.font = "bold 34px M"),
    n.fillText(dn === 2 ? "OFF" : dn === 1 ? "MDM" : "DSC", 91, 166)),
    (e.needsUpdate = !0);
  let s = ao.g;
  if (
    ((s.fillStyle = "#020202"),
    s.fillRect(0, 0, 768, 109),
    (s.textAlign = "center"),
    (s.fillStyle = "#fc5428"),
    (s.font = "600 48px M"),
    s.fillText("\u221214.0 \xB0C", 102, 81),
    (s.fillStyle = "#fff5e7"),
    (s.font = "600 86px M"),
    s.fillText(t, 342, 83),
    (s.fillStyle = "#d5cfbf"),
    (s.font = "36px M"),
    s.fillText("km/h", 475, 79),
    (s.fillStyle = "#ee5424"),
    (s.font = "600 45px M"),
    s.fillText((v.mileage / 1e3).toFixed(1) + " km", 648, 81),
    Bi)
  ) {
    (s.lineWidth = 7),
      (s.strokeStyle = On ? "#2899ff" : "#40de61"),
      s.beginPath(),
      s.arc(244, 53, 18, -bn / 2, bn / 2),
      s.closePath(),
      s.stroke();
    for (let r = -1; r < 2; r++)
      s.beginPath(), s.moveTo(213, 53 + r * 12 + (On ? 0 : 8)), s.lineTo(235, 53 + r * 12), s.stroke();
  }
  ao.texture.needsUpdate = !0;
}
function J_() {
  let { g: n, texture: e } = tm,
    t = v.s,
    i = pe(0, (5200 - fa[H(Ue(t), 0, jn)]) / 1e3),
    s = 1.63,
    r = 272,
    a = 209,
    o = i.toFixed(1).replace(".", ",") + " км";
  (n.fillStyle = "#080809"),
    n.fillRect(0, 0, 736, 320),
    n.save(),
    n.beginPath(),
    n.rect(0, 41, 498, 273),
    n.clip(),
    (n.fillStyle = "#101822"),
    n.fillRect(0, 40, 498, 280),
    n.translate(r, a),
    n.rotate(-v.yaw);
  for (let m = -10; m <= 10; m++) {
    let g = m * 36;
    n.beginPath();
    for (let x = -325; x < 350; x += 6) {
      let d = t + x,
        p = j(0.064 * (d + g)) * 0.096 + j(0.021 * (d - g)) * 0.122;
      n.lineTo((Qn(d) - v.x) * s + g * (1 + p), -x * s);
    }
    (n.strokeStyle = m % 4 === 0 ? "#2a3840" : "#1c2a32"),
      (n.lineWidth = m % 4 === 0 ? 2.45 : 1.75),
      n.stroke();
  }
  n.beginPath();
  for (let m = -335; m < 355; m += 2) n.lineTo((Qn(t + m) - v.x) * s, -m * s);
  for (let [m, g] of [
    ["#020812", 28],
    ["#bfd4ec", 17],
    ["#437dae", 10],
  ])
    (n.strokeStyle = m), (n.lineWidth = g), n.stroke();
  n.restore(),
    n.beginPath(),
    n.moveTo(r, a - 31),
    n.lineTo(r - 19, a + 16),
    n.lineTo(r, a + 9),
    n.lineTo(r + 19, a + 16),
    n.closePath(),
    (n.fillStyle = "#ff621b"),
    n.fill(),
    (n.strokeStyle = "#ffdfb1"),
    (n.lineWidth = 4),
    n.stroke(),
    (n.textAlign = "left"),
    (n.fillStyle = "#e2d9cb"),
    (n.font = "26px M"),
    n.fillText("100 м", 26, 290),
    (n.fillStyle = "#e7e2da"),
    n.fillRect(26, 298, 163, 3),
    (n.fillStyle = "#bb4b24"),
    n.fillRect(0, 39, 736, 4),
    n.fillRect(498, 42, 3, 277),
    (n.fillStyle = "#dfa958"),
    (n.font = "600 25px M"),
    n.fillText("Навигация", 24, 29),
    (n.fillStyle = "#ece4d6"),
    (n.font = "600 23px M"),
    n.fillText("Ночной перевал", 520, 29);
  let l = 0,
    c = 0;
  for (let m = 5; m <= 185 && t + m < jn; m += 5) {
    let g = po(t + m + 17) - po(t + m);
    if (K(g) > 0.073) {
      (c = g), (l = m);
      break;
    }
  }
  n.save(),
    n.translate(615, 112),
    n.scale(c < 0 ? -1 : 1, 1),
    (n.strokeStyle = "#f8edda"),
    (n.lineWidth = 13),
    (n.lineCap = "round");
  let h = c ? We(1.13, 0.53 + K(c) * 2.7) : 0;
  n.beginPath(), n.moveTo(-20, 41), n.lineTo(-20, 11);
  let u = -20 + 52 * j(h),
    f = 3 - 52 * Ze(h);
  n.quadraticCurveTo(-20, 3, u, f),
    n.stroke(),
    n.translate(u, f),
    n.rotate(h),
    n.beginPath(),
    n.moveTo(-18, 20),
    n.lineTo(0, 0),
    n.lineTo(18, 20),
    n.stroke(),
    n.restore(),
    (n.textAlign = "center"),
    (n.fillStyle = "#f7e6cc"),
    (n.font = "600 39px M"),
    n.fillText(l ? l + " м" : o, 617, 197),
    (n.fillStyle = "#5e3826"),
    n.fillRect(520, 214, 199, 3),
    (n.fillStyle = "#ff9354"),
    (n.font = "600 35px M"),
    n.fillText(o, 617, 258),
    (n.fillStyle = "#ddd8d1"),
    (n.font = "25px M"),
    n.fillText("до финиша", 617, 295),
    (e.needsUpdate = !0);
}
var Mp = "",
  wp = -999,
  Sp = 9;
function nm() {
  let n = -v.steer * 12.98;
  if (
    (ro.quaternion.setFromAxisAngle(q_, n),
    ro.position.copy(xp).applyQuaternion(ro.quaternion).multiplyScalar(-1).add(xp),
    (_n.visible = ut === 4 && (it === "drive" || mi === "seat") && !Dn && !bs()),
    ($.cameraMode.value = _n.visible ? 4 : ut === 4 ? 0 : ut),
    !!_n.visible)
  ) {
    if (
      ($s[0].quaternion.setFromAxisAngle(Rl, 0.192 - 4.207 * H((Gn(v.u, v.v) * 3.6) / 330)),
      $s[1].quaternion.setFromAxisAngle(Rl, 0.236 - 4.207 * H(v.rev / 8e3)),
      $s[2].quaternion.setFromAxisAngle(Rl, -2.14 + 0.025 * H(v.mileage / 5200)),
      $s[3].quaternion.setFromAxisAngle(Rl, -0.83 - 0.38 * H(v.time / 208)),
      dt - _p > 0.045 || yt)
    ) {
      let e = [
        v.ratio,
        v.reverse,
        Ue(Gn(v.u, v.v) * 3.6),
        v.stable > 0.24,
        dn,
        Ue(v.mileage * 0.01),
        On,
      ].join(",");
      (yt || Mp !== e) && (Z_(), (Mp = e)), (_p = dt);
    }
    (yt || (dt - bp > 0.115 && (K(v.s - wp) > 0.12 || K(Sp - v.yaw) > 0.002))) &&
      (J_(), (bp = dt), (wp = v.s), (Sp = v.yaw));
  }
}
function $_() {
  if (
    !_n.visible ||
    (!yt && (dt - yp < 0.05 || (v.stationary > 0.61 && Gt.ready && Xp() === Gt.fingerprint)))
  )
    return;
  let n = hn.position,
    e = j(v.yaw),
    t = Ze(v.yaw);
  oo.position.set(n.x - e * 2.445, n.y + 1.23 - v.pitch * 2.45, n.z + t * 2.445),
    oo.lookAt(n.x - e * 20, n.y - 0.16 - v.pitch * 20, n.z + t * 20),
    (hn.visible = !1),
    Ne.setRenderTarget(td),
    Ne.render(rn, oo),
    Ne.setRenderTarget(null),
    (hn.visible = !0),
    (yp = dt);
}
