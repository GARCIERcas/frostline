var wd = 0,
  On = 1,
  mi = "",
  Sd = 0,
  Yl = 0,
  er = 0;
try {
  Ks = Number(localStorage.getItem("Frostline2")) || 0;
} catch {}
function Mo(n) {
  (he("toast").innerText = n), (Sd = dt + 2.35);
}
function fd(n) {
  let e = Math.floor(n * 100),
    t = (i) => String(i).padStart(2, "0");
  return t(Math.floor(e / 6e3)) + ":" + t(Math.floor(e / 100) % 60) + "." + t(e % 100);
}
function _a() {
  let n = it === "menu";
  he("hud").classList.toggle("tour", !!fi),
    he("hud").classList.toggle("clean", !lo),
    he("tools").classList.toggle("clean", !lo && !n),
    he("tools").classList.remove("fade");
  for (let e of ["menu", "shade", "settings", "fullscreen"]) he(e).hidden = !n;
  for (let e of ["hud", "pause", "cam", "lamps"]) he(e).hidden = n;
  (he("settings").title = n ? "Настройки" : "Камера в салоне (B)"),
    he("settings").setAttribute("aria-label", he("settings").title),
    (he("settings").hidden = !n && (ut !== 4 || Dn)),
    (he("cabinLight").hidden = he("wipe").hidden = n || ut !== 4 || Dn),
    (he("tools").hidden = !!mi),
    (he("modal").hidden = !mi),
    (he("world").style.filter = it === "finish" ? "brightness(.75)" : ""),
    he("wave").setAttribute("d", Fi ? "M16 9l6 6m0-6-6 6" : "M16 8q4 4 0 8m3-11q7 7 0 14");
}
function rr(n) {
  xa(),
    (it = n),
    (ur = -999),
    (yt = !0),
    (wd = dt + 3),
    (_s = {}),
    (mi = ""),
    (Sd = 0),
    (Yl = 0),
    (er = 0),
    _a(),
    ya();
}
function Td() {
  Md(),
    (Hs = Ws = 0),
    (xd.value = vd.value = 0),
    Vy(),
    Gp(),
    (v = yc()),
    (ia = 0),
    (sr = 0),
    bd(),
    rr("drive"),
    Mo(
      matchMedia("(pointer:coarse)").matches
        ? "Нажмите \u25B2, чтобы тронуться"
        : "W или \u2191 \u2014 газ"
    );
}
function Db() {
  (v = yc()), bd(), rr("menu"), pc(0.01);
}
function Ub() {
  let n = !Ks || v.time < Ks;
  if (n && !fi) {
    Ks = v.time;
    try {
      localStorage.setItem("Frostline2", Ks);
    } catch {}
  }
  rr("finish"), ti("finish", n);
}
function pm() {
  (he("adapter").textContent = Ll),
    (he("sizeInfo").textContent =
      Rn +
      " \xD7 " +
      un +
      (Rn === hi ? "" : " \u2192 " + hi + " \xD7 " + Ri) +
      " \xB7 " +
      (Xt === 0
        ? "Без сглаживания"
        : Xt === 2
          ? "TAA + " + (Nt.samples || 0) + "\xD7 MSAA"
          : $l < 0.995
            ? "TAAU"
            : "TAA") +
      (co.fps && it === "pause" ? "  \xB7  " + co.fps + " FPS" : ""));
}
