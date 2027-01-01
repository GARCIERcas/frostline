function W_() {
  let n = {},
    e = {
      2: 0,
      3: 1,
      5: 2,
      6: 3,
      10: 5,
      12: 5,
      24: 7,
      25: 8,
      52: 0,
      53: 1,
      55: 2,
      56: 3,
      62: 4,
      63: 4,
      64: 1,
      68: 6,
    };
  function t(i) {
    if (n[i]) return n[i];
    let s = [7, 60, 61].includes(i);
    return (n[i] = pi(
      V_,
      { transparent: s, depthWrite: !s },
      "apertures=apertureRays*apertureRays;groundView=groundRays*groundRays;scatter=bounceRays*bounceRays;skyReturn=returnRays*returnRays;transport=cabinRays;interiorPart=cabinPart;faceLocal=normal;lowTransfer=snowRays;screenTransfer=ledRays;",
      { kind: te(i), albedo: te(Zl["m6_" + e[i]] || Zl.fresh), paintTint: G_ },
      B_
    ));
  }
  for (let { id: i, geo: s } of ps[0]) {
    if (i === 21 || i === 70 || i === 71 || Object.values(paneIDs).includes(i)) continue;
    let r = Pn(s, t(i), i >= 50 && i <= 56 ? ro : Mn);
    [7, 60, 61].includes(i) && (r.renderOrder = 1);
  }
  for (let i of [-1.558, 1.406])
    for (let s of [-0.795, 0.795]) {
      let r = new xn(),
        a = new xn();
      Mn.add(r),
        r.add(a),
        r.position.set(s, 0.346, i),
        (r.rotation.order = "YXZ"),
        (r.scale.x = -Rt(s) * (i < 0 ? 0.9 : 0.979));
      for (let { id: o, geo: l } of ps[1]) Pn(l, t(o), [39, 41].includes(o) ? r : a);
      pd.push({ w: r, roll: a, x: s, z: i });
    }
  X_();
  buildBootSnow();
}
function X_() {
  let n = document.createElement("canvas");
  (n.width = 768), (n.height = 188);
  let e = n.getContext("2d");
  (e.fillStyle = "#0c0d0e"),
    e.fillRect(0, 0, 768, 188),
    (e.fillStyle = "#1c1c1b"),
    e.fillRect(18, 14, 732, 155),
    (e.strokeStyle = "#8c8a83"),
    (e.lineWidth = 4),
    e.strokeRect(21, 17, 726, 149),
    (e.font = "110px O, Impact, sans-serif"),
    (e.textAlign = "center"),
    (e.fillStyle = "#bebdb6"),
    e.fillText("М 006 ММ", 302, 137),
    e.fillRect(594, 17, 4, 149),
    (e.font = "62px O, Impact"),
    e.fillText("10", 668, 99),
    (e.font = "bold 27px Arial"),
    e.fillText("RUS", 668, 139),
    (e.fillStyle = "#090909"),
    e.beginPath(),
    e.arc(49, 87, 9, 0, Wt),
    e.fill(),
    e.beginPath(),
    e.arc(716, 87, 9, 0, Wt),
    e.closePath(),
    e.fill();
  let t = new qr(n);
  t.anisotropy = 8;
  let i = plateWithSnow(t);
  i.position.set(0, 0.433, 2.481), (i.rotation.x = -0.131);
}
