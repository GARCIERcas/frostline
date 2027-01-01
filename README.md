# Frostline • Ночной перевал

**[Играть в браузере](https://garciercas.github.io/frostline/)**

Для запуска без интернета запустите [build.cmd](build.cmd) и откройте созданный файл `dist/Frostline.html` в Chrome или Edge с WebGL 2. Этот файл можно переносить отдельно. Локальный сервер для игры не нужен.

GitHub Pages публикует `index.html` из ветки `gh-pages`. При обновлении сайта в эту ветку нужно положить новую сборку из `dist/Frostline.html` под именем `index.html`.

Браузер может хранить настройки и рекорд отдельно для сайта и локальной копии игры.

## Как вносить изменения

1. Запустите [watch.cmd](watch.cmd) и оставьте окно открытым.
2. Редактируйте файлы в [src](src/) и [assets](assets/). После сохранения дождитесь сообщения о сборке и обновите открытую игру клавишей F5.
3. Остановите наблюдение через Ctrl+C. Для разовой сборки без наблюдения запустите [build.cmd](build.cmd).

Файлы в `dist` создаются заново. Правки в них исчезнут при сборке. [src/index.html](src/index.html) — шаблон с местами для вставки частей страницы.

Сборщик использует только встроенные средства Node.js. Подойдёт Node.js 22 или новее. В Windows командные файлы также ищут Node.js из поставки Codex. Для запуска из терминала используйте `node tools/build.mjs` или `node tools/build.mjs --watch`.

## Где что менять

| Задача | Файлы |
| --- | --- |
| Главное меню, заголовок, кнопки, авторы | [html/menu.html](src/html/menu.html), [html/toolbar.html](src/html/toolbar.html), [html/credits.html](src/html/credits.html) |
| Оформление и адаптация к экрану | [styles](src/styles/), включая `base.css`, `menu.css`, `responsive.css`, `modes.css`, `settings.css`, `seat.css` |
| Спидометр, карта, таймер | [html/hud.html](src/html/hud.html), [styles/hud.css](src/styles/hud.css), [js/ui/hud.js](src/js/ui/hud.js) |
| Настройки, справка, пауза, результаты | [ui/dialogs.js](src/js/ui/dialogs.js), [ui/preferences.js](src/js/ui/preferences.js), [ui/race.js](src/js/ui/race.js) |
| Клавиши, мышь, сенсорные кнопки, геймпад | [input](src/js/input/), [physics/controls.js](src/js/physics/controls.js) |
| Масса, база, радиус колёс, передачи | [physics/vehicle.js](src/js/physics/vehicle.js) — `Jt`, `ma`, `dr`, `ku`, `Ap` |
| Мотор, подвеска, шины, пробуксовка, столкновения | [physics](src/js/physics/) — `powertrain.js`, `suspension.js`, `tires.js`, `traction.js`, `collisions.js` |
| Кузов, краска, номер, приборы | [vehicle](src/js/vehicle/), [shaders/car](src/shaders/car/), [textures/car](assets/textures/car/) |
| Камера и посадка водителя | [camera/seat-config.js](src/js/camera/seat-config.js), [camera/driver.js](src/js/camera/driver.js), [ui/seat-editor.js](src/js/ui/seat-editor.js) |
| Маршрут, дорога, колея, лес и финиш | [world](src/js/world/), [shaders/world](src/shaders/world/), [textures](assets/textures/) |
| Снегопад и снег из-под колёс | [weather](src/js/weather/), [shaders/snow](src/shaders/snow/) |
| Дворники, капли, налипание снега | [glass](src/js/glass/), [shaders/glass](src/shaders/glass/) |
| Фары, небо, тени и свет в салоне | [lighting](src/js/lighting/), [shaders/lighting](src/shaders/lighting/) |
| Рендер, разрешение, сглаживание, постобработка | [render](src/js/render/), [shaders/post](src/shaders/post/) |
| Звук мотора и окружения | [audio](src/js/audio/), [звуковые данные](assets/audio/) |

## Порядок выполнения

Исходный HTML содержал минифицированный код без исходной карты имён. Короткие имена сохранены. Файлы JS собираются в одном замыкании, поэтому функции и переменные видны соседним частям игры. [Three.js r169](src/vendor/three-r169.js) взят из исходной сборки и использует те же сокращённые имена.

- [core/start.js](src/js/core/start.js) — `Fb` загружает ресурсы, создаёт сцену и запускает первый кадр.
- [core/scene.js](src/js/core/scene.js) — `rn` хранит сцену, `we` камеру, `$` параметры шейдеров, `ps` группы геометрии, `Zl` текстуры. Режим игры записан в `it`, номер камеры в `ut`.
- [core/loop.js](src/js/core/loop.js) — `dm` продвигает симуляцию. Физика `rb` работает с шагом `hs = 1/240` секунды. Состояние машины хранится в `v`.
- [render/frame.js](src/js/render/frame.js) — `Wp` обновляет освещение и выполняет проходы отрисовки.

## Как подключать новые файлы

- **JS и CSS.** Впишите путь относительно `src` в [order.json](src/order.json). Порядок важен для инициализации и каскада стилей. Новую логику обычно удобно подключать перед `js/core/start.js`. Каждый JS-файл должен быть синтаксически завершённым.
- **HTML.** Сохраните фрагмент в `src/html` и вставьте, например, `{{html/menu.html}}` в шаблон страницы. Содержимое всплывающих окон формируется в JS.
- **GLSL.** Вызов вида `shader("world/road.glsl")` сборщик заменяет содержимым файла из `src/shaders` внутри шаблонной строки JS. Выражения `${...}` вычисляются в коде игры. Некоторые файлы содержат только фрагмент шейдера. Сохраните значимые переводы строк и подстановки.
- **Текстуры и звук.** Пути в [assets/manifest.json](assets/manifest.json) отсчитываются от `assets`. При замене файла по тому же пути менять манифест не нужно. Сохраняйте ключи текстур, порядок каналов и числовые параметры двигателя. Звуковые данные — знаковые 16-битные PCM little-endian без заголовка. Для контакта и дворников используется 24 кГц.
- **Освещение и шрифты.** Данные салона вставляются через `base64("lighting/...")` в [load-cabin.js](src/js/lighting/load-cabin.js). Пути к WOFF2 задаются в [fonts.css](src/styles/fonts.css) относительно `assets`.

### Геометрия

[geometry.bin.gz](assets/models/geometry.bin.gz) содержит 91 меш в исходном двоичном формате игры. [meshes.json](assets/models/meshes.json) задаёт порядок блоков. В каждой строке идут группа, ID, число вершин и число индексов. Пары группы и ID могут повторяться.

После распаковки на вершину приходится 16 байт, за вершинами идут 16-битные индексы с выравниванием до четырёх байт. Декодер находится в [core/load-assets.js](src/js/core/load-assets.js). При изменении порядка вершин салона нужно согласовать с ним данные света в [assets/lighting](assets/lighting/).

## Проверка сохранности

Команда `node tools/verify.mjs` пересобирает игру, сверяет разметку, пакет ресурсов, шрифты и данные освещения с контрольными суммами оригинала и проверяет длину геометрии. Затем она сравнивает SHA-256 результата с первой проверенной сборкой. После намеренных изменений расхождение ожидаемо. Для обычной работы достаточно `build.cmd`.

При разделении проверены совпадение синтаксических деревьев JavaScript без позиций и способов записи литералов, все 175 правил CSS в Chrome и снимок первого кадра при 720 × 450. Проверены меню, настройки, старт, движение, редактор камеры и пауза. Сам HTML отличается от оригинала форматированием и комментариями с путями к исходникам.
