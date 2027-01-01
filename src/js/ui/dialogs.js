function ti(n, e) {
  it === "drive" && rr("pause"), (mi = n), _a();
  let t = he("panel");
  t.parentNode.scrollTop = 0;
  let i = (r, a) => '<div class="pair"><span>' + r + "</span>" + a + "</div>",
    s = (r, a, o = !1) =>
      '<button id="' + r + '" class="' + (o ? "primary" : "") + '">' + a + "</button>";
  if (
    ((he("close").hidden = n === "finish"),
    n === "help" &&
      (t.innerHTML =
        "<h2>Управление</h2>" +
        [
          ["Газ", "W / \u2191"],
          ["Тормоз и задний ход", "S / \u2193"],
          ["Руль", "A D / \u2190 \u2192"],
          ["Ручник", "Пробел"],
          ["Смена камеры", "C / 1\u20135"],
          ["Вид из салона", "5"],
          ["Взгляд в боковые зеркала", "Z / X"],
          ["Настройка камеры в салоне", "B"],
          ["Осмотреть кузов или салон", "Тянуть мышью"],
          ["Приблизить при осмотре", "Колесо мыши"],
          ["Взгляд назад", "Q"],
          ["Дальний / ближний / выкл.", "L"],
          ["Тёплый свет в салоне", "I"],
          ["Разовый взмах дворников", "V"],
          ["Скрыть интерфейс", "H"],
          ["Вернуться на трассу", "R"],
          ["Звук / полный экран", "M / F"],
          ["Пауза", "Esc"],
        ]
          .map(([r, a]) => i(r, "<kbd>" + a + "</kbd>"))
          .join("") +
        "<p>В заезде на время секундомер запускается с первым нажатием на педаль. Возврат на трассу добавляет 3 секунды. Геймпад \u2014 левый стик, RT и LT, кнопка A. Правый стик управляет взглядом в салоне.</p>"),
    (n === "pause" || n === "finish") &&
      ((t.innerHTML =
        "<h2>" +
        (n === "pause" ? "Пауза" : fi ? "Конец маршрута" : e ? "Новый рекорд" : "Финиш") +
        "</h2>" +
        (fi
          ? i("Пройдено", (v.mileage / 1e3).toFixed(2).replace(".", ",") + " км")
          : i("Время", fd(v.time)) + i("Лучший заезд", Ks ? fd(Ks) : "\u2014")) +
        (n === "pause" ? s("resume", "Продолжить", !0) : "") +
        s("restart", "Начать заново", n === "finish") +
        (n === "pause"
          ? s("rescue", fi ? "Вернуться на трассу" : "Вернуться на трассу (+3 с)") +
            s("options", "Настройки") +
            s("controls", "Управление")
          : "") +
        s("back", "Главное меню")),
      (he("restart").onclick = Td),
      (he("back").onclick = Db),
      n === "pause" &&
        ((he("resume").onclick = () => rr("drive")),
        (he("rescue").onclick = () => {
          rr("drive"), im();
        }),
        (he("options").onclick = () => ti("settings")),
        (he("controls").onclick = () => ti("help")))),
    n === "credits" && (t.innerHTML = he("credits").innerHTML),
    n === "settings")
  ) {
    let r = (h, u, f) =>
        '<select id="' +
        h +
        '">' +
        u.map((m, g) => "<option " + (g === f ? "selected" : "") + ">" + m + "</option>").join("") +
        "</select>",
      a = (h, u, f = 0, m = 100) =>
        '<input type="range" min="' +
        f +
        '" max="' +
        m +
        '" value="' +
        Ue(u * 100) +
        '" id="' +
        h +
        '">',
      o = (h, u) => "<section><h3>" + h + "</h3>" + u.join("") + "</section>",
      l = o("Изображение", [
        i("Качество", r("quality", ["Экономное", "Высокое", "Ультра"], bt)),
        i("Сглаживание", r("smooth", ["Выкл.", "TAA", "TAA + MSAA 4\xD7"], Xt)),
        i("Масштаб рендера", r("resolution", ["Авто", "60 %", "75 %", "85 %", "100 %"], gs)),
        i("Освещение", r("skyMode", ["Чёрная ночь", "Синие сумерки", "Морозный туман"], ms)),
        i("Свет неба", a("skyPower", ki)),
        i("Снегопад", r("snowfall", ["Нет", "Слабый", "Обычный", "Сильный", "Очень сильный"], an)),
        i("Свет фар", r("warmth", ["Тёплый", "Холодный", "Янтарный"], lr)),
        i("Экспозиция", a("ev", or, 48, 220)),
        i(
          'Обзор в салоне <output id="fovValue">' + seatPose.driverField + "°</output>",
          a("driverField", seatPose.driverField / 100, 52, 80)
        ),
        i(
          'Размытие краёв <output id="blurValue">' + Ue(edgeSoftness * 100) + "%</output>",
          a("edgeSoftness", edgeSoftness)
        ),
      ]),
      c = o("За рулём", [
        i("Стабилизация", r("assist", ["DSC", "M Dynamic Mode", "DSC выкл."], dn)),
        i("Камера", r("view", ["Сзади", "Вблизи", "С капота", "Дорога", "Из салона"], ut)),
        '<button id="editSeat">Камера в салоне<span>Настроить →</span></button>',
        i("Плавность камеры", a("steady", ga)),
        i("Тряска камеры", a("shake", va)),
        i("Снег на стекле", a("glassSnow", Ln.value)),
        i("Дворники", r("wipers", ["Вручную", "Авто"], ua)),
        i("Общая громкость", a("vol", Fi ? 0 : di)),
        i("Шум снега и шин", a("snowMix", fr)),
        '<div class="footnote"><kbd>I</kbd> Свет в салоне &nbsp; <kbd>V</kbd> Один взмах щёток</div>',
      ]);
    t.innerHTML =
      '<header><h2>Настройки</h2><div class="system"><b id="adapter"></b><small id="sizeInfo"></small></div></header><div class="settings-grid">' +
      l +
      c +
      '</div><div class="settings-end">' +
      s("about", "Авторы и лицензии") +
      s("apply", "Готово", !0) +
      "</div>";
    for (let h of t.querySelectorAll("input,select")) {
      let u = h.parentElement.firstChild;
      h.setAttribute("aria-label", u.textContent);
    }
    pm(),
      (he("smooth").onchange = (h) => {
        (Xt = h.target.selectedIndex), Su();
      }),
      (he("resolution").onchange = (h) => {
        (gs = h.target.selectedIndex), Su();
      }),
      (he("quality").onchange = (h) => {
        (bt = h.target.selectedIndex), (ur = -999), Su();
      }),
      (he("skyMode").onchange = (h) => {
        Jl(h.target.selectedIndex), (yt = !0);
      }),
      (he("skyPower").oninput = (h) => {
        (ki = h.target.value / 100), Jl(ms), (yt = !0);
      }),
      (he("snowfall").onchange = (h) => (an = h.target.selectedIndex)),
      (he("assist").onchange = (h) => (dn = h.target.selectedIndex)),
      (he("warmth").onchange = (h) => {
        (lr = h.target.selectedIndex), (Gi = !0), (ra = 0);
      }),
      (he("driverField").oninput = (h) => {
        seatPose.driverField = +h.target.value;
        he("fovValue").value = seatPose.driverField + "°";
        yt = true;
      }),
      (he("edgeSoftness").oninput = (h) => {
        edgeSoftness = h.target.value / 100;
        he("blurValue").value = h.target.value + "%";
      }),
      syncViewControls();
    function syncViewControls() {
      const inside = ut === 4;
      const steady = he("steady"),
        shake = he("shake");
      steady.value = inside ? seatPose.stability : Ue(ga * 100);
      shake.value = inside ? seatPose.vibration : Ue(va * 100);
      for (const [slider, label] of [
        [steady, inside ? "Стабилизация горизонта" : "Плавность камеры"],
        [shake, inside ? "Тряска на неровностях" : "Тряска камеры"],
      ]) {
        slider.previousElementSibling.textContent = label;
        slider.setAttribute("aria-label", label);
      }
    }
    (he("steady").oninput = (h) => {
      if (ut === 4) seatPose.stability = h.target.valueAsNumber;
      else ga = h.target.value / 100;
    }),
      (he("glassSnow").oninput = (h) => (Ln.value = h.target.value / 100)),
      (he("wipers").onchange = (h) => {
        (ua = h.target.selectedIndex), (Ys = 0), (as = 0);
      }),
      (he("shake").oninput = (h) => {
        if (ut === 4) seatPose.vibration = h.target.valueAsNumber;
        else va = h.target.value / 100;
      }),
      (he("ev").oninput = (h) => (or = h.target.value / 100)),
      (he("view").onchange = (h) => {
        xa();
        ut = h.target.selectedIndex;
        syncViewControls();
        yt = true;
      }),
      (he("snowMix").oninput = (h) => {
        (fr = h.target.value / 100), ya();
      }),
      (he("vol").oninput = (h) => {
        Md(), (di = h.target.value / 100), (Fi = di === 0), _a(), ya();
      });
    for (let h of t.querySelectorAll("input,select")) h.addEventListener("change", Ib);
    (he("editSeat").onclick = openSeat),
      (he("about").onclick = () => ti("credits")),
      (he("apply").onclick = bc);
  }
}
function bc() {
  if (mi === "seat") return closeSeat(false);
  if (mi !== "finish") {
    if (mi === "credits") return ti("settings");
    if (mi !== "pause" && it === "pause") return ti("pause");
    rr(it === "pause" ? "drive" : "menu");
  }
}
