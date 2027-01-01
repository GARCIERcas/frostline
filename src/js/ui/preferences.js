var fm = "frostline.F06.settings";
function Ib() {
  let n = {
    quality: bt,
    aaMode: Xt,
    scaleMode: gs,
    environment: ms,
    skyLevel: ki,
    snowLevel: an,
    lightTemp: lr,
    exposure: or,
    assist: dn,
    cam: ut,
    ...seatPose,
    edgeSoftness,
    steadiness: ga,
    shakeLevel: va,
    glassSnow: Ln.value,
    wiperMode: ua,
    snowMix: fr,
    volume: Fi ? 0 : di,
  };
  try {
    localStorage.setItem(fm, JSON.stringify(n));
  } catch {}
}
function Lb() {
  try {
    let n = JSON.parse(localStorage.getItem(fm));
    if (!n || typeof n != "object") return;
    let e = (i, s, r, a) => (typeof n[i] == "number" && Number.isFinite(n[i]) ? H(n[i], s, r) : a),
      t = (i, s, r) => Ue(e(i, 0, s, r));
    (bt = t("quality", 2, bt)),
      (Xt = t("aaMode", 2, Xt)),
      (gs = t("scaleMode", 4, gs)),
      (ki = e("skyLevel", 0, 1, ki)),
      Jl(t("environment", 2, ms)),
      (an = t("snowLevel", 4, an)),
      (lr = t("lightTemp", 2, lr)),
      (or = e("exposure", 0.48, 2.2, or)),
      (dn = t("assist", 2, dn)),
      (ut = t("cam", 4, ut));
    for (const [key, , min, max] of seatControls)
      seatPose[key] = Ue(e(key, min, max, seatDefaults[key]));
    if (!("vibration" in n)) {
      // Upgrade only the former factory pose. Keep individual seat adjustments.
      const custom =
        ["height", "forward", "right", "pitch", "yaw"].some((k) => n[k]) ||
        (n.driverField != null && n.driverField !== 66);
      if (!custom) Object.assign(seatPose, seatDefaults);
      if (n.shakeLevel > 0) seatPose.vibration = Ue(100 * e("shakeLevel", 0, 1, 0.22));
      if (n.steadiness != null) seatPose.stability = Ue(100 * e("steadiness", 0, 1, 0.82));
    }
    (edgeSoftness = e("edgeSoftness", 0, 1, edgeSoftness)),
      (ga = e("steadiness", 0, 1, ga)),
      (va = e("shakeLevel", 0, 1, va)),
      (Ln.value = e("glassSnow", 0, 1, Ln.value)),
      (ua = t("wiperMode", 1, ua)),
      (fr = e("snowMix", 0, 1, fr)),
      (di = e("volume", 0, 1, di)),
      (Fi = di <= 0.001);
  } catch {}
}
