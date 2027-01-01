const seatControls = [
  ["height", "Высота", -9, 9, " см"],
  ["forward", "Вперёд", -12, 14, " см"],
  ["right", "Вправо", -12, 12, " см"],
  ["pitch", "Наклон", -12, 12, "°"],
  ["yaw", "Поворот", -15, 15, "°"],
  ["driverField", "Обзор", 52, 80, "°"],
  ["inertia", "Инерция головы", 0, 100, "%"],
  ["turnLook", "Взгляд в повороте", 0, 100, "%"],
  ["stability", "Стабилизация горизонта", 0, 100, "%"],
  ["vibration", "Тряска на неровностях", 0, 100, "%"],
];
const seatDefaults = {
  height: 0,
  forward: 0,
  right: 0,
  pitch: -6,
  yaw: 2,
  driverField: 75,
  inertia: 72,
  turnLook: 65,
  stability: 82,
  vibration: 22,
};
const seatPose = { ...seatDefaults };
