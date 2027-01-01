function Nb() {
  if (
    ((he("settings").hidden = he("cabinLight").hidden = he("wipe").hidden = !_n.visible),
    (he("speed").hidden = ut === 4 && fi && !Dn),
    he("tools").classList.toggle("fade", dt > wd),
    (he("time").innerText = fd(v.time)),
    (he("left").innerText =
      ((5200 - We(5200, fa[H(Math.round(v.s), 0, jn)])) / 1e3).toFixed(2).replace(".", ",") + " КМ"),
    (he("progress").style.width = H(fa[H(Math.floor(v.s), 0, jn)] / 5200) * 100 + "%"),
    (he("gear").innerText = v.reverse ? "R" : v.ratio + 1),
    (he("km").innerText = Math.round(Math.hypot(v.u, v.v) * 3.6)),
    (he("rpm").style.transform = "scaleX(" + v.rev / 7300 + ")"),
    (he("toast").hidden = dt > Sd),
    (he("hint").style.opacity = v.time > 4 ? "0" : "1"),
    fi || !lo)
  )
    return;
  let n = he("map").getContext("2d");
  n.clearRect(0, 0, 360, 360), n.save(), n.translate(180, 269), n.rotate(-v.yaw), n.beginPath();
  for (let e = -45; e < 150; e += 2) n.lineTo((Qn(v.s + e) - v.x) * 1.78, -e * 1.78);
  (n.lineCap = "round"),
    (n.strokeStyle = "#0511209e"),
    (n.lineWidth = 19),
    n.stroke(),
    (n.strokeStyle = "#d5efffbb"),
    (n.lineWidth = 9),
    n.stroke(),
    n.restore(),
    n.beginPath(),
    n.moveTo(180, 243),
    n.lineTo(163, 289),
    n.lineTo(180, 281),
    n.lineTo(197, 289),
    n.closePath(),
    (n.lineWidth = 5),
    (n.strokeStyle = "#032639"),
    n.stroke(),
    (n.fillStyle = "#ead5aa"),
    n.fill();
}
