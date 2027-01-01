let cabinLampOn = false,
  cabinLampFade = 0;
function toggleCabinLamp() {
  if (it !== "drive" || ut !== 4 || Dn || bs()) return;
  cabinLampOn = !cabinLampOn;
  he("cabinLight").setAttribute("aria-pressed", String(cabinLampOn));
  wd = dt + 2.55;
  he("tools").classList.remove("fade");
  Mo(cabinLampOn ? "Свет в салоне включён" : "Свет в салоне выключен");
}
he("cabinLight").onclick = toggleCabinLamp;
function updateCabinLamp(step) {
  // Keep the switch independent of the headlights. Fade in about a quarter second.
  cabinLampFade = H(cabinLampFade + step * (cabinLampOn ? 4.5 : -3.5));
  $.cabinLamp.value = Le(cabinLampFade);
}
