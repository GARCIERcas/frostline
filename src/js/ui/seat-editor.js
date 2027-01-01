const motionNotes = {
  inertia: "Насколько голова смещается при разгоне, торможении и в поворотах.",
  turnLook: "Взгляд опережает машину в повороте и следует за направлением скольжения в заносе.",
  stability: "Чем выше значение, тем меньше кренится горизонт вместе с кузовом.",
  vibration: "Неровности под каждым колесом дают короткие толчки. При 0% они отключены.",
};
let seatSession = null;
function openSeat() {
  if (seatSession || !(it === "drive" || mi === "settings")) return;
  seatSession = { state: it, menu: mi, view: ut, pose: { ...seatPose } };
  ut = 4;
  rr("pause");
  mi = "seat";
  _a();
  he("hud").hidden = true;
  he("modal").classList.add("seat");
  he("close").setAttribute("aria-label", "Отменить");
  const panel = he("panel");
  panel.innerHTML = `<h2>Камера в салоне</h2>
  <div class="seat-tabs" role="group" aria-label="Настройки камеры">
   <button id="seatMotion" aria-pressed="true" aria-controls="seatDynamics">Движение</button>
   <button id="seatPosition" aria-pressed="false" aria-controls="seatPositioning">Посадка</button>
  </div>
  <div id="seatDynamics">
   <div class="seat-fields"></div>
   <p id="seatNote"></p>
  </div>
  <div id="seatPositioning" class="seat-fields" hidden></div>
  <div class="seat-actions"><button id="seatReset">Сбросить</button><button class="primary" id="seatApply">Готово</button></div>`;
  const motion = he("seatDynamics"),
    position = he("seatPositioning");
  const note = he("seatNote");
  function refresh() {
    for (const [key, , , , unit] of seatControls) {
      const value = seatPose[key],
        input = he("seat-" + key);
      input.value = value;
      const text = (value > 0 && key !== "driverField" && unit !== "%" ? "+" : "") + value + unit;
      input.nextElementSibling.value = text;
      input.setAttribute("aria-valuetext", text);
    }
    yt = true;
  }
  function choose(dynamic) {
    motion.hidden = !dynamic;
    position.hidden = dynamic;
    he("seatMotion").setAttribute("aria-pressed", String(dynamic));
    he("seatPosition").setAttribute("aria-pressed", String(!dynamic));
    he("seatReset").title = dynamic ? "Сбросить движение камеры" : "Сбросить посадку";
    panel.parentElement.scrollTop = 0;
  }
  for (const [key, name, min, max] of seatControls) {
    const row = document.createElement("label");
    row.innerHTML =
      name +
      '<input id="seat-' +
      key +
      '" type="range" min="' +
      min +
      '" max="' +
      max +
      '" aria-label="' +
      name +
      '"><output for="seat-' +
      key +
      '"></output>';
    (motionNotes[key] ? motion.firstElementChild : position).append(row);
    const input = he("seat-" + key);
    if (motionNotes[key]) {
      input.onfocus = () => {
        note.textContent = motionNotes[key];
      };
      input.setAttribute("aria-describedby", "seatNote");
    }
    input.oninput = () => {
      seatPose[key] = input.valueAsNumber;
      if (motionNotes[key]) note.textContent = motionNotes[key];
      refresh();
    };
  }
  he("seatMotion").onclick = () => choose(true);
  he("seatPosition").onclick = () => choose(false);
  he("seatReset").onclick = () => {
    const resetMotion = !motion.hidden;
    for (const [key] of seatControls) {
      if (Boolean(motionNotes[key]) === resetMotion) seatPose[key] = seatDefaults[key];
    }
    note.textContent = motionNotes.inertia;
    refresh();
  };
  he("seatApply").onclick = () => closeSeat(true);
  choose(true);
  note.textContent = motionNotes.inertia;
  refresh();
  he("seat-inertia").focus({ preventScroll: true });
}
function closeSeat(save) {
  const { state, menu, view, pose } = seatSession;
  seatSession = null;
  if (!save) Object.assign(seatPose, pose);
  if (!save || menu) ut = view;
  if (save) Ib();
  he("modal").classList.remove("seat");
  he("close").setAttribute("aria-label", "Закрыть");
  rr(state);
  if (menu) ti(menu);
}
