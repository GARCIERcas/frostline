var ha = he("world");
ha.addEventListener("pointerdown", (n) => {
  if (!(it !== "drive" || mi || n.button !== 0 || Ie.drag || Dn)) {
    if (ut === 4) {
      if (qe.id >= 0) return;
      (qe.yaw = qe.yawNow),
        (qe.pit = qe.pitNow),
        (qe.id = n.pointerId),
        (qe.returning = false),
        (qe.x = n.clientX),
        (qe.y = n.clientY),
        ha.setPointerCapture(n.pointerId);
      return;
    }
    (Ie.drag = !0),
      (Ie.x = n.clientX),
      (Ie.y = n.clientY),
      (Ie.id = n.pointerId),
      (ur = -999),
      ut > 1 && (yt = !0),
      ha.setPointerCapture(n.pointerId);
  }
});
ha.addEventListener("pointermove", (n) => {
  if (qe.id === n.pointerId) {
    let e = H(3.43 / pe(300, innerHeight), 0.00155, 0.006) * ar((we.fov * bn) / 360);
    (qe.yaw = H(qe.yaw + (n.clientX - qe.x) * e, -1.45, 1.55)),
      (qe.pit = H(qe.pit - (n.clientY - qe.y) * e, -0.84, 0.5)),
      (qe.x = n.clientX),
      (qe.y = n.clientY);
    return;
  }
  !Ie.drag ||
    n.pointerId !== Ie.id ||
    ((Ie.yaw += (n.clientX - Ie.x) * 0.0063),
    (Ie.pitch = H(Ie.pitch + (n.clientY - Ie.y) * 0.0042, -0.08, 1.15)),
    (Ie.x = n.clientX),
    (Ie.y = n.clientY));
});
ha.addEventListener("lostpointercapture", (n) => {
  qe.id === n.pointerId && ((qe.id = -1), (qe.until = dt + 0.2)),
    n.pointerId === Ie.id && ((Ie.drag = !1), (Ie.stay = dt + 0.46), ut > 1 && (xa(), (yt = !0)));
});
ha.addEventListener(
  "wheel",
  (n) => {
    if (ut === 4 && it === "drive" && !Dn) {
      (qe.returning = false),
        (qe.zoom = H(
          qe.zoom * Kt(-n.deltaY * (n.deltaMode === 1 ? 0.051 : n.deltaMode === 2 ? 0.324 : 0.00176)),
          1,
          3.8
        )),
        (qe.until = dt + 1.85),
        n.preventDefault();
      return;
    }
    Ie.drag && ((Ie.radius = H(Ie.radius + 0.0036 * n.deltaY, 3.8, 8.34)), n.preventDefault());
  },
  { passive: !1 }
);
