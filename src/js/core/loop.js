function dm(n) {
  requestAnimationFrame(dm);
  let e = Yl ? We(0.12, pe(1e-4, (n - Yl) / 1e3)) : 1 / 60;
  Yl = n;
  if (document.hidden) return;
  if (mi === "seat") {
    // Redraw only on input or resize. Keep the simulation and race clock paused.
    if (yt) {
      pc(0);
      yb(0);
      Wp(1 / 60);
    }
    return;
  }
  if (it === "pause" || it === "finish") return;
  (dt += e), ($.tm.value = dt);
  let t = null;
  if (it === "drive") {
    for (Mb(), er += e; er >= hs && it === "drive"; )
      if ((er < 2 * hs && _b(), rb(hs), advanceDriver(v, hs), (er -= hs), ++v.trailTick % 4 === 0))
        for (let i of v.wheels)
          i.normal > 120 &&
            K(v.u) + K(v.v) + K(i.omega) > 0.2 &&
            x_(i.id, i.track, i.rs, i.skid, i.spin);
    if (it === "finish") return;
    (t = v), (v = bb()), pc(e), yb(e), Nb();
  } else pc(e), nm(), bm();
  Py(e), lm(e), ya(), Wp(e), t && (v = t);
}
