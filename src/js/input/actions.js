function mm() {
  gm((ut + 1) % 5);
}
function gm(n) {
  xa(), (ut = n), (yt = !0), Mo(["Сзади", "Вблизи", "С капота", "Дорога", "Из салона"][ut]);
}
function vm() {
  (On = (On + 1) % 3),
    (Bi = On !== 2),
    ($.beam.value = +(On === 1)),
    (da.z = 5e3),
    (ra = 0),
    he("lamps").classList.toggle("on", On === 1),
    he("lamps").classList.toggle("off", !Bi),
    Mo(["Ближний свет", "Дальний свет", "Фары выключены"][On]);
}
function Ad(n) {
  (fi = n),
    he("tour").classList.toggle("selected", !!n),
    he("attack").classList.toggle("selected", !n),
    (he("start").firstChild.nodeValue = n ? "Выехать" : "Начать заезд");
}
he("wipe").onclick = gd;
he("lamps").classList.add("on");
he("lamps").onclick = vm;
he("tour").onclick = () => Ad(1);
he("attack").onclick = () => Ad(0);
Ad(1);
addEventListener("pointermove", () => {
  (wd = dt + 2.55), he("tools").classList.remove("fade");
});
function xm() {
  Md(), (Fi = !Fi), di || ((di = 0.72), (Fi = !1)), _a(), ya();
}
async function ym() {
  try {
    document.fullscreenElement
      ? await document.exitFullscreen()
      : await document.documentElement.requestFullscreen();
  } catch {
    Mo("Полный экран недоступен");
  }
}
he("start").onclick = Td;
he("help").onclick = () => ti("help");
he("settings").onclick = () => (it === "drive" ? openSeat() : ti("settings"));
he("sound").onclick = xm;
he("fullscreen").onclick = ym;
he("pause").onclick = () => ti("pause");
he("close").onclick = bc;
he("cam").onclick = mm;
he("modal").onclick = (n) => {
  n.target === he("modal") && bc();
};
