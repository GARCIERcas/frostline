// Сначала собираем результат из рабочих файлов. Оригинал читается только для сверки.
import "./build.mjs";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";

const hash = (data) => createHash("sha256").update(data).digest("hex");
const original = readFileSync("Frostline.html", "utf8");
const built = readFileSync("dist/Frostline.html", "utf8");
assert.equal(hash(original), "c99f44bf5eee8e3877601fd1a224dcbf3283aaa1af27fcd99d2b798be41fa2ec",
  "Исходный Frostline.html отличается от сохранённой версии.");

function extract(page) {
  const block = page.match(/<script>window\.ASSETS=(.*?)<\/script>/s)[1];
  const fonts = [...page.matchAll(/data:font\/woff2;base64,([\w+/=]+)/g)];
  const cabin = [...page.matchAll(/Qr\("(H4sI[\w+/=]+)"\)/g)];
  return {
    assets: hash(block),
    html: hash(page.split("<body>")[1].split("<script>")[0].trim()),
    fonts: fonts.map((m) => hash(m[1])),
    cabin: cabin.map((m) => hash(m[1])),
  };
}

const result = extract(built);
assert.deepEqual(result, extract(original), "Различаются разметка, ресурсы, освещение или шрифты.");
assert.equal(result.fonts.length, 4);
assert.equal(result.cabin.length, 3);

const meshes = JSON.parse(readFileSync("assets/models/meshes.json", "utf8"));
const geometry = gunzipSync(readFileSync("assets/models/geometry.bin.gz"));
const bytes = meshes.reduce((sum, [, , vertices, indices]) =>
  sum + 16 * vertices + 2 * (indices + indices % 2), 0);
assert.equal(geometry.length, bytes, "Размер геометрии расходится с таблицей мешей.");
assert.equal(hash(built), "fa3b2df7b4e03290d13abfbe6bf87ee6eff5b2c9bc79dc2a1e3880ac4d181c62",
  "Сборка отличается от первой проверенной версии. После правок это ожидаемо.");
console.log("Сверка с оригиналом и первой проверенной сборкой пройдена.");
