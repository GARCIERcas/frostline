import { readFileSync, mkdirSync, writeFileSync, renameSync, watch } from "node:fs";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const text = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const json = (path) => JSON.parse(text(path));
const base64 = (file) => readFileSync("assets/" + file).toString("base64");

function packAssets() {
  const { out, geometry, img, motor, blade, contact, skyVolume } = json("assets/manifest.json");
  return JSON.stringify({
    out: json("assets/" + out),
    geometry: base64(geometry),
    img: Object.fromEntries(Object.entries(img).map(([id, path]) => [id, base64(path)])),
    motor: motor.map(([rate, path]) => [rate, base64(path)]),
    blade: base64(blade),
    contact: contact.map(base64),
    skyVolume: base64(skyVolume),
  }).replaceAll("<", "\\u003c");
}

function style(file) {
  return text("src/" + file).replace(
    /url\(\s*["']?(fonts\/[\w./-]+\.woff2)["']?\s*\)/g,
    (_, path) => "url(data:font/woff2;base64," + base64(path) + ")"
  );
}

function script(file) {
  const code = text("src/" + file);
  if (file.startsWith("vendor/")) return code;
  // GLSL остаётся шаблонной строкой JS с исходными подстановками.
  const expanded = code.replace(
    /\b(shader|base64)\(\s*(["'])([\w./-]+)\2\s*\)/g,
    (_, type, quote, path) => type === "shader"
      ? "`" + text("src/shaders/" + path) + "`"
      : JSON.stringify(base64(path))
  );
  if (/<\/script\b/i.test(expanded)) throw Error("Закрывающий тег script в " + file);
  new Script(expanded, { filename: file });
  return "// " + file + "\n" + expanded;
}

function build() {
  const { styles, scripts } = json("src/order.json");
  // Общее замыкание нужно для переменных и объявлений функций исходной игры.
  const js = "(() => {\n" + scripts.map(script).join("\n") + "\n})();\n";
  new Script(js, { filename: "Frostline.js" });
  const blocks = { styles: styles.map(style).join("\n"), scripts: js, assets: packAssets() };
  const page = text("src/index.html").replace(/\{\{([\w./-]+)\}\}/g, (_, key) => {
    if (key.startsWith("html/")) return text("src/" + key).trimEnd();
    if (!Object.hasOwn(blocks, key)) throw Error("Неизвестный блок " + key);
    return blocks[key];
  });
  const output = "dist/Frostline.html";
  mkdirSync("dist", { recursive: true });
  writeFileSync(output + ".tmp", page);
  renameSync(output + ".tmp", output);
  console.log(new Date().toLocaleTimeString(), output, Buffer.byteLength(page), "байт");
}

if (process.argv.includes("--watch")) {
  let timer;
  function refresh() {
    try {
      build();
    } catch (error) {
      console.error(error.message);
    }
  }
  for (const dir of ["src", "assets"]) {
    watch(dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, 200);
    });
  }
  refresh();
  console.log("Слежу за src и assets. Для остановки нажмите Ctrl+C.");
} else {
  build();
}
