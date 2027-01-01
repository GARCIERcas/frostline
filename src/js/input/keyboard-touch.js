addEventListener("keydown", (n) => {
  let e = n.code;
  if (e === "Escape" && !n.repeat) {
    mi ? bc() : it === "drive" && ti("pause");
    return;
  }
  if (!(mi || n.altKey || n.ctrlKey || n.metaKey)) {
    if (e === "Enter" && it === "menu" && !n.repeat && n.target.tagName !== "BUTTON") {
      Td();
      return;
    }
    ["Space", "ArrowUp", "ArrowDown", "ArrowRight", "ArrowLeft"].includes(e) &&
      it === "drive" &&
      n.preventDefault(),
      (_s[e] = !0),
      !n.repeat &&
        (e === "KeyM" && xm(),
        e === "KeyF" && ym(),
        it === "drive" &&
          (e === "KeyB" && openSeat(),
          e === "KeyC" && mm(),
          /^Digit[1-5]$/.test(e) && gm(+e[5] - 1),
          e === "KeyR" && im(),
          e === "KeyV" && gd(),
          e === "KeyL" && vm(),
          e === "KeyI" && toggleCabinLamp(),
          e === "KeyH" && ((lo = !lo), _a())));
  }
});
addEventListener("keyup", (n) => (_s[n.code] = !1));
for (let n of document.querySelectorAll("[data-key]"))
  (n.onpointerdown = (e) => {
    n.setPointerCapture(e.pointerId), (_s[n.dataset.key] = !0), n.classList.add("on");
  }),
    (n.onlostpointercapture = () => {
      (_s[n.dataset.key] = !1), n.classList.remove("on");
    }),
    (n.oncontextmenu = (e) => e.preventDefault());
function _m() {
  (_s = {}), it === "drive" && ti("pause"), ya();
}
addEventListener("blur", _m);
document.addEventListener("visibilitychange", _m);
