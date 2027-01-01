function Mb() {
  if (((stickYaw = stickPitch = id = sd = dc = 0), (rd = !1), !navigator.getGamepads)) return;
  let n = Array.from(navigator.getGamepads()).find((t) => t && t.mapping === "standard");
  if (!n) return;
  const axis = (value) => Rt(value) * H((K(value) - 0.15) / 0.85) ** 1.37;
  if (n.axes.length >= 4) {
    stickYaw = axis(n.axes[2]);
    stickPitch = -axis(n.axes[3]);
  }
  let e = n.axes[0];
  (dc = Rt(e) * H((K(e) - 0.081) / 0.89) ** 1.39),
    (id = n.buttons[7]?.value || 0),
    (sd = n.buttons[6]?.value || 0),
    (rd = n.buttons[0]?.pressed || !1);
}
